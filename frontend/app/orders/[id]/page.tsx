'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeftIcon, MapPinIcon, CreditCardIcon, TruckIcon } from '@heroicons/react/24/outline';
import { ordersAPI } from '@/lib/api';
import type { Order } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { formatPrice, formatDate, orderStatusColor, paymentStatusColor, paymentLabels } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Skeletons';

const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    ordersAPI.getById(id)
      .then(res => setOrder(res.data.order))
      .catch(() => router.push('/orders'))
      .finally(() => setLoading(false));
  }, [id, isAuthenticated]);

  if (loading) return <div className="pt-20"><PageLoader /></div>;
  if (!order) return null;

  const currentStep = statusSteps.indexOf(order.orderStatus);

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">Order {order.orderNumber}</h1>
            <p className="text-sm text-gray-500">Placed on {formatDate(order.createdAt)}</p>
          </div>
          <div className="ml-auto flex gap-2">
            <span className={`badge ${orderStatusColor[order.orderStatus]} text-sm px-3 py-1`}>
              {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
            </span>
          </div>
        </div>

        {/* Tracking progress */}
        {order.orderStatus !== 'cancelled' && (
          <div className="card p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-5 flex items-center gap-2"><TruckIcon className="w-5 h-5 text-brand-600" /> Order Progress</h2>
            <div className="flex items-center">
              {statusSteps.map((s, i) => (
                <div key={s} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${i <= currentStep ? 'bg-brand-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                      {i < currentStep ? '✓' : i + 1}
                    </div>
                    <span className={`text-xs mt-1 font-medium text-center capitalize hidden sm:block ${i <= currentStep ? 'text-brand-600' : 'text-gray-400'}`}>{s}</span>
                  </div>
                  {i < statusSteps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-1 ${i < currentStep ? 'bg-brand-600' : 'bg-gray-200'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Items */}
          <div className="md:col-span-2 space-y-4">
            <div className="card p-6">
              <h2 className="font-display text-lg font-bold text-gray-900 mb-4">Order Items</h2>
              <div className="divide-y divide-gray-100">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
                      <Image src={item.thumbnail} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 line-clamp-1">{item.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{formatPrice(item.price)} × {item.quantity}</p>
                    </div>
                    <p className="font-bold text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              {/* Totals */}
              <div className="border-t border-gray-100 mt-4 pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-600"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
                <div className="flex justify-between text-sm text-gray-600"><span>Shipping</span><span>{order.shippingCost === 0 ? <span className="text-green-600">FREE</span> : formatPrice(order.shippingCost)}</span></div>
                <div className="flex justify-between text-sm text-gray-600"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
                <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t border-gray-200">
                  <span>Total</span><span className="text-brand-600">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            {/* History */}
            <div className="card p-6">
              <h2 className="font-display text-lg font-bold text-gray-900 mb-4">Status History</h2>
              <div className="space-y-3">
                {order.statusHistory.map((h, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-2 h-2 bg-brand-600 rounded-full mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900 capitalize">{h.status}</p>
                      <p className="text-xs text-gray-500">{h.note}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{formatDate(h.changedAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Shipping */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><MapPinIcon className="w-4 h-4 text-brand-600" /> Shipping To</h3>
              <div className="text-sm text-gray-600 space-y-0.5">
                <p className="font-semibold text-gray-900">{order.shippingAddress.fullName}</p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.street}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                <p>{order.shippingAddress.country}</p>
              </div>
              {order.trackingNumber && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500">Tracking Number</p>
                  <p className="font-mono text-sm font-semibold text-brand-600">{order.trackingNumber}</p>
                </div>
              )}
            </div>
            {/* Payment */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><CreditCardIcon className="w-4 h-4 text-brand-600" /> Payment</h3>
              <p className="text-sm text-gray-600">{paymentLabels[order.paymentMethod] || order.paymentMethod}</p>
              <span className={`badge ${paymentStatusColor[order.paymentStatus]} mt-2`}>
                {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
              </span>
            </div>

            <Link href="/products" className="btn-outline w-full text-center block">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
