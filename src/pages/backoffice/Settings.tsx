import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import BackOfficeLayout from '@/components/backoffice/BackOfficeLayout';
import { fmtDateTime } from '@/lib/format';
import { Shield, User, Clock, Search } from 'lucide-react';

const Settings: React.FC = () => {
  const [staff, setStaff] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [activitySearch, setActivitySearch] = useState('');
  const [tab, setTab] = useState<'team' | 'store' | 'activity'>('team');

  useEffect(() => {
    supabase.from('hk_staff').select('*').then(({ data }) => setStaff(data || []));
    supabase.from('hk_activity_log').select('*').order('timestamp', { ascending: false }).limit(100)
      .then(({ data }) => setActivity(data || []));
  }, []);

  const filteredActivity = activity.filter(a =>
    !activitySearch ||
    a.action?.toLowerCase().includes(activitySearch.toLowerCase()) ||
    a.staff_email?.toLowerCase().includes(activitySearch.toLowerCase()) ||
    a.entity_type?.toLowerCase().includes(activitySearch.toLowerCase())
  );

  return (
    <BackOfficeLayout title="Settings" subtitle="Team, roles and store configuration">
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-6 w-fit">
        {(['team', 'store', 'activity'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg uppercase tracking-wider transition capitalize ${tab === t ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}>
            {t === 'activity' ? 'Activity log' : t}
          </button>
        ))}
      </div>

      {tab === 'team' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-lg">
          <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2"><Shield className="w-4 h-4" /> Team & permissions</h3>
          <div className="space-y-3">
            {staff.length === 0 && (
              <div className="text-center py-6">
                <User className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No staff configured yet.</p>
                <p className="text-xs text-slate-400 mt-1">Demo: admin@nulo.com / nulo2024</p>
              </div>
            )}
            {staff.map(s => (
              <div key={s.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-sm">{(s.name || s.email).slice(0, 1).toUpperCase()}</span>
                  </div>
                  <div><p className="font-medium text-sm">{s.name}</p><p className="text-xs text-slate-500">{s.email}</p></div>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">{s.role}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'store' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-lg">
          <h3 className="font-semibold text-slate-900 mb-4">Store information</h3>
          <div className="space-y-3 text-sm">
            <Row label="Brand" value="Nulo" />
            <Row label="Admin email" value="admin@nulo.com" />
            <Row label="Currency" value="EUR" />
            <Row label="VAT" value="20% standard rate" />
            <Row label="Shipping" value="Free on all orders" />
            <Row label="Stripe" value="Connected · Live mode" />
          </div>
        </div>
      )}

      {tab === 'activity' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={activitySearch} onChange={e => setActivitySearch(e.target.value)}
                placeholder="Filter by action, staff email, entity type…"
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
            </div>
          </div>
          {filteredActivity.length === 0 ? (
            <div className="p-10 text-center">
              <Clock className="w-8 h-8 text-slate-200 mx-auto mb-2" />
              <p className="text-sm text-slate-400">No activity logged yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="px-5 py-3">Timestamp</th>
                    <th className="px-5 py-3">Staff</th>
                    <th className="px-5 py-3">Action</th>
                    <th className="px-5 py-3">Entity</th>
                    <th className="px-5 py-3">ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredActivity.map((a, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap">{fmtDateTime(a.timestamp)}</td>
                      <td className="px-5 py-3 text-slate-700 font-medium">{a.staff_email}</td>
                      <td className="px-5 py-3">
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-mono">{a.action}</span>
                      </td>
                      <td className="px-5 py-3 text-slate-600 capitalize">{a.entity_type}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-400">{a.entity_id?.slice(0, 8)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </BackOfficeLayout>
  );
};

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between py-2 border-b border-slate-100 last:border-0">
    <span className="text-slate-500">{label}</span><span className="font-medium text-slate-900">{value}</span>
  </div>
);

export default Settings;
