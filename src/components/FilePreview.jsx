import { Box, Paper, Typography, Link } from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ImageIcon from '@mui/icons-material/Image';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

export default function FilePreview({ s3Link, fileType, fileName }) {
  const isPdf = fileType === 'pdf';

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden', borderRadius: 2 }}>
      <Box
        sx={{
          px: 2,
          py: 1.5,
          bgcolor: '#f8f9fa',
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        {isPdf ? (
          <PictureAsPdfIcon color="error" fontSize="small" />
        ) : (
          <ImageIcon color="primary" fontSize="small" />
        )}
        <Typography variant="body2" fontWeight={600} noWrap sx={{ flex: 1 }}>
          {fileName}
        </Typography>
        <Link href={s3Link} target="_blank" rel="noreferrer" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <OpenInNewIcon fontSize="small" />
          <Typography variant="caption">Open</Typography>
        </Link>
      </Box>

      <Box sx={{ bgcolor: '#1a1a2e', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 420 }}>
        {isPdf ? (
          <Box sx={{ width: '100%', height: 500 }}>
            <iframe
              src={s3Link}
              title={fileName}
              width="100%"
              height="500"
              style={{ border: 'none', display: 'block' }}
            />
          </Box>
        ) : (
          <Box
            component="img"
            src={s3Link}
            alt={fileName}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
            sx={{ maxWidth: '100%', maxHeight: 500, objectFit: 'contain', display: 'block' }}
          />
        )}
        <Box
          sx={{
            display: 'none',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            color: 'grey.500',
            py: 8,
          }}
        >
          <ImageIcon sx={{ fontSize: 48 }} />
          <Typography variant="body2">Preview not available</Typography>
        </Box>
      </Box>
    </Paper>
  );
}
