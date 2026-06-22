import {
  Box,
  Chip,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  CheckCircle as CheckCircleOutlineIcon,
  Error as ErrorOutlineIcon,
  WarningAmber as WarningAmberIcon,
} from '@mui/icons-material';

const statusIcon = {
  Normal: <CheckCircleOutlineIcon fontSize="small" color="success" />,
  High: <ErrorOutlineIcon fontSize="small" color="error" />,
  Low: <ErrorOutlineIcon fontSize="small" color="error" />,
  Borderline: <WarningAmberIcon fontSize="small" color="warning" />,
};

const statusColor = {
  Normal: 'success',
  High: 'error',
  Low: 'error',
  Borderline: 'warning',
};

function MetaRow({ label, value }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 0.75 }}>
      <Typography variant="body2" color="text.secondary" sx={{ minWidth: 130 }}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={500}>
        {value}
      </Typography>
    </Box>
  );
}

export default function OcrResultPanel({ result }) {
  if (!result) return null;

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ px: 2.5, py: 2, bgcolor: '#e8f5e9', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" fontWeight={700} color="success.dark">
          OCR Extracted Data
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Verify the extracted fields against the original document
        </Typography>
      </Box>

      <Box sx={{ p: 2.5 }}>
        <Typography variant="overline" color="text.secondary" letterSpacing={1}>
          Patient Details
        </Typography>
        <Box sx={{ mt: 1, mb: 2.5 }}>
          <MetaRow label="Patient Name" value={result.patientName} />
          <MetaRow label="Date of Birth" value={result.dateOfBirth} />
          <MetaRow label="Report Date" value={result.reportDate} />
          <MetaRow label="Doctor" value={result.doctorName} />
          <MetaRow label="Lab ID" value={result.labId} />
        </Box>

        <Divider sx={{ mb: 2 }} />

        <Typography variant="overline" color="text.secondary" letterSpacing={1}>
          Test Results
        </Typography>
        <TableContainer sx={{ mt: 1 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 700, bgcolor: '#fafafa' } }}>
                <TableCell>Parameter</TableCell>
                <TableCell>Value</TableCell>
                <TableCell>Ref. Range</TableCell>
                <TableCell align="center">Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {result.tests?.map((row, i) => (
                <TableRow
                  key={i}
                  sx={{
                    bgcolor: row.status !== 'Normal' ? 'rgba(229,115,115,0.04)' : 'inherit',
                    '&:last-child td': { border: 0 },
                  }}
                >
                  <TableCell>{row.name}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={row.status !== 'Normal' ? 700 : 400}>
                      {row.value}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {row.range}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      icon={statusIcon[row.status]}
                      label={row.status}
                      color={statusColor[row.status] || 'default'}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Paper>
  );
}
