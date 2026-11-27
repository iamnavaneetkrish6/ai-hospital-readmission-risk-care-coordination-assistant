import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0284C7', // Healthray Vibrant Medical Cyan/Blue
      light: '#38BDF8',
      dark: '#0369A1',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#0F766E', // Deep Clinical Teal
      light: '#14B8A6',
      dark: '#115E59',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F8FAFC', // Ultra-clean clinical slate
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
      main: '#3B82F6',
      light: '#DBEAFE',
      dark: '#1D4ED8',
    },
    text: {
      primary: '#0F172A', // Slate 900
      secondary: '#64748B', // Slate 500
    },
    divider: '#E2E8F0',
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h4: {
      fontWeight: 800,
      color: '#0F172A',
      letterSpacing: '-0.025em',
    },
    h5: {
      fontWeight: 700,
      color: '#0F172A',
      letterSpacing: '-0.02em',
    },
    h6: {
      fontWeight: 700,
      color: '#0F172A',
      letterSpacing: '-0.015em',
    },
    subtitle1: {
      fontSize: '0.95rem',
      color: '#475569',
      lineHeight: 1.5,
    },
    body1: {
      fontSize: '0.925rem',
      color: '#1E293B',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.85rem',
      color: '#64748B',
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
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
          fontWeight: 600,
          boxShadow: 'none',
          padding: '8px 18px',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(2, 132, 199, 0.15)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #0369A1 0%, #075985 100%)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.04)',
          transition: 'box-shadow 0.2s ease-in-out, border-color 0.2s ease-in-out',
          '&:hover': {
            borderColor: '#CBD5E1',
            boxShadow: '0 8px 24px -4px rgba(15, 23, 42, 0.07)',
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
          fontWeight: 600,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid #F1F5F9',
          padding: '14px 18px',
        },
        head: {
          fontWeight: 700,
          backgroundColor: '#F8FAFC',
          color: '#475569',
          fontSize: '0.8rem',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        },
      },
    },
  },
});

export default theme;
