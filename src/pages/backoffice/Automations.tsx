import React, { useState, useEffect } from 'react';
import BackOfficeLayout from '@/components/backoffice/BackOfficeLayout';
import { supabase } from '@/lib/supabase';
import { Mail, Clock, RefreshCw, Heart, AlertTriangle, Check } from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = {
  'order.placed': Heart,
  'contact.subscribed': RefreshCw,
  'contact.tagged': Check,
  'user.registered': Mail,
  'appointment.booked': Clock,
};

const SEED_FLOWS = [
  {
    name: 'Welcome series',
    trigger_type: 'order.placed',
    is_active: true,
    trigger_config: { desc: '3-email onboarding for new subscribers', display_trigger: 'On first order', sent: 4250 },
  },
  {
    name: 'Subscription renewal',
    trigger_type: 'contact.subscribed',
    is_active: true,
    trigger_config: { desc: 'Reminder 3 days before next delivery', display_trigger: 'Next delivery − 3 days', sent: 8120 },
  },
  {
    name: 'Win-back campaign',
    trigger_type: 'contact.tagged',
    is_active: false,
    trigger_config: { desc: 'Re-engage cancelled subscribers after 30 days', display_trigger: 'Subscription cancelled + 30d', sent: 612 },
  },
  {
    name: 'User onboarding',
    trigger_type: 'user.registered',
    is_active: true,
    trigger_config: { desc: 'Send welcome email on account creation', display_trigger: 'User registered', sent: 1830 },
  },
  {
    name: 'Appointment reminder',
    trigger_type: 'appointment.booked',
    is_active: true,
    trigger_config: { desc: 'Confirmation + reminder 24h before appointment', display_trigger: 'Appointment booked', sent: 970 },
  },
  {
    name: 'Review request',
    trigger_type: 'contact.tagged',
    is_active: true,
    trigger_config: { desc: 'Sent 7 days after delivered status', display_trigger: 'Order delivered + 7d', sent: 3870 },
  },
];

interface Flow {
  id: string;
  name: string;
  trigger_type: string;
  is_active: boolean;
  trigger_config: { desc?: string; display_trigger?: string; sent?: number };
}

const Automations: React.FC = () => {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('crm_flows')
        .select('*')
        .order('created_at');

      if (!error && data && data.length > 0) {
        setFlows(data);
      } else {
        // Seed defaults on first load
        const { data: seeded } = await supabase
          .from('crm_flows')
          .insert(SEED_FLOWS)
          .select();
        setFlows(seeded || []);
      }
      setLoading(false);
    })();
  }, []);

  const toggle = async (id: string) => {
    const flow = flows.find(f => f.id === id);
    if (!flow) return;
    const next = !flow.is_active;
    setFlows(prev => prev.map(f => f.id === id ? { ...f, is_active: next } : f));
    await supabase
      .from('crm_flows')
      .update({ is_active: next, updated_at: new Date().toISOString() })
      .eq('id', id);
  };

  return (
    <BackOfficeLayout title="Automations" subtitle="Email and workflow automations powering Nulo">
      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse h-36" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {flows.map(f => {
            const Icon = ICON_MAP[f.trigger_type] || AlertTriangle;
            const cfg = f.trigger_config || {};
            return (
              <div key={f.id} className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <button
                    onClick={() => toggle(f.id)}
                    className={`relative w-11 h-6 rounded-full transition ${f.is_active ? 'bg-emerald-500' : 'bg-stone-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${f.is_active ? 'translate-x-5' : ''}`} />
                  </button>
                </div>
                <h3 className="font-semibold text-stone-900">{f.name}</h3>
                {cfg.desc && <p className="text-sm text-stone-600 mt-1">{cfg.desc}</p>}
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    <span className="font-medium">Trigger:</span> {cfg.display_trigger || f.trigger_type}
                  </span>
                  {cfg.sent != null && (
                    <span className="font-semibold text-slate-700">{cfg.sent.toLocaleString()} sent</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </BackOfficeLayout>
  );
};

export default Automations;
