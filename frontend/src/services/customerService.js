import api from './api';
import { extractApiErrorMessage } from './authService';

export const customerService = {
  getCustomers: async (params = {}) => {
    try {
      const res = await api.get('/customers', {
        params: {
          ...(params.segment && params.segment !== 'All' ? { segment: params.segment } : {}),
          ...(params.search ? { search: params.search } : {}),
          ...(params.page ? { page: params.page } : {}),
          ...(params.limit ? { limit: params.limit } : {}),
        },
      });
      const customers = res.data?.data?.customers || [];
      return {
        success: true,
        count: customers.length,
        meta: res.data?.meta,
        data: customers,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load customers'),
        data: [],
      };
    }
  },

  getSegments: async () => {
    try {
      const res = await api.get('/customers/segments');
      return { success: true, data: res.data?.data?.segments || [] };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load segments'),
        data: [],
      };
    }
  },

  getCustomerById: async (id) => {
    try {
      const res = await api.get(`/customers/${id}`);
      return { success: true, data: res.data?.data?.customer };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Customer not found'),
      };
    }
  },

  createCustomer: async (payload) => {
    try {
      const res = await api.post('/customers', payload);
      return {
        success: true,
        data: res.data?.data?.customer,
        message: res.data?.message || 'Customer created successfully',
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to register customer'),
      };
    }
  },

  updateCustomerProfile: async (idOrPayload, maybeData) => {
    try {
      if (maybeData) {
        const res = await api.patch('/users/profile', maybeData);
        return { success: true, data: res.data?.data?.user };
      }
      const res = await api.patch('/users/profile', idOrPayload);
      return { success: true, data: res.data?.data?.user };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update profile'),
      };
    }
  },

  getOwnProfile: async () => {
    try {
      const res = await api.get('/users/profile');
      return { success: true, data: res.data?.data?.user };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to load profile') };
    }
  },

  getAddresses: async () => {
    try {
      const res = await api.get('/users/addresses');
      return { success: true, data: res.data?.data?.addresses || [] };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to load addresses'), data: [] };
    }
  },

  createAddress: async (payload) => {
    try {
      const res = await api.post('/users/addresses', payload);
      return { success: true, data: res.data?.data?.address };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to save address') };
    }
  },

  updateAddress: async (id, payload) => {
    try {
      const res = await api.patch(`/users/addresses/${id}`, payload);
      return { success: true, data: res.data?.data?.address };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to update address') };
    }
  },

  deleteAddress: async (id) => {
    try {
      await api.delete(`/users/addresses/${id}`);
      return { success: true };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to remove address') };
    }
  },

  setDefaultAddress: async (id) => {
    try {
      const res = await api.patch(`/users/addresses/${id}/default`);
      return { success: true, data: res.data?.data?.address };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to set default address') };
    }
  },

  getWallet: async () => {
    try {
      const res = await api.get('/users/wallet');
      return { success: true, data: res.data?.data?.wallet };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to load wallet') };
    }
  },

  getSavedPaymentMethods: async () => {
    try {
      const res = await api.get('/users/payment-methods');
      return { success: true, data: res.data?.data?.methods || [] };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to load payment methods'), data: [] };
    }
  },

  addSavedPaymentMethod: async (payload) => {
    try {
      const res = await api.post('/users/payment-methods', payload);
      return { success: true, data: res.data?.data?.method };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to save payment method') };
    }
  },

  deleteSavedPaymentMethod: async (id) => {
    try {
      await api.delete(`/users/payment-methods/${id}`);
      return { success: true };
    } catch (err) {
      return { success: false, message: extractApiErrorMessage(err, 'Failed to remove payment method') };
    }
  },
};
