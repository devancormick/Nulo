import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { fmtPrice } from '@/lib/format';
import { CheckCircle2, PawPrint, Truck } from 'lucide-react';

const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);

  useEffect(() => {
    if (!id) return;
    supabase.from('ecom_orders').select('*').eq('id', id).single().then(({ data }) => setOrder(data));
    supabase.from('ecom_order_items').select('*').eq('order_id', id).then(({ data }) => setOrderItems(data || []));
  }, [id]);

  return (
    <div className="min-h-screen bg-stone-50">
      <Header />
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center mb-5">
            <CheckCircle2 className="w-9 h-9 text-emerald-600" />
          </div>
          <h1 className="font-serif text-4xl font-bold text-stone-900">Thank you!</h1>
          <p className="mt-3 text-stone-600">Your order is confirmed. Your pet is going to be very excited.</p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-stone-500">Order #{order?.id?.slice(0,8) || '...'}</p>
            <span className="text-xs px-2.5 py-1 bg-emerald-100 text-emerald-700 font-semibold rounded-full uppercase">Paid</span>
          </div>
          <div className="space-y-3 mb-5">
            {orderItems.map(i => (
              <div key={i.id} className="flex justify-between text-sm">
                <span><PawPrint className="inline w-3.5 h-3.5 mr-1.5 text-orange-500" />{i.product_name} × {i.quantity}{i.variant_title ? ` · ${i.variant_title}`: ''}</span>
                <span className="font-semibold">{fmtPrice(i.total)}</span>
              </div>
            ))}
          </div>
          {order && (
            <div className="border-t border-stone-200 pt-4 space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-stone-600">Subtotal</span><span>{fmtPrice(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-stone-600">VAT</span><span>{fmtPrice(order.tax)}</span></div>
              <div className="flex justify-between"><span className="text-stone-600">Shipping</span><span>FREE</span></div>
              <div className="flex justify-between font-bold pt-2 mt-2 border-t border-stone-100"><span>Total</span><span>{fmtPrice(order.total)}</span></div>
            </div>
          )}
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5 flex items-start gap-3">
          <Truck className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-stone-900">Your fresh box is on its way</p>
            <p className="text-stone-700">We'll email you tracking info as soon as it ships. Subscriptions auto-renew on the next delivery date — manage anytime from your account.</p>
          </div>
        </div>

        <div className="text-center mt-8">
          <Link to="/" className="text-sm font-semibold text-orange-600 hover:text-orange-700">← Back to home</Link>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default OrderConfirmationPage;
