'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

/**
 * Inline field label header pairing a field label with a compact "+ Add ..."
 * quick-add modal trigger and an external "... Page ↗" link that always opens
 * in a new tab (so unsaved transaction rows are never lost).
 */
export default function QuickAddFieldLinks({
  label,
  required = false,
  addText,
  onAddClick,
  pageText,
  pageHref,
  extraRight = null,
  sx = {},
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1,
        mb: 0.5,
        flexWrap: 'wrap',
        ...sx,
      }}
    >
      <Typography
        component="span"
        sx={{
          fontSize: '0.7rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#334155',
          lineHeight: 1.2,
        }}
      >
        {label}
        {required && (
          <Box component="span" sx={{ color: '#C62828', ml: 0.3 }}>
            *
          </Box>
        )}
      </Typography>

      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
        {addText && onAddClick && (
          <Box
            component="button"
            type="button"
            onClick={onAddClick}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.25,
              px: 0.6,
              py: 0.15,
              border: '1px solid #BFDBFE',
              bgcolor: '#EFF6FF',
              color: '#1565C0',
              fontSize: '0.68rem',
              fontWeight: 700,
              lineHeight: 1.25,
              borderRadius: 0,
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'background-color 120ms ease, border-color 120ms ease, color 120ms ease',
              '&:hover': {
                bgcolor: '#1565C0',
                borderColor: '#1565C0',
                color: '#FFFFFF',
              },
            }}
          >
            <AddIcon sx={{ fontSize: 12 }} />
            <span>{addText}</span>
          </Box>
        )}

        {addText && onAddClick && pageText && pageHref && (
          <Box component="span" sx={{ color: '#CBD5E1', fontSize: '0.7rem', userSelect: 'none' }}>
            |
          </Box>
        )}

        {pageText && pageHref && (
          <Box
            component="a"
            href={pageHref}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${pageText} in a new tab`}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.3,
              fontSize: '0.68rem',
              fontWeight: 600,
              color: '#64748B',
              textDecoration: 'none',
              lineHeight: 1.25,
              borderRadius: 0,
              transition: 'color 120ms ease',
              '&:hover': {
                color: '#1565C0',
                textDecoration: 'underline',
              },
            }}
          >
            <span>{pageText}</span>
            <OpenInNewIcon sx={{ fontSize: 11 }} />
          </Box>
        )}

        {extraRight}
      </Box>
    </Box>
  );
}
