import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { useCart } from '@/contexts/CartContext';
import { fmtPrice } from '@/lib/format';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

const CartPage: React.FC = () => {
  const { items, removeFromCart, updateQty, subtotal } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 mx-auto bg-stone-100 rounded-full flex items-center justify-center mb-5">
              <ShoppingBag className="w-9 h-9 text-stone-400" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-stone-900">Your cart is empty</h1>
            <p className="mt-2 text-stone-600">Start shopping to fill it with goodness.</p>
            <Link to="/shop" className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-full">
              Browse recipes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Header />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-serif text-4xl font-bold text-stone-900 mb-8">Your cart</h1>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-3">
            {items.map(item => (
              <div key={item.product_id + (item.variant_id || '') + (item.is_subscription ? 's' : 'o')} className="flex gap-4 bg-white rounded-2xl border border-stone-200 p-4">
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                  {item.image && <img src={item.image} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-stone-900 truncate">{item.name}</p>
                  {item.variant_title && <p className="text-xs text-stone-500 mt-0.5">{item.variant_title}</p>}
                  {item.is_subscription && <p className="inline-block text-[10px] uppercase tracking-wider font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-1.5">Subscription · 20% off</p>}
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center bg-stone-50 border border-stone-200 rounded-full">
                      <button onClick={() => updateQty(item.product_id, item.quantity - 1, item.variant_id)} className="p-1.5"><Minus className="w-3.5 h-3.5" /></button>
                      <span className="px-3 text-sm font-semibold w-8 text-center">{item.quantity}</span>
                      <button onClick={() => updateQty(item.product_id, item.quantity + 1, item.variant_id)} className="p-1.5"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-stone-900">{fmtPrice(item.price * item.quantity)}</span>
                      <button onClick={() => removeFromCart(item.product_id, item.variant_id)} className="p-1.5 text-stone-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 sticky top-24">
              <h2 className="font-semibold text-stone-900 mb-4">Order summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-stone-600">Subtotal</span><span>{fmtPrice(subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-stone-600">Shipping</span><span className="text-emerald-600 font-semibold">FREE</span></div>
                <div className="flex justify-between"><span className="text-stone-600">Tax</span><span className="text-stone-500">at checkout</span></div>
              </div>
              <div className="border-t border-stone-200 my-4" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span><span>{fmtPrice(subtotal)}</span>
              </div>
              <button onClick={() => navigate('/checkout')} className="w-full mt-5 py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-full transition shadow-lg shadow-orange-500/30">
                Checkout
              </button>
              <p className="text-[11px] text-stone-500 text-center mt-3">Secure payment · Cancel anytime</p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CartPage;
