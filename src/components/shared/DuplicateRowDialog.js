'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  IconButton,
  Box,
} from '@mui/material';
import { Close as CloseIcon, ContentCopy as CopyIcon } from '@mui/icons-material';

/**
 * Compact square Material Design dialog to duplicate a grid row N times.
 * Default count = 1; pressing Enter confirms immediately.
 */
export default function DuplicateRowDialog({
  open,
  onClose,
  onConfirm,
  rowLabel = '',
}) {
  const [copies, setCopies] = useState('1');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setCopies('1');
      const t = setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
      }, 40);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [open]);

  const handleConfirm = (e) => {
    if (e) e.preventDefault();
    const num = Math.max(1, Math.min(100, parseInt(copies, 10) || 1));
    onConfirm(num);
    onClose();
  };

  return (
    <Dialog
      open={Boolean(open)}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 0,
          border: '1px solid #CBD5E1',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.16)',
        },
      }}
    >
      <DialogTitle
        sx={{
          py: 1.25,
          px: 2,
          bgcolor: '#F8FAFC',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CopyIcon sx={{ fontSize: 18, color: '#1565C0' }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Duplicate Row
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ borderRadius: 0 }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleConfirm}>
        <DialogContent sx={{ py: 2, px: 2 }}>
          {rowLabel && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                mb: 1.25,
                color: '#475569',
                fontWeight: 600,
                bgcolor: '#F1F5F9',
                px: 1,
                py: 0.5,
                borderLeft: '3px solid #1565C0',
              }}
            >
              {rowLabel}
            </Typography>
          )}
          <TextField
            inputRef={inputRef}
            fullWidth
            size="small"
            type="number"
            label="How many copies?"
            value={copies}
            onChange={(e) => setCopies(e.target.value)}
            inputProps={{ min: 1, max: 100, step: 1 }}
            helperText="Inserts cloned row(s) directly below the selected row (1–100). Press Enter to confirm."
            sx={{
              '& .MuiOutlinedInput-root': { borderRadius: 0 },
            }}
          />
        </DialogContent>

        <DialogActions
          sx={{
            px: 2,
            py: 1.25,
            bgcolor: '#F8FAFC',
            borderTop: '1px solid #E2E8F0',
          }}
        >
          <Button
            type="button"
            variant="outlined"
            size="small"
            onClick={onClose}
            sx={{ borderRadius: 0, textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="small"
            sx={{
              borderRadius: 0,
              textTransform: 'none',
              fontWeight: 700,
              bgcolor: '#1565C0',
              '&:hover': { bgcolor: '#0D47A1' },
            }}
          >
            Duplicate
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
