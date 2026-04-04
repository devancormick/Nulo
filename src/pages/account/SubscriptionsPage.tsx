import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { fmtPrice, fmtDate } from '@/lib/format';
import { calculateNextDelivery, formatInterval, nextDeliveryDateString, getUpcomingDeliveries, PlanInterval } from '@/lib/subscriptions';
import { Search, Package, Calendar, RefreshCw, MapPin, X, Pause, Play, ChevronRight, Clock } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  paused: 'bg-amber-100 text-amber-700',
  cancelled: 'bg-slate-200 text-slate-600',
};

const INTERVALS: PlanInterval[] = ['weekly', 'biweekly', 'monthly'];

const SubscriptionsPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [looked, setLooked] = useState(false);
  const [subs, setSubs] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'address' | 'history'>('details');
  const [editInterval, setEditInterval] = useState<PlanInterval | null>(null);
  const [addressForm, setAddressForm] = useState({ address: '', city: '', zip: '', country: '' });
  const [saving, setSaving] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    const [{ data: subData }, { data: orderData }] = await Promise.all([
      supabase.from('hk_subscriptions').select('*').eq('customer_email', email.toLowerCase()).order('created_at', { ascending: false }),
      supabase.from('ecom_orders').select('*').eq('shipping_address->>email', email.toLowerCase()).order('created_at', { ascending: false }),
    ]);
    setSubs(subData || []);
    setOrders(orderData || []);
    setLooked(true);
    setLoading(false);
  };

  const openSub = (s: any) => {
    setSelected(s);
    setActiveTab('details');
    setEditInterval(s.plan_interval as PlanInterval);
    const addr = s.shipping_address || {};
    setAddressForm({ address: addr.address || '', city: addr.city || '', zip: addr.zip || '', country: addr.country || '' });
    setCancelConfirm(false);
  };

  const reload = async () => {
    const { data } = await supabase.from('hk_subscriptions').select('*').eq('customer_email', email.toLowerCase()).order('created_at', { ascending: false });
    setSubs(data || []);
    if (selected) {
      const updated = (data || []).find(s => s.id === selected.id);
      if (updated) setSelected(updated);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    const updates: any = { status, updated_at: new Date().toISOString() };
    if (status === 'active') updates.next_delivery_date = nextDeliveryDateString(selected.plan_interval);
    if (status === 'paused' || status === 'cancelled') updates.next_delivery_date = null;
    await supabase.from('hk_subscriptions').update(updates).eq('id', id);
    await reload();
    setCancelConfirm(false);
  };

  const skipDelivery = async () => {
    if (!selected) return;
    setSaving(true);
    const current = new Date(selected.next_delivery_date || new Date());
    const next = calculateNextDelivery(selected.plan_interval as PlanInterval, current);
    await supabase.from('hk_subscriptions').update({
      next_delivery_date: next.toISOString().split('T')[0],
      updated_at: new Date().toISOString(),
    }).eq('id', selected.id);
    await reload();
    setSaving(false);
  };

  const saveInterval = async () => {
    if (!editInterval || !selected) return;
    setSaving(true);
    const next = nextDeliveryDateString(editInterval);
    await supabase.from('hk_subscriptions').update({
      plan_interval: editInterval,
      next_delivery_date: next,
      updated_at: new Date().toISOString(),
    }).eq('id', selected.id);
    await reload();
    setSaving(false);
  };

  const saveAddress = async () => {
    if (!selected) return;
    setSaving(true);
    const current = selected.shipping_address || {};
    await supabase.from('hk_subscriptions').update({
      shipping_address: { ...current, ...addressForm },
      updated_at: new Date().toISOString(),
    }).eq('id', selected.id);
    await reload();
    setSaving(false);
  };

  const upcoming = selected?.next_delivery_date
    ? getUpcomingDeliveries(selected.plan_interval as PlanInterval, selected.next_delivery_date)
    : [];

  const subOrders = orders.filter(o => {
    const subCreated = selected ? new Date(selected.created_at) : null;
    return subCreated && new Date(o.created_at) >= subCreated && o.shipping_address?.email === email.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-slate-900">My subscriptions</h1>
          <p className="text-slate-500 mt-1">Enter your email to manage your Nulo deliveries.</p>
        </div>

        {!looked ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md mx-auto">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-5">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <h2 className="font-semibold text-slate-900 text-lg mb-1">Find your subscriptions</h2>
            <p className="text-sm text-slate-500 mb-5">We'll look up your account using your email address.</p>
            <form onSubmit={lookup} className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full pl-9 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition text-sm disabled:opacity-60">
                {loading ? 'Looking up…' : 'View my subscriptions'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">{subs.length === 0 ? 'No subscriptions found for' : `${subs.length} subscription${subs.length > 1 ? 's' : ''} for`} <span className="font-medium text-slate-900">{email}</span></p>
              <button onClick={() => { setLooked(false); setSubs([]); setOrders([]); setSelected(null); }}
                className="text-xs text-blue-600 hover:underline">Use different email</button>
            </div>

            {subs.length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="font-medium text-slate-700">No subscriptions found</p>
                <p className="text-sm text-slate-500 mt-1">Try a different email or <Link to="/build-plan" className="text-blue-600 hover:underline">start a new plan</Link>.</p>
              </div>
            )}

            {subs.map(s => (
              <div key={s.id} className="bg-white rounded-2xl border border-slate-200 hover:border-blue-200 hover:shadow-sm transition cursor-pointer p-5"
                onClick={() => openSub(s)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${STATUS_COLORS[s.status]}`}>{s.status}</span>
                      <span className="text-xs text-slate-400">{formatInterval(s.plan_interval as PlanInterval)}</span>
                    </div>
                    <p className="font-semibold text-slate-900 truncate">{s.product_name}</p>
                    {s.pet_name && <p className="text-xs text-slate-500 mt-0.5">For {s.pet_name} · Qty {s.quantity}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-slate-900">{fmtPrice(s.total_price)}</p>
                    {s.next_delivery_date && <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 justify-end"><Calendar className="w-3 h-3" /> {fmtDate(s.next_delivery_date)}</p>}
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 self-center" />
                </div>
              </div>
            ))}

            {orders.length > 0 && (
              <div className="mt-8">
                <h3 className="font-semibold text-slate-900 mb-3">Order history</h3>
                <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                  {orders.map(o => (
                    <div key={o.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                      <div>
                        <p className="font-medium text-slate-900">#{o.id.slice(0, 8)}</p>
                        <p className="text-xs text-slate-500">{fmtDate(o.created_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{fmtPrice(o.total)}</p>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full uppercase font-bold bg-emerald-100 text-emerald-700">{o.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Subscription detail drawer */}
      {selected && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setSelected(null)}>
          <div className="bg-white rounded-t-3xl md:rounded-3xl w-full max-w-lg max-h-[92vh] overflow-auto"
            onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-start justify-between">
              <div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${STATUS_COLORS[selected.status]}`}>{selected.status}</span>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-1">{selected.product_name}</h3>
                <p className="text-sm text-slate-500 mt-0.5">{formatInterval(selected.plan_interval as PlanInterval)} · {fmtPrice(selected.total_price)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-100">
              {(['details', 'address', 'history'] as const).map(t => (
                <button key={t} onClick={() => setActiveTab(t)}
                  className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition ${activeTab === t ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-400 hover:text-slate-700'}`}>
                  {t}
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeTab === 'details' && (
                <div className="space-y-5">
                  {/* Frequency */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">Delivery frequency</label>
                    <div className="flex gap-2">
                      {INTERVALS.map(iv => (
                        <button key={iv} onClick={() => setEditInterval(iv)}
                          className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition ${editInterval === iv ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 text-slate-600 hover:border-blue-300'}`}>
                          {formatInterval(iv)}
                        </button>
                      ))}
                    </div>
                    {editInterval !== selected.plan_interval && (
                      <button onClick={saveInterval} disabled={saving}
                        className="mt-2 w-full py-2 bg-blue-50 text-blue-700 font-semibold rounded-xl text-sm hover:bg-blue-100 disabled:opacity-60 transition">
                        {saving ? 'Saving…' : 'Save new frequency'}
                      </button>
                    )}
                  </div>

                  {/* Upcoming deliveries */}
                  {upcoming.length > 0 && (
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">Upcoming deliveries</label>
                      <div className="space-y-1.5">
                        {upcoming.map((d, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-slate-700">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {i === 0 ? <span className="font-semibold">{fmtDate(d.toISOString())} <span className="text-xs font-normal text-blue-600">(next)</span></span>
                              : <span>{fmtDate(d.toISOString())}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pet info */}
                  {selected.pet_name && (
                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                      <p className="text-xs font-bold uppercase text-blue-700 mb-2">Pet profile</p>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div><p className="text-slate-500">Name</p><p className="font-semibold">{selected.pet_name}</p></div>
                        <div><p className="text-slate-500">Type</p><p className="font-semibold capitalize">{selected.pet_type}</p></div>
                        <div><p className="text-slate-500">Age</p><p className="font-semibold">{selected.pet_age || '—'}y</p></div>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="border-t border-slate-100 pt-4 space-y-2">
                    {selected.status === 'active' && (
                      <button onClick={skipDelivery} disabled={saving}
                        className="w-full py-2.5 border border-slate-200 text-slate-700 font-semibold rounded-xl text-sm hover:bg-slate-50 disabled:opacity-60 transition">
                        {saving ? 'Updating…' : 'Skip next delivery'}
                      </button>
                    )}
                    {selected.status === 'active' && (
                      <button onClick={() => updateStatus(selected.id, 'paused')}
                        className="w-full py-2.5 bg-amber-100 text-amber-700 font-semibold rounded-xl text-sm hover:bg-amber-200 transition flex items-center justify-center gap-2">
                        <Pause className="w-4 h-4" /> Pause deliveries
                      </button>
                    )}
                    {selected.status === 'paused' && (
                      <button onClick={() => updateStatus(selected.id, 'active')}
                        className="w-full py-2.5 bg-emerald-100 text-emerald-700 font-semibold rounded-xl text-sm hover:bg-emerald-200 transition flex items-center justify-center gap-2">
                        <Play className="w-4 h-4" /> Resume deliveries
                      </button>
                    )}
                    {selected.status !== 'cancelled' && !cancelConfirm && (
                      <button onClick={() => setCancelConfirm(true)}
                        className="w-full py-2.5 text-red-600 font-semibold rounded-xl text-sm hover:bg-red-50 transition">
                        Cancel subscription
                      </button>
                    )}
                    {cancelConfirm && (
                      <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                        <p className="text-sm font-semibold text-red-800 mb-3">Cancel this subscription?</p>
                        <p className="text-xs text-red-600 mb-3">Your pet will no longer receive fresh deliveries. You can reactivate at any time.</p>
                        <div className="flex gap-2">
                          <button onClick={() => setCancelConfirm(false)} className="flex-1 py-2 border border-slate-200 rounded-lg text-sm font-medium">Keep it</button>
                          <button onClick={() => updateStatus(selected.id, 'cancelled')} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold">Yes, cancel</button>
                        </div>
                      </div>
                    )}
                    {selected.status === 'cancelled' && (
                      <button onClick={() => updateStatus(selected.id, 'active')}
                        className="w-full py-2.5 bg-emerald-100 text-emerald-700 font-semibold rounded-xl text-sm hover:bg-emerald-200 transition flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4" /> Reactivate subscription
                      </button>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'address' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Street address</label>
                    <input value={addressForm.address} onChange={e => setAddressForm(f => ({ ...f, address: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50" placeholder="123 Rue de la Paix" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">City</label>
                      <input value={addressForm.city} onChange={e => setAddressForm(f => ({ ...f, city: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50" placeholder="Paris" />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Postcode</label>
                      <input value={addressForm.zip} onChange={e => setAddressForm(f => ({ ...f, zip: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50" placeholder="75001" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Country</label>
                    <select value={addressForm.country} onChange={e => setAddressForm(f => ({ ...f, country: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50">
                      {['FR','BE','DE','ES','IT','NL','GB'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <button onClick={saveAddress} disabled={saving}
                    className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl text-sm hover:bg-blue-700 disabled:opacity-60 transition flex items-center justify-center gap-2">
                    <MapPin className="w-4 h-4" /> {saving ? 'Saving…' : 'Update delivery address'}
                  </button>
                </div>
              )}

              {activeTab === 'history' && (
                <div>
                  {subOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm text-slate-500">No orders found for this subscription.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {subOrders.map(o => (
                        <div key={o.id} className="py-3.5 flex items-center justify-between text-sm">
                          <div>
                            <p className="font-medium text-slate-900">#{o.id.slice(0, 8)}</p>
                            <p className="text-xs text-slate-500">{fmtDate(o.created_at)}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{fmtPrice(o.total)}</p>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full uppercase font-bold bg-emerald-100 text-emerald-700">{o.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default SubscriptionsPage;
