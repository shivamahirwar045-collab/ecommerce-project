import api, { clearAccessToken, setAccessToken } from './api';

export const extractApiErrorMessage = (error, fallback = 'Request failed') => {
  const details = error?.response?.data?.error?.details;
  if (Array.isArray(details) && details.length > 0) {
    return details.map((d) => d.message).filter(Boolean).join('. ');
  }
  return (
    error?.response?.data?.error?.message ||
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
};

let refreshInFlightPromise = null;

export const authService = {
  register: async (customerData) => {
    try {
      const payload = {
        name: customerData.name,
        email: customerData.email,
        password: customerData.password,
        ...(customerData.phone ? { phone: customerData.phone } : {}),
        ...(customerData.city ? { city: customerData.city } : {}),
        ...(customerData.address ? { address: customerData.address } : {}),
        ...(customerData.gender ? { gender: customerData.gender } : {}),
      };

      const res = await api.post('/auth/register', payload);
      const { user, accessToken } = res.data?.data || {};
      if (accessToken) setAccessToken(accessToken);

      return {
        success: true,
        user,
        accessToken,
        message: res.data?.message || 'Account created successfully',
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Registration failed'),
        code: err?.response?.data?.error?.code,
      };
    }
  },

  login: async ({ email, password, rememberMe = false }) => {
    try {
      const res = await api.post('/auth/login', {
        email,
        password,
        rememberMe,
      });
      const { user, accessToken } = res.data?.data || {};
      if (accessToken) setAccessToken(accessToken);

      return {
        success: true,
        user,
        accessToken,
        message: res.data?.message || 'Login successful',
      };
    } catch (err) {
      clearAccessToken();
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Invalid email or password'),
        code: err?.response?.data?.error?.code,
      };
    }
  },

  demoLogin: async (role) => {
    try {
      const res = await api.post('/auth/demo-login', { role });
      const { user, accessToken } = res.data?.data || {};
      if (accessToken) setAccessToken(accessToken);

      return {
        success: true,
        user,
        accessToken,
        message: res.data?.message || 'Demo login successful',
      };
    } catch (err) {
      clearAccessToken();
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Demo login unavailable'),
        code: err?.response?.data?.error?.code,
      };
    }
  },

  refresh: async () => {
    if (!refreshInFlightPromise) {
      refreshInFlightPromise = api
        .post('/auth/refresh', {})
        .then((res) => {
          const { user, accessToken } = res.data?.data || {};
          if (accessToken) setAccessToken(accessToken);
          return {
            success: Boolean(res.data?.success && accessToken),
            user,
            accessToken,
          };
        })
        .finally(() => {
          refreshInFlightPromise = null;
        });
    }
    return refreshInFlightPromise;
  },

  getCurrentUser: async () => {
    const res = await api.get('/auth/me');
    return {
      success: Boolean(res.data?.success),
      user: res.data?.data?.user || null,
    };
  },

  logout: async () => {
    try {
      await api.post('/auth/logout', {});
    } finally {
      clearAccessToken();
    }
    return { success: true };
  },

  logoutAll: async () => {
    try {
      await api.post('/auth/logout-all', {});
    } finally {
      clearAccessToken();
    }
    return { success: true };
  },

  forgotPassword: async ({ email }) => {
    try {
      const res = await api.post('/auth/forgot-password', { email });
      return {
        success: true,
        message: res.data?.message,
        data: res.data?.data || {},
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to process password reset request'),
      };
    }
  },

  resetPassword: async ({ token, newPassword }) => {
    try {
      const res = await api.post('/auth/reset-password', { token, newPassword });
      return {
        success: true,
        message: res.data?.message || 'Password updated successfully',
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Failed to reset password'),
      };
    }
  },
};
