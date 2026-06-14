'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArchiveBoxIcon, ExclamationTriangleIcon, XCircleIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { adminAPI } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Skeletons';

export default function AdminInventoryPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'out' | 'low' | 'ok'>('all');

  useEffect(() => {
    adminAPI.getInventory().then(res => setData(res.data.inventory)).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!data) return null;

  const filtered = data.products.filter((p: any) => {
    if (filter === 'out') return p.stock === 0;
    if (filter === 'low') return p.stock > 0 && p.stock <= 10;
    if (filter === 'ok') return p.stock > 10;
    return true;
  });

  const tabs = [
    { key: 'all', label: 'All', count: data.products.length, color: 'bg-gray-100 text-gray-700' },
    { key: 'out', label: 'Out of Stock', count: data.outOfStock, color: 'bg-red-100 text-red-700', icon: XCircleIcon },
    { key: 'low', label: 'Low Stock', count: data.lowStock, color: 'bg-orange-100 text-orange-700', icon: ExclamationTriangleIcon },
    { key: 'ok', label: 'In Stock', count: data.inStock, color: 'bg-green-100 text-green-700', icon: CheckCircleIcon },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ArchiveBoxIcon className="w-7 h-7 text-brand-600" />
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-500 mt-1">Manage product stock levels</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {tabs.map(({ key, label, count, color, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setFilter(key as any)}
            className={`card p-4 text-left transition-all ${filter === key ? 'ring-2 ring-brand-500' : 'hover:shadow-card-hover'}`}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
              {Icon && <Icon className="w-4 h-4 text-gray-400" />}
            </div>
            <p className="text-2xl font-bold text-gray-900">{count}</p>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Product', 'SKU', 'Category', 'Price', 'Stock', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">No products in this category</td></tr>
              ) : filtered.map((p: any) => (
                <tr key={p._id} className={`hover:bg-gray-50 transition-colors ${p.stock === 0 ? 'bg-red-50/40' : ''}`}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        {p.thumbnail && <Image src={p.thumbnail} alt={p.name} fill className="object-cover" />}
                      </div>
                      <p className="font-semibold text-gray-900 line-clamp-1 max-w-[200px]">{p.name}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{p.sku || '—'}</td>
                  <td className="px-5 py-3.5"><span className="badge bg-gray-100 text-gray-600">{p.category}</span></td>
                  <td className="px-5 py-3.5 font-semibold text-gray-900">{formatPrice(p.price)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`font-bold text-lg ${p.stock === 0 ? 'text-red-600' : p.stock <= 10 ? 'text-orange-500' : 'text-green-600'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {p.stock === 0
                      ? <span className="badge bg-red-100 text-red-700">Out of Stock</span>
                      : p.stock <= 5
                        ? <span className="badge bg-red-100 text-red-700">Critical</span>
                        : p.stock <= 10
                          ? <span className="badge bg-orange-100 text-orange-700">Low Stock</span>
                          : <span className="badge bg-green-100 text-green-700">In Stock</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/products`} className="text-xs font-semibold text-brand-600 hover:underline">Update Stock</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
