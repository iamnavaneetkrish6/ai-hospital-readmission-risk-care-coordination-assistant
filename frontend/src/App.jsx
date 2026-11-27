import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import theme from './theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginView from './views/LoginView';
import DashboardView from './views/DashboardView';
import ReviewQueueView from './views/ReviewQueueView';
import WorklistView from './views/WorklistView';
import PatientListView from './views/PatientListView';
import PatientDetailView from './views/PatientDetailView';
import CsvImportView from './views/CsvImportView';
import SafetyDisclaimerView from './views/SafetyDisclaimerView';

function AppLayout({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <Box sx={{ display: 'flex', flexGrow: 1 }}>
        <Sidebar />
        <Box component="main" sx={{ flexGrow: 1, bgcolor: '#F8FAFC', minHeight: 'calc(100vh - 64px)' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Login Route */}
            <Route path="/login" element={<LoginView />} />

            {/* Authenticated & Role-Guarded Clinical Shell */}
            <Route
              path="/"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['CLINICIAN', 'CARE_COORDINATOR', 'ADMIN']}>
                    <DashboardView />
                  </ProtectedRoute>
                </AppLayout>
              }
            />

            <Route
              path="/reviews"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['CLINICIAN', 'ADMIN']}>
                    <ReviewQueueView />
                  </ProtectedRoute>
                </AppLayout>
              }
            />

            <Route
              path="/worklist"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['CARE_COORDINATOR', 'ADMIN']}>
                    <WorklistView />
                  </ProtectedRoute>
                </AppLayout>
              }
            />

            <Route
              path="/patients"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['CLINICIAN', 'CARE_COORDINATOR', 'ADMIN']}>
                    <PatientListView />
                  </ProtectedRoute>
                </AppLayout>
              }
            />

            <Route
              path="/patients/:id"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['CLINICIAN', 'CARE_COORDINATOR', 'ADMIN']}>
                    <PatientDetailView />
                  </ProtectedRoute>
                </AppLayout>
              }
            />

            <Route
              path="/import"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <CsvImportView />
                  </ProtectedRoute>
                </AppLayout>
              }
            />

            <Route
              path="/safety"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['CLINICIAN', 'CARE_COORDINATOR', 'ADMIN']}>
                    <SafetyDisclaimerView />
                  </ProtectedRoute>
                </AppLayout>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
