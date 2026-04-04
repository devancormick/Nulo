import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import ProductCard from '@/components/site/ProductCard';
import { ArrowRight, Leaf, ShieldCheck, Truck, HeartHandshake, Star, Check } from 'lucide-react';

const HERO_IMG = 'https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493625412_32defb4d.png';
const DOG_IMG = 'https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493749416_7fedb8c4.jpg';
const CAT_IMG = 'https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493768044_9caf16eb.jpg';

const HomePage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('ecom_products').select('*').eq('status', 'active').limit(8)
      .then(({ data }) => setProducts(data || []));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-slate-50 to-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full text-xs font-semibold text-blue-700 border border-blue-200 mb-5">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                Trusted by 50,000+ pet parents
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-[1.05] tracking-tight">
                Real food. <br /> Tail-wagging <span className="italic text-blue-600">happy</span> pets.
              </h1>
              <p className="mt-5 text-lg text-slate-700 max-w-xl leading-relaxed">
                Vet-formulated recipes made with human-grade ingredients, slow-cooked fresh and delivered to your door on your schedule.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link to="/build-plan" className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full transition shadow-lg shadow-blue-500/30">
                  Build my pet's plan <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/collections/best-sellers" className="inline-flex items-center justify-center px-7 py-4 bg-white hover:bg-slate-50 text-slate-900 font-semibold rounded-full transition border border-slate-200">
                  Shop best sellers
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <div className="flex">{[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</div>
                  <span className="font-semibold text-stone-800">4.9</span>
                  <span className="text-stone-500">(8,400+ reviews)</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl shadow-stone-900/10 bg-stone-200">
                <img src={HERO_IMG} alt="Happy pets" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 max-w-[260px]">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-stone-900">Vet approved</p>
                  <p className="text-[11px] text-stone-500">100% human-grade ingredients</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Leaf, label: 'Human-grade ingredients' },
            { icon: ShieldCheck, label: 'Vet-formulated recipes' },
            { icon: Truck, label: 'Free fresh delivery' },
            { icon: HeartHandshake, label: 'Cancel anytime' },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <f.icon className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-sm font-medium text-slate-800">{f.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SPECIES PICKER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-900">Who are you feeding today?</h2>
          <p className="mt-2 text-slate-600">Tailored recipes for your best friend.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            { to: '/collections/dogs', label: 'For Dogs', img: DOG_IMG, sub: '4 recipes · From €35.92/mo' },
            { to: '/collections/cats', label: 'For Cats', img: CAT_IMG, sub: '4 recipes · From €30.32/mo' },
          ].map(s => (
            <Link key={s.to} to={s.to} className="group relative aspect-[5/3] overflow-hidden rounded-3xl bg-stone-200">
              <img src={s.img} alt={s.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-900/70 via-stone-900/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <h3 className="font-serif text-3xl font-bold">{s.label}</h3>
                <p className="text-sm opacity-90 mt-1">{s.sub}</p>
                <span className="inline-flex items-center gap-1 mt-3 text-sm font-semibold">Shop now <ArrowRight className="w-4 h-4" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="bg-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-900">Fresh from our kitchen</h2>
              <p className="mt-2 text-slate-600">Subscribe & save 20% on every recipe.</p>
            </div>
            <Link to="/shop" className="hidden md:inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">View all <ArrowRight className="w-4 h-4" /></Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* SUBSCRIPTION CTA */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="font-serif text-3xl md:text-5xl font-bold leading-tight">Subscribe & save 20%.<br /> Forever.</h2>
            <p className="mt-4 text-white/90 text-lg max-w-lg">Auto-delivery on your schedule. Skip, swap or pause anytime — no contracts, no commitments.</p>
            <ul className="mt-6 space-y-2.5">
              {['20% off every order, for life','Free delivery on every box','Pause or cancel from your account','Personalised portions for your pet'].map(t => (
                <li key={t} className="flex items-start gap-2.5 text-sm">
                  <Check className="w-5 h-5 shrink-0 mt-0.5" /> <span>{t}</span>
                </li>
              ))}
            </ul>
            <Link to="/build-plan" className="inline-flex items-center gap-2 mt-8 px-7 py-4 bg-white text-blue-600 font-semibold rounded-full hover:bg-slate-50 transition shadow-lg">
              Start my plan <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-3xl p-8 border border-white/20">
            <p className="text-sm uppercase tracking-wider opacity-80 font-semibold">How it works</p>
            <ol className="mt-4 space-y-5">
              {[
                { n: '01', t: 'Tell us about your pet', d: 'Breed, age, weight, allergies — we get the full picture.' },
                { n: '02', t: 'We build a custom plan', d: 'Vet-approved portions delivered on your schedule.' },
                { n: '03', t: 'Fresh food, every month', d: 'Cancel, pause or swap anytime from your account.' },
              ].map(s => (
                <li key={s.n} className="flex gap-4">
                  <span className="font-serif text-3xl font-bold opacity-60 leading-none">{s.n}</span>
                  <div>
                    <p className="font-semibold">{s.t}</p>
                    <p className="text-sm text-white/85">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-900">Loved by pets, trusted by parents</h2>
          <div className="flex items-center justify-center gap-2 mt-3">
            <div className="flex">{[1,2,3,4,5].map(i => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}</div>
            <span className="text-sm text-slate-600">4.9 from 8,400+ verified reviews</span>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: 'Marie D.', pet: 'Bella, Labrador', q: "Bella's coat has never looked shinier. The chicken recipe is her absolute favourite — she literally runs to the bowl." },
            { name: 'Paul M.', pet: 'Max, Border Collie', q: "Subscription is the best thing ever. Box arrives on time, Max devours it, and I never have to think about it." },
            { name: 'Sophie B.', pet: 'Luna, British Shorthair', q: "Luna is super picky but she goes wild for the salmon pâté. Customer service is also top notch." },
          ].map((t, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex mb-3">{[1,2,3,4,5].map(j => <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</div>
              <p className="text-slate-700 leading-relaxed">"{t.q}"</p>
              <div className="mt-5 pt-5 border-t border-slate-100">
                <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                <p className="text-xs text-slate-500">{t.pet}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
