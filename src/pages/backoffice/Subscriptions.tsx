import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import BackOfficeLayout from '@/components/backoffice/BackOfficeLayout';
import { fmtPrice, fmtDate } from '@/lib/format';
import { calculateNextDelivery, formatInterval, nextDeliveryDateString, getUpcomingDeliveries, PlanInterval } from '@/lib/subscriptions';
import { Search, Pause, Play, X, RefreshCw, Mail, Clock, Package } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  paused: 'bg-amber-100 text-amber-700',
  cancelled: 'bg-slate-200 text-slate-600',
};

const INTERVALS: PlanInterval[] = ['weekly', 'biweekly', 'monthly'];

const Subscriptions: React.FC = () => {
  const [subs, setSubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused' | 'cancelled'>('all');
  const [selected, setSelected] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'billing'>('details');
  const [editInterval, setEditInterval] = useState<PlanInterval>('monthly');
  const [saving, setSaving] = useState(false);
  const [billingOrders, setBillingOrders] = useState<any[]>([]);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('hk_subscriptions').select('*').order('created_at', { ascending: false });
    setSubs(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openSub = async (s: any) => {
    setSelected(s);
    setActiveTab('details');
    setEditInterval(s.plan_interval as PlanInterval);
    // Fetch billing orders for this customer
    const { data } = await supabase.from('ecom_orders').select('*')
      .eq('shipping_address->>email', s.customer_email)
      .gte('created_at', s.created_at)
      .order('created_at', { ascending: false });
    setBillingOrders(data || []);
  };

  const filtered = useMemo(() => {
    return subs.filter(s => {
      const matchSearch = !search || s.customer_email.toLowerCase().includes(search.toLowerCase()) || s.customer_name?.toLowerCase().includes(search.toLowerCase()) || s.product_name?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [subs, search, statusFilter]);

  const updateStatus = async (id: string, status: string) => {
    const updates: any = { status, updated_at: new Date().toISOString() };
    if (status === 'paused' || status === 'cancelled') updates.next_delivery_date = null;
    if (status === 'active') {
      const interval = selected?.plan_interval as PlanInterval || 'monthly';
      updates.next_delivery_date = nextDeliveryDateString(interval);
    }
    await supabase.from('hk_subscriptions').update(updates).eq('id', id);
    await supabase.from('hk_activity_log').insert({
      staff_email: 'admin@nulo.com', action: `subscription.${status}`,
      entity_type: 'subscription', entity_id: id, details: {}
    });
    await load();
    if (selected?.id === id) setSelected({ ...selected, ...updates });
  };

  const saveInterval = async () => {
    if (!selected) return;
    setSaving(true);
    const next = nextDeliveryDateString(editInterval);
    await supabase.from('hk_subscriptions').update({
      plan_interval: editInterval,
      next_delivery_date: next,
      updated_at: new Date().toISOString(),
    }).eq('id', selected.id);
    await supabase.from('hk_activity_log').insert({
      staff_email: 'admin@nulo.com', action: 'subscription.interval_changed',
      entity_type: 'subscription', entity_id: selected.id,
      details: { from: selected.plan_interval, to: editInterval }
    });
    setSelected({ ...selected, plan_interval: editInterval, next_delivery_date: next });
    await load();
    setSaving(false);
  };

  const triggerRenewal = async () => {
    if (!selected) return;
    setSaving(true);
    const interval = selected.plan_interval as PlanInterval;
    const nextDate = nextDeliveryDateString(interval, selected.next_delivery_date ? new Date(selected.next_delivery_date) : undefined);
    // Create a manual renewal order
    const { data: orderData } = await supabase.from('ecom_orders').insert({
      customer_id: selected.customer_id,
      status: 'paid',
      subtotal: selected.total_price,
      tax: 0,
      shipping: 0,
      total: selected.total_price,
      shipping_address: { ...selected.shipping_address, email: selected.customer_email, name: selected.customer_name },
      stripe_payment_intent_id: `renewal_${Date.now()}`,
    }).select().single();
    if (orderData) {
      await supabase.from('ecom_order_items').insert({
        order_id: orderData.id,
        product_id: selected.product_id,
        product_name: selected.product_name,
        quantity: selected.quantity,
        unit_price: selected.unit_price,
        total: selected.total_price,
      });
    }
    await supabase.from('hk_subscriptions').update({ next_delivery_date: nextDate, updated_at: new Date().toISOString() }).eq('id', selected.id);
    await supabase.from('hk_activity_log').insert({
      staff_email: 'admin@nulo.com', action: 'subscription.manual_renewal',
      entity_type: 'subscription', entity_id: selected.id, details: {}
    });
    setSelected({ ...selected, next_delivery_date: nextDate });
    await load();
    // Refresh billing orders
    const { data: refreshOrders } = await supabase.from('ecom_orders').select('*')
      .eq('shipping_address->>email', selected.customer_email)
      .gte('created_at', selected.created_at)
      .order('created_at', { ascending: false });
    setBillingOrders(refreshOrders || []);
    setSaving(false);
  };

  const upcoming = selected?.next_delivery_date
    ? getUpcomingDeliveries(selected.plan_interval as PlanInterval, selected.next_delivery_date)
    : [];

  const counts = useMemo(() => ({
    all: subs.length,
    active: subs.filter(s => s.status === 'active').length,
    paused: subs.filter(s => s.status === 'paused').length,
    cancelled: subs.filter(s => s.status === 'cancelled').length,
  }), [subs]);

  return (
    <BackOfficeLayout title="Subscriptions" subtitle="Manage every active, paused and cancelled subscription">
      <div className="bg-white rounded-2xl border border-slate-200 mb-5 p-4 flex flex-col md:flex-row gap-3 items-start md:items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by customer, email, product…"
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
        </div>
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
          {(['all','active','paused','cancelled'] as const).map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md uppercase transition ${statusFilter === s ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}>
              {s} <span className="ml-1 text-slate-400">{counts[s]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Pet</th>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Plan</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Next delivery</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && <tr><td colSpan={8} className="p-8 text-center text-slate-500">Loading…</td></tr>}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={8} className="p-10 text-center">
                  <RefreshCw className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">No subscriptions match your filters.</p>
                </td></tr>
              )}
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => openSub(s)}>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-900">{s.customer_name || '—'}</p>
                    <p className="text-xs text-slate-500">{s.customer_email}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    {s.pet_name ? <><p className="font-medium">{s.pet_name}</p><p className="text-xs text-slate-500 capitalize">{s.pet_type}</p></> : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-5 py-3.5"><p className="font-medium text-slate-900 truncate max-w-xs">{s.product_name}</p><p className="text-xs text-slate-500">Qty {s.quantity}</p></td>
                  <td className="px-5 py-3.5 text-slate-600">{formatInterval(s.plan_interval as PlanInterval)}</td>
                  <td className="px-5 py-3.5 font-semibold">{fmtPrice(s.total_price)}</td>
                  <td className="px-5 py-3.5 text-slate-600">{s.next_delivery_date ? fmtDate(s.next_delivery_date) : '—'}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${STATUS_COLORS[s.status] || 'bg-slate-100'}`}>{s.status}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1" onClick={e => e.stopPropagation()}>
                      {s.status === 'active' && <button onClick={() => updateStatus(s.id, 'paused')} title="Pause" className="p-1.5 hover:bg-amber-50 text-amber-600 rounded"><Pause className="w-4 h-4" /></button>}
                      {s.status === 'paused' && <button onClick={() => updateStatus(s.id, 'active')} title="Resume" className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded"><Play className="w-4 h-4" /></button>}
                      {s.status !== 'cancelled' && <button onClick={() => updateStatus(s.id, 'cancelled')} title="Cancel" className="p-1.5 hover:bg-red-50 text-red-600 rounded"><X className="w-4 h-4" /></button>}
                      {s.status === 'cancelled' && <button onClick={() => updateStatus(s.id, 'active')} title="Reactivate" className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded"><RefreshCw className="w-4 h-4" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-t-3xl md:rounded-3xl w-full max-w-lg max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Subscription</p>
                <h3 className="font-serif text-2xl font-bold text-slate-900 mt-1">{selected.customer_name || selected.customer_email}</h3>
                <span className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${STATUS_COLORS[selected.status]}`}>{selected.status}</span>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-100">
              {(['details', 'billing'] as const).map(t => (
                <button key={t} onClick={() => setActiveTab(t)}
                  className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition ${activeTab === t ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-400 hover:text-slate-700'}`}>
                  {t === 'details' ? 'Details & interval' : 'Billing history'}
                </button>
              ))}
            </div>

            <div className="p-6 space-y-4 text-sm">
              {activeTab === 'details' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Email" value={selected.customer_email} icon={<Mail className="w-3.5 h-3.5" />} />
                    <Field label="Product" value={selected.product_name} />
                    <Field label="Quantity" value={selected.quantity} />
                    <Field label="Unit price" value={fmtPrice(selected.unit_price)} />
                    <Field label="Total per delivery" value={fmtPrice(selected.total_price)} />
                    <Field label="Created" value={fmtDate(selected.created_at)} />
                  </div>

                  {/* Edit interval */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Delivery frequency</p>
                    <div className="flex gap-2 mb-3">
                      {INTERVALS.map(iv => (
                        <button key={iv} onClick={() => setEditInterval(iv)}
                          className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition ${editInterval === iv ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 text-slate-600 hover:border-blue-300 bg-white'}`}>
                          {formatInterval(iv)}
                        </button>
                      ))}
                    </div>
                    {editInterval !== selected.plan_interval && (
                      <button onClick={saveInterval} disabled={saving}
                        className="w-full py-2 bg-blue-50 text-blue-700 font-semibold rounded-lg text-sm hover:bg-blue-100 disabled:opacity-60 transition">
                        {saving ? 'Saving…' : `Switch to ${formatInterval(editInterval)}`}
                      </button>
                    )}
                  </div>

                  {/* Upcoming deliveries */}
                  {upcoming.length > 0 && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Next 3 deliveries</p>
                      <div className="space-y-1.5">
                        {upcoming.map((d, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {i === 0 ? <span className="font-semibold text-slate-900">{fmtDate(d.toISOString())} <span className="text-xs font-normal text-blue-600">(next)</span></span>
                              : <span className="text-slate-600">{fmtDate(d.toISOString())}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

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

                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    {selected.status === 'active' && <button onClick={() => updateStatus(selected.id, 'paused')} className="flex-1 py-2.5 bg-amber-100 text-amber-700 font-semibold rounded-lg text-sm hover:bg-amber-200">Pause</button>}
                    {selected.status === 'paused' && <button onClick={() => updateStatus(selected.id, 'active')} className="flex-1 py-2.5 bg-emerald-100 text-emerald-700 font-semibold rounded-lg text-sm hover:bg-emerald-200">Resume</button>}
                    {selected.status !== 'cancelled' && <button onClick={() => updateStatus(selected.id, 'cancelled')} className="flex-1 py-2.5 bg-red-100 text-red-700 font-semibold rounded-lg text-sm hover:bg-red-200">Cancel</button>}
                    {selected.status === 'cancelled' && <button onClick={() => updateStatus(selected.id, 'active')} className="flex-1 py-2.5 bg-emerald-100 text-emerald-700 font-semibold rounded-lg text-sm hover:bg-emerald-200">Reactivate</button>}
                    {selected.status === 'active' && (
                      <button onClick={triggerRenewal} disabled={saving}
                        className="flex-1 py-2.5 bg-blue-100 text-blue-700 font-semibold rounded-lg text-sm hover:bg-blue-200 disabled:opacity-60">
                        {saving ? '…' : 'Trigger renewal'}
                      </button>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'billing' && (
                <div>
                  {billingOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">No billing history yet for this subscription.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {billingOrders.map(o => (
                        <div key={o.id} className="py-3.5 flex items-center justify-between">
                          <div>
                            <p className="font-medium text-slate-900">#{o.id.slice(0, 8)}</p>
                            <p className="text-xs text-slate-500">{fmtDate(o.created_at)}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{fmtPrice(o.total)}</p>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full uppercase font-bold ${o.status === 'paid' || o.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{o.status}</span>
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
    </BackOfficeLayout>
  );
};

const Field: React.FC<{ label: string; value: any; icon?: React.ReactNode }> = ({ label, value, icon }) => (
  <div>
    <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold flex items-center gap-1">{icon}{label}</p>
    <p className="font-medium text-slate-900 mt-0.5 capitalize">{value}</p>
  </div>
);

export default Subscriptions;
