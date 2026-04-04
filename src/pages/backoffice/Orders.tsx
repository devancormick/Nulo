import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import BackOfficeLayout from '@/components/backoffice/BackOfficeLayout';
import { fmtPrice, fmtDateTime } from '@/lib/format';
import { Search, Eye, X } from 'lucide-react';

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);

  const load = async () => {
    const { data } = await supabase.from('ecom_orders').select('*, customer:ecom_customers(*)').order('created_at', { ascending: false });
    setOrders(data || []);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = !search || o.id.includes(search) || o.customer?.email?.toLowerCase().includes(search.toLowerCase()) || o.customer?.name?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, search, statusFilter]);

  const openOrder = async (o: any) => {
    setSelected(o);
    const { data } = await supabase.from('ecom_order_items').select('*').eq('order_id', o.id);
    setItems(data || []);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('ecom_orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    load();
    if (selected?.id === id) setSelected({ ...selected, status });
  };

  const STATUS_COLORS: Record<string, string> = {
    paid: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    shipped: 'bg-blue-100 text-blue-700',
    delivered: 'bg-purple-100 text-purple-700',
    cancelled: 'bg-stone-200 text-stone-600',
    refunded: 'bg-red-100 text-red-700',
  };

  return (
    <BackOfficeLayout title="Orders" subtitle="Track every order from placement to delivery">
      <div className="bg-white rounded-2xl border border-stone-200 mb-5 p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order ID, customer, email…"
            className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-orange-500" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm">
          <option value="all">All statuses</option>
          <option value="paid">Paid</option><option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option><option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider">
                <th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Date</th><th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-stone-500">No orders yet. Complete a checkout to see one here.</td></tr>}
              {filtered.map(o => (
                <tr key={o.id} className="hover:bg-stone-50 cursor-pointer" onClick={() => openOrder(o)}>
                  <td className="px-5 py-3.5 font-mono text-xs">#{o.id.slice(0, 8)}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium">{o.customer?.name || '—'}</p>
                    <p className="text-xs text-stone-500">{o.customer?.email || '—'}</p>
                  </td>
                  <td className="px-5 py-3.5 text-stone-600">{fmtDateTime(o.created_at)}</td>
                  <td className="px-5 py-3.5 font-semibold">{fmtPrice(o.total)}</td>
                  <td className="px-5 py-3.5"><span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${STATUS_COLORS[o.status] || 'bg-stone-100'}`}>{o.status}</span></td>
                  <td className="px-5 py-3.5 text-right"><Eye className="w-4 h-4 text-stone-400 inline" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-stone-900/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-t-3xl md:rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-stone-100 flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-stone-500 font-semibold">Order #{selected.id.slice(0,8)}</p>
                <h3 className="font-serif text-2xl font-bold text-stone-900 mt-1">{fmtPrice(selected.total)}</h3>
                <span className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${STATUS_COLORS[selected.status]}`}>{selected.status}</span>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 hover:bg-stone-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h4 className="font-semibold text-sm text-stone-900 mb-2">Items</h4>
                <div className="bg-stone-50 rounded-xl divide-y divide-stone-200">
                  {items.map(i => (
                    <div key={i.id} className="p-3 flex justify-between text-sm">
                      <div><p className="font-medium">{i.product_name}</p><p className="text-xs text-stone-500">Qty {i.quantity} · SKU {i.sku || '—'}</p></div>
                      <p className="font-semibold">{fmtPrice(i.total)}</p>
                    </div>
                  ))}
                </div>
              </div>
              {selected.shipping_address && (
                <div>
                  <h4 className="font-semibold text-sm text-stone-900 mb-2">Shipping address</h4>
                  <div className="bg-stone-50 rounded-xl p-3 text-sm">
                    <p className="font-medium">{selected.shipping_address.name}</p>
                    <p className="text-stone-600">{selected.shipping_address.address}</p>
                    <p className="text-stone-600">{selected.shipping_address.city}, {selected.shipping_address.zip} · {selected.shipping_address.country}</p>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                {['paid','shipped','delivered','cancelled'].map(st => (
                  <button key={st} onClick={() => updateStatus(selected.id, st)}
                    className={`py-2 text-xs font-semibold rounded-lg uppercase border ${selected.status === st ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'}`}>
                    Mark {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </BackOfficeLayout>
  );
};

export default Orders;
