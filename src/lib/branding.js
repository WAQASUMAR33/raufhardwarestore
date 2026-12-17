/**
 * Centralized Business Branding defaults, client cache, and receipt formatting helpers.
 * Database source of truth: MySQL table `business_branding` via `/api/branding`.
 */

import { COMPANY } from './brand-theme';

export const BRANDING_STORAGE_KEY = 'pos_business_branding_v1';
export const BRANDING_UPDATED_EVENT = 'business-branding-updated';

export const DEFAULT_BRANDING = Object.freeze({
  id: null,
  branch_id: 1,
  title: COMPANY.name || 'Rauf Hardware Store',
  title_short: COMPANY.nameShort || 'Rauf Hardware Store',
  subtitle: COMPANY.nameSub || 'Hardware & Tools ERP',
  title_urdu: COMPANY.nameUr || 'رؤف ہارڈویئر سٹور',
  address: COMPANY.address || 'Gujrat Sargodha Road, Pahrian Wali',
  address_urdu: COMPANY.addressUr || 'گجرات سرگودھا روڈ، پاہڑیانوالی',
  phone_1: (COMPANY.phones && COMPANY.phones[0]) || '0300-7560306',
  phone_2: (COMPANY.phones && COMPANY.phones[1]) || '',
  email: '',
  website: '',
  ntn_no: '',
  strn_no: '',
  logo_url: '',
  receipt_notes: 'Goods once sold will not be returned or exchanged without the original invoice.',
  receipt_footer: 'Thank you for your business!',
  other_info: '',
});

const cleanStr = (val, fallback = '') => {
  if (val == null) return fallback;
  return String(val).trim();
};

export function normalizeBranding(raw = null) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const title = cleanStr(src.title, DEFAULT_BRANDING.title) || DEFAULT_BRANDING.title;
  const title_short = cleanStr(src.title_short, '') || title;
  const subtitle = cleanStr(src.subtitle, src.title ? '' : DEFAULT_BRANDING.subtitle);
  const title_urdu = cleanStr(src.title_urdu, src.id != null ? '' : DEFAULT_BRANDING.title_urdu);
  const address = cleanStr(src.address, src.id != null ? '' : DEFAULT_BRANDING.address);
  const address_urdu = cleanStr(src.address_urdu, src.id != null ? '' : DEFAULT_BRANDING.address_urdu);
  const phone_1 = cleanStr(src.phone_1, src.id != null ? '' : DEFAULT_BRANDING.phone_1);
  const phone_2 = cleanStr(src.phone_2, '');
  const email = cleanStr(src.email, '');
  const website = cleanStr(src.website, '');
  const ntn_no = cleanStr(src.ntn_no, '');
  const strn_no = cleanStr(src.strn_no, '');
  const logo_url = typeof src.logo_url === 'string' ? src.logo_url.trim() : '';
  const receipt_notes = cleanStr(src.receipt_notes, src.id != null ? '' : DEFAULT_BRANDING.receipt_notes);
  const receipt_footer = cleanStr(src.receipt_footer, src.id != null ? '' : DEFAULT_BRANDING.receipt_footer);
  const other_info = cleanStr(src.other_info, '');

  const phones = [phone_1, phone_2].filter(Boolean);
  const phonesLine = phones.join(' / ');
  const phonesLabel = phones.length > 0 ? `Ph: ${phonesLine}` : '';

  return {
    id: src.id ?? null,
    branch_id: Number(src.branch_id || 1),
    title,
    title_short,
    subtitle,
    title_urdu,
    address,
    address_urdu,
    phone_1,
    phone_2,
    phones,
    phonesLine,
    phonesLabel,
    email,
    website,
    ntn_no,
    strn_no,
    logo_url,
    receipt_notes,
    receipt_footer,
    other_info,
    updated_at: src.updated_at || null,
  };
}

let cachedBranding = normalizeBranding(DEFAULT_BRANDING);

export function getActiveBranding() {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage.getItem(BRANDING_STORAGE_KEY);
      if (stored) {
        cachedBranding = normalizeBranding(JSON.parse(stored));
      }
    } catch {
      // ignore storage access errors
    }
  }
  return cachedBranding;
}

export function setActiveBranding(raw, { broadcast = true } = {}) {
  const normalized = normalizeBranding(raw);
  cachedBranding = normalized;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // ignore quota/storage errors
    }
    try {
      if (normalized.title) {
        document.title = normalized.title;
      }
    } catch {
      // ignore
    }
    if (broadcast) {
      window.dispatchEvent(new CustomEvent(BRANDING_UPDATED_EVENT, { detail: normalized }));
    }
  }
  return normalized;
}

