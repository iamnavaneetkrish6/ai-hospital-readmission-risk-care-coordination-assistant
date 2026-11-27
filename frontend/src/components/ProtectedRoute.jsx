import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AccessDeniedView from '../views/AccessDeniedView';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, isAuthenticated, hasPermission } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !hasPermission(allowedRoles)) {
    return <AccessDeniedView requiredRoles={allowedRoles} />;
  }

  return children;
}
