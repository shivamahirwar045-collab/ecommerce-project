import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { settingsService } from '../services/settingsService';

const StoreContext = createContext(null);

const formatRelativeTime = (isoDate) => {
  if (!isoDate) return '';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export const StoreProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [storeSettings, setStoreSettings] = useState({
    storeName: 'La Primorà',
    websiteName: 'La Primorà',
    storeTagline: 'Style That Speaks Louder',
    businessDescription: '',
    storeUrl: 'https://laprimora.in',
    officialEmail: 'laprimoraclothing@gmail.com',
    supportEmail: 'laprimoraclothing@gmail.com',
    supportPhone: '',
    alternatePhone: '',
    whatsappNumber: '',
    supportHours: '',
    supportInfo: '',
    country: 'India',
    state: '',
    city: '',
    postalCode: '',
    address: '',
    storeStatus: 'Online',
    freeShippingThreshold: 999,
    defaultShippingCharge: 50,
    expressShippingCharge: 120,
    estimatedDeliveryDays: '2 - 4 Business Days',
    logoUrl: null,
    faviconUrl: null,
    announcementText: '',
    maintenanceMessage: '',
    footerDescription: '',
    copyrightText: '',
    socials: [],
    usefulLinks: [],
  });

  useEffect(() => {
    const titleName = storeSettings.websiteName || storeSettings.storeName || 'La Primorà';
    const tagline = storeSettings.storeTagline || 'Style That Speaks Louder';
    if (typeof document !== 'undefined') {
      document.title = tagline ? `${titleName} — ${tagline}` : titleName;

      const descEl = document.getElementById('app-description');
      if (descEl && (storeSettings.businessDescription || storeSettings.storeTagline)) {
        descEl.setAttribute(
          'content',
          storeSettings.businessDescription || `${titleName} — ${tagline}`
        );
      }

      const favEl = document.getElementById('app-favicon');
      if (favEl) {
        favEl.setAttribute('href', storeSettings.faviconUrl || storeSettings.logoUrl || '/images/la-primora-logo.jpg');
      }

      const canonicalEl = document.getElementById('app-canonical');
      const ogUrlEl = document.getElementById('app-og-url');
      const rawUrl = (storeSettings.storeUrl || 'https://laprimora.in').trim().replace(/\/+$/, '');
      if (canonicalEl && /^https?:\/\//i.test(rawUrl)) {
        canonicalEl.setAttribute('href', `${rawUrl}/`);
      }
      if (ogUrlEl && /^https?:\/\//i.test(rawUrl)) {
        ogUrlEl.setAttribute('content', `${rawUrl}/`);
      }
    }
  }, [
    storeSettings.websiteName,
    storeSettings.storeName,
    storeSettings.storeTagline,
    storeSettings.businessDescription,
    storeSettings.faviconUrl,
    storeSettings.logoUrl,
    storeSettings.storeUrl,
  ]);

  const [notifications, setNotifications] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await settingsService.getPublicSettings();
      if (res?.success && res.data) {
        setStoreSettings((prev) => ({
          ...prev,
          ...res.data,
          defaultShippingCharge: Number(
            res.data.standardShippingRate ?? res.data.defaultShippingCharge ?? prev.defaultShippingCharge
          ),
          expressShippingCharge: Number(
            res.data.expressShippingRate ?? res.data.expressShippingCharge ?? prev.expressShippingCharge
          ),
          storeStatus: res.data.storeStatus || prev.storeStatus,
        }));
      }
    } catch {
      // Keep safe defaults when public settings endpoint is unreachable
    } finally {
      setSettingsLoaded(true);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadMessages(0);
      return;
    }

    try {
      const res = await settingsService.getNotifications({ limit: 25 });
      if (res?.success) {
        const rawList = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.notifications)
          ? res.data.notifications
          : [];
        const list = rawList.map((n) => ({
          id: n.id || n._id,
          title: n.title,
          message: n.message,
          type: n.type || 'system',
          read: Boolean(n.isRead ?? n.read),
          link: n.link || null,
          time: n.time || formatRelativeTime(n.createdAt),
        }));
        setNotifications(list);
        setUnreadMessages(
          list.filter((n) => !n.read && ['order', 'system', 'stock'].includes(n.type)).length
        );
      }
    } catch {
      setNotifications([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    refreshNotifications();
    if (!isAuthenticated) return undefined;

    const handleRefreshEvent = () => {
      refreshNotifications();
    };
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        refreshNotifications();
      }
    };

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshNotifications();
      }
    }, 30000);

    window.addEventListener('lp-notifications-updated', handleRefreshEvent);
    window.addEventListener('kiaan-orders-updated', handleRefreshEvent);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('lp-notifications-updated', handleRefreshEvent);
      window.removeEventListener('kiaan-orders-updated', handleRefreshEvent);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [refreshNotifications, isAuthenticated]);

  const toggleStoreStatus = async () => {
    const next = storeSettings.storeStatus === 'Online' ? 'Maintenance' : 'Online';
    if (!user || user.role === 'Customer') return;

    try {
      const res = await settingsService.updateSettings({ storeStatus: next });
      if (res?.success) {
        setStoreSettings((prev) => ({ ...prev, storeStatus: next }));
        toast.info(`Storefront status updated to ${next}`);
      } else {
        toast.error(res?.message || 'Unable to update storefront status');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to update storefront status');
    }
  };

  const markNotificationRead = async (id) => {
    try {
      await settingsService.markNotificationRead(id);
      setNotifications((prev) => {
        const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
        setUnreadMessages(
          next.filter((n) => !n.read && ['order', 'system', 'stock'].includes(n.type)).length
        );
        return next;
      });
    } catch {
      // Ignore transient mark-read failures
    }
  };

  const markAllAsRead = async () => {
    if (!isAuthenticated) {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      return;
    }
    try {
      await settingsService.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadMessages(0);
    } catch {
      toast.error('Failed to mark notifications as read');
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return (
    <StoreContext.Provider
      value={{
        storeSettings,
        storeStatus: storeSettings.storeStatus || 'Online',
        freeShippingThreshold: Number(storeSettings.freeShippingThreshold ?? 999),
        defaultShippingCharge: Number(storeSettings.defaultShippingCharge ?? 50),
        settingsLoaded,
        toggleStoreStatus,
        refreshSettings,
        notifications,
        unreadNotifications,
        unreadMessages,
        markNotificationRead,
        markAllAsRead,
        refreshNotifications,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
