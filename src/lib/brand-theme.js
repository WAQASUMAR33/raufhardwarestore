/**
 * Enterprise ERP Design Tokens & Brand Palette
 * Primary: #1565C0 (Enterprise Navy-Blue)
 * Semantic: #1B7A43 (Success), #C62828 (Error/Debit), #0277BD (Info), #283593 (HQ/Accent), #B45309 (Warning)
 * Geometry: Strict 0px border-radius everywhere (sharp rectangular enterprise layout).
 */

export const COMPANY = {
  name: 'Rauf Hardware Store',
  nameShort: 'Rauf Hardware Store',
  nameSub: 'Hardware & Tools ERP',
  nameUr: 'رؤف ہارڈویئر سٹور',
  tagline: 'Hardware, Tools & Building Supplies',
  address: 'Gujrat Sargodha Road, Pahrian Wali',
  addressUr: 'گجرات سرگودھا روڈ، پاہڑیانوالی',
  phones: ['0300-7560306'],
};

export const POWERED_BY = {
  label: 'Powered By',
  name: 'RAPIDTECHPRO',
  nameShort: 'RTP',
};

export const BRAND = {
  primary: {
    blue: '#1565C0',
    pink: '#C62828',
  },
  supporting: {
    green: '#1B7A43',
    cyan: '#0277BD',
    periwinkle: '#283593',
  },
  tint: {
    blue: '#EBF3FC',
    pink: '#FDEEEE',
    green: '#EDF7F1',
    cyan: '#E8F4FA',
    periwinkle: '#ECEFF8',
  },
  text: {
    blue: '#0D47A1',
    pink: '#9A1B1B',
    green: '#135A31',
    cyan: '#01579B',
    periwinkle: '#1A237E',
  },
};

export const ERP_SURFACE = {
  canvas: '#F3F5F8',
  paper: '#FFFFFF',
  subtle: '#F8FAFC',
  header: '#F1F5F9',
  border: '#DCE2EA',
  borderStrong: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
};

const nav = (main, text, bg, bgHover, borderAlpha = 0.25) => ({
  main,
  text,
  bg,
  bgHover,
  bgActive: bgHover,
  border: hexToRgba(main, borderAlpha),
  glow: 'none',
});

function hexToRgba(hex, alpha) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Sidebar nav accent colors per business function */
export const NAV_FN = {
  overview:   nav(BRAND.primary.blue, BRAND.text.blue, BRAND.tint.blue, '#DCEBFA'),
  sales:      nav(BRAND.supporting.green, BRAND.text.green, BRAND.tint.green, '#D7EFE1'),
  purchase:   nav(BRAND.primary.blue, BRAND.text.blue, BRAND.tint.blue, '#DCEBFA'),
  inventory:  nav(BRAND.supporting.cyan, BRAND.text.cyan, BRAND.tint.cyan, '#D4EAF6'),
  operations: nav('#B45309', '#92400E', '#FEF6E7', '#FDECC8'),
  finance:    nav(BRAND.primary.pink, BRAND.text.pink, BRAND.tint.pink, '#FADBD8'),
  accounts:   nav(BRAND.supporting.periwinkle, BRAND.text.periwinkle, BRAND.tint.periwinkle, '#DCE1F2'),
  reports:    nav(BRAND.primary.blue, BRAND.text.blue, BRAND.tint.blue, '#DCEBFA'),
  hr:         nav(BRAND.supporting.cyan, BRAND.text.cyan, BRAND.tint.cyan, '#D4EAF6'),
  ledger:     nav('#334155', '#1E293B', '#F8FAFC', '#F1F5F9', 0.25),
  system:     nav('#475569', '#334155', '#F8FAFC', '#F1F5F9', 0.25),
};

