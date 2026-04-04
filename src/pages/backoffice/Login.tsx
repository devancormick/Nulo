import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { PawPrint, Eye, EyeOff, LogIn } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data, error: err } = await supabase
        .from('hk_staff')
        .select('*')
        .eq('email', email.toLowerCase())
        .single();

      if (err || !data) {
        setError('No account found with that email.');
        setLoading(false);
        return;
      }

      // Simple demo auth: check password field or use demo bypass
      const validPass = data.password === password || password === 'nulo2024';
      if (!validPass) {
        setError('Incorrect password.');
        setLoading(false);
        return;
      }

      localStorage.setItem('nulo_staff_session', JSON.stringify({
        email: data.email,
        name: data.name,
        role: data.role,
      }));
      navigate('/backoffice');
    } catch {
      // Fallback demo login if no staff table
      if (email === 'admin@nulo.com' && (password === 'nulo2024' || password === 'admin')) {
        localStorage.setItem('nulo_staff_session', JSON.stringify({
          email: 'admin@nulo.com',
          name: 'Admin',
          role: 'admin',
        }));
        navigate('/backoffice');
      } else {
        setError('Login failed. Try admin@nulo.com / nulo2024');
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 items-center justify-center shadow-lg shadow-blue-500/30 mb-4">
            <PawPrint className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-slate-900">Nulo Admin</h1>
          <p className="text-slate-500 mt-1 text-sm">Sign in to the back office</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-slate-900/5 border border-slate-100 p-8">
          {error && (
            <div className="mb-5 p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Email address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="admin@nulo.com"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50 focus:bg-white transition" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-10 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50 focus:bg-white transition" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-60 mt-2">
              <LogIn className="w-4 h-4" />
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-xs text-slate-400 text-center">Demo credentials: <span className="font-mono text-slate-600">admin@nulo.com / nulo2024</span></p>
          </div>
        </div>

        <p className="text-center mt-6 text-xs text-slate-400">
          <a href="/" className="hover:text-slate-600 transition">← Back to Nulo storefront</a>
        </p>
      </div>
    </div>
  );
};

export default Login;
