import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ImageIcon from '@mui/icons-material/Image';

export default function PreviewModal({ open, onClose, email }) {
  if (!email) return null;
  const isPdf = email.fileType === 'pdf';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3, overflow: 'hidden' } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2.5,
          py: 1.75,
          background: 'linear-gradient(135deg, #0d1358 0%, #1a237e 60%, #283593 100%)',
        }}
      >
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1.5,
            bgcolor: 'rgba(255,255,255,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {isPdf ? (
            <PictureAsPdfIcon sx={{ color: '#ffcdd2', fontSize: 18 }} />
          ) : (
            <ImageIcon sx={{ color: '#bbdefb', fontSize: 18 }} />
          )}
        </Box>
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ color: '#fff' }}>
            {email.fileName}
          </Typography>
          <Typography variant="caption" noWrap sx={{ color: 'rgba(255,255,255,0.5)' }}>
            {email.subject}
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            color: 'rgba(255,255,255,0.6)',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.1)', color: '#fff' },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          p: 0,
          bgcolor: '#f8f9fc',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          minHeight: 520,
        }}
      >
        {isPdf ? (
          <Box sx={{ width: '100%', height: 640 }}>
            <iframe
              src={email.s3Link}
              title={email.fileName}
              width="100%"
              height="640"
              style={{ border: 'none', display: 'block' }}
            />
          </Box>
        ) : (
          <Box
            component="img"
            src={email.s3Link}
            alt={email.fileName}
            sx={{
              maxWidth: '100%',
              maxHeight: 640,
              objectFit: 'contain',
              display: 'block',
              p: 2,
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
