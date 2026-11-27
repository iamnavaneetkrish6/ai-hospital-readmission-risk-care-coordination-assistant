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
import DescriptionIcon from '@mui/icons-material/Description';
import { useParams, useNavigate } from 'react-router-dom';
import { patientsApi } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import DischargeModal from '../components/DischargeModal';
import { useAuth } from '../context/AuthContext';

export default function PatientDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isClinician, isAdmin } = useAuth();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dischargeData, setDischargeData] = useState(null);
  const [dischargeOpen, setDischargeOpen] = useState(false);

  useEffect(() => {
    patientsApi.getDetails(id)
      .then(data => setPatient(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const openDischargeModal = async () => {
    try {
      const data = await patientsApi.getDischargeSummary(id);
      setDischargeData(data);
      setDischargeOpen(true);
    } catch (e) {
      console.error(e);
      alert('Could not load discharge summary: ' + e.message);
    }
  };

  if (loading) return <LinearProgress />;
  if (!patient) return <Alert severity="error">Encounter not found.</Alert>;

  return (
    <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1440, mx: 'auto' }}>
      {/* Healthray Top Patient Header Bar with Coolors Palette */}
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/patients')}
            variant="outlined"
            size="small"
            sx={{ borderRadius: 2, fontWeight: 700, borderColor: '#ADE8F4', color: '#023E8A', bgcolor: '#FFFFFF' }}
          >
            Registry
          </Button>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#03045E', letterSpacing: '-0.02em' }}>
                Patient Risk Profile: #{patient.patientNbr}
              </Typography>
              <Chip
                label={patient.isDemo ? 'Synthetic Demo' : 'UCI Dataset'}
                size="small"
                sx={{ fontWeight: 700, fontSize: '0.68rem', bgcolor: '#CAF0F8', color: '#0077B6', border: '1px solid #ADE8F4' }}
              />
            </Box>
            <Typography variant="caption" sx={{ color: '#42617A' }}>
              Encounter: <strong>{patient.encounterNbr}</strong> • Department: <strong>{patient.departmentName || 'General Medicine'}</strong>
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          size="medium"
          startIcon={<DescriptionIcon />}
          onClick={openDischargeModal}
          sx={{
            borderRadius: 2.5,
            fontWeight: 700,
            textTransform: 'none',
            background: 'linear-gradient(135deg, #023E8A 0%, #0077B6 100%)',
            boxShadow: '0 4px 12px rgba(0, 119, 182, 0.25)',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              background: 'linear-gradient(135deg, #0077B6 0%, #0096C7 100%)',
              boxShadow: '0 6px 18px rgba(0, 119, 182, 0.35)',
              transform: 'translateY(-1px)',
            },
          }}
        >
          Discharge Instructions (EN / తెలుగు)
        </Button>
      </Box>

      {/* Grid: Left Summary, Right Risk & Explainability */}
      <Grid container spacing={3}>
        {/* Left Column: Demographics & Clinical Attributes */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3, border: '1px solid #ADE8F4', borderRadius: 3 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="overline" sx={{ fontWeight: 800, color: '#023E8A' }}>
                PATIENT DEMOGRAPHICS
              </Typography>
              <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Age Bracket:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.ageBracket}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Gender:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.gender}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Contact Phone:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#0077B6' }}>{patient.contactPhone || 'N/A'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Admitting Department:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.departmentName}</Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 2, borderColor: '#ADE8F4' }} />

              <Typography variant="overline" sx={{ fontWeight: 800, color: '#023E8A' }}>
                ENCOUNTER CLINICAL CONTEXT
              </Typography>
              <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Primary Diagnosis:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.primaryDiagnosisGroup}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Length of Stay:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.timeInHospital} days</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Medications Count:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.numMedications} distinct</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Lab Procedures:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.numLabProcedures}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Prior Inpatient Admissions:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.numberInpatient || 0}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Diabetes Medication:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.diabetesMed}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>Dosage Regimen Change:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.changeStatus}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column: Model Estimate & Genuine Explainability Factors */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3, border: '1px solid #ADE8F4', borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#03045E' }}>
                    30-Day Readmission Risk Assessment
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#42617A' }}>
                    Model Version: {patient.modelVersion || 'v1.0-logreg-calibrated'} • Inference Calibrated
                  </Typography>
                </Box>
                <RiskBadge
                  riskBand={patient.riskBand}
                  scorePercentage={patient.riskScorePercentage}
                />
              </Box>

              <Divider sx={{ my: 2, borderColor: '#ADE8F4' }} />

              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: '#03045E' }}>
                Key Model-Derived Contributing Factors (Explainability):
              </Typography>
              <Typography variant="caption" sx={{ color: '#42617A', display: 'block', mb: 2 }}>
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
                        bgcolor: '#F3FAFD',
                        border: '1px solid #ADE8F4',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        {rf.direction === 'INCREASES_RISK' ? (
                          <ArrowUpwardIcon sx={{ color: '#D32F2F', fontSize: 20 }} />
                        ) : (
                          <ArrowDownwardIcon sx={{ color: '#0077B6', fontSize: 20 }} />
                        )}
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>
                            {rf.featureLabel}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#42617A' }}>
                            Patient value: <strong>{rf.value}</strong>
                          </Typography>
                        </Box>
                      </Box>

                      <Chip
                        label={rf.direction === 'INCREASES_RISK' ? `+${rf.contribution} (Increases Risk)` : `${rf.contribution} (Decreases Risk)`}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          bgcolor: rf.direction === 'INCREASES_RISK' ? '#FFEBEE' : '#CAF0F8',
                          color: rf.direction === 'INCREASES_RISK' ? '#C62828' : '#023E8A',
                          border: rf.direction === 'INCREASES_RISK' ? '1px solid #FFCDD2' : '1px solid #ADE8F4',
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
                  {(isClinician || isAdmin) ? (
                    <Button
                      variant="contained"
                      size="small"
                      sx={{ mt: 1.5, textTransform: 'none', fontWeight: 600 }}
                      onClick={() => navigate('/reviews')}
                    >
                      Open in Clinician Review Queue
                    </Button>
                  ) : (
                    <Typography variant="caption" sx={{ display: 'block', mt: 1, color: '#64748B', fontStyle: 'italic' }}>
                      Clinical approval must be performed by an authorized clinician before coordination tasks can be dispatched to your worklist.
                    </Typography>
                  )}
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

      {/* Discharge Summary Modal with Telugu localization */}
      <DischargeModal
        open={dischargeOpen}
        onClose={() => setDischargeOpen(false)}
        data={dischargeData}
      />
    </Box>
  );
}
