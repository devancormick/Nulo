import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { useCart } from '@/contexts/CartContext';
import { fmtPrice } from '@/lib/format';
import { Check, Star, Truck, ShieldCheck, RotateCcw, Minus, Plus } from 'lucide-react';

const ProductDetailPage: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [purchaseType, setPurchaseType] = useState<'subscription' | 'onetime'>('subscription');
  const [interval, setInterval] = useState<'monthly' | 'biweekly' | 'weekly'>('monthly');

  useEffect(() => {
    const load = async () => {
      if (!handle) return;
      setLoading(true);
      const { data } = await supabase.from('ecom_products').select('*').eq('handle', handle).single();
      setProduct(data);
      setLoading(false);
    };
    load();
  }, [handle]);

  if (loading) return <div className="min-h-screen bg-stone-50"><Header /><div className="p-12 text-center text-stone-500">Loading...</div></div>;
  if (!product) return <div className="min-h-screen bg-stone-50"><Header /><div className="p-12 text-center text-stone-500">Product not found</div></div>;

  const subPrice = Math.round(product.price * 0.8);
  const effectivePrice = purchaseType === 'subscription' ? subPrice : product.price;

  const handleAdd = () => {
    addToCart({
      product_id: product.id,
      name: product.name,
      sku: product.sku || product.handle,
      price: effectivePrice,
      image: product.images?.[0],
      is_subscription: purchaseType === 'subscription',
      plan_interval: purchaseType === 'subscription' ? interval : undefined,
      variant_title: purchaseType === 'subscription' ? `Subscription · ${interval}` : 'One-time',
    }, qty);
    navigate('/cart');
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <div className="aspect-square rounded-3xl overflow-hidden bg-stone-100 shadow-sm">
              <img src={product.images?.[0]} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div className="mt-4 grid grid-cols-4 gap-3">
              {[0,1,2,3].map(i => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
                  <img src={product.images?.[0]} alt="" className="w-full h-full object-cover opacity-90" />
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-orange-600 font-bold">{product.product_type}</p>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-stone-900 mt-2">{product.name}</h1>
            <div className="flex items-center gap-2 mt-3">
              <div className="flex">{[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</div>
              <span className="text-sm text-stone-600">4.9 (1,200+ reviews)</span>
            </div>
            <p className="mt-5 text-stone-700 leading-relaxed">{product.description}</p>

            {product.metadata && (
              <div className="mt-6 grid grid-cols-2 gap-3">
                {Object.entries(product.metadata).map(([k, v]) => (
                  <div key={k} className="bg-white rounded-xl p-3 border border-stone-200">
                    <p className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">{k.replace(/_/g, ' ')}</p>
                    <p className="text-sm font-semibold text-stone-900 mt-0.5">{String(v)}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Purchase type */}
            <div className="mt-8 space-y-3">
              <button onClick={() => setPurchaseType('subscription')}
                className={`w-full text-left p-4 rounded-2xl border-2 transition ${purchaseType === 'subscription' ? 'border-orange-500 bg-orange-50' : 'border-stone-200 bg-white hover:border-stone-300'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full mt-0.5 border-2 flex items-center justify-center shrink-0 ${purchaseType === 'subscription' ? 'border-orange-500 bg-orange-500' : 'border-stone-300'}`}>
                    {purchaseType === 'subscription' && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-semibold text-stone-900">Subscribe & save 20%</p>
                      <p className="font-bold text-stone-900">{fmtPrice(subPrice)}</p>
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5">Free delivery · Skip or cancel anytime</p>
                    {purchaseType === 'subscription' && (
                      <div className="mt-3 flex gap-2">
                        {(['weekly','biweekly','monthly'] as const).map(iv => (
                          <button key={iv} onClick={(e) => { e.stopPropagation(); setInterval(iv); }}
                            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition ${interval === iv ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'}`}>
                            {iv === 'biweekly' ? 'Every 2 weeks' : iv === 'weekly' ? 'Weekly' : 'Monthly'}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </button>

              <button onClick={() => setPurchaseType('onetime')}
                className={`w-full text-left p-4 rounded-2xl border-2 transition ${purchaseType === 'onetime' ? 'border-orange-500 bg-orange-50' : 'border-stone-200 bg-white hover:border-stone-300'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full mt-0.5 border-2 flex items-center justify-center shrink-0 ${purchaseType === 'onetime' ? 'border-orange-500 bg-orange-500' : 'border-stone-300'}`}>
                    {purchaseType === 'onetime' && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div className="flex-1 flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-stone-900">One-time purchase</p>
                    <p className="font-bold text-stone-900">{fmtPrice(product.price)}</p>
                  </div>
                </div>
              </button>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center bg-white border border-stone-200 rounded-full">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:bg-stone-100 rounded-l-full"><Minus className="w-4 h-4" /></button>
                <span className="px-4 font-semibold w-10 text-center">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="p-3 hover:bg-stone-100 rounded-r-full"><Plus className="w-4 h-4" /></button>
              </div>
              <button onClick={handleAdd} className="flex-1 px-6 py-4 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-full transition shadow-lg shadow-orange-500/30">
                Add to cart · {fmtPrice(effectivePrice * qty)}
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 text-xs">
              {[
                { i: Truck, t: 'Free delivery' },
                { i: ShieldCheck, t: 'Vet approved' },
                { i: RotateCcw, t: 'Cancel anytime' },
              ].map((b, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5 p-3 bg-white border border-stone-200 rounded-xl">
                  <b.i className="w-5 h-5 text-orange-600" />
                  <span className="font-medium text-stone-700">{b.t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductDetailPage;
