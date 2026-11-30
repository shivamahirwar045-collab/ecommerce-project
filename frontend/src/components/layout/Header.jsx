import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  MessageSquare,
  Plus,
  ShoppingBag,
  Megaphone,
  Ticket,
  ChevronDown,
  LogOut,
  Shield,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { useCart } from '../../context/CartContext';
import { CustomerSupportModal } from '../support/CustomerSupportModal';

export const Header = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    storeStatus,
    toggleStoreStatus,
    unreadNotifications,
    unreadMessages,
    notifications,
    markNotificationRead,
    markAllAsRead,
    refreshNotifications,
  } = useStore();
  const { cartCount, setIsCartOpen } = useCart();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSupport, setShowSupport] = useState(false);

  const quickActionsRef = useRef(null);
  const notificationsRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (quickActionsRef.current && !quickActionsRef.current.contains(event.target)) {
        setShowQuickActions(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-surface-border px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Mobile hamburger & Store status */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl text-slateText-muted hover:text-slateText-main hover:bg-brand-50 transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {user?.role !== 'Customer' ? (
          <button
            type="button"
            onClick={toggleStoreStatus}
            className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              storeStatus === 'Online'
                ? 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20 hover:bg-emeraldGreen-100/70'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100/70'
            }`}
            title="Click to toggle store operational mode"
          >
            <span
              className={`w-2 h-2 rounded-full status-dot-pulse shrink-0 ${
                storeStatus === 'Online' ? 'bg-emeraldGreen-500' : 'bg-amber-500'
              }`}
            />
            <span>Boutique {storeStatus}</span>
          </button>
        ) : (
          <Link
            to="/"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-surface-blush text-brand-700 border border-brand-200 hover:bg-brand-100 transition-colors"
          >
            <span>La Primorà Storefront</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        )}
      </div>

      {/* Center: Search bar */}
      <form
        onSubmit={handleGlobalSearch}
        className="flex-1 max-w-xl relative hidden md:block"
      >
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slateText-muted absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={user?.role === 'Customer' ? 'Search sarees, dresses, kurtas, collections...' : 'Search products, orders, clients...'}
            className="w-full bg-surface-bg hover:bg-surface-muted focus:bg-white text-slateText-main placeholder:text-slateText-muted border border-surface-border focus:border-brand-500 rounded-xl pl-10 pr-14 py-2 text-sm outline-none transition-all shadow-soft-sm focus:shadow-soft-md font-medium"
          />
          <kbd className="absolute right-3 hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold text-slateText-muted bg-white border border-surface-border rounded pointer-events-none">
            Enter
          </kbd>
        </div>
      </form>

      {/* Right: Quick actions, Notifications, Messages, Bag, Profile */}
      <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
        {/* Quick Actions Dropdown (Merchant/Admin only) */}
        {user?.role !== 'Customer' && (
          <div className="relative" ref={quickActionsRef}>
            <button
              type="button"
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200/80 text-xs sm:text-sm font-semibold transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Quick Action</span>
              <ChevronDown className="w-3.5 h-3.5 text-brand-600" />
            </button>

            {showQuickActions && (
              <div className="fixed sm:absolute top-16 sm:top-auto right-3 sm:right-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl shadow-soft-xl border border-surface-border p-2 z-50 animate-fade-in">
                <div className="text-[10px] font-bold text-slateText-muted uppercase tracking-wider px-3 py-1.5">
                  Create New
                </div>
                <button
                  onClick={() => {
                    setShowQuickActions(false);
                    navigate('/products/add');
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-slateText-main hover:bg-surface-muted rounded-xl transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </div>
                  <span>Add Product</span>
                </button>
                <button
                  onClick={() => {
                    setShowQuickActions(false);
                    navigate('/campaigns');
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-slateText-main hover:bg-surface-muted rounded-xl transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-coral-50 text-coral-600 flex items-center justify-center">
                    <Megaphone className="w-3.5 h-3.5" />
                  </div>
                  <span>New Campaign</span>
                </button>
                <button
                  onClick={() => {
                    setShowQuickActions(false);
                    navigate('/coupons');
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-slateText-main hover:bg-surface-muted rounded-xl transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-warm-50 text-warm-700 flex items-center justify-center">
                    <Ticket className="w-3.5 h-3.5" />
                  </div>
                  <span>Create Coupon</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => {
              const next = !showNotifications;
              setShowNotifications(next);
              if (next) refreshNotifications();
            }}
            className="relative p-2.5 rounded-xl bg-surface-bg hover:bg-surface-muted border border-surface-border text-slateText-muted hover:text-slateText-main transition-colors cursor-pointer"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="fixed sm:absolute top-16 sm:top-auto left-3 right-3 sm:left-auto sm:right-0 mt-2 sm:w-80 md:w-96 bg-white rounded-2xl shadow-soft-xl border border-surface-border p-4 z-50 animate-fade-in max-h-[80vh] flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-slateText-main">Notifications</h4>
                  {unreadNotifications > 0 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-600 border border-brand-200">
                      {unreadNotifications} new
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                >
                  Mark all read
                </button>
              </div>

              <div className="mt-3 space-y-2.5 overflow-y-auto max-h-72 pr-0.5">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slateText-muted">
                    You&apos;re all caught up — no new notifications.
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

        {/* Concierge / Support Chat */}
        <button
          type="button"
          onClick={() => setShowSupport(true)}
          className="relative p-2.5 rounded-xl bg-surface-bg hover:bg-brand-50 border border-surface-border text-slateText-muted hover:text-brand-600 transition-colors flex cursor-pointer"
          aria-label="Open La Primorà Concierge Chat"
          title="La Primorà Concierge & Support"
        >
          <MessageSquare className="w-4 h-4" />
          {unreadMessages > 0 && (
            <span className="absolute -top-1 -right-1 bg-brand-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
              {unreadMessages}
            </span>
          )}
        </button>

        {/* Shopping Bag Trigger */}
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative p-2.5 rounded-xl bg-brand-50 hover:bg-brand-100 border border-brand-200/70 text-brand-700 transition-all flex items-center justify-center cursor-pointer"
          title="Open Shopping Bag"
        >
          <ShoppingBag className="w-4 h-4" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-brand-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
              {cartCount}
            </span>
          )}
        </button>

        {/* User Avatar & Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
              alt={user?.name || 'User'}
              className="w-8 h-8 rounded-xl object-cover ring-2 ring-brand-100"
            />
            <div className="text-left hidden xl:block">
              <p className="text-xs font-bold text-slateText-main leading-tight">{user?.name || 'Ananya Mehta'}</p>
              <p className="text-[10px] text-brand-600 font-semibold">{user?.role || 'Admin'}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slateText-muted hidden xl:block" />
          </button>

          {showUserMenu && (
            <div className="fixed sm:absolute top-16 sm:top-auto right-3 sm:right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl shadow-soft-xl border border-surface-border p-3 z-50 animate-fade-in">
              <div className="p-3 bg-surface-bg rounded-xl mb-2.5 border border-surface-border">
                <p className="text-xs font-bold text-slateText-main">{user?.name}</p>
                <p className="text-[11px] text-slateText-muted truncate">{user?.email}</p>
                <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200/70">
                  <Shield className="w-3 h-3" />
                  Role: {user?.role}
                </div>
              </div>

              <Link
                to="/"
                onClick={() => setShowUserMenu(false)}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slateText-main hover:bg-surface-muted rounded-xl transition-colors mb-1"
              >
                <span>View Public Boutique</span>
                <ExternalLink className="w-3.5 h-3.5 text-slateText-muted" />
              </Link>

              <button
                onClick={() => {
                  setShowUserMenu(false);
                  logout();
                  navigate('/login');
                  toast.success('Signed out successfully.');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-roseDanger-600 hover:bg-roseDanger-50 rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <CustomerSupportModal isOpen={showSupport} onClose={() => setShowSupport(false)} />
    </header>
  );
};
