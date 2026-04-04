import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import ProductCard from '@/components/site/ProductCard';

const CollectionPage: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const [collection, setCollection] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!handle) return;
      setLoading(true);
      const { data: c } = await supabase.from('ecom_collections').select('*').eq('handle', handle).single();
      if (!c) { setLoading(false); return; }
      setCollection(c);

      const { data: links } = await supabase.from('ecom_product_collections').select('product_id, position').eq('collection_id', c.id).order('position');
      if (!links?.length) { setProducts([]); setLoading(false); return; }

      const ids = links.map(l => l.product_id);
      const { data: prods } = await supabase.from('ecom_products').select('*').in('id', ids).eq('status', 'active');
      const ordered = ids.map(id => prods?.find(p => p.id === id)).filter(Boolean);
      setProducts(ordered as any[]);
      setLoading(false);
    };
    load();
  }, [handle]);

  return (
    <div className="min-h-screen bg-stone-50">
      <Header />
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-stone-900">{collection?.title || (loading ? '...' : 'Collection')}</h1>
          {collection?.description && <p className="mt-3 text-stone-700 max-w-2xl">{collection.description}</p>}
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <p className="text-stone-500">Loading...</p>
        ) : products.length === 0 ? (
          <p className="text-stone-500">No products in this collection yet.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default CollectionPage;
