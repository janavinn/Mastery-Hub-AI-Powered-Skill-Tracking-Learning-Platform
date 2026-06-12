import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const TOKEN_STORAGE_KEY = 'learning-tracker-token';
const USER_STORAGE_KEY = 'learning-tracker-user';

const AuthContext = createContext(null);

function formatDisplayName(value) {
  if (!value || typeof value !== 'string') {
    return null;
  }

  const source = value.includes('@') ? value.split('@')[0] : value;
  const cleaned = source.replace(/[._-]+/g, ' ').trim();

  if (!cleaned) {
    return null;
  }

  return cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function normalizeUser(userLike) {
  if (!userLike) {
    return null;
  }

  if (typeof userLike === 'string') {
    return {
      name: formatDisplayName(userLike),
      email: userLike.includes('@') ? userLike : null,
      username: userLike.includes('@') ? userLike.split('@')[0] : userLike,
      role: null,
    };
  }

  const email = userLike.email || userLike.sub || null;
  const username = userLike.username || userLike.name || userLike.fullName || userLike.displayName || email || null;

  return {
    ...userLike,
    name: userLike.name || userLike.fullName || userLike.displayName || userLike.username || formatDisplayName(email) || formatDisplayName(username) || null,
    email,
    username,
    role: userLike.role || userLike.authorities || null,
  };
}

function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') {
    return null;
  }

  const parts = token.split('.');

  if (parts.length < 2) {
    return null;
  }

  try {
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const normalizedPayload = payload.padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const json = atob(normalizedPayload);
    const claims = JSON.parse(json);

    return normalizeUser(claims);
  } catch (parseError) {
    return null;
  }
}

function readStoredUser() {
  const storedUser = localStorage.getItem(USER_STORAGE_KEY);

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch (parseError) {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

function getFallbackUser(token) {
  return decodeJwtPayload(token);
}

export function getUserDisplayName(user) {
  if (!user) {
    return null;
  }

  if (typeof user === 'string') {
    return formatDisplayName(user);
  }

  return user.name
    || user.fullName
    || user.displayName
    || user.username
    || formatDisplayName(user.email)
    || formatDisplayName(user.sub)
    || null;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [user, setUser] = useState(() => normalizeUser(readStoredUser()) || getFallbackUser(localStorage.getItem(TOKEN_STORAGE_KEY) || ''));

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [user]);

  const value = useMemo(() => ({
    token,
    user,
    isAuthenticated: Boolean(token),
    login(authResponse) {
      const nextToken = authResponse.token || authResponse.jwt || authResponse.accessToken || authResponse.access_token || '';
      const nextUser = normalizeUser(
        authResponse.user
        || authResponse.account
        || authResponse.profile
        || authResponse.userInfo
        || authResponse
        || decodeJwtPayload(nextToken)
        || null,
      );

      setToken(nextToken);
      setUser(nextUser);
    },
    logout() {
      setToken('');
      setUser(null);
    },
  }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
