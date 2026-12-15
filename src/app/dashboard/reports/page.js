'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { canAccessReportPage, hasFullReportsAccess, getReportsLandingPath } from '@/lib/staff-access';
import {
  Calendar,
  Users,
  ShoppingCart,
  ShoppingBag,
  DollarSign,
  FileText,
  TrendingUp,
  Banknote,
  Building2,
  Package,
  Receipt,
  PieChart,
  Scale,
  Search,
  ChevronRight,
} from 'lucide-react';
import { Box, TextField, InputAdornment, Typography } from '@mui/material';
import DashboardLayout from '../components/dashboard-layout';
import ErpPageHeader from '@/components/erp/ErpPageHeader';

const ALL_REPORTS = [
  { id: 'cash-report', title: 'Cash Report', description: 'View all cash transactions', icon: Banknote, accent: '#1B7A43', tint: '#EDF7F1', path: '/dashboard/reports/cash-report' },
  { id: 'bank-report', title: 'Bank Report', description: 'View all bank transactions', icon: Building2, accent: '#1565C0', tint: '#EBF3FC', path: '/dashboard/reports/bank-report' },
  { id: 'order-report', title: 'Order Report', description: 'View all orders', icon: Receipt, accent: '#283593', tint: '#ECEFF8', path: '/dashboard/reports/order-report' },
  { id: 'stock-report', title: 'Stock Report', description: 'View current stock levels', icon: Package, accent: '#B45309', tint: '#FEF6E7', path: '/dashboard/reports/stock-report' },
  { id: 'sale-report', title: 'Sale Report', description: 'View all sales transactions', icon: ShoppingCart, accent: '#0277BD', tint: '#E8F4FA', path: '/dashboard/reports/sale-report' },
  { id: 'profit-report', title: 'Profit Report', description: 'View profit and loss analysis', icon: TrendingUp, accent: '#1B7A43', tint: '#EDF7F1', path: '/dashboard/reports/profit-report' },
  { id: 'purchase-report', title: 'Purchase Report', description: 'View all purchase transactions', icon: ShoppingBag, accent: '#C62828', tint: '#FDEEEE', path: '/dashboard/reports/purchase-report' },
  { id: 'balance-sheet', title: 'Balance Sheet', description: 'Financial position overview', icon: Scale, accent: '#334155', tint: '#F1F5F9', path: '/dashboard/reports/balance-sheet' },
  { id: 'sales-by-date', title: 'Sales (By Date)', description: 'View sales within date range', icon: Calendar, accent: '#1565C0', tint: '#EBF3FC', path: '/dashboard/reports/sales-by-date' },
  { id: 'sales-by-customer', title: 'Sales (Customer Wise)', description: 'View sales grouped by customers', icon: Users, accent: '#283593', tint: '#ECEFF8', path: '/dashboard/reports/sales-by-customer' },
  { id: 'customer-balance-report', title: 'Customer Balance Report', description: 'Advanced balance report with aging and activity filters', icon: Users, accent: '#1565C0', tint: '#EBF3FC', path: '/dashboard/reports/customer-balance-report' },
  { id: 'customers-balance', title: 'Customers Balance (Basic)', description: 'View all customers with balance', icon: Users, accent: '#1B7A43', tint: '#EDF7F1', path: '/dashboard/reports/customers-balance' },
  { id: 'customer-ledger', title: 'Customer Ledger', description: 'View ledger for specific customer', icon: FileText, accent: '#283593', tint: '#ECEFF8', path: '/dashboard/reports/customer-ledger' },
  { id: 'purchases-by-date', title: 'Purchases (By Date)', description: 'View purchases within date range', icon: ShoppingBag, accent: '#B45309', tint: '#FEF6E7', path: '/dashboard/reports/purchases-by-date' },
  { id: 'purchases-by-supplier', title: 'Purchases (Supplier Wise)', description: 'View purchases by suppliers', icon: ShoppingCart, accent: '#B45309', tint: '#FEF6E7', path: '/dashboard/reports/purchases-by-supplier' },
  { id: 'expenses-by-date', title: 'Expense Report', description: 'View expenses within date range', icon: DollarSign, accent: '#C62828', tint: '#FDEEEE', path: '/dashboard/reports/expenses-by-date' },
  { id: 'rebate-report', title: 'Rebate Report', description: 'View products purchased from supplier', icon: PieChart, accent: '#0277BD', tint: '#E8F4FA', path: '/dashboard/reports/rebate' },
  { id: 'rebate-history', title: 'Rebate History', description: 'Historical rebate records by supplier', icon: PieChart, accent: '#0F766E', tint: '#EDF7F1', path: '/dashboard/reports/rebate/history' },
  { id: 'supplier-ledger', title: 'Supplier Ledger', description: 'View ledger for a specific supplier', icon: FileText, accent: '#283593', tint: '#ECEFF8', path: '/dashboard/reports/supplier-ledger' },
  { id: 'item-sale-report', title: 'Item Sale Report', description: 'Sales breakdown by product/item', icon: ShoppingCart, accent: '#1565C0', tint: '#EBF3FC', path: '/dashboard/reports/item-sale-report' },
];

function readReportsUser() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function ReportsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setUser(readReportsUser());
  }, []);

  useEffect(() => {
    if (!user || hasFullReportsAccess(user)) return;
    const landing = getReportsLandingPath(user);
    if (landing !== '/dashboard/reports') {
      router.replace(landing);
    }
  }, [user, router]);

  const reports = useMemo(() => {
    if (!user) return [];
    const allowed = ALL_REPORTS.filter((report) => canAccessReportPage(user, report.id));
    const q = query.trim().toLowerCase();
    if (!q) return allowed;
    return allowed.filter(
      (r) => r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)
    );
  }, [user, query]);

  if (!user) {
    return (
      <DashboardLayout>
        <div className="h-full flex items-center justify-center text-sm text-slate-500">
          Loading reports…
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Box sx={{ maxWidth: 1440, mx: 'auto' }}>
        <ErpPageHeader
          title="Reports Directory"
          subtitle="Generate, filter, and print financial, inventory, sales, and ledger reports"
          icon={PieChart}
          actions={
            <TextField
              size="small"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reports..."
              sx={{ width: { xs: '100%', sm: 260 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={15} color="#64748B" />
                  </InputAdornment>
                ),
              }}
            />
          }
        />

        {reports.length === 0 ? (
          <Box sx={{ bgcolor: '#FFFFFF', border: '1px solid #DCE2EA', p: 5, textAlign: 'center' }}>
            <Typography sx={{ fontSize: '0.875rem', color: '#64748B' }}>
              {query.trim()
                ? `No reports match "${query.trim()}".`
                : 'No reports assigned to your account. Contact your administrator.'}
            </Typography>
          </Box>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {reports.map((report) => {
              const Icon = report.icon;
              return (
                <button
                  key={report.id}
                  type="button"
                  onClick={() => router.push(report.path)}
                  className="group bg-white border border-[#DCE2EA] hover:border-[#1565C0] hover:bg-[#FAFCFF] p-4 transition-colors text-left flex items-start gap-3 cursor-pointer"
                  style={{ borderLeft: `3px solid ${report.accent}` }}
                >
                  <div
                    className="w-9 h-9 flex items-center justify-center flex-shrink-0 border border-[#DCE2EA]"
                    style={{ background: report.tint, color: report.accent }}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#1565C0] transition-colors truncate">
                        {report.title}
                      </h3>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1565C0] shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-snug">
                      {report.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </Box>
    </DashboardLayout>
  );
}
