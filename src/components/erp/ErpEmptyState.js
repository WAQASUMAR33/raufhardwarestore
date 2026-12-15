'use client';

import { Box, Typography } from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

export default function ErpEmptyState({
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria.',
  icon: Icon = InboxOutlinedIcon,
  action = null,
}) {
  return (
    <Box
      sx={{
        py: 5,
        px: 2,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#F1F5F9',
          border: '1px solid #DCE2EA',
          color: '#64748B',
        }}
      >
        <Icon sx={{ fontSize: 22 }} size={22} />
      </Box>
      <Typography sx={{ fontSize: '0.9rem', fontWeight: 700, color: '#0F172A' }}>
        {title}
      </Typography>
      {description && (
        <Typography sx={{ fontSize: '0.8rem', color: '#64748B', maxWidth: 360 }}>
          {description}
        </Typography>
      )}
      {action && <Box sx={{ mt: 1 }}>{action}</Box>}
    </Box>
  );
}
