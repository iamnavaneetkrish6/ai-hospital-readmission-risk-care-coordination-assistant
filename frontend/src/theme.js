import { createTheme } from '@mui/material/styles';

// Palette source: https://coolors.co/palette/03045e-023e8a-0077b6-0096c7-00b4d8-48cae4-90e0ef-ade8f4-caf0f8
export const COOLORS = {
  navyDark: '#03045E',
  blueDeep: '#023E8A',
  blueClassic: '#0077B6',
  cyanPacific: '#0096C7',
  skyVivid: '#00B4D8',
  skyLight: '#48CAE4',
  cyanPale: '#90E0EF',
  iceSoft: '#ADE8F4',
  iceLightest: '#CAF0F8',
};

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0077B6', // Classic Ocean Blue
      light: '#00B4D8', // Sky Vivid
      dark: '#023E8A', // Deep Blue
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#0096C7', // Pacific Cyan
      light: '#48CAE4', // Light Sky Blue
      dark: '#03045E', // Navy Dark
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F7FAFC',
      paper: '#FFFFFF',
    },
    error: {
      main: '#EF4444',
      light: '#FEE2E2',
      dark: '#B91C1C',
    },
    warning: {
      main: '#F59E0B',
      light: '#FEF3C7',
      dark: '#B45309',
    },
    success: {
      main: '#10B981',
      light: '#D1FAE5',
      dark: '#047857',
    },
    info: {
      main: '#0096C7',
      light: '#CAF0F8',
      dark: '#023E8A',
    },
    text: {
      primary: '#03045E', // Deep Midnight Navy
      secondary: '#42617A', // Slate Blue
    },
    divider: '#ADE8F4',
  },
  typography: {
    fontFamily: '"Inter", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: {
      fontFamily: '"Inter", "Plus Jakarta Sans", sans-serif',
      fontWeight: 800,
      letterSpacing: '-0.03em',
    },
    h2: {
      fontFamily: '"Inter", "Plus Jakarta Sans", sans-serif',
      fontWeight: 800,
      letterSpacing: '-0.025em',
    },
    h3: {
      fontFamily: '"Inter", "Plus Jakarta Sans", sans-serif',
      fontWeight: 800,
      letterSpacing: '-0.02em',
    },
    h4: {
      fontFamily: '"Inter", "Plus Jakarta Sans", sans-serif',
      fontWeight: 800,
      color: '#03045E',
      letterSpacing: '-0.025em',
    },
    h5: {
      fontFamily: '"Inter", "Plus Jakarta Sans", sans-serif',
      fontWeight: 800,
      color: '#03045E',
      letterSpacing: '-0.02em',
    },
    h6: {
      fontFamily: '"Inter", "Plus Jakarta Sans", sans-serif',
      fontWeight: 700,
      color: '#03045E',
      letterSpacing: '-0.015em',
    },
    subtitle1: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.95rem',
      fontWeight: 500,
      color: '#42617A',
      lineHeight: 1.5,
      letterSpacing: '-0.01em',
    },
    subtitle2: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.875rem',
      fontWeight: 650,
      letterSpacing: '-0.01em',
    },
    body1: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.925rem',
      color: '#03045E',
      lineHeight: 1.6,
      letterSpacing: '-0.011em',
    },
    body2: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.85rem',
      color: '#42617A',
      lineHeight: 1.5,
      letterSpacing: '-0.006em',
    },
    button: {
      fontFamily: '"Inter", sans-serif',
      textTransform: 'none',
      fontWeight: 650,
      letterSpacing: '-0.01em',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 700,
          boxShadow: 'none',
          padding: '8px 18px',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            boxShadow: '0 4px 14px rgba(0, 119, 182, 0.25)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #023E8A 0%, #0077B6 100%)',
          color: '#FFFFFF',
          '&:hover': {
            background: 'linear-gradient(135deg, #03045E 0%, #023E8A 100%)',
          },
        },
        outlinedPrimary: {
          borderColor: '#90E0EF',
          color: '#0077B6',
          '&:hover': {
            borderColor: '#0077B6',
            backgroundColor: '#CAF0F8',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          border: '1px solid #D5EFF5',
          boxShadow: '0 2px 8px 0 rgba(3, 4, 94, 0.04)',
          transition: 'box-shadow 0.2s ease-in-out, border-color 0.2s ease-in-out',
          '&:hover': {
            borderColor: '#90E0EF',
            boxShadow: '0 8px 24px -4px rgba(3, 4, 94, 0.08)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 700,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid #E8F6FA',
          padding: '14px 18px',
        },
        head: {
          fontWeight: 800,
          backgroundColor: '#F3FAFD',
          color: '#023E8A',
          fontSize: '0.8rem',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          borderBottom: '2px solid #ADE8F4',
        },
      },
    },
  },
});

export default theme;
