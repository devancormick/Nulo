import React from 'react';
import { Link } from 'react-router-dom';
import { fmtPrice } from '@/lib/format';
import { Star } from 'lucide-react';

interface Props {
  product: any;
}

const ProductCard: React.FC<Props> = ({ product }) => {
  const img = product.images?.[0];
  const subPrice = Math.round((product.price || 0) * 0.8);

  return (
    <Link to={`/products/${product.handle}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-stone-100 mb-4">
        {img ? (
          <img src={img} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-400 text-sm">No image</div>
        )}
        {product.tags?.includes('bestseller') && (
          <span className="absolute top-3 left-3 bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">Bestseller</span>
        )}
        <span className="absolute top-3 right-3 bg-white/95 text-stone-900 text-[10px] font-semibold px-2.5 py-1 rounded-full">Save 20%</span>
      </div>
      <div>
        <div className="flex items-center gap-1 mb-1">
          {[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />)}
          <span className="text-[11px] text-stone-500 ml-1">4.9</span>
        </div>
        <h3 className="font-semibold text-stone-900 group-hover:text-blue-600 transition-colors text-sm md:text-base leading-snug">{product.name}</h3>
        <p className="text-xs text-stone-500 mt-0.5 line-clamp-1">{product.product_type}</p>
        <div className="flex items-baseline gap-2 mt-2">
          <span className="font-bold text-stone-900">{fmtPrice(subPrice)}</span>
          <span className="text-xs text-stone-400 line-through">{fmtPrice(product.price)}</span>
          <span className="text-[10px] text-emerald-600 font-semibold uppercase ml-auto">w/ subscription</span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
