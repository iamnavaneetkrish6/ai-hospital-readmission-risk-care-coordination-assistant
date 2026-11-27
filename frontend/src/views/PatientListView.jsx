import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, TextField,
  InputAdornment, LinearProgress, Chip, Avatar
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';
import { patientsApi } from '../services/api';
import RiskBadge from '../components/RiskBadge';

export default function PatientListView() {
  const [encounters, setEncounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    patientsApi.getAll()
      .then(data => setEncounters(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = encounters.filter(e => {
    const q = searchTerm.toLowerCase();
    return (
      e.patientNbr?.toLowerCase().includes(q) ||
      e.encounterNbr?.toLowerCase().includes(q) ||
      e.primaryDiagnosisGroup?.toLowerCase().includes(q) ||
      e.departmentName?.toLowerCase().includes(q)
    );
  });

  return (
    <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1440, mx: 'auto' }}>
      {/* Healthray Style Header with Coolors Palette */}
      <Box
        sx={{
          bgcolor: '#FFFFFF',
          p: { xs: 2.5, md: 3 },
          borderRadius: 3.5,
          border: '1px solid #ADE8F4',
          boxShadow: '0 4px 20px -2px rgba(3, 4, 94, 0.04)',
          mb: 3.5,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#03045E', letterSpacing: '-0.02em' }}>
              Patient & Encounter Registry
            </Typography>
            <Chip
              label={`${encounters.length} Inpatients`}
              size="small"
              sx={{ fontWeight: 800, fontSize: '0.7rem', bgcolor: '#CAF0F8', color: '#0077B6', border: '1px solid #ADE8F4' }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#42617A' }}>
            Hospital-wide encounter records with calibrated risk scores and care transition plans
          </Typography>
        </Box>

        <TextField
          size="small"
          placeholder="Search by patient #, diagnosis, department..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            width: { xs: '100%', md: 340 },
            bgcolor: '#F3FAFD',
            borderRadius: 2.5,
            '& .MuiOutlinedInput-root': { borderRadius: 2.5, borderColor: '#ADE8F4' },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: '#0077B6' }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {loading ? (
        <LinearProgress sx={{ borderRadius: 2, height: 6 }} />
      ) : (
        <TableContainer component={Card} sx={{ borderRadius: 3, border: '1px solid #ADE8F4' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#F3FAFD' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Patient</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Encounter #</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Demographics</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Department</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Primary Diagnosis</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>30-Day Readmission Risk</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Clinician Review</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.encounterId} hover sx={{ '&:hover': { bgcolor: '#F3FAFD' } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        sx={{
                          bgcolor: '#CAF0F8',
                          color: '#0077B6',
                          width: 36,
                          height: 36,
                          fontSize: '0.8rem',
                          fontWeight: 700,
                        }}
                      >
                        P{row.patientNbr?.slice(-2)}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>
                        #{row.patientNbr}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: '#42617A', fontFamily: 'monospace' }}>
                    {row.encounterNbr}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.85rem', color: '#42617A' }}>
                    {row.gender}, {row.ageBracket}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.departmentName || 'General'}
                      size="small"
                      sx={{ fontWeight: 700, fontSize: '0.72rem', bgcolor: '#CAF0F8', color: '#023E8A', border: '1px solid #ADE8F4' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.primaryDiagnosisGroup || 'Other'}
                      size="small"
                      variant="outlined"
                      sx={{ fontWeight: 600, fontSize: '0.72rem', borderColor: '#ADE8F4', color: '#023E8A' }}
                    />
                  </TableCell>
                  <TableCell>
                    <RiskBadge
                      riskBand={row.riskBand}
                      scorePercentage={row.riskScorePercentage}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.reviewStatus}
                      size="small"
                      color={row.reviewStatus === 'APPROVED' ? 'success' : (row.reviewStatus === 'REJECTED' ? 'error' : 'default')}
                      sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<VisibilityIcon fontSize="small" />}
                      onClick={() => navigate(`/patients/${row.encounterId}`)}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 700,
                        borderRadius: 2,
                        borderColor: '#ADE8F4',
                        color: '#0077B6',
                        '&:hover': { borderColor: '#0077B6', bgcolor: '#CAF0F8' },
                      }}
                    >
                      Risk Profile
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
