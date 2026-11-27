import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, TextField,
  InputAdornment, LinearProgress, Chip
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
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Patient & Encounter Registry
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            All admitted and assessed patients across hospital departments (PRD Section 5.3)
          </Typography>
        </Box>

        <TextField
          size="small"
          placeholder="Search by patient #, diagnosis..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ width: 300, bgcolor: '#FFFFFF' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: '#64748B' }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {loading ? (
        <LinearProgress />
      ) : (
        <TableContainer component={Card}>
          <Table>
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Patient #</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Encounter</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Demographics</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Primary Diagnosis</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>30-Day Readmission Risk</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Clinician Review</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.encounterId} hover>
                  <TableCell sx={{ fontWeight: 700 }}>
                    #{row.patientNbr}
                  </TableCell>
                  <TableCell sx={{ color: '#64748B', fontSize: '0.85rem' }}>
                    {row.encounterNbr}
                  </TableCell>
                  <TableCell>
                    {row.gender}, {row.ageBracket}
                  </TableCell>
                  <TableCell>
                    {row.departmentName}
                  </TableCell>
                  <TableCell>
                    <Chip label={row.primaryDiagnosisGroup || 'Other'} size="small" variant="outlined" />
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
                      sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<VisibilityIcon />}
                      onClick={() => navigate(`/patients/${row.encounterId}`)}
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