/** Sidebar shell chrome — dark petrol/teal-navy enterprise rail */
export const SIDEBAR = {
  background: '#092431',
  bgElevated: '#0C2D3C',
  bgCard: 'rgba(14, 53, 69, 0.62)',
  bgHover: 'rgba(45, 212, 191, 0.08)',
  bgActive: 'rgba(20, 184, 166, 0.16)',
  border: 'rgba(45, 212, 191, 0.14)',
  borderStrong: 'rgba(45, 212, 191, 0.34)',
  text: '#A9BFC9',
  textMuted: '#7A95A6',
  textActive: '#D6E4EC',
  textOnActive: '#FFFFFF',
  accent: '#2DD4BF',
  accentCyan: '#06B6D4',
  accentMuted: '#14B8A6',
  accentSoft: 'rgba(20, 184, 166, 0.16)',
  accentGlow: 'inset 6px 0 14px -8px rgba(45, 212, 191, 0.55)',
  searchBg: '#0C2F3E',
  searchBorder: 'rgba(45, 212, 191, 0.22)',
  badgeBg: 'rgba(20, 184, 166, 0.18)',
  badgeText: '#2DD4BF',
  drawerShadow: 'none',
  avatarGradient: '#06B6D4',
  collapseBtn: '#A9BFC9',
  sectionLabel: '#7A95A6',
};

/** Static sidebar section titles — Quick Access, Modules, System */
export const SIDEBAR_SECTION_LABELS = {
  'Quick Access': {
    color: '#7A95A6',
    bg: 'transparent',
    accent: '#2DD4BF',
  },
  Modules: {
    color: '#7A95A6',
    bg: 'transparent',
    accent: '#2DD4BF',
  },
  System: {
    color: '#7A95A6',
    bg: 'transparent',
    accent: '#2DD4BF',
  },
};

/** Sidebar dimensions — keep in sync with dashboard-layout */
export const SIDEBAR_WIDTH = {
  collapsed: 68,
  expanded: 260,
};

/** Dashboard shortcut icon boxes */
export const SHORTCUT_PALETTE = {
  green:      { iconBg: 'bg-[#EDF7F1]', icon: 'text-[#1B7A43]' },
  blue:       { iconBg: 'bg-[#EBF3FC]', icon: 'text-[#1565C0]' },
  periwinkle: { iconBg: 'bg-[#ECEFF8]', icon: 'text-[#283593]' },
  pink:       { iconBg: 'bg-[#FDEEEE]', icon: 'text-[#C62828]' },
  cyan:       { iconBg: 'bg-[#E8F4FA]', icon: 'text-[#0277BD]' },
  yellow:     { iconBg: 'bg-[#FEF6E7]', icon: 'text-[#B45309]' },
  orange:     { iconBg: 'bg-[#FEF3E6]', icon: 'text-[#C2410C]' },
  slate:      { iconBg: 'bg-slate-100', icon: 'text-slate-700' },
};

/** KPI card icon colors */
export const KPI_PALETTE = {
  green:      { iconBg: 'bg-[#EDF7F1]', icon: 'text-[#1B7A43]' },
  blue:       { iconBg: 'bg-[#EBF3FC]', icon: 'text-[#1565C0]' },
  periwinkle: { iconBg: 'bg-[#ECEFF8]', icon: 'text-[#283593]' },
  pink:       { iconBg: 'bg-[#FDEEEE]', icon: 'text-[#C62828]' },
  cyan:       { iconBg: 'bg-[#E8F4FA]', icon: 'text-[#0277BD]' },
};

/** Quick Entry primary button styles — flat sharp enterprise controls */
export const QUICK_ENTRY_TONES = {
  blue: {
    className: 'text-white bg-[#1565C0] border border-[#0D47A1] hover:bg-[#0D47A1] transition-colors',
  },
  green: {
    className: 'text-white bg-[#1B7A43] border border-[#135A31] hover:bg-[#135A31] transition-colors',
  },
  amber: {
    className: 'text-white bg-[#B45309] border border-[#92400E] hover:bg-[#92400E] transition-colors',
  },
  neutral: {
    className: 'bg-white border border-[#CBD5E1] text-slate-800 hover:bg-[#F8FAFC] hover:border-[#1565C0] transition-colors',
  },
};

