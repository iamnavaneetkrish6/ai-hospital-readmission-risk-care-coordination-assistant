import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Button,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Checkbox, FormControlLabel, TextField, Alert, Chip,
  LinearProgress, Grid, Divider
} from '@mui/material';
import RateReviewIcon from '@mui/icons-material/RateReview';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { worklistApi, patientsApi, reviewsApi } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import { useAuth } from '../context/AuthContext';

export default function ReviewQueueView() {
  const [encounters, setEncounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnc, setSelectedEnc] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedRecIds, setSelectedRecIds] = useState(new Set());
  const [reviewNotes, setReviewNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alertMsg, setAlertMsg] = useState(null);

  const { currentUser, isClinician } = useAuth();

  const loadPending = async () => {
    setLoading(true);
    try {
      const data = await worklistApi.getPendingReviews();
      setEncounters(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPending();
  }, []);

  const openReviewModal = async (enc) => {
    setSelectedEnc(enc);
    setReviewNotes(`Reviewed clinical indicators for patient #${enc.patientNbr}. Primary diagnosis: ${enc.primaryDiagnosisGroup}. Recommendations approved for post-discharge care coordination.`);
    try {
      const recs = await patientsApi.getRecommendations(enc.encounterId);
      setRecommendations(recs);
      const defaultIds = new Set(recs.filter(r => r.defaultSelected).map(r => r.id));
      setSelectedRecIds(defaultIds);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleRec = (id) => {
    const next = new Set(selectedRecIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedRecIds(next);
  };

  const submitReviewDecision = async (decision) => {
    if (!isClinician) {
      alert('Only authorized Clinicians can approve or reject recommendations.');
      return;
    }
    setSubmitting(true);
    try {
      const actionsToCreate = decision === 'REJECTED' ? [] : recommendations
        .filter(r => selectedRecIds.has(r.id))
        .map(r => ({
          title: r.title,
          description: r.description,
          taskType: r.taskType,
          priority: r.priority,
          dueDays: r.suggestedDueDays,
        }));

      const payload = {
        encounterId: selectedEnc.encounterId,
        reviewerId: currentUser.id,
        decision: decision,
        notes: reviewNotes,
        actions: actionsToCreate,
      };

      const res = await reviewsApi.submitReview(payload);
      setAlertMsg({
        type: decision === 'APPROVED' ? 'success' : 'info',
        text: `Review recorded as ${decision}. ${res.generatedTaskIds?.length || 0} care task(s) created for coordination.`
      });
      setSelectedEnc(null);
      loadPending();
    } catch (err) {
      console.error(err);
      alert('Failed to submit review: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1440, mx: 'auto' }}>
      {/* Healthray Style Review Queue Header */}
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
              Clinician Review & Decision Gateway
            </Typography>
            <Chip
              label={`${encounters.length} Pending Cases`}
              size="small"
              sx={{ fontWeight: 800, fontSize: '0.7rem', bgcolor: '#FEE2E2', color: '#DC2626', border: '1px solid #FECACA' }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#42617A' }}>
            High & Medium risk encounters requiring attending physician evaluation and task authorization
          </Typography>
        </Box>

        <Chip
          label={isClinician ? `Authorized Clinician: ${currentUser.fullName}` : `Read-Only: ${currentUser.role}`}
          sx={{
            fontWeight: 700,
            borderRadius: 2,
            bgcolor: isClinician ? '#CAF0F8' : '#F1F5F9',
            color: isClinician ? '#023E8A' : '#42617A',
            border: isClinician ? '1px solid #ADE8F4' : '1px solid #E2E8F0',
          }}
        />
      </Box>

      {alertMsg && (
        <Alert severity={alertMsg.type} sx={{ mb: 3 }} onClose={() => setAlertMsg(null)}>
          {alertMsg.text}
        </Alert>
      )}

      {!isClinician && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          You are currently viewing as <strong>{currentUser.role}</strong>. Clinician approval privileges are restricted to Dr. Sarah Chen (Clinician) or Admin. You can switch personas using the top-right header selector.
        </Alert>
      )}

      {loading ? (
        <LinearProgress />
      ) : encounters.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center', border: '1px solid #ADE8F4', borderRadius: 3 }}>
          <CheckCircleIcon sx={{ fontSize: 48, color: '#0077B6', mb: 1.5 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#03045E' }}>
            No Pending Reviews in Queue
          </Typography>
          <Typography variant="body2" sx={{ color: '#42617A' }}>
            All assessed hospital encounters have been reviewed by a clinician.
          </Typography>
        </Card>
      ) : (
        <TableContainer component={Card} sx={{ borderRadius: 3, border: '1px solid #ADE8F4' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#F3FAFD' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Patient Nbr</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Demographics</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Primary Diagnosis</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Clinical Utilization</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Model Risk Estimate</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }} align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {encounters.map((enc) => (
                <TableRow key={enc.encounterId} hover sx={{ '&:hover': { bgcolor: '#F3FAFD' } }}>
                  <TableCell sx={{ fontWeight: 700, color: '#03045E' }}>
                    #{enc.patientNbr}
                    <Typography variant="caption" sx={{ display: 'block', color: '#42617A' }}>
                      {enc.encounterNbr}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: '#42617A', fontWeight: 600 }}>
                    {enc.gender}, {enc.ageBracket}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={enc.primaryDiagnosisGroup || 'Other'}
                      size="small"
                      sx={{ bgcolor: '#CAF0F8', color: '#023E8A', fontWeight: 600, border: '1px solid #ADE8F4' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontSize: '0.85rem', color: '#03045E' }}>
                      LOS: <strong>{enc.timeInHospital} days</strong> | Meds: <strong>{enc.numMedications}</strong>
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#42617A' }}>
                      Prior Inpatient: {enc.numberInpatient || 0}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <RiskBadge
                      riskBand={enc.riskBand}
                      scorePercentage={enc.riskScorePercentage}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<RateReviewIcon />}
                      onClick={() => openReviewModal(enc)}
                      disabled={!isClinician}
                      sx={{
                        fontWeight: 700,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #023E8A 0%, #0077B6 100%)',
                        boxShadow: '0 2px 8px rgba(0, 119, 182, 0.25)',
                      }}
                    >
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Clinician Review & Decision Modal */}
      <Dialog
        open={Boolean(selectedEnc)}
        onClose={() => !submitting && setSelectedEnc(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          Clinician Review & Recommendation Gate
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Patient #{selectedEnc?.patientNbr} • Encounter {selectedEnc?.encounterNbr}
          </Typography>
        </DialogTitle>

        <DialogContent dividers>
          {selectedEnc && (
            <Box>
              {/* Risk Estimate & Genuine Factors */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0', height: '100%' }}>
                    <Typography variant="overline" sx={{ fontWeight: 700, color: '#64748B' }}>
                      MODEL ESTIMATE
                    </Typography>
                    <Box sx={{ my: 1 }}>
                      <RiskBadge
                        riskBand={selectedEnc.riskBand}
                        scorePercentage={selectedEnc.riskScorePercentage}
                      />
                    </Box>
                    <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                      Model: {selectedEnc.modelVersion || 'v1.0-logreg-calibrated'}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={8}>
                  <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0' }}>
                    <Typography variant="overline" sx={{ fontWeight: 700, color: '#64748B', mb: 1, display: 'block' }}>
                      MODEL-DERIVED RISK FACTORS (EXPLAINABILITY)
                    </Typography>
                    {selectedEnc.topRiskFactors && selectedEnc.topRiskFactors.length > 0 ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                        {selectedEnc.topRiskFactors.map((rf, idx) => (
                          <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                              {rf.direction === 'INCREASES_RISK' ? (
                                <ArrowUpwardIcon sx={{ fontSize: 16, color: '#D32F2F' }} />
                              ) : (
                                <ArrowDownwardIcon sx={{ fontSize: 16, color: '#2E7D32' }} />
                              )}
                              <Typography variant="body2" sx={{ fontSize: '0.82rem', fontWeight: 600 }}>
                                {rf.featureLabel}: <span style={{ color: '#64748B' }}>{rf.value}</span>
                              </Typography>
                            </Box>
                            <Chip
                              label={rf.direction === 'INCREASES_RISK' ? `+${rf.contribution}` : `${rf.contribution}`}
                              size="small"
                              sx={{
                                height: 20,
                                fontSize: '0.7rem',
                                bgcolor: rf.direction === 'INCREASES_RISK' ? '#FFEBEE' : '#E8F5E9',
                                color: rf.direction === 'INCREASES_RISK' ? '#C62828' : '#2E7D32',
                                fontWeight: 700
                              }}
                            />
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                        No factor attributions calculated for this record.
                      </Typography>
                    )}
                  </Box>
                </Grid>
              </Grid>

              {/* Rule-Based Recommendations */}
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                Suggested Care Coordination Actions:
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 2 }}>
                Select recommendations to approve. Only approved recommendations will create actionable care coordinator tasks.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3 }}>
                {recommendations.map((rec) => {
                  const isChecked = selectedRecIds.has(rec.id);
                  return (
                    <Box
                      key={rec.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: isChecked ? 'primary.main' : '#E2E8F0',
                        bgcolor: isChecked ? 'rgba(0, 121, 107, 0.04)' : '#FFFFFF',
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={isChecked}
                            onChange={() => handleToggleRec(rec.id)}
                            color="primary"
                          />
                        }
                        label={
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
                                {rec.title}
                              </Typography>
                              <Chip
                                label={`Due in ${rec.suggestedDueDays} days`}
                                size="small"
                                sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                              />
                              <Chip
                                label={rec.priority}
                                size="small"
                                color={rec.priority === 'HIGH' ? 'error' : 'default'}
                                sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                              />
                            </Box>
                            <Typography variant="body2" sx={{ color: '#475569', mt: 0.5 }}>
                              {rec.description}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#00796B', fontWeight: 600, display: 'block', mt: 0.5 }}>
                              Rationale: {rec.rationale}
                            </Typography>
                          </Box>
                        }
                      />
                    </Box>
                  );
                })}
              </Box>

              {/* Clinician Notes */}
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Clinician Clinical Review Notes"
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Document your clinical rationale, risk assessment concurrence, or adjustments..."
              />
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2.5, justifyContent: 'space-between' }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<CancelIcon />}
            onClick={() => submitReviewDecision('REJECTED')}
            disabled={submitting}
          >
            Reject All Suggestions
          </Button>

          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button onClick={() => setSelectedEnc(null)} disabled={submitting}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<CheckCircleIcon />}
              onClick={() => submitReviewDecision('APPROVED')}
              disabled={submitting || selectedRecIds.size === 0}
            >
              Approve & Create Tasks ({selectedRecIds.size})
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
