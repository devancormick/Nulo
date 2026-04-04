import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { supabase } from '@/lib/supabase';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { useCart } from '@/contexts/CartContext';
import { fmtPrice } from '@/lib/format';
import { Lock, Check } from 'lucide-react';
import { nextDeliveryDateString, PlanInterval } from '@/lib/subscriptions';

const STRIPE_ACCOUNT_ID = 'acct_1TReRdQV9f06XXHQ';
const stripePromise = loadStripe('pk_live_51OJhJBHdGQpsHqInIzu7c6PzGPSH0yImD4xfpofvxvFZs0VFhPRXZCyEgYkkhOtBOXFWvssYASs851mflwQvjnrl00T6DbUwWZ', { stripeAccount: STRIPE_ACCOUNT_ID });

const PaymentForm: React.FC<{ onSuccess: (pi: any) => void }> = ({ onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true); setError('');
    const { error, paymentIntent } = await stripe.confirmPayment({ elements, redirect: 'if_required' });
    if (error) { setError(error.message || 'Payment failed'); setLoading(false); }
    else if (paymentIntent && paymentIntent.status === 'succeeded') onSuccess(paymentIntent);
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
      <button type="submit" disabled={!stripe || loading} className="w-full mt-5 py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-full transition shadow-lg shadow-blue-500/30 inline-flex items-center justify-center gap-2">
        <Lock className="w-4 h-4" /> {loading ? 'Processing...' : 'Pay securely'}
      </button>
    </form>
  );
};

