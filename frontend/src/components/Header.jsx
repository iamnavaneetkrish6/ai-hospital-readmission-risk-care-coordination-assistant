import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Box, MenuItem,
  Chip, Button, Avatar, Menu, ListItemIcon, ListItemText,
  Divider
} from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CheckIcon from '@mui/icons-material/Check';
import { useNavigate } from 'react-router-dom';
import { useAuth, DEMO_USERS } from '../context/AuthContext';

export default function Header() {
  const { currentUser, switchUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleSelectPersona = (userId) => {
    switchUser(userId);
    handleCloseMenu();
  };

  const handleLogout = () => {
    handleCloseMenu();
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
        borderBottom: '1px solid #ADE8F4',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backdropFilter: 'blur(8px)',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', minHeight: 64, px: { xs: 2, md: 3 } }}>
        {/* Left: CareOrbit Brand Styling */}
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          <Box
            sx={{
              background: 'linear-gradient(135deg, #03045E 0%, #023E8A 50%, #0077B6 100%)',
              color: 'white',
              p: 1,
              borderRadius: 2.2,
              display: 'flex',
              alignItems: 'center',
              boxShadow: '0 4px 12px rgba(2, 62, 138, 0.3)',
            }}
          >
            <LocalHospitalIcon fontSize="medium" />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ color: '#03045E', fontWeight: 800, lineHeight: 1.1, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
              Care<span style={{ color: '#0096C7' }}>Orbit</span>
            </Typography>
          </Box>
        </Box>

        {/* Right side: Modern Profile Component with Dropdown */}
        {isAuthenticated && currentUser ? (
          <Box>
            <Box
              onClick={handleOpenMenu}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.4,
                cursor: 'pointer',
                p: '6px 12px',
                borderRadius: 2.5,
                border: '1px solid',
                borderColor: menuOpen ? '#0077B6' : 'transparent',
                bgcolor: menuOpen ? '#F3FAFD' : 'transparent',
                transition: 'all 0.15s ease-in-out',
                '&:hover': {
                  bgcolor: '#F3FAFD',
                  borderColor: '#ADE8F4',
                },
              }}
            >
              <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E', fontSize: '0.85rem', lineHeight: 1.2 }}>
                  {currentUser.fullName}
                </Typography>
                <Typography variant="caption" sx={{ color: '#42617A', display: 'block', fontSize: '0.72rem' }}>
                  {currentUser.title || currentUser.role.replace('_', ' ')} • {currentUser.department}
                </Typography>
              </Box>

              <Avatar
                sx={{
                  bgcolor: currentUser.badgeColor || '#0077B6',
                  width: 36,
                  height: 36,
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  border: '2px solid #ADE8F4',
                  boxShadow: '0 2px 6px rgba(3, 4, 94, 0.1)',
                }}
              >
                {getInitials(currentUser.fullName)}
              </Avatar>

              <KeyboardArrowDownIcon
                sx={{
                  color: '#42617A',
                  fontSize: 20,
                  transition: 'transform 0.2s',
                  transform: menuOpen ? 'rotate(180deg)' : 'none',
                }}
              />
            </Box>

            {/* Profile Dropdown Menu */}
            <Menu
              anchorEl={anchorEl}
              open={menuOpen}
              onClose={handleCloseMenu}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{
                elevation: 4,
                sx: {
                  mt: 1,
                  minWidth: 260,
                  borderRadius: 3,
                  border: '1px solid #ADE8F4',
                  boxShadow: '0 12px 30px -4px rgba(3, 4, 94, 0.12)',
                  p: 1,
                },
              }}
            >
              {/* Header inside Menu */}
              <Box sx={{ px: 1.5, py: 1.2 }}>
                <Typography variant="body2" sx={{ fontWeight: 800, color: '#03045E' }}>
                  {currentUser.fullName}
                </Typography>
                <Typography variant="caption" sx={{ color: '#42617A', display: 'block', mb: 1 }}>
                  {currentUser.title || currentUser.role.replace('_', ' ')}
                </Typography>
                <Chip
                  label={currentUser.role.replace('_', ' ')}
                  size="small"
                  sx={{
                    fontWeight: 800,
                    fontSize: '0.65rem',
                    bgcolor: '#CAF0F8',
                    color: '#023E8A',
                    border: '1px solid #ADE8F4',
                  }}
                />
              </Box>

              <Divider sx={{ my: 1, borderColor: '#ADE8F4' }} />

              {/* RBAC Persona Quick Switch */}
              <Typography variant="caption" sx={{ px: 1.5, py: 0.5, color: '#42617A', fontWeight: 800, display: 'block', letterSpacing: '0.04em' }}>
                SWITCH ROLE PERSONA
              </Typography>

              {DEMO_USERS.map((user) => {
                const isSelected = user.id === currentUser.id;
                return (
                  <MenuItem
                    key={user.id}
                    onClick={() => handleSelectPersona(user.id)}
                    sx={{
                      borderRadius: 1.8,
                      py: 0.8,
                      px: 1.5,
                      my: 0.3,
                      bgcolor: isSelected ? '#CAF0F8' : 'transparent',
                      '&:hover': { bgcolor: isSelected ? '#CAF0F8' : '#F3FAFD' },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 28 }}>
                      <PersonOutlineIcon sx={{ fontSize: 18, color: user.badgeColor }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" sx={{ fontWeight: isSelected ? 800 : 600, color: '#03045E', fontSize: '0.82rem' }}>
                          {user.fullName.split(',')[0]}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" sx={{ color: '#42617A', fontSize: '0.7rem' }}>
                          {user.role.replace('_', ' ')}
                        </Typography>
                      }
                    />
                    {isSelected && <CheckIcon sx={{ fontSize: 16, color: '#0077B6', ml: 1 }} />}
                  </MenuItem>
                );
              })}

              <Divider sx={{ my: 1, borderColor: '#ADE8F4' }} />

              {/* Sign Out Action */}
              <MenuItem
                onClick={handleLogout}
                sx={{
                  borderRadius: 1.8,
                  py: 1,
                  px: 1.5,
                  color: '#DC2626',
                  '&:hover': { bgcolor: '#FEE2E2' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 28, color: '#DC2626' }}>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#DC2626', fontSize: '0.85rem' }}>
                      Sign Out
                    </Typography>
                  }
                />
              </MenuItem>
            </Menu>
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
