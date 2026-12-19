'use client';

import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { normalizeSaleMode } from '@/lib/pricing-helper';

/**
 * Square-corner Material Design Retail Sale / Wholesale bill-type toggle.
 * variant="onDark" for colored header banners, variant="light" for white/neutral toolbars.
 */
export function SaleModeToggle({
  value = 'RETAIL',
  onChange,
  variant = 'onDark',
  label = 'BILL TYPE:',
  sx = {},
}) {
  const active = normalizeSaleMode(value);
  const isDark = variant === 'onDark';

  const handleSelect = (nextMode) => {
    if (nextMode !== active && typeof onChange === 'function') {
      onChange(nextMode);
    }
  };

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        flexShrink: 0,
        ...sx,
      }}
    >
      {label && (
        <Typography
          component="span"
          sx={{
            fontSize: '0.72rem',
            fontWeight: 800,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: isDark ? 'rgba(255,255,255,0.9)' : '#475569',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </Typography>
      )}
      <Box
        sx={{
          display: 'inline-flex',
          border: isDark ? '1px solid rgba(255,255,255,0.55)' : '1px solid #CBD5E1',
          bgcolor: isDark ? 'rgba(0,0,0,0.18)' : '#F8FAFC',
          borderRadius: 0,
          overflow: 'hidden',
        }}
      >
        <Button
          size="small"
          type="button"
          onClick={() => handleSelect('RETAIL')}
          sx={{
            borderRadius: 0,
            minWidth: 96,
            px: 1.5,
            py: 0.5,
            fontSize: '0.76rem',
            fontWeight: 800,
            textTransform: 'none',
            boxShadow: 'none',
            bgcolor: active === 'RETAIL' ? (isDark ? '#FFFFFF' : '#1565C0') : 'transparent',
            color: active === 'RETAIL' ? (isDark ? '#0F172A' : '#FFFFFF') : (isDark ? '#FFFFFF' : '#334155'),
            '&:hover': {
              bgcolor: active === 'RETAIL' ? (isDark ? '#F1F5F9' : '#0D47A1') : (isDark ? 'rgba(255,255,255,0.14)' : '#E2E8F0'),
            },
          }}
        >
          Retail Sale
        </Button>
        <Button
          size="small"
          type="button"
          onClick={() => handleSelect('WHOLESALE')}
          sx={{
            borderRadius: 0,
            minWidth: 96,
            px: 1.5,
            py: 0.5,
            fontSize: '0.76rem',
            fontWeight: 800,
            textTransform: 'none',
            boxShadow: 'none',
            borderLeft: isDark ? '1px solid rgba(255,255,255,0.35)' : '1px solid #CBD5E1',
            bgcolor: active === 'WHOLESALE' ? '#D97706' : 'transparent',
            color: active === 'WHOLESALE' ? '#FFFFFF' : (isDark ? '#FFFFFF' : '#334155'),
            '&:hover': {
              bgcolor: active === 'WHOLESALE' ? '#B45309' : (isDark ? 'rgba(255,255,255,0.14)' : '#E2E8F0'),
            },
          }}
        >
          Wholesale
        </Button>
      </Box>
    </Box>
  );
}

export default SaleModeToggle;
