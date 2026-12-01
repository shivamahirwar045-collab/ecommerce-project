import api from './api';
import { extractApiErrorMessage } from './authService';

export const settingsService = {
  getPublicSettings: async () => {
    try {
      const res = await api.get('/settings/public');
      return { success: true, data: res.data?.data?.settings };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load storefront settings'),
      };
    }
  },

  getSettings: async () => {
    try {
      const res = await api.get('/settings/store');
      return { success: true, data: res.data?.data?.settings };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load store settings'),
      };
    }
  },

  updateSettings: async (newData) => {
    try {
      const res = await api.put('/settings/store', newData);
      return {
        success: true,
        data: res.data?.data?.settings,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to save store settings'),
      };
    }
  },

  getCloudinarySettings: async () => {
    try {
      const res = await api.get('/settings/media/cloudinary');
      return { success: true, data: res.data?.data?.cloudinary };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load Cloudinary configuration'),
      };
    }
  },

  updateCloudinarySettings: async (payload) => {
    try {
      const res = await api.put('/settings/media/cloudinary', payload);
      return {
        success: true,
        data: res.data?.data?.cloudinary,
        message: res.data?.message || 'Cloudinary configuration saved',
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to save Cloudinary configuration'),
      };
    }
  },

  testCloudinaryConnection: async (payload = {}) => {
    try {
      const res = await api.post('/settings/media/cloudinary/test', payload);
      return {
        success: true,
        data: res.data?.data?.result,
        message: res.data?.message || 'Cloudinary connection verified',
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Cloudinary connection failed'),
      };
    }
  },

  getPaymentSettings: async () => {
    try {
      const res = await api.get('/settings/payment');
      return { success: true, data: res.data?.data?.settings };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load payment settings'),
      };
    }
  },

  updatePaymentSettings: async (payload) => {
    try {
      const res = await api.put('/settings/payment', payload);
      return { success: true, data: res.data?.data?.settings, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update payment settings'),
      };
    }
  },

  getShippingSettings: async () => {
    try {
      const res = await api.get('/settings/shipping');
      return { success: true, data: res.data?.data?.settings };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load shipping settings'),
      };
    }
  },

  updateShippingSettings: async (payload) => {
    try {
      const res = await api.put('/settings/shipping', payload);
      return { success: true, data: res.data?.data?.settings, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update shipping settings'),
      };
    }
  },

  getUsers: async (params = {}) => {
    try {
      const res = await api.get('/admin/users', { params });
      return {
        success: true,
        data: res.data?.data?.users || [],
        meta: res.data?.meta,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load users'),
        data: [],
      };
    }
  },

  addUser: async (userData) => {
    try {
      const res = await api.post('/admin/users', userData);
      return {
        success: true,
        data: res.data?.data?.user,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create user'),
      };
    }
  },

  updateUserRole: async (id, payload) => {
    try {
      const res = await api.patch(`/admin/users/${id}/role`, payload);
      return {
        success: true,
        data: res.data?.data?.user,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update user'),
      };
    }
  },

  deleteUser: async (id) => {
    try {
      const res = await api.delete(`/admin/users/${id}`);
      return {
        success: true,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to remove user'),
      };
    }
  },

  getRbacMatrix: async () => {
    try {
      const res = await api.get('/admin/rbac');
      return {
        success: true,
        data: res.data?.data,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load permission matrix'),
      };
    }
  },

  updateRbacMatrix: async (permissionsMap) => {
    try {
      const res = await api.put('/admin/rbac', { permissionsMap });
      return {
        success: true,
        data: res.data?.data,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to save permission matrix'),
      };
    }
  },

  getNotifications: async (params = {}) => {
    try {
      const res = await api.get('/notifications', { params });
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load notifications'),
      };
    }
  },

  markNotificationRead: async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      return { success: true };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err) };
    }
  },

  markAllNotificationsRead: async () => {
    try {
      await api.patch('/notifications/read-all');
      return { success: true };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err) };
    }
  },

  subscribeNewsletter: async (email) => {
    try {
      const res = await api.post('/support/newsletter/subscribe', { email });
      return { success: true, message: res.data?.message, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Subscription failed'),
      };
    }
  },

  submitSupportMessage: async (payload) => {
    try {
      const res = await api.post('/support/contact', payload);
      return { success: true, data: res.data?.data?.ticket, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to send message'),
      };
    }
  },
};
