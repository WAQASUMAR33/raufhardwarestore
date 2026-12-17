'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Typography,
  Tooltip,
  Menu,
  MenuItem,
  Divider,
  TextField,
  InputAdornment,
  Popper,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  ClickAwayListener,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  NotificationsNone as NotificationsIcon,
  HomeOutlined as HomeIcon,
  Logout as LogoutIcon,
  AddShoppingCart as SaleIcon,
  ShoppingBagOutlined as PurchaseIcon,
  AssignmentOutlined as OrderIcon,
  MenuBookOutlined as LedgerIcon,
  PeopleOutline as AccountsIcon,
  KeyboardArrowDown as ArrowDownIcon,
  CalendarTodayOutlined as CalendarIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { getStaffRoleName, canStaffAccessPath, getRoleDisplayName } from '@/lib/staff-access';
import { COMPANY } from '@/lib/brand-theme';
import { useBranding } from '@/app/providers/branding-provider';

function getUserDisplayName(user) {
  const name = (user?.full_name || '').trim();
  if (name) return name;
  const email = (user?.email || '').trim();
  if (email) return email.split('@')[0];
  return 'User';
}

function getUserRoleLabel(user) {
  const role = getStaffRoleName(user) || user?.role;
  return getRoleDisplayName(role);
}

const QUICK_JUMP_ROUTES = [
  { label: 'Dashboard Overview', path: '/dashboard' },
  { label: 'Sales & Billing', path: '/dashboard/sales' },
  { label: 'New Purchase', path: '/dashboard/purchases?view=create' },
  { label: 'Purchase List', path: '/dashboard/purchases' },
  { label: 'Order List', path: '/dashboard/orders' },
  { label: 'Hold Bills', path: '/dashboard/hold-bills' },
  { label: 'Quotations', path: '/dashboard/quotations' },
  { label: 'Products & Inventory', path: '/dashboard/products' },
  { label: 'Categories', path: '/dashboard/categories' },
  { label: 'Brands', path: '/dashboard/brands' },
  { label: 'Accounts / Customers', path: '/dashboard/customers' },
  { label: 'Payment Promises', path: '/dashboard/payment-promises' },
  { label: 'Ledger & Payments', path: '/dashboard/finance' },
  { label: 'Bank Accounts', path: '/dashboard/bank-accounts' },
  { label: 'Expenses', path: '/dashboard/expenses' },
  { label: 'Day End Closing', path: '/dashboard/day-end' },
  { label: 'HR Management', path: '/dashboard/hr' },
  { label: 'Reports Directory', path: '/dashboard/reports' },
  { label: 'Cash Report', path: '/dashboard/reports/cash-report' },
  { label: 'Bank Report', path: '/dashboard/reports/bank-report' },
  { label: 'Stock Report', path: '/dashboard/reports/stock-report' },
  { label: 'Customer Ledger', path: '/dashboard/reports/customer-ledger' },
  { label: 'Balance Sheet', path: '/dashboard/reports/balance-sheet' },
  { label: 'User Management', path: '/dashboard/usermanagement' },
  { label: 'Business Branding', path: '/dashboard/branding' },
  { label: 'Activity Logs', path: '/dashboard/activity-logs' },
];

