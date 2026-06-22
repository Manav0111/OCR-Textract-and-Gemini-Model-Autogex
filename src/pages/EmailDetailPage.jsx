import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  LinearProgress,
  Paper,
  Skeleton,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ImageIcon from '@mui/icons-material/Image';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AlternateEmailIcon from '@mui/icons-material/AlternateEmail';
import dayjs from 'dayjs';

import { fetchEmailById, runOcr } from '../services/api';
import JsonTerminal from '../components/JsonTerminal';
import OcrBeautifyView from '../components/OcrBeautifyView';

const PREVIEW_HEIGHT = 640;

function MetaBadge({ icon, label, value }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <Box sx={{ color: 'text.disabled', display: 'flex' }}>{icon}</Box>
      <Typography variant="caption" color="text.secondary">{label}:</Typography>
      <Typography variant="caption" fontWeight={600} color="text.primary" noWrap sx={{ maxWidth: 280 }}>
        {value}
      </Typography>
    </Box>
  );
}

function DocumentPreview({ email }) {
  const isPdf = email.fileType === 'pdf';

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 2.5,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        height: PREVIEW_HEIGHT,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Toolbar — brand gradient, matches app bar */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          background: 'linear-gradient(135deg, #0d1358 0%, #1a237e 60%, #283593 100%)',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', gap: 0.75 }}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <Box key={c} sx={{ width: 11, height: 11, borderRadius: '50%', bgcolor: c }} />
          ))}
        </Box>
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          {isPdf ? (
            <PictureAsPdfIcon sx={{ color: '#ffcdd2', fontSize: 15 }} />
          ) : (
            <ImageIcon sx={{ color: '#bbdefb', fontSize: 15 }} />
          )}
          <Typography
            variant="caption"
            noWrap
            sx={{ color: 'rgba(255,255,255,0.65)', fontFamily: 'monospace', letterSpacing: 0.3 }}
          >
            {email.fileName}
          </Typography>
        </Box>
      </Box>

      {/* Document body */}
      <Box
        sx={{
          flex: 1,
          bgcolor: '#f8f9fc',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        {isPdf ? (
          <iframe
            src={email.s3Link}
            title={email.fileName}
            width="100%"
            height="100%"
            style={{ border: 'none', display: 'block' }}
          />
        ) : (
          <Box
            component="img"
            src={email.s3Link}
            alt={email.fileName}
            sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', p: 1.5 }}
          />
        )}
      </Box>
    </Paper>
  );
}

