import {
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import GridViewIcon from '@mui/icons-material/GridView';
import TableChartIcon from '@mui/icons-material/TableChart';

// Normalise both flat and {fields, tables} formats
function normalise(data) {
  if (data && typeof data === 'object' && 'fields' in data) {
    return { fields: data.fields || {}, tables: data.tables || [] };
  }
  return { fields: data || {}, tables: [] };
}

// Remove columns where every cell is an empty string
function pruneColumns(rows) {
  if (!rows.length) return rows;
  const colCount = rows[0].length;
  const keep = Array.from({ length: colCount }, (_, ci) =>
    rows.some((row) => String(row[ci] ?? '').trim() !== '')
  );
  return rows.map((row) => row.filter((_, ci) => keep[ci]));
}

// Remove rows where every cell is an empty string
function pruneRows(rows) {
  return rows.filter((row) => row.some((cell) => String(cell ?? '').trim() !== ''));
}

function FieldCard({ label, value }) {
  const isLong = String(value).length > 60;
  return (
    <Box
      sx={{
        gridColumn: isLong ? '1 / -1' : undefined,
        px: 2,
        py: 1.5,
        borderRadius: 2,
        border: '1px solid',
        borderColor: '#e4e7ef',
        bgcolor: '#fff',
        transition: 'box-shadow 0.15s',
        '&:hover': { boxShadow: '0 2px 10px rgba(26,35,126,0.08)', borderColor: '#c5cae9' },
      }}
    >
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          color: '#7986cb',
          fontWeight: 700,
          letterSpacing: 0.4,
          textTransform: 'uppercase',
          fontSize: '0.65rem',
          mb: 0.5,
        }}
      >
        {label.replace(/[:\-_]+$/, '').trim()}
      </Typography>
      <Typography
        variant="body2"
        fontWeight={600}
        sx={{ color: '#0f1117', lineHeight: 1.5, wordBreak: 'break-word' }}
      >
        {value}
      </Typography>
    </Box>
  );
}

function OcrTable({ rows, index }) {
  const pruned = pruneRows(pruneColumns(rows));
  if (pruned.length < 2) return null;

  const [headerRow, ...bodyRows] = pruned;

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
        <TableChartIcon sx={{ fontSize: 16, color: '#3949ab' }} />
        <Typography variant="caption" fontWeight={700} color="#3949ab" letterSpacing={0.5} textTransform="uppercase">
          Table {index + 1}
        </Typography>
        <Chip
          label={`${bodyRows.length} rows`}
          size="small"
          sx={{ height: 18, fontSize: '0.6rem', bgcolor: '#e8eaf6', color: '#3949ab', fontWeight: 700 }}
        />
      </Box>

      <Paper
        elevation={0}
        sx={{ borderRadius: 2, overflow: 'hidden', border: '1px solid #e4e7ef' }}
      >
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow
                sx={{
                  background: 'linear-gradient(135deg, #0d1358 0%, #1a237e 100%)',
                  '& th': {
                    color: 'rgba(255,255,255,0.9)',
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    letterSpacing: 0.4,
                    borderBottom: 'none',
                    py: 1.25,
                    whiteSpace: 'nowrap',
                  },
                }}
              >
                {headerRow.map((cell, ci) => (
                  <TableCell key={ci}>{String(cell ?? '').trim() || '—'}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {bodyRows.map((row, ri) => (
                <TableRow
                  key={ri}
                  sx={{
                    bgcolor: ri % 2 === 0 ? '#fff' : '#f8f9fb',
                    '&:last-child td': { borderBottom: 'none' },
                    '&:hover': { bgcolor: '#f0f1fa' },
                  }}
                >
                  {row.map((cell, ci) => (
                    <TableCell
                      key={ci}
                      sx={{
                        fontSize: '0.78rem',
                        color: String(cell ?? '').trim() ? '#0f1117' : '#bdbdbd',
                        py: 1,
                      }}
                    >
                      {String(cell ?? '').trim() || '—'}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}

export default function OcrBeautifyView({ data }) {
  const { fields, tables } = normalise(data);

  const fieldEntries = Object.entries(fields).filter(
    ([, v]) => String(v ?? '').trim() !== ''
  );

  const hasTables = tables.length > 0;

  return (
    <Box
      sx={{
        height: '100%',
        overflow: 'auto',
        bgcolor: '#f4f6f9',
        p: 2.5,
        '&::-webkit-scrollbar': { width: 6 },
        '&::-webkit-scrollbar-track': { bgcolor: '#f4f6f9' },
        '&::-webkit-scrollbar-thumb': { bgcolor: '#c5cae9', borderRadius: 3 },
      }}
    >
      {/* Fields */}
      {fieldEntries.length > 0 && (
        <Box sx={{ mb: hasTables ? 3 : 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <GridViewIcon sx={{ fontSize: 16, color: '#3949ab' }} />
            <Typography variant="caption" fontWeight={700} color="#3949ab" letterSpacing={0.5} textTransform="uppercase">
              Extracted Fields
            </Typography>
            <Chip
              label={`${fieldEntries.length} fields`}
              size="small"
              sx={{ height: 18, fontSize: '0.6rem', bgcolor: '#e8eaf6', color: '#3949ab', fontWeight: 700 }}
            />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 1.25,
            }}
          >
            {fieldEntries.map(([key, value]) => (
              <FieldCard key={key} label={key} value={String(value)} />
            ))}
          </Box>
        </Box>
      )}

      {/* Tables */}
      {hasTables &&
        tables.map((tableRows, i) => (
          <OcrTable key={i} rows={tableRows} index={i} />
        ))}

      {fieldEntries.length === 0 && !hasTables && (
        <Box sx={{ textAlign: 'center', py: 8, color: 'text.disabled' }}>
          <Typography variant="body2">No extracted data to display</Typography>
        </Box>
      )}
    </Box>
  );
}