export default function Header({
  setSidebarOpen,
  activeTab,
  user,
  branchLabel,
  onLogout,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { branding } = useBranding();
  const [currentDate, setCurrentDate] = useState('');
  const [accountAnchor, setAccountAnchor] = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchAnchor, setSearchAnchor] = useState(null);

  useEffect(() => {
    setCurrentDate(
      new Date().toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    );
  }, []);

  const viewParam = searchParams?.get('view');
  const typeParam = searchParams?.get('type');
  const isNewSaleActive = pathname === '/dashboard/sales' && typeParam !== 'return';
  const isNewPurchaseActive =
    pathname === '/dashboard/purchases' &&
    (viewParam === 'create' || viewParam === 'new') &&
    typeParam !== 'return';
  const isOrdersActive = pathname === '/dashboard/orders' && viewParam === 'create';
  const isLedgerActive = pathname === '/dashboard/finance';
  const isAllAccountsActive = pathname === '/dashboard/customers';

  const pageTitle =
    activeTab === 'dashboard'
      ? 'Dashboard'
      : activeTab === 'new-sale'
        ? 'Sales'
        : activeTab === 'customers'
          ? 'Accounts'
          : String(activeTab || 'dashboard')
              .replace(/-/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());

  const branchCode = branchLabel || 'MAIN';
  const userDisplayName = getUserDisplayName(user);
  const userRoleLabel = getUserRoleLabel(user);
  const userInitial = userDisplayName.charAt(0).toUpperCase();

  const canNewSale = user && canStaffAccessPath(user, '/dashboard/sales');
  const canNewPurchase = user && canStaffAccessPath(user, '/dashboard/purchases');
  const canOrders = user && canStaffAccessPath(user, '/dashboard/orders');
  const canLedger = user && canStaffAccessPath(user, '/dashboard/finance');
  const canAccounts = user && canStaffAccessPath(user, '/dashboard/customers');
  const hasHeaderActions = canNewSale || canNewPurchase || canOrders || canLedger || canAccounts;

  const accessibleJumpRoutes = useMemo(() => {
    if (!user) return [];
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    return QUICK_JUMP_ROUTES.filter(
      (r) =>
        canStaffAccessPath(user, r.path.split('?')[0]) &&
        (r.label.toLowerCase().includes(q) || r.path.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [user, globalQuery]);

  const handleJump = (path) => {
    setGlobalQuery('');
    setSearchAnchor(null);
    router.push(path);
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        top: 0,
        zIndex: 30,
        bgcolor: '#FFFFFF',
        color: '#0F172A',
        borderBottom: '1px solid #DCE2EA',
      }}
    >
      {/* Top Enterprise Utility Bar */}
      <Toolbar
        variant="dense"
        sx={{
          minHeight: 42,
          px: { xs: 1.5, md: 2.5 },
          bgcolor: '#0F172A',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        {/* Left: Mobile drawer button + Brand/Branch context */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <IconButton
            onClick={() => setSidebarOpen(true)}
            size="small"
            aria-label="Open navigation menu"
            sx={{ display: { lg: 'none' }, color: '#FFFFFF', p: 0.75, '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
          >
            <MenuIcon sx={{ fontSize: 20 }} />
          </IconButton>

          {branding?.logo_url && (
            <Box
              component="img"
              src={branding.logo_url}
              alt={branding.title}
              sx={{ width: 22, height: 22, objectFit: 'contain', bgcolor: 'rgba(255,255,255,0.08)', p: 0.2, flexShrink: 0 }}
            />
          )}
          <Typography
            sx={{
              fontSize: '0.8rem',
              fontWeight: 700,
              letterSpacing: '0.02em',
              color: '#FFFFFF',
              whiteSpace: 'nowrap',
            }}
          >
            {branding?.title || COMPANY.name}
          </Typography>
          <Box
            component="span"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              alignItems: 'center',
              px: 1,
              py: 0.2,
              bgcolor: '#1565C0',
              color: '#FFFFFF',
              fontSize: '0.6875rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {branchCode}
          </Box>
        </Box>

        {/* Center: Global Quick Search */}
        <Box sx={{ display: { xs: 'none', md: 'block' }, width: 280, maxWidth: '32%' }}>
          <ClickAwayListener onClickAway={() => setSearchAnchor(null)}>
            <Box>
              <TextField
                fullWidth
                size="small"
                value={globalQuery}
                onChange={(e) => {
                  setGlobalQuery(e.target.value);
                  setSearchAnchor(e.currentTarget);
                }}
                onFocus={(e) => {
                  if (globalQuery.trim()) setSearchAnchor(e.currentTarget);
                }}
                placeholder="Quick jump to module or report..."
                aria-label="Global module search"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 16, color: '#94A3B8' }} />
                    </InputAdornment>
                  ),
                  endAdornment: globalQuery ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setGlobalQuery('')} sx={{ p: 0.25, color: '#94A3B8' }}>
                        <CloseIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'rgba(255,255,255,0.09)',
                    height: 30,
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.18)' },
                    '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.35)' },
                    '&.Mui-focused fieldset': { borderColor: '#60A5FA', borderWidth: '1px' },
                  },
                  '& .MuiInputBase-input': {
                    color: '#FFFFFF !important',
                    WebkitTextFillColor: '#FFFFFF !important',
                    fontSize: '0.75rem !important',
                    py: '4px !important',
                    fontWeight: '400 !important',
                  },
                  '& .MuiInputBase-input::placeholder': {
                    color: '#94A3B8 !important',
                    WebkitTextFillColor: '#94A3B8 !important',
                  },
                }}
              />
              <Popper
                open={Boolean(searchAnchor) && accessibleJumpRoutes.length > 0}
                anchorEl={searchAnchor}
                placement="bottom-start"
                style={{ zIndex: 1400, width: searchAnchor?.clientWidth || 280 }}
              >
                <Paper sx={{ border: '1px solid #CBD5E1', boxShadow: '0 6px 20px rgba(15,23,42,0.16)' }}>
                  <List dense disablePadding>
                    {accessibleJumpRoutes.map((r) => (
                      <ListItemButton
                        key={r.path}
                        onClick={() => handleJump(r.path)}
                        sx={{ py: 0.75, px: 1.5, borderBottom: '1px solid #F1F5F9' }}
                      >
                        <ListItemText
                          primary={r.label}
                          primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 600, color: '#0F172A' }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Paper>
              </Popper>
            </Box>
          </ClickAwayListener>
        </Box>

        {/* Right: Date, Status, Notifications, Home, User Profile Menu */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              display: { xs: 'none', xl: 'inline-flex' },
              alignItems: 'center',
              gap: 0.75,
              px: 1,
              py: 0.35,
              bgcolor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              fontSize: '0.725rem',
              color: '#E2E8F0',
            }}
          >
            <CalendarIcon sx={{ fontSize: 13, color: '#94A3B8' }} />
            <span>{currentDate}</span>
          </Box>

          <Box
            component="span"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              alignItems: 'center',
              gap: 0.5,
              px: 1,
              py: 0.3,
              bgcolor: '#1B7A43',
              color: '#FFFFFF',
              fontSize: '0.65rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            LIVE
          </Box>

          <Tooltip title="Notifications">
            <IconButton
              size="small"
              onClick={(e) => setNotifAnchor(e.currentTarget)}
              aria-label="Notifications"
              sx={{ color: '#CBD5E1', p: 0.75, '&:hover': { color: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.1)' } }}
            >
              <NotificationsIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>

          <Tooltip title="Dashboard Home">
            <IconButton
              size="small"
              onClick={() => router.push('/dashboard')}
              aria-label="Dashboard Home"
              sx={{ color: '#CBD5E1', p: 0.75, '&:hover': { color: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.1)' } }}
            >
              <HomeIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>

          <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.16)', my: 0.75 }} />

          <Button
            onClick={(e) => setAccountAnchor(e.currentTarget)}
            size="small"
            sx={{
              color: '#FFFFFF',
              px: 1,
              py: 0.4,
              minHeight: 30,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
            }}
          >
            <Box
              sx={{
                width: 24,
                height: 24,
                bgcolor: '#1565C0',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.725rem',
                fontWeight: 700,
              }}
            >
              {userInitial}
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left', lineHeight: 1.15 }}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#FFFFFF', lineHeight: 1.15 }}>
                {userDisplayName}
              </Typography>
              <Typography sx={{ fontSize: '0.625rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {userRoleLabel}
              </Typography>
            </Box>
            <ArrowDownIcon sx={{ fontSize: 16, color: '#94A3B8' }} />
          </Button>
        </Box>
      </Toolbar>

      {/* Enterprise Command / Quick Actions Bar */}
      {hasHeaderActions && (
        <Toolbar
          variant="dense"
          sx={{
            minHeight: 44,
            px: { xs: 1.5, md: 2.5 },
            py: 0.5,
            bgcolor: '#FFFFFF',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
            {canNewSale && (
              <Button
                variant={isNewSaleActive ? 'contained' : 'contained'}
                color="primary"
                size="small"
                startIcon={<SaleIcon sx={{ fontSize: 16 }} />}
                onClick={() => router.push('/dashboard/sales')}
                sx={{
                  bgcolor: isNewSaleActive ? '#0D47A1' : '#1565C0',
                  border: '1px solid #0D47A1',
                  '&:hover': { bgcolor: '#0D47A1' },
                }}
              >
                New Sale
              </Button>
            )}
            {canNewPurchase && (
              <Button
                variant={isNewPurchaseActive ? 'contained' : 'outlined'}
                size="small"
                startIcon={<PurchaseIcon sx={{ fontSize: 16 }} />}
                onClick={() => router.push('/dashboard/purchases?view=create')}
                sx={{
                  color: isNewPurchaseActive ? '#FFFFFF' : '#1565C0',
                  bgcolor: isNewPurchaseActive ? '#1565C0' : '#FFFFFF',
                  borderColor: '#1565C0',
                  '&:hover': {
                    bgcolor: isNewPurchaseActive ? '#0D47A1' : '#EBF3FC',
                    borderColor: '#0D47A1',
                  },
                }}
              >
                New Purchase
              </Button>
            )}
            {canOrders && (
              <Button
                variant={isOrdersActive ? 'contained' : 'outlined'}
                size="small"
                startIcon={<OrderIcon sx={{ fontSize: 16 }} />}
                onClick={() => router.push('/dashboard/orders?view=create&type=ORDER')}
                sx={{
                  color: isOrdersActive ? '#FFFFFF' : '#0277BD',
                  bgcolor: isOrdersActive ? '#0277BD' : '#FFFFFF',
                  borderColor: '#0277BD',
                  '&:hover': {
                    bgcolor: isOrdersActive ? '#01579B' : '#E8F4FA',
                    borderColor: '#01579B',
                  },
                }}
              >
                Orders
              </Button>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, ml: 'auto' }}>
            <Typography
              sx={{
                display: { xs: 'none', lg: 'block' },
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#64748B',
                mr: 1,
              }}
            >
              {pageTitle}
            </Typography>
            {canLedger && (
              <Button
                variant={isLedgerActive ? 'contained' : 'outlined'}
                size="small"
                startIcon={<LedgerIcon sx={{ fontSize: 16 }} />}
                onClick={() => router.push('/dashboard/finance')}
                sx={{
                  color: isLedgerActive ? '#FFFFFF' : '#283593',
                  bgcolor: isLedgerActive ? '#283593' : '#FFFFFF',
                  borderColor: isLedgerActive ? '#283593' : '#CBD5E1',
                  '&:hover': {
                    bgcolor: isLedgerActive ? '#1A237E' : '#ECEFF8',
                    borderColor: '#283593',
                  },
                }}
              >
                Ledger
              </Button>
            )}
            {canAccounts && (
              <Button
                variant={isAllAccountsActive ? 'contained' : 'outlined'}
                size="small"
                startIcon={<AccountsIcon sx={{ fontSize: 16 }} />}
                onClick={() => router.push('/dashboard/customers')}
                sx={{
                  color: isAllAccountsActive ? '#FFFFFF' : '#1B7A43',
                  bgcolor: isAllAccountsActive ? '#1B7A43' : '#FFFFFF',
                  borderColor: isAllAccountsActive ? '#1B7A43' : '#CBD5E1',
                  '&:hover': {
                    bgcolor: isAllAccountsActive ? '#135A31' : '#EDF7F1',
                    borderColor: '#1B7A43',
                  },
                }}
              >
                All Accounts
              </Button>
            )}
          </Box>
        </Toolbar>
      )}

      {/* Notifications Popover Menu */}
      <Menu
        anchorEl={notifAnchor}
        open={Boolean(notifAnchor)}
        onClose={() => setNotifAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { width: 280 } }}
      >
        <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid #DCE2EA', bgcolor: '#F8FAFC' }}>
          <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#0F172A' }}>
            System Notifications
          </Typography>
        </Box>
        <Box sx={{ px: 2, py: 2 }}>
          <Typography sx={{ fontSize: '0.78rem', color: '#64748B' }}>
            All operational systems are running normally for {branchCode}.
          </Typography>
        </Box>
      </Menu>

      {/* Account Menu */}
      <Menu
        anchorEl={accountAnchor}
        open={Boolean(accountAnchor)}
        onClose={() => setAccountAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { minWidth: 210 } }}
      >
        <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid #DCE2EA', bgcolor: '#F8FAFC' }}>
          <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A' }}>
            {userDisplayName}
          </Typography>
          <Typography sx={{ fontSize: '0.7rem', color: '#64748B' }}>
            {userRoleLabel} · {branchCode}
          </Typography>
        </Box>
        <MenuItem
          onClick={() => {
            setAccountAnchor(null);
            router.push('/dashboard');
          }}
        >
          <HomeIcon sx={{ fontSize: 16, mr: 1.25, color: '#475569' }} />
          Dashboard
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            setAccountAnchor(null);
            onLogout?.();
          }}
          sx={{ color: '#C62828', fontWeight: 600 }}
        >
          <LogoutIcon sx={{ fontSize: 16, mr: 1.25 }} />
          Sign Out
        </MenuItem>
      </Menu>
    </AppBar>
  );
}