export default function EmailDetailPage() {
  const { emailId } = useParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ocrRunning, setOcrRunning] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetchEmailById(decodeURIComponent(emailId));
        setEmail(res.data);
      } catch {
        setError('Email not found.');
      } finally {
        setLoading(false);
      }
    })();
  }, [emailId]);

  const handleRunOcr = async () => {
    setOcrRunning(true);
    setError(null);
    try {
      const res = await runOcr(email.id, email.messageId);
      setEmail((prev) => ({ ...prev, status: 'ocr_complete', ocrResult: res.data }));
    } catch {
      setError('OCR failed. Please try again.');
    } finally {
      setOcrRunning(false);
    }
  };

  if (loading) {
    return (
      <Box>
        <Skeleton variant="text" width={180} height={36} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={80} sx={{ mb: 2.5, borderRadius: 2.5 }} />
        <Grid container spacing={2} sx={{ width: '100%', m: 0 }}>
          <Grid item xs={6} sx={{ pl: '0 !important', pt: '0 !important' }}>
            <Skeleton variant="rounded" height={PREVIEW_HEIGHT} sx={{ borderRadius: 2.5 }} />
          </Grid>
          <Grid item xs={6} sx={{ pt: '0 !important' }}>
            <Skeleton variant="rounded" height={PREVIEW_HEIGHT} sx={{ borderRadius: 2.5 }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  if (error && !email) {
    return (
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')} sx={{ mb: 2 }}>
          Back to list
        </Button>
        <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Breadcrumb */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          variant="outlined"
          size="small"
          sx={{ borderRadius: 2, fontWeight: 600, borderColor: 'divider' }}
        >
          All Emails
        </Button>
        <Typography color="text.disabled" sx={{ fontSize: 18, lineHeight: 1 }}>›</Typography>
        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 520 }}>
          {email?.subject}
        </Typography>
      </Box>

      {/* Meta strip */}
      <Paper
        elevation={0}
        sx={{
          px: 2.5,
          py: 2,
          borderRadius: 2.5,
          mb: 2.5,
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={800} noWrap letterSpacing={-0.2}>
            {email?.subject}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2.5, mt: 0.75, flexWrap: 'wrap' }}>
            <MetaBadge
              icon={<AlternateEmailIcon sx={{ fontSize: 14 }} />}
              label="From"
              value={email?.fromEmail}
            />
            <MetaBadge
              icon={<CalendarTodayIcon sx={{ fontSize: 14 }} />}
              label="Received"
              value={dayjs.unix(email?.createdOn).format('DD MMM YYYY · hh:mm A')}
            />
            <MetaBadge
              icon={<Typography component="span" sx={{ fontFamily: 'monospace', fontSize: 11, color: 'text.disabled', lineHeight: 1 }}>#</Typography>}
              label="ID"
              value={email?.messageId}
            />
          </Box>
        </Box>

        {/* OCR action */}
        <Box sx={{ flexShrink: 0 }}>
          {email?.status === 'ocr_complete' ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'success.main' }}>
              <CheckCircleIcon sx={{ fontSize: 18 }} />
              <Typography variant="body2" fontWeight={700}>OCR Complete</Typography>
            </Box>
          ) : (
            <Button
              variant="contained"
              size="small"
              startIcon={ocrRunning ? <CircularProgress size={14} color="inherit" /> : <DocumentScannerIcon />}
              onClick={handleRunOcr}
              disabled={ocrRunning}
              sx={{ fontWeight: 700, borderRadius: 2, px: 2.5, py: 0.9 }}
            >
              {ocrRunning ? 'Running OCR…' : 'Run OCR'}
            </Button>
          )}
        </Box>
      </Paper>

      {/* Progress bar */}
      {ocrRunning && (
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Extracting structured data from document…
            </Typography>
            <Typography variant="caption" color="text.secondary">Please wait</Typography>
          </Box>
          <LinearProgress color="secondary" sx={{ borderRadius: 4, height: 3 }} />
        </Box>
      )}

      {error && email && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>
      )}

      {/* Column labels */}
      <Box sx={{ display: 'flex', mb: 1, gap: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="overline" color="text.disabled" letterSpacing={1.5} fontSize="0.67rem">
            Original Document
          </Typography>
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="overline" color="text.disabled" letterSpacing={1.5} fontSize="0.67rem">
            {email?.ocrResult ? 'OCR API Response' : 'OCR Result'}
          </Typography>
        </Box>
      </Box>

      {/* 50 / 50 — full width, no responsive stacking */}
      <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'flex-start' }}>
        {/* LEFT */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {email && <DocumentPreview email={email} />}
        </Box>

        {/* RIGHT */}
        <Box sx={{ flex: 1, minWidth: 0, height: PREVIEW_HEIGHT }}>
          {email?.ocrResult ? (
            <JsonTerminal
              data={email.ocrResult}
              label={`ocr_result · ${email.messageId}`}
              renderBeautify={() => <OcrBeautifyView data={email.ocrResult} />}
            />
          ) : (
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                borderRadius: 2.5,
                border: '2px dashed',
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                bgcolor: '#fafbfc',
              }}
            >
              {ocrRunning ? (
                <>
                  <CircularProgress size={40} color="secondary" thickness={3} />
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Extracting data…
                  </Typography>
                </>
              ) : (
                <>
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, #0d1358 0%, #1a237e 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 14px rgba(26,35,126,0.25)',
                    }}
                  >
                    <DocumentScannerIcon sx={{ fontSize: 32, color: '#fff' }} />
                  </Box>
                  <Box sx={{ textAlign: 'center', px: 3 }}>
                    <Typography variant="body1" fontWeight={700} gutterBottom>
                      No OCR result yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Click Run OCR to extract structured data. The raw JSON response will appear here.
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    startIcon={<DocumentScannerIcon />}
                    onClick={handleRunOcr}
                    sx={{ fontWeight: 700, borderRadius: 2 }}
                  >
                    Run OCR
                  </Button>
                </>
              )}
            </Paper>
          )}
        </Box>
      </Box>
    </Box>
  );
}