const CheckoutPage: React.FC = () => {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [clientSecret, setClientSecret] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [tax, setTax] = useState(0);
  const [shipping] = useState(0); // free shipping
  const [shippingAddress, setShippingAddress] = useState({
    name: '', email: '', address: '', city: '', state: '', zip: '', country: 'FR'
  });

  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (items.length === 0) return;
    supabase.functions.invoke('calculate-tax', { body: { subtotal, country: shippingAddress.country }})
      .then(({ data }) => { if (data?.success) setTax(data.taxCents); });
  }, [subtotal, shippingAddress.country, items.length]);

  useEffect(() => {
    if (total <= 0) return;
    supabase.functions.invoke('create-payment-intent', { body: { amount: total, currency: 'eur' }})
      .then(({ data, error }) => {
        if (error) { setPaymentError('Unable to initialize payment.'); return; }
        if (data?.clientSecret) setClientSecret(data.clientSecret);
        else setPaymentError(data?.error || 'Unable to initialize payment.');
      });
  }, [total]);

  const handlePaymentSuccess = async (paymentIntent: any) => {
    // Subscribe email to CRM
    if (shippingAddress.email) {
      fetch('https://famous.ai/api/crm/69f264013864ce664ad6ffcd/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: shippingAddress.email, name: shippingAddress.name, source: 'checkout', tags: ['customer','nulo'] })
      }).catch(() => {});
    }

    // Customer
    const { data: customer } = await supabase.from('ecom_customers')
      .upsert({ email: shippingAddress.email, name: shippingAddress.name }, { onConflict: 'email' })
      .select('id').single();

    // Order
    const { data: order } = await supabase.from('ecom_orders').insert({
      customer_id: customer?.id, status: 'paid', subtotal, tax, shipping, total,
      shipping_address: shippingAddress, stripe_payment_intent_id: paymentIntent.id
    }).select('id').single();

    if (order) {
      const orderItems = items.map(i => ({
        order_id: order.id, product_id: i.product_id, variant_id: i.variant_id || null,
        product_name: i.name, variant_title: i.variant_title || null, sku: i.sku || null,
        quantity: i.quantity, unit_price: i.price, total: i.price * i.quantity
      }));
      await supabase.from('ecom_order_items').insert(orderItems);

      // Auto-create subscriptions for any subscription items
      const subItems = items.filter(i => i.is_subscription);
      if (subItems.length > 0) {
        const subsToInsert = subItems.map(i => ({
          customer_id: customer?.id, customer_email: shippingAddress.email, customer_name: shippingAddress.name,
          product_id: i.product_id, product_name: i.name, plan_interval: i.plan_interval || 'monthly',
          quantity: i.quantity, unit_price: i.price, total_price: i.price * i.quantity, status: 'active',
          next_delivery_date: nextDeliveryDateString((i.plan_interval || 'monthly') as PlanInterval),
          billing_cycle_count: 0,
          shipping_address: shippingAddress
        }));
        const { data: createdSubs } = await supabase.from('hk_subscriptions').insert(subsToInsert).select();
        if (createdSubs) {
          await supabase.from('hk_activity_log').insert(
            createdSubs.map(s => ({
              staff_email: shippingAddress.email, action: 'subscription_created',
              entity_type: 'subscription', entity_id: s.id, details: { plan_interval: s.plan_interval }
            }))
          );
        }
      }
    }

    clearCart();
    navigate(`/order-confirmation/${order?.id || ''}`);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <p className="text-slate-600 mb-4">Your cart is empty.</p>
          <button onClick={() => navigate('/shop')} className="px-6 py-3 bg-orange-600 text-white rounded-full">Browse recipes</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-serif text-4xl font-bold text-slate-900 mb-8">Checkout</h1>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-semibold text-slate-900 mb-4">Shipping address</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <input placeholder="Full name" required value={shippingAddress.name} onChange={e => setShippingAddress({...shippingAddress, name: e.target.value})} className="sm:col-span-2 px-4 py-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
                <input placeholder="Email" type="email" required value={shippingAddress.email} onChange={e => setShippingAddress({...shippingAddress, email: e.target.value})} className="sm:col-span-2 px-4 py-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
                <input placeholder="Address" required value={shippingAddress.address} onChange={e => setShippingAddress({...shippingAddress, address: e.target.value})} className="sm:col-span-2 px-4 py-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
                <input placeholder="City" required value={shippingAddress.city} onChange={e => setShippingAddress({...shippingAddress, city: e.target.value})} className="px-4 py-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
                <input placeholder="ZIP code" required value={shippingAddress.zip} onChange={e => setShippingAddress({...shippingAddress, zip: e.target.value})} className="px-4 py-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
                <select value={shippingAddress.country} onChange={e => setShippingAddress({...shippingAddress, country: e.target.value})} className="sm:col-span-2 px-4 py-3 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-500">
                  <option value="FR">France</option><option value="BE">Belgium</option><option value="DE">Germany</option>
                  <option value="ES">Spain</option><option value="IT">Italy</option><option value="NL">Netherlands</option>
                  <option value="GB">United Kingdom</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2"><Lock className="w-4 h-4" /> Payment</h2>
              {paymentError ? (
                <div className="bg-red-50 border border-red-200 p-4 rounded-lg text-sm text-red-700">{paymentError}</div>
              ) : clientSecret ? (
                <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' }}}>
                  <PaymentForm onSuccess={handlePaymentSuccess} />
                </Elements>
              ) : (
                <div className="py-6 text-slate-500 text-sm">Loading payment form…</div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-24">
              <h2 className="font-semibold text-slate-900 mb-4">Order summary</h2>
              <div className="space-y-3 mb-4 max-h-64 overflow-auto">
                {items.map(i => (
                  <div key={i.product_id + (i.is_subscription ? 's' : 'o')} className="flex gap-3 text-sm">
                    <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                      {i.image && <img src={i.image} className="w-full h-full object-cover" alt="" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 truncate">{i.name}</p>
                      <p className="text-xs text-slate-500">Qty {i.quantity}{i.is_subscription ? ` · ${i.plan_interval}` : ''}</p>
                    </div>
                    <span className="font-semibold">{fmtPrice(i.price * i.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-600">Subtotal</span><span>{fmtPrice(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Shipping</span><span className="text-emerald-600 font-semibold">FREE</span></div>
                <div className="flex justify-between"><span className="text-slate-600">VAT</span><span>{fmtPrice(tax)}</span></div>
                <div className="flex justify-between font-bold text-lg pt-3 border-t border-slate-100"><span>Total</span><span>{fmtPrice(total)}</span></div>
              </div>
              <div className="flex items-start gap-2 mt-5 text-xs text-slate-500">
                <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Secure checkout. Encrypted by Stripe. Cancel subscription anytime.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CheckoutPage;
