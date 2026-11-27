import React from 'react';
import {
  AppBar, Toolbar, Typography, Box, Select, MenuItem,
  FormControl, Chip, Tooltip, IconButton, Button, Avatar
} from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import DomainIcon from '@mui/icons-material/Domain';
import { useNavigate } from 'react-router-dom';
import { useAuth, DEMO_USERS } from '../context/AuthContext';

export default function Header() {
  const { currentUser, switchUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('');
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backdropFilter: 'blur(8px)',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', minHeight: 64, px: { xs: 2, md: 3 } }}>
        {/* Left: Healthray Brand Styling */}
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          <Box
            sx={{
              background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
              color: 'white',
              p: 1,
              borderRadius: 2.2,
              display: 'flex',
              alignItems: 'center',
              boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)',
            }}
          >
            <LocalHospitalIcon fontSize="medium" />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <Typography variant="h6" sx={{ color: '#0F172A', fontWeight: 800, lineHeight: 1.1, fontSize: '1.05rem' }}>
                Health<span style={{ color: '#0284C7' }}>Ray</span>
              </Typography>
              <Chip
                label="HIMS ASSISTANT"
                size="small"
                sx={{
                  height: 18,
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  bgcolor: 'rgba(2, 132, 199, 0.1)',
                  color: '#0284C7',
                  border: '1px solid rgba(2, 132, 199, 0.2)',
                }}
              />
            </Box>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, fontSize: '0.72rem' }}>
              Hospital Readmission Risk & Care Coordination
            </Typography>
          </Box>
        </Box>

        {/* Center: Live Hospital Facility & System Indicator */}
        <Box
          sx={{
            display: { xs: 'none', lg: 'flex' },
            alignItems: 'center',
            gap: 1.2,
            bgcolor: '#F8FAFC',
            py: 0.7,
            px: 2,
            borderRadius: 3,
            border: '1px solid #E2E8F0',
          }}
        >
          <DomainIcon sx={{ fontSize: 18, color: '#0284C7' }} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155', fontSize: '0.78rem' }}>
            Apollo Health City • Inpatient Transition Unit
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 1 }}>
            <FiberManualRecordIcon sx={{ fontSize: 9, color: '#10B981' }} />
            <Typography variant="caption" sx={{ color: '#15803D', fontWeight: 700, fontSize: '0.7rem' }}>
              ML Calibrated
            </Typography>
          </Box>
        </Box>

        {/* Right side: Authenticated user details & Logout */}
        {isAuthenticated && currentUser ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.8 }}>
            <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A', fontSize: '0.85rem' }}>
                {currentUser.fullName}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontSize: '0.72rem' }}>
                {currentUser.title || currentUser.role.replace('_', ' ')} • {currentUser.department}
              </Typography>
            </Box>

            <Avatar
              sx={{
                bgcolor: currentUser.badgeColor || '#0284C7',
                width: 36,
                height: 36,
                fontSize: '0.85rem',
                fontWeight: 700,
                border: '2px solid #FFFFFF',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
              }}
            >
              {getInitials(currentUser.fullName)}
            </Avatar>

            <Tooltip title="Switch active persona for testing RBAC">
              <FormControl size="small" sx={{ minWidth: 175 }}>
                <Select
                  value={currentUser.id || 1}
                  onChange={(e) => switchUser(Number(e.target.value))}
                  sx={{
                    bgcolor: '#F8FAFC',
                    borderRadius: 2.2,
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    height: 36,
                    '& .MuiSelect-select': { display: 'flex', alignItems: 'center', gap: 1 }
                  }}
                >
                  {DEMO_USERS.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      <PersonOutlineIcon fontSize="small" sx={{ color: user.badgeColor }} />
                      {user.fullName.split(',')[0]} ({user.role.replace('_', ' ')})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Tooltip>

            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<LogoutIcon fontSize="small" />}
              onClick={handleLogout}
              sx={{
                textTransform: 'none',
                fontWeight: 700,
                borderRadius: 2,
                height: 36,
                px: 1.5,
                borderColor: '#FCA5A5',
                color: '#DC2626',
                '&:hover': {
                  bgcolor: '#FEF2F2',
                  borderColor: '#DC2626',
                },
              }}
            >
              Sign Out
            </Button>
          </Box>
        ) : (
          <Button
            variant="contained"
            color="primary"
            startIcon={<LoginIcon />}
            onClick={() => navigate('/login')}
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
          >
            Portal Login
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
