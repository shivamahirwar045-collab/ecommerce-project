import api from './api';
import { extractApiErrorMessage } from './authService';

export const orderService = {
  getOrders: async (params = {}) => {
    try {
      const isCustomerScope = Boolean(params.customerEmail || params.myOrders);
      const endpoint = isCustomerScope ? '/orders/my-orders' : '/orders';
      const queryParams = {
        ...(params.status && params.status !== 'All' ? { status: params.status } : {}),
        ...(params.paymentStatus && params.paymentStatus !== 'All'
          ? { paymentStatus: params.paymentStatus }
          : {}),
        ...(params.search ? { search: params.search } : {}),
        ...(params.page ? { page: params.page } : {}),
        ...(params.limit ? { limit: params.limit } : {}),
      };

      const res = await api.get(endpoint, { params: queryParams });
      const orders = res.data?.data?.orders || [];
      return {
        success: true,
        count: orders.length,
        statusCounts: res.data?.data?.statusCounts || null,
        meta: res.data?.meta,
        data: orders,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load orders'),
        data: [],
      };
    }
  },

  getOrderById: async (id) => {
    try {
      const res = await api.get(`/orders/${id}`);
      return { success: true, data: res.data?.data?.order };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Order not found'),
      };
    }
  },

  createOrder: async (orderData, idempotencyKey = null) => {
    try {
      const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {};
      const res = await api.post('/orders', orderData, { headers });
      return {
        success: true,
        data: res.data?.data?.order,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to place order'),
      };
    }
  },

  updateOrderStatus: async (id, data) => {
    try {
      const res = await api.patch(`/orders/${id}/status`, data);
      return {
        success: true,
        message: res.data?.message,
        data: res.data?.data?.order,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to update order status'),
      };
    }
  },

  cancelOrder: async (id, reason = 'Cancelled by request') => {
    try {
      const res = await api.post(`/orders/${id}/cancel`, { reason });
      return {
        success: true,
        data: res.data?.data?.order,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to cancel order'),
      };
    }
  },

  getInvoice: async (id) => {
    try {
      const res = await api.get(`/orders/${id}/invoice`);
      return { success: true, data: res.data?.data?.invoice };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load invoice'),
      };
    }
  },

  getReturns: async (params = {}) => {
    try {
      const endpoint = params.customerEmail || params.myReturns ? '/returns/my-returns' : '/returns';
      const res = await api.get(endpoint, { params });
      const returnsList = res.data?.data?.returns || [];
      return {
        success: true,
        count: returnsList.length,
        data: returnsList,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to load returns'),
        data: [],
      };
    }
  },

  createReturn: async (returnData) => {
    try {
      const res = await api.post('/returns', returnData);
      return {
        success: true,
        data: res.data?.data?.returnRequest,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to submit return request'),
      };
    }
  },

  completeReturn: async (id) => {
    try {
      const res = await api.patch(`/returns/${id}/status`, {
        status: 'Completed',
        initiateRefund: true,
      });
      return {
        success: true,
        data: res.data?.data?.returnRequest,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to complete return'),
      };
    }
  },

  createRazorpayOrder: async (orderId) => {
    try {
      const res = await api.post('/payments/razorpay/order', { orderId });
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to initialize payment'),
        code: err?.response?.data?.error?.code,
      };
    }
  },

  verifyRazorpayPayment: async (payload) => {
    try {
      const res = await api.post('/payments/razorpay/verify', payload);
      return { success: true, data: res.data?.data };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Payment verification failed'),
      };
    }
  },

  submitUpiReference: async (orderId, payload) => {
    try {
      const res = await api.post(`/payments/${orderId}/upi/submit-reference`, payload);
      return {
        success: true,
        data: res.data?.data,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to submit UPI reference'),
        code: err?.response?.data?.error?.code,
      };
    }
  },

  verifyUpiPayment: async (orderId, payload = {}) => {
    try {
      const res = await api.post(`/payments/${orderId}/upi/verify`, payload);
      return {
        success: true,
        data: res.data?.data,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to verify UPI payment'),
        code: err?.response?.data?.error?.code,
      };
    }
  },

  rejectUpiPayment: async (orderId, payload) => {
    try {
      const res = await api.post(`/payments/${orderId}/upi/reject`, payload);
      return {
        success: true,
        data: res.data?.data,
        message: res.data?.message,
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to reject UPI payment'),
        code: err?.response?.data?.error?.code,
      };
    }
  },
};
