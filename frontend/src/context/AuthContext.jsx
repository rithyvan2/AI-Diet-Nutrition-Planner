// AuthContext — global authentication state
// Wraps the app so any component can access the current user
import { useState } from 'react';
import AuthContext from './context';
import { createAccount, loginUser } from '../services/localData';

export const AuthProvider = ({ children }) => {
  // Load user from localStorage on first render (persistence across page reloads)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  // Signup — create account
  const signup = async (formData) => {
    setLoading(true);
    try {
      const newUser = createAccount(formData);
      setUser(newUser);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message || 'Signup failed' };
    } finally {
      setLoading(false);
    }
  };
  // Login — authenticate user
  const login = async (formData) => {
    setLoading(true);
    try {
      const loggedInUser = loginUser(formData);
      setUser(loggedInUser);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message || 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  // Logout — clear session
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Update user in context + localStorage after profile edit
  const updateUser = (updatedUser) => {
    const merged = { ...user, ...updatedUser };
    localStorage.setItem('user', JSON.stringify(merged));
    setUser(merged);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
