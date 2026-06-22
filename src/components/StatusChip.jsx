import { Chip } from '@mui/material';

const STATUS_MAP = {
  uploaded: { label: 'Uploaded', color: 'info' },
  processing: { label: 'Processing', color: 'warning' },
  ocr_complete: { label: 'OCR Complete', color: 'success' },
  ocr_failed: { label: 'OCR Failed', color: 'error' },
  error: { label: 'Error', color: 'error' },
};

export default function StatusChip({ status }) {
  const cfg = STATUS_MAP[status] || { label: status, color: 'default' };
  return <Chip label={cfg.label} color={cfg.color} size="small" variant="outlined" />;
}
