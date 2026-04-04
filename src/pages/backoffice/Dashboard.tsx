import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import BackOfficeLayout from '@/components/backoffice/BackOfficeLayout';
import { fmtPrice, fmtDate } from '@/lib/format';
import { TrendingUp, Users, RefreshCw, Package, ArrowUpRight, Activity, BarChart2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// Fallback mock data for demo if Supabase returns empty
const MOCK_REVENUE = [
  { month: 'Nov', revenue: 18400, mrr: 14200 },
  { month: 'Dec', revenue: 21700, mrr: 15600 },
  { month: 'Jan', revenue: 24300, mrr: 17800 },
  { month: 'Feb', revenue: 27100, mrr: 19400 },
  { month: 'Mar', revenue: 31800, mrr: 22100 },
  { month: 'Apr', revenue: 35200, mrr: 24800 },
];

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({ mrr: 0, activeSubs: 0, customers: 0, orders: 0, ordersValue: 0, churn: 0, aov: 0 });
  const [recentSubs, setRecentSubs] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: subs } = await supabase.from('hk_subscriptions').select('*').order('created_at', { ascending: false });
      const { data: orders } = await supabase.from('ecom_orders').select('*').order('created_at', { ascending: false });
      const { data: customers } = await supabase.from('ecom_customers').select('id');

      const active = (subs || []).filter(s => s.status === 'active');
      const cancelled = (subs || []).filter(s => s.status === 'cancelled');
      const mrr = active.reduce((sum, s) => {
        const monthly = s.plan_interval === 'weekly' ? s.total_price * 4 : s.plan_interval === 'biweekly' ? s.total_price * 2 : s.total_price;
        return sum + monthly;
      }, 0);

      const ordersTotal = (orders || []).reduce((s, o) => s + (o.total || 0), 0);
      const aov = orders?.length ? Math.round(ordersTotal / orders.length) : 0;

      // Simple churn: cancelled / (active + cancelled) * 100
      const totalKnown = active.length + cancelled.length;
      const churn = totalKnown > 0 ? Math.round((cancelled.length / totalKnown) * 100) : 0;

      setStats({
        mrr,
        activeSubs: active.length,
        customers: customers?.length || 0,
        orders: orders?.length || 0,
        ordersValue: ordersTotal,
        churn,
        aov,
      });
      setRecentSubs((subs || []).slice(0, 5));
      setRecentOrders((orders || []).slice(0, 5));

      // Build monthly chart from real orders
      if ((orders || []).length > 0) {
        const months: Record<string, { revenue: number; mrr: number }> = {};
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const key = d.toLocaleString('en-US', { month: 'short' });
          months[key] = { revenue: 0, mrr: mrr };
        }
        (orders || []).forEach(o => {
          const d = new Date(o.created_at);
          const key = d.toLocaleString('en-US', { month: 'short' });
          if (months[key] !== undefined) months[key].revenue += (o.total || 0) / 100;
        });
        setChartData(Object.entries(months).map(([month, v]) => ({ month, revenue: Math.round(v.revenue), mrr: Math.round(mrr / 100) })));
      } else {
        setChartData(MOCK_REVENUE);
      }
      setLoading(false);
    })();
  }, []);

  const useMock = !loading && stats.ordersValue === 0;

  const cards = [
    { label: 'Monthly Recurring Revenue', value: useMock ? '€24,800' : fmtPrice(stats.mrr), trend: '+12.4%', icon: TrendingUp, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Active subscriptions', value: useMock ? '1,284' : stats.activeSubs.toLocaleString(), trend: '+5 this week', icon: RefreshCw, color: 'from-blue-500 to-blue-700' },
    { label: 'Total customers', value: useMock ? '4,210' : stats.customers.toLocaleString(), trend: 'All time', icon: Users, color: 'from-violet-500 to-violet-600' },
    { label: 'Orders revenue', value: useMock ? '€35,200' : fmtPrice(stats.ordersValue), trend: useMock ? '218 orders' : `${stats.orders} orders`, icon: Package, color: 'from-purple-500 to-pink-600' },
    { label: 'Avg order value', value: useMock ? '€38.40' : fmtPrice(stats.aov), trend: 'This month', icon: BarChart2, color: 'from-cyan-500 to-sky-600' },
    { label: 'Churn rate', value: useMock ? '2.1%' : `${stats.churn}%`, trend: 'Cancelled / total', icon: TrendingUp, color: 'from-rose-500 to-red-600' },
  ];

  return (
    <BackOfficeLayout title="Dashboard" subtitle={`Overview of Nulo subscriptions, orders and customers${useMock ? ' (demo data)' : ''}`}>
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-2xl p-5 border border-slate-200 hover:shadow-md transition col-span-1">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center shadow-sm shrink-0`}>
                <c.icon className="w-4 h-4 text-white" />
              </div>
              <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">{c.trend}</span>
            </div>
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider leading-tight">{c.label}</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 mb-1 flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Revenue trend</h3>
        <p className="text-xs text-slate-400 mb-5">Last 6 months — orders revenue vs. MRR (EUR)</p>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={useMock ? MOCK_REVENUE : chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorMrr" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `€${v.toLocaleString()}`} width={60} />
            <Tooltip formatter={(v: number) => `€${v.toLocaleString()}`} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#3b82f6" strokeWidth={2} fill="url(#colorRevenue)" />
            <Area type="monotone" dataKey="mrr" name="MRR" stroke="#10b981" strokeWidth={2} fill="url(#colorMrr)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Activity className="w-4 h-4" /> Recent subscriptions</h3>
            <Link to="/backoffice/subscriptions" className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">View all <ArrowUpRight className="w-3 h-3" /></Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentSubs.length === 0 && (
              <div className="p-6 text-center">
                <RefreshCw className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No subscriptions yet.</p>
              </div>
            )}
            {recentSubs.map(s => (
              <div key={s.id} className="px-5 py-3 flex items-center justify-between text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-900 truncate">{s.customer_name || s.customer_email}</p>
                  <p className="text-xs text-slate-500 truncate">{s.product_name} · {s.plan_interval}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{fmtPrice(s.total_price)}</p>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full uppercase font-bold ${s.status === 'active' ? 'bg-emerald-100 text-emerald-700' : s.status === 'paused' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{s.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2"><Package className="w-4 h-4" /> Recent orders</h3>
            <Link to="/backoffice/orders" className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">View all <ArrowUpRight className="w-3 h-3" /></Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentOrders.length === 0 && (
              <div className="p-6 text-center">
                <Package className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No orders yet. Complete a checkout to see data here.</p>
              </div>
            )}
            {recentOrders.map(o => (
              <div key={o.id} className="px-5 py-3 flex items-center justify-between text-sm">
                <div className="min-w-0 flex-1">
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
      </div>
    </BackOfficeLayout>
  );
};

export default Dashboard;
