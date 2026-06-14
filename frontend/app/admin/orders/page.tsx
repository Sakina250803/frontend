'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { ordersAPI } from '@/lib/api';
import type { Order } from '@/lib/api';
import { formatPrice, formatDate, orderStatusColor, paymentStatusColor } from '@/lib/utils';
import { PageLoader } from '@/components/ui/Skeletons';

const orderStatuses = ['', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const paymentStatuses = ['', 'pending', 'paid', 'failed', 'refunded'];

export default function AdminOrdersPage() {
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await ordersAPI.getAll({
        page, limit: 20,
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
        search: search || undefined,
      });
      setOrders(res.data.orders);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [page, statusFilter, paymentFilter, search]);

  const updateStatus = async (id: string, orderStatus: string, paymentStatus?: string) => {
    setUpdatingId(id);
    try {
      await ordersAPI.updateStatus(id, { orderStatus, paymentStatus });
      toast.success('Order updated');
      fetchOrders();
    } catch { toast.error('Failed to update'); }
    finally { setUpdatingId(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-500 mt-1">{total} total orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search order #..." className="input-field pl-9 w-48" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="input-field w-40">
          {orderStatuses.map(s => <option key={s} value={s}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All Statuses'}</option>)}
        </select>
        <select value={paymentFilter} onChange={e => { setPaymentFilter(e.target.value); setPage(1); }} className="input-field w-44">
          {paymentStatuses.map(s => <option key={s} value={s}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All Payments'}</option>)}
        </select>
      </div>

      {loading ? <PageLoader /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Order #', 'Customer', 'Date', 'Total', 'Payment', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.length === 0 ? (
                  <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-400">No orders found</td></tr>
                ) : orders.map(order => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <Link href={`/orders/${order._id}`} className="font-mono font-semibold text-brand-600 hover:underline">{order.orderNumber}</Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-900">{(order.user as any)?.name}</p>
                      <p className="text-xs text-gray-400">{(order.user as any)?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{formatDate(order.createdAt)}</td>
                    <td className="px-5 py-3.5 font-bold text-gray-900">{formatPrice(order.total)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`badge ${paymentStatusColor[order.paymentStatus]}`}>{order.paymentStatus}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={order.orderStatus}
                        onChange={e => updateStatus(order._id, e.target.value)}
                        disabled={updatingId === order._id}
                        className={`text-xs font-semibold px-2 py-1 rounded-lg border-0 outline-none cursor-pointer ${orderStatusColor[order.orderStatus]} disabled:opacity-60`}
                      >
                        {orderStatuses.filter(Boolean).map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1">
                        <button onClick={() => updateStatus(order._id, order.orderStatus, 'paid')} disabled={order.paymentStatus === 'paid' || !!updatingId} className="text-xs text-green-600 hover:text-green-800 font-medium disabled:opacity-40">Mark Paid</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="flex justify-center gap-2 px-5 py-4 border-t border-gray-100">
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-lg text-sm font-medium ${page === p ? 'bg-brand-600 text-white' : 'hover:bg-gray-100 border'}`}>{p}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
