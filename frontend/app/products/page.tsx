'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AdjustmentsHorizontalIcon, XMarkIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { productsAPI } from '@/lib/api';
import type { Product } from '@/lib/api';
import ProductCard from '@/components/ui/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/Skeletons';

const categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Food', 'Other'];
const sortOptions = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Best Rated', value: '-ratings.average' },
  { label: 'Most Popular', value: '-ratings.count' },
];

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') || '-createdAt',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  });

  const fetchProducts = useCallback(async (currentPage = 1) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page: currentPage, limit: 12 };
      if (filters.category) params.category = filters.category;
      if (filters.search) params.search = filters.search;
      if (filters.sort) params.sort = filters.sort;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;

      const res = await productsAPI.getAll(params as any);
      setProducts(res.data.products);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchProducts(page); }, [filters, page]);

  const updateFilter = (key: string, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ category: '', search: '', sort: '-createdAt', minPrice: '', maxPrice: '' });
    setPage(1);
  };

  const activeFiltersCount = [filters.category, filters.minPrice, filters.maxPrice].filter(Boolean).length;

  return (
    <div className="pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="section-title">{filters.category || 'All Products'}</h1>
            {filters.search && <p className="text-gray-500 mt-1">Search: "<strong>{filters.search}</strong>"</p>}
            <p className="text-sm text-gray-500 mt-1">{loading ? '...' : `${total} products found`}</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Sort */}
            <select
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="input-field w-auto text-sm"
            >
              {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            {/* Filter toggle (mobile) */}
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors lg:hidden"
            >
              <FunnelIcon className="w-4 h-4" />
              Filters {activeFiltersCount > 0 && <span className="badge bg-brand-100 text-brand-700">{activeFiltersCount}</span>}
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* ── SIDEBAR FILTERS ── */}
          <aside className={`w-64 flex-shrink-0 ${filtersOpen ? 'block' : 'hidden'} lg:block`}>
            <div className="card p-5 sticky top-24">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <AdjustmentsHorizontalIcon className="w-4 h-4" /> Filters
                </h3>
                {activeFiltersCount > 0 && (
                  <button onClick={clearFilters} className="text-xs text-brand-600 hover:underline flex items-center gap-1">
                    <XMarkIcon className="w-3 h-3" /> Clear all
                  </button>
                )}
              </div>

              {/* Category */}
              <div className="mb-6">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Category</h4>
                <div className="space-y-1">
                  <button
                    onClick={() => updateFilter('category', '')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!filters.category ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
                  >
                    All Categories
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateFilter('category', c)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${filters.category === c ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Price Range (PKR)</h4>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) => updateFilter('minPrice', e.target.value)}
                    className="input-field text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) => updateFilter('maxPrice', e.target.value)}
                    className="input-field text-sm"
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* ── PRODUCTS GRID ── */}
          <div className="flex-1">
            {/* Active filter chips */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {filters.category && (
                  <span className="badge bg-brand-100 text-brand-700 gap-1 cursor-pointer" onClick={() => updateFilter('category', '')}>
                    {filters.category} <XMarkIcon className="w-3 h-3" />
                  </span>
                )}
                {filters.minPrice && (
                  <span className="badge bg-brand-100 text-brand-700 gap-1 cursor-pointer" onClick={() => updateFilter('minPrice', '')}>
                    Min: PKR {filters.minPrice} <XMarkIcon className="w-3 h-3" />
                  </span>
                )}
                {filters.maxPrice && (
                  <span className="badge bg-brand-100 text-brand-700 gap-1 cursor-pointer" onClick={() => updateFilter('maxPrice', '')}>
                    Max: PKR {filters.maxPrice} <XMarkIcon className="w-3 h-3" />
                  </span>
                )}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array(9).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-6xl mb-4">🔍</p>
                <h3 className="text-xl font-display font-bold text-gray-800">No products found</h3>
                <p className="text-gray-500 mt-2">Try adjusting your filters or search query</p>
                <button onClick={clearFilters} className="btn-primary mt-6">Clear All Filters</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((p) => <ProductCard key={p._id} product={p} />)}
                </div>
                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50">← Prev</button>
                    {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                      <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${page === p ? 'bg-brand-600 text-white' : 'hover:bg-gray-50 border'}`}>{p}</button>
                    ))}
                    <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50">Next →</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
