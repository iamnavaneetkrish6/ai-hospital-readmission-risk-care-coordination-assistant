import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
  LinearProgress, Alert, ButtonGroup, Divider, Grid,
  CircularProgress, Paper, Avatar
} from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ScheduleIcon from '@mui/icons-material/Schedule';
import WarningIcon from '@mui/icons-material/Warning';
import HistoryIcon from '@mui/icons-material/History';
import SendIcon from '@mui/icons-material/Send';
import DescriptionIcon from '@mui/icons-material/Description';
import SmsIcon from '@mui/icons-material/Sms';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { worklistApi, followupsApi, patientsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import DischargeModal from '../components/DischargeModal';

export default function WorklistView() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedTask, setSelectedTask] = useState(null);

  // Discharge modal state
  const [dischargeData, setDischargeData] = useState(null);
  const [dischargeOpen, setDischargeOpen] = useState(false);

  // Automated reminder state
  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderResult, setReminderResult] = useState(null);
  const [triggeringReminders, setTriggeringReminders] = useState(false);

  // Follow-up dialog fields
  const [contactChannel, setContactChannel] = useState('PHONE');
  const [outcome, setOutcome] = useState('REACHED');
  const [notes, setNotes] = useState('');
  const [newStatus, setNewStatus] = useState('COMPLETED');
  const [submitting, setSubmitting] = useState(false);
  const [alertMsg, setAlertMsg] = useState(null);

  const { currentUser } = useAuth();

  const loadTasks = async (status = filterStatus) => {
    setLoading(true);
    try {
      const data = await worklistApi.getTasks(status === 'ALL' ? null : status);
      setTasks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDischarge = async (encounterId) => {
    try {
      const data = await patientsApi.getDischargeSummary(encounterId);
      setDischargeData(data);
      setDischargeOpen(true);
    } catch (e) {
      console.error(e);
      alert('Could not fetch discharge summary: ' + e.message);
    }
  };

  const handleTriggerReminders = async () => {
    setTriggeringReminders(true);
    try {
      const res = await worklistApi.triggerReminders();
      setReminderResult(res);
      setReminderOpen(true);
      loadTasks();
    } catch (e) {
      console.error(e);
      alert('Failed to trigger reminders: ' + e.message);
    } finally {
      setTriggeringReminders(false);
    }
  };

  useEffect(() => {
    loadTasks(filterStatus);
  }, [filterStatus]);

  const openFollowupDialog = (task) => {
    setSelectedTask(task);
    setContactChannel('PHONE');
    setOutcome('REACHED');
    setNotes(`Spoke with patient at ${task.contactPhone}. Verified discharge instructions and current medication regimen.`);
    setNewStatus('COMPLETED');
  };

  const handleLogFollowup = async () => {
    if (!notes.trim()) {
      alert('Please enter follow-up notes.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        careTaskId: selectedTask.taskId,
        userId: currentUser.id,
        contactChannel,
        outcome,
        notes,
        newStatus,
      };
      await followupsApi.logFollowup(payload);
      setAlertMsg(`Logged contact attempt (${outcome}) for Task #${selectedTask.taskId}. Status updated to ${newStatus}.`);
      setSelectedTask(null);
      loadTasks();
    } catch (e) {
      console.error(e);
      alert('Failed to log follow-up: ' + (e.response?.data?.message || e.message));
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'success';
      case 'IN_PROGRESS': return 'info';
      case 'OVERDUE': return 'error';
      case 'UNABLE_TO_REACH': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1440, mx: 'auto' }}>
      {/* Healthray Style Worklist Header */}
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
              Care Coordinator Worklist
            </Typography>
            <Chip
              label={`${tasks.length} Assigned Tasks`}
              size="small"
              sx={{ fontWeight: 800, fontSize: '0.7rem', bgcolor: '#CAF0F8', color: '#0077B6', border: '1px solid #ADE8F4' }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: '#42617A' }}>
            Actionable post-discharge transition outreach authorized by attending clinicians
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            startIcon={triggeringReminders ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
            onClick={handleTriggerReminders}
            disabled={triggeringReminders}
            sx={{
              fontWeight: 700,
              borderRadius: 2.5,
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
            {triggeringReminders ? 'Dispatching...' : 'Trigger Reminders (SMS/WhatsApp)'}
          </Button>

          <Paper
            elevation={0}
            sx={{
              p: 0.5,
              borderRadius: 2.5,
              border: '1px solid #ADE8F4',
              bgcolor: '#F3FAFD',
              display: 'flex',
              gap: 0.5,
            }}
          >
            {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'].map((s) => (
              <Button
                key={s}
                size="small"
                onClick={() => setFilterStatus(s)}
                sx={{
                  borderRadius: 2,
                  py: 0.6,
                  px: 1.5,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  bgcolor: filterStatus === s ? '#FFFFFF' : 'transparent',
                  color: filterStatus === s ? '#0077B6' : '#42617A',
                  boxShadow: filterStatus === s ? '0 1px 3px rgba(3, 4, 94, 0.08)' : 'none',
                  '&:hover': {
                    bgcolor: filterStatus === s ? '#FFFFFF' : '#CAF0F8',
                  },
                }}
              >
                {s.replace('_', ' ')}
              </Button>
            ))}
          </Paper>
        </Box>
      </Box>

      {alertMsg && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setAlertMsg(null)}>
          {alertMsg}
        </Alert>
      )}

      {loading ? (
        <LinearProgress />
      ) : tasks.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center', border: '1px solid #ADE8F4', borderRadius: 3 }}>
          <CheckCircleIcon sx={{ fontSize: 48, color: '#0077B6', mb: 1.5 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#03045E' }}>
            No Tasks in Selected Filter
          </Typography>
          <Typography variant="body2" sx={{ color: '#42617A' }}>
            Approve recommendations in the Clinician Review Queue to populate actionable coordination tasks.
          </Typography>
        </Card>
      ) : (
        <TableContainer component={Card} sx={{ borderRadius: 3, border: '1px solid #ADE8F4' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#F3FAFD' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Priority</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Patient Details</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Care Task & Rationale</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Due Date & Status</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Last Attempt</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#023E8A' }} align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.taskId} hover sx={{ '&:hover': { bgcolor: '#F3FAFD' } }}>
                  <TableCell>
                    <Chip
                      label={task.priority}
                      size="small"
                      sx={{
                        fontWeight: 800,
                        fontSize: '0.72rem',
                        bgcolor: task.priority === 'HIGH' ? '#FEE2E2' : '#CAF0F8',
                        color: task.priority === 'HIGH' ? '#DC2626' : '#023E8A',
                        border: task.priority === 'HIGH' ? '1px solid #FECACA' : '1px solid #ADE8F4',
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        sx={{
                          bgcolor: '#CAF0F8',
                          color: '#0077B6',
                          width: 38,
                          height: 38,
                          fontSize: '0.8rem',
                          fontWeight: 700,
                        }}
                      >
                        P{task.patientNbr?.slice(-2) || '01'}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>
                          Patient #{task.patientNbr}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#42617A', display: 'block' }}>
                          {task.patientGender}, {task.patientAge}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#0077B6', fontWeight: 600 }}>
                          {task.contactPhone || 'Phone unavailable'}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 320 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>
                      {task.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#42617A', display: 'block', mt: 0.5, lineHeight: 1.4 }}>
                      {task.description}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#0077B6', fontWeight: 600, display: 'block', mt: 0.4 }}>
                      ✓ Authorized by {task.reviewerName}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Chip
                        label={task.status}
                        size="small"
                        color={getStatusColor(task.status)}
                        sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                      />
                      {task.isOverdue && (
                        <Chip
                          icon={<WarningIcon fontSize="small" />}
                          label="OVERDUE"
                          size="small"
                          color="error"
                          sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                        />
                      )}
                    </Box>
                    <Typography variant="caption" sx={{ color: '#42617A', display: 'block' }}>
                      Due: <strong>{task.dueDate || 'Standard'}</strong>
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontSize: '0.82rem', fontWeight: 600, color: '#03045E' }}>
                      {task.lastContactOutcome.replace(/_/g, ' ')}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#42617A' }}>
                      {task.history && task.history.length > 0 ? `${task.history.length} attempt(s)` : 'No calls yet'}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<DescriptionIcon />}
                        onClick={() => handleOpenDischarge(task.encounterId)}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 700,
                          borderRadius: 2,
                          borderColor: '#ADE8F4',
                          color: '#023E8A',
                          bgcolor: '#FFFFFF',
                          '&:hover': { borderColor: '#0077B6', bgcolor: '#CAF0F8' },
                        }}
                      >
                        Discharge (EN/తెలుగు)
                      </Button>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<PhoneIcon />}
                        onClick={() => openFollowupDialog(task)}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 700,
                          borderRadius: 2,
                          background: 'linear-gradient(135deg, #023E8A 0%, #0077B6 100%)',
                          boxShadow: '0 2px 8px rgba(0, 119, 182, 0.25)',
                        }}
                      >
                        Log Contact
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Follow-up Logging Dialog */}
      <Dialog
        open={Boolean(selectedTask)}
        onClose={() => !submitting && setSelectedTask(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Record Patient Follow-up Attempt
        </DialogTitle>
        <DialogContent dividers>
          {selectedTask && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box sx={{ bgcolor: '#F8FAFC', p: 2, borderRadius: 2, border: '1px solid #E2E8F0' }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {selectedTask.title}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5 }}>
                  Patient #{selectedTask.patientNbr} ({selectedTask.patientAge}, {selectedTask.patientGender}) • Phone: {selectedTask.contactPhone}
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Contact Channel</InputLabel>
                    <Select
                      value={contactChannel}
                      label="Contact Channel"
                      onChange={(e) => setContactChannel(e.target.value)}
                    >
                      <MenuItem value="PHONE">Phone Call</MenuItem>
                      <MenuItem value="IN_PERSON">In-Person Clinic</MenuItem>
                      <MenuItem value="SMS">SMS / Secure Message</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Contact Outcome</InputLabel>
                    <Select
                      value={outcome}
                      label="Contact Outcome"
                      onChange={(e) => {
                        const val = e.target.value;
                        setOutcome(val);
                        if (val === 'REACHED') setNewStatus('COMPLETED');
                        else if (val === 'UNABLE_TO_REACH') setNewStatus('UNABLE_TO_REACH');
                        else setNewStatus('IN_PROGRESS');
                      }}
                    >
                      <MenuItem value="REACHED">Reached / Completed</MenuItem>
                      <MenuItem value="UNABLE_TO_REACH">Unable to Reach (Voicemail)</MenuItem>
                      <MenuItem value="LEFT_VOICEMAIL">Left Message</MenuItem>
                      <MenuItem value="REFUSED">Patient Refused</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <FormControl fullWidth size="small">
                <InputLabel>Update Task Status</InputLabel>
                <Select
                  value={newStatus}
                  label="Update Task Status"
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <MenuItem value="PENDING">Pending</MenuItem>
                  <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                  <MenuItem value="COMPLETED">Completed</MenuItem>
                  <MenuItem value="UNABLE_TO_REACH">Unable to Reach</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                multiline
                rows={3}
                label="Follow-up Call Notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Record patient responses, medication barriers, or scheduled appointment dates..."
              />

              {/* Prior Contact History */}
              {selectedTask.history && selectedTask.history.length > 0 && (
                <Box>
                  <Typography variant="overline" sx={{ fontWeight: 700, color: '#64748B' }}>
                    PRIOR ATTEMPTS HISTORY
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
                    {selectedTask.history.map((h, i) => (
                      <Box key={i} sx={{ p: 1.5, bgcolor: '#F1F5F9', borderRadius: 1.5, fontSize: '0.8rem' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <strong>{h.contactChannel} • {h.outcome}</strong>
                          <span style={{ color: '#64748B' }}>by {h.recordedBy}</span>
                        </Box>
                        <div>{h.notes}</div>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSelectedTask(null)} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleLogFollowup}
            disabled={submitting}
          >
            Save Follow-up Attempt
          </Button>
        </DialogActions>
      </Dialog>

      {/* Automated Reminders Dispatch Results Dialog */}
      <Dialog
        open={reminderOpen}
        onClose={() => setReminderOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <SmsIcon color="primary" />
          Automated Follow-up Reminder Dispatch Engine
        </DialogTitle>
        <DialogContent dividers>
          {reminderResult ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Alert severity="success">
                {reminderResult.message || `Successfully dispatched ${reminderResult.totalRemindersDispatched ?? reminderResult.dispatchedCount ?? 0} reminders across SMS and WhatsApp.`}
              </Alert>

              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', bgcolor: '#F8FAFC', p: 2, borderRadius: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Active Channels:
                </Typography>
                <Chip
                  label="SMS (Simulated Gateway)"
                  color="info"
                  size="small"
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  label="WhatsApp Business"
                  color="success"
                  size="small"
                  sx={{ fontWeight: 700 }}
                />
                <Typography variant="body2" sx={{ ml: 'auto', color: '#64748B' }}>
                  Total Sent: <strong>{reminderResult.totalRemindersDispatched ?? reminderResult.dispatchedCount ?? 0}</strong>
                </Typography>
              </Box>

              <TableContainer component={Card} variant="outlined">
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#F1F5F9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Patient</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Recipient Phone</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Channel</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Message Content</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(reminderResult.reminders || reminderResult.messages || []).map((msg, idx) => (
                      <TableRow key={idx} hover>
                        <TableCell sx={{ fontWeight: 600 }}>#{msg.patientNbr}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace' }}>{msg.contactPhone || msg.patientPhone}</TableCell>
                        <TableCell>
                          <Chip
                            label={msg.channel || 'SMS'}
                            size="small"
                            color={msg.channel?.includes('WHATSAPP') ? 'success' : 'info'}
                            sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.8rem', maxWidth: 350 }}>
                          {msg.messageText}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={msg.status}
                            size="small"
                            color="success"
                            sx={{ fontWeight: 700, fontSize: '0.68rem' }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Typography variant="caption" sx={{ color: '#64748B' }}>
                Note: Dispatched care tasks have been automatically logged to follow-up history and set to IN_PROGRESS.
              </Typography>
            </Box>
          ) : (
            <LinearProgress />
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setReminderOpen(false)} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Discharge Summary Modal (Telugu / English) */}
      <DischargeModal
        open={dischargeOpen}
        onClose={() => setDischargeOpen(false)}
        data={dischargeData}
      />
    </Box>
  );
}
