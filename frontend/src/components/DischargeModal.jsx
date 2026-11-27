import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, Typography, Button, ButtonGroup, Chip, Divider,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Alert, Card, CardContent, Grid
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import TranslateIcon from '@mui/icons-material/Translate';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import MedicationIcon from '@mui/icons-material/Medication';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import PhoneInTalkIcon from '@mui/icons-material/PhoneInTalk';

export default function DischargeModal({ open, onClose, data }) {
  const [lang, setLang] = useState('en'); // 'en' or 'te'
  const [copied, setCopied] = useState(false);

  if (!data) return null;

  const content = lang === 'te' ? data.telugu : data.english;

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    const text = `
=== HOSPITAL DISCHARGE SUMMARY ===
Patient #${data.patientNbr} | Encounter: ${data.encounterNbr}
Primary Diagnosis: ${data.primaryDiagnosisGroup} | Date: ${data.dischargeDate}

CARE SUMMARY:
${content.careSummary}

PRESCRIBED MEDICATIONS:
${content.medications.map(m => `• ${m.medicationName} (${m.dosage}) - ${m.schedule}\n  Purpose: ${m.purpose}\n  Notes: ${m.specialNotes}`).join('\n')}

WARNING SIGNS (SEEK IMMEDIATE CARE):
${content.warningSigns.map(w => `! ${w}`).join('\n')}

FOLLOW-UP APPOINTMENTS:
${content.followupAppointments.map(a => `• ${a.clinicOrDoctor} - ${a.timeframe} (${a.instructions})`).join('\n')}

EMERGENCY CONTACT: ${content.emergencyHotline}
    `;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3.5,
          border: '1px solid #ADE8F4',
          boxShadow: '0 25px 50px -12px rgba(3, 4, 94, 0.25)',
        }
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2, borderBottom: '1px solid #ADE8F4' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ bgcolor: '#CAF0F8', color: '#0077B6', p: 1, borderRadius: 2 }}>
            <HealthAndSafetyIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#03045E', lineHeight: 1.2 }}>
              Patient Discharge Instructions & Transition Care Plan
            </Typography>
            <Typography variant="caption" sx={{ color: '#42617A' }}>
              Patient #{data.patientNbr} • {data.gender}, {data.ageBracket} • Encounter {data.encounterNbr}
            </Typography>
          </Box>
        </Box>

        {/* Language selector: English vs Telugu */}
        <ButtonGroup size="small" variant="outlined" sx={{ borderRadius: 2, borderColor: '#ADE8F4' }}>
          <Button
            variant={lang === 'en' ? 'contained' : 'outlined'}
            onClick={() => setLang('en')}
            sx={{
              fontWeight: 700,
              borderRadius: '8px 0 0 8px',
              bgcolor: lang === 'en' ? '#0077B6' : '#FFFFFF',
              color: lang === 'en' ? '#FFFFFF' : '#023E8A',
              borderColor: '#ADE8F4',
              '&:hover': { bgcolor: lang === 'en' ? '#023E8A' : '#CAF0F8' },
            }}
          >
            English
          </Button>
          <Button
            variant={lang === 'te' ? 'contained' : 'outlined'}
            onClick={() => setLang('te')}
            startIcon={<TranslateIcon />}
            sx={{
              fontWeight: 700,
              borderRadius: '0 8px 8px 0',
              bgcolor: lang === 'te' ? '#0077B6' : '#FFFFFF',
              color: lang === 'te' ? '#FFFFFF' : '#023E8A',
              borderColor: '#ADE8F4',
              '&:hover': { bgcolor: lang === 'te' ? '#023E8A' : '#CAF0F8' },
            }}
          >
            తెలుగు (Telugu)
          </Button>
        </ButtonGroup>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 3, borderColor: '#ADE8F4' }}>
        {/* Header Clinical Summary */}
        <Box sx={{ bgcolor: '#F3FAFD', p: 2, borderRadius: 2, border: '1px solid #ADE8F4', mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" sx={{ color: '#42617A' }}>Primary Condition</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{data.primaryDiagnosisGroup}</Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" sx={{ color: '#42617A' }}>Hospital Stay</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{data.timeInHospitalDays} Days</Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" sx={{ color: '#42617A' }}>Discharge Date</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{data.dischargeDate}</Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" sx={{ color: '#42617A' }}>Registered Phone</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#0077B6' }}>{data.contactPhone || 'N/A'}</Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Plain Language Care Summary */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#03045E', mb: 0.8, display: 'flex', alignItems: 'center', gap: 1 }}>
            <HealthAndSafetyIcon sx={{ color: '#0077B6' }} /> {lang === 'te' ? 'సంరక్షణ సారాంశం (Care Summary)' : 'Care Summary & Recovery Plan'}
          </Typography>
          <Typography variant="body2" sx={{ color: '#03045E', lineHeight: 1.6, bgcolor: '#F3FAFD', border: '1px solid #ADE8F4', p: 2, borderRadius: 2 }}>
            {content.careSummary}
          </Typography>
        </Box>

        {/* Prescribed Medications Table (PRD DIS-02: exact names preserved) */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#03045E', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <MedicationIcon sx={{ color: '#0096C7' }} /> {lang === 'te' ? 'మీ మందుల వివరాలు (Prescribed Medications)' : 'Prescribed Medications & Schedule'}
          </Typography>
          <TableContainer component={Card} variant="outlined" sx={{ border: '1px solid #ADE8F4', borderRadius: 2 }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#F3FAFD' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Medication & Dosage</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>How to Take</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: '#023E8A' }}>Purpose & Instructions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {content.medications.map((med, idx) => (
                  <TableRow key={idx}>
                    <TableCell sx={{ fontWeight: 700, color: '#03045E' }}>
                      {med.medicationName}
                      <Typography variant="caption" sx={{ display: 'block', color: '#42617A', fontWeight: 500 }}>
                        Dosage: {med.dosage}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#0077B6' }}>
                        {med.schedule}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: '0.85rem', color: '#03045E' }}>{med.purpose}</Typography>
                      <Typography variant="caption" sx={{ color: '#42617A', display: 'block' }}>
                        {med.specialNotes}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Warning Signs Alert */}
        <Box sx={{ mb: 3 }}>
          <Alert severity="error" icon={<WarningAmberIcon />} sx={{ borderRadius: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
              {lang === 'te' ? 'హెచ్చరిక సంకేతాలు - వెంటనే వైద్య సహాయం పొందండి (Red-Flag Warning Signs):' : 'Red-Flag Warning Signs — Seek Immediate Medical Attention:'}
            </Typography>
            <Box component="ul" sx={{ pl: 2.5, m: 0 }}>
              {content.warningSigns.map((w, idx) => (
                <li key={idx}>
                  <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.82rem' }}>
                    {w}
                  </Typography>
                </li>
              ))}
            </Box>
          </Alert>
        </Box>

        {/* Scheduled Follow-up Appointments */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#03045E', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <EventAvailableIcon sx={{ color: '#0077B6' }} /> {lang === 'te' ? 'తదుపరి నియామకాలు (Scheduled Follow-up Appointments)' : 'Scheduled Follow-up Appointments'}
          </Typography>
          <Grid container spacing={2}>
            {content.followupAppointments.map((appt, idx) => (
              <Grid item xs={12} sm={6} key={idx}>
                <Card variant="outlined" sx={{ p: 2, height: '100%', bgcolor: '#F3FAFD', borderColor: '#ADE8F4', borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#023E8A' }}>
                    {appt.clinicOrDoctor}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#0077B6', fontWeight: 700, display: 'block', mt: 0.3 }}>
                    Timing: {appt.timeframe}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#42617A', display: 'block', mt: 0.5 }}>
                    {appt.instructions}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Daily Recovery Guidance */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#03045E', mb: 0.5 }}>
            {lang === 'te' ? 'ఇంటి వద్ద కోలుకోవడానికి జాగ్రత్తలు (Daily Recovery Instructions):' : 'Daily Recovery Guidance:'}
          </Typography>
          <Box component="ul" sx={{ pl: 2.5, m: 0 }}>
            {content.recoveryInstructions.map((rec, idx) => (
              <li key={idx}>
                <Typography variant="body2" sx={{ fontSize: '0.85rem', color: '#42617A' }}>
                  {rec}
                </Typography>
              </li>
            ))}
          </Box>
        </Box>

        {/* 24/7 Hotline Banner */}
        <Box sx={{ p: 1.5, bgcolor: '#CAF0F8', borderRadius: 2, border: '1px solid #ADE8F4', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <PhoneInTalkIcon sx={{ color: '#0077B6' }} />
          <Typography variant="body2" sx={{ color: '#023E8A', fontWeight: 600 }}>
            {lang === 'te' ? '24/7 ఆసుపత్రి సహాయ హెల్ప్‌లైన్:' : '24/7 Hospital Care Transition Helpline:'} <strong>{content.emergencyHotline}</strong>
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2.5, justifyContent: 'space-between', borderColor: '#ADE8F4' }}>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<PrintIcon />}
            onClick={handlePrint}
            sx={{ borderColor: '#ADE8F4', color: '#023E8A', fontWeight: 700, '&:hover': { borderColor: '#0077B6', bgcolor: '#CAF0F8' } }}
          >
            Print / Save PDF
          </Button>
          <Button
            variant="outlined"
            startIcon={<ContentCopyIcon />}
            onClick={handleCopy}
            sx={{ borderColor: '#ADE8F4', color: '#023E8A', fontWeight: 700, '&:hover': { borderColor: '#0077B6', bgcolor: '#CAF0F8' } }}
          >
            {copied ? 'Copied to Clipboard!' : 'Copy Text'}
          </Button>
        </Box>

        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            fontWeight: 700,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #023E8A 0%, #0077B6 100%)',
            boxShadow: '0 2px 8px rgba(0, 119, 182, 0.25)',
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
