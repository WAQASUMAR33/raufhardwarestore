'use client';

import { Suspense, useState, useMemo, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Box,
  Typography,
  CircularProgress,
  Card,
  CardContent,
  Stack,
  IconButton,
  Button,
} from '@mui/material';
import {
  Badge as BadgeIcon,
  EventNote as EventNoteIcon,
  TableChart as TableChartIcon,
  Payments as PaymentsIcon,
  AccountBalanceWallet,
  Receipt as ReceiptIcon,
  ArrowForward,
  ChevronRight,
  ArrowBack,
} from '@mui/icons-material';
import DashboardLayout from '../components/dashboard-layout';
import { BRAND, COMPANY } from '@/lib/brand-theme';
import { HrRefreshProvider, useHrRefresh, HR_KEYS } from './context/HrRefreshContext';
import HrActiveModule from './components/HrActiveModule';

const LEGACY_TAB_MAP = {
  employees: 'employees',
  attendance: 'attendance',
  salary: 'salary-sheet',
  payroll: 'salary-sheet',
  'salary-management': 'salary-sheet',
};

const HR_MODULES = [
  {
    id: 'employees',
    title: 'Employee Register',
    description: 'Register staff, set starting account balance, salary, and leave limits — syncs to Employee Account Ledger.',
    icon: BadgeIcon,
    accent: '#1565C0',
    accentDark: '#0D47A1',
    tint: '#dbeafe',
  },
  {
    id: 'attendance',
    title: 'Attendance Sheet',
    description: 'Mark daily present, leave, absent, and half-day attendance.',
    icon: EventNoteIcon,
    accent: '#059669',
    accentDark: '#047857',
    tint: '#d1fae5',
  },
  {
    id: 'salary-sheet',
    title: 'Salary Sheet',
    description: 'Review monthly salary breakdown for all employees.',
    icon: TableChartIcon,
    accent: '#d97706',
    accentDark: '#b45309',
    tint: '#fef3c7',
  },
  {
    id: 'salary-clearance',
    title: 'Pay Salary',
    description: 'Pay staff for the month from cash or bank. See a simple total, then print the salary receipt.',
    icon: PaymentsIcon,
    accent: '#7c3aed',
    accentDark: '#6d28d9',
    tint: '#ede9fe',
  },
  {
    id: 'salary-advance',
    title: 'Salary Advance',
    description: 'Record mid-month advances and track employee balances.',
    icon: AccountBalanceWallet,
    accent: '#e11d48',
    accentDark: '#be123c',
    tint: '#ffe4e6',
  },
  {
    id: 'employee-ledger',
    title: 'Employee Account Ledger',
    description: 'View each employee’s account balance — starting amount, advances, receipts, and salary recovery.',
    icon: AccountBalanceWallet,
    accent: '#0d9488',
    accentDark: '#0f766e',
    tint: '#ccfbf1',
  },
  {
    id: 'employee-receive',
    title: 'Receive Payment',
    description: 'Record cash/bank received from employees with printable PDF receipts.',
    icon: PaymentsIcon,
    accent: '#0284c7',
    accentDark: '#0369a1',
    tint: '#e0f2fe',
  },
  {
    id: 'salary-receipt',
    title: 'Salary Receipt',
    description: 'Re-print paid salaries — bilingual A5 invoice (Urdu/English) with attendance grid.',
    icon: ReceiptIcon,
    accent: '#4f46e5',
    accentDark: '#4338ca',
    tint: '#e0e7ff',
  },
];

const HR_MODULE_COUNT = HR_MODULES.length;

function ModuleNavCard({ module, badge, onClick }) {
  const Icon = module.icon;

  return (
    <Card
      onClick={onClick}
      elevation={0}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      sx={{
        borderRadius: 0,
        border: '1px solid #DCE2EA',
        borderTop: `3px solid ${module.accent}`,
        bgcolor: '#FFFFFF',
        boxShadow: 'none',
        cursor: 'pointer',
        height: '100%',
        position: 'relative',
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
        '&:hover, &:focus-visible': {
          outline: 'none',
          borderColor: module.accent,
          bgcolor: '#FAFCFF',
          '& .module-open-pill': {
            bgcolor: module.accent,
            color: '#FFFFFF',
            borderColor: module.accent,
          },
        },
      }}
    >
      {badge > 0 && (
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            minWidth: 22,
            height: 22,
            px: 0.75,
            borderRadius: 0,
            bgcolor: '#C62828',
            color: '#FFFFFF',
            fontSize: '0.7rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1,
          }}
        >
          {badge}
        </Box>
      )}
      <CardContent
        sx={{
          p: 2,
          '&:last-child': { pb: 2 },
          display: 'flex',
          flexDirection: 'column',
          minHeight: { xs: 158, md: 168 },
        }}
      >
        <Box
          className="module-icon-wrap"
          sx={{
            width: 38,
            height: 38,
            borderRadius: 0,
            bgcolor: module.tint,
            border: `1px solid ${module.accent}35`,
            color: module.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 1.5,
            flexShrink: 0,
          }}
        >
          <Icon sx={{ fontSize: 20 }} />
        </Box>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: '0.95rem',
            color: '#0F172A',
            mb: 0.5,
            lineHeight: 1.25,
          }}
        >
          {module.title}
        </Typography>
        <Typography
          sx={{
            fontSize: '0.8rem',
            color: '#64748B',
            lineHeight: 1.5,
            flex: 1,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {module.description}
        </Typography>
        <Stack
          direction="row"
          alignItems="center"
          className="module-open-pill"
          sx={{
            mt: 1.75,
            alignSelf: 'flex-start',
            gap: 0.35,
            px: 1.25,
            py: 0.4,
            borderRadius: 0,
            border: `1px solid ${module.accent}50`,
            bgcolor: '#FFFFFF',
            color: module.accent,
            fontWeight: 700,
            fontSize: '0.725rem',
            letterSpacing: '0.02em',
            transition: 'background-color 0.15s ease, color 0.15s ease',
          }}
        >
          <span>Open Module</span>
          <ChevronRight sx={{ fontSize: 15 }} />
        </Stack>
      </CardContent>
    </Card>
  );
}

function HrPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const contentRef = useRef(null);

  const moduleParam = searchParams.get('module');
  const tabParam = searchParams.get('tab');
  const rawModule = moduleParam || (tabParam ? LEGACY_TAB_MAP[tabParam] : null);
  const activeModule = HR_MODULES.some((m) => m.id === rawModule) ? rawModule : null;

  const [contentVisible, setContentVisible] = useState(true);

  const activeModuleMeta = useMemo(
    () => HR_MODULES.find((m) => m.id === activeModule),
    [activeModule]
  );

  const isFlatModule = ['attendance', 'salary-sheet', 'salary-clearance', 'salary-advance', 'employee-ledger', 'employee-receive', 'salary-receipt'].includes(activeModule);
  const isViewportFitModule = activeModule === 'salary-advance' || activeModule === 'employee-receive';
  const isWideHrModule = activeModule === 'employee-ledger';
  const isEdgeToEdgeModule =
    activeModule === 'employee-ledger' || activeModule === 'salary-advance' || activeModule === 'employee-receive';
  /** Module renders its own toolbar — skip duplicate HR breadcrumb strip */
  const hideFlatModuleTopChrome = activeModule === 'employee-ledger';
  const hideHrHubHeader = false;
  const { invalidate } = useHrRefresh();

  const openModule = (moduleId) => {
    if (moduleId === activeModule) return;
    router.push(`/dashboard/hr?module=${moduleId}`, { scroll: false });
    setContentVisible(true);
    requestAnimationFrame(() => {
      contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const backToHub = () => {
    router.push('/dashboard/hr', { scroll: false });
    setContentVisible(true);
    invalidate([HR_KEYS.summary, HR_KEYS.employees, HR_KEYS.payroll, HR_KEYS.advances, HR_KEYS.ledger]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <DashboardLayout>
      <Box
        sx={{
          maxWidth: isEdgeToEdgeModule && activeModule ? 'none' : 1440,
          mx: isEdgeToEdgeModule && activeModule ? 0 : 'auto',
          width: isEdgeToEdgeModule && activeModule ? '100%' : 'auto',
          pb: isEdgeToEdgeModule && activeModule ? 0 : 4,
          ...(isWideHrModule && activeModule
            ? {
                mt: { xs: -1.5, md: -2.5 },
                mx: { xs: -1.5, md: -2.5 },
                mb: { xs: -1.5, md: -2.5 },
                width: { xs: 'calc(100% + 24px)', md: 'calc(100% + 40px)' },
              }
            : {}),
          ...(isViewportFitModule && activeModule
            ? { height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column', flex: 1 }
            : {}),
        }}
      >
        {/* Hub: module grid */}
        {!activeModule && (
          <Box
            sx={{
              opacity: contentVisible ? 1 : 0,
              transform: contentVisible ? 'translateY(0)' : 'translateY(8px)',
              transition: 'opacity 0.28s ease, transform 0.28s ease',
            }}
          >
            <Box
              sx={{
                mb: 3,
                px: { xs: 2, md: 3 },
                py: { xs: 2.25, md: 2.5 },
                borderRadius: 0,
                border: '1px solid #e8edf4',
                background: '#F8FAFC',
                boxShadow: '0 4px 24px rgba(15, 23, 42, 0.05)',
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { sm: 'center' },
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Stack direction="row" spacing={1.75} alignItems="center">
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 0,
                    background: '#1565C0',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 14px rgba(26, 85, 227, 0.28)',
                    flexShrink: 0,
                  }}
                >
                  <BadgeIcon sx={{ fontSize: 26 }} />
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.2rem', md: '1.35rem' }, color: '#0f172a', letterSpacing: '-0.02em' }}>
                    HR Management
                  </Typography>
                  <Typography sx={{ fontSize: '0.8125rem', color: '#64748b', mt: 0.35, maxWidth: 520 }}>
                    {COMPANY.nameShort} — choose a module for employees, payroll, and staff accounts.
                  </Typography>
                </Box>
              </Stack>
              <Box
                sx={{
                  px: 2,
                  py: 1.15,
                  borderRadius: 0,
                  background: '#F8FAFC',
                  border: `1px solid ${BRAND.primary.blue}22`,
                  textAlign: { xs: 'left', sm: 'center' },
                  minWidth: { sm: 108 },
                  boxShadow: '0 2px 8px rgba(26, 85, 227, 0.08)',
                }}
              >
                <Typography sx={{ fontSize: '0.62rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Modules
                </Typography>
                <Typography
                  sx={{
                    fontSize: '1.5rem',
                    fontWeight: 900,
                    lineHeight: 1.1,
                    fontFamily: 'monospace',
                    background: '#1565C0',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {HR_MODULE_COUNT}
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
                gap: { xs: 1.75, md: 2.25 },
                alignItems: 'stretch',
              }}
            >
              {HR_MODULES.map((module, index) => (
                <ModuleNavCard
                  key={module.id}
                  module={module}
                  badge={0}
                  index={index}
                  onClick={() => openModule(module.id)}
                />
              ))}
            </Box>
          </Box>
        )}

        {/* Module view */}
        {activeModule && activeModuleMeta && (
          <Box
            ref={contentRef}
            sx={{
              ...(isViewportFitModule && {
                flex: 1,
                minHeight: 0,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }),
            }}
          >
            {!hideHrHubHeader && !isViewportFitModule && !hideFlatModuleTopChrome && (
              <Box sx={{ mb: isFlatModule ? 1.5 : 2, flexShrink: 0 }}>
                <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                  <Button
                    startIcon={<ArrowBack />}
                    onClick={backToHub}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 700,
                      color: '#64748b',
                      '&:hover': { bgcolor: '#f1f5f9', color: '#0f172a' },
                    }}
                  >
                    HR Dashboard
                  </Button>
                  <ChevronRight sx={{ color: '#cbd5e1', fontSize: 20 }} />
                  <Typography sx={{ fontWeight: 800, color: '#0f172a' }}>{activeModuleMeta.title}</Typography>
                </Stack>
                {isFlatModule && !isViewportFitModule && (
                  <Typography sx={{ fontSize: '0.8125rem', color: '#64748b', mt: 0.75, pl: 0.5 }}>
                    {activeModuleMeta.description}
                  </Typography>
                )}
              </Box>
            )}

            <Box
              sx={{
                borderRadius: 0,
                border: hideHrHubHeader || isFlatModule ? 'none' : '1px solid #e8edf4',
                bgcolor: hideHrHubHeader ? 'transparent' : '#ffffff',
                boxShadow: hideHrHubHeader || isFlatModule ? 'none' : '0 4px 24px rgba(15, 23, 42, 0.06)',
                overflow: 'hidden',
                ...(isViewportFitModule && { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }),
              }}
            >
              {!hideHrHubHeader && !isFlatModule && (
                <Box
                  sx={{
                    px: { xs: 2, md: 2.5 },
                    py: 2,
                    borderBottom: '1px solid #e8edf4',
                    background: '#F8FAFC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1.5,
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 0,
                        bgcolor: '#fff',
                        color: activeModuleMeta.accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
                      }}
                    >
                      <activeModuleMeta.icon sx={{ fontSize: 24 }} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', color: '#0f172a' }}>
                        {activeModuleMeta.title}
                      </Typography>
                      <Typography sx={{ fontSize: '0.8125rem', color: '#64748b', maxWidth: 480 }}>
                        {activeModuleMeta.description}
                      </Typography>
                    </Box>
                  </Stack>
                  <IconButton
                    onClick={backToHub}
                    sx={{
                      bgcolor: '#fff',
                      border: '1px solid #e2e8f0',
                      '&:hover': { bgcolor: '#f8fafc' },
                    }}
                  >
                    <ArrowForward sx={{ transform: 'rotate(180deg)', fontSize: 20 }} />
                  </IconButton>
                </Box>
              )}

              <Box
                key={activeModule}
                sx={{
                  p: isFlatModule ? 0 : { xs: 1.5, md: 2.5 },
                  ...(isViewportFitModule
                    ? { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
                    : isWideHrModule
                      ? { opacity: contentVisible ? 1 : 0, transition: 'opacity 0.25s ease' }
                      : {
                          opacity: contentVisible ? 1 : 0,
                          transform: contentVisible ? 'translateY(0)' : 'translateY(12px)',
                          transition: 'opacity 0.3s ease, transform 0.3s ease',
                        }),
                }}
              >
                <HrActiveModule moduleId={activeModule} backToHub={backToHub} />
              </Box>
            </Box>
          </Box>
        )}
      </Box>
    </DashboardLayout>
  );
}

export default function HrPage() {
  return (
    <Suspense
      fallback={
        <DashboardLayout>
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
            <CircularProgress sx={{ color: BRAND.primary.blue }} />
          </Box>
        </DashboardLayout>
      }
    >
      <HrRefreshProvider>
        <HrPageContent />
      </HrRefreshProvider>
    </Suspense>
  );
}
