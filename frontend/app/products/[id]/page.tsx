'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  ShoppingCartIcon, StarIcon, TruckIcon, ShieldCheckIcon,
  MinusIcon, PlusIcon, ArrowLeftIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import { productsAPI } from '@/lib/api';
import type { Product } from '@/lib/api';
import { useCartStore, useAuthStore } from '@/lib/store';
import { formatPrice, formatDate, discountPercent, stockStatus } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Skeletons';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await productsAPI.getById(id);
        setProduct(res.data.product);
      } catch { router.push('/products'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  if (loading) return <div className="pt-20"><PageLoader /></div>;
  if (!product) return null;

  const stock = stockStatus(product.stock);
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  const handleAddToCart = () => {
    addItem(product, qty);
    toast.success(`Added ${qty} × ${product.name.slice(0, 20)}... to cart`);
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to add a review'); return; }
    setSubmittingReview(true);
    try {
      await productsAPI.addReview(id, reviewForm);
      toast.success('Review submitted!');
      const res = await productsAPI.getById(id);
      setProduct(res.data.product);
      setReviewForm({ rating: 5, comment: '' });
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Failed to submit review');
    } finally { setSubmittingReview(false); }
  };

  const images = product.images.length > 0 ? product.images : [{ url: product.thumbnail, alt: product.name }];

  return (
    <div className="pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <button onClick={() => router.back()} className="flex items-center gap-1 hover:text-brand-600 transition-colors">
            <ArrowLeftIcon className="w-4 h-4" /> Back
          </button>
          <span>/</span>
          <a href="/products" className="hover:text-brand-600">{product.category}</a>
          <span>/</span>
          <span className="text-gray-900 truncate max-w-xs">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* ── IMAGES ── */}
          <div>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 mb-3">
              <Image src={images[selectedImage]?.url || product.thumbnail} alt={product.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
              {hasDiscount && (
                <div className="absolute top-4 left-4 badge bg-red-500 text-white text-sm font-bold px-3 py-1">
                  -{discountPercent(product.originalPrice!, product.price)}% OFF
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImage(i)} className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === i ? 'border-brand-600' : 'border-gray-200'}`}>
                    <Image src={img.url} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── DETAILS ── */}
          <div className="space-y-6">
            {product.brand && <p className="text-sm text-gray-400 font-medium uppercase tracking-widest">{product.brand}</p>}
            <h1 className="font-display text-3xl font-bold text-gray-900 leading-tight">{product.name}</h1>

            {/* Rating */}
            {product.ratings.count > 0 && (
              <div className="flex items-center gap-3">
                <div className="flex">
                  {[1,2,3,4,5].map((s) => s <= Math.round(product.ratings.average)
                    ? <StarSolid key={s} className="w-5 h-5 star-filled" />
                    : <StarIcon key={s} className="w-5 h-5 star-empty" />
                  )}
                </div>
                <span className="text-sm font-semibold text-gray-700">{product.ratings.average}</span>
                <span className="text-sm text-gray-500">({product.ratings.count} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-brand-600">{formatPrice(product.price)}</span>
              {hasDiscount && <span className="text-xl text-gray-400 line-through">{formatPrice(product.originalPrice!)}</span>}
            </div>

            {product.shortDescription && (
              <p className="text-gray-600 text-sm leading-relaxed">{product.shortDescription}</p>
            )}

            {/* Stock & SKU */}
            <div className="flex items-center gap-4 text-sm">
              <span className={`font-semibold ${stock.color}`}>● {stock.label}</span>
              {product.sku && <span className="text-gray-400">SKU: {product.sku}</span>}
            </div>

            {/* Quantity */}
            {product.stock > 0 && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700">Quantity:</span>
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors">
                    <MinusIcon className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-semibold text-gray-900">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors">
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-xs text-gray-400">{product.stock} available</span>
              </div>
            )}

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={handleAddToCart} disabled={product.stock === 0} className="flex-1 btn-primary text-base py-3 flex items-center justify-center gap-2">
                <ShoppingCartIcon className="w-5 h-5" />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                onClick={() => { handleAddToCart(); router.push('/checkout'); }}
                disabled={product.stock === 0}
                className="flex-1 btn-outline text-base py-3"
              >
                Buy Now
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100">
              {[
                [TruckIcon, 'Free Delivery', 'On orders above PKR 2,000'],
                [ShieldCheckIcon, 'Secure Payment', 'Multiple payment options'],
              ].map(([Icon, t, d]: any) => (
                <div key={t} className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
                  <Icon className="w-5 h-5 text-brand-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{t}</p>
                    <p className="text-xs text-gray-500">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── DESCRIPTION ── */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-4">Description</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>

            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-6">
                {product.tags.map((t) => <span key={t} className="badge bg-gray-100 text-gray-600 text-xs">#{t}</span>)}
              </div>
            )}
          </div>

          {/* ── REVIEWS ── */}
          <div>
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-4">Reviews</h2>

            {/* Review form */}
            <form onSubmit={handleReview} className="card p-4 mb-6">
              <h3 className="text-sm font-semibold mb-3">Write a Review</h3>
              <div className="flex gap-1 mb-3">
                {[1,2,3,4,5].map((s) => (
                  <button key={s} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: s }))}>
                    {s <= reviewForm.rating ? <StarSolid className="w-6 h-6 star-filled" /> : <StarIcon className="w-6 h-6 star-empty" />}
                  </button>
                ))}
              </div>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                placeholder="Share your experience..."
                rows={3}
                className="input-field text-sm resize-none mb-3"
                required
              />
              <button type="submit" disabled={submittingReview} className="btn-primary w-full text-sm py-2">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>

            {/* Review list */}
            <div className="space-y-4">
              {product.reviews.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-6">No reviews yet. Be the first!</p>
              ) : product.reviews.map((r) => (
                <div key={r._id} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{r.name}</p>
                      <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                    </div>
                    <div className="flex">
                      {[1,2,3,4,5].map((s) => s <= r.rating
                        ? <StarSolid key={s} className="w-3.5 h-3.5 star-filled" />
                        : <StarIcon key={s} className="w-3.5 h-3.5 star-empty" />
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
