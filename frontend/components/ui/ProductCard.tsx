'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCartIcon, HeartIcon, StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import { useCartStore } from '@/lib/store';
import { formatPrice, discountPercent, stockStatus } from '@/lib/utils';
import type { Product } from '@/lib/api';

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'compact';
}

export default function ProductCard({ product, variant = 'default' }: ProductCardProps) {
  const { addItem } = useCartStore();
  const stock = stockStatus(product.stock);
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) return;
    addItem(product);
    toast.success(`${product.name.slice(0, 25)}... added to cart!`);
  };

  return (
    <Link href={`/products/${product._id}`} className="group block">
      <div className="card overflow-hidden">
        {/* Image */}
        <div className="product-img-container relative aspect-square bg-gray-50">
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover"
          />
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {hasDiscount && (
              <span className="badge bg-red-500 text-white text-[10px] font-bold">
                -{discountPercent(product.originalPrice!, product.price)}%
              </span>
            )}
            {product.isFeatured && (
              <span className="badge bg-brand-600 text-white text-[10px]">Featured</span>
            )}
            {product.stock === 0 && (
              <span className="badge bg-gray-800 text-white text-[10px]">Out of Stock</span>
            )}
          </div>
          {/* Quick add on hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="w-full bg-white/95 backdrop-blur text-gray-900 text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-2 hover:bg-brand-600 hover:text-white transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCartIcon className="w-4 h-4" />
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          {product.brand && (
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">{product.brand}</p>
          )}
          <h3 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 mb-2 group-hover:text-brand-600 transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          {product.ratings.count > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  star <= Math.round(product.ratings.average)
                    ? <StarSolid key={star} className="w-3 h-3 star-filled" />
                    : <StarIcon key={star} className="w-3 h-3 star-empty" />
                ))}
              </div>
              <span className="text-xs text-gray-500">({product.ratings.count})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-end gap-2">
            <span className="text-base font-bold text-brand-600">{formatPrice(product.price)}</span>
            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through">{formatPrice(product.originalPrice!)}</span>
            )}
          </div>

          {/* Stock indicator */}
          <p className={`text-xs mt-1 font-medium ${stock.color}`}>{stock.label}</p>
        </div>
      </div>
    </Link>
  );
}
