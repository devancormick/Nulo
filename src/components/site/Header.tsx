import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, PawPrint, LayoutDashboard, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

const Header: React.FC = () => {
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const nav = [
    { label: 'Dogs', to: '/collections/dogs' },
    { label: 'Cats', to: '/collections/cats' },
    { label: 'Subscribe & Save', to: '/collections/subscriptions' },
    { label: 'Best Sellers', to: '/collections/best-sellers' },
    { label: 'About Nulo', to: '/about' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <PawPrint className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Nulo</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {nav.map(n => (
              <Link key={n.to} to={n.to} className="text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors">{n.label}</Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/account/subscriptions" className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors px-3 py-1.5 rounded-full border border-slate-200 hover:border-slate-400">
              <User className="w-3.5 h-3.5" /> My account
            </Link>
            <Link to="/backoffice" className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors px-3 py-1.5 rounded-full border border-slate-200 hover:border-slate-400">
              <LayoutDashboard className="w-3.5 h-3.5" /> Back office
            </Link>
            <button onClick={() => navigate('/cart')} className="relative p-2 hover:bg-slate-100 rounded-full transition" aria-label="Cart">
              <ShoppingBag className="w-5 h-5 text-slate-800" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">{itemCount}</span>
              )}
            </button>
            <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden pb-4 border-t border-slate-100 pt-4 space-y-1">
            {nav.map(n => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-700 hover:text-blue-600">{n.label}</Link>
            ))}
            <Link to="/account/subscriptions" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-500">My account</Link>
            <Link to="/backoffice" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-slate-500">Back office</Link>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
