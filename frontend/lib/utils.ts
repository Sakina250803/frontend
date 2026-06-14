// Format currency in PKR
export const formatPrice = (price: number): string =>
  new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(price);

// Format date
export const formatDate = (date: string): string =>
  new Intl.DateTimeFormat('en-PK', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(date));

// Format relative time
export const formatRelativeTime = (date: string): string => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

// Calculate discount percentage
export const discountPercent = (original: number, current: number): number =>
  Math.round(((original - current) / original) * 100);

// Status badge colors
export const orderStatusColor: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export const paymentStatusColor: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  paid: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  refunded: 'bg-gray-100 text-gray-800',
};

// Stock badge
export const stockStatus = (stock: number) => {
  if (stock === 0) return { label: 'Out of Stock', color: 'text-red-600' };
  if (stock <= 5) return { label: `Only ${stock} left`, color: 'text-orange-600' };
  if (stock <= 10) return { label: 'Low Stock', color: 'text-yellow-600' };
  return { label: 'In Stock', color: 'text-green-600' };
};

// Truncate text
export const truncate = (text: string, length: number): string =>
  text.length > length ? `${text.slice(0, length)}...` : text;

// Generate star rating array
export const starRating = (rating: number): ('full' | 'half' | 'empty')[] =>
  Array.from({ length: 5 }, (_, i) => {
    if (i + 1 <= Math.floor(rating)) return 'full';
    if (i < rating) return 'half';
    return 'empty';
  });

// Payment method labels
export const paymentLabels: Record<string, string> = {
  cod: 'Cash on Delivery',
  card: 'Credit / Debit Card',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
};
