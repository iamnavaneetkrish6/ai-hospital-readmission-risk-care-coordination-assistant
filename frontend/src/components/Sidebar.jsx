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
        { label: 'Coordinator Worklist', icon: <AssignmentIcon />, path: '/worklist', roles: ['CARE_COORDINATOR', 'ADMIN'], badge: 'Active', badgeColor: '#0077B6' },
      ],
    },
    {
      title: 'PATIENT DATA',
      items: [
        { label: 'Patient Registry', icon: <PeopleIcon />, path: '/patients', roles: ['CLINICIAN', 'CARE_COORDINATOR', 'ADMIN'] },
        { label: 'Data Ingestion (CSV)', icon: <UploadFileIcon />, path: '/import', roles: ['ADMIN'], badge: 'Admin', badgeColor: '#023E8A' },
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
          borderRight: '1px solid #D5EFF5',
          top: 64,
          height: 'calc(100% - 64px)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '2px 0 8px 0 rgba(3, 4, 94, 0.03)',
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
                  color: '#42617A',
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
                            bgcolor: '#CAF0F8',
                            color: '#0077B6',
                            fontWeight: 800,
                            borderRight: '3px solid #0077B6',
                            '& .MuiListItemIcon-root': { color: '#0077B6' },
                            '&:hover': { bgcolor: '#ADE8F4' },
                          },
                          '&:hover': {
                            bgcolor: '#F3FAFD',
                          },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 34,
                            color: selected ? '#0077B6' : '#42617A',
                          }}
                        >
                          {item.icon}
                        </ListItemIcon>
                        <ListItemText
                          primary={item.label}
                          primaryTypographyProps={{
                            fontSize: '0.85rem',
                            fontWeight: selected ? 800 : 600,
                            color: selected ? '#0077B6' : '#03045E',
                          }}
                        />
                        {item.badge && (
                          <Chip
                            label={item.badge}
                            size="small"
                            sx={{
                              height: 19,
                              fontSize: '0.65rem',
                              fontWeight: 800,
                              bgcolor: `${item.badgeColor}15`,
                              color: item.badgeColor,
                              border: `1px solid ${item.badgeColor}35`,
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

    </Drawer>
  );
}
