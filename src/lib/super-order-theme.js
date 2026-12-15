import { BRAND, REPORT } from './brand-theme';

/** Enterprise spreadsheet tokens (Strict 0px geometry) */
export const EXCEL = {
  pageBg: '#F3F5F8',
  workbookBg: '#FFFFFF',
  border: '#CBD5E1',
  borderDark: '#94A3B8',
  headerBg: '#F1F5F9',
  headerBorder: '#94A3B8',
  rowHeaderBg: '#E8EDF3',
  rowAlt: '#F8FAFC',
  rowHover: '#EBF3FC',
  categoryBg: '#EDF7F1',
  categoryText: '#135A31',
  categoryBorder: '#B7DFC8',
  qtyHeaderBg: '#FEF6E7',
  qtyColBg: '#FFFDF7',
  qtyFocus: '#1B7A43',
  focusRing: BRAND.primary.blue,
  gridText: '#0F172A',
};

export const SO_THEME = {
  pageBg: EXCEL.pageBg,
  headerGradient: '#1565C0',
  card: REPORT.cardBase,
  label: 'excel-field-label',
};

/** Compact square MUI fields */
export const SO_FIELD_SX = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 0,
    bgcolor: '#FFFFFF',
    fontSize: '0.8125rem',
    minHeight: '32px',
    '& fieldset': { borderColor: EXCEL.borderDark },
    '&:hover fieldset': { borderColor: '#64748B' },
    '&.Mui-focused fieldset': {
      borderColor: EXCEL.qtyFocus,
      borderWidth: '1.5px',
    },
  },
  '& .MuiInputBase-input': {
    py: '6px',
    px: '8px',
    fontWeight: 500,
    color: EXCEL.gridText,
  },
  '& .MuiSelect-select': { py: '6px !important' },
};

export function soBtn(className = '') {
  return `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border transition-colors ${className}`;
}

export function soBtnPrimary(className = '') {
  return soBtn(`border-[#0D47A1] bg-[#1565C0] text-white hover:bg-[#0D47A1] ${className}`);
}

/** Light/outline button */
export function soBtnOutline(className = '') {
  return soBtn(`bg-white text-[#1565C0] border-[#1565C0] hover:bg-[#EBF3FC] ${className}`);
}
