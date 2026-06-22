import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import CodeIcon from '@mui/icons-material/Code';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useState } from 'react';

function syntaxHighlight(json) {
  const str = JSON.stringify(json, null, 2);
  return str.replace(
    /("(\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    (match) => {
      let cls = 'json-number';
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? 'json-key' : 'json-string';
      } else if (/true|false/.test(match)) {
        cls = 'json-bool';
      } else if (/null/.test(match)) {
        cls = 'json-null';
      }
      return `<span class="${cls}">${match}</span>`;
    }
  );
}

const jsonStyles = `
  .json-key    { color: #79c0ff; }
  .json-string { color: #a5d6ff; }
  .json-number { color: #ffa657; }
  .json-bool   { color: #ff7b72; }
  .json-null   { color: #8b949e; }
`;

export default function JsonTerminal({ data, label = 'OCR API Response', renderBeautify }) {
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState('raw');

  const isBeautify = mode === 'beautify' && renderBeautify;

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Box
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: isBeautify ? '#e4e7ef' : '#30363d',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        transition: 'border-color 0.2s',
      }}
    >
      <style>{jsonStyles}</style>

      {/* Toolbar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 2,
          py: 1,
          bgcolor: isBeautify ? '#fff' : '#161b22',
          borderBottom: '1px solid',
          borderColor: isBeautify ? '#e4e7ef' : '#30363d',
          gap: 1,
          transition: 'background 0.2s',
        }}
      >
        {/* Traffic lights — only in raw mode */}
        {!isBeautify && (
          <Box sx={{ display: 'flex', gap: 0.75, mr: 1 }}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
              <Box key={c} sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: c }} />
            ))}
          </Box>
        )}

        <Typography
          variant="caption"
          sx={{
            fontFamily: 'monospace',
            flex: 1,
            letterSpacing: 0.5,
            color: isBeautify ? '#5a6072' : '#8b949e',
          }}
          noWrap
        >
          {label}
        </Typography>

        {/* View toggle */}
        {renderBeautify && (
          <Box
            sx={{
              display: 'flex',
              borderRadius: 1.5,
              overflow: 'hidden',
              border: '1px solid',
              borderColor: isBeautify ? '#e4e7ef' : '#30363d',
              mr: 0.5,
            }}
          >
            <Tooltip title="Raw JSON">
              <Box
                onClick={() => setMode('raw')}
                sx={{
                  px: 1.25,
                  py: 0.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  bgcolor: mode === 'raw' ? '#1a237e' : 'transparent',
                  transition: 'background 0.15s',
                  '&:hover': { bgcolor: mode === 'raw' ? '#1a237e' : (isBeautify ? '#f0f1fa' : '#30363d') },
                }}
              >
                <CodeIcon sx={{ fontSize: 13, color: mode === 'raw' ? '#fff' : (isBeautify ? '#5a6072' : '#8b949e') }} />
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    color: mode === 'raw' ? '#fff' : (isBeautify ? '#5a6072' : '#8b949e'),
                  }}
                >
                  Raw
                </Typography>
              </Box>
            </Tooltip>

            <Box sx={{ width: '1px', bgcolor: isBeautify ? '#e4e7ef' : '#30363d' }} />

            <Tooltip title="Beautify view">
              <Box
                onClick={() => setMode('beautify')}
                sx={{
                  px: 1.25,
                  py: 0.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  bgcolor: mode === 'beautify' ? '#1a237e' : 'transparent',
                  transition: 'background 0.15s',
                  '&:hover': { bgcolor: mode === 'beautify' ? '#1a237e' : (isBeautify ? '#f0f1fa' : '#30363d') },
                }}
              >
                <AutoAwesomeIcon sx={{ fontSize: 13, color: mode === 'beautify' ? '#fff' : (isBeautify ? '#5a6072' : '#8b949e') }} />
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    color: mode === 'beautify' ? '#fff' : (isBeautify ? '#5a6072' : '#8b949e'),
                  }}
                >
                  Beautify
                </Typography>
              </Box>
            </Tooltip>
          </Box>
        )}

        {/* Copy button */}
        <Tooltip title={copied ? 'Copied!' : 'Copy JSON'}>
          <IconButton
            size="small"
            onClick={handleCopy}
            sx={{
              color: isBeautify ? '#9e9e9e' : '#8b949e',
              '&:hover': { color: isBeautify ? '#1a237e' : '#e6edf3' },
            }}
          >
            {copied
              ? <CheckIcon sx={{ fontSize: 16, color: '#3fb950' }} />
              : <ContentCopyIcon sx={{ fontSize: 16 }} />}
          </IconButton>
        </Tooltip>
      </Box>

      {/* Body */}
      {isBeautify ? (
        renderBeautify()
      ) : (
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            bgcolor: '#0d1117',
            p: 2.5,
            '&::-webkit-scrollbar': { width: 6, height: 6 },
            '&::-webkit-scrollbar-track': { bgcolor: '#0d1117' },
            '&::-webkit-scrollbar-thumb': { bgcolor: '#30363d', borderRadius: 3 },
          }}
        >
          <Box
            component="pre"
            sx={{
              m: 0,
              fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
              fontSize: '0.78rem',
              lineHeight: 1.7,
              color: '#e6edf3',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
            dangerouslySetInnerHTML={{ __html: syntaxHighlight(data) }}
          />
        </Box>
      )}
    </Box>
  );
}
