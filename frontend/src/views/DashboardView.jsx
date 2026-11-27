import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button,
  LinearProgress, Chip, Alert, Divider, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper,
  Tabs, Tab
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AssignmentIcon from '@mui/icons-material/Assignment';
import RateReviewIcon from '@mui/icons-material/RateReview';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import SavingsIcon from '@mui/icons-material/Savings';
import HotelIcon from '@mui/icons-material/Hotel';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { dashboardApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

// Coolors Palette: #03045E, #023E8A, #0077B6, #0096C7, #00B4D8, #48CAE4, #90E0EF, #ADE8F4, #CAF0F8
const RISK_COLORS = {
  HIGH: '#EF4444',
  MEDIUM: '#F59E0B',
  LOW: '#0096C7',
};

export default function DashboardView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const navigate = useNavigate();
  const { currentUser, isClinician, isCoordinator, isAdmin } = useAuth();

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
    return (
      <Box sx={{ p: 4 }}>
        <LinearProgress sx={{ borderRadius: 2, height: 6, bgcolor: '#CAF0F8', '& .MuiLinearProgress-bar': { bgcolor: '#0077B6' } }} />
      </Box>
    );
  }

  const pieData = data?.riskDistribution ? [
    { name: 'High Risk (>55%)', value: data.riskDistribution.HIGH || 0, color: RISK_COLORS.HIGH },
    { name: 'Medium Risk (30-55%)', value: data.riskDistribution.MEDIUM || 0, color: RISK_COLORS.MEDIUM },
    { name: 'Low Risk (<30%)', value: data.riskDistribution.LOW || 0, color: RISK_COLORS.LOW },
  ].filter(d => d.value > 0) : [];

  return (
    <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1440, mx: 'auto' }}>
      {/* Modern Hero Header with Coolors Palette */}
      <Box
        sx={{
          bgcolor: '#FFFFFF',
          p: { xs: 2.5, md: 3 },
          borderRadius: 3.5,
          border: '1px solid #D5EFF5',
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
              Welcome back, {currentUser?.fullName?.split(',')[0] || 'Clinician'}
            </Typography>
            <Chip
              label={currentUser?.role?.replace('_', ' ')}
              size="small"
              sx={{
                fontWeight: 800,
                fontSize: '0.68rem',
                bgcolor: '#CAF0F8',
                color: '#0077B6',
                border: '1px solid #ADE8F4',
              }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#42617A', display: 'flex', alignItems: 'center', gap: 1 }}>
            <span>Active Department: <strong style={{ color: '#023E8A' }}>{currentUser?.department}</strong></span>
            <span>•</span>
            <span>Decision Support Mode: <strong style={{ color: '#0077B6' }}>Calibrated ML v1.0</strong></span>
          </Typography>
        </Box>

        {/* Action Shortcuts based on role */}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {isAdmin && (
            <Button
              variant="outlined"
              startIcon={<UploadFileIcon />}
              onClick={() => navigate('/import')}
              size="small"
              sx={{ borderRadius: 2.5, fontWeight: 700, borderColor: '#90E0EF', color: '#0077B6' }}
            >
              Import CSV
            </Button>
          )}
          {(isClinician || isAdmin) && (
            <Button
              variant="contained"
              startIcon={<RateReviewIcon />}
              onClick={() => navigate('/reviews')}
              size="small"
              sx={{
                borderRadius: 2.5,
                fontWeight: 700,
                background: 'linear-gradient(135deg, #023E8A 0%, #0077B6 100%)',
                boxShadow: '0 4px 14px rgba(0, 119, 182, 0.25)',
              }}
            >
              Pending Reviews ({data?.totalPendingReviewsCount || 0})
            </Button>
          )}
          {(isCoordinator && !isClinician) && (
            <Button
              variant="contained"
              startIcon={<AssignmentIcon />}
              onClick={() => navigate('/worklist')}
              size="small"
              sx={{
                borderRadius: 2.5,
                fontWeight: 700,
                background: 'linear-gradient(135deg, #0077B6 0%, #0096C7 100%)',
                boxShadow: '0 4px 14px rgba(0, 150, 199, 0.25)',
              }}
            >
              Open Worklist ({data?.openCareTasksCount || 0})
            </Button>
          )}
        </Box>
      </Box>

      {/* 4 Elevated Metric Cards with Coolors Palette */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {/* Metric 1: Assessed Encounters */}
        <Grid item xs={12} sm={6} lg={3}>
          <Card
            sx={{
              p: 2.5,
              borderRadius: 3,
              boxShadow: '0 2px 10px rgba(3, 4, 94, 0.04)',
              border: '1px solid #D5EFF5',
              bgcolor: '#FFFFFF',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#42617A', fontWeight: 800, letterSpacing: '0.04em' }}>
                  ASSESSED ENCOUNTERS
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#03045E', my: 0.8 }}>
                  {data?.totalAssessedEncounters || 0}
                </Typography>
                <Typography variant="caption" sx={{ color: '#0077B6', fontWeight: 700 }}>
                  Sigmoid Calibrated Model
                </Typography>
              </Box>
              <Box sx={{ bgcolor: '#CAF0F8', color: '#0077B6', p: 1.3, borderRadius: 2.5 }}>
                <PeopleAltIcon sx={{ fontSize: 26 }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Metric 2: Pending Reviews */}
        <Grid item xs={12} sm={6} lg={3}>
          <Card
            sx={{
              p: 2.5,
              borderRadius: 3,
              boxShadow: '0 2px 10px rgba(3, 4, 94, 0.04)',
              border: '1px solid #FECACA',
              bgcolor: '#FFFBFB',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#DC2626', fontWeight: 800, letterSpacing: '0.04em' }}>
                  PENDING CLINICIAN REVIEW
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#DC2626', my: 0.8 }}>
                  {data?.totalPendingReviewsCount || 0}
                </Typography>
                <Typography variant="caption" sx={{ color: '#42617A', fontWeight: 600 }}>
                  High-Risk Awaiting: <strong style={{ color: '#DC2626' }}>{data?.highRiskPendingReviewCount || 0}</strong>
                </Typography>
              </Box>
              <Box sx={{ bgcolor: '#FEE2E2', color: '#DC2626', p: 1.3, borderRadius: 2.5 }}>
                <RateReviewIcon sx={{ fontSize: 26 }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Metric 3: Active Care Tasks */}
        <Grid item xs={12} sm={6} lg={3}>
          <Card
            sx={{
              p: 2.5,
              borderRadius: 3,
              boxShadow: '0 2px 10px rgba(3, 4, 94, 0.04)',
              border: '1px solid #ADE8F4',
              bgcolor: '#F3FAFD',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#023E8A', fontWeight: 800, letterSpacing: '0.04em' }}>
                  ACTIVE CARE TASKS
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#023E8A', my: 0.8 }}>
                  {data?.openCareTasksCount || 0}
                </Typography>
                <Typography variant="caption" sx={{ color: '#0077B6', fontWeight: 700 }}>
                  Clinician-Authorized Follow-ups
                </Typography>
              </Box>
              <Box sx={{ bgcolor: '#CAF0F8', color: '#0077B6', p: 1.3, borderRadius: 2.5 }}>
                <AssignmentIcon sx={{ fontSize: 26 }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        {/* Metric 4: Overdue Tasks */}
        <Grid item xs={12} sm={6} lg={3}>
          <Card
            sx={{
              p: 2.5,
              borderRadius: 3,
              boxShadow: '0 2px 10px rgba(3, 4, 94, 0.04)',
              border: '1px solid #FEF3C7',
              bgcolor: '#FFFDF5',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box>
                <Typography variant="caption" sx={{ color: '#D97706', fontWeight: 800, letterSpacing: '0.04em' }}>
                  OVERDUE OUTREACH
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#D97706', my: 0.8 }}>
                  {data?.overdueCareTasksCount || 0}
                </Typography>
                <Typography variant="caption" sx={{ color: '#92400E', fontWeight: 600 }}>
                  Elapsed 48-hr transition window
                </Typography>
              </Box>
              <Box sx={{ bgcolor: 'rgba(245, 158, 11, 0.12)', color: '#D97706', p: 1.3, borderRadius: 2.5 }}>
                <AccessTimeIcon sx={{ fontSize: 26 }} />
              </Box>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Segmented Tab Controls: Coolors Palette */}
      <Box sx={{ mb: 3 }}>
        <Paper
          elevation={0}
          sx={{
            p: 0.6,
            borderRadius: 3,
            border: '1px solid #ADE8F4',
            bgcolor: '#FFFFFF',
            display: 'inline-flex',
            width: '100%',
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(e, newVal) => setActiveTab(newVal)}
            textColor="primary"
            indicatorColor="primary"
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              minHeight: 44,
              '& .MuiTab-root': {
                minHeight: 44,
                py: 1,
                px: 2.5,
                borderRadius: 2.5,
                fontWeight: 700,
                fontSize: '0.85rem',
                textTransform: 'none',
                color: '#42617A',
                transition: 'all 0.15s ease-in-out',
                '&.Mui-selected': {
                  bgcolor: '#CAF0F8',
                  color: '#0077B6',
                  fontWeight: 800,
                },
              },
              '& .MuiTabs-indicator': {
                display: 'none',
              },
            }}
          >
            <Tab icon={<MedicalInformationIcon sx={{ fontSize: 18, mr: 1 }} />} iconPosition="start" label="Risk Triage & Quick Workflows" />
            <Tab icon={<TrendingUpIcon sx={{ fontSize: 18, mr: 1 }} />} iconPosition="start" label="Department Trends & Comparison" />
            <Tab icon={<HealthAndSafetyIcon sx={{ fontSize: 18, mr: 1 }} />} iconPosition="start" label="Bed-Capacity & Cost Avoidance" />
          </Tabs>
        </Paper>
      </Box>

      {/* TAB 0: Triage & Workflow Overview */}
      {activeTab === 0 && (
        <Grid container spacing={3}>
          {/* Readmission Risk Distribution Donut */}
          <Grid item xs={12} lg={7}>
            <Card sx={{ height: '100%', p: 3, borderRadius: 3, border: '1px solid #D5EFF5' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#03045E' }}>
                    30-Day Readmission Risk Stratification
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#42617A' }}>
                    Model-derived risk cohorts based on UCI clinical encounter features
                  </Typography>
                </Box>
                <Chip
                  label={`${data?.totalAssessedEncounters || 0} Total Patients`}
                  size="small"
                  sx={{ fontWeight: 800, bgcolor: '#CAF0F8', color: '#0077B6', border: '1px solid #ADE8F4' }}
                />
              </Box>

              {pieData.length > 0 ? (
                <Box sx={{ height: 280, width: '100%', display: 'flex', alignItems: 'center' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={6}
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
                <Box sx={{ p: 4, textAlign: 'center', color: '#42617A' }}>
                  No encounters assessed yet.
                </Box>
              )}

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 2, pt: 2, borderTop: '1px solid #D5EFF5' }}>
                <Typography variant="caption" sx={{ color: '#DC2626', fontWeight: 800 }}>
                  ● High Risk: {data?.riskDistribution?.HIGH || 0}
                </Typography>
                <Typography variant="caption" sx={{ color: '#D97706', fontWeight: 800 }}>
                  ● Medium Risk: {data?.riskDistribution?.MEDIUM || 0}
                </Typography>
                <Typography variant="caption" sx={{ color: '#0096C7', fontWeight: 800 }}>
                  ● Low Risk: {data?.riskDistribution?.LOW || 0}
                </Typography>
              </Box>
            </Card>
          </Grid>

          {/* Quick Action Center */}
          <Grid item xs={12} lg={5}>
            <Card sx={{ height: '100%', p: 3, borderRadius: 3, border: '1px solid #D5EFF5' }}>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5, color: '#03045E' }}>
                Clinical Decision Shortcuts
              </Typography>
              <Typography variant="body2" sx={{ color: '#42617A', mb: 2.5 }}>
                Context-aware next steps for your active role
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {(isClinician || isAdmin) && (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2.5,
                      borderColor: '#FECACA',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': { borderColor: '#EF4444', bgcolor: '#FFFBFB', transform: 'translateX(4px)' },
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                    }}
                    onClick={() => navigate('/reviews')}
                  >
                    <Box sx={{ bgcolor: '#FEE2E2', color: '#DC2626', p: 1.2, borderRadius: 2 }}>
                      <RateReviewIcon />
                    </Box>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#03045E' }}>
                        Triage High-Risk Patients ({data?.totalPendingReviewsCount || 0} Pending)
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#42617A' }}>
                        Inspect feature contributions and authorize follow-up tasks
                      </Typography>
                    </Box>
                    <ArrowForwardIcon sx={{ color: '#42617A', fontSize: 18 }} />
                  </Paper>
                )}

                {(isCoordinator || isAdmin) && (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2.5,
                      borderColor: '#ADE8F4',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': { borderColor: '#0077B6', bgcolor: '#F3FAFD', transform: 'translateX(4px)' },
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                    }}
                    onClick={() => navigate('/worklist')}
                  >
                    <Box sx={{ bgcolor: '#CAF0F8', color: '#0077B6', p: 1.2, borderRadius: 2 }}>
                      <AssignmentIcon />
                    </Box>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#03045E' }}>
                        Care Coordinator Worklist ({data?.openCareTasksCount || 0} Active)
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#42617A' }}>
                        Execute 48-hr transition checks & trigger reminders
                      </Typography>
                    </Box>
                    <ArrowForwardIcon sx={{ color: '#0077B6', fontSize: 18 }} />
                  </Paper>
                )}

                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    borderColor: '#D5EFF5',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': { borderColor: '#0096C7', bgcolor: '#F7FCFD', transform: 'translateX(4px)' },
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                  }}
                  onClick={() => navigate('/patients')}
                >
                  <Box sx={{ bgcolor: '#CAF0F8', color: '#0096C7', p: 1.2, borderRadius: 2 }}>
                    <PeopleAltIcon />
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#03045E' }}>
                      Patient Registry & Discharge Instructions
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#42617A' }}>
                      View patient profiles, explainability & Telugu summaries
                    </Typography>
                  </Box>
                  <ArrowForwardIcon sx={{ color: '#0096C7', fontSize: 18 }} />
                </Paper>

                {isAdmin && (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2.5,
                      borderColor: '#D5EFF5',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': { borderColor: '#023E8A', bgcolor: '#F0F4F8', transform: 'translateX(4px)' },
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                    }}
                    onClick={() => navigate('/import')}
                  >
                    <Box sx={{ bgcolor: '#E2E8F4', color: '#023E8A', p: 1.2, borderRadius: 2 }}>
                      <UploadFileIcon />
                    </Box>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#03045E' }}>
                        Batch Encounter CSV Ingestion
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#42617A' }}>
                        Ingest new records & trigger live ML inference pipeline
                      </Typography>
                    </Box>
                    <ArrowForwardIcon sx={{ color: '#023E8A', fontSize: 18 }} />
                  </Paper>
                )}
              </Box>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* TAB 1: Department Trends & Comparison */}
      {activeTab === 1 && (
        <Card sx={{ p: 3, borderRadius: 3, border: '1px solid #D5EFF5' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#03045E' }}>
                Specialty Department Readmission Trends
              </Typography>
              <Typography variant="body2" sx={{ color: '#42617A' }}>
                Comparative breakdown of patient volumes, high-risk cohorts, and average lengths of stay
              </Typography>
            </Box>
            <Chip
              label="4 Active Specialties"
              size="small"
              sx={{ fontWeight: 800, bgcolor: '#CAF0F8', color: '#0077B6', border: '1px solid #ADE8F4' }}
            />
          </Box>

          <Grid container spacing={3}>
            {/* Recharts Bar Chart */}
            <Grid item xs={12} lg={6}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, color: '#023E8A' }}>
                Patient Volume vs. High-Risk Caseload
              </Typography>
              <Box sx={{ height: 300, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data?.departmentTrends || []}
                    margin={{ top: 10, right: 30, left: 0, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8F6FA" />
                    <XAxis dataKey="departmentCode" tick={{ fontSize: 12, fill: '#023E8A', fontWeight: 600 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#023E8A' }} />
                    <Tooltip />
                    <Legend verticalAlign="top" height={36} />
                    <Bar dataKey="totalAssessed" name="Total Inpatients" fill="#0077B6" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="highRiskCount" name="High Risk Cohort" fill="#EF4444" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Grid>

            {/* Department Breakdown Table */}
            <Grid item xs={12} lg={6}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, color: '#023E8A' }}>
                Department Clinical Indicators
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2.5, borderColor: '#ADE8F4' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Department</TableCell>
                      <TableCell align="center">Assessed</TableCell>
                      <TableCell align="center">High Risk</TableCell>
                      <TableCell align="center">Avg LOS</TableCell>
                      <TableCell align="right">Est. Readmission</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data?.departmentTrends?.map((dep) => (
                      <TableRow key={dep.departmentCode} hover>
                        <TableCell sx={{ fontWeight: 800, color: '#03045E' }}>
                          {dep.departmentName || dep.department} ({dep.departmentCode})
                        </TableCell>
                        <TableCell align="center" sx={{ color: '#023E8A', fontWeight: 700 }}>{dep.totalAssessed}</TableCell>
                        <TableCell align="center">
                          <Chip
                            label={`${dep.highRiskCount} pts`}
                            size="small"
                            sx={{
                              fontWeight: 800,
                              fontSize: '0.7rem',
                              bgcolor: dep.highRiskCount > 0 ? '#FEE2E2' : '#CAF0F8',
                              color: dep.highRiskCount > 0 ? '#DC2626' : '#0077B6',
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <strong style={{ color: '#03045E' }}>{dep.averageLosDays || dep.averageLengthOfStay}</strong> d
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${dep.estimatedReadmissionRate}%`}
                            size="small"
                            sx={{
                              fontWeight: 800,
                              fontSize: '0.72rem',
                              bgcolor: dep.estimatedReadmissionRate >= 35 ? '#FEE2E2' : dep.estimatedReadmissionRate >= 25 ? '#FEF3C7' : '#CAF0F8',
                              color: dep.estimatedReadmissionRate >= 35 ? '#DC2626' : dep.estimatedReadmissionRate >= 25 ? '#B45309' : '#0077B6',
                              border: '1px solid #ADE8F4',
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </Card>
      )}

      {/* TAB 2: Bed Capacity & Cost Avoidance */}
      {activeTab === 2 && data?.bedCapacityImpact && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card sx={{ p: 3, borderRadius: 3, bgcolor: '#FFFFFF', border: '1px solid #ADE8F4' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
              <Box sx={{ bgcolor: '#CAF0F8', color: '#0077B6', p: 1, borderRadius: 2 }}>
                <HealthAndSafetyIcon />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#03045E' }}>
                Hospital Bed-Capacity Impact & Downstream Cost Avoidance
              </Typography>
              <Chip
                label="18% Transition Efficacy Model"
                size="small"
                sx={{ ml: 'auto', fontWeight: 800, bgcolor: '#CAF0F8', color: '#0077B6', border: '1px solid #90E0EF' }}
              />
            </Box>
            <Typography variant="body2" sx={{ color: '#42617A', mb: 3 }}>
              Estimated acute inpatient bed days conserved and penalty risk avoided through structured 48-hr transition coordination.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6} md={3}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, bgcolor: '#F3FAFD', borderColor: '#ADE8F4' }}>
                  <Typography variant="caption" sx={{ color: '#023E8A', fontWeight: 800 }}>
                    ACTIVE COORDINATION COHORT
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#0077B6', my: 0.8 }}>
                    {data.bedCapacityImpact.activeCoordinatedPatients || 0}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#42617A' }}>
                    Patients under active nurse outreach
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, bgcolor: '#F3FAFD', borderColor: '#ADE8F4' }}>
                  <Typography variant="caption" sx={{ color: '#023E8A', fontWeight: 800 }}>
                    AVERTED READMISSIONS
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#0096C7', my: 0.8 }}>
                    {data.bedCapacityImpact.estimatedAvertedReadmissions || 0}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#42617A' }}>
                    Based on 18% coordination efficacy
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, bgcolor: '#F3FAFD', borderColor: '#ADE8F4' }}>
                  <Typography variant="caption" sx={{ color: '#023E8A', fontWeight: 800 }}>
                    BED-DAYS CONSERVED
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#023E8A', my: 0.8 }}>
                    {data.bedCapacityImpact.bedDaysSaved || 0} <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>days</span>
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#42617A' }}>
                    Conserved inpatient capacity
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, bgcolor: '#F3FAFD', borderColor: '#ADE8F4' }}>
                  <Typography variant="caption" sx={{ color: '#023E8A', fontWeight: 800 }}>
                    AVOIDED CARE & PENALTY COSTS
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: '#03045E', my: 0.8 }}>
                    ${(data.bedCapacityImpact.costPenaltySavingsUsd || 0).toLocaleString()}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#0077B6', fontWeight: 800 }}>
                    CMS benchmark ($14,200/readmission)
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            <Alert severity="info" sx={{ mt: 3, borderRadius: 2.5, bgcolor: '#CAF0F8', color: '#03045E', border: '1px solid #90E0EF' }}>
              <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', color: '#023E8A' }}>
                CLINICAL EVIDENCE METHODOLOGY NOTE:
              </Typography>
              <Typography variant="caption" sx={{ color: '#03045E' }}>
                {data.bedCapacityImpact.methodologyNote || 'Derived from clinical evidence models demonstrating an 18% readmission reduction via structured nurse outreach within 48 hours of discharge, avoiding acute CMS penalty assessments.'}
              </Typography>
            </Alert>
          </Card>
        </Box>
      )}
    </Box>
  );
}
