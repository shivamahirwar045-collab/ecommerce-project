import axios from 'axios';

const AUTH_BYPASS_REFRESH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/logout',
];

let accessToken = null;
let refreshPromise = null;
let onSessionExpiredCallback = null;

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const getAccessToken = () => accessToken;

export const clearAccessToken = () => {
  accessToken = null;
};

export const registerSessionExpiredHandler = (handler) => {
  onSessionExpiredCallback = handler;
  return () => {
    if (onSessionExpiredCallback === handler) {
      onSessionExpiredCallback = null;
    }
  };
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {};
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    const guestSessionId = localStorage.getItem('laprimora_guest_session');
    if (guestSessionId) {
      config.headers['x-guest-session'] = guestSessionId;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const shouldSkipRefresh = (url = '') =>
  AUTH_BYPASS_REFRESH_PATHS.some((path) => url.includes(path));

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      shouldSkipRefresh(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = api
          .post('/auth/refresh', {})
          .then((res) => {
            const nextToken = res.data?.data?.accessToken || null;
            setAccessToken(nextToken);
            return nextToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const nextToken = await refreshPromise;
      if (!nextToken) {
        clearAccessToken();
        if (onSessionExpiredCallback) onSessionExpiredCallback();
        return Promise.reject(error);
      }

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${nextToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      clearAccessToken();
      if (onSessionExpiredCallback) onSessionExpiredCallback();
      return Promise.reject(refreshError);
    }
  }
);

export default api;
