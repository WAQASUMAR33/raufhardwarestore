'use client';

import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useBranding } from '@/app/providers/branding-provider';
import { normalizeBranding } from '@/lib/branding';
import { ReceiptNotesFooter } from './ReceiptBrandingHeader';

export const INVOICE_COPY_TYPES = [
  { key: 'OFFICE COPY', label: 'Office Copy', color: '#1565C0' },
  { key: 'CUSTOMER COPY', label: 'Customer Copy', color: '#15803D' },
  { key: 'STAFF COPY', label: 'Staff Copy', color: '#D97706' },
];

export function resolveCopyBadgeColor(copyLabel, isReturn = false) {
  if (isReturn) return '#DC2626';
  const norm = String(copyLabel || '').toUpperCase();
  if (norm.includes('STAFF')) return '#D97706';
  if (norm.includes('CUSTOMER')) return '#15803D';
  return '#1565C0';
}

export function InvoiceCopySelector({ value = 'OFFICE COPY', onChange, sx = {} }) {
  const active = String(value || 'OFFICE COPY').toUpperCase();
  return (
    <Box
      className="no-print"
      sx={{
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 1,
        pt: 1.75,
        pb: 1.25,
        px: 2,
        bgcolor: '#F8FAFC',
        borderBottom: '1px solid #E2E8F0',
        ...sx,
      }}
    >
      {INVOICE_COPY_TYPES.map((copy) => {
        const isSelected = active === copy.key;
        return (
          <Button
            key={copy.key}
            size="small"
            type="button"
            variant={isSelected ? 'contained' : 'outlined'}
            onClick={() => onChange?.(copy.key)}
            sx={{
              borderRadius: 0,
              textTransform: 'none',
              fontWeight: 700,
              minWidth: 124,
              boxShadow: 'none',
              bgcolor: isSelected ? copy.color : '#FFFFFF',
              borderColor: copy.color,
              color: isSelected ? '#FFFFFF' : copy.color,
              '&:hover': {
                bgcolor: isSelected ? copy.color : `${copy.color}12`,
                borderColor: copy.color,
              },
            }}
          >
            {copy.label}
          </Button>
        );
      })}
    </Box>
  );
}

