import api from './api';
import { extractApiErrorMessage } from './authService';

export const analyticsService = {
  getOverview: async () => {
    try {
      const res = await api.get('/analytics/dashboard');
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load dashboard analytics'),
      };
    }
  },

  getSalesAnalytics: async (params = {}) => {
    try {
      const res = await api.get('/analytics/sales', { params });
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load sales analytics'),
      };
    }
  },

  getProductAnalytics: async () => {
    try {
      const res = await api.get('/analytics/products');
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load product analytics'),
      };
    }
  },

  getCustomerAnalytics: async (params = {}) => {
    try {
      const res = await api.get('/analytics/customers', { params });
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load customer analytics'),
      };
    }
  },

  getReports: async (params = {}) => {
    try {
      const res = await api.get('/reports', { params });
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load reports'),
      };
    }
  },

  generateReport: async (payload) => {
    try {
      const res = await api.post('/reports/generate', payload);
      return { success: true, data: res.data?.data?.exportRecord };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to generate report'),
      };
    }
  },

  downloadReport: async (id) => {
    try {
      const res = await api.get(`/reports/${id}/export`, { responseType: 'blob' });
      return { success: true, blob: res.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to download report'),
      };
    }
  },
};
