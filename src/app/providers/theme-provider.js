'use client';

import { useEffect } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

const FONT_STACK = "'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

const ERP_COLORS = {
  primary: '#1565C0',
  primaryLight: '#1E88E5',
  primaryDark: '#0D47A1',
  primaryTint: '#EBF3FC',
  secondary: '#334155',
  secondaryLight: '#475569',
  secondaryDark: '#1E293B',
  success: '#1B7A43',
  successLight: '#2E965A',
  successDark: '#135A31',
  warning: '#B45309',
  warningLight: '#D97706',
  warningDark: '#92400E',
  error: '#C62828',
  errorLight: '#E53935',
  errorDark: '#9A1B1B',
  info: '#0277BD',
  infoLight: '#039BE5',
  infoDark: '#01579B',
  canvas: '#F3F5F8',
  surface: '#FFFFFF',
  surfaceSubtle: '#F8FAFC',
  surfaceHeader: '#F1F5F9',
  border: '#DCE2EA',
  borderStrong: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
};

const theme = createTheme({
  shape: {
    borderRadius: 0,
  },
  palette: {
    mode: 'light',
    primary: {
      main: ERP_COLORS.primary,
      light: ERP_COLORS.primaryLight,
      dark: ERP_COLORS.primaryDark,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: ERP_COLORS.secondary,
      light: ERP_COLORS.secondaryLight,
      dark: ERP_COLORS.secondaryDark,
      contrastText: '#FFFFFF',
    },
    success: {
      main: ERP_COLORS.success,
      light: ERP_COLORS.successLight,
      dark: ERP_COLORS.successDark,
      contrastText: '#FFFFFF',
    },
    warning: {
      main: ERP_COLORS.warning,
      light: ERP_COLORS.warningLight,
      dark: ERP_COLORS.warningDark,
      contrastText: '#FFFFFF',
    },
    error: {
      main: ERP_COLORS.error,
      light: ERP_COLORS.errorLight,
      dark: ERP_COLORS.errorDark,
      contrastText: '#FFFFFF',
    },
    info: {
      main: ERP_COLORS.info,
      light: ERP_COLORS.infoLight,
      dark: ERP_COLORS.infoDark,
      contrastText: '#FFFFFF',
    },
    background: {
      default: ERP_COLORS.canvas,
      paper: ERP_COLORS.surface,
    },
    text: {
      primary: ERP_COLORS.textPrimary,
      secondary: ERP_COLORS.textSecondary,
      disabled: '#94A3B8',
    },
    divider: ERP_COLORS.border,
    action: {
      hover: 'rgba(15, 23, 42, 0.04)',
      selected: 'rgba(21, 101, 192, 0.08)',
      focus: 'rgba(21, 101, 192, 0.12)',
    },
  },
  typography: {
    fontFamily: FONT_STACK,
    h1: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.015em', lineHeight: 1.25, color: ERP_COLORS.textPrimary },
    h2: { fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.015em', lineHeight: 1.25, color: ERP_COLORS.textPrimary },
    h3: { fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.3, color: ERP_COLORS.textPrimary },
    h4: { fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.3, color: ERP_COLORS.textPrimary },
    h5: { fontSize: '1.05rem', fontWeight: 700, letterSpacing: '-0.005em', lineHeight: 1.35, color: ERP_COLORS.textPrimary },
    h6: { fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.4, color: ERP_COLORS.textPrimary },
    subtitle1: { fontSize: '0.9375rem', fontWeight: 600, lineHeight: 1.45 },
    subtitle2: { fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.4 },
    body1: { fontSize: '0.875rem', lineHeight: 1.5, color: ERP_COLORS.textPrimary },
    body2: { fontSize: '0.8125rem', lineHeight: 1.45, color: ERP_COLORS.textSecondary },
    caption: { fontSize: '0.75rem', lineHeight: 1.4, color: ERP_COLORS.textMuted },
    overline: { fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', lineHeight: 1.4 },
    button: { fontSize: '0.8125rem', fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none' },
  },
  shadows: [
    'none',
    '0 1px 2px rgba(15, 23, 42, 0.06)',
    '0 1px 3px rgba(15, 23, 42, 0.08)',
    '0 2px 6px rgba(15, 23, 42, 0.08)',
    '0 3px 8px rgba(15, 23, 42, 0.10)',
    '0 4px 12px rgba(15, 23, 42, 0.10)',
    '0 4px 14px rgba(15, 23, 42, 0.10)',
    '0 6px 16px rgba(15, 23, 42, 0.12)',
    '0 8px 20px rgba(15, 23, 42, 0.12)',
    ...Array(16).fill('0 8px 24px rgba(15, 23, 42, 0.14)'),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: ERP_COLORS.canvas,
          color: ERP_COLORS.textPrimary,
          fontFamily: FONT_STACK,
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 0,
          backgroundImage: 'none',
        },
        outlined: {
          borderColor: ERP_COLORS.border,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 0,
          border: `1px solid ${ERP_COLORS.border}`,
          boxShadow: 'none',
          backgroundColor: ERP_COLORS.surface,
        },
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: {
          padding: '12px 16px',
          borderBottom: `1px solid ${ERP_COLORS.border}`,
          backgroundColor: ERP_COLORS.surfaceSubtle,
        },
        title: {
          fontSize: '0.9375rem',
          fontWeight: 700,
          color: ERP_COLORS.textPrimary,
        },
        subheader: {
          fontSize: '0.75rem',
          color: ERP_COLORS.textMuted,
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: '16px',
          '&:last-child': {
            paddingBottom: '16px',
          },
        },
      },
    },
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: 'none',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRadius: 0,
          boxShadow: 'none',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
        size: 'small',
      },
      styleOverrides: {
        root: {
          borderRadius: 0,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.8125rem',
          minHeight: 34,
          padding: '6px 14px',
          boxShadow: 'none',
          transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        sizeSmall: {
          minHeight: 32,
          padding: '5px 12px',
          fontSize: '0.8125rem',
        },
        sizeMedium: {
          minHeight: 36,
          padding: '7px 16px',
          fontSize: '0.8125rem',
        },
        sizeLarge: {
          minHeight: 40,
          padding: '9px 20px',
          fontSize: '0.875rem',
        },
        outlined: {
          borderColor: ERP_COLORS.borderStrong,
          '&:hover': {
            borderColor: ERP_COLORS.primary,
            backgroundColor: ERP_COLORS.primaryTint,
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          transition: 'background-color 0.15s ease, color 0.15s ease',
        },
      },
    },
    MuiButtonGroup: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 0,
        },
        grouped: {
          borderRadius: 0,
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          borderRadius: 0,
        },
        grouped: {
          borderRadius: 0,
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.8125rem',
          borderColor: ERP_COLORS.borderStrong,
          '&.Mui-selected': {
            backgroundColor: ERP_COLORS.primary,
            color: '#FFFFFF',
            borderColor: ERP_COLORS.primary,
            '&:hover': {
              backgroundColor: ERP_COLORS.primaryDark,
            },
          },
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.16)',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: 'small',
        variant: 'outlined',
      },
    },
    MuiFormControl: {
      defaultProps: {
        size: 'small',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          backgroundColor: '#FFFFFF',
          fontSize: '0.9rem',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: ERP_COLORS.borderStrong,
            borderRadius: 0,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#94A3B8',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: ERP_COLORS.primary,
            borderWidth: '1.5px',
          },
          '&.Mui-disabled': {
            backgroundColor: '#F8FAFC',
          },
        },
        input: {
          padding: '13px 14px',
          fontSize: '0.9375rem',
          lineHeight: 1.45,
        },
        inputSizeSmall: {
          padding: '10.5px 12px',
          fontSize: '0.9rem',
          lineHeight: 1.4,
        },
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          borderRadius: 0,
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: '0.9rem',
          fontWeight: 500,
          color: ERP_COLORS.textSecondary,
          '&.Mui-focused': {
            color: ERP_COLORS.primary,
          },
        },
        outlined: {
          transform: 'translate(14px, 13px) scale(1)',
          '&.MuiInputLabel-sizeSmall': {
            transform: 'translate(12px, 11px) scale(1)',
          },
          '&.MuiInputLabel-shrink': {
            transform: 'translate(14px, -9px) scale(0.78)',
          },
        },
      },
    },
    MuiSelect: {
      defaultProps: {
        size: 'small',
      },
      styleOverrides: {
        select: {
          borderRadius: 0,
          fontSize: '0.9rem',
          lineHeight: 1.4,
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        inputRoot: {
          padding: '9px 10px',
          '& .MuiAutocomplete-input': {
            padding: '4px 6px',
            fontSize: '0.9375rem',
          },
          '&.MuiInputBase-sizeSmall': {
            padding: '6px 9px',
            '& .MuiAutocomplete-input': {
              padding: '4.5px 5px',
              fontSize: '0.9rem',
            },
          },
        },
        paper: {
          borderRadius: 0,
          border: `1px solid ${ERP_COLORS.borderStrong}`,
          boxShadow: '0 4px 14px rgba(15, 23, 42, 0.12)',
        },
        option: {
          fontSize: '0.875rem',
          minHeight: 38,
          '&[aria-selected="true"]': {
            backgroundColor: ERP_COLORS.primaryTint,
            color: ERP_COLORS.primaryDark,
            fontWeight: 600,
          },
        },
        tag: {
          borderRadius: 0,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 0,
          border: `1px solid ${ERP_COLORS.borderStrong}`,
          boxShadow: '0 4px 14px rgba(15, 23, 42, 0.12)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontSize: '0.8125rem',
          minHeight: 34,
          '&.Mui-selected': {
            backgroundColor: ERP_COLORS.primaryTint,
            color: ERP_COLORS.primaryDark,
            fontWeight: 600,
            '&:hover': {
              backgroundColor: '#DCEBFA',
            },
          },
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          borderRadius: 0,
          border: `1px solid ${ERP_COLORS.borderStrong}`,
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.12)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 0,
          border: `1px solid ${ERP_COLORS.borderStrong}`,
          boxShadow: '0 12px 32px rgba(15, 23, 42, 0.18)',
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: '1rem',
          fontWeight: 700,
          padding: '14px 20px',
          borderBottom: `1px solid ${ERP_COLORS.border}`,
          backgroundColor: ERP_COLORS.surfaceSubtle,
          color: ERP_COLORS.textPrimary,
          '& .MuiTypography-root': {
            color: 'inherit',
          },
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: '18px 20px',
        },
        dividers: {
          borderColor: ERP_COLORS.border,
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: '12px 20px',
          borderTop: `1px solid ${ERP_COLORS.border}`,
          backgroundColor: ERP_COLORS.surfaceSubtle,
          gap: '8px',
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          border: `1px solid ${ERP_COLORS.border}`,
          boxShadow: 'none',
          backgroundColor: ERP_COLORS.surface,
        },
      },
    },
    MuiTable: {
      defaultProps: {
        size: 'small',
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: ERP_COLORS.surfaceHeader,
            color: ERP_COLORS.secondary,
            fontWeight: 700,
            fontSize: '0.725rem',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            borderBottom: `2px solid ${ERP_COLORS.borderStrong}`,
            padding: '10px 12px',
            whiteSpace: 'nowrap',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontSize: '0.8125rem',
          padding: '8px 12px',
          borderBottom: `1px solid #E8EDF3`,
          color: ERP_COLORS.textPrimary,
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background-color 0.12s ease',
          '&.MuiTableRow-hover:hover': {
            backgroundColor: '#F4F8FD',
          },
          '&.Mui-selected': {
            backgroundColor: ERP_COLORS.primaryTint,
            '&:hover': {
              backgroundColor: '#DCEBFA',
            },
          },
        },
      },
    },
    MuiTablePagination: {
      styleOverrides: {
        root: {
          borderTop: `1px solid ${ERP_COLORS.border}`,
          backgroundColor: ERP_COLORS.surfaceSubtle,
          fontSize: '0.8125rem',
        },
        selectLabel: {
          fontSize: '0.75rem',
          color: ERP_COLORS.textSecondary,
        },
        displayedRows: {
          fontSize: '0.75rem',
          fontWeight: 600,
          color: ERP_COLORS.textPrimary,
        },
      },
    },
    MuiPaginationItem: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontSize: '0.8125rem',
          fontWeight: 600,
          border: `1px solid ${ERP_COLORS.border}`,
          margin: '0 2px',
          '&.Mui-selected': {
            backgroundColor: ERP_COLORS.primary,
            color: '#FFFFFF',
            borderColor: ERP_COLORS.primary,
            '&:hover': {
              backgroundColor: ERP_COLORS.primaryDark,
            },
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          minHeight: 40,
          borderBottom: `1px solid ${ERP_COLORS.border}`,
        },
        indicator: {
          height: 2,
          borderRadius: 0,
          backgroundColor: ERP_COLORS.primary,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.8125rem',
          minHeight: 40,
          padding: '8px 16px',
          color: ERP_COLORS.textSecondary,
          '&.Mui-selected': {
            color: ERP_COLORS.primary,
            fontWeight: 700,
          },
        },
      },
    },
    MuiChip: {
      defaultProps: {
        size: 'small',
      },
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontWeight: 600,
          fontSize: '0.725rem',
          height: 24,
        },
        label: {
          paddingLeft: 8,
          paddingRight: 8,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          border: '1px solid',
          fontSize: '0.8125rem',
          padding: '6px 14px',
        },
        standardSuccess: {
          backgroundColor: '#EDF7F1',
          borderColor: '#B7DFC8',
          color: '#135A31',
        },
        standardError: {
          backgroundColor: '#FDEEEE',
          borderColor: '#F5BDBD',
          color: '#9A1B1B',
        },
        standardWarning: {
          backgroundColor: '#FEF6E7',
          borderColor: '#F3D39B',
          color: '#92400E',
        },
        standardInfo: {
          backgroundColor: '#E8F4FA',
          borderColor: '#B3DDF2',
          color: '#01579B',
        },
      },
    },
    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: '0 4px 14px rgba(15, 23, 42, 0.16)',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 0,
          backgroundColor: '#1E293B',
          color: '#FFFFFF',
          fontSize: '0.725rem',
          fontWeight: 500,
          padding: '6px 10px',
        },
        arrow: {
          color: '#1E293B',
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontWeight: 700,
        },
      },
    },
    MuiBadge: {
      styleOverrides: {
        badge: {
          borderRadius: 0,
          fontWeight: 700,
          fontSize: '0.6875rem',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          padding: 6,
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          padding: 6,
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: {
          padding: 8,
        },
        track: {
          borderRadius: 0,
        },
        thumb: {
          borderRadius: 0,
          boxShadow: 'none',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          height: 4,
          backgroundColor: '#E2E8F0',
        },
        bar: {
          borderRadius: 0,
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
        },
      },
    },
    MuiAccordion: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: '0 !important',
          border: `1px solid ${ERP_COLORS.border}`,
          '&:before': {
            display: 'none',
          },
        },
      },
    },
    MuiBreadcrumbs: {
      styleOverrides: {
        root: {
          fontSize: '0.75rem',
          color: ERP_COLORS.textMuted,
        },
        separator: {
          marginLeft: 6,
          marginRight: 6,
          color: '#94A3B8',
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: ERP_COLORS.border,
        },
      },
    },
  },
});

export default function CustomThemeProvider({ children }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      const t = e.target;
      if (!t || typeof t.type !== 'string') return;
      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && t.type === 'number') {
        e.preventDefault();
      }
    };

    const handleWheel = (e) => {
      const t = e.target;
      if (!t || typeof t.type !== 'string' || t.type !== 'number') return;
      if (typeof t.blur === 'function') t.blur();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
