'use client';

import { Box, Typography } from '@mui/material';

/**
 * Standardized Material Design Enterprise Page Header (Strict 0px geometry).
 */
export default function ErpPageHeader({
  title,
  subtitle,
  icon: Icon,
  accentColor = '#1565C0',
  actions = null,
  sx = {},
}) {
  return (
    <Box
      sx={{
        bgcolor: '#FFFFFF',
        border: '1px solid #DCE2EA',
        borderLeft: `4px solid ${accentColor}`,
        px: { xs: 2, md: 2.5 },
        py: 1.75,
        mb: 2,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
        ...sx,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
        {Icon && (
          <Box
            sx={{
              width: 38,
              height: 38,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#F1F5F9',
              border: '1px solid #DCE2EA',
              color: accentColor,
              flexShrink: 0,
            }}
          >
            <Icon sx={{ fontSize: 20 }} size={20} />
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              fontSize: { xs: '1.05rem', md: '1.2rem' },
              color: '#0F172A',
              lineHeight: 1.25,
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="body2"
              sx={{
                color: '#64748B',
                fontSize: '0.8rem',
                mt: 0.25,
                lineHeight: 1.4,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>

      {actions && (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, flexShrink: 0 }}>
          {actions}
        </Box>
      )}
    </Box>
  );
}
