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
