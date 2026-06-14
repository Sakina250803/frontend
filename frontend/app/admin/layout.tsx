'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  HomeIcon,
  ShoppingBagIcon,
  ClipboardDocumentListIcon,
  UsersIcon,
  ArchiveBoxIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '@/lib/store';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: HomeIcon, exact: true },
  { href: '/admin/products', label: 'Products', icon: ShoppingBagIcon },
  { href: '/admin/orders', label: 'Orders', icon: ClipboardDocumentListIcon },
  { href: '/admin/users', label: 'Users', icon: UsersIcon },
  { href: '/admin/inventory', label: 'Inventory', icon: ArchiveBoxIcon },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('adminSidebarCollapsed');
      return saved === 'true';
    }
    return false;
  });
  const [windowWidth, setWindowWidth] = useState(0);

  // Track window width for responsive behavior
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Determine if we're on a medium screen (tablet landscape) where sidebar is visible but should be forced collapsed
  const isMediumScreen = windowWidth >= 768 && windowWidth < 1024;
  const isLargeScreen = windowWidth >= 1024;

  // Final collapsed state: forced collapsed on medium screens, user preference on large screens
  const finalCollapsed = isMediumScreen ? true : isLargeScreen ? sidebarCollapsed : true;

  // Persist user preference only on large screens
  useEffect(() => {
    if (isLargeScreen) {
      localStorage.setItem('adminSidebarCollapsed', String(sidebarCollapsed));
    }
  }, [sidebarCollapsed, isLargeScreen]);

  // Auth guard
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') router.push('/auth/login');
  }, [isAuthenticated, user, router]);

  // Close mobile menu on path change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (!isAuthenticated || user?.role !== 'admin') return null;

  const toggleSidebar = () => {
    if (isLargeScreen) {
      setSidebarCollapsed((prev) => !prev);
    }
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  // Shared sidebar content for both desktop and mobile
  const SidebarContent = () => (
    <>
      {/* Admin header */}
      <div
        className={`px-4 py-5 border-b border-gray-800 transition-all duration-200 ${
          finalCollapsed ? 'text-center' : ''
        }`}
      >
        {!finalCollapsed ? (
          <>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Admin Panel
            </p>
            <p className="text-white font-semibold mt-1 truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </>
        ) : (
          <div className="w-8 h-8 mx-auto bg-brand-600 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-brand-600 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              } ${finalCollapsed ? 'justify-center' : ''}`}
              title={finalCollapsed ? label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!finalCollapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer actions */}
      <div
        className={`px-3 py-4 border-t border-gray-800 space-y-1 ${
          finalCollapsed ? 'flex flex-col items-center' : ''
        }`}
      >
        <Link
          href="/"
          className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors ${
            finalCollapsed ? 'justify-center' : ''
          }`}
          title={finalCollapsed ? 'View Store' : undefined}
        >
          <HomeIcon className="w-5 h-5 flex-shrink-0" />
          {!finalCollapsed && <span>View Store</span>}
        </Link>
        <button
          onClick={() => {
            logout();
            router.push('/');
          }}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors ${
            finalCollapsed ? 'justify-center' : ''
          }`}
          title={finalCollapsed ? 'Sign Out' : undefined}
        >
          <ArrowRightOnRectangleIcon className="w-5 h-5 flex-shrink-0" />
          {!finalCollapsed && <span>Sign Out</span>}
        </button>
      </div>

      {/* Footer credit only when expanded */}
      {!finalCollapsed && (
        <div className="px-4 py-3 border-t border-gray-800">
          <p className="text-xs text-gray-600">General Website</p>
        </div>
      )}
    </>
  );

  return (
    <div className="flex h-screen pt-[72px] bg-gray-50 overflow-hidden">
      {/* DESKTOP SIDEBAR - visible on md and above */}
      <aside
        className={`hidden md:flex flex-col bg-gray-950 fixed left-0 top-[72px] bottom-0 z-40 transition-all duration-300 ${
          finalCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="relative flex-1 flex flex-col">
          <SidebarContent />
          {/* Collapse toggle button - only visible on large screens (>=1024px) */}
          {isLargeScreen && (
            <button
              onClick={toggleSidebar}
              className="absolute -right-3 top-20 bg-gray-800 text-gray-400 hover:text-white rounded-full p-1.5 border border-gray-700 shadow-md transition-all z-50"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? (
                <ChevronRightIcon className="w-4 h-4" />
              ) : (
                <ChevronLeftIcon className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </aside>

      {/* MOBILE HAMBURGER BUTTON */}
      <button
        onClick={() => setMobileMenuOpen(true)}
        className="md:hidden fixed left-4 top-[88px] z-50 p-2 bg-gray-900 text-white rounded-lg shadow-lg active:scale-95 transition-transform"
        aria-label="Open menu"
      >
        <Bars3Icon className="w-5 h-5" />
      </button>

      {/* MOBILE SIDEBAR OVERLAY */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden transition-opacity duration-300"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
          <aside className="fixed left-0 top-[72px] bottom-0 w-72 bg-gray-950 z-50 flex flex-col shadow-2xl animate-slide-right md:hidden">
            <div className="flex justify-end p-2">
              <button
                onClick={closeMobileMenu}
                className="p-2 text-gray-400 hover:text-white rounded-lg active:bg-gray-800"
                aria-label="Close menu"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarContent />
            </div>
          </aside>
        </>
      )}

      {/* MAIN CONTENT - responsive margin based on sidebar state */}
      <main
        className={`flex-1 overflow-y-auto overflow-x-auto transition-all duration-300 ${
          finalCollapsed ? 'md:ml-20' : 'md:ml-64'
        }`}
      >
        <div className="p-4 sm:p-6 lg:p-8 max-w-full">{children}</div>
      </main>
    </div>
  );
}