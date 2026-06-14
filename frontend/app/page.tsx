'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRightIcon, ShieldCheckIcon, TruckIcon, ArrowPathIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import { productsAPI } from '@/lib/api';
import type { Product } from '@/lib/api';
import ProductCard from '@/components/ui/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/Skeletons';

const categories = [
  { name: 'Electronics', icon: '💻', color: 'from-blue-500 to-indigo-600', href: '/products?category=Electronics' },
  { name: 'Clothing', icon: '👗', color: 'from-pink-500 to-rose-600', href: '/products?category=Clothing' },
  { name: 'Books', icon: '📚', color: 'from-amber-500 to-orange-600', href: '/products?category=Books' },
  { name: 'Home & Garden', icon: '🏡', color: 'from-green-500 to-teal-600', href: '/products?category=Home+%26+Garden' },
  { name: 'Sports', icon: '⚽', color: 'from-purple-500 to-violet-600', href: '/products?category=Sports' },
  { name: 'Beauty', icon: '💄', color: 'from-red-400 to-rose-500', href: '/products?category=Beauty' },
];

const features = [
  { icon: TruckIcon, title: 'Free Delivery', desc: 'On all orders above PKR 2,000' },
  { icon: ShieldCheckIcon, title: 'Secure Payments', desc: 'COD, Card, Easypaisa & JazzCash' },
  { icon: ArrowPathIcon, title: 'Easy Returns', desc: '30-day hassle-free return policy' },
  { icon: ChatBubbleLeftRightIcon, title: '24/7 Support', desc: 'Dedicated customer service team' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, newRes] = await Promise.all([
          productsAPI.getFeatured(),
          productsAPI.getAll({ sort: '-createdAt', limit: 4 }),
        ]);
        setFeatured(featRes.data.products);
        setNewArrivals(newRes.data.products);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="pt-20">
      {/* ── HERO ───────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-gray-950 via-gray-900 to-brand-950 text-white overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-600/5 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 z-10 animate-fade-in">
            <span className="inline-block bg-brand-600/20 text-brand-300 text-xs font-semibold px-3 py-1 rounded-full mb-4 tracking-wider uppercase">
              New Season Arrivals
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Discover <span className="text-brand-400">Premium</span><br />Products
            </h1>
            <p className="text-gray-300 text-lg mb-8 max-w-md">
              Shop the latest electronics, fashion, and more — all with free delivery and secure payments.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products" className="btn-primary text-base px-8 py-3 inline-flex items-center gap-2 shadow-brand">
                Shop Now <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link href="/products?featured=true" className="border border-white/20 text-white hover:bg-white/10 font-medium px-8 py-3 rounded-lg transition-colors inline-flex items-center gap-2">
                View Featured
              </Link>
            </div>
            {/* Stats */}
            <div className="flex gap-8 mt-10 pt-8 border-t border-white/10">
              {[['5K+', 'Products'], ['50K+', 'Customers'], ['4.9★', 'Rating']].map(([num, label]) => (
                <div key={label}>
                  <p className="text-2xl font-bold text-brand-400">{num}</p>
                  <p className="text-xs text-gray-400">{label}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Hero image collage */}
          <div className="flex-1 relative h-80 md:h-[480px] w-full z-10 hidden md:block">
            <div className="absolute top-0 right-16 w-48 h-56 rounded-2xl overflow-hidden shadow-2xl rotate-3 animate-slide-up">
              <Image src="https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400" alt="headphones" fill className="object-cover" />
            </div>
            <div className="absolute top-16 right-0 w-40 h-48 rounded-2xl overflow-hidden shadow-2xl -rotate-2" style={{ animationDelay: '0.1s' }}>
              <Image src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400" alt="shoes" fill className="object-cover" />
            </div>
            <div className="absolute bottom-0 right-24 w-44 h-52 rounded-2xl overflow-hidden shadow-2xl rotate-1" style={{ animationDelay: '0.2s' }}>
              <Image src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400" alt="laptop" fill className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────── */}
      <section className="py-10 bg-brand-50 border-y border-brand-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-brand-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ────────────────────────────────── */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-title">Shop by Category</h2>
            <p className="text-gray-500 mt-2">Find exactly what you're looking for</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat.name} href={cat.href} className="group flex flex-col items-center gap-3 p-5 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-card-hover transition-all duration-300 border border-transparent hover:border-gray-100">
                <div className={`w-14 h-14 bg-gradient-to-br ${cat.color} rounded-2xl flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform duration-300`}>
                  {cat.icon}
                </div>
                <span className="text-sm font-semibold text-gray-800 text-center leading-tight">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED ──────────────────────────────────── */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="text-gray-500 mt-1">Handpicked top selections</p>
            </div>
            <Link href="/products?featured=true" className="text-brand-600 hover:text-brand-700 text-sm font-semibold flex items-center gap-1">
              View All <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading
              ? Array(4).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
              : featured.slice(0, 4).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      </section>

      {/* ── PROMO BANNER ──────────────────────────────── */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-gradient-to-r from-brand-600 to-brand-800 rounded-3xl overflow-hidden p-10 md:p-16 text-white text-center">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 0%, transparent 50%), radial-gradient(circle at 80% 50%, white 0%, transparent 50%)' }} />
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 relative">
              Summer Sale — Up to 40% Off
            </h2>
            <p className="text-brand-100 text-lg mb-8 relative">Limited time offer on selected products. Don't miss out!</p>
            <Link href="/products" className="inline-flex items-center gap-2 bg-white text-brand-700 font-bold px-8 py-3 rounded-xl hover:bg-brand-50 transition-colors shadow-lg">
              Shop the Sale <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── NEW ARRIVALS ──────────────────────────────── */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title">New Arrivals</h2>
              <p className="text-gray-500 mt-1">Fresh picks just added</p>
            </div>
            <Link href="/products?sort=-createdAt" className="text-brand-600 hover:text-brand-700 text-sm font-semibold flex items-center gap-1">
              View All <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading
              ? Array(4).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
              : newArrivals.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
