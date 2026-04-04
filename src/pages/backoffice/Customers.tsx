import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import BackOfficeLayout from '@/components/backoffice/BackOfficeLayout';
import { fmtPrice, fmtDate } from '@/lib/format';
import { Search, User } from 'lucide-react';

const Customers: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      const [c, o, s] = await Promise.all([
        supabase.from('ecom_customers').select('*').order('created_at', { ascending: false }),
        supabase.from('ecom_orders').select('customer_id, total'),
        supabase.from('hk_subscriptions').select('customer_email, status'),
      ]);
      setCustomers(c.data || []); setOrders(o.data || []); setSubs(s.data || []);
    })();
  }, []);

  const enriched = useMemo(() => {
    return customers.map(c => {
      const cOrders = orders.filter(o => o.customer_id === c.id);
      const cSubs = subs.filter(s => s.customer_email === c.email);
      const ltv = cOrders.reduce((sum, o) => sum + (o.total || 0), 0);
      const activeSubs = cSubs.filter(s => s.status === 'active').length;
      return { ...c, orderCount: cOrders.length, ltv, activeSubs };
    }).filter(c => !search || c.email.toLowerCase().includes(search.toLowerCase()) || c.name?.toLowerCase().includes(search.toLowerCase()));
  }, [customers, orders, subs, search]);

  return (
    <BackOfficeLayout title="Customers" subtitle="All your pet parents in one place">
      <div className="bg-white rounded-2xl border border-slate-200 mb-5 p-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email…"
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Active subs</th>
                <th className="px-5 py-3">LTV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {enriched.length === 0 && (
                <tr><td colSpan={5} className="p-10 text-center">
                  <User className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">No customers yet.</p>
                </td></tr>
              )}
              {enriched.map(c => (
                <tr key={c.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => navigate(`/backoffice/customers/${c.id}`)}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-200 to-blue-300 flex items-center justify-center text-xs font-bold text-blue-800">
                        {(c.name || c.email).slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{c.name || '—'}</p>
                        <p className="text-xs text-slate-500">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{fmtDate(c.created_at)}</td>
                  <td className="px-5 py-3.5"><span className="px-2 py-0.5 bg-slate-100 rounded-full text-xs font-semibold">{c.orderCount}</span></td>
                  <td className="px-5 py-3.5"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">{c.activeSubs}</span></td>
                  <td className="px-5 py-3.5 font-semibold">{fmtPrice(c.ltv)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </BackOfficeLayout>
  );
};

export default Customers;
