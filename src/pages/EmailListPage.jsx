import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Chip,
  IconButton,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ImageIcon from '@mui/icons-material/Image';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import RemoveIcon from '@mui/icons-material/Remove';
import FilterListIcon from '@mui/icons-material/FilterList';
import { EmailOutlined as MailOutlineIcon } from '@mui/icons-material';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

import { fetchEmails } from '../services/api';
import PreviewModal from '../components/PreviewModal';

dayjs.extend(relativeTime);

// Derive a normalised OCR type key for filtering
function getOcrTypeKey(email) {
  const type = (email.ocrType || '').toLowerCase();
  const model = (email.ocrModel || '').toLowerCase();
  if (type) return type;
  if (model.includes('gemini')) return 'gemini';
  if (model.includes('textract')) return 'textract';
  if (model) return model;
  return 'none';
}

const TYPE_LABELS = {
  all: 'All',
  gemini: 'Gemini',
  textract: 'Textract',
  none: 'No OCR Type',
};

const TYPE_COLORS = {
  gemini:   { bg: '#e8f5e9', border: '#a5d6a7', text: '#2e7d32' },
  textract: { bg: '#e3f2fd', border: '#90caf9', text: '#1565c0' },
  none:     { bg: '#f5f5f5', border: '#e0e0e0', text: '#757575' },
};

