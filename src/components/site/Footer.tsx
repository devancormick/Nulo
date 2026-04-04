import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PawPrint, Instagram, Facebook, Twitter, Check } from 'lucide-react';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await fetch('https://famous.ai/api/crm/69f264013864ce664ad6ffcd/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'footer-signup', tags: ['newsletter','nulo'] })
      });
      setDone(true); setEmail('');
    } catch {}
    setLoading(false);
  };

  return (
    <footer className="bg-slate-900 text-stone-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <PawPrint className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-xl font-bold text-white">Nulo</span>
            </div>
            <p className="text-sm leading-relaxed mb-6 max-w-md">Nulo — crafted nutrition, delivered fresh. Vet-formulated, human-grade meals loved by 50,000+ pet parents.</p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md">
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com"
                className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500" />
              <button type="submit" disabled={loading || done} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-emerald-600 text-white text-sm font-semibold rounded-lg transition flex items-center justify-center gap-2">
                {done ? (<><Check className="w-4 h-4" /> Subscribed</>) : loading ? '...' : 'Get 10% off'}
              </button>
            </form>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/collections/dogs" className="hover:text-white">For Dogs</Link></li>
              <li><Link to="/collections/cats" className="hover:text-white">For Cats</Link></li>
              <li><Link to="/collections/subscriptions" className="hover:text-white">Subscriptions</Link></li>
              <li><Link to="/collections/best-sellers" className="hover:text-white">Best Sellers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-white">Our Story</Link></li>
              <li><Link to="/about" className="hover:text-white">Ingredients</Link></li>
              <li><Link to="/about" className="hover:text-white">Vet team</Link></li>
              <li><Link to="/about" className="hover:text-white">Reviews</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Help</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/backoffice" className="hover:text-white">Back office</Link></li>
              <li><a href="#" className="hover:text-white">Contact us</a></li>
              <li><a href="#" className="hover:text-white">Shipping & returns</a></li>
              <li><a href="#" className="hover:text-white">FAQ</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} Nulo — Premium Pet Nutrition. Crafted with love.</p>
          <div className="flex gap-3">
            <a href="#" className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full"><Instagram className="w-4 h-4" /></a>
            <a href="#" className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full"><Facebook className="w-4 h-4" /></a>
            <a href="#" className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full"><Twitter className="w-4 h-4" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
