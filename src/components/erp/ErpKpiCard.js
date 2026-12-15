'use client';

import { Box, Typography } from '@mui/material';

/**
 * Standardized Square Enterprise KPI Card (0px border-radius, crisp 1px borders).
 */
export default function ErpKpiCard({
  label,
  value,
  subtext,
  icon: Icon,
  accentColor = '#1565C0',
  accentBg = '#EBF3FC',
  onClick,
  sx = {},
}) {
  return (
    <Box
      onClick={onClick}
      sx={{
        bgcolor: '#FFFFFF',
        border: '1px solid #DCE2EA',
        borderTop: `3px solid ${accentColor}`,
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 1,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
        '&:hover': onClick ? { borderColor: accentColor, bgcolor: '#FAFCFF' } : { borderColor: '#CBD5E1' },
        ...sx,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
        <Typography
          sx={{
            fontSize: '0.725rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: '#64748B',
            lineHeight: 1.3,
          }}
        >
          {label}
        </Typography>
        {Icon && (
          <Box
            sx={{
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: accentBg,
              color: accentColor,
              flexShrink: 0,
            }}
          >
            <Icon sx={{ fontSize: 18 }} size={18} />
          </Box>
        )}
      </Box>

      <Typography
        sx={{
          fontSize: '1.375rem',
          fontWeight: 700,
          color: '#0F172A',
          lineHeight: 1.2,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </Typography>

      {subtext && (
        <Typography sx={{ fontSize: '0.75rem', color: '#64748B', lineHeight: 1.35 }}>
          {subtext}
        </Typography>
      )}
    </Box>
  );
}
