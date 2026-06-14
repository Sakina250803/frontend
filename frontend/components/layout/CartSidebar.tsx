'use client';
import Link from 'next/link';
import Image from 'next/image';
import { XMarkIcon, TrashIcon, PlusIcon, MinusIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import { useCartStore } from '@/lib/store';
import { formatPrice } from '@/lib/utils';

export default function CartSidebar() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, totalPrice } = useCartStore();
  const total = totalPrice();
  const shippingCost = total > 2000 ? 0 : 150;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div className="cart-overlay fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" onClick={closeCart} />
      )}

      {/* Panel */}
      <div className={`cart-panel fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBagIcon className="w-5 h-5 text-brand-600" />
            <h2 className="font-display text-lg font-bold text-gray-900">Your Cart</h2>
            {items.length > 0 && (
              <span className="bg-brand-100 text-brand-700 text-xs font-bold px-2 py-0.5 rounded-full">{items.length}</span>
            )}
          </div>
          <button onClick={closeCart} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingBagIcon className="w-10 h-10 text-gray-400" />
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-gray-700">Cart is empty</p>
                <p className="text-sm text-gray-500 mt-1">Add products to get started</p>
              </div>
              <Link href="/products" className="btn-primary mt-2" onClick={closeCart}>
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(({ product, quantity }) => (
                <div key={product._id} className="flex gap-4 p-3 bg-gray-50 rounded-xl animate-fade-in">
                  <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-white border border-gray-100">
                    <Image src={product.thumbnail} alt={product.name} fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate leading-snug">{product.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{product.category}</p>
                    <p className="text-sm font-bold text-brand-600 mt-1">{formatPrice(product.price)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => updateQuantity(product._id, quantity - 1)} className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-white transition-colors text-gray-600">
                        <MinusIcon className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                      <button onClick={() => updateQuantity(product._id, quantity + 1)} disabled={quantity >= product.stock} className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-white transition-colors text-gray-600 disabled:opacity-40">
                        <PlusIcon className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => removeItem(product._id)} className="ml-auto p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 space-y-3">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shippingCost === 0 ? 'text-green-600 font-medium' : ''}>{shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}</span>
              </div>
              {shippingCost > 0 && (
                <p className="text-xs text-gray-400">Add {formatPrice(2000 - total)} more for free shipping</p>
              )}
              <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t border-gray-200">
                <span>Total</span>
                <span className="text-brand-600">{formatPrice(total + shippingCost)}</span>
              </div>
            </div>
            <Link href="/checkout" onClick={closeCart} className="block w-full btn-primary text-center text-sm">
              Proceed to Checkout
            </Link>
            <button onClick={closeCart} className="block w-full text-center text-sm text-gray-500 hover:text-gray-700">
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}