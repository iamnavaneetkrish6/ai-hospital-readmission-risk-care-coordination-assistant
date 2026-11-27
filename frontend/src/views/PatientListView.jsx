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
      {/* Healthray Style Header */}
      <Box
        sx={{
          bgcolor: '#FFFFFF',
          p: { xs: 2.5, md: 3 },
          borderRadius: 3.5,
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.04)',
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
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em' }}>
              Patient & Encounter Registry
            </Typography>
            <Chip
              label={`${encounters.length} Inpatients`}
              size="small"
              sx={{ fontWeight: 800, fontSize: '0.7rem', bgcolor: 'rgba(2, 132, 199, 0.1)', color: '#0284C7' }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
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
            bgcolor: '#F8FAFC',
            borderRadius: 2.5,
            '& .MuiOutlinedInput-root': { borderRadius: 2.5 },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: '#0284C7' }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {loading ? (
        <LinearProgress sx={{ borderRadius: 2, height: 6 }} />
      ) : (
        <TableContainer component={Card} sx={{ borderRadius: 3, border: '1px solid #E2E8F0' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>Encounter #</TableCell>
                <TableCell>Demographics</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Primary Diagnosis</TableCell>
                <TableCell>30-Day Readmission Risk</TableCell>
                <TableCell>Clinician Review</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.encounterId} hover sx={{ '&:hover': { bgcolor: '#F8FAFC' } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        sx={{
                          bgcolor: 'rgba(2, 132, 199, 0.1)',
                          color: '#0284C7',
                          width: 36,
                          height: 36,
                          fontSize: '0.8rem',
                          fontWeight: 700,
                        }}
                      >
                        P{row.patientNbr?.slice(-2)}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
                        #{row.patientNbr}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: '#64748B', fontFamily: 'monospace' }}>
                    {row.encounterNbr}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.85rem' }}>
                    {row.gender}, {row.ageBracket}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.departmentName || 'General'}
                      size="small"
                      sx={{ fontWeight: 700, fontSize: '0.72rem', bgcolor: '#F1F5F9', color: '#334155' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.primaryDiagnosisGroup || 'Other'}
                      size="small"
                      variant="outlined"
                      sx={{ fontWeight: 600, fontSize: '0.72rem', borderColor: '#CBD5E1' }}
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
                        borderColor: '#CBD5E1',
                        color: '#0284C7',
                        '&:hover': { borderColor: '#0284C7', bgcolor: 'rgba(2, 132, 199, 0.05)' },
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
