import React from 'react';
import {
  Drawer, List, ListItem, ListItemButton, ListItemIcon,
  ListItemText, Box, Divider, Typography
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssignmentIcon from '@mui/icons-material/Assignment';
import RateReviewIcon from '@mui/icons-material/RateReview';
import PeopleIcon from '@mui/icons-material/People';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import ShieldIcon from '@mui/icons-material/Shield';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 250;

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isClinician, isCoordinator } = useAuth();

  const menuItems = [
    { label: 'Department Dashboard', icon: <DashboardIcon />, path: '/' },
    { label: 'Care Coordinator Worklist', icon: <AssignmentIcon />, path: '/worklist' },
    { label: 'Clinician Review Queue', icon: <RateReviewIcon />, path: '/reviews', highlight: isClinician },
    { label: 'Patient Registry', icon: <PeopleIcon />, path: '/patients' },
    { label: 'CSV Data Ingestion', icon: <UploadFileIcon />, path: '/import' },
    { label: 'Safety & Disclaimers', icon: <ShieldIcon />, path: '/safety' },
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          bgcolor: '#FFFFFF',
          borderRight: '1px solid #E2E8F0',
          top: 64, // Height of Header
          height: 'calc(100% - 64px)',
        },
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="overline" sx={{ color: '#94A3B8', fontWeight: 700, letterSpacing: '0.08em' }}>
          CLINICAL WORKFLOWS
        </Typography>
      </Box>

      <List sx={{ px: 1.5 }}>
        {menuItems.map((item) => {
          const selected = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={selected}
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  py: 1,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(0, 121, 107, 0.08)',
                    color: 'primary.main',
                    fontWeight: 700,
                    '& .MuiListItemIcon-root': { color: 'primary.main' },
                    '&:hover': { bgcolor: 'rgba(0, 121, 107, 0.12)' },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 38, color: selected ? 'primary.main' : '#64748B' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.88rem',
                    fontWeight: selected ? 700 : 500,
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ mt: 'auto', p: 2 }}>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ bgcolor: '#F8FAFC', p: 1.5, borderRadius: 2, border: '1px solid #E2E8F0' }}>
          <Typography variant="caption" sx={{ color: '#0F172A', fontWeight: 700, display: 'block' }}>
            Model Engine:
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748B' }}>
            LogisticRegression (Calibrated)
          </Typography>
          <Typography variant="caption" sx={{ color: '#00796B', display: 'block', mt: 0.5, fontWeight: 600 }}>
            • Inference API Connected
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
}
