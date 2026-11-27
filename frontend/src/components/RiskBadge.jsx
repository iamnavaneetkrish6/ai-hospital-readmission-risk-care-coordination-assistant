import React from 'react';
import { Box, Chip } from '@mui/material';

export default function RiskBadge({ riskBand, scorePercentage, size = 'medium' }) {
  let color = 'default';
  let bgColor = '#E2E8F0';
  let textColor = '#475569';
  let label = riskBand || 'UNASSESSED';

  if (riskBand === 'HIGH') {
    bgColor = '#FFEBEE';
    textColor = '#C62828';
    label = 'HIGH RISK';
  } else if (riskBand === 'MEDIUM') {
    bgColor = '#FFF3E0';
    textColor = '#E65100';
    label = 'MEDIUM RISK';
  } else if (riskBand === 'LOW') {
    bgColor = '#E8F5E9';
    textColor = '#2E7D32';
    label = 'LOW RISK';
  }

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      <Chip
        label={label}
        size={size}
        sx={{
          bgcolor: bgColor,
          color: textColor,
          fontWeight: 700,
          fontSize: size === 'small' ? '0.72rem' : '0.8rem',
          letterSpacing: '0.04em',
          border: `1px solid ${textColor}30`,
        }}
      />
      {scorePercentage != null && (
        <Box component="span" sx={{ fontSize: '0.85rem', fontWeight: 600, color: textColor }}>
          {scorePercentage}%
        </Box>
      )}
    </Box>
  );
}
