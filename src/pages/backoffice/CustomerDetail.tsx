import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import BackOfficeLayout from '@/components/backoffice/BackOfficeLayout';
import { fmtPrice, fmtDate, fmtDateTime } from '@/lib/format';
import { formatInterval, PlanInterval } from '@/lib/subscriptions';
import { ArrowLeft, Mail, Calendar, Package, RefreshCw, ShoppingBag, User, Clock } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700',
  paused: 'bg-amber-100 text-amber-700',
  cancelled: 'bg-slate-200 text-slate-600',
  paid: 'bg-emerald-100 text-emerald-700',
  shipped: 'bg-blue-100 text-blue-700',
  delivered: 'bg-violet-100 text-violet-700',
  refunded: 'bg-red-100 text-red-700',
};

const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [pets, setPets] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [tab, setTab] = useState<'orders' | 'subscriptions' | 'pets' | 'activity'>('orders');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [c, o, s, p, a] = await Promise.all([
        supabase.from('ecom_customers').select('*').eq('id', id).single(),
        supabase.from('ecom_orders').select('*, ecom_order_items(*)').eq('customer_id', id).order('created_at', { ascending: false }),
        supabase.from('hk_subscriptions').select('*').eq('customer_id', id).order('created_at', { ascending: false }),
        supabase.from('hk_pets').select('*').eq('customer_id', id),
        supabase.from('hk_activity_log').select('*').eq('entity_id', id).order('timestamp', { ascending: false }).limit(50),
      ]);
      setCustomer(c.data);
      setOrders(o.data || []);
      setSubs(s.data || []);
      setPets(p.data || []);
      setActivity(a.data || []);
      setLoading(false);
    })();
  }, [id]);

  const ltv = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const activeSubs = subs.filter(s => s.status === 'active').length;
  const initials = (customer?.name || customer?.email || 'U').slice(0, 2).toUpperCase();

  if (loading) {
    return (
      <BackOfficeLayout title="Customer" subtitle="Loading…">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-slate-100 rounded-2xl" />
          <div className="h-64 bg-slate-100 rounded-2xl" />
        </div>
      </BackOfficeLayout>
    );
  }

  if (!customer) {
    return (
      <BackOfficeLayout title="Customer not found" subtitle="">
        <div className="text-center py-16">
          <User className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500">This customer doesn't exist.</p>
          <Link to="/backoffice/customers" className="mt-4 inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"><ArrowLeft className="w-4 h-4" /> Back to customers</Link>
        </div>
      </BackOfficeLayout>
    );
  }

  return (
    <BackOfficeLayout title={customer.name || customer.email} subtitle="Full customer profile">
      <div className="mb-5">
        <Link to="/backoffice/customers" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium">
          <ArrowLeft className="w-3.5 h-3.5" /> All customers
        </Link>
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 flex flex-col md:flex-row items-start gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-2xl font-bold shrink-0">
          {initials}
        </div>
        <div className="flex-1">
          <h2 className="font-serif text-2xl font-bold text-slate-900">{customer.name || '—'}</h2>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-500">
            <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {customer.email}</span>
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Joined {fmtDate(customer.created_at)}</span>
          </div>
        </div>
        <div className="flex gap-4">
          <Stat label="LTV" value={fmtPrice(ltv)} />
          <Stat label="Orders" value={String(orders.length)} />
          <Stat label="Active subs" value={String(activeSubs)} />
          <Stat label="Pets" value={String(pets.length)} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-5 w-fit">
        {(['orders', 'subscriptions', 'pets', 'activity'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg uppercase tracking-wider transition capitalize ${tab === t ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Orders tab */}
      {tab === 'orders' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {orders.length === 0 ? (
            <div className="p-10 text-center"><ShoppingBag className="w-8 h-8 text-slate-200 mx-auto mb-2" /><p className="text-sm text-slate-400">No orders yet.</p></div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3">Order ID</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map(o => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">#{o.id.slice(0, 8)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{fmtDate(o.created_at)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{(o.ecom_order_items || []).length} item{(o.ecom_order_items || []).length !== 1 ? 's' : ''}</td>
                    <td className="px-5 py-3.5 font-semibold">{fmtPrice(o.total)}</td>
                    <td className="px-5 py-3.5"><span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${STATUS_COLORS[o.status] || 'bg-slate-100 text-slate-600'}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Subscriptions tab */}
      {tab === 'subscriptions' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {subs.length === 0 ? (
            <div className="p-10 text-center"><RefreshCw className="w-8 h-8 text-slate-200 mx-auto mb-2" /><p className="text-sm text-slate-400">No subscriptions.</p></div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Frequency</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Next delivery</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subs.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{s.product_name}</p>
                      {s.pet_name && <p className="text-xs text-slate-500">For {s.pet_name}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{formatInterval(s.plan_interval as PlanInterval)}</td>
                    <td className="px-5 py-3.5 font-semibold">{fmtPrice(s.total_price)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{s.next_delivery_date ? fmtDate(s.next_delivery_date) : '—'}</td>
                    <td className="px-5 py-3.5"><span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${STATUS_COLORS[s.status] || 'bg-slate-100 text-slate-600'}`}>{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Pets tab */}
      {tab === 'pets' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {pets.length === 0 ? (
            <div className="col-span-2 bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <Package className="w-8 h-8 text-slate-200 mx-auto mb-2" /><p className="text-sm text-slate-400">No pet profiles.</p>
            </div>
          ) : pets.map(pet => (
            <div key={pet.id} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-lg font-bold">
                  {pet.pet_type === 'dog' ? '🐶' : '🐱'}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{pet.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{pet.breed || pet.pet_type}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                <div><p className="text-slate-400">Age</p><p className="font-semibold">{pet.age_years}y</p></div>
                <div><p className="text-slate-400">Weight</p><p className="font-semibold">{pet.weight_kg}kg</p></div>
                <div><p className="text-slate-400">Activity</p><p className="font-semibold capitalize">{pet.activity_level}</p></div>
              </div>
              {pet.allergies?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {pet.allergies.map((a: string) => (
                    <span key={a} className="text-[10px] px-2 py-0.5 bg-red-50 text-red-600 rounded-full font-medium">{a}</span>
                  ))}
                </div>
              )}
              {pet.recommended_product_handle && (
                <p className="text-xs text-blue-600 mt-3">Recommended: <span className="font-semibold">{pet.recommended_product_handle}</span></p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Activity tab */}
      {tab === 'activity' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {activity.length === 0 ? (
            <div className="p-10 text-center"><Clock className="w-8 h-8 text-slate-200 mx-auto mb-2" /><p className="text-sm text-slate-400">No activity logged.</p></div>
          ) : (
            <div className="divide-y divide-slate-100">
              {activity.map((a, i) => (
                <div key={i} className="px-5 py-3.5 flex items-start gap-3 text-sm">
                  <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900">{a.action}</p>
                    <p className="text-xs text-slate-500">{a.staff_email} · {fmtDateTime(a.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </BackOfficeLayout>
  );
};

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="text-center">
    <p className="text-lg font-bold text-slate-900">{value}</p>
    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">{label}</p>
  </div>
);

export default CustomerDetail;