export default function EmailListPage() {
  const navigate = useNavigate();

  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [previewEmail, setPreviewEmail] = useState(null);
  const [ocrTypeFilter, setOcrTypeFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchEmails();
      setEmails(res.data);
    } catch {
      setError('Failed to load emails. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Unique OCR types present in the data, sorted
  const ocrTypeOptions = useMemo(() => {
    const types = new Set(emails.map(getOcrTypeKey));
    const sorted = Array.from(types).sort((a, b) => {
      if (a === 'none') return 1;
      if (b === 'none') return -1;
      return a.localeCompare(b);
    });
    return ['all', ...sorted];
  }, [emails]);

  // Counts per type for the badges
  const typeCounts = useMemo(() => {
    const counts = { all: emails.length };
    emails.forEach((e) => {
      const k = getOcrTypeKey(e);
      counts[k] = (counts[k] || 0) + 1;
    });
    return counts;
  }, [emails]);

  const filtered = useMemo(() =>
    ocrTypeFilter === 'all'
      ? emails
      : emails.filter((e) => getOcrTypeKey(e) === ocrTypeFilter),
    [emails, ocrTypeFilter]
  );

  const displayed = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleFilterChange = (key) => {
    setOcrTypeFilter(key);
    setPage(0);
  };

  return (
    <Box>
      {/* Page header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} letterSpacing={-0.3}>
            Scanned Documents
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Emails with attachments received via Gmail scanner · auto-polled every 5 min
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <span>
            <IconButton
              onClick={load}
              disabled={loading}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.paper',
              }}
            >
              <RefreshIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>}

      {/* Stat + OCR Type filter row */}
      {!loading && !error && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          {/* Total stat card */}
          <Paper
            elevation={0}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              px: 2.5,
              py: 1.75,
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #0d1358 0%, #1a237e 60%, #283593 100%)',
              boxShadow: '0 4px 16px rgba(26,35,126,0.25)',
              flexShrink: 0,
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: 'rgba(255,255,255,0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MailOutlineIcon sx={{ color: '#fff', fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={900} sx={{ color: '#fff', lineHeight: 1 }}>
                {emails.length}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>
                Total Emails
              </Typography>
            </Box>
          </Paper>

          {/* Divider */}
          <Box sx={{ width: '1px', height: 48, bgcolor: 'divider', flexShrink: 0 }} />

          {/* OCR Type filter */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
              <FilterListIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption" fontWeight={700} letterSpacing={0.5} textTransform="uppercase">
                OCR Type
              </Typography>
            </Box>

            {ocrTypeOptions.map((key) => {
              const isActive = ocrTypeFilter === key;
              const c = TYPE_COLORS[key];
              const count = typeCounts[key] || 0;

              return (
                <Box
                  key={key}
                  onClick={() => handleFilterChange(key)}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.5,
                    py: 0.6,
                    borderRadius: 2,
                    cursor: 'pointer',
                    border: '1.5px solid',
                    transition: 'all 0.15s',
                    userSelect: 'none',
                    ...(isActive
                      ? {
                          background: 'linear-gradient(135deg, #0d1358 0%, #1a237e 100%)',
                          borderColor: '#1a237e',
                          boxShadow: '0 2px 8px rgba(26,35,126,0.25)',
                        }
                      : {
                          bgcolor: c ? c.bg : '#f4f6f9',
                          borderColor: c ? c.border : '#e4e7ef',
                          '&:hover': {
                            borderColor: '#1a237e',
                            bgcolor: '#e8eaf6',
                          },
                        }),
                  }}
                >
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    sx={{
                      color: isActive ? '#fff' : (c ? c.text : '#5a6072'),
                      fontSize: '0.72rem',
                      letterSpacing: 0.3,
                    }}
                  >
                    {TYPE_LABELS[key] || key.charAt(0).toUpperCase() + key.slice(1)}
                  </Typography>
                  <Chip
                    label={count}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      bgcolor: isActive ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.07)',
                      color: isActive ? '#fff' : 'text.secondary',
                      '& .MuiChip-label': { px: 0.75 },
                    }}
                  />
                </Box>
              );
            })}
          </Box>
        </Box>
      )}

      {/* Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 2.5,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  bgcolor: '#f8f9fb',
                  '& th': {
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    color: 'text.secondary',
                    borderBottom: '2px solid',
                    borderColor: 'divider',
                    py: 1.5,
                  },
                }}
              >
                <TableCell width={48}>Type</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>From</TableCell>
                <TableCell>File</TableCell>
                <TableCell>Received</TableCell>
                <TableCell align="center">OCR Type</TableCell>
                <TableCell align="center">Model</TableCell>
                <TableCell align="center">OCR Result</TableCell>
                <TableCell align="center" width={64}>Preview</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 9 }).map((__, j) => (
                        <TableCell key={j} sx={{ py: 1.75 }}>
                          <Skeleton variant="text" width={j === 0 ? 20 : '75%'} height={18} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                : displayed.map((email) => (
                    <TableRow
                      key={email.id}
                      hover
                      sx={{
                        cursor: 'pointer',
                        transition: 'background 0.15s',
                        '&:last-child td': { border: 0 },
                        '&:hover': { bgcolor: '#f5f7ff' },
                      }}
                      onClick={() => navigate(`/email/${encodeURIComponent(email.id)}`)}
                    >
                      <TableCell>
                        {email.fileType === 'pdf' ? (
                          <Box sx={{ width: 32, height: 32, borderRadius: 1.5, bgcolor: '#fff1f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <PictureAsPdfIcon sx={{ color: '#d32f2f', fontSize: 18 }} />
                          </Box>
                        ) : (
                          <Box sx={{ width: 32, height: 32, borderRadius: 1.5, bgcolor: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ImageIcon sx={{ color: '#1565c0', fontSize: 18 }} />
                          </Box>
                        )}
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 300 }}>
                          {email.subject}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 220 }}>
                          {email.fromEmail}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 200, fontFamily: 'monospace', fontSize: '0.78rem', color: 'text.secondary' }}>
                          {email.fileName}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Tooltip title={dayjs.unix(email.createdOn).format('DD MMM YYYY, hh:mm A')}>
                          <Typography variant="body2" color="text.secondary">
                            {dayjs.unix(email.createdOn).fromNow()}
                          </Typography>
                        </Tooltip>
                      </TableCell>

                      {/* OCR Type */}
                      <TableCell align="center">
                        {(() => {
                          const key = getOcrTypeKey(email);
                          if (key === 'none') return <RemoveIcon sx={{ fontSize: 14, color: 'text.disabled' }} />;
                          const c = TYPE_COLORS[key];
                          return (
                            <Box sx={{ display: 'inline-flex', alignItems: 'center', px: 1, py: 0.3, borderRadius: 1, bgcolor: c ? c.bg : '#e8eaf6', border: '1px solid', borderColor: c ? c.border : '#c5cae9' }}>
                              <Typography variant="caption" fontWeight={700} sx={{ color: c ? c.text : '#1a237e', fontSize: '0.68rem', letterSpacing: 0.3 }}>
                                {key.toUpperCase()}
                              </Typography>
                            </Box>
                          );
                        })()}
                      </TableCell>

                      {/* Model */}
                      <TableCell align="center">
                        {email.ocrModel ? (
                          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontSize: '0.7rem', fontWeight: 600, color: '#5a6072', bgcolor: '#f4f6f9', border: '1px solid #e4e7ef', borderRadius: 1, px: 0.75, py: 0.25, display: 'inline-block', whiteSpace: 'nowrap' }}>
                            {email.ocrModel}
                          </Typography>
                        ) : (
                          <RemoveIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                        )}
                      </TableCell>

                      {/* OCR Result */}
                      <TableCell align="center">
                        {email.ocrResult ? (
                          <Tooltip title="OCR result available">
                            <CheckCircleIcon sx={{ fontSize: 18, color: '#2e7d32' }} />
                          </Tooltip>
                        ) : email.status === 'ocr_failed' ? (
                          <Tooltip title="OCR failed">
                            <CancelIcon sx={{ fontSize: 18, color: '#c62828' }} />
                          </Tooltip>
                        ) : (
                          <RemoveIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                        )}
                      </TableCell>

                      {/* Preview */}
                      <TableCell align="center">
                        <Tooltip title="Preview file">
                          <IconButton
                            size="small"
                            onClick={(e) => { e.stopPropagation(); setPreviewEmail(email); }}
                            sx={{
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 1.5,
                              color: 'text.secondary',
                              '&:hover': { bgcolor: '#e8f0fe', borderColor: '#1565c0', color: '#1565c0' },
                            }}
                          >
                            <VisibilityIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </TableContainer>

        {!loading && filtered.length === 0 && !error && (
          <Box sx={{ py: 10, textAlign: 'center' }}>
            <DocumentScannerIcon sx={{ fontSize: 52, color: 'text.disabled', mb: 1.5 }} />
            <Typography variant="body1" color="text.secondary" fontWeight={500}>
              No emails match this filter
            </Typography>
            <Typography variant="body2" color="text.disabled" mt={0.5}>
              Try selecting a different OCR type
            </Typography>
          </Box>
        )}

        <Box sx={{ borderTop: '1px solid', borderColor: 'divider', bgcolor: '#fafafa' }}>
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
            rowsPerPageOptions={[5, 10, 25]}
          />
        </Box>
      </Paper>

      <PreviewModal
        open={Boolean(previewEmail)}
        onClose={() => setPreviewEmail(null)}
        email={previewEmail}
      />
    </Box>
  );
}
