import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  User,
  Heart,
  ShoppingBag,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Bell,
} from 'lucide-react';
import { LaPrimoraLogo } from '../common/KiaanLogo';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { productService } from '../../services/productService';
import { formatCurrency } from '../../utils/formatters';

export const Navbar = () => {
  const navigate = useNavigate();
  const { cartCount, setIsCartOpen, wishlistCount, wishlistIds, toggleWishlist, setQuickViewProduct, addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const {
    storeSettings,
    freeShippingThreshold,
    notifications,
    unreadNotifications,
    markNotificationRead,
    markAllAsRead,
    refreshNotifications,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    productService.getProducts({ status: 'Published' }).then((res) => {
      if (res.success) setAllProducts(res.data || []);
    }).catch(() => {});
  }, []);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'New Arrivals', href: '#new-arrivals' },
    { label: 'Shop All', to: '/products' },
    { label: 'Collections', href: '#featured-collections', hasMega: true },
    { label: 'Best Sellers', href: '#best-sellers' },
    { label: 'About Us', href: '#brand-story' },
  ];

  const megaCategories = [
    {
      title: "Women's Ethnic Couture",
      subtitle: 'Banarasi silk sarees & zari anarkalis',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=500&q=80',
      to: '/products?category=Women%27s%20Ethnic',
    },
    {
      title: "Women's Contemporary",
      subtitle: 'Chiffon maxis, co-ords & silhouettes',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80',
      to: '/products?category=Women%27s%20Western',
    },
    {
      title: 'Festive & Tailored',
      subtitle: 'Silk Nehru sets & Italian blazers',
      image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=500&q=80',
      to: '/products?category=Festive%20%26%20Winter',
    },
  ];

  const searchResults = searchQuery.trim()
    ? allProducts
        .filter((p) =>
          p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.brand?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  const wishlistedProducts = allProducts.filter((p) => wishlistIds.includes(p._id || p.id));

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const accountHref = isAuthenticated
    ? user?.role === 'Customer'
      ? '/customer'
      : '/dashboard'
    : '/login';

  return (
    <>
      {/* Slim Couture Announcement Bar */}
      <div className="bg-[#78163B] text-[#FCF9F6] text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.18em] uppercase py-2 px-3 sm:px-4 text-center font-medium relative z-50 leading-snug">
        {storeSettings?.announcementText ? (
          <span>{storeSettings.announcementText}</span>
        ) : (
          <span>
            Complimentary Express Delivery Above ₹{freeShippingThreshold ?? 999}
          </span>
        )}
      </div>

      {storeSettings?.storeStatus === 'Maintenance' && storeSettings?.maintenanceMessage && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-[11px] py-1.5 px-4 text-center font-medium">
          {storeSettings.maintenanceMessage}
        </div>
      )}

      {/* Main Sticky Header */}
      <header
        onMouseLeave={() => setActiveMegaMenu(false)}
        className={`sticky top-0 inset-x-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#FCF9F6]/95 backdrop-blur-md border-surface-border shadow-soft-sm'
            : 'bg-[#FCF9F6] border-surface-border/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile Menu Trigger */}
          <div className="flex items-center gap-0.5 sm:gap-2 lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 -ml-1.5 text-slateText-main hover:text-brand-600 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 text-slateText-main hover:text-brand-600 transition-colors cursor-pointer"
              aria-label="Search boutique"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>

          {/* Official Brand Logo */}
          <Link to="/" className="flex items-center min-w-0 shrink">
            {storeSettings?.logoUrl ? (
              <img
                src={storeSettings.logoUrl}
                alt={storeSettings.websiteName || storeSettings.storeName || 'La Primorà'}
                className="h-9 sm:h-11 w-auto object-contain"
              />
            ) : (
              <LaPrimoraLogo size="md" />
            )}
          </Link>

          {/* Desktop Editorial Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-xs tracking-[0.15em] uppercase font-medium text-slateText-main">
            {navLinks.map((link) =>
              link.to ? (
                <Link
                  key={link.label}
                  to={link.to}
                  className="hover:text-brand-500 transition-colors py-2 relative after:absolute after:bottom-1 after:left-0 after:w-0 hover:after:w-full after:h-[1px] after:bg-brand-500 after:transition-all after:duration-300"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onMouseEnter={() => setActiveMegaMenu(Boolean(link.hasMega))}
                  className="hover:text-brand-500 transition-colors py-2 inline-flex items-center gap-1 relative after:absolute after:bottom-1 after:left-0 after:w-0 hover:after:w-full after:h-[1px] after:bg-brand-500 after:transition-all after:duration-300"
                >
                  <span>{link.label}</span>
                  {link.hasMega && <ChevronDown className="w-3 h-3 opacity-70" />}
                </a>
              )
            )}
          </nav>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="hidden lg:flex p-2 text-slateText-main hover:text-brand-500 transition-colors cursor-pointer"
              aria-label="Search pieces"
              title="Search boutique"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <Link
              to={accountHref}
              className="hidden sm:flex p-2 text-slateText-main hover:text-brand-500 transition-colors"
              aria-label="Account"
              title={isAuthenticated ? `${user?.name || 'Account'}` : 'Sign In'}
            >
              <User className="w-[18px] h-[18px]" />
            </Link>

            {isAuthenticated && (
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    const next = !notifOpen;
                    setNotifOpen(next);
                    if (next) refreshNotifications();
                  }}
                  className="relative p-2 text-slateText-main hover:text-brand-500 transition-colors cursor-pointer"
                  aria-label="Notifications"
                  title="Notifications"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadNotifications > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-brand-500 text-white text-[9px] font-bold flex items-center justify-center">
                      {unreadNotifications > 9 ? '9+' : unreadNotifications}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="fixed sm:absolute top-16 sm:top-full left-3 right-3 sm:left-auto sm:right-0 mt-2 sm:w-80 bg-white rounded-2xl shadow-soft-xl border border-surface-border p-4 z-50 animate-fade-in max-h-[75vh] flex flex-col">
                    <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slateText-main">Notifications</h4>
                        {unreadNotifications > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-600 border border-brand-200">
                            {unreadNotifications} new
                          </span>
                        )}
                      </div>
                      {unreadNotifications > 0 && (
                        <button
                          type="button"
                          onClick={markAllAsRead}
                          className="text-xs font-semibold text-brand-600 hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="mt-3 space-y-2 overflow-y-auto max-h-72 pr-0.5">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slateText-muted">
                          You&apos;re all caught up — no notifications yet.
                        </div>
                      ) : (
                        notifications.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => !item.read && markNotificationRead(item.id)}
                            className={`p-3 rounded-xl border transition-all cursor-pointer ${
                              item.read
                                ? 'bg-white border-surface-border/70 text-slateText-muted'
                                : 'bg-brand-50/40 border-brand-200/70 text-slateText-main'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold">{item.title}</p>
                              <span className="text-[10px] text-slateText-muted shrink-0">{item.time}</span>
                            </div>
                            <p className="text-xs text-slateText-muted mt-1 leading-snug">{item.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              className="relative p-2 text-slateText-main hover:text-brand-500 transition-colors cursor-pointer"
              aria-label="Wishlist"
              title="Saved Wishlist"
            >
              <Heart className="w-[18px] h-[18px]" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-brand-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-slateText-main hover:text-brand-500 transition-colors cursor-pointer"
              aria-label="Shopping Bag"
              title="Shopping Bag"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-brand-700 text-white text-[9px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Prestige Mega Menu Dropdown */}
        {activeMegaMenu && (
          <div
            onMouseEnter={() => setActiveMegaMenu(true)}
            onMouseLeave={() => setActiveMegaMenu(false)}
            className="hidden lg:block absolute top-full inset-x-0 bg-white border-b border-surface-border shadow-soft-xl z-40 animate-fade-in"
          >
            <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-12 gap-8">
              <div className="col-span-3 space-y-4 border-r border-surface-border pr-6">
                <p className="text-[10px] tracking-[0.18em] uppercase font-semibold text-slateText-muted">
                  Curated Categories
                </p>
                <ul className="space-y-2.5 text-sm text-slateText-main">
                  <li>
                    <Link to="/products" onClick={() => setActiveMegaMenu(false)} className="hover:text-brand-600 transition-colors">
                      Shop All Couture
                    </Link>
                  </li>
                  <li>
                    <Link to="/products?category=Women%27s%20Ethnic" onClick={() => setActiveMegaMenu(false)} className="hover:text-brand-600 transition-colors">
                      Women&apos;s Ethnic &amp; Sarees
                    </Link>
                  </li>
                  <li>
                    <Link to="/products?category=Women%27s%20Western" onClick={() => setActiveMegaMenu(false)} className="hover:text-brand-600 transition-colors">
                      Contemporary Western
                    </Link>
                  </li>
                  <li>
                    <Link to="/products?category=Men%27s%20Formals" onClick={() => setActiveMegaMenu(false)} className="hover:text-brand-600 transition-colors">
                      Tailored Menswear
                    </Link>
                  </li>
                  <li>
                    <Link to="/offers/sarees" onClick={() => setActiveMegaMenu(false)} className="text-brand-600 font-semibold hover:underline">
                      Private Festive Offers
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="col-span-9 grid grid-cols-3 gap-6">
                {megaCategories.map((cat) => (
                  <Link
                    key={cat.title}
                    to={cat.to}
                    onClick={() => setActiveMegaMenu(false)}
                    className="group block"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-surface-muted border border-surface-border mb-3">
                      <img
                        src={cat.image}
                        alt={cat.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <h4 className="font-serif text-lg font-semibold text-slateText-main group-hover:text-brand-600 transition-colors">
                      {cat.title}
                    </h4>
                    <p className="text-xs text-slateText-muted">{cat.subtitle}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-surface-border bg-white px-4 sm:px-6 lg:px-8 py-4 shadow-soft-lg animate-fade-in">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2 sm:gap-3">
                <Search className="w-4 h-4 text-slateText-muted shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search silk sarees, anarkali sets, dresses..."
                  className="flex-1 min-w-0 w-full py-2 text-sm text-slateText-main placeholder:text-slateText-muted bg-transparent outline-none border-b border-surface-border focus:border-brand-500"
                />
                <button
                  type="submit"
                  className="px-3 sm:px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-[11px] font-semibold tracking-[0.12em] sm:tracking-[0.14em] uppercase transition-colors cursor-pointer shrink-0"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 sm:p-2 text-slateText-muted hover:text-slateText-main cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>

              {searchResults.length > 0 && (
                <div className="mt-4 pt-3 border-t border-surface-border grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {searchResults.map((item) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setQuickViewProduct(item);
                      }}
                      className="flex items-center gap-3 p-2 hover:bg-surface-bg rounded-xl text-left transition-colors cursor-pointer"
                    >
                      <img
                        src={item.images?.[0]}
                        alt={item.name}
                        className="w-12 h-14 object-cover border border-surface-border shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slateText-main truncate">{item.name}</p>
                        <p className="text-[11px] text-slateText-muted">{item.category}</p>
                        <p className="text-xs font-bold text-brand-600 mt-0.5">{formatCurrency(item.price)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slateText-main/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#FCF9F6] h-full shadow-2xl border-r border-surface-border flex flex-col justify-between p-6 overflow-y-auto z-10">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-surface-border pb-4">
                <LaPrimoraLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-slateText-muted hover:text-slateText-main"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col space-y-4 text-sm tracking-[0.12em] uppercase font-medium text-slateText-main">
                {navLinks.map((link) =>
                  link.to ? (
                    <Link
                      key={link.label}
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="pb-3 border-b border-surface-border/70 hover:text-brand-600 transition-colors"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="pb-3 border-b border-surface-border/70 hover:text-brand-600 transition-colors"
                    >
                      {link.label}
                    </a>
                  )
                )}
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-surface-border">
              <Link
                to={accountHref}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 text-center border border-slateText-main text-slateText-main text-xs tracking-[0.14em] uppercase font-semibold block hover:bg-slateText-main hover:text-white transition-colors"
              >
                {isAuthenticated ? 'My Account / Portal' : 'Sign In'}
              </Link>
              <Link
                to="/products"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 text-center bg-brand-500 text-white text-xs tracking-[0.14em] uppercase font-semibold block hover:bg-brand-600 transition-colors"
              >
                Shop Collection
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Wishlist Slide-Over Drawer */}
      {wishlistOpen && (
        <div
          className="fixed inset-0 z-50 bg-slateText-main/50 backdrop-blur-xs flex justify-end animate-fade-in"
          onClick={() => setWishlistOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-slide-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-surface-border bg-surface-bg flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-semibold text-slateText-main">Saved Wishlist</h3>
                <p className="text-xs text-slateText-muted">{wishlistedProducts.length} curated pieces saved</p>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                className="p-2 rounded-lg hover:bg-surface-muted text-slateText-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlistedProducts.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <Sparkles className="w-8 h-8 text-brand-400 mx-auto" />
                  <p className="font-serif text-lg text-slateText-main">Your wishlist awaits</p>
                  <p className="text-xs text-slateText-muted">Tap the heart icon on any silhouette to save it here.</p>
                </div>
              ) : (
                wishlistedProducts.map((item) => (
                  <div key={item._id} className="flex gap-4 p-3 border border-surface-border bg-surface-bg/40">
                    <img
                      src={item.images?.[0]}
                      alt={item.name}
                      className="w-16 h-20 object-cover border border-surface-border shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slateText-main truncate">{item.name}</p>
                        <p className="text-xs font-bold text-brand-600 mt-0.5">{formatCurrency(item.price)}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(item, item.sizes?.[0] || 'M', item.variants?.[0]?.color || 'Default', 1);
                            setWishlistOpen(false);
                          }}
                          className="px-3 py-1.5 bg-brand-500 hover:bg-brand-600 text-white text-[10px] font-semibold tracking-[0.12em] uppercase cursor-pointer"
                        >
                          Move to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setWishlistOpen(false);
                            setQuickViewProduct(item);
                          }}
                          className="px-2.5 py-1.5 border border-surface-border text-[10px] font-semibold uppercase tracking-wider text-slateText-main hover:bg-surface-muted cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item._id || item.id, item.name)}
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="p-1.5 text-slateText-muted hover:text-roseDanger-600 cursor-pointer ml-auto"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-5 border-t border-surface-border bg-surface-bg">
              <Link
                to="/products"
                onClick={() => setWishlistOpen(false)}
                className="w-full py-3 bg-slateText-main hover:bg-brand-600 text-white text-xs font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-2 transition-colors"
              >
                <span>Explore Full Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
