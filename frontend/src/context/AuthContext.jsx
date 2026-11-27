import React, { createContext, useContext, useState } from 'react';

export const DEMO_USERS = [
  {
    id: 1,
    username: 'clinician_1',
    fullName: 'Dr. Sarah Chen, MD',
    role: 'CLINICIAN',
    department: 'Cardiology',
    title: 'Attending Physician',
    badgeColor: '#00796B'
  },
  {
    id: 2,
    username: 'coord_1',
    fullName: 'Marcus Vance, RN',
    role: 'CARE_COORDINATOR',
    department: 'Care Coordination',
    title: 'Post-Discharge Coordinator',
    badgeColor: '#1565C0'
  },
  {
    id: 3,
    username: 'admin_1',
    fullName: 'Elena Rostova',
    role: 'ADMIN',
    department: 'Hospital Administration',
    title: 'Department Operations Director',
    badgeColor: '#6A1B9A'
  }
];

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(DEMO_USERS[0]); // Default to Clinician

  const switchUser = (userId) => {
    const user = DEMO_USERS.find(u => u.id === userId) || DEMO_USERS[0];
    setCurrentUser(user);
  };

  const isClinician = currentUser.role === 'CLINICIAN' || currentUser.role === 'ADMIN';
  const isCoordinator = currentUser.role === 'CARE_COORDINATOR' || currentUser.role === 'ADMIN';
  const isAdmin = currentUser.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ currentUser, switchUser, isClinician, isCoordinator, isAdmin, DEMO_USERS }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