/** Chart & analytics accent colors */
export const CHART_COLORS = {
  credit:   { primary: '#1B7A43', gradient: '#43A067', tint: '#EDF7F1', text: '#135A31', neon: '#1B7A43' },
  debit:    { primary: '#C62828', gradient: '#E55353', tint: '#FDEEEE', text: '#9A1B1B', neon: '#C62828' },
  profit:   { primary: '#283593', gradient: '#5C6BC0', tint: '#ECEFF8', text: '#1A237E', neon: '#283593' },
  sales:    { primary: '#1565C0', gradient: '#42A5F5', tint: '#EBF3FC', text: '#0D47A1', neon: '#1565C0' },
  customer: { primary: '#283593', gradient: '#5C6BC0', tint: '#ECEFF8', text: '#1A237E', neon: '#283593' },
  supplier: { primary: '#1565C0', gradient: '#42A5F5', tint: '#EBF3FC', text: '#0D47A1', neon: '#1565C0' },
  bills:    { primary: '#1B7A43', gradient: '#43A067', tint: '#EDF7F1', text: '#135A31', neon: '#1B7A43' },
  orders:   { primary: '#0277BD', gradient: '#29B6F6', tint: '#E8F4FA', text: '#01579B', neon: '#0277BD' },
  activity: { primary: '#1565C0', gradient: '#42A5F5', tint: '#EBF3FC', text: '#0D47A1', neon: '#1565C0' },
  kpi:      { primary: '#283593', gradient: '#5C6BC0', tint: '#ECEFF8', text: '#1A237E', neon: '#283593' },
};

/** KPI card theme -> enterprise accent */
export const KPI_NEON = {
  green: CHART_COLORS.credit,
  blue: CHART_COLORS.sales,
  periwinkle: CHART_COLORS.profit,
  cyan: CHART_COLORS.orders,
  pink: CHART_COLORS.debit,
};

/** Crisp thin border tokens per report widget */
export function getReportNeonStyles(accent) {
  const primary = accent?.primary || BRAND.primary.blue;
  const tint = '#F8FAFC';
  const text = accent?.text || primary;
  return {
    primary,
    text,
    card: {
      border: '1px solid #DCE2EA',
      borderTop: `3px solid ${primary}`,
      boxShadow: 'none',
    },
    divider: '#DCE2EA',
    filterBg: tint,
    chartBg: '#FFFFFF',
    chartBorder: '#DCE2EA',
    iconBorder: '#DCE2EA',
    badgeBorder: '#CBD5E1',
    totalColor: text,
  };
}

/** Head Office portal — executive corporate indigo */
export const HQ_BRAND = {
  primary: '#283593',
  primaryMid: '#303F9F',
  primaryDark: '#1A237E',
  navy: '#0F172A',
  navyMid: '#1E293B',
  accent: '#3949AB',
  accentLight: '#5C6BC0',
  secondary: '#334155',
  highlight: '#B45309',
  highlightDark: '#92400E',
  teal: '#0F766E',
  tealDark: '#115E59',
  badge: '#B45309',
  tint: '#ECEFF8',
  tintSoft: '#DCE1F2',
  tintGold: '#FEF6E7',
  text: '#283593',
  textDark: '#1A237E',
};

/** Solid flat surface colors (no gradients) */
export const HQ_GRADIENTS = {
  header: '#1A237E',
  headerAccent: '#283593',
  activeNav: '#ECEFF8',
  btnPrimary: '#283593',
  btnAccent: '#1565C0',
  btnTeal: '#0F766E',
  welcome: '#FFFFFF',
  cardShine: 'none',
};

