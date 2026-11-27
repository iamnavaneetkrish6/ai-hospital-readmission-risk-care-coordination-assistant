import React from 'react';
import { Box, Card, Typography, Button, Alert, Divider } from '@mui/material';
import LockPersonIcon from '@mui/icons-material/LockPerson';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AccessDeniedView({ requiredRoles = [] }) {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  return (
    <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <Card sx={{ maxWidth: 560, p: 4, textAlign: 'center', border: '1px solid #FECACA', bgcolor: '#FFF5F5' }}>
        <Box sx={{ display: 'inline-flex', p: 2, bgcolor: '#FEE2E2', borderRadius: '50%', color: '#DC2626', mb: 2 }}>
          <LockPersonIcon sx={{ fontSize: 44 }} />
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 800, color: '#991B1B', mb: 1 }}>
          Access Restricted by Role Governance
        </Typography>

        <Typography variant="body1" sx={{ color: '#4B5563', mb: 2.5 }}>
          You are currently signed in as <strong>{currentUser?.fullName || 'User'}</strong> (Role: <span style={{ color: '#DC2626', fontWeight: 700 }}>{currentUser?.role}</span>).
        </Typography>

        <Alert severity="warning" sx={{ mb: 3, textAlign: 'left', borderRadius: 2 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
            CLINICAL GOVERNANCE & PRD RBAC POLICY (SECTION 3 & 5.1):
          </Typography>
          <Typography variant="caption">
            This module requires authorization under: <strong>{requiredRoles.join(' or ')}</strong>.
            Under medical safety guidelines, clinical approvals and data ingestion workflows are strictly partitioned from general care transition coordination.
          </Typography>
        </Alert>

        <Button
          variant="contained"
          color="primary"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          sx={{ fontWeight: 700, textTransform: 'none' }}
        >
          Return to Department Dashboard
        </Button>
      </Card>
    </Box>
  );
}
