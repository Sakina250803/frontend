'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CurrencyDollarIcon, ShoppingBagIcon, UsersIcon,
  ClipboardDocumentListIcon, ExclamationTriangleIcon, ArrowTrendingUpIcon,
  ClockIcon, CheckCircleIcon
} from '@heroicons/react/24/outline';
import { adminAPI } from '@/lib/api';
import { formatPrice, formatDate, orderStatusColor } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Skeletons';

interface DashboardData {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  paidOrders: number;
  lowStockProducts: any[];
  recentOrders: any[];
  topProducts: any[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(res => setData(res.data.dashboard))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!data) return null;

  const stats = [
    { label: 'Total Revenue', value: formatPrice(data.totalRevenue), icon: CurrencyDollarIcon, color: 'bg-green-100 text-green-700', change: '+12.5%' },
    { label: 'Total Orders', value: data.totalOrders, icon: ClipboardDocumentListIcon, color: 'bg-blue-100 text-blue-700', change: '+8.2%' },
    { label: 'Total Products', value: data.totalProducts, icon: ShoppingBagIcon, color: 'bg-purple-100 text-purple-700', change: '+3.1%' },
    { label: 'Total Customers', value: data.totalUsers, icon: UsersIcon, color: 'bg-orange-100 text-orange-700', change: '+15.7%' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back — here's what's happening</p>
        </div>
        <div className="text-right text-sm text-gray-400">
          <p className="font-medium text-gray-700">{new Date().toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      {/* Alerts */}
      {data.pendingOrders > 0 && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 text-amber-800">
          <ClockIcon className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm font-medium">{data.pendingOrders} order{data.pendingOrders > 1 ? 's' : ''} waiting for confirmation</p>
          <Link href="/admin/orders?status=pending" className="ml-auto text-xs font-semibold underline">View</Link>
        </div>
      )}
      {data.lowStockProducts.length > 0 && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-4 text-red-800">
          <ExclamationTriangleIcon className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm font-medium">{data.lowStockProducts.length} product{data.lowStockProducts.length > 1 ? 's' : ''} low on stock</p>
          <Link href="/admin/inventory" className="ml-auto text-xs font-semibold underline">View</Link>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="card p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
                <p className="font-display text-2xl font-bold text-gray-900 mt-1">{value}</p>
                <p className="text-xs text-green-600 font-medium mt-1 flex items-center gap-1">
                  <ArrowTrendingUpIcon className="w-3 h-3" /> {change} this month
                </p>
              </div>
              <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="xl:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-bold text-gray-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm text-brand-600 hover:underline font-medium">View all</Link>
          </div>
          <div className="space-y-3">
            {data.recentOrders.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">No orders yet</p>
            ) : (
              data.recentOrders.map((order: any) => (
                <Link key={order._id} href={`/admin/orders/${order._id}`} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <ClipboardDocumentListIcon className="w-5 h-5 text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {order.user?.name || 'Guest'} — {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900">{formatPrice(order.total)}</p>
                    <span className={`badge ${orderStatusColor[order.orderStatus]} text-xs`}>{order.orderStatus}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Low Stock */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-bold text-gray-900">Low Stock</h2>
            <Link href="/admin/inventory" className="text-sm text-brand-600 hover:underline font-medium">View all</Link>
          </div>
          {data.lowStockProducts.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <CheckCircleIcon className="w-10 h-10 text-green-500" />
              <p className="text-sm text-gray-500">All products are well stocked!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.lowStockProducts.map((p: any) => (
                <div key={p._id} className="flex items-center gap-3">
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                    {p.thumbnail && (
                      <Image
                        src={p.thumbnail}
                        alt={p.name}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{p.name}</p>
                    <p className={`text-xs font-medium ${p.stock === 0 ? 'text-red-600' : 'text-orange-500'}`}>
                      {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                    </p>
                  </div>
                  <Link href={`/admin/products?edit=${p._id}`} className="text-xs text-brand-600 hover:underline">Restock</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Products */}
      {data.topProducts.length > 0 && (
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold text-gray-900 mb-5">Top Selling Products</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="text-right py-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Units Sold</th>
                  <th className="text-right py-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.topProducts.map((p: any, i: number) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-3 font-medium text-gray-900">
                      <span className="text-gray-400 mr-2">#{i + 1}</span>{p.name}
                    </td>
                    <td className="py-3 px-3 text-right text-gray-600">{p.totalSold}</td>
                    <td className="py-3 px-3 text-right font-semibold text-brand-600">{formatPrice(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}