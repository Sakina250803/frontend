'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ClipboardDocumentListIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { ordersAPI } from '@/lib/api';
import type { Order } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatPrice, formatDate, orderStatusColor, paymentStatusColor } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Skeletons';

export default function OrdersPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    ordersAPI.getMyOrders().then(res => {
      setOrders(res.data.orders);
      setTotal(res.data.total);
    }).finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (loading) return <div className="pt-20"><PageLoader /></div>;

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <ClipboardDocumentListIcon className="w-7 h-7 text-brand-600" />
          <div>
            <h1 className="font-display text-3xl font-bold text-gray-900">My Orders</h1>
            <p className="text-sm text-gray-500">{total} order{total !== 1 ? 's' : ''} placed</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="card p-16 text-center">
            <p className="text-5xl mb-4">📦</p>
            <h3 className="font-display text-2xl font-bold text-gray-800">No orders yet</h3>
            <p className="text-gray-500 mt-2 mb-6">Start shopping to see your orders here</p>
            <Link href="/products" className="btn-primary">Shop Now</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="card p-0 overflow-hidden hover:shadow-card-hover transition-shadow">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-gray-50 border-b border-gray-100">
                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <p className="text-xs text-gray-400 font-medium">Order</p>
                      <p className="font-bold text-gray-900">{order.orderNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-medium">Date</p>
                      <p className="font-medium text-gray-700">{formatDate(order.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-medium">Total</p>
                      <p className="font-bold text-brand-600">{formatPrice(order.total)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge ${orderStatusColor[order.orderStatus]}`}>
                      {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                    </span>
                    <span className={`badge ${paymentStatusColor[order.paymentStatus]}`}>
                      {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                    </span>
                  </div>
                </div>
                {/* Items preview */}
                <div className="px-6 py-4 flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {order.items.slice(0, 3).map((item, i) => (
                      <div key={i} className="relative w-12 h-12 rounded-lg overflow-hidden border-2 border-white shadow-sm bg-gray-50">
                        <Image src={item.thumbnail} alt={item.name} fill className="object-cover" />
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="w-12 h-12 rounded-lg border-2 border-white bg-gray-100 flex items-center justify-center shadow-sm">
                        <span className="text-xs font-semibold text-gray-500">+{order.items.length - 3}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-700 line-clamp-1">
                      {order.items.map(i => i.name).join(', ')}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                  </div>
                  <Link href={`/orders/${order._id}`} className="flex items-center gap-1 text-sm text-brand-600 hover:text-brand-700 font-medium">
                    Details <ChevronRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