export function escapeBrandingHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates clean HTML header markup for print windows (A4/A5/Thermal receipts, ledgers, reports).
 */
export function buildReceiptHeaderHtml(brandingInput = null, { compact = false, docTitle = '' } = {}) {
  const b = normalizeBranding(brandingInput || getActiveBranding());
  const logoHtml = b.logo_url
    ? `<div style="margin-bottom:${compact ? '4px' : '6px'};text-align:center;"><img src="${escapeBrandingHtml(b.logo_url)}" alt="${escapeBrandingHtml(b.title)}" style="max-height:${compact ? '42px' : '58px'};max-width:${compact ? '120px' : '180px'};object-fit:contain;display:inline-block;" /></div>`
    : '';

  const urduHtml = b.title_urdu
    ? `<div class="nastaliq-text" style="font-size:${compact ? '15px' : '20px'};font-weight:800;direction:rtl;line-height:1.45;margin-bottom:2px;">${escapeBrandingHtml(b.title_urdu)}</div>`
    : '';

  const titleHtml = `<div style="font-size:${compact ? '14px' : '18px'};font-weight:800;letter-spacing:0.03em;text-transform:uppercase;color:#0F172A;line-height:1.25;">${escapeBrandingHtml(b.title)}</div>`;
  const subHtml = b.subtitle
    ? `<div style="font-size:${compact ? '10px' : '11.5px'};font-weight:600;color:#475569;margin-top:2px;">${escapeBrandingHtml(b.subtitle)}</div>`
    : '';
  const addrHtml = b.address
    ? `<div style="font-size:${compact ? '10px' : '11.5px'};color:#334155;margin-top:2px;">${escapeBrandingHtml(b.address)}</div>`
    : '';
  const phoneHtml = b.phonesLabel
    ? `<div style="font-size:${compact ? '10.5px' : '12px'};font-weight:700;color:#0F172A;margin-top:2px;">${escapeBrandingHtml(b.phonesLabel)}</div>`
    : '';

  const metaParts = [];
  if (b.email) metaParts.push(b.email);
  if (b.website) metaParts.push(b.website);
  if (b.ntn_no) metaParts.push(`NTN: ${b.ntn_no}`);
  if (b.strn_no) metaParts.push(`STRN: ${b.strn_no}`);
  const metaHtml =
    metaParts.length > 0
      ? `<div style="font-size:${compact ? '9.5px' : '10.5px'};color:#475569;margin-top:2px;">${escapeBrandingHtml(metaParts.join(' | '))}</div>`
      : '';

  const otherHtml = b.other_info
    ? `<div style="font-size:${compact ? '9.5px' : '10.5px'};color:#475569;margin-top:2px;">${escapeBrandingHtml(b.other_info)}</div>`
    : '';

  const docTitleHtml = docTitle
    ? `<div style="margin-top:6px;display:inline-block;padding:2px 10px;border:1px solid #0F172A;font-size:${compact ? '10.5px' : '12px'};font-weight:800;letter-spacing:0.06em;text-transform:uppercase;">${escapeBrandingHtml(docTitle)}</div>`
    : '';

  return `<div style="text-align:center;">${logoHtml}${titleHtml}${urduHtml}${subHtml}${addrHtml}${phoneHtml}${metaHtml}${otherHtml}${docTitleHtml}</div>`;
}

/**
 * Generates clean HTML footer markup (Receipt Notes + Thank You line) for print windows.
 */
export function buildReceiptNotesFooterHtml(brandingInput = null, { compact = false } = {}) {
  const b = normalizeBranding(brandingInput || getActiveBranding());
  if (!b.receipt_notes && !b.receipt_footer && !b.other_info) return '';
  const notesHtml = b.receipt_notes
    ? `<div style="font-size:${compact ? '9.5px' : '10.5px'};color:#334155;white-space:pre-line;line-height:1.45;margin-bottom:${b.receipt_footer ? '4px' : '0'};">${escapeBrandingHtml(b.receipt_notes)}</div>`
    : '';
  const footerHtml = b.receipt_footer
    ? `<div style="font-size:${compact ? '10px' : '11.5px'};font-weight:700;color:#0F172A;">${escapeBrandingHtml(b.receipt_footer)}</div>`
    : '';
  return `<div style="margin-top:${compact ? '8px' : '12px'};padding-top:${compact ? '6px' : '8px'};border-top:1px dashed #64748B;text-align:center;">${notesHtml}${footerHtml}</div>`;
}

/**
 * Generates full Commercial Invoice HTML matching CommercialInvoiceDocument (split branding header,
 * boxed customer & meta info, bordered hardware table without Store or Size/Spec, right summary box,
 * and DB branding notes footer).
 */
