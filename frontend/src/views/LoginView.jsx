import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Alert, Divider, Chip, CircularProgress, InputAdornment,
  IconButton, Avatar, Grid
} from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import LanguageIcon from '@mui/icons-material/Language';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth, DEMO_USERS } from '../context/AuthContext';

export default function LoginView() {
  const [username, setUsername] = useState('clinician_1');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both username and password.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);

    const result = await login(username, password);
    setLoading(false);

    if (result.success) {
      navigate(redirectPath, { replace: true });
    } else {
      setErrorMsg(result.error);
    }
  };

  const handleQuickLogin = async (demoUser) => {
    setUsername(demoUser.username);
    setPassword(demoUser.password);
    setLoading(true);
    setErrorMsg(null);

    const result = await login(demoUser.username, demoUser.password);
    setLoading(false);

    if (result.success) {
      navigate('/', { replace: true });
    } else {
      setErrorMsg(result.error);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#F3FAFD',
        p: { xs: 2, md: 4 },
      }}
    >
      <Card
        sx={{
          maxWidth: 960,
          width: '100%',
          boxShadow: '0 25px 50px -12px rgba(3, 4, 94, 0.12)',
          borderRadius: 4,
          overflow: 'hidden',
          border: '1px solid #ADE8F4',
        }}
      >
        <Grid container>
          {/* Left Hero Panel (Healthray Style with Coolors Palette) */}
          <Grid
            item
            xs={12}
            md={5.5}
            sx={{
              background: 'linear-gradient(145deg, #03045E 0%, #023E8A 55%, #0077B6 100%)',
              color: 'white',
              p: { xs: 3, md: 4.5 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Background decorative glow */}
            <Box
              sx={{
                position: 'absolute',
                top: -60,
                right: -60,
                width: 200,
                height: 200,
                borderRadius: '50%',
                background: 'rgba(0, 180, 216, 0.25)',
                filter: 'blur(40px)',
              }}
            />

            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Box
                  sx={{
                    bgcolor: 'white',
                    color: '#0077B6',
                    p: 1.2,
                    borderRadius: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    boxShadow: '0 4px 12px rgba(3, 4, 94, 0.2)',
                  }}
                >
                  <LocalHospitalIcon fontSize="medium" />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: 'white', letterSpacing: '-0.02em' }}>
                    Health<span style={{ color: '#00B4D8' }}>Ray</span> AI
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#CAF0F8', fontWeight: 600 }}>
                    Hospital Management & Care Assistant
                  </Typography>
                </Box>
              </Box>

              <Typography variant="h6" sx={{ fontWeight: 800, color: '#FFFFFF', mb: 1.5, lineHeight: 1.3 }}>
                Intelligent Hospital Readmission Risk & Care Transition Suite
              </Typography>
              <Typography variant="body2" sx={{ color: '#CAF0F8', mb: 3.5, lineHeight: 1.6 }}>
                Empowering attending clinicians and care transition teams with calibrated decision intelligence and automated patient follow-ups.
              </Typography>

              {/* Feature Highlights */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.8 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <CheckCircleOutlineIcon sx={{ color: '#48CAE4', fontSize: 20 }} />
                  <Typography variant="caption" sx={{ color: '#F3FAFD', fontWeight: 600, fontSize: '0.8rem' }}>
                    Calibrated ML Model (v1.0 Sigmoid Risk Scoring)
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <VerifiedUserIcon sx={{ color: '#48CAE4', fontSize: 20 }} />
                  <Typography variant="caption" sx={{ color: '#F3FAFD', fontWeight: 600, fontSize: '0.8rem' }}>
                    Human-in-the-Loop Clinician Authorization Gateway
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <LanguageIcon sx={{ color: '#48CAE4', fontSize: 20 }} />
                  <Typography variant="caption" sx={{ color: '#F3FAFD', fontWeight: 600, fontSize: '0.8rem' }}>
                    Bilingual Discharge Summaries (English & తెలుగు)
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <TrendingUpIcon sx={{ color: '#48CAE4', fontSize: 20 }} />
                  <Typography variant="caption" sx={{ color: '#F3FAFD', fontWeight: 600, fontSize: '0.8rem' }}>
                    Hospital Bed-Capacity & $14,200 Penalty Avoidance
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid rgba(202, 240, 248, 0.25)' }}>
              <Typography variant="caption" sx={{ color: '#ADE8F4', display: 'block', fontWeight: 600 }}>
                Enterprise Clinical Grade • Multi-Departmental RBAC
              </Typography>
            </Box>
          </Grid>

          {/* Right Form Panel */}
          <Grid item xs={12} md={6.5}>
            <CardContent sx={{ p: { xs: 3, md: 4.5 } }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#03045E', mb: 0.5 }}>
                Sign In to Clinical Portal
              </Typography>
              <Typography variant="body2" sx={{ color: '#42617A', mb: 3 }}>
                Enter your hospital credentials or select a verified role persona
              </Typography>

              {errorMsg && (
                <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }} onClose={() => setErrorMsg(null)}>
                  {errorMsg}
                </Alert>
              )}

              <form onSubmit={handleSubmit}>
                <TextField
                  label="Username"
                  fullWidth
                  size="small"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  margin="normal"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlineIcon sx={{ color: '#0077B6' }} fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  required
                />

                <TextField
                  label="Password"
                  fullWidth
                  size="small"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  margin="normal"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon sx={{ color: '#0077B6' }} fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  required
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading}
                  sx={{
                    mt: 2.5,
                    mb: 2,
                    py: 1.3,
                    fontWeight: 700,
                    textTransform: 'none',
                    fontSize: '0.95rem',
                    borderRadius: 2.5,
                    background: 'linear-gradient(135deg, #023E8A 0%, #0077B6 100%)',
                    boxShadow: '0 4px 15px rgba(0, 119, 182, 0.3)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #03045E 0%, #023E8A 100%)',
                    },
                  }}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In to Workspace'}
                </Button>
              </form>

              <Divider sx={{ my: 2.5 }}>
                <Typography variant="caption" sx={{ color: '#42617A', fontWeight: 700, letterSpacing: '0.04em' }}>
                  INSTANT ROLE DEMO ACCESS
                </Typography>
              </Divider>

              {/* Quick Persona Cards */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                {DEMO_USERS.map((demo) => {
                  const roleIcon = demo.role === 'CLINICIAN' ? <MedicalServicesIcon fontSize="small" /> :
                                   demo.role === 'CARE_COORDINATOR' ? <AssignmentIndIcon fontSize="small" /> :
                                   <AdminPanelSettingsIcon fontSize="small" />;
                  return (
                    <Button
                      key={demo.id}
                      variant="outlined"
                      size="small"
                      onClick={() => handleQuickLogin(demo)}
                      disabled={loading}
                      startIcon={roleIcon}
                      sx={{
                        justifyContent: 'flex-start',
                        py: 1,
                        px: 1.5,
                        borderRadius: 2.5,
                        borderColor: '#ADE8F4',
                        bgcolor: '#FFFFFF',
                        textAlign: 'left',
                        color: '#03045E',
                        transition: 'all 0.15s ease-in-out',
                        '&:hover': {
                          borderColor: '#0077B6',
                          bgcolor: '#CAF0F8',
                          transform: 'translateX(3px)',
                        },
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 800, color: '#03045E', lineHeight: 1.2 }}>
                            {demo.fullName}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#42617A' }}>
                            {demo.title} • {demo.department}
                          </Typography>
                        </Box>
                        <Chip
                          label={demo.role.replace('_', ' ')}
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
                    </Button>
                  );
                })}
              </Box>
            </CardContent>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
}
