import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';

const SESSION_KEY = 'zeleni-asistent-session';
const AuthContext = createContext(null);

async function getSavedSession() {
  return Platform.OS === 'web'
    ? globalThis.localStorage.getItem(SESSION_KEY)
    : SecureStore.getItemAsync(SESSION_KEY);
}

async function saveSession(value) {
  if (Platform.OS === 'web') {
    globalThis.localStorage.setItem(SESSION_KEY, value);
    return;
  }
  await SecureStore.setItemAsync(SESSION_KEY, value);
}

async function deleteSavedSession() {
  if (Platform.OS === 'web') {
    globalThis.localStorage.removeItem(SESSION_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const saved = await getSavedSession();
        if (saved && active) {
          const parsed = JSON.parse(saved);
          setSession(parsed.session);
          setUser(parsed.user);
        }
      } catch (error) {
        console.error('Could not restore saved session:', error);
        await deleteSavedSession();
      } finally {
        if (active) setLoading(false);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, []);

  const saveAuth = useCallback(async (data) => {
    if (!data?.session?.access_token || !data?.session?.refresh_token) {
      throw new Error('Prijava nije vratila aktivnu sesiju. Provjeri potvrdu emaila.');
    }
    const nextSession = data.session;
    const nextUser = data.user;
    await saveSession(JSON.stringify({
      session: nextSession,
      user: nextUser
    }));
    setSession(nextSession);
    setUser(nextUser);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    await saveAuth(data);
  }, [saveAuth]);

  const register = useCallback(async ({ email, password, full_name }) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: { email, password, full_name }
    });
    if (data?.session?.access_token) await saveAuth(data);
    return { confirmed: Boolean(data?.session?.access_token) };
  }, [saveAuth]);

  const request = useCallback(async (path, options = {}) => {
    const activeSession = session;
    try {
      return await apiRequest(path, {
        ...options,
        token: activeSession?.access_token
      });
    } catch (error) {
      if (error.status !== 401 || !activeSession?.refresh_token) throw error;

      const refreshed = await apiRequest('/auth/refresh', {
        method: 'POST',
        body: { refresh_token: activeSession.refresh_token }
      });
      await saveAuth(refreshed);
      return apiRequest(path, {
        ...options,
        token: refreshed.session.access_token
      });
    }
  }, [saveAuth, session]);

  const logout = useCallback(async () => {
    try {
      if (session?.access_token) {
        await apiRequest('/auth/logout', {
          method: 'POST',
          token: session.access_token
        });
      }
    } finally {
      await deleteSavedSession();
      setSession(null);
      setUser(null);
    }
  }, [session]);

  const value = useMemo(() => ({
    session,
    user,
    loading,
    isSignedIn: Boolean(session?.access_token),
    login,
    register,
    request,
    logout
  }), [session, user, loading, login, register, request, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth mora biti korišćen unutar AuthProvider-a.');
  return value;
}
