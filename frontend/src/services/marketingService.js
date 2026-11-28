import api from './api';
import { extractApiErrorMessage } from './authService';

export const marketingService = {
  getCampaigns: async () => {
    try {
      const res = await api.get('/campaigns');
      const campaigns = res.data?.data?.campaigns || [];
      return { success: true, count: campaigns.length, data: campaigns };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load campaigns'),
        data: [],
      };
    }
  },

  createCampaign: async (cmpData) => {
    try {
      const res = await api.post('/campaigns', cmpData);
      return { success: true, data: res.data?.data?.campaign, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create campaign'),
      };
    }
  },

  deleteCampaign: async (id) => {
    try {
      await api.delete(`/campaigns/${id}`);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to delete campaign'),
      };
    }
  },

  getCoupons: async () => {
    try {
      const res = await api.get('/coupons');
      const coupons = res.data?.data?.coupons || [];
      return { success: true, count: coupons.length, data: coupons };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load coupons'),
        data: [],
      };
    }
  },

  validateCoupon: async (code, cartTotal) => {
    try {
      const res = await api.post('/coupons/validate', { code, cartTotal });
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Invalid coupon code'),
      };
    }
  },

  createCoupon: async (couponData) => {
    try {
      const res = await api.post('/coupons', couponData);
      return { success: true, data: res.data?.data?.coupon, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create coupon'),
      };
    }
  },

  deleteCoupon: async (id) => {
    try {
      await api.delete(`/coupons/${id}`);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to delete coupon'),
      };
    }
  },

  getActiveFlashSales: async () => {
    try {
      const res = await api.get('/flash-sales/active');
      return { success: true, data: res.data?.data?.flashSales || [] };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load flash sales'),
        data: [],
      };
    }
  },

  getFlashSales: async () => {
    try {
      const res = await api.get('/flash-sales');
      return { success: true, data: res.data?.data?.flashSales || [] };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load flash sales'),
        data: [],
      };
    }
  },

  createFlashSale: async (payload) => {
    try {
      const res = await api.post('/flash-sales', payload);
      return { success: true, data: res.data?.data?.flashSale, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create flash sale'),
      };
    }
  },

  updateFlashSale: async (id, payload) => {
    try {
      const res = await api.patch(`/flash-sales/${id}`, payload);
      return { success: true, data: res.data?.data?.flashSale, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update flash sale'),
      };
    }
  },

  deleteFlashSale: async (id) => {
    try {
      await api.delete(`/flash-sales/${id}`);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to delete flash sale'),
      };
    }
  },

  addFlashSaleItem: async (flashSaleId, payload) => {
    try {
      const res = await api.post(`/flash-sales/${flashSaleId}/items`, payload);
      return { success: true, data: res.data?.data?.flashSale, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to allocate product to flash sale'),
      };
    }
  },

  removeFlashSaleItem: async (flashSaleId, productId) => {
    try {
      await api.delete(`/flash-sales/${flashSaleId}/items/${productId}`);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to remove item from flash sale'),
      };
    }
  },

  getAffiliates: async () => {
    try {
      const res = await api.get('/affiliates');
      const affiliates = res.data?.data?.affiliates || [];
      return { success: true, count: affiliates.length, data: affiliates };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load affiliates'),
        data: [],
      };
    }
  },

  createAffiliate: async (affData) => {
    try {
      const res = await api.post('/affiliates', affData);
      return { success: true, data: res.data?.data?.affiliate, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to create affiliate'),
      };
    }
  },

  processAffiliatePayout: async (id, payload) => {
    try {
      const res = await api.post(`/affiliates/${id}/payouts`, payload);
      return { success: true, data: res.data?.data?.payout, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to process payout'),
      };
    }
  },

  getReviews: async (params = {}) => {
    try {
      const res = await api.get('/reviews', { params });
      const reviews = res.data?.data?.reviews || [];
      return { success: true, count: reviews.length, data: reviews };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load reviews'),
        data: [],
      };
    }
  },

  getProductReviews: async (productId) => {
    try {
      const res = await api.get(`/reviews/product/${productId}`);
      return { success: true, data: res.data?.data?.reviews || [] };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load product reviews'),
        data: [],
      };
    }
  },

  submitReview: async (payload) => {
    try {
      const res = await api.post('/reviews', payload);
      return { success: true, data: res.data?.data?.review, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to submit review'),
      };
    }
  },

  updateReviewStatus: async (id, status) => {
    try {
      const res = await api.patch(`/reviews/${id}/moderate`, { status });
      return { success: true, data: res.data?.data?.review, message: res.data?.message };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update review'),
      };
    }
  },
};
