import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import ProductCard from '@/components/site/ProductCard';

const ShopPage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [type, setType] = useState<'all' | 'Dog Food' | 'Cat Food'>('all');
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [search, setSearch] = useState('');

  useEffect(() => {
    supabase.from('ecom_products').select('*').eq('status', 'active')
      .then(({ data }) => setProducts(data || []));
  }, []);

  const filtered = useMemo(() => {
    let items = [...products];
    if (type !== 'all') items = items.filter(p => p.product_type === type);
    if (search) items = items.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    if (sort === 'price-asc') items.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') items.sort((a, b) => b.price - a.price);
    return items;
  }, [products, type, sort, search]);

  return (
    <div className="min-h-screen bg-stone-50">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-stone-900">Our recipes</h1>
          <p className="mt-2 text-stone-600">Vet-formulated, slow-cooked, delivered fresh.</p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-8 p-4 bg-white rounded-2xl border border-stone-200">
          <div className="flex gap-2">
            {[
              { k: 'all', l: 'All' }, { k: 'Dog Food', l: 'Dogs' }, { k: 'Cat Food', l: 'Cats' }
            ].map(t => (
              <button key={t.k} onClick={() => setType(t.k as any)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${type === t.k ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}`}>
                {t.l}
              </button>
            ))}
          </div>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search recipes..."
            className="flex-1 px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-orange-400" />
          <select value={sort} onChange={e => setSort(e.target.value as any)}
            className="px-4 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm">
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <p className="text-sm text-stone-500 mb-4">{filtered.length} products</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ShopPage;
