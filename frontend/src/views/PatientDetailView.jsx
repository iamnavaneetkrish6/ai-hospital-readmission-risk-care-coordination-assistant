import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Button,
  LinearProgress, Chip, Divider, Alert, Table,
  TableBody, TableCell, TableHead, TableRow
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { useParams, useNavigate } from 'react-router-dom';
import { patientsApi } from '../services/api';
import RiskBadge from '../components/RiskBadge';

export default function PatientDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientsApi.getDetails(id)
      .then(data => setPatient(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LinearProgress />;
  if (!patient) return <Alert severity="error">Encounter not found.</Alert>;

  return (
    <Box sx={{ p: 3 }}>
      {/* Top bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/patients')}
          variant="outlined"
          size="small"
        >
          Back to Registry
        </Button>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#0F172A' }}>
          Patient Risk Profile: #{patient.patientNbr}
        </Typography>
        <Chip
          label={patient.isDemo ? 'Synthetic Demo Record' : 'De-identified UCI Data'}
          size="small"
          color="info"
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      </Box>

      {/* Grid: Left Summary, Right Risk & Explainability */}
      <Grid container spacing={3}>
        {/* Left Column: Demographics & Clinical Attributes */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="overline" sx={{ fontWeight: 700, color: '#64748B' }}>
                PATIENT DEMOGRAPHICS
              </Typography>
              <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Age Bracket:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.ageBracket}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Gender:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.gender}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Contact Phone:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.contactPhone || 'N/A'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Admitting Department:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.departmentName}</Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="overline" sx={{ fontWeight: 700, color: '#64748B' }}>
                ENCOUNTER CLINICAL CONTEXT
              </Typography>
              <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Primary Diagnosis:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.primaryDiagnosisGroup}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Length of Stay:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.timeInHospital} days</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Medications Count:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.numMedications} distinct</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Lab Procedures:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.numLabProcedures}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Prior Inpatient Admissions:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.numberInpatient || 0}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Diabetes Medication:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.diabetesMed}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#64748B' }}>Dosage Regimen Change:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{patient.changeStatus}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column: Model Estimate & Genuine Explainability Factors */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    30-Day Readmission Risk Assessment
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#64748B' }}>
                    Model Version: {patient.modelVersion || 'v1.0-logreg-calibrated'} • Inference Calibrated
                  </Typography>
                </Box>
                <RiskBadge
                  riskBand={patient.riskBand}
                  scorePercentage={patient.riskScorePercentage}
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: '#0F172A' }}>
                Key Model-Derived Contributing Factors (Explainability):
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 2 }}>
                Feature attributions derived from mathematical model coefficients (PRD Section 6.5). Green indicates protective factors reducing risk; red indicates drivers increasing readmission risk.
              </Typography>

              {patient.topRiskFactors && patient.topRiskFactors.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {patient.topRiskFactors.map((rf, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        {rf.direction === 'INCREASES_RISK' ? (
                          <ArrowUpwardIcon sx={{ color: '#D32F2F', fontSize: 20 }} />
                        ) : (
                          <ArrowDownwardIcon sx={{ color: '#2E7D32', fontSize: 20 }} />
                        )}
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {rf.featureLabel}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748B' }}>
                            Patient value: <strong>{rf.value}</strong>
                          </Typography>
                        </Box>
                      </Box>

                      <Chip
                        label={rf.direction === 'INCREASES_RISK' ? `+${rf.contribution} (Increases Risk)` : `${rf.contribution} (Decreases Risk)`}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          bgcolor: rf.direction === 'INCREASES_RISK' ? '#FFEBEE' : '#E8F5E9',
                          color: rf.direction === 'INCREASES_RISK' ? '#C62828' : '#2E7D32',
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                  No feature attribution data persisted for this encounter.
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Clinician Review & Coordination Status */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Clinical Review & Care Coordination Governance
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 1.5 }}>
                <Chip
                  label={`Review Decision: ${patient.reviewStatus}`}
                  color={patient.reviewStatus === 'APPROVED' ? 'success' : (patient.reviewStatus === 'REJECTED' ? 'error' : 'default')}
                  sx={{ fontWeight: 700 }}
                />
                {patient.reviewerName && (
                  <Typography variant="body2" sx={{ color: '#64748B' }}>
                    Reviewed by <strong>{patient.reviewerName}</strong>
                  </Typography>
                )}
              </Box>

              {patient.reviewStatus === 'UNREVIEWED' ? (
                <Box sx={{ p: 2, bgcolor: '#FFF8E1', borderRadius: 2, border: '1px solid #FFE082', mt: 2 }}>
                  <Typography variant="body2" sx={{ color: '#B78103', fontWeight: 600 }}>
                    This encounter is currently unreviewed. Suggested care coordination actions have not yet been approved into active tasks.
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    sx={{ mt: 1.5 }}
                    onClick={() => navigate('/reviews')}
                  >
                    Open in Clinician Review Queue
                  </Button>
                </Box>
              ) : (
                <Typography variant="body2" sx={{ color: '#475569', mt: 1 }}>
                  Care coordination tasks have been generated and dispatched to the care coordinator worklist.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
