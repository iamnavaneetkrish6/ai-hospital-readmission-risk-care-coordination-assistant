import React from 'react';
import {
  Drawer, List, ListItem, ListItemButton, ListItemIcon,
  ListItemText, Box, Divider, Typography, Chip
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssignmentIcon from '@mui/icons-material/Assignment';
import RateReviewIcon from '@mui/icons-material/RateReview';
import PeopleIcon from '@mui/icons-material/People';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import ShieldIcon from '@mui/icons-material/Shield';
import CircleIcon from '@mui/icons-material/Circle';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 260;

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, isClinician, isCoordinator, isAdmin } = useAuth();

  const sections = [
    {
      title: 'CLINICAL OPERATIONS',
      items: [
        { label: 'Department Dashboard', icon: <DashboardIcon />, path: '/', roles: ['CLINICIAN', 'CARE_COORDINATOR', 'ADMIN'] },
        { label: 'Review Queue', icon: <RateReviewIcon />, path: '/reviews', roles: ['CLINICIAN', 'ADMIN'], badge: 'Triage', badgeColor: '#EF4444' },
        { label: 'Coordinator Worklist', icon: <AssignmentIcon />, path: '/worklist', roles: ['CARE_COORDINATOR', 'ADMIN'], badge: 'Active', badgeColor: '#0284C7' },
      ],
    },
    {
      title: 'PATIENT DATA',
      items: [
        { label: 'Patient Registry', icon: <PeopleIcon />, path: '/patients', roles: ['CLINICIAN', 'CARE_COORDINATOR', 'ADMIN'] },
        { label: 'Data Ingestion (CSV)', icon: <UploadFileIcon />, path: '/import', roles: ['ADMIN'], badge: 'Admin', badgeColor: '#8B5CF6' },
      ],
    },
    {
      title: 'COMPLIANCE & GOVERNANCE',
      items: [
        { label: 'Safety & Disclaimers', icon: <ShieldIcon />, path: '/safety', roles: ['CLINICIAN', 'CARE_COORDINATOR', 'ADMIN'] },
      ],
    },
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
          top: 64,
          height: 'calc(100% - 64px)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '2px 0 8px 0 rgba(15, 23, 42, 0.02)',
        },
      }}
    >
      <Box sx={{ flexGrow: 1, py: 2, px: 1.5, overflowY: 'auto' }}>
        {sections.map((sec, sIdx) => {
          const visibleItems = sec.items.filter(
            item => !currentUser || !item.roles || item.roles.includes(currentUser.role)
          );
          if (visibleItems.length === 0) return null;

          return (
            <Box key={sIdx} sx={{ mb: 2.5 }}>
              <Typography
                variant="caption"
                sx={{
                  color: '#94A3B8',
                  fontWeight: 800,
                  fontSize: '0.68rem',
                  letterSpacing: '0.08em',
                  px: 1.5,
                  mb: 0.8,
                  display: 'block',
                }}
              >
                {sec.title}
              </Typography>
              <List disablePadding>
                {visibleItems.map((item) => {
                  const selected = location.pathname === item.path;
                  return (
                    <ListItem key={item.path} disablePadding sx={{ mb: 0.4 }}>
                      <ListItemButton
                        selected={selected}
                        onClick={() => navigate(item.path)}
                        sx={{
                          borderRadius: 2,
                          py: 1,
                          px: 1.5,
                          transition: 'all 0.15s ease-in-out',
                          '&.Mui-selected': {
                            bgcolor: 'rgba(2, 132, 199, 0.09)',
                            color: '#0284C7',
                            fontWeight: 700,
                            '& .MuiListItemIcon-root': { color: '#0284C7' },
                            '&:hover': { bgcolor: 'rgba(2, 132, 199, 0.13)' },
                          },
                          '&:hover': {
                            bgcolor: '#F1F5F9',
                          },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 34,
                            color: selected ? '#0284C7' : '#64748B',
                          }}
                        >
                          {item.icon}
                        </ListItemIcon>
                        <ListItemText
                          primary={item.label}
                          primaryTypographyProps={{
                            fontSize: '0.85rem',
                            fontWeight: selected ? 700 : 500,
                            color: selected ? '#0284C7' : '#1E293B',
                          }}
                        />
                        {item.badge && (
                          <Chip
                            label={item.badge}
                            size="small"
                            sx={{
                              height: 19,
                              fontSize: '0.65rem',
                              fontWeight: 700,
                              bgcolor: `${item.badgeColor}15`,
                              color: item.badgeColor,
                              border: `1px solid ${item.badgeColor}30`,
                            }}
                          />
                        )}
                      </ListItemButton>
                    </ListItem>
                  );
                })}
              </List>
            </Box>
          );
        })}
      </Box>

      {/* Bottom Health Status Pill */}
      <Box sx={{ p: 2, mt: 'auto', borderTop: '1px solid #F1F5F9' }}>
        <Box
          sx={{
            bgcolor: '#F8FAFC',
            p: 1.8,
            borderRadius: 2.5,
            border: '1px solid #E2E8F0',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <CircleIcon sx={{ fontSize: 9, color: '#10B981' }} />
            <Typography variant="caption" sx={{ fontWeight: 800, color: '#0F172A' }}>
              ML Decision Engine
            </Typography>
            <Chip
              label="ONLINE"
              size="small"
              sx={{
                ml: 'auto',
                height: 16,
                fontSize: '0.6rem',
                fontWeight: 800,
                bgcolor: '#DCFCE7',
                color: '#15803D',
              }}
            />
          </Box>
          <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontSize: '0.72rem' }}>
            FastAPI v1.0 • Calibrated Sigmoid
          </Typography>
          <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', fontSize: '0.68rem', mt: 0.3 }}>
            MySQL 8 • Schema Validated
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
}
