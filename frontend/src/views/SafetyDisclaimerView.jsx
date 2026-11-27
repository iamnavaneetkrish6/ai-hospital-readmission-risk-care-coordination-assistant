import React from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Alert,
  Divider, List, ListItem, ListItemIcon, ListItemText
} from '@mui/material';
import ShieldIcon from '@mui/icons-material/Shield';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

export default function SafetyDisclaimerView() {
  const principles = [
    {
      title: 'Decision Support Only',
      desc: 'Predictions are probabilistic estimates, not diagnoses, prognoses, or guarantees. They are designed to augment, never replace, qualified clinical judgment.'
    },
    {
      title: 'Clinician Approval Gate',
      desc: 'Suggested care coordination interventions are strictly non-prescriptive recommendations. Only an authorized clinician review converts a recommendation into an active task.'
    },
    {
      title: 'Rejection Prevention',
      desc: 'Rejected or unreviewed suggestions are permanently prevented from entering the active care coordinator worklist or generating notifications.'
    },
    {
      title: 'Factual Attribution (No Hallucinations)',
      desc: 'Feature contributions and risk drivers are derived directly from underlying model coefficients. The system never generates fabricated clinical drivers.'
    },
    {
      title: 'No Autonomous Prescribing',
      desc: 'The assistant never independently orders medications, modifies dosage schedules, or initiates pharmacological changes.'
    },
    {
      title: 'Clinical Scope & De-identified Data',
      desc: 'Trained on historical de-identified records (UCI Diabetes 130-US Hospitals 1999-2008). Not certified for live clinical electronic health record deployment.'
    }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#03045E' }}>
          Safety, Clinical Oversight & Responsible AI
        </Typography>
        <Typography variant="body2" sx={{ color: '#42617A' }}>
          Adherence to PRD Section 10 ethical clinical decision-support standards
        </Typography>
      </Box>

      <Alert severity="warning" sx={{ mb: 3.5, borderRadius: 2 }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          CLINICAL DECISION SUPPORT & REGULATORY DISCLAIMER
        </Typography>
        <Typography variant="caption">
          This system is an AI-assisted clinical decision-support tool. It has not undergone prospective clinical trials, medical device certification, or FDA clearance. Risk band cutoffs (High: &gt;55%, Medium: 30-55%, Low: &lt;30%) are configurable demonstration settings.
        </Typography>
      </Alert>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%', border: '1px solid #ADE8F4', borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#03045E', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <ShieldIcon sx={{ color: '#0077B6' }} /> Core Clinical Safety Principles
              </Typography>
              <Divider sx={{ mb: 2, borderColor: '#ADE8F4' }} />

              <List disablePadding>
                {principles.map((p, idx) => (
                  <ListItem key={idx} alignItems="flex-start" sx={{ px: 0, py: 1.5 }}>
                    <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}>
                      <CheckCircleIcon sx={{ color: '#0077B6', fontSize: 20 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={<Typography variant="body2" sx={{ fontWeight: 700, color: '#03045E' }}>{p.title}</Typography>}
                      secondary={<Typography variant="caption" sx={{ color: '#42617A', mt: 0.3, display: 'block' }}>{p.desc}</Typography>}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%', border: '1px solid #ADE8F4', borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#03045E', mb: 2 }}>
                Model Performance & Safeguards
              </Typography>
              <Divider sx={{ mb: 2, borderColor: '#ADE8F4' }} />

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ bgcolor: '#F3FAFD', p: 2, borderRadius: 2, border: '1px solid #ADE8F4' }}>
                  <Typography variant="overline" sx={{ fontWeight: 800, color: '#023E8A' }}>
                    DATA LEAKAGE PREVENTION
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: '0.85rem', mt: 0.5, color: '#03045E' }}>
                    Training and test splits are grouped by <code>patient_nbr</code> so multiple encounters from the same patient never leak between train and validation folds.
                  </Typography>
                </Box>

                <Box sx={{ bgcolor: '#F8FAFC', p: 2, borderRadius: 2, border: '1px solid #E2E8F0' }}>
                  <Typography variant="overline" sx={{ fontWeight: 700, color: '#64748B' }}>
                    PROBABILITY CALIBRATION
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: '0.85rem', mt: 0.5 }}>
                    Underlying logistic regression outputs are calibrated via Sigmoid scaling to ensure predicted probabilities correspond to empirical frequencies of 30-day readmissions.
                  </Typography>
                </Box>

                <Box sx={{ bgcolor: '#F8FAFC', p: 2, borderRadius: 2, border: '1px solid #E2E8F0' }}>
                  <Typography variant="overline" sx={{ fontWeight: 700, color: '#64748B' }}>
                    EVALUATION ON HELD-OUT TEST
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: '0.85rem', mt: 0.5 }}>
                    • ROC-AUC: <strong>0.6605</strong><br />
                    • PR-AUC: <strong>0.2129</strong> (baseline positive rate ~11%)<br />
                    • Evaluated on 19,802 patient records
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
