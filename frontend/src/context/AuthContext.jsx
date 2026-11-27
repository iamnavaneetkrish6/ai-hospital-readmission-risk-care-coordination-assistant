import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

export const DEMO_USERS = [
  {
    id: 1,
    username: 'clinician_1',
    password: 'password',
    fullName: 'Dr. Sarah Chen, MD',
    role: 'CLINICIAN',
    department: 'Cardiology',
    title: 'Attending Cardiologist',
    badgeColor: '#00796B'
  },
  {
    id: 2,
    username: 'clinician_2',
    password: 'password',
    fullName: 'Dr. Rajesh Patel, MD',
    role: 'CLINICIAN',
    department: 'Endocrinology & Diabetes',
    title: 'Attending Endocrinologist',
    badgeColor: '#0096C7'
  },
  {
    id: 3,
    username: 'clinician_3',
    password: 'password',
    fullName: 'Dr. Emily Watson, MD',
    role: 'CLINICIAN',
    department: 'General Internal Medicine',
    title: 'Attending Internist',
    badgeColor: '#023E8A'
  },
  {
    id: 4,
    username: 'clinician_4',
    password: 'password',
    fullName: 'Dr. Arthur Brooks, MD',
    role: 'CLINICIAN',
    department: 'Geriatric Medicine',
    title: 'Attending Geriatrician',
    badgeColor: '#5C6BC0'
  },
  {
    id: 5,
    username: 'coord_1',
    password: 'password',
    fullName: 'Marcus Vance, RN',
    role: 'CARE_COORDINATOR',
    department: 'Care Coordination',
    title: 'Post-Discharge Coordinator',
    badgeColor: '#1565C0'
  },
  {
    id: 6,
    username: 'admin_1',
    password: 'password',
    fullName: 'Elena Rostova',
    role: 'ADMIN',
    department: 'Hospital Administration',
    title: 'Department Operations Director',
    badgeColor: '#6A1B9A'
  }
];

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hms_auth_user');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse stored auth user', e);
    }
    // Default to Clinician on initial launch for seamless access, or null if logged out
    return null;
  });

  const login = async (username, password) => {
    try {
      const response = await authApi.login({ username, password });
      const demoMeta = DEMO_USERS.find(u => u.username === response.username) || {};
      const authenticatedUser = {
        ...demoMeta,
        ...response,
        badgeColor: demoMeta.badgeColor || (response.role === 'CLINICIAN' ? '#00796B' : response.role === 'CARE_COORDINATOR' ? '#1565C0' : '#6A1B9A')
      };
      setCurrentUser(authenticatedUser);
      localStorage.setItem('hms_auth_user', JSON.stringify(authenticatedUser));
      return { success: true, user: authenticatedUser };
    } catch (error) {
      console.error('Login failed', error);
      const msg = error.response?.data?.message || error.message || 'Invalid username or password';
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('hms_auth_user');
  };

  const switchUser = (userId) => {
    const demo = DEMO_USERS.find(u => u.id === userId);
    if (demo) {
      const switched = {
        ...demo,
        token: 'demo-session-' + demo.username
      };
      setCurrentUser(switched);
      localStorage.setItem('hms_auth_user', JSON.stringify(switched));
    }
  };

  const isAuthenticated = Boolean(currentUser);
  const isClinician = currentUser?.role === 'CLINICIAN' || currentUser?.role === 'ADMIN';
  const isCoordinator = currentUser?.role === 'CARE_COORDINATOR' || currentUser?.role === 'ADMIN';
  const isAdmin = currentUser?.role === 'ADMIN';

  const hasPermission = (allowedRoles) => {
    if (!currentUser) return false;
    if (!allowedRoles || allowedRoles.length === 0) return true;
    return allowedRoles.includes(currentUser.role);
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      isAuthenticated,
      login,
      logout,
      switchUser,
      isClinician,
      isCoordinator,
      isAdmin,
      hasPermission,
      DEMO_USERS
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
