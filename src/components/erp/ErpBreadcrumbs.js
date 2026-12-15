'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, Breadcrumbs, Typography } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';

const SEGMENT_LABELS = {
  dashboard: 'Dashboard',
  sales: 'Sales',
  'sales-v2': 'Sales Terminal',
  'new-sale': 'New Sale',
  orders: 'Orders',
  'hold-bills': 'Hold Bills',
  quotations: 'Quotations',
  'sale-returns': 'Sale Returns',
  analytics: 'Analytics',
  purchases: 'Purchases',
  'purchase-returns': 'Purchase Returns',
  'super-order': 'Super Order',
  new: 'Create New',
  products: 'Products',
  categories: 'Categories',
  subcategories: 'Subcategories',
  stores: 'Stores',
  'store-stock': 'Store Stock',
  'stock-transfer': 'Stock Transfer',
  customers: 'Accounts',
  customercategory: 'Account Categories',
  'customer-types': 'Account Types',
  'payment-promises': 'Payment Promises',
  finance: 'Ledger & Payments',
  'bank-accounts': 'Bank Accounts',
  expenses: 'Expenses',
  'expense-titles': 'Expense Titles',
  journal: 'Journal Entries',
  'internal-transfer': 'Internal Transfer',
  'adjustment-management': 'Adjustment Account',
  'day-end': 'Day End Closing',
  history: 'History',
  cargo: 'Cargo Management',
  loaders: 'Loaders & Transport',
  vehicles: 'Vehicles',
  hr: 'HR Management',
  employees: 'Employees',
  attendance: 'Attendance',
  payroll: 'Payroll',
  'salary-management': 'Salary Management',
  reports: 'Reports',
  'balance-sheet': 'Balance Sheet',
  'bank-report': 'Bank Report',
  'cash-report': 'Cash Report',
  'customer-balance-report': 'Customer Balance Report',
  'customers-balance': 'Customers Balance',
  'customer-ledger': 'Customer Ledger',
  'expenses-by-date': 'Expenses by Date',
  'item-sale-report': 'Item Sale Report',
  'order-report': 'Order Report',
  'profit-report': 'Profit Report',
  'purchase-report': 'Purchase Report',
  'purchases-by-date': 'Purchases by Date',
  'purchases-by-supplier': 'Purchases by Supplier',
  rebate: 'Rebate Report',
  'sale-report': 'Sale Report',
  'sales-by-customer': 'Sales by Customer',
  'sales-by-date': 'Sales by Date',
  'stock-report': 'Stock Report',
  'supplier-ledger': 'Supplier Ledger',
  usermanagement: 'User Management',
  settings: 'Settings',
  import: 'Excel Import',
  'activity-logs': 'Activity Logs',
  subscriptions: 'Subscriptions',
  branches: 'Branches',
  users: 'Branch Users',
  monitoring: 'Monitoring',
};

function formatSegment(seg) {
  if (SEGMENT_LABELS[seg]) return SEGMENT_LABELS[seg];
  return seg
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export default function ErpBreadcrumbs({ rootHref = '/dashboard', rootLabel = 'ERP', rightSlot = null }) {
  const pathname = usePathname() || rootHref;
  const parts = pathname.split('/').filter(Boolean);

  const crumbs = [];
  let acc = '';
  for (let i = 0; i < parts.length; i += 1) {
    const seg = parts[i];
    acc += `/${seg}`;
    crumbs.push({
      href: acc,
      label: formatSegment(seg),
    });
  }

  return (
    <Box
      className="no-print"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1,
        px: { xs: 1.5, md: 2.5 },
        py: 0.75,
        bgcolor: '#FFFFFF',
        borderBottom: '1px solid #DCE2EA',
        '@media print': { display: 'none !important' },
      }}
    >
      <Breadcrumbs
        aria-label="breadcrumb"
        separator={<NavigateNextIcon sx={{ fontSize: 15, color: '#94A3B8' }} />}
        sx={{ '& .MuiBreadcrumbs-ol': { alignItems: 'center' } }}
      >
        <Link
          href={rootHref}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            color: '#64748B',
            textDecoration: 'none',
            fontSize: '0.75rem',
            fontWeight: 500,
          }}
        >
          <HomeOutlinedIcon sx={{ fontSize: 14 }} />
          <span>{rootLabel}</span>
        </Link>

        {crumbs.map((c, idx) => {
          const isLast = idx === crumbs.length - 1;
          if (isLast) {
            return (
              <Typography
                key={c.href}
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: '#0F172A',
                }}
              >
                {c.label}
              </Typography>
            );
          }
          return (
            <Link
              key={c.href}
              href={c.href}
              style={{
                color: '#64748B',
                textDecoration: 'none',
                fontSize: '0.75rem',
                fontWeight: 500,
              }}
            >
              {c.label}
            </Link>
          );
        })}
      </Breadcrumbs>

      {rightSlot && <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>{rightSlot}</Box>}
    </Box>
  );
}