export function buildCommercialInvoiceHtml({
  brandingInput = null,
  docTitle = 'Commercial Invoice',
  copyLabel = 'OFFICE COPY',
  badgeColor = '#1565C0',
  customer = {},
  meta = [],
  items = [],
  summaryRows = [],
  notes = '',
} = {}) {
  const b = normalizeBranding(brandingInput || getActiveBranding());
  const fmtMoney = (v) => {
    const n = parseFloat(v || 0);
    return Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  };
  const fmtQty = (v) => {
    const n = parseFloat(v || 0);
    if (!Number.isFinite(n)) return '0';
    return n % 1 === 0 ? String(n) : n.toFixed(2);
  };

  const extra = [];
  if (b.email) extra.push(b.email);
  if (b.website) extra.push(b.website);
  if (b.ntn_no) extra.push(`NTN: ${b.ntn_no}`);
  if (b.strn_no) extra.push(`STRN: ${b.strn_no}`);

  const totalQty = items.reduce((s, it) => s + (parseFloat(it?.qty ?? 0) || 0), 0);
  const itemsTotal = items.reduce((s, it) => s + (parseFloat(it?.amount ?? (parseFloat(it?.qty || 0) * parseFloat(it?.rate || 0))) || 0), 0);

  const logoHtml = b.logo_url
    ? `<img src="${escapeBrandingHtml(b.logo_url)}" alt="${escapeBrandingHtml(b.title)}" style="width:58px;height:58px;object-fit:contain;border:1px solid #E2E8F0;padding:3px;background:#fff;flex-shrink:0;" />`
    : '';

  const itemsHtml = items.length > 0
    ? items.map((it, i) => {
        const qty = parseFloat(it?.qty ?? 0) || 0;
        const rate = parseFloat(it?.rate ?? 0) || 0;
        const amt = it?.amount != null ? parseFloat(it.amount) : qty * rate;
        return `<tr>
          <td style="border:1px solid #0F172A;padding:6px 8px;text-align:center;font-weight:700;">${i + 1}</td>
          <td style="border:1px solid #0F172A;padding:6px 8px;font-weight:600;">${escapeBrandingHtml(it?.name || 'Item')}</td>
          <td style="border:1px solid #0F172A;padding:6px 8px;text-align:right;font-weight:700;">${fmtQty(qty)}${it?.unit ? ` <span style="font-size:11px;color:#475569;font-weight:500;">${escapeBrandingHtml(it.unit)}</span>` : ''}</td>
          <td style="border:1px solid #0F172A;padding:6px 8px;text-align:right;">${fmtMoney(rate)}</td>
          <td style="border:1px solid #0F172A;padding:6px 8px;text-align:right;font-weight:700;">${fmtMoney(amt)}</td>
        </tr>`;
      }).join('')
    : `<tr><td colspan="5" style="border:1px solid #0F172A;padding:12px;text-align:center;color:#64748B;">No items</td></tr>`;

  const metaHtml = meta.map((m, i) => `
    <tr>
      <td style="padding:2px 8px 2px 0;font-weight:800;white-space:nowrap;">${escapeBrandingHtml(m.label)}</td>
      <td style="padding:2px 0;font-weight:${i === 0 ? 800 : 500};">${escapeBrandingHtml(m.value ?? '—')}</td>
    </tr>`).join('');

  const summaryHtml = summaryRows.map((row, idx) => {
    const isLast = idx === summaryRows.length - 1;
    const bg = row.highlight ? '#0F172A' : row.shaded ? '#F1F5F9' : '#FFFFFF';
    const color = row.highlight ? '#FFFFFF' : (row.color || '#0F172A');
    const fw = row.bold || row.highlight ? 800 : 600;
    const valStr = typeof row.value === 'string' ? escapeBrandingHtml(row.value) : `${escapeBrandingHtml(row.prefix || '')}${fmtMoney(row.value)}`;
    return `<tr style="background:${bg};color:${color};">
      <td style="padding:6px 10px;font-weight:${fw};border-bottom:${isLast ? 'none' : '1px solid #CBD5E1'};">${escapeBrandingHtml(row.label)}</td>
      <td style="padding:6px 10px;text-align:right;font-weight:${fw};border-bottom:${isLast ? 'none' : '1px solid #CBD5E1'};">${valStr}</td>
    </tr>`;
  }).join('');

  return `
    <div style="font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;background:#FFFFFF;padding:18px;box-sizing:border-box;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;padding-bottom:12px;border-bottom:2px solid #0F172A;margin-bottom:14px;">
        <div style="display:flex;align-items:flex-start;gap:12px;flex:1;">
          ${logoHtml}
          <div>
            <div style="font-size:19px;font-weight:900;text-transform:uppercase;line-height:1.2;">${escapeBrandingHtml(b.title)}</div>
            ${b.title_urdu ? `<div style="font-size:14px;font-weight:700;margin-top:2px;">${escapeBrandingHtml(b.title_urdu)}</div>` : ''}
            ${b.subtitle ? `<div style="font-size:11px;font-weight:700;color:#334155;text-transform:uppercase;margin-top:1px;">${escapeBrandingHtml(b.subtitle)}</div>` : ''}
            ${b.address ? `<div style="font-size:12px;color:#1E293B;margin-top:3px;">${escapeBrandingHtml(b.address)}</div>` : ''}
            ${b.phonesLabel ? `<div style="font-size:12px;font-weight:700;margin-top:3px;">${escapeBrandingHtml(b.phonesLabel)}</div>` : ''}
            ${extra.length > 0 ? `<div style="font-size:11px;color:#475569;margin-top:2px;">${escapeBrandingHtml(extra.join('  |  '))}</div>` : ''}
          </div>
        </div>
        <div style="text-align:right;flex-shrink:0;">
          <div style="font-size:19px;font-weight:900;font-style:italic;text-decoration:underline;text-underline-offset:4px;">${escapeBrandingHtml(docTitle)}</div>
          ${copyLabel ? `<div style="display:inline-block;margin-top:8px;padding:4px 12px;background:${badgeColor};color:#FFFFFF;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;">${escapeBrandingHtml(copyLabel)}</div>` : ''}
        </div>
      </div>

      <div style="display:flex;gap:12px;margin-bottom:14px;">
        <div style="flex:1.35;border:1px solid #0F172A;padding:10px;font-size:12px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:2px 8px 2px 0;font-weight:800;width:85px;">CUSTOMER:</td><td style="padding:2px 0;font-weight:700;">${escapeBrandingHtml(customer?.name || 'Walk-in Customer')}</td></tr>
            <tr><td style="padding:2px 8px 2px 0;font-weight:800;">PHONE:</td><td style="padding:2px 0;">${escapeBrandingHtml(customer?.phone || '—')}</td></tr>
            <tr><td style="padding:2px 8px 2px 0;font-weight:800;">ADDRESS:</td><td style="padding:2px 0;">${escapeBrandingHtml(customer?.address || '—')}</td></tr>
            ${notes || customer?.reference ? `<tr><td style="padding:2px 8px 2px 0;font-weight:800;">REMARKS:</td><td style="padding:2px 0;">${escapeBrandingHtml([customer?.reference, notes].filter(Boolean).join(' · '))}</td></tr>` : ''}
          </table>
        </div>
        <div style="flex:1;border:1px solid #0F172A;padding:10px;font-size:12px;">
          <table style="width:100%;border-collapse:collapse;">${metaHtml}</table>
        </div>
      </div>

      <table style="width:100%;border-collapse:collapse;border:1px solid #0F172A;font-size:12px;margin-bottom:14px;">
        <thead>
          <tr style="background:#F8FAFC;">
            <th style="border:1px solid #0F172A;padding:7px 8px;width:40px;text-align:center;">#</th>
            <th style="border:1px solid #0F172A;padding:7px 8px;text-align:left;">Item Name</th>
            <th style="border:1px solid #0F172A;padding:7px 8px;width:82px;text-align:right;">Qty</th>
            <th style="border:1px solid #0F172A;padding:7px 8px;width:96px;text-align:right;">Rate</th>
            <th style="border:1px solid #0F172A;padding:7px 8px;width:112px;text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
          <tr style="background:#F8FAFC;">
            <td colspan="2" style="border:1px solid #0F172A;padding:6px 8px;text-align:right;font-weight:800;">Total (${items.length} ${items.length === 1 ? 'item' : 'items'}):</td>
            <td style="border:1px solid #0F172A;padding:6px 8px;text-align:right;font-weight:800;">${fmtQty(totalQty)}</td>
            <td style="border:1px solid #0F172A;padding:6px 8px;text-align:right;color:#64748B;">—</td>
            <td style="border:1px solid #0F172A;padding:6px 8px;text-align:right;font-weight:900;">${fmtMoney(itemsTotal)}</td>
          </tr>
        </tbody>
      </table>

      ${summaryRows.length > 0 ? `<div style="display:flex;justify-content:flex-end;margin-bottom:12px;"><table style="width:300px;border-collapse:collapse;border:1px solid #0F172A;font-size:12px;"><tbody>${summaryHtml}</tbody></table></div>` : ''}

      ${buildReceiptNotesFooterHtml(b)}
    </div>
  `;
}
