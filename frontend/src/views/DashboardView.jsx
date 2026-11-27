import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button,
  LinearProgress, Chip, Alert, Divider
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AssignmentIcon from '@mui/icons-material/Assignment';
import RateReviewIcon from '@mui/icons-material/RateReview';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { dashboardApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const RISK_COLORS = {
  HIGH: '#D32F2F',
  MEDIUM: '#ED6C02',
  LOW: '#2E7D32',
};

export default function DashboardView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const res = await dashboardApi.getSummary();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (loading && !data) {
    return <LinearProgress color="primary" />;
  }

  const pieData = data?.riskDistribution ? [
    { name: 'High Risk (>55%)', value: data.riskDistribution.HIGH || 0, color: RISK_COLORS.HIGH },
    { name: 'Medium Risk (30-55%)', value: data.riskDistribution.MEDIUM || 0, color: RISK_COLORS.MEDIUM },
    { name: 'Low Risk (<30%)', value: data.riskDistribution.LOW || 0, color: RISK_COLORS.LOW },
  ].filter(d => d.value > 0) : [];

  return (
    <Box sx={{ p: 3 }}>
      {/* Welcome Banner */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Department Operational Summary
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Active View: {currentUser.department} • Logged in as {currentUser.fullName} ({currentUser.role})
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<UploadFileIcon />}
            onClick={() => navigate('/import')}
            size="small"
          >
            Import Encounters CSV
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<RateReviewIcon />}
            onClick={() => navigate('/reviews')}
            size="small"
          >
            Review Pending Queue
          </Button>
        </Box>
      </Box>

      {/* Safety Notice Banner */}
      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        <Typography variant="caption" sx={{ fontWeight: 600, display: 'block' }}>
          CLINICAL DECISION SUPPORT NOTICE (PRD SECTION 10):
        </Typography>
        <Typography variant="caption">
          Risk estimates and suggested interventions are clinical decision-support estimates derived from historical UCI Diabetes data.
          They are not clinical diagnoses or medical orders. <strong>Care tasks are generated exclusively upon authorized clinician approval.</strong>
        </Typography>
      </Alert>

      {/* 4 Metric Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="overline" sx={{ color: '#64748B', fontWeight: 700 }}>
                ASSESSED ENCOUNTERS
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#0F172A', my: 0.5 }}>
                {data?.totalAssessedEncounters || 0}
              </Typography>
              <Typography variant="caption" sx={{ color: '#00796B', fontWeight: 600 }}>
                • Calibrated Logistic Regression
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderLeft: '4px solid #D32F2F' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="overline" sx={{ color: '#D32F2F', fontWeight: 700 }}>
                PENDING CLINICIAN REVIEW
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#D32F2F', my: 0.5 }}>
                {data?.totalPendingReviewsCount || 0}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B' }}>
                High-Risk Awaiting: <strong>{data?.highRiskPendingReviewCount || 0}</strong>
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderLeft: '4px solid #1565C0' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="overline" sx={{ color: '#1565C0', fontWeight: 700 }}>
                ACTIVE CARE TASKS
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#1565C0', my: 0.5 }}>
                {data?.openCareTasksCount || 0}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B' }}>
                Clinician-approved follow-ups
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderLeft: '4px solid #ED6C02' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="overline" sx={{ color: '#ED6C02', fontWeight: 700 }}>
                OVERDUE TASKS
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#ED6C02', my: 0.5 }}>
                {data?.overdueCareTasksCount || 0}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B' }}>
                Due date elapsed without contact
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts & Quick Action Center */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Readmission Risk Distribution
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B', mb: 2 }}>
                Stratification of 30-day readmission risk based on model probabilities
              </Typography>

              {pieData.length > 0 ? (
                <Box sx={{ height: 260, width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Box sx={{ p: 4, textAlign: 'center', color: '#94A3B8' }}>
                  No encounters assessed yet. Import a dataset to visualize risk distribution.
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Care Coordination Actions
              </Typography>
              <Typography variant="body2" sx={{ color: '#64748B', mb: 2.5 }}>
                Immediate workflow next-steps
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<RateReviewIcon sx={{ color: '#D32F2F' }} />}
                  onClick={() => navigate('/reviews')}
                  sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#CBD5E1', textAlign: 'left' }}
                >
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
                      Review High-Risk Patients ({data?.totalPendingReviewsCount || 0} pending)
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      Inspect explainability drivers and authorize coordination tasks
                    </Typography>
                  </Box>
                </Button>

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<AssignmentIcon sx={{ color: '#1565C0' }} />}
                  onClick={() => navigate('/worklist')}
                  sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#CBD5E1', textAlign: 'left' }}
                >
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
                      Open Coordinator Worklist ({data?.openCareTasksCount || 0} active)
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      Perform 48-hr transition check-ins and log contact outcomes
                    </Typography>
                  </Box>
                </Button>

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<UploadFileIcon sx={{ color: '#00796B' }} />}
                  onClick={() => navigate('/import')}
                  sx={{ justifyContent: 'flex-start', py: 1.5, borderColor: '#CBD5E1', textAlign: 'left' }}
                >
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A' }}>
                      Ingest New Patient Encounters CSV
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      Validate schema and run automatic ML inference
                    </Typography>
                  </Box>
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
