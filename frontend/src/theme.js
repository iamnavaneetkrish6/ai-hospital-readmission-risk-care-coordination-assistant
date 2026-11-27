import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#00796B', // Healthcare Teal
      light: '#48a999',
      dark: '#004c40',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#1565C0', // Clinical Navy
      light: '#5e92f3',
      dark: '#003c8f',
      contrastText: '#ffffff',
    },
    background: {
      default: '#F8FAFC',
      paper: '#FFFFFF',
    },
    error: {
      main: '#D32F2F',
      light: '#FFEBEE',
      dark: '#C62828',
    },
    warning: {
      main: '#ED6C02',
      light: '#FFF3E0',
      dark: '#E65100',
    },
    success: {
      main: '#2E7D32',
      light: '#E8F5E9',
      dark: '#1B5E20',
    },
    info: {
      main: '#0288D1',
      light: '#E1F5FE',
      dark: '#01579B',
    },
    text: {
      primary: '#1E293B',
      secondary: '#64748B',
    },
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h4: {
      fontWeight: 700,
      color: '#0F172A',
      letterSpacing: '-0.02em',
    },
    h5: {
      fontWeight: 600,
      color: '#0F172A',
      letterSpacing: '-0.01em',
    },
    h6: {
      fontWeight: 600,
      color: '#1E293B',
    },
    subtitle1: {
      fontSize: '0.95rem',
      color: '#475569',
    },
    body1: {
      fontSize: '0.925rem',
      color: '#1E293B',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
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
  },
});

export default theme;
