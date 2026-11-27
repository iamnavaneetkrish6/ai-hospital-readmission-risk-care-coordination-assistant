import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Button,
  LinearProgress, Chip, Divider, Alert, Table,
  TableBody, TableCell, TableHead, TableRow, Tabs, Tab,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Tooltip, IconButton, Avatar
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DescriptionIcon from '@mui/icons-material/Description';
import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import PhoneIcon from '@mui/icons-material/Phone';
import ContactEmergencyIcon from '@mui/icons-material/ContactEmergency';
import HomeIcon from '@mui/icons-material/Home';
import NotesIcon from '@mui/icons-material/Notes';
import HistoryIcon from '@mui/icons-material/History';
import PersonIcon from '@mui/icons-material/Person';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useParams, useNavigate } from 'react-router-dom';
import { patientsApi } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import DischargeModal from '../components/DischargeModal';
import { useAuth } from '../context/AuthContext';

export default function PatientDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isClinician, isCoordinator, isAdmin } = useAuth();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0); // 0: Profile, 1: History & Risk Model

  // Discharge modal state
  const [dischargeData, setDischargeData] = useState(null);
  const [dischargeOpen, setDischargeOpen] = useState(false);

  // Edit Profile modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editFeedback, setEditFeedback] = useState(null);
  const [formData, setFormData] = useState({
    contactPhone: '',
    emergencyContact: '',
    addressNotes: '',
    carePlanNotes: '',
    ageBracket: '',
    gender: '',
  });

  // Can the current user edit the profile?
  // User Rule: Care Coordinator and Admin CAN edit, Doctor/Clinician CANNOT edit.
  const canEditProfile = isCoordinator || isAdmin;

  useEffect(() => {
    patientsApi.getDetails(id)
      .then(data => {
        setPatient(data);
        setFormData({
          contactPhone: data.contactPhone || '',
          emergencyContact: data.emergencyContact || '',
          addressNotes: data.addressNotes || '',
          carePlanNotes: data.carePlanNotes || '',
          ageBracket: data.ageBracket || '',
          gender: data.gender || '',
        });
      })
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

  const handleOpenEdit = () => {
    if (!canEditProfile) return;
    setFormData({
      contactPhone: patient.contactPhone || '',
      emergencyContact: patient.emergencyContact || '',
      addressNotes: patient.addressNotes || '',
      carePlanNotes: patient.carePlanNotes || '',
      ageBracket: patient.ageBracket || '',
      gender: patient.gender || '',
    });
    setEditOpen(true);
  };

  const handleSaveProfile = async () => {
    setEditSubmitting(true);
    try {
      const updated = await patientsApi.updateProfile(id, formData);
      setPatient(updated);
      setEditFeedback({ type: 'success', text: 'Patient profile updated successfully.' });
      setEditOpen(false);
    } catch (err) {
      console.error(err);
      alert('Failed to update patient profile: ' + (err.response?.data?.message || err.message));
    } finally {
      setEditSubmitting(false);
    }
  };

  if (loading) return <LinearProgress sx={{ borderRadius: 2, height: 6, bgcolor: '#CAF0F8', '& .MuiLinearProgress-bar': { bgcolor: '#0077B6' } }} />;
  if (!patient) return <Alert severity="error">Encounter not found.</Alert>;

  return (
    <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1440, mx: 'auto' }}>
      {/* Top Patient Header Bar with Coolors Palette */}
      <Box
        sx={{
          bgcolor: '#FFFFFF',
          p: { xs: 2.5, md: 3 },
          borderRadius: 3.5,
          border: '1px solid #ADE8F4',
          boxShadow: '0 4px 20px -2px rgba(3, 4, 94, 0.04)',
          mb: 3,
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
                Patient Profile: #{patient.patientNbr}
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

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Edit Profile Button with RBAC Protection */}
          {canEditProfile ? (
            <Button
              variant="outlined"
              size="medium"
              startIcon={<EditIcon />}
              onClick={handleOpenEdit}
              sx={{
                borderRadius: 2.5,
                fontWeight: 700,
                borderColor: '#ADE8F4',
                color: '#023E8A',
                bgcolor: '#FFFFFF',
                '&:hover': { borderColor: '#0077B6', bgcolor: '#CAF0F8' },
              }}
            >
              Edit Profile
            </Button>
          ) : (
            <Tooltip title="Attending clinicians maintain clinical governance; patient contact profile updates are restricted to Care Coordinators and Administrators.">
              <span>
                <Button
                  variant="outlined"
                  size="medium"
                  disabled
                  startIcon={<LockIcon />}
                  sx={{
                    borderRadius: 2.5,
                    fontWeight: 700,
                    borderColor: '#E2E8F0',
                    color: '#94A3B8',
                  }}
                >
                  Read-Only (Clinician)
                </Button>
              </span>
            </Tooltip>
          )}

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
      </Box>

      {editFeedback && (
        <Alert severity={editFeedback.type} sx={{ mb: 3, borderRadius: 2 }} onClose={() => setEditFeedback(null)}>
          {editFeedback.text}
        </Alert>
      )}

      {/* Structured Segmented Tab Bar */}
      <Box
        sx={{
          bgcolor: '#FFFFFF',
          borderRadius: 3,
          border: '1px solid #ADE8F4',
          p: 0.8,
          mb: 3,
          display: 'flex',
          justifyContent: 'flex-start',
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(e, val) => setActiveTab(val)}
          sx={{
            minHeight: 40,
            '& .MuiTabs-indicator': { display: 'none' },
          }}
        >
          <Tab
            icon={<PersonIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Patient Profile & Contact Details"
            sx={{
              fontWeight: 700,
              fontSize: '0.85rem',
              minHeight: 40,
              py: 0.8,
              px: 2.5,
              borderRadius: 2.2,
              color: activeTab === 0 ? '#0077B6' : '#42617A',
              bgcolor: activeTab === 0 ? '#CAF0F8' : 'transparent',
              textTransform: 'none',
            }}
          />
          <Tab
            icon={<HistoryIcon sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Clinical History & Risk Attributions"
            sx={{
              fontWeight: 700,
              fontSize: '0.85rem',
              minHeight: 40,
              py: 0.8,
              px: 2.5,
              borderRadius: 2.2,
              color: activeTab === 1 ? '#0077B6' : '#42617A',
              bgcolor: activeTab === 1 ? '#CAF0F8' : 'transparent',
              textTransform: 'none',
            }}
          />
        </Tabs>
      </Box>

      {/* TAB 0: Patient Profile & Contact Information */}
      {activeTab === 0 && (
        <Grid container spacing={3}>
          {/* Demographics Card */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', border: '1px solid #ADE8F4', borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="overline" sx={{ fontWeight: 800, color: '#023E8A', fontSize: '0.78rem' }}>
                    PRIMARY DEMOGRAPHICS & RECORD
                  </Typography>
                  <Chip
                    label={`Patient #${patient.patientNbr}`}
                    size="small"
                    sx={{ bgcolor: '#CAF0F8', color: '#0077B6', fontWeight: 800, border: '1px solid #ADE8F4' }}
                  />
                </Box>
                <Divider sx={{ mb: 2.5, borderColor: '#ADE8F4' }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#42617A' }}>Age Bracket:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.ageBracket || 'Not recorded'}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#42617A' }}>Gender:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.gender || 'Not recorded'}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#42617A' }}>Admitting Department:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.departmentName}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#42617A' }}>Encounter Number:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E', fontFamily: 'monospace' }}>{patient.encounterNbr}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#42617A' }}>Primary Diagnosis:</Typography>
                    <Chip label={patient.primaryDiagnosisGroup || 'General'} size="small" sx={{ fontWeight: 700, bgcolor: '#F3FAFD', color: '#023E8A', border: '1px solid #ADE8F4' }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Contact & Transition Coordination Card */}
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', border: '1px solid #ADE8F4', borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="overline" sx={{ fontWeight: 800, color: '#023E8A', fontSize: '0.78rem' }}>
                    COORDINATION & OUTREACH CONTACTS
                  </Typography>
                  <Chip
                    label={canEditProfile ? 'Editable by Coordinator/Admin' : 'Read-Only for Doctor'}
                    size="small"
                    sx={{
                      bgcolor: canEditProfile ? '#D1FAE5' : '#F1F5F9',
                      color: canEditProfile ? '#047857' : '#64748B',
                      fontWeight: 700,
                      fontSize: '0.68rem',
                    }}
                  />
                </Box>
                <Divider sx={{ mb: 2.5, borderColor: '#ADE8F4' }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ p: 2, bgcolor: '#F3FAFD', borderRadius: 2, border: '1px solid #ADE8F4' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <PhoneIcon sx={{ fontSize: 18, color: '#0077B6' }} />
                      <Typography variant="caption" sx={{ color: '#42617A', fontWeight: 700 }}>
                        REGISTERED PATIENT PHONE
                      </Typography>
                    </Box>
                    <Typography variant="body1" sx={{ fontWeight: 700, color: '#0077B6', fontFamily: 'monospace' }}>
                      {patient.contactPhone || 'No registered contact phone'}
                    </Typography>
                  </Box>

                  <Box sx={{ p: 2, bgcolor: '#F3FAFD', borderRadius: 2, border: '1px solid #ADE8F4' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <ContactEmergencyIcon sx={{ fontSize: 18, color: '#0096C7' }} />
                      <Typography variant="caption" sx={{ color: '#42617A', fontWeight: 700 }}>
                        DESIGNATED EMERGENCY CONTACT / CAREGIVER
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 650, color: '#03045E' }}>
                      {patient.emergencyContact || 'None designated — Click "Edit Profile" to specify'}
                    </Typography>
                  </Box>

                  <Box sx={{ p: 2, bgcolor: '#F3FAFD', borderRadius: 2, border: '1px solid #ADE8F4' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <HomeIcon sx={{ fontSize: 18, color: '#023E8A' }} />
                      <Typography variant="caption" sx={{ color: '#42617A', fontWeight: 700 }}>
                        RESIDENCE / TRANSITION ADDRESS NOTES
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: '#03045E' }}>
                      {patient.addressNotes || 'No specific residence notes logged'}
                    </Typography>
                  </Box>

                  <Box sx={{ p: 2, bgcolor: '#F3FAFD', borderRadius: 2, border: '1px solid #ADE8F4' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <NotesIcon sx={{ fontSize: 18, color: '#0077B6' }} />
                      <Typography variant="caption" sx={{ color: '#42617A', fontWeight: 700 }}>
                        CARE TRANSITION & LANGUAGE PREFERENCES
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ color: '#03045E' }}>
                      {patient.carePlanNotes || 'Standard transition care plan. Bilingual English/Telugu discharge instructions enabled.'}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* TAB 1: Clinical History & Risk Model Attributions */}
      {activeTab === 1 && (
        <Grid container spacing={3}>
          {/* Encounter Clinical History */}
          <Grid item xs={12} md={4}>
            <Card sx={{ mb: 3, border: '1px solid #ADE8F4', borderRadius: 3 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="overline" sx={{ fontWeight: 800, color: '#023E8A' }}>
                  ENCOUNTER CLINICAL UTILIZATION
                </Typography>
                <Divider sx={{ my: 1.5, borderColor: '#ADE8F4' }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#42617A' }}>Length of Stay:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.timeInHospital} days</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#42617A' }}>Distinct Medications:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.numMedications}</Typography>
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
                    <Typography variant="body2" sx={{ color: '#42617A' }}>Diabetes Medication Prescribed:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.diabetesMed}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: '#42617A' }}>Dosage Regimen Change:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{patient.changeStatus}</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Clinician Review Status Card */}
            <Card sx={{ border: '1px solid #ADE8F4', borderRadius: 3 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="overline" sx={{ fontWeight: 800, color: '#023E8A' }}>
                  CLINICIAN GOVERNANCE GATEWAY
                </Typography>
                <Divider sx={{ my: 1.5, borderColor: '#ADE8F4' }} />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                  <Chip
                    label={`Review: ${patient.reviewStatus}`}
                    color={patient.reviewStatus === 'APPROVED' ? 'success' : (patient.reviewStatus === 'REJECTED' ? 'error' : 'default')}
                    sx={{ fontWeight: 700 }}
                  />
                  {patient.reviewerName && (
                    <Typography variant="caption" sx={{ color: '#42617A', fontWeight: 600 }}>
                      by {patient.reviewerName}
                    </Typography>
                  )}
                </Box>

                {patient.reviewStatus === 'UNREVIEWED' && (
                  <Box sx={{ p: 1.5, bgcolor: '#FFF8E1', borderRadius: 2, border: '1px solid #FFE082', mt: 1.5 }}>
                    <Typography variant="caption" sx={{ color: '#B78103', display: 'block', fontWeight: 600 }}>
                      Requires attending physician evaluation before coordination tasks can be dispatched.
                    </Typography>
                    {(isClinician || isAdmin) && (
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => navigate('/reviews')}
                        sx={{ mt: 1, textTransform: 'none', fontWeight: 700 }}
                      >
                        Review Encounter
                      </Button>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Model Risk & Explainability */}
          <Grid item xs={12} md={8}>
            <Card sx={{ mb: 3, border: '1px solid #ADE8F4', borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#03045E' }}>
                      30-Day Readmission Risk Assessment
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#42617A' }}>
                      Model: {patient.modelVersion || 'v1.0-logreg-calibrated'} • Inference Calibrated
                    </Typography>
                  </Box>
                  <RiskBadge
                    riskBand={patient.riskBand}
                    scorePercentage={patient.riskScorePercentage}
                  />
                </Box>

                <Divider sx={{ my: 2, borderColor: '#ADE8F4' }} />

                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5, color: '#03045E' }}>
                  Mathematical Feature Attributions (Explainability):
                </Typography>
                <Typography variant="caption" sx={{ color: '#42617A', display: 'block', mb: 2 }}>
                  Direct model coefficients indicating drivers increasing or decreasing readmission risk for this patient encounter.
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
                    No feature attribution data recorded.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Edit Patient Profile Modal (Care Coordinator & Admin Only) */}
      <Dialog
        open={editOpen}
        onClose={() => !editSubmitting && setEditOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3.5,
            border: '1px solid #ADE8F4',
            boxShadow: '0 25px 50px -12px rgba(3, 4, 94, 0.25)',
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#03045E', pb: 1, borderBottom: '1px solid #ADE8F4' }}>
          Edit Patient Profile & Transition Contacts
          <Typography variant="caption" sx={{ color: '#42617A', display: 'block' }}>
            Patient #{patient.patientNbr} • Encounter {patient.encounterNbr}
          </Typography>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5, borderColor: '#ADE8F4' }}>
          <TextField
            label="Registered Patient Phone"
            fullWidth
            size="small"
            value={formData.contactPhone}
            onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
            placeholder="+1-555-0123"
            helperText="Direct patient contact number for automated reminders (SMS/WhatsApp)"
          />

          <TextField
            label="Designated Emergency Contact / Caregiver"
            fullWidth
            size="small"
            value={formData.emergencyContact}
            onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
            placeholder="Spouse: Jane Doe / +1-555-9876"
            helperText="Primary caregiver or family member contact"
          />

          <TextField
            label="Residence / Transition Address Notes"
            fullWidth
            size="small"
            value={formData.addressNotes}
            onChange={(e) => setFormData({ ...formData, addressNotes: e.target.value })}
            placeholder="245 Maple Street, Apt 4B, Metro District"
            helperText="Delivery address for post-discharge home care & transport"
          />

          <TextField
            label="Care Transition & Language Preferences"
            fullWidth
            multiline
            rows={2}
            value={formData.carePlanNotes}
            onChange={(e) => setFormData({ ...formData, carePlanNotes: e.target.value })}
            placeholder="e.g. Patient prefers evening follow-up calls. Telugu bilingual discharge summary requested."
          />

          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                label="Age Bracket"
                fullWidth
                size="small"
                value={formData.ageBracket}
                onChange={(e) => setFormData({ ...formData, ageBracket: e.target.value })}
                placeholder="[50-60)"
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label="Gender"
                fullWidth
                size="small"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                placeholder="Female / Male"
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, borderColor: '#ADE8F4' }}>
          <Button
            onClick={() => setEditOpen(false)}
            disabled={editSubmitting}
            sx={{ fontWeight: 700, color: '#42617A' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveProfile}
            disabled={editSubmitting}
            sx={{
              fontWeight: 700,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #023E8A 0%, #0077B6 100%)',
              boxShadow: '0 4px 12px rgba(0, 119, 182, 0.25)',
              '&:hover': {
                background: 'linear-gradient(135deg, #0077B6 0%, #0096C7 100%)',
              },
            }}
          >
            {editSubmitting ? 'Saving...' : 'Save Profile Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Discharge Summary Modal with Telugu localization */}
      <DischargeModal
        open={dischargeOpen}
        onClose={() => setDischargeOpen(false)}
        data={dischargeData}
      />
    </Box>
  );
}
