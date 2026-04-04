import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { useCart } from '@/contexts/CartContext';
import { fmtPrice } from '@/lib/format';
import { ArrowLeft, ArrowRight, Check, Sparkles, PawPrint, Scale, Activity, ShieldAlert, Mail, Loader2, Cat, Dog } from 'lucide-react';

type PetType = 'dog' | 'cat' | '';
type Activity = 'low' | 'medium' | 'high';

interface PetForm {
  name: string;
  pet_type: PetType;
  breed: string;
  age_years: number;
  weight_kg: number;
  activity_level: Activity;
  allergies: string[];
  email: string;
}

const DOG_BREEDS = ['Mixed breed','Labrador','Golden Retriever','French Bulldog','German Shepherd','Border Collie','Poodle','Jack Russell','Chihuahua','Cavalier King Charles','Other'];
const CAT_BREEDS = ['Mixed breed','British Shorthair','Maine Coon','Persian','Siamese','Ragdoll','Bengal','Sphynx','Russian Blue','Other'];
const COMMON_ALLERGIES = ['Chicken','Beef','Salmon','Turkey','Duck','Grain','Dairy','Egg'];

const STEPS = [
  { key: 'type', label: 'Pet type', icon: PawPrint },
  { key: 'about', label: 'About', icon: Sparkles },
  { key: 'body', label: 'Body', icon: Scale },
  { key: 'activity', label: 'Activity', icon: Activity },
  { key: 'allergies', label: 'Allergies', icon: ShieldAlert },
  { key: 'email', label: 'Get plan', icon: Mail },
];

const BuildPlanPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState<PetForm>({
    name: '', pet_type: '', breed: '', age_years: 3, weight_kg: 10, activity_level: 'medium', allergies: [], email: ''
  });

  const set = (patch: Partial<PetForm>) => setForm(f => ({ ...f, ...patch }));

  const canNext = useMemo(() => {
    switch (STEPS[step].key) {
      case 'type': return !!form.pet_type;
      case 'about': return !!form.name && !!form.breed && form.age_years > 0;
      case 'body': return form.weight_kg > 0;
      case 'activity': return !!form.activity_level;
      case 'allergies': return true;
      case 'email': return /\S+@\S+\.\S+/.test(form.email);
      default: return false;
    }
  }, [step, form]);

  const next = async () => {
    if (!canNext) return;
    if (STEPS[step].key === 'email') {
      await submit();
      return;
    }
    setStep(s => Math.min(STEPS.length - 1, s + 1));
  };

  const back = () => setStep(s => Math.max(0, s - 1));

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      // 1) Get AI recommendation
      const { data, error: fnErr } = await supabase.functions.invoke('recommend-plan', { body: { pet: form } });
      if (fnErr) throw fnErr;
      if (!data?.success) throw new Error(data?.error || 'Recommendation failed');

      // 2) Subscribe email to CRM
      fetch('https://famous.ai/api/crm/69f264013864ce664ad6ffcd/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, name: form.name, source: 'build-plan-wizard', tags: ['build-plan', form.pet_type] })
      }).catch(() => {});

      // 3) Upsert customer + save pet profile
      const { data: customer } = await supabase.from('ecom_customers')
        .upsert({ email: form.email, name: form.name }, { onConflict: 'email' })
        .select('id').single();

      await supabase.from('hk_pets').insert({
        customer_id: customer?.id, customer_email: form.email,
        name: form.name, pet_type: form.pet_type, breed: form.breed,
        age_years: form.age_years, weight_kg: form.weight_kg,
        activity_level: form.activity_level, allergies: form.allergies,
        recommended_product_id: data.product.id,
        recommended_product_handle: data.product.handle,
        daily_portion_grams: data.daily_portion_grams,
        monthly_portions: data.monthly_portions,
        recommendation_reason: data.reason
      });

      setRecommendation(data);
    } catch (e: any) {
      setError(e?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const startSubscription = () => {
    if (!recommendation) return;
    const subPrice = Math.round(recommendation.product.price_cents * 0.8);
    addToCart({
      product_id: recommendation.product.id,
      name: recommendation.product.name,
      sku: recommendation.product.handle,
      price: subPrice,
      image: recommendation.product.image,
      is_subscription: true,
      plan_interval: 'monthly',
      variant_title: `Subscription · monthly · for ${form.name}`,
    }, recommendation.monthly_portions);
    navigate('/cart');
  };

  const toggleAllergy = (a: string) => {
    set({ allergies: form.allergies.includes(a) ? form.allergies.filter(x => x !== a) : [...form.allergies, a] });
  };

  const stepKey = STEPS[step].key;
  const breedOptions = form.pet_type === 'cat' ? CAT_BREEDS : DOG_BREEDS;

  // RESULT VIEW
  if (recommendation) {
    const subPrice = Math.round(recommendation.product.price_cents * 0.8);
    const monthlyTotal = subPrice * recommendation.monthly_portions;
    return (
      <div className="min-h-screen bg-stone-50">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4 border border-emerald-200">
              <Check className="w-3.5 h-3.5" /> AI-recommended
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-stone-900">{form.name}'s perfect plan</h1>
            <p className="mt-3 text-stone-600">Vet-formulated and personalized just for {form.name}.</p>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
            <div className="grid md:grid-cols-2">
              <div className="aspect-square md:aspect-auto bg-stone-100">
                <img src={recommendation.product.image} alt={recommendation.product.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 md:p-8">
                <p className="text-xs uppercase tracking-wider text-orange-600 font-bold">Recommended recipe</p>
                <h2 className="font-serif text-2xl font-bold text-stone-900 mt-1">{recommendation.product.name}</h2>
                <p className="text-sm text-stone-700 mt-3 leading-relaxed">{recommendation.reason}</p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Stat label="Daily portion" value={`${recommendation.daily_portion_grams}g`} />
                  <Stat label="Monthly bags" value={`${recommendation.monthly_portions}`} />
                </div>

                <div className="mt-6 p-4 bg-orange-50 border border-orange-100 rounded-2xl">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <p className="text-xs font-semibold text-stone-700 uppercase tracking-wider">Monthly subscription</p>
                      <p className="text-[11px] text-emerald-700 font-semibold">Save 20% · Free delivery</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-stone-900">{fmtPrice(monthlyTotal)}</p>
                      <p className="text-[11px] text-stone-500 line-through">{fmtPrice(Math.round(recommendation.product.price_cents * recommendation.monthly_portions))}</p>
                    </div>
                  </div>
                </div>

                <button onClick={startSubscription}
                  className="w-full mt-5 py-4 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-full transition shadow-lg shadow-orange-500/30 inline-flex items-center justify-center gap-2">
                  Start {form.name}'s plan <ArrowRight className="w-4 h-4" />
                </button>
                <p className="text-[11px] text-center text-stone-500 mt-3">Cancel, pause or swap anytime · No commitment</p>
              </div>
            </div>
          </div>

          <div className="text-center mt-6">
            <button onClick={() => { setRecommendation(null); setStep(0); }} className="text-sm text-stone-500 hover:text-stone-900 underline">Start over</button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-10 md:py-16">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs uppercase tracking-wider text-stone-500 font-semibold">Step {step + 1} of {STEPS.length}</p>
            <p className="text-xs text-stone-500">{STEPS[step].label}</p>
          </div>
          <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-stone-200 p-6 md:p-10 shadow-sm">
          {stepKey === 'type' && (
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">Who are we feeding?</h2>
              <p className="mt-2 text-stone-600">Let's start with the basics.</p>
              <div className="grid grid-cols-2 gap-4 mt-8">
                {([
                  { key: 'dog', label: 'Dog', icon: Dog },
                  { key: 'cat', label: 'Cat', icon: Cat },
                ] as const).map(o => (
                  <button key={o.key} onClick={() => set({ pet_type: o.key })}
                    className={`relative aspect-square rounded-3xl border-2 p-6 transition flex flex-col items-center justify-center gap-3 ${form.pet_type === o.key ? 'border-orange-500 bg-orange-50' : 'border-stone-200 hover:border-stone-300 bg-white'}`}>
                    <o.icon className={`w-12 h-12 ${form.pet_type === o.key ? 'text-orange-600' : 'text-stone-400'}`} />
                    <span className="font-serif text-2xl font-bold">{o.label}</span>
                    {form.pet_type === o.key && <span className="absolute top-3 right-3 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center"><Check className="w-3.5 h-3.5 text-white" /></span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {stepKey === 'about' && (
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">Tell us about your {form.pet_type}</h2>
              <p className="mt-2 text-stone-600">Name, breed and age — so we can personalize.</p>
              <div className="space-y-4 mt-8">
                <Field label="Name">
                  <input value={form.name} onChange={e => set({ name: e.target.value })} placeholder={form.pet_type === 'cat' ? 'Luna' : 'Bella'}
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-base focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100" />
                </Field>
                <Field label="Breed">
                  <select value={form.breed} onChange={e => set({ breed: e.target.value })}
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-base bg-white focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100">
                    <option value="">Select a breed…</option>
                    {breedOptions.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </Field>
                <Field label={`Age (in years) — ${form.age_years} year${form.age_years > 1 ? 's' : ''}`}>
                  <input type="range" min={0} max={20} step={1} value={form.age_years} onChange={e => set({ age_years: Number(e.target.value) })}
                    className="w-full accent-orange-500" />
                  <div className="flex justify-between text-[10px] text-stone-400 mt-1"><span>Puppy</span><span>Adult</span><span>Senior</span></div>
                </Field>
              </div>
            </div>
          )}

          {stepKey === 'body' && (
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">How much does {form.name} weigh?</h2>
              <p className="mt-2 text-stone-600">We'll use this to calculate the perfect daily portion.</p>
              <div className="mt-8">
                <div className="text-center mb-6">
                  <p className="font-serif text-6xl font-bold text-orange-600">{form.weight_kg}<span className="text-2xl text-stone-500 ml-2">kg</span></p>
                </div>
                <input type="range" min={0.5} max={form.pet_type === 'cat' ? 12 : 80} step={0.5} value={form.weight_kg}
                  onChange={e => set({ weight_kg: Number(e.target.value) })} className="w-full accent-orange-500" />
                <div className="flex justify-between text-xs text-stone-500 mt-2">
                  <span>0.5 kg</span><span>{form.pet_type === 'cat' ? '12' : '80'} kg</span>
                </div>
                <div className="mt-6 grid grid-cols-4 gap-2">
                  {(form.pet_type === 'cat' ? [3,4,5,6] : [5,15,25,40]).map(w => (
                    <button key={w} onClick={() => set({ weight_kg: w })}
                      className={`py-2 rounded-lg text-sm font-medium border transition ${form.weight_kg === w ? 'bg-stone-900 text-white border-stone-900' : 'bg-white border-stone-200 hover:border-stone-400'}`}>
                      {w} kg
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {stepKey === 'activity' && (
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">How active is {form.name}?</h2>
              <p className="mt-2 text-stone-600">This adjusts daily calorie needs.</p>
              <div className="space-y-3 mt-8">
                {([
                  { key: 'low', label: 'Low', desc: 'Mostly indoors, gentle walks' },
                  { key: 'medium', label: 'Medium', desc: 'Daily walks, some play' },
                  { key: 'high', label: 'High', desc: 'Long runs, very active' },
                ] as const).map(o => (
                  <button key={o.key} onClick={() => set({ activity_level: o.key })}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition flex items-center gap-4 ${form.activity_level === o.key ? 'border-orange-500 bg-orange-50' : 'border-stone-200 hover:border-stone-300'}`}>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${form.activity_level === o.key ? 'border-orange-500 bg-orange-500' : 'border-stone-300'}`}>
                      {form.activity_level === o.key && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-stone-900">{o.label}</p>
                      <p className="text-sm text-stone-500">{o.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {stepKey === 'allergies' && (
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">Any allergies?</h2>
              <p className="mt-2 text-stone-600">We'll skip recipes containing these ingredients.</p>
              <div className="flex flex-wrap gap-2 mt-8">
                {COMMON_ALLERGIES.map(a => (
                  <button key={a} onClick={() => toggleAllergy(a)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition ${form.allergies.includes(a) ? 'bg-stone-900 text-white border-stone-900' : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'}`}>
                    {form.allergies.includes(a) && <Check className="w-3 h-3 inline mr-1.5 -mt-0.5" />}{a}
                  </button>
                ))}
              </div>
              <p className="text-xs text-stone-500 mt-6">No allergies? Just continue — we'll find the perfect match.</p>
            </div>
          )}

          {stepKey === 'email' && (
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-stone-900">Where should we send the plan?</h2>
              <p className="mt-2 text-stone-600">We'll save {form.name}'s profile so you can manage everything later.</p>
              <div className="mt-8">
                <Field label="Your email">
                  <input type="email" value={form.email} onChange={e => set({ email: e.target.value })} placeholder="you@example.com"
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-base focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100" />
                </Field>
                <div className="mt-5 p-4 bg-stone-50 rounded-xl text-xs text-stone-600 space-y-1">
                  <p className="font-semibold text-stone-800 mb-2">Quick recap for {form.name}:</p>
                  <p>· {form.pet_type === 'cat' ? '🐱' : '🐶'} {form.breed} · {form.age_years}y · {form.weight_kg}kg</p>
                  <p>· Activity: <span className="capitalize">{form.activity_level}</span></p>
                  <p>· Allergies: {form.allergies.length ? form.allergies.join(', ') : 'none'}</p>
                </div>
                {error && <p className="mt-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{error}</p>}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-10 pt-6 border-t border-stone-100">
            <button onClick={back} disabled={step === 0 || submitting}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 disabled:opacity-30 disabled:cursor-not-allowed">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button onClick={next} disabled={!canNext || submitting}
              className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-full transition shadow-md shadow-orange-500/20">
              {submitting ? (<><Loader2 className="w-4 h-4 animate-spin" /> Building plan…</>) :
                stepKey === 'email' ? (<>Get my plan <Sparkles className="w-4 h-4" /></>) :
                (<>Continue <ArrowRight className="w-4 h-4" /></>)}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">Powered by Nulo's vet nutrition AI · Free, no commitment</p>
      </div>
      <Footer />
    </div>
  );
};

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">{label}</label>
    {children}
  </div>
);

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-stone-50 rounded-xl p-3 border border-stone-100">
    <p className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">{label}</p>
    <p className="text-lg font-bold text-stone-900 mt-0.5">{value}</p>
  </div>
);

export default BuildPlanPage;
