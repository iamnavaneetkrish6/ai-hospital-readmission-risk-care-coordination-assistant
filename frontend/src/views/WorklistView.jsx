import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
  LinearProgress, Alert, ButtonGroup, Divider
} from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ScheduleIcon from '@mui/icons-material/Schedule';
import WarningIcon from '@mui/icons-material/Warning';
import HistoryIcon from '@mui/icons-material/History';
import { worklistApi, followupsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function WorklistView() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedTask, setSelectedTask] = useState(null);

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
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Care Coordinator Worklist
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Prioritized tasks generated from clinician-approved recommendations (PRD Section 5.6 & 5.8)
          </Typography>
        </Box>

        <ButtonGroup size="small" variant="outlined">
          {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'].map((s) => (
            <Button
              key={s}
              variant={filterStatus === s ? 'contained' : 'outlined'}
              onClick={() => setFilterStatus(s)}
            >
              {s.replace('_', ' ')}
            </Button>
          ))}
        </ButtonGroup>
      </Box>

      {alertMsg && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setAlertMsg(null)}>
          {alertMsg}
        </Alert>
      )}

      {loading ? (
        <LinearProgress />
      ) : tasks.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <CheckCircleIcon sx={{ fontSize: 48, color: '#2E7D32', mb: 1.5 }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            No Tasks in Selected Filter
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Approve recommendations in the Clinician Review Queue to populate actionable coordination tasks.
          </Typography>
        </Card>
      ) : (
        <TableContainer component={Card}>
          <Table>
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Priority</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Patient Details</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Care Task & Rationale</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Due Date & Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Last Attempt</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.taskId} hover>
                  <TableCell>
                    <Chip
                      label={task.priority}
                      size="small"
                      color={task.priority === 'HIGH' ? 'error' : 'default'}
                      sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Patient #{task.patientNbr}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                      {task.patientGender}, {task.patientAge}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#00796B', fontWeight: 600 }}>
                      Phone: {task.contactPhone || 'N/A'}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 320 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A' }}>
                      {task.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mt: 0.5 }}>
                      {task.description}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#475569', fontStyle: 'italic', display: 'block', mt: 0.3 }}>
                      Approved by {task.reviewerName}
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
                    <Typography variant="caption" sx={{ color: '#64748B' }}>
                      Due: {task.dueDate || 'Standard'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                      {task.lastContactOutcome.replace(/_/g, ' ')}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                      {task.history && task.history.length > 0 ? `${task.history.length} attempt(s)` : 'No calls yet'}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<PhoneIcon />}
                      onClick={() => openFollowupDialog(task)}
                    >
                      Log Contact
                    </Button>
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
    </Box>
  );
}
