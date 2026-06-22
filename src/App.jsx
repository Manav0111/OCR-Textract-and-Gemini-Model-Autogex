import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';

import Layout from './components/Layout';
import EmailListPage from './pages/EmailListPage';
import EmailDetailPage from './pages/EmailDetailPage';

const theme = createTheme({
  palette: {
    primary: { main: '#1a237e', light: '#3949ab', dark: '#0d1358' },
    secondary: { main: '#6a1b9a' },
    success: { main: '#2e7d32' },
    background: { default: '#f2f4f8', paper: '#ffffff' },
    text: { primary: '#0f1117', secondary: '#5a6072' },
    divider: '#e4e7ef',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h5: { fontWeight: 800 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 700 },
  },
  shape: { borderRadius: 8 },
  shadows: [
    'none',
    '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
    '0 2px 6px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.04)',
    ...Array(22).fill('none'),
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 600, textTransform: 'none' },
        containedPrimary: {
          background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
          boxShadow: '0 2px 8px rgba(26,35,126,0.3)',
          '&:hover': { boxShadow: '0 4px 12px rgba(26,35,126,0.4)' },
        },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-child td, &:last-child th': { border: 0 },
        },
      },
    },
  },
});

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<EmailListPage />} />
            <Route path="/email/:emailId" element={<EmailDetailPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}
