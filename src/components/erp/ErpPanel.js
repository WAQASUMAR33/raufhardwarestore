'use client';

import { Box, Typography } from '@mui/material';

/**
 * Standardized Square Enterprise Panel / Card Container.
 */
export default function ErpPanel({
  title,
  subtitle,
  action = null,
  noPadding = false,
  children,
  sx = {},
}) {
  return (
    <Box
      sx={{
        bgcolor: '#FFFFFF',
        border: '1px solid #DCE2EA',
        overflow: 'hidden',
        ...sx,
      }}
    >
      {(title || action) && (
        <Box
          sx={{
            px: 2,
            py: 1.25,
            bgcolor: '#F8FAFC',
            borderBottom: '1px solid #DCE2EA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            {title && (
              <Typography sx={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A', lineHeight: 1.3 }}>
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography sx={{ fontSize: '0.75rem', color: '#64748B', mt: 0.25 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {action && <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>{action}</Box>}
        </Box>
      )}
      <Box sx={noPadding ? {} : { p: 2 }}>{children}</Box>
    </Box>
  );
}