export const HQ_UI = {
  pageWrap: 'space-y-4 max-w-[1440px] mx-auto',
  card: 'relative bg-white border border-[#DCE2EA]',
  cardHover: 'transition-colors duration-150 hover:border-[#94A3B8]',
  sectionHeader: 'px-4 py-3 border-b border-[#DCE2EA] bg-[#F8FAFC]',
  moduleGrid: 'p-4 bg-white',
};

export const HQ_MUI = {
  spinner: { color: HQ_BRAND.primary },
  tabs: {
    '& .Mui-selected': { color: HQ_BRAND.primary, fontWeight: 700 },
    '& .MuiTabs-indicator': { bgcolor: HQ_BRAND.primary, height: 2, borderRadius: 0 },
  },
  btnPrimary: {
    bgcolor: HQ_BRAND.primary,
    borderRadius: 0,
    boxShadow: 'none',
    '&:hover': { bgcolor: HQ_BRAND.primaryDark, boxShadow: 'none' },
  },
  chipPrimary: { bgcolor: HQ_BRAND.tint, color: HQ_BRAND.textDark, fontWeight: 700, borderRadius: 0 },
};

export const HQ_SIDEBAR = {
  background: '#FFFFFF',
  bgElevated: '#FFFFFF',
  bgHover: '#F1F5F9',
  bgActive: '#ECEFF8',
  bgActiveGradient: '#ECEFF8',
  border: '#DCE2EA',
  borderStrong: '#CBD5E1',
  text: '#475569',
  textMuted: '#64748B',
  textActive: '#0F172A',
  textOnActive: '#1A237E',
  accent: HQ_BRAND.primary,
  accentMuted: HQ_BRAND.accent,
  accentSoft: HQ_BRAND.tint,
  accentGlow: 'none',
  searchBg: '#FFFFFF',
  searchBorder: '#CBD5E1',
  badgeBg: HQ_BRAND.tintGold,
  badgeText: HQ_BRAND.highlightDark,
  drawerShadow: 'none',
  avatarGradient: HQ_BRAND.primary,
  collapseBtn: '#334155',
  collapseBtnHover: '#1E293B',
  sectionLabel: '#475569',
};

export const HQ_SIDEBAR_SECTION = {
  label: '#475569',
  bg: '#F8FAFC',
  accent: HQ_BRAND.primary,
};

export const HQ_NAV_FN = {
  overview:   nav(HQ_BRAND.primary, HQ_BRAND.textDark, HQ_BRAND.tint, HQ_BRAND.tintSoft),
  branches:   nav('#1565C0', '#0D47A1', '#EBF3FC', '#DCEBFA'),
  users:      nav('#0277BD', '#01579B', '#E8F4FA', '#D4EAF6'),
  reports:    nav(HQ_BRAND.primary, HQ_BRAND.textDark, HQ_BRAND.tint, HQ_BRAND.tintSoft),
  monitoring: nav('#1B7A43', '#135A31', '#EDF7F1', '#D7EFE1'),
  settings:   nav('#475569', '#334155', '#F8FAFC', '#F1F5F9'),
};

export const HQ_KPI_PALETTE = {
  indigo: { iconBg: 'bg-[#ECEFF8]', icon: 'text-[#283593]', ring: '' },
  violet: { iconBg: 'bg-[#EBF3FC]', icon: 'text-[#1565C0]', ring: '' },
  green:  { iconBg: 'bg-[#EDF7F1]', icon: 'text-[#1B7A43]', ring: '' },
  cyan:   { iconBg: 'bg-[#E8F4FA]', icon: 'text-[#0277BD]', ring: '' },
  gold:   { iconBg: 'bg-[#FEF6E7]', icon: 'text-[#B45309]', ring: '' },
};