const fmtMoney = (v) => {
  const n = parseFloat(v || 0);
  if (!Number.isFinite(n)) return '0.00';
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const fmtQty = (v) => {
  const n = parseFloat(v || 0);
  if (!Number.isFinite(n)) return '0';
  if (n % 1 === 0) return String(n);
  return n.toFixed(2);
};

/**
 * Commercial Invoice / Receipt Document following the clean enterprise invoice layout:
 * - Split header: Left = DB Logo + Business Branding | Right = Italic Bold Title + Copy Badge
 * - Two side-by-side bordered boxes: Customer Info (Left) & Document Meta (Right)
 * - Clean bordered hardware items table: # | Item Name | Qty | Rate | Amount (NO Store, NO Size/Spec)
 * - Right-aligned bordered summary totals box
 * - Footer notes & thank-you message from DB branding
 */
export function CommercialInvoiceDocument({
  id,
  className = '',
  branding: brandingProp = null,
  docTitle = 'Commercial Invoice',
  copyLabel = 'OFFICE COPY',
  badgeColor = '#1565C0',
  customer = {},
  meta = [], // [{ label: 'INV. NO.:', value: 'S-101' }, ...]
  items = [], // [{ name, qty, unit, rate, amount }]
  summaryRows = [], // [{ label, value, bold, highlight, color, prefix }]
  notes = '',
  showSignatures = false,
  sx = {},
}) {
  const ctx = useBranding();
  const b = normalizeBranding(brandingProp || ctx?.branding);

  const normalizedCopy = String(copyLabel || 'OFFICE COPY').toUpperCase();
  const isStaffCopy = normalizedCopy.includes('STAFF');
  const isCustomerCopy = normalizedCopy.includes('CUSTOMER');
  const showRateColumn = !isCustomerCopy && !isStaffCopy;
  const showAmountColumn = !isStaffCopy;
  const showSummaryBox = !isStaffCopy && summaryRows.length > 0;
  const colCount = 3 + (showRateColumn ? 1 : 0) + (showAmountColumn ? 1 : 0);

  const totalQty = items.reduce((sum, it) => sum + (parseFloat(it?.qty ?? 0) || 0), 0);
  const itemsTotal = items.reduce(
    (sum, it) => sum + (parseFloat(it?.amount ?? (parseFloat(it?.qty || 0) * parseFloat(it?.rate || 0))) || 0),
    0
  );

  const extraBrandingLines = [];
  if (b.email) extraBrandingLines.push(b.email);
  if (b.website) extraBrandingLines.push(b.website);
  if (b.ntn_no) extraBrandingLines.push(`NTN: ${b.ntn_no}`);
  if (b.strn_no) extraBrandingLines.push(`STRN: ${b.strn_no}`);

  const cellBorder = '1px solid #0F172A';

  return (
    <Box
      id={id}
      className={className}
      sx={{
        width: '100%',
        bgcolor: '#FFFFFF',
        color: '#0F172A',
        p: { xs: 2, sm: 3 },
        boxSizing: 'border-box',
        fontFamily: "'Segoe UI', Roboto, Arial, sans-serif",
        ...sx,
      }}
    >
      {/* Top Split Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 2,
          pb: 1.5,
          borderBottom: '2px solid #0F172A',
          mb: 1.75,
        }}
      >
        {/* Left: Logo + Business Info from DB Branding */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, minWidth: 0, flex: 1 }}>
          {b.logo_url && (
            <Box
              component="img"
              src={b.logo_url}
              alt={b.title}
              sx={{
                width: 62,
                height: 62,
                objectFit: 'contain',
                flexShrink: 0,
                border: '1px solid #E2E8F0',
                p: 0.5,
                bgcolor: '#FFFFFF',
              }}
            />
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography
              component="div"
              sx={{
                fontSize: '1.25rem',
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
                color: '#0F172A',
                lineHeight: 1.2,
              }}
            >
              {b.title}
            </Typography>
            {b.title_urdu && (
              <Typography
                component="div"
                sx={{
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: '#1E293B',
                  lineHeight: 1.4,
                  mt: 0.15,
                }}
              >
                {b.title_urdu}
              </Typography>
            )}
            {b.subtitle && (
              <Typography
                component="div"
                sx={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#334155',
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                  mt: 0.1,
                }}
              >
                {b.subtitle}
              </Typography>
            )}
            {b.address && (
              <Typography component="div" sx={{ fontSize: '0.78rem', color: '#1E293B', mt: 0.25, lineHeight: 1.35 }}>
                {b.address}
              </Typography>
            )}
            {b.phonesLabel && (
              <Typography
                component="div"
                className="invoice-store-phone"
                sx={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: '#0F172A',
                  mt: 0.25,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {b.phonesLabel}
              </Typography>
            )}
            {extraBrandingLines.length > 0 && (
              <Typography component="div" sx={{ fontSize: '0.72rem', color: '#475569', mt: 0.2 }}>
                {extraBrandingLines.join('  |  ')}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Right: Italic Underlined Doc Title + Solid Copy Badge */}
        <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
          <Typography
            component="div"
            sx={{
              fontSize: '1.25rem',
              fontWeight: 900,
              fontStyle: 'italic',
              textDecoration: 'underline',
              textUnderlineOffset: '4px',
              textDecorationThickness: '2px',
              color: '#0F172A',
              lineHeight: 1.2,
            }}
          >
            {docTitle}
          </Typography>
          {copyLabel && (
            <Box
              component="div"
              sx={{
                display: 'inline-block',
                mt: 1,
                px: 1.75,
                py: 0.4,
                bgcolor: badgeColor,
                color: '#FFFFFF',
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                WebkitPrintColorAdjust: 'exact',
                printColorAdjust: 'exact',
              }}
            >
              {copyLabel}
            </Box>
          )}
        </Box>
      </Box>

      {/* Two Boxed Info Cards Side-by-Side */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1.35fr 1fr' },
          gap: 1.5,
          mb: 1.75,
        }}
      >
        {/* Left: Customer Info Box */}
        <Box sx={{ border: cellBorder, p: 1.25 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '92px minmax(0, 1fr)', rowGap: 0.45, columnGap: 1, fontSize: '0.78rem' }}>
            <Box sx={{ fontWeight: 800, color: '#0F172A' }}>CUSTOMER:</Box>
            <Box sx={{ fontWeight: 700, color: '#0F172A', wordBreak: 'break-word' }}>
              {customer?.name || 'Walk-in Customer'}
              {customer?.nameUrdu ? ` (${customer.nameUrdu})` : ''}
            </Box>

            <Box sx={{ fontWeight: 800, color: '#0F172A' }}>PHONE:</Box>
            <Box sx={{ color: '#1E293B', fontVariantNumeric: 'tabular-nums' }}>{customer?.phone || '—'}</Box>

            <Box sx={{ fontWeight: 800, color: '#0F172A' }}>ADDRESS:</Box>
            <Box sx={{ color: '#1E293B', wordBreak: 'break-word' }}>{customer?.address || '—'}</Box>

            {(customer?.reference || notes) && (
              <>
                <Box sx={{ fontWeight: 800, color: '#0F172A' }}>REMARKS:</Box>
                <Box sx={{ color: '#1E293B', wordBreak: 'break-word' }}>
                  {[customer?.reference, notes].filter(Boolean).join(' · ') || '—'}
                </Box>
              </>
            )}
          </Box>
        </Box>

        {/* Right: Document Meta Box */}
        <Box sx={{ border: cellBorder, p: 1.25 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '96px minmax(0, 1fr)', rowGap: 0.45, columnGap: 1, fontSize: '0.78rem' }}>
            {meta.map((m, idx) => (
              <React.Fragment key={idx}>
                <Box sx={{ fontWeight: 800, color: '#0F172A' }}>{m.label}</Box>
                <Box sx={{ fontWeight: idx === 0 ? 800 : 500, color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                  {m.value ?? '—'}
                </Box>
              </React.Fragment>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Bordered Items Table (NO Store, NO Size/Spec) */}
      <Box
        component="table"
        sx={{
          width: '100%',
          borderCollapse: 'collapse',
          border: cellBorder,
          mb: 1.75,
          fontSize: '0.8rem',
          '& th': {
            border: cellBorder,
            bgcolor: '#F8FAFC',
            color: '#0F172A',
            fontWeight: 800,
            py: 0.85,
            px: 1,
            textAlign: 'left',
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact',
          },
          '& td': {
            border: cellBorder,
            py: 0.65,
            px: 1,
            color: '#0F172A',
            verticalAlign: 'middle',
          },
        }}
      >
        <thead>
          <tr>
            <th style={{ width: '44px', textAlign: 'center' }}>#</th>
            <th>Item Name</th>
            <th style={{ width: isStaffCopy ? '120px' : '88px', textAlign: 'right' }}>Qty</th>
            {showRateColumn && <th style={{ width: '110px', textAlign: 'right' }}>Rate</th>}
            {showAmountColumn && <th style={{ width: '126px', textAlign: 'right' }}>Amount</th>}
          </tr>
        </thead>
        <tbody>
          {items.length > 0 ? (
            items.map((item, idx) => {
              const qty = parseFloat(item?.qty ?? 0) || 0;
              const rate = parseFloat(item?.rate ?? 0) || 0;
              const amt = item?.amount !== undefined && item?.amount !== null ? parseFloat(item.amount) : qty * rate;
              return (
                <tr key={idx}>
                  <td style={{ textAlign: 'center', fontWeight: 700 }}>{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>
                    {item?.name || 'Item'}
                    {item?.brand ? (
                      <span style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 500, marginLeft: 6 }}>
                        ({item.brand})
                      </span>
                    ) : null}
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                    {fmtQty(qty)} {item?.unit ? <span style={{ fontSize: '0.7rem', fontWeight: 500, color: '#475569' }}>{item.unit}</span> : null}
                  </td>
                  {showRateColumn && (
                    <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(rate)}</td>
                  )}
                  {showAmountColumn && (
                    <td style={{ textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(amt)}</td>
                  )}
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={colCount} style={{ textAlign: 'center', padding: '14px', color: '#64748B' }}>
                No items
              </td>
            </tr>
          )}
          <tr style={{ backgroundColor: '#F8FAFC' }}>
            <td colSpan={2} style={{ textAlign: 'right', fontWeight: 800 }}>
              Total ({items.length} {items.length === 1 ? 'item' : 'items'}):
            </td>
            <td style={{ textAlign: 'right', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{fmtQty(totalQty)}</td>
            {showRateColumn && <td style={{ textAlign: 'right', color: '#64748B' }}>—</td>}
            {showAmountColumn && (
              <td style={{ textAlign: 'right', fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(itemsTotal)}</td>
            )}
          </tr>
        </tbody>
      </Box>

      {/* Right-Aligned Summary Box (hidden on Staff Copy) */}
      {showSummaryBox && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1.5 }}>
          <Box
            component="table"
            sx={{
              width: { xs: '100%', sm: '320px' },
              borderCollapse: 'collapse',
              border: cellBorder,
              fontSize: '0.82rem',
              '& td': {
                borderBottom: '1px solid #CBD5E1',
                py: 0.6,
                px: 1.25,
              },
            }}
          >
            <tbody>
              {summaryRows.map((row, idx) => {
                const isLast = idx === summaryRows.length - 1;
                const rowBg = row.highlight
                  ? '#0F172A'
                  : row.shaded
                    ? '#F1F5F9'
                    : '#FFFFFF';
                const txtColor = row.highlight
                  ? '#FFFFFF'
                  : row.color || '#0F172A';
                return (
                  <tr
                    key={idx}
                    style={{
                      backgroundColor: rowBg,
                      WebkitPrintColorAdjust: 'exact',
                      printColorAdjust: 'exact',
                    }}
                  >
                    <td
                      style={{
                        fontWeight: row.bold || row.highlight ? 800 : 600,
                        color: txtColor,
                        borderBottom: isLast ? 'none' : '1px solid #CBD5E1',
                      }}
                    >
                      {row.label}
                    </td>
                    <td
                      style={{
                        textAlign: 'right',
                        fontWeight: row.bold || row.highlight ? 800 : 600,
                        color: txtColor,
                        fontVariantNumeric: 'tabular-nums',
                        borderBottom: isLast ? 'none' : '1px solid #CBD5E1',
                      }}
                    >
                      {typeof row.value === 'string' ? row.value : `${row.prefix || ''}${fmtMoney(row.value)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Box>
        </Box>
      )}

      {/* Optional Signatures */}
      {showSignatures && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 4, mt: 3.5, mb: 1.5 }}>
          <Box sx={{ flex: 1, textAlign: 'center', borderTop: '1px solid #0F172A', pt: 0.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155' }}>Customer Signature</Typography>
          </Box>
          <Box sx={{ flex: 1, textAlign: 'center', borderTop: '1px solid #0F172A', pt: 0.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155' }}>Authorized Signature</Typography>
          </Box>
        </Box>
      )}

      {/* DB Branding Notes & Footer */}
      <ReceiptNotesFooter branding={b} variant="a4" sx={{ mt: 1.5 }} />
    </Box>
  );
}

export default CommercialInvoiceDocument;
