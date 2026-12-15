import { BRAND } from './brand-theme';

/** Shared layout + color tokens for Rebate Report & Rebate History pages (Strict 0px Enterprise UI) */
export const REBATE_THEME = {
  pageBg: '#F3F5F8',
  headerGradient: '#1565C0',
  historyHeaderGradient: '#1E293B',
  card: 'bg-white border border-[#DCE2EA]',
  cardAccent: 'border-[#1565C0]',
  label: 'block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1.5',
  tableHead: 'bg-[#F1F5F9] text-[#334155] border-b-2 border-[#CBD5E1]',
  tableHeadCell: 'px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider',
  tableFoot: 'bg-[#1E293B] text-white font-bold',
  qtyText: 'text-[#1565C0]',
  amountText: 'text-[#1B7A43]',
  rebateText: 'text-[#283593]',
};

export const REBATE_GRID = {
  filterBar: 'grid grid-cols-1 md:grid-cols-12 gap-3 items-end max-w-[1400px] mx-auto',
  filterMonth: 'md:col-span-3',
  filterSupplier: 'md:col-span-4',
  filterBalance: 'md:col-span-2 border border-[#DCE2EA] bg-[#EDF7F1] px-3 py-2 min-h-[48px] flex flex-col justify-center',
  filterAction: 'md:col-span-3 flex md:justify-end items-end',
  filterPanel: 'max-w-[1400px] mx-auto',
  content: 'max-w-[1400px] mx-auto space-y-4',
  kpi: 'grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-12 gap-3',
  kpiSupplier: 'col-span-2 lg:col-span-4 xl:col-span-4',
  kpiStat: 'col-span-1 lg:col-span-2 xl:col-span-2',
  kpiWide: 'col-span-2 lg:col-span-4 xl:col-span-4',
  historyKpi: 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3',
};

export const REBATE_FIELD_SX = {
  bgcolor: 'white',
  '& .MuiOutlinedInput-root': {
    borderRadius: 0,
    bgcolor: '#FFFFFF',
    '& fieldset': { borderColor: '#CBD5E1' },
    '&:hover fieldset': { borderColor: '#94A3B8' },
    '&.Mui-focused fieldset': {
      borderColor: BRAND.primary.blue,
      borderWidth: '1.5px',
    },
  },
  '& .MuiInputBase-input': { fontWeight: 500, color: '#0F172A' },
};

export const REBATE_INPUT_CLASS =
  'w-full px-3 py-2 bg-white border border-[#CBD5E1] text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1565C0] disabled:bg-slate-100 disabled:text-slate-400 transition-colors';

export function rebateKpiCard(accent = 'default') {
  const accents = {
    supplier: 'border-[#DCE2EA] border-t-2 border-t-[#1565C0] bg-white',
    qty: 'border-[#DCE2EA] border-t-2 border-t-[#0277BD] bg-white',
    amount: 'border-[#DCE2EA] border-t-2 border-t-[#1B7A43] bg-white',
    rebate: 'border-[#DCE2EA] border-t-2 border-t-[#283593] bg-white',
    default: 'border-[#DCE2EA] bg-white',
    paid: 'border-[#DCE2EA] border-t-2 border-t-[#1B7A43] bg-white',
    unpaid: 'border-[#DCE2EA] border-t-2 border-t-[#C62828] bg-white',
  };
  return `border p-3.5 ${accents[accent] || accents.default}`;
}

export function rebateBtnPrimary(className = '') {
  return `inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#1565C0] hover:bg-[#0D47A1] transition-colors ${className}`;
}
