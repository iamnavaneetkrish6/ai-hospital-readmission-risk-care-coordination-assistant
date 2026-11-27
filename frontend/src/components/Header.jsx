import React, { useState, useEffect, useRef } from 'react';
import {
  AppBar, Toolbar, Typography, Box, MenuItem,
  Chip, Button, Avatar, Menu, ListItemIcon, ListItemText,
  Divider, TextField, InputAdornment, Paper, CircularProgress,
  ClickAwayListener
} from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CheckIcon from '@mui/icons-material/Check';
import SearchIcon from '@mui/icons-material/Search';
import PhoneIcon from '@mui/icons-material/Phone';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import { useNavigate } from 'react-router-dom';
import { useAuth, DEMO_USERS } from '../context/AuthContext';
import { patientsApi } from '../services/api';
import RiskBadge from './RiskBadge';

export default function Header() {
  const { currentUser, switchUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  // Global search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef(null);

  // Debounced search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      setSearchOpen(false);
      return;
    }

    setSearchLoading(true);
    const handler = setTimeout(async () => {
      try {
        const res = await patientsApi.search(searchQuery.trim(), 8);
        setSearchResults(res);
        setSearchOpen(true);
      } catch (err) {
        console.error('Global search error:', err);
      } finally {
        setSearchLoading(false);
      }
    }, 200);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Keyboard shortcut Ctrl+K or / to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey && e.key === 'k') || (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA')) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectPatient = (encounterId) => {
    setSearchOpen(false);
    setSearchQuery('');
    navigate(`/patients/${encounterId}`);
  };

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
      <Toolbar sx={{ justifyContent: 'space-between', minHeight: 64, px: { xs: 2, md: 3 }, gap: 2 }}>
        {/* Left: CareOrbit Brand Styling */}
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer', flexShrink: 0 }}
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

        {/* Right side: Compact Borderless Search Bar + Profile Dropdown grouped together */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 }, ml: 'auto' }}>
          {/* Compact Borderless Global Patient Search Bar directly to the left of the profile */}
          {isAuthenticated && (
            <ClickAwayListener onClickAway={() => setSearchOpen(false)}>
              <Box sx={{ position: 'relative', width: { xs: 180, sm: 220, md: 260 } }}>
                <TextField
                  fullWidth
                  size="small"
                  inputRef={searchInputRef}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.trim() && setSearchOpen(true)}
                  placeholder="Search patients... (Ctrl+K)"
                  sx={{
                    bgcolor: '#F1F5F9',
                    borderRadius: 2.5,
                    border: 'none',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2.5,
                      bgcolor: '#F1F5F9',
                      fontSize: '0.82rem',
                      fontFamily: 'Inter, sans-serif',
                      transition: 'all 0.15s ease-in-out',
                      '& fieldset': {
                        border: 'none',
                      },
                      '&:hover fieldset': {
                        border: 'none',
                      },
                      '&.Mui-focused fieldset': {
                        border: 'none',
                      },
                      '&.Mui-focused': {
                        bgcolor: '#FFFFFF',
                        boxShadow: '0 0 0 2px rgba(0, 119, 182, 0.18)',
                      },
                    },
                    '& .MuiOutlinedInput-input': {
                      py: 0.7,
                      px: 0.5,
                      fontSize: '0.82rem',
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: '#0077B6', fontSize: 18 }} />
                      </InputAdornment>
                    ),
                    endAdornment: searchLoading ? (
                      <InputAdornment position="end">
                        <CircularProgress size={14} sx={{ color: '#0077B6' }} />
                      </InputAdornment>
                    ) : null,
                  }}
                />

                {/* Typeahead Search Results Dropdown (anchored to the right so it expands smoothly without overflow) */}
                {searchOpen && searchResults && (
                  <Paper
                    elevation={6}
                    sx={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      right: 0,
                      width: { xs: 320, sm: 400, md: 440 },
                      zIndex: 1400,
                      borderRadius: 3,
                      border: '1px solid #ADE8F4',
                      boxShadow: '0 15px 35px -5px rgba(3, 4, 94, 0.15)',
                      maxHeight: 420,
                      overflowY: 'auto',
                      p: 1,
                      bgcolor: '#FFFFFF',
                    }}
                  >
                    <Box sx={{ px: 1.5, py: 0.8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" sx={{ color: '#42617A', fontWeight: 700, letterSpacing: '0.04em' }}>
                        GLOBAL PATIENT SEARCH RESULTS
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#0077B6', fontWeight: 600, fontSize: '0.7rem' }}>
                        {searchResults.totalHits} match(es) • {searchResults.executionTimeMs}ms
                      </Typography>
                    </Box>

                    <Divider sx={{ mb: 1, borderColor: '#ADE8F4' }} />

                    {searchResults.hits.length === 0 ? (
                      <Box sx={{ p: 2.5, textAlign: 'center' }}>
                        <Typography variant="body2" sx={{ color: '#42617A', fontWeight: 600 }}>
                          No patient encounters found for "{searchQuery}"
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748B' }}>
                          Try searching by patient number, diagnosis, or phone
                        </Typography>
                      </Box>
                    ) : (
                      searchResults.hits.map((hit) => (
                        <Box
                          key={hit.encounterId}
                          onClick={() => handleSelectPatient(hit.encounterId)}
                          sx={{
                            p: 1.2,
                            borderRadius: 2,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 1.5,
                            transition: 'all 0.15s ease-in-out',
                            '&:hover': {
                              bgcolor: '#F3FAFD',
                              border: '1px solid #ADE8F4',
                              transform: 'translateX(2px)',
                            },
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar
                              sx={{
                                bgcolor: '#CAF0F8',
                                color: '#0077B6',
                                width: 34,
                                height: 34,
                                fontSize: '0.78rem',
                                fontWeight: 700,
                              }}
                            >
                              P{hit.patientNbr?.slice(-2)}
                            </Avatar>
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2" sx={{ fontWeight: 800, color: '#03045E', fontSize: '0.82rem' }}>
                                  Patient #{hit.patientNbr}
                                </Typography>
                                <Typography variant="caption" sx={{ color: '#42617A', fontFamily: 'monospace', fontSize: '0.7rem' }}>
                                  Enc #{hit.encounterNbr}
                                </Typography>
                              </Box>
                              <Typography variant="caption" sx={{ color: '#42617A', display: 'block', fontSize: '0.7rem' }}>
                                {hit.gender}, {hit.ageBracket} • {hit.departmentName}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#0077B6', fontWeight: 600, fontSize: '0.72rem' }}>
                                {hit.primaryDiagnosisGroup} • {hit.contactPhone || 'No phone'}
                              </Typography>
                            </Box>
                          </Box>

                          <Box sx={{ textAlign: 'right' }}>
                            <RiskBadge
                              riskBand={hit.riskBand}
                              scorePercentage={hit.riskScorePercentage}
                              size="small"
                            />
                          </Box>
                        </Box>
                      ))
                    )}
                  </Paper>
                )}
              </Box>
            </ClickAwayListener>
          )}

          {/* Profile Component with Dropdown */}
          {isAuthenticated && currentUser ? (
            <Box sx={{ flexShrink: 0 }}>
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
                          {user.role === 'CLINICIAN' ? `${user.department} • Doctor` : user.role.replace('_', ' ')}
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
      </Box>
    </Toolbar>
    </AppBar>
  );
}
