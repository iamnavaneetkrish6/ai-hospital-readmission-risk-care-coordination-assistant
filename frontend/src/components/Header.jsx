import React from 'react';
import {
  AppBar, Toolbar, Typography, Box, Select, MenuItem,
  FormControl, Chip, Tooltip, IconButton
} from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import SecurityIcon from '@mui/icons-material/Security';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { useAuth, DEMO_USERS } from '../context/AuthContext';

export default function Header() {
  const { currentUser, switchUser } = useAuth();

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: '#FFFFFF', borderBottom: '1px solid #E2E8F0', zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar sx={{ justifyContent: 'space-between', minHeight: 64 }}>
        {/* Brand & Prototype Flag */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{
            bgcolor: 'primary.main',
            color: 'white',
            p: 0.8,
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center'
          }}>
            <LocalHospitalIcon fontSize="medium" />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ color: '#0F172A', fontWeight: 700, lineHeight: 1.2 }}>
              Hospital Readmission Assistant
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 500 }}>
              AI Clinical Decision Support & Care Coordination
            </Typography>
          </Box>
          <Chip
            label="12-Hour Hackathon Prototype"
            size="small"
            color="primary"
            variant="outlined"
            sx={{ ml: 2, fontWeight: 600, fontSize: '0.72rem' }}
          />
        </Box>

        {/* Right side: Role persona switcher */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>
              {currentUser.fullName}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              {currentUser.title} ({currentUser.department})
            </Typography>
          </Box>

          <FormControl size="small" sx={{ minWidth: 220 }}>
            <Select
              value={currentUser.id}
              onChange={(e) => switchUser(Number(e.target.value))}
              sx={{
                bgcolor: '#F8FAFC',
                borderRadius: 2,
                fontSize: '0.85rem',
                fontWeight: 600,
                '& .MuiSelect-select': { display: 'flex', alignItems: 'center', gap: 1 }
              }}
            >
              {DEMO_USERS.map((user) => (
                <MenuItem key={user.id} value={user.id}>
                  <PersonOutlineIcon fontSize="small" sx={{ color: user.badgeColor }} />
                  {user.fullName} ({user.role})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
