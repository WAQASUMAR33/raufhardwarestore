'use client';

import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  IconButton,
  Button,
  Alert,
  CircularProgress,
  Snackbar,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

/**
 * Centralized Material Design 3 Enterprise Form Dialog Wrapper.
 * Strict 0px border-radius, consistent header/actions, duplicate-submission lock,
 * inline error alert, and responsive dimensions.
 */
export default function ReusableFormDialog({
  open,
  onClose,
  title,
  subtitle = '',
  icon: Icon = null,
  maxWidth = 'sm',
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  loading = false,
  error = '',
  onClearError,
  onSubmit,
  formId,
  headerActions = null,
  footerLink = null,
  successMessage = '',
  onClearSuccess,
  children,
}) {
  const handleClose = (_, reason) => {
    if (loading) return;
    if (reason === 'backdropClick' && loading) return;
    onClose?.();
  };

  return (
    <>
      <Dialog
        open={Boolean(open)}
        onClose={handleClose}
        maxWidth={maxWidth}
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 0,
            border: '1px solid #CBD5E1',
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.18)',
            overflow: 'hidden',
          },
        }}
      >
        <DialogTitle
          component="div"
          sx={{
            bgcolor: '#1565C0',
            color: '#FFFFFF',
            px: 2.5,
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            borderBottom: '1px solid #0D47A1',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
            {Icon && (
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: 'rgba(255,255,255,0.16)',
                  border: '1px solid rgba(255,255,255,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon sx={{ fontSize: 18, color: '#FFFFFF' }} />
              </Box>
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: '0.975rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25 }}>
                {title}
              </Typography>
              {subtitle && (
                <Typography sx={{ fontSize: '0.725rem', color: 'rgba(255,255,255,0.85)', mt: 0.15 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            {headerActions}
            <IconButton
              size="small"
              onClick={() => !loading && onClose?.()}
              disabled={loading}
              aria-label="Close dialog"
              sx={{
                color: '#FFFFFF',
                bgcolor: 'rgba(255,255,255,0.12)',
                borderRadius: 0,
                p: 0.65,
                '&:hover': { bgcolor: 'rgba(255,255,255,0.24)' },
              }}
            >
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent
          sx={{
            p: { xs: 2, sm: 2.5 },
            bgcolor: '#FFFFFF',
            '&.MuiDialogContent-root': { pt: { xs: 2, sm: 2.5 } },
          }}
        >
          {error && (
            <Alert
              severity="error"
              onClose={onClearError}
              sx={{ mb: 2, borderRadius: 0 }}
            >
              {error}
            </Alert>
          )}
          {children}
        </DialogContent>

        <DialogActions
          sx={{
            px: 2.5,
            py: 1.5,
            bgcolor: '#F8FAFC',
            borderTop: '1px solid #DCE2EA',
            gap: 1,
            justifyContent: footerLink?.href ? 'space-between' : 'flex-end',
            flexWrap: 'wrap',
          }}
        >
          {footerLink?.href && (
            <Box
              component="a"
              href={footerLink.href}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#64748B',
                textDecoration: 'none',
                px: 0.75,
                py: 0.4,
                border: '1px solid transparent',
                borderRadius: 0,
                transition: 'color 120ms ease, border-color 120ms ease, background-color 120ms ease',
                '&:hover': {
                  color: '#1565C0',
                  bgcolor: '#EFF6FF',
                  borderColor: '#BFDBFE',
                },
              }}
            >
              <span>{footerLink.label || 'Open Management Page'}</span>
              <OpenInNewIcon sx={{ fontSize: 13 }} />
            </Box>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
            <Button
              type="button"
              variant="outlined"
              onClick={() => !loading && onClose?.()}
              disabled={loading}
              sx={{
                borderRadius: 0,
                color: '#475569',
                borderColor: '#CBD5E1',
                '&:hover': { borderColor: '#64748B', bgcolor: '#F1F5F9' },
              }}
            >
              {cancelLabel}
            </Button>
            <Button
              type={formId ? 'submit' : 'button'}
              form={formId || undefined}
              onClick={formId ? undefined : onSubmit}
              variant="contained"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={15} color="inherit" /> : <SaveIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: 0,
                bgcolor: '#1565C0',
                minWidth: 120,
                '&:hover': { bgcolor: '#0D47A1' },
              }}
            >
              {loading ? 'Saving...' : submitLabel}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={3000}
        onClose={onClearSuccess}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="success" onClose={onClearSuccess} sx={{ borderRadius: 0 }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </>
  );
}
