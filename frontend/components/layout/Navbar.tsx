'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingCartIcon, MagnifyingGlassIcon,
  Bars3Icon, XMarkIcon, ChevronDownIcon,
  ClockIcon, ArrowRightIcon
} from '@heroicons/react/24/outline';
import { useAuthStore, useCartStore } from '@/lib/store';
import { api } from '@/lib/api';

const categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys'];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { totalItems, toggleCart } = useCartStore();
  const cartCount = totalItems();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout>();

  // Load recent searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('recentSearches');
    if (stored) setRecentSearches(JSON.parse(stored));
  }, []);

  // Save recent search
  const addRecentSearch = (term: string) => {
    if (!term.trim()) return;
    const updated = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  // Fetch search suggestions (debounced)
  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    try {
      // You can create a dedicated suggestions endpoint or reuse products API with limit
      const res = await api.get(`/products?search=${encodeURIComponent(query)}&limit=5`);
      const names = res.data.products.map((p: any) => p.name);
      setSuggestions(names);
    } catch (error) {
      console.error('Suggestion error:', error);
    }
  }, []);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      fetchSuggestions(searchQuery);
    }, 300);
    return () => clearTimeout(debounceTimer.current);
  }, [searchQuery, fetchSuggestions]);

  // Hydration & scroll
  useEffect(() => {
    setIsMounted(true);
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
    setSearchOpen(false);
    setShowSuggestions(false);
  }, [pathname]);

  // Auto-focus & keyboard handling
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSuggestions) setShowSuggestions(false);
        else if (searchOpen) setSearchOpen(false);
      }
      if (!searchOpen || !showSuggestions) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % suggestions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
      } else if (e.key === 'Enter' && selectedIndex >= 0) {
        e.preventDefault();
        executeSearch(suggestions[selectedIndex]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, showSuggestions, suggestions, selectedIndex]);

  // Click outside to close suggestions and search
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
        if (window.innerWidth < 768) setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const executeSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    addRecentSearch(trimmed);
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    setSearchOpen(false);
    setShowSuggestions(false);
    setSearchQuery('');
    setSuggestions([]);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(searchQuery);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSuggestions([]);
    setSelectedIndex(-1);
    searchInputRef.current?.focus();
  };

  const isAdmin = user?.role === 'admin';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <span className="font-display text-2xl font-bold text-brand-600">general<span className="text-gray-900">Store</span></span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            <Link href="/" className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${pathname === '/' ? 'text-brand-600' : 'text-gray-700 hover:text-brand-600'}`}>Home</Link>
            <div className="relative group">
              <button className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-brand-600 rounded-md transition-colors">
                shop <ChevronDownIcon className="w-4 h-4 group-hover:rotate-180 transition-transform duration-200" />
              </button>
              <div className="absolute top-full left-0 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 translate-y-1 group-hover:translate-y-0">
                <Link href="/products" className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-600 font-medium">All Products</Link>
                <div className="my-1 border-t border-gray-100" />
                {categories.map((cat) => (
                  <Link key={cat} href={`/products?category=${cat}`} className="block px-4 py-2 text-sm text-gray-600 hover:bg-brand-50 hover:text-brand-600">{cat}</Link>
                ))}
              </div>
            </div>
            {isAdmin && (
              <Link href="/admin" className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${pathname.startsWith('/admin') ? 'text-brand-600' : 'text-gray-700 hover:text-brand-600'}`}>Admin</Link>
            )}
          </nav>

          {/* Right side icons */}
          <div className="flex items-center gap-2">
            {/* Enhanced Search */}
            <div className="relative" ref={searchContainerRef}>
              {searchOpen ? (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 md:relative md:translate-y-0 md:right-auto z-50 md:z-auto">
                  <form onSubmit={handleSearchSubmit} className="flex items-center bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden w-screen max-w-[calc(100vw-2rem)] md:w-auto">
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowSuggestions(true);
                        setSelectedIndex(-1);
                      }}
                      onFocus={() => setShowSuggestions(true)}
                      placeholder="Search products..."
                      className="flex-1 px-4 py-2 text-sm focus:outline-none min-w-[200px]"
                      aria-label="Search"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={clearSearch}
                        className="text-gray-400 hover:text-gray-600 px-2"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    )}
                    <button type="submit" className="bg-brand-600 text-white px-4 py-2 hover:bg-brand-700 transition-colors">
                      <MagnifyingGlassIcon className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setShowSuggestions(false);
                      }}
                      className="px-3 text-gray-500 hover:text-gray-700 md:hidden"
                    >
                      Cancel
                    </button>
                  </form>

                  {/* Suggestions dropdown */}
                  {showSuggestions && (searchQuery.trim() || recentSearches.length > 0) && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 max-h-80 overflow-y-auto z-50 animate-fade-in">
                      {searchQuery.trim() === '' && recentSearches.length > 0 && (
                        <div className="py-2">
                          <p className="px-4 py-1 text-xs font-semibold text-gray-500">Recent searches</p>
                          {recentSearches.map((term, idx) => (
                            <button
                              key={idx}
                              onClick={() => executeSearch(term)}
                              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <ClockIcon className="w-4 h-4 text-gray-400" />
                              <span>{term}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {suggestions.length > 0 && (
                        <div className="py-2 border-t border-gray-100">
                          <p className="px-4 py-1 text-xs font-semibold text-gray-500">Suggestions</p>
                          {suggestions.map((suggestion, idx) => (
                            <button
                              key={idx}
                              onClick={() => executeSearch(suggestion)}
                              className={`w-full flex items-center justify-between px-4 py-2 text-sm hover:bg-gray-50 ${selectedIndex === idx ? 'bg-gray-50' : ''}`}
                            >
                              <span>{suggestion}</span>
                              <ArrowRightIcon className="w-3 h-3 text-gray-400" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  className="p-2 text-gray-600 hover:text-brand-600 hover:bg-gray-50 rounded-lg transition-colors"
                  aria-label="Open search"
                >
                  <MagnifyingGlassIcon className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Cart Button */}
            <button onClick={toggleCart} className="relative p-2 text-gray-600 hover:text-brand-600 hover:bg-gray-50 rounded-lg transition-colors">
              <ShoppingCartIcon className="w-5 h-5" />
              {isMounted && cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center animate-scale-in">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>

            {/* User menu (unchanged) */}
            {isAuthenticated ? (
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 p-2 text-gray-600 hover:text-brand-600 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center">
                    <span className="text-brand-700 text-sm font-semibold">{user?.name?.[0]?.toUpperCase()}</span>
                  </div>
                  <ChevronDownIcon className="w-4 h-4 hidden sm:block" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-2 animate-slide-down z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    <Link href="/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">My Orders</Link>
                    <Link href="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Profile Settings</Link>
                    {isAdmin && <Link href="/admin" className="block px-4 py-2 text-sm text-brand-600 font-medium hover:bg-brand-50">Admin Dashboard</Link>}
                    <div className="my-1 border-t border-gray-100" />
                    <button onClick={() => { logout(); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Sign Out</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/auth/login" className="text-sm font-medium text-gray-700 hover:text-brand-600 px-3 py-2 rounded-lg">Login</Link>
                <Link href="/auth/register" className="btn-primary text-sm py-2 px-4">Sign Up</Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 text-gray-600 hover:text-brand-600 rounded-lg">
              {mobileOpen ? <XMarkIcon className="w-5 h-5" /> : <Bars3Icon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu (unchanged) */}
        {mobileOpen && (
          <div className="lg:hidden py-4 border-t border-gray-100 animate-slide-down">
            <nav className="flex flex-col gap-1">
              <Link href="/" className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">Home</Link>
              <Link href="/products" className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">All Products</Link>
              {categories.map((cat) => (
                <Link key={cat} href={`/products?category=${cat}`} className="pl-8 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg">{cat}</Link>
              ))}
              {isAdmin && <Link href="/admin" className="px-4 py-2.5 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg">Admin Dashboard</Link>}
              {!isAuthenticated && (
                <div className="flex gap-2 mt-2 px-4">
                  <Link href="/auth/login" className="flex-1 btn-outline text-center text-sm">Login</Link>
                  <Link href="/auth/register" className="flex-1 btn-primary text-center text-sm">Sign Up</Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}