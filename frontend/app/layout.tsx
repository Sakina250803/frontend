import type { Metadata, Viewport } from 'next';
import { DM_Sans, Playfair_Display } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import CartSidebar from '@/components/layout/CartSidebar';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '500', '600', '700'],
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: { default: 'generalStore — Premium Shopping', template: '%s | generalStore' },
  description: 'Discover premium products at competitive prices. Electronics, Fashion, Books, and more.',
  keywords: ['ecommerce', 'shopping', 'pakistan', 'online store'],
  authors: [{ name: 'Sakina Khan', url: 'https://github.com' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: true,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${playfair.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="font-body bg-white text-gray-900 antialiased">
        <Navbar />
        <CartSidebar />
        <main className="min-h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
            {children}
          </div>
        </main>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { fontFamily: 'var(--font-body)', borderRadius: '8px', fontSize: '14px', maxWidth: '90vw' },
            success: { iconTheme: { primary: '#d4792a', secondary: '#fff' } },
          }}
        />
        <Footer />
      </body>
    </html>
  );
}

function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 sm:gap-10">
          <div className="col-span-1 md:col-span-2 text-center md:text-left">
            <h2 className="font-display text-2xl font-bold text-white mb-3">generalStore</h2>
            <p className="text-sm leading-relaxed mb-4 max-w-md mx-auto md:mx-0">
              Premium products delivered to your doorstep. Your trusted online shopping destination in Pakistan.
            </p>
            <p className="text-xs text-gray-600">© {new Date().getFullYear()} generalStore. All rights reserved.</p>
            <p className="text-xs text-gray-600 mt-1">Built with developer component</p>
          </div>
          <div className="text-center md:text-left">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Shop</h3>
            <ul className="space-y-2 text-sm">
              {['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports'].map((c) => (
                <li key={c}>
                  <a href={`/products?category=${c}`} className="hover:text-brand-400 transition-colors inline-block py-1">
                    {c}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="text-center md:text-left">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              {['My Orders', 'Track Order', 'Return Policy', 'Contact Us'].map((l) => (
                <li key={l}>
                  <a href="#" className="hover:text-brand-400 transition-colors inline-block py-1">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}