'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import { useBranding } from '@/app/providers/branding-provider';
import { normalizeBranding } from '@/lib/branding';

/**
 * Reusable Receipt Header component populated live from Business Branding DB.
 * Used across Sale, Sale Return, Order, Quotation, Purchase, and Debit/Credit Payment receipts.
 */
export function ReceiptBrandingHeader({
  branding: brandingProp = null,
  variant = 'a4', // 'a4' | 'thermal'
  docTitle = '',
  docBadgeColor = '#0F172A',
  showUrdu = true,
  sx = {},
}) {
  const ctx = useBranding();
  const b = normalizeBranding(brandingProp || ctx?.branding);
  const isThermal = variant === 'thermal';

  const metaParts = [];
  if (b.email) metaParts.push(b.email);
  if (b.website) metaParts.push(b.website);
  if (b.ntn_no) metaParts.push(`NTN: ${b.ntn_no}`);
  if (b.strn_no) metaParts.push(`STRN: ${b.strn_no}`);

  return (
    <Box sx={{ textAlign: 'center', ...sx }}>
      {b.logo_url && (
        <Box sx={{ mb: isThermal ? 0.5 : 0.75, display: 'flex', justifyContent: 'center' }}>
          <Box
            component="img"
            src={b.logo_url}
            alt={b.title}
            sx={{
              maxHeight: isThermal ? 44 : 62,
              maxWidth: isThermal ? 130 : 200,
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </Box>
      )}

      <Typography
        component="div"
        sx={{
          fontSize: isThermal ? '15px' : '1.35rem',
          fontWeight: 800,
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
          color: '#0F172A',
          lineHeight: 1.25,
        }}
      >
        {b.title}
      </Typography>

      {showUrdu && b.title_urdu && (
        <Typography
          component="div"
          className="nastaliq-text"
          sx={{
            fontSize: isThermal ? '16px' : '1.45rem',
            fontWeight: 800,
            direction: 'rtl',
            color: '#0F172A',
            lineHeight: 1.55,
            mt: 0.2,
          }}
        >
          {b.title_urdu}
        </Typography>
      )}

      {b.subtitle && (
        <Typography
          component="div"
          sx={{
            fontSize: isThermal ? '10.5px' : '0.82rem',
            fontWeight: 600,
            color: '#475569',
            mt: 0.2,
          }}
        >
          {b.subtitle}
        </Typography>
      )}

      {b.address && (
        <Typography
          component="div"
          sx={{
            fontSize: isThermal ? '11px' : '0.85rem',
            fontWeight: 600,
            color: '#16A34A',
            mt: 0.25,
          }}
        >
          {b.address}
        </Typography>
      )}

      {showUrdu && b.address_urdu && (
        <Typography
          component="div"
          sx={{
            fontSize: isThermal ? '11px' : '0.88rem',
            fontWeight: 700,
            direction: 'rtl',
            color: '#16A34A',
            mt: 0.15,
          }}
        >
          {b.address_urdu}
        </Typography>
      )}

      {b.phonesLabel && (
        <Typography
          component="div"
          className="invoice-store-phone"
          sx={{
            fontSize: isThermal ? '12.5px' : '0.92rem',
            fontWeight: 700,
            color: '#0F172A',
            mt: 0.25,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {b.phonesLabel}
        </Typography>
      )}

      {metaParts.length > 0 && (
        <Typography
          component="div"
          sx={{
            fontSize: isThermal ? '10px' : '0.75rem',
            fontWeight: 500,
            color: '#475569',
            mt: 0.2,
          }}
        >
          {metaParts.join('  |  ')}
        </Typography>
      )}

      {b.other_info && (
        <Typography
          component="div"
          sx={{
            fontSize: isThermal ? '10px' : '0.75rem',
            fontWeight: 500,
            color: '#475569',
            mt: 0.2,
          }}
        >
          {b.other_info}
        </Typography>
      )}

      {docTitle && (
        <Box
          component="div"
          sx={{
            display: 'inline-block',
            mt: isThermal ? 0.6 : 0.9,
            px: isThermal ? 1.25 : 1.75,
            py: 0.3,
            border: `1.5px solid ${docBadgeColor}`,
            color: docBadgeColor,
            fontSize: isThermal ? '11px' : '0.78rem',
            fontWeight: 800,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
          }}
        >
          {docTitle}
        </Box>
      )}
    </Box>
  );
}

/**
 * Reusable Receipt Notes & Footer block populated live from Business Branding DB.
 */
export function ReceiptNotesFooter({
  branding: brandingProp = null,
  variant = 'a4',
  sx = {},
}) {
  const ctx = useBranding();
  const b = normalizeBranding(brandingProp || ctx?.branding);
  const isThermal = variant === 'thermal';

  if (!b.receipt_notes && !b.receipt_footer) return null;

  return (
    <Box
      sx={{
        mt: isThermal ? 1 : 1.5,
        pt: isThermal ? 0.75 : 1,
        borderTop: '1px dashed #64748B',
        textAlign: 'center',
        ...sx,
      }}
    >
      {b.receipt_notes && (
        <Typography
          component="div"
          sx={{
            fontSize: isThermal ? '10px' : '0.75rem',
            color: '#334155',
            whiteSpace: 'pre-line',
            lineHeight: 1.45,
            mb: b.receipt_footer ? 0.4 : 0,
          }}
        >
          {b.receipt_notes}
        </Typography>
      )}
      {b.receipt_footer && (
        <Typography
          component="div"
          sx={{
            fontSize: isThermal ? '11px' : '0.82rem',
            fontWeight: 700,
            color: '#0F172A',
          }}
        >
          {b.receipt_footer}
        </Typography>
      )}
    </Box>
  );
}

export default ReceiptBrandingHeader;
