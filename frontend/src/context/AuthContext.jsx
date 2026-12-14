import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { API_URL } from '../utils/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [helplinePhone, setHelplinePhone] = useState('+919876543210');
  const [loading, setLoading] = useState(true);

  const apiFetch = useCallback(
    async (path, options = {}, overrideToken = null) => {
      const activeToken = overrideToken ?? token;
      const headers = new Headers(options.headers || {});
      if (activeToken) {
        headers.set('Authorization', `Bearer ${activeToken}`);
      }
      if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }

      const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
        credentials: 'include',
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (!res.ok) {
          const error = new Error(data.error || `Request failed (${res.status})`);
          error.status = res.status;
          error.code = data.code;
          throw error;
        }
        return data;
      }

      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }
      return res;
    },
    [token]
  );

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch('/api/auth/me');
      setUser(data.user);
      if (data.token) setToken(data.token);
      if (data.helplinePhone) setHelplinePhone(data.helplinePhone);
      return data.user;
    } catch {
      setUser(null);
      setToken(null);
      return null;
    }
  }, [apiFetch]);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    if (data.helplinePhone) setHelplinePhone(data.helplinePhone);
    return data.user;
  }

  async function register(payload) {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(data.token);
    setUser(data.user);
    if (data.helplinePhone) setHelplinePhone(data.helplinePhone);
    return data.user;
  }

  async function logout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setToken(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        helplinePhone,
        loading,
        setUser,
        login,
        register,
        logout,
        refreshUser,
        apiFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
