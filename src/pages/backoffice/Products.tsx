import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import BackOfficeLayout from '@/components/backoffice/BackOfficeLayout';
import { fmtPrice } from '@/lib/format';
import { Package, Pencil, X, AlertTriangle, ToggleLeft, ToggleRight } from 'lucide-react';

const Products: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', price: '', description: '', inventory_qty: '', status: 'active' });
  const [saving, setSaving] = useState(false);

  const load = () => supabase.from('ecom_products').select('*').order('created_at').then(({ data }) => setProducts(data || []));
  useEffect(() => { load(); }, []);

  const openEdit = (p: any) => {
    setEditing(p);
    setForm({
      name: p.name || '',
      price: p.price ? String(Math.round(p.price / 100)) : '',
      description: p.description || '',
      inventory_qty: String(p.inventory_qty ?? ''),
      status: p.status || 'active',
    });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    await supabase.from('ecom_products').update({
      name: form.name,
      price: Math.round(parseFloat(form.price) * 100),
      description: form.description,
      inventory_qty: parseInt(form.inventory_qty) || 0,
      status: form.status,
      updated_at: new Date().toISOString(),
    }).eq('id', editing.id);
    await load();
    setEditing(null);
    setSaving(false);
  };

  const toggleStatus = async (p: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = p.status === 'active' ? 'inactive' : 'active';
    await supabase.from('ecom_products').update({ status: next, updated_at: new Date().toISOString() }).eq('id', p.id);
    setProducts(products.map(x => x.id === p.id ? { ...x, status: next } : x));
  };

  return (
    <BackOfficeLayout title="Products" subtitle="Catalog of recipes and SKUs">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.length === 0 && (
          <div className="col-span-3 bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Package className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No products found.</p>
          </div>
        )}
        {products.map(p => (
          <div key={p.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition">
            <div className="aspect-video bg-slate-100 relative">
              {p.images?.[0] ? <img src={p.images[0]} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center"><Package className="w-8 h-8 text-slate-400" /></div>}
              {(p.inventory_qty ?? 99) < 10 && (
                <div className="absolute top-2 left-2 flex items-center gap-1 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  <AlertTriangle className="w-3 h-3" /> Low stock
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-slate-900 text-sm">{p.name}</p>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(e) => toggleStatus(p, e)} title="Toggle status" className="p-1 text-slate-400 hover:text-blue-600 transition">
                    {p.status === 'active' ? <ToggleRight className="w-5 h-5 text-emerald-500" /> : <ToggleLeft className="w-5 h-5 text-slate-400" />}
                  </button>
                  <button onClick={() => openEdit(p)} className="p-1 text-slate-400 hover:text-blue-600 transition">
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-1">{p.product_type} · SKU {p.sku}</p>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-bold text-slate-900">{fmtPrice(p.price)}</span>
                <span className={`text-xs font-semibold ${(p.inventory_qty ?? 99) < 10 ? 'text-amber-600' : 'text-slate-500'}`}>
                  Stock: {p.inventory_qty ?? '—'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-slate-900">Edit product</h3>
              <button onClick={() => setEditing(null)} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={save} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Name</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Price (€)</label>
                  <input type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50" />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Stock qty</label>
                  <input type="number" value={form.inventory_qty} onChange={e => setForm(f => ({ ...f, inventory_qty: e.target.value }))}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50 resize-none" />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-slate-50">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm disabled:opacity-60 transition">
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </BackOfficeLayout>
  );
};

export default Products;
