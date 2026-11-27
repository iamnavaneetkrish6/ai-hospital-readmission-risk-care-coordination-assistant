import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import theme from './theme';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DashboardView from './views/DashboardView';
import ReviewQueueView from './views/ReviewQueueView';
import WorklistView from './views/WorklistView';
import PatientListView from './views/PatientListView';
import PatientDetailView from './views/PatientDetailView';
import CsvImportView from './views/CsvImportView';
import SafetyDisclaimerView from './views/SafetyDisclaimerView';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <Box sx={{ display: 'flex', flexGrow: 1 }}>
              <Sidebar />
              <Box component="main" sx={{ flexGrow: 1, bgcolor: '#F8FAFC', minHeight: 'calc(100vh - 64px)' }}>
                <Routes>
                  <Route path="/" element={<DashboardView />} />
                  <Route path="/reviews" element={<ReviewQueueView />} />
                  <Route path="/worklist" element={<WorklistView />} />
                  <Route path="/patients" element={<PatientListView />} />
                  <Route path="/patients/:id" element={<PatientDetailView />} />
                  <Route path="/import" element={<CsvImportView />} />
                  <Route path="/safety" element={<SafetyDisclaimerView />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Box>
            </Box>
          </Box>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
