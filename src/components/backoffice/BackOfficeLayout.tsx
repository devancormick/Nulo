import React, { ReactNode, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, RefreshCw, ShoppingCart, Users, Package, Mail, Settings, PawPrint, ArrowLeft, LogOut } from 'lucide-react';

interface Props { children: ReactNode; title: string; subtitle?: string; }

const nav = [
  { to: '/backoffice', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/backoffice/subscriptions', icon: RefreshCw, label: 'Subscriptions' },
  { to: '/backoffice/orders', icon: ShoppingCart, label: 'Orders' },
  { to: '/backoffice/customers', icon: Users, label: 'Customers' },
  { to: '/backoffice/products', icon: Package, label: 'Products' },
  { to: '/backoffice/automations', icon: Mail, label: 'Automations' },
  { to: '/backoffice/settings', icon: Settings, label: 'Settings' },
];

const BackOfficeLayout: React.FC<Props> = ({ children, title, subtitle }) => {
  const loc = useLocation();
  const navigate = useNavigate();
  const isActive = (to: string, exact?: boolean) => exact ? loc.pathname === to : loc.pathname.startsWith(to);

  const session = (() => {
    try { return JSON.parse(localStorage.getItem('nulo_staff_session') || 'null'); } catch { return null; }
  })();

  useEffect(() => {
    if (!session) navigate('/backoffice/login');
  }, []);

  const signOut = () => {
    localStorage.removeItem('nulo_staff_session');
    navigate('/backoffice/login');
  };

  if (!session) return null;

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 fixed h-screen">
        <div className="p-5 border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2 text-white">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <PawPrint className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="font-serif font-bold leading-none">Nulo</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 mt-0.5">Admin</p>
            </div>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <p className="px-3 py-1 text-[10px] uppercase tracking-widest text-slate-600 font-semibold mt-1">Operations</p>
          {nav.slice(0, 5).map(n => (
            <Link key={n.to} to={n.to} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${isActive(n.to, n.exact) ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}>
              <n.icon className="w-4 h-4" /> {n.label}
            </Link>
          ))}
          <p className="px-3 py-1 text-[10px] uppercase tracking-widest text-slate-600 font-semibold mt-3">System</p>
          {nav.slice(5).map(n => (
            <Link key={n.to} to={n.to} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${isActive(n.to, n.exact) ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}>
              <n.icon className="w-4 h-4" /> {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-800">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500 hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to storefront
          </Link>
          <div className="px-3 py-2 mt-1 flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              {(session.name || session.email).slice(0, 1).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-slate-300 font-semibold truncate">{session.name || 'Admin'}</p>
              <p className="text-[10px] text-slate-500 truncate">{session.email}</p>
            </div>
            <button onClick={signOut} title="Sign out" className="p-1 text-slate-500 hover:text-white">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 md:ml-64">
        <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
          <div className="px-6 lg:px-10 py-5">
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-slate-900">{title}</h1>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        <div className="p-6 lg:p-10">{children}</div>
      </main>
    </div>
  );
};

export default BackOfficeLayout;
