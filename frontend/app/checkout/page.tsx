'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircleIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { ordersAPI } from '@/lib/api';
import { useCartStore, useAuthStore } from '@/lib/store';
import { formatPrice, paymentLabels } from '@/lib/utils';

const paymentMethods = [
  { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
  { id: 'card', label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard accepted' },
  { id: 'easypaisa', label: 'Easypaisa', icon: '📱', desc: 'Pay via Easypaisa mobile wallet' },
  { id: 'jazzcash', label: 'JazzCash', icon: '📲', desc: 'Pay via JazzCash mobile wallet' },
];

const steps = ['Cart', 'Shipping', 'Payment', 'Confirm'];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [orderNumber, setOrderNumber] = useState('');

  const total = totalPrice();
  const shipping = total > 2000 ? 0 : 150;
  const tax = Math.round(total * 0.05);
  const grandTotal = total + shipping + tax;

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: 'Pakistan',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (items.length === 0 && !orderId) router.push('/products');
  }, [isAuthenticated, items]);

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const res = await ordersAPI.create({
        items: items.map(({ product, quantity }) => ({ product: product._id, quantity })),
        shippingAddress: address,
        paymentMethod,
        notes,
      });
      setOrderId(res.data.order._id);
      setOrderNumber(res.data.order.orderNumber);
      clearCart();
      setStep(4);
      toast.success('Order placed successfully! 🎉');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  // Step 4: Success screen
  if (step === 4) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center animate-scale-in">
          <div className="card p-10">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircleIcon className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">Order Placed!</h1>
            <p className="text-gray-500 mb-4">Thank you for shopping with generalStore</p>
            <div className="bg-brand-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-gray-600">Order Number</p>
              <p className="font-display text-2xl font-bold text-brand-600">{orderNumber}</p>
            </div>
            <p className="text-sm text-gray-500 mb-6">
              You'll receive a confirmation shortly. Track your order in the <strong>My Orders</strong> section.
            </p>
            <div className="flex flex-col gap-3">
              <Link href="/orders" className="btn-primary w-full">View My Orders</Link>
              <Link href="/products" className="btn-outline w-full">Continue Shopping</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {/* Progress steps */}
        <div className="flex items-center justify-between mb-10 max-w-lg">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-colors ${i + 1 <= step ? 'bg-brand-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                {i + 1 < step ? '✓' : i + 1}
              </div>
              <span className={`ml-2 text-sm font-medium hidden sm:block ${i + 1 <= step ? 'text-brand-600' : 'text-gray-400'}`}>{s}</span>
              {i < steps.length - 1 && <div className={`w-12 sm:w-20 h-0.5 mx-3 ${i + 1 < step ? 'bg-brand-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ── LEFT: Form ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Shipping */}
            {step >= 1 && (
              <div className="card p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display text-xl font-bold text-gray-900">Shipping Address</h2>
                  {step > 1 && <button onClick={() => setStep(1)} className="text-sm text-brand-600 hover:underline">Edit</button>}
                </div>
                {step === 1 ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name *</label>
                        <input value={address.fullName} onChange={e => setAddress({ ...address, fullName: e.target.value })} className="input-field" placeholder="Sakina Khan" required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone *</label>
                        <input value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} className="input-field" placeholder="+92-300-0000000" required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Street Address *</label>
                      <input value={address.street} onChange={e => setAddress({ ...address, street: e.target.value })} className="input-field" placeholder="House No, Street, Block" required />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">City *</label>
                        <input value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} className="input-field" placeholder="Karachi" required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Province *</label>
                        <input value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} className="input-field" placeholder="Sindh" required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">ZIP Code *</label>
                        <input value={address.zipCode} onChange={e => setAddress({ ...address, zipCode: e.target.value })} className="input-field" placeholder="74200" required />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Order Notes (optional)</label>
                      <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} className="input-field resize-none" placeholder="Special delivery instructions..." />
                    </div>
                    <button
                      onClick={() => {
                        if (!address.fullName || !address.phone || !address.street || !address.city || !address.state || !address.zipCode) {
                          toast.error('Please fill in all required fields'); return;
                        }
                        setStep(2);
                      }}
                      className="btn-primary w-full py-3"
                    >
                      Continue to Payment
                    </button>
                  </div>
                ) : (
                  <div className="text-sm text-gray-600 bg-gray-50 rounded-xl p-4">
                    <p className="font-semibold text-gray-900">{address.fullName}</p>
                    <p>{address.phone}</p>
                    <p>{address.street}, {address.city}, {address.state} {address.zipCode}</p>
                    <p>{address.country}</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Payment */}
            {step >= 2 && (
              <div className="card p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display text-xl font-bold text-gray-900">Payment Method</h2>
                  {step > 2 && <button onClick={() => setStep(2)} className="text-sm text-brand-600 hover:underline">Edit</button>}
                </div>
                {step === 2 ? (
                  <div className="space-y-3">
                    {paymentMethods.map((m) => (
                      <label key={m.id} className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === m.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="mt-1 accent-brand-600" />
                        <span className="text-xl">{m.icon}</span>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{m.label}</p>
                          <p className="text-xs text-gray-500">{m.desc}</p>
                        </div>
                      </label>
                    ))}
                    <button onClick={() => setStep(3)} className="btn-primary w-full py-3 mt-2">Review Order</button>
                  </div>
                ) : (
                  <div className="text-sm bg-gray-50 rounded-xl p-4 flex items-center gap-3">
                    <span className="text-xl">{paymentMethods.find(m => m.id === paymentMethod)?.icon}</span>
                    <span className="font-semibold text-gray-800">{paymentLabels[paymentMethod]}</span>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Review & Place */}
            {step >= 3 && (
              <div className="card p-6">
                <h2 className="font-display text-xl font-bold text-gray-900 mb-5">Review Your Order</h2>
                <div className="space-y-3 mb-6">
                  {items.map(({ product, quantity }) => (
                    <div key={product._id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-white flex-shrink-0">
                        <Image src={product.thumbnail} alt={product.name} fill className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{product.name}</p>
                        <p className="text-xs text-gray-500">Qty: {quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-brand-600">{formatPrice(product.price * quantity)}</p>
                    </div>
                  ))}
                </div>
                <button onClick={handlePlaceOrder} disabled={loading} className="btn-primary w-full py-3 text-base">
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Placing Order...
                    </span>
                  ) : `Place Order — ${formatPrice(grandTotal)}`}
                </button>
              </div>
            )}
          </div>

          {/* ── RIGHT: Order Summary ── */}
          <div className="space-y-4">
            <div className="card p-5 sticky top-24">
              <h3 className="font-display text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <ShoppingBagIcon className="w-5 h-5" /> Order Summary
              </h3>
              <div className="space-y-3 mb-4">
                {items.map(({ product, quantity }) => (
                  <div key={product._id} className="flex items-center gap-2">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-50">
                      <Image src={product.thumbnail} alt={product.name} fill className="object-cover" />
                    </div>
                    <p className="text-xs text-gray-600 flex-1 truncate">{product.name}</p>
                    <p className="text-xs font-semibold">×{quantity}</p>
                    <p className="text-xs font-bold text-gray-800 ml-1">{formatPrice(product.price * quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span><span>{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax (5%)</span><span>{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t border-gray-200">
                  <span>Total</span><span className="text-brand-600">{formatPrice(grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