export const HQ_SHORTCUT_PALETTE = {
  indigo: { iconBg: 'bg-[#ECEFF8]', icon: 'text-[#283593]' },
  violet: { iconBg: 'bg-[#EBF3FC]', icon: 'text-[#1565C0]' },
  cyan:   { iconBg: 'bg-[#E8F4FA]', icon: 'text-[#0277BD]' },
  green:  { iconBg: 'bg-[#EDF7F1]', icon: 'text-[#1B7A43]' },
  gold:   { iconBg: 'bg-[#FEF6E7]', icon: 'text-[#B45309]' },
  slate:  { iconBg: 'bg-slate-100', icon: 'text-slate-700' },
};

export const HQ_QUICK_ENTRY_TONES = {
  indigo: {
    className: 'text-white bg-[#283593] border border-[#1A237E] hover:bg-[#1A237E] transition-colors',
  },
  violet: {
    className: 'text-white bg-[#1565C0] border border-[#0D47A1] hover:bg-[#0D47A1] transition-colors',
  },
  neutral: {
    className: 'bg-white border border-[#CBD5E1] text-slate-800 hover:bg-[#F8FAFC] hover:border-[#283593] transition-colors',
  },
};

export const HQ_REPORT = {
  section: 'bg-[#F3F5F8] border border-[#DCE2EA] p-4 space-y-4',
  card: 'bg-white border border-[#DCE2EA] overflow-hidden',
  filterHeader: 'px-4 py-3 bg-[#1A237E] text-white flex flex-wrap items-center justify-between gap-3',
};

/** Dashboard analytics / report widgets — sharp square enterprise panels */
export const REPORT = {
  section: 'bg-white border border-[#DCE2EA] p-4 md:p-5 space-y-4',
  sectionHeader: 'flex items-center gap-3 pb-3 border-b border-[#DCE2EA]',
  sectionIcon: 'w-9 h-9 bg-[#1565C0] flex items-center justify-center shrink-0',
  cardBase: 'bg-white overflow-hidden transition-colors duration-150',
  cardInner: 'px-4 py-3.5',
  kpiWrap: 'overflow-hidden',
  kpiGrid: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 p-4',
  kpiCardBase: 'bg-white p-4 transition-colors duration-150',
  filterBar: 'bg-white border border-[#DCE2EA] overflow-hidden',
  filterHeader: 'px-4 py-3 bg-[#1565C0] text-white flex flex-wrap items-center justify-between gap-3',
  filterBody: 'px-4 py-2.5 flex flex-wrap items-center gap-2 border-b border-[#DCE2EA] bg-[#F8FAFC]',
  input: 'text-xs font-medium text-slate-800 bg-white border border-[#CBD5E1] px-2.5 py-1.5 focus:outline-none focus:border-[#1565C0] transition-colors',
  datePill: 'flex items-center gap-1.5 bg-white border border-[#CBD5E1] px-2 py-1',
  presetWrap: 'flex items-center gap-0 bg-[#F1F5F9] p-0.5 border border-[#CBD5E1]',
  presetBtn: 'px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-white hover:text-[#1565C0] transition-colors',
  presetBtnActive: 'bg-white text-[#1565C0] border border-[#CBD5E1]',
  chartArea: 'mx-4 mb-3 border border-[#DCE2EA] p-3 min-h-[260px] bg-white',
  legendRow: 'px-4 pb-2.5 flex flex-wrap items-center gap-4 border-b border-[#DCE2EA]',
  footer: 'mx-4 mb-3 px-3 py-2 border-t border-[#DCE2EA] flex flex-wrap items-center justify-between gap-x-3 gap-y-1',
  badge: 'text-[10px] font-semibold px-2 py-0.5 border border-[#CBD5E1] bg-[#F8FAFC] text-slate-700',
  trendUp: 'text-[11px] font-semibold text-[#1B7A43] tabular-nums',
  trendDown: 'text-[11px] font-semibold text-[#C62828] tabular-nums',
  trendMuted: 'text-[11px] text-slate-500',
};
