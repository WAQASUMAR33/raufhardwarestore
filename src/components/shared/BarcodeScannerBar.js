'use client';

import {
  Box,
  TextField,
  InputAdornment,
  Checkbox,
  FormControlLabel,
  Typography,
  Chip,
  Tooltip,
} from '@mui/material';
import { QrCodeScanner as QrCodeScannerIcon } from '@mui/icons-material';

/**
 * Compact square Material Design barcode / QR scanner input bar.
 * Designed to sit cleanly at the top of or alongside the product entry row
 * across Sales, Purchases, Quotations, Sale Returns, and Orders.
 */
export default function BarcodeScannerBar({
  scanInputRef,
  scanValue,
  setScanValue,
  onScan,
  mergeDuplicates,
  setMergeDuplicates,
  lastScanFeedback,
  placeholder = 'Scan barcode / SKU / Product ID or press F2...',
  disabled = false,
  compact = false,
}) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (scanValue && scanValue.trim()) {
        onScan(scanValue);
      }
    } else if (e.key === 'Escape') {
      setScanValue('');
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 1.25,
        px: compact ? 1 : 1.5,
        py: compact ? 0.65 : 0.85,
        mb: 1.25,
        bgcolor: '#F8FAFC',
        border: '1px solid #CBD5E1',
        borderLeft: '3px solid #1565C0',
        borderRadius: 0,
      }}
    >
      <Box sx={{ flex: '1 1 260px', minWidth: 220 }}>
        <TextField
          inputRef={scanInputRef}
          size="small"
          fullWidth
          disabled={disabled}
          value={scanValue}
          onChange={(e) => setScanValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          sx={{
            '& .MuiOutlinedInput-root': {
              height: 42,
              borderRadius: 0,
              bgcolor: '#FFFFFF',
              fontSize: '0.875rem',
              '& fieldset': { borderColor: '#CBD5E1' },
              '&:hover fieldset': { borderColor: '#1565C0' },
              '&.Mui-focused fieldset': { borderColor: '#1565C0', borderWidth: '1.5px' },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <QrCodeScannerIcon sx={{ fontSize: 18, color: '#1565C0' }} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <Chip
                  label="F2"
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    borderRadius: 0,
                    bgcolor: '#EFF6FF',
                    color: '#1565C0',
                    border: '1px solid #BFDBFE',
                    '& .MuiChip-label': { px: 0.75 },
                  }}
                />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Tooltip title="When enabled, re-scanning an item already in the table increments its Qty by +1 instead of adding a new row">
        <FormControlLabel
          sx={{
            m: 0,
            userSelect: 'none',
            '& .MuiFormControlLabel-label': {
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#334155',
              whiteSpace: 'nowrap',
            },
          }}
          control={
            <Checkbox
              size="small"
              checked={Boolean(mergeDuplicates)}
              onChange={(e) => setMergeDuplicates(e.target.checked)}
              sx={{ p: 0.5, color: '#64748B', '&.Mui-checked': { color: '#1565C0' } }}
            />
          }
          label="Merge duplicates (+1 Qty)"
        />
      </Tooltip>

      {lastScanFeedback ? (
        <Typography
          variant="caption"
          sx={{
            px: 1,
            py: 0.35,
            fontWeight: 700,
            fontSize: '0.72rem',
            borderRadius: 0,
            bgcolor: lastScanFeedback.type === 'error' ? '#FEF2F2' : '#ECFDF5',
            color: lastScanFeedback.type === 'error' ? '#B91C1C' : '#15803D',
            border: `1px solid ${lastScanFeedback.type === 'error' ? '#FECACA' : '#BBF7D0'}`,
            maxWidth: 320,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {lastScanFeedback.text}
        </Typography>
      ) : (
        <Typography
          variant="caption"
          sx={{
            color: '#64748B',
            fontSize: '0.7rem',
            display: { xs: 'none', lg: 'inline' },
            whiteSpace: 'nowrap',
          }}
        >
          USB/BT HID scanner ready · Arrow keys + Enter navigate grid
        </Typography>
      )}
    </Box>
  );
}
