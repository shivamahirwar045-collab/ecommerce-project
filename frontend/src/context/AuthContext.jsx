import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearAccessToken,
  registerSessionExpiredHandler,
  setAccessToken,
} from '../services/api';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

const SESSION_HINT_KEY = 'laprimora_session_active';
let restoreSessionPromise = null;

const LEGACY_STORAGE_KEYS = [
  'kiaan_auth_token',
  'kiaan_user_info',
  'laprimora_auth_explicit',
  'kiaan_rbac_permissions_map',
  'kiaan_sidebar_preview_role',
  'kiaan_registered_users',
];

const clearLegacyAuthStorage = () => {
  try {
    LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignore storage access errors
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [permissionsMap, setPermissionsMap] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);

  const applyAuthenticatedState = useCallback((nextUser, nextToken) => {
    if (nextToken) {
      setAccessToken(nextToken);
    }
    try {
      localStorage.setItem(SESSION_HINT_KEY, '1');
    } catch {
      // Ignore storage access errors
    }
    setUser(nextUser || null);
    setPermissions(Array.isArray(nextUser?.permissions) ? nextUser.permissions : []);
    setPermissionsMap(nextUser?.permissionsMap || null);
  }, []);

  const clearAuthenticatedState = useCallback(() => {
    clearAccessToken();
    try {
      localStorage.removeItem(SESSION_HINT_KEY);
    } catch {
      // Ignore storage access errors
    }
    setUser(null);
    setPermissions([]);
    setPermissionsMap(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const meRes = await authService.getCurrentUser();
      if (meRes.success && meRes.user) {
        applyAuthenticatedState(meRes.user);
        return true;
      }
      clearAuthenticatedState();
      return false;
    } catch {
      clearAuthenticatedState();
      return false;
    }
  }, [applyAuthenticatedState, clearAuthenticatedState]);

  useEffect(() => {
    clearLegacyAuthStorage();

    const unregister = registerSessionExpiredHandler(() => {
      clearAuthenticatedState();
    });

    let active = true;

    const restoreSession = async () => {
      let hasSessionHint = false;
      try {
        hasSessionHint = localStorage.getItem(SESSION_HINT_KEY) === '1';
      } catch {
        hasSessionHint = false;
      }

      if (!hasSessionHint) {
        if (active) {
          clearAuthenticatedState();
          setInitializing(false);
        }
        return;
      }

      try {
        if (!restoreSessionPromise) {
          restoreSessionPromise = (async () => {
            const refreshRes = await authService.refresh();
            if (refreshRes.success && refreshRes.accessToken) {
              setAccessToken(refreshRes.accessToken);
              const meRes = await authService.getCurrentUser();
              if (meRes.success && meRes.user) {
                return { user: meRes.user, accessToken: refreshRes.accessToken };
              }
            }
            return null;
          })().finally(() => {
            setTimeout(() => {
              restoreSessionPromise = null;
            }, 500);
          });
        }

        const restored = await restoreSessionPromise;
        if (!active) return;

        if (restored?.user && restored?.accessToken) {
          applyAuthenticatedState(restored.user, restored.accessToken);
          return;
        }
        clearAuthenticatedState();
      } catch {
        if (active) {
          clearAuthenticatedState();
        }
      } finally {
        if (active) {
          setInitializing(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
      unregister();
    };
  }, [applyAuthenticatedState, clearAuthenticatedState]);

  const login = async (email, password, rememberMe = false) => {
    restoreSessionPromise = null;
    setLoading(true);
    try {
      const res = await authService.login({ email, password, rememberMe });
      if (res.success && res.user && res.accessToken) {
        applyAuthenticatedState(res.user, res.accessToken);
        return { success: true, user: res.user };
      }
      return { success: false, message: res.message || 'Invalid email or password' };
    } catch {
      return { success: false, message: 'Unable to sign in right now. Please try again.' };
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (role) => {
    restoreSessionPromise = null;
    setLoading(true);
    try {
      const res = await authService.demoLogin(role);
      if (res.success && res.user && res.accessToken) {
        applyAuthenticatedState(res.user, res.accessToken);
        return { success: true, user: res.user };
      }
      return { success: false, message: res.message || 'Demo login unavailable' };
    } catch {
      return { success: false, message: 'Unable to launch demo session right now.' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await authService.register(userData);
      if (res.success && res.user && res.accessToken) {
        applyAuthenticatedState(res.user, res.accessToken);
        return { success: true, user: res.user, message: res.message };
      }
      return { success: false, message: res.message || 'Failed to create account.' };
    } catch {
      return { success: false, message: 'Failed to create account.' };
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (userData) => {
    setUser((prev) => (prev ? { ...prev, ...userData } : prev));
  };

  const logout = async () => {
    restoreSessionPromise = null;
    try {
      await authService.logout();
    } finally {
      clearAuthenticatedState();
      clearLegacyAuthStorage();
    }
  };

  const logoutAll = async () => {
    try {
      await authService.logoutAll();
    } finally {
      clearAuthenticatedState();
      clearLegacyAuthStorage();
    }
  };

  const hasPermission = useCallback(
    (routePath) => {
      if (!user || user.status !== 'Active') return false;
      if (permissionsMap && Array.isArray(permissionsMap[routePath])) {
        return permissionsMap[routePath].includes(user.role);
      }
      if (Array.isArray(permissions) && permissions.length > 0) {
        return permissions.includes(routePath);
      }
      return false;
    },
    [permissions, permissionsMap, user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        permissions,
        permissionsMap,
        initializing,
        loading,
        isAuthenticated: Boolean(user && user.status === 'Active'),
        login,
        demoLogin,
        register,
        logout,
        logoutAll,
        updateUser,
        refreshSession,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
