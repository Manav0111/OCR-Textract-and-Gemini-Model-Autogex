import { AppBar, Box, Container, Toolbar, Typography, Chip } from '@mui/material';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';
import { useNavigate } from 'react-router-dom';

export default function Layout({ children }) {
  const navigate = useNavigate();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #0d1358 0%, #1a237e 60%, #283593 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Toolbar sx={{ gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              bgcolor: 'rgba(255,255,255,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <LocalPharmacyIcon sx={{ fontSize: 20, color: '#fff' }} />
          </Box>

          <Box
            sx={{ cursor: 'pointer', flexGrow: 1 }}
            onClick={() => navigate('/')}
          >
            <Typography variant="subtitle1" fontWeight={800} letterSpacing={0.3} color="#fff" lineHeight={1.2}>
              AUTOGEX · Gmail OCR
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', letterSpacing: 0.3 }}>
              Document Intelligence Platform
            </Typography>
          </Box>

          <Chip
            label="PROTOTYPE"
            size="small"
            sx={{
              bgcolor: 'rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.6)',
              fontSize: '0.65rem',
              fontWeight: 700,
              letterSpacing: 1,
              border: '1px solid rgba(255,255,255,0.15)',
            }}
          />
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3.5, flex: 1 }}>
        {children}
      </Container>
    </Box>
  );
}
