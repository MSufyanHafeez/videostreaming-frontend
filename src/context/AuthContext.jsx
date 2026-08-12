import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('vibestream_token'));
  const [loading, setLoading] = useState(true);

  // Load user details if token exists
  useEffect(() => {
    const fetchMe = async () => {
      if (token) {
        try {
          const res = await API.get('/auth/me');
          setUser(res.data);
        } catch (err) {
          console.warn('Failed to verify session token:', err.message);
          logout();
        }
      } else {
        // Fallback default demo user if unauthenticated for instant preview!
        setUser({
          id: 'user-demo-guest',
          username: 'vibestreamer',
          name: 'Vibe Streamer',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          bio: 'Exploring photos & reels ✨',
          role: 'user',
          followersCount: 128,
          followingCount: 64,
        });
      }
      setLoading(false);
    };

    fetchMe();
  }, [token]);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('vibestream_token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (username, email, password, name) => {
    const res = await API.post('/auth/register', { username, email, password, name });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('vibestream_token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('vibestream_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAuthenticated: Boolean(token) }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
