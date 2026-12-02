import { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../utils/blogUtils';

// eslint-disable-next-line react/only-export-components
export const AuthContext = createContext();

const setAxiosAuthToken = (authToken) => {
  if (authToken) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem('token');
    setAxiosAuthToken(saved);
    return saved || null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAxiosAuthToken(token);
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await axios.get(`${API_URL}/api/auth/me`);
          setUser(res.data);
        } catch (error) {
          console.error('Error fetching user', error);
          setToken(null);
          setUser(null);
          localStorage.removeItem('token');
          setAxiosAuthToken(null);
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/api/auth/login`, { email, password });
    localStorage.setItem('token', res.data.token);
    setAxiosAuthToken(res.data.token);
    setToken(res.data.token);
    setUser(res.data);
    return res.data;
  };

  const register = async (name, email, password, confirmPassword) => {
    const res = await axios.post(`${API_URL}/api/auth/register`, {
      name,
      email,
      password,
      confirmPassword,
    });
    localStorage.setItem('token', res.data.token);
    setAxiosAuthToken(res.data.token);
    setToken(res.data.token);
    setUser(res.data);
    return res.data;
  };

  const updateProfile = async (profileData) => {
    const res = await axios.put(`${API_URL}/api/auth/me`, profileData);
    setUser((prev) => ({ ...prev, ...res.data }));
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    setAxiosAuthToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, token, loading, login, register, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};
