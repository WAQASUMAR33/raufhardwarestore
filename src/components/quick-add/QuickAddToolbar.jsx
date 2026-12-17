'use client';

import React from 'react';
import { Box, Typography, Tooltip } from '@mui/material';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import LabelOutlinedIcon from '@mui/icons-material/LabelOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import QUICK_ADD_ROUTES from './routes';

const ALL_KEYS = [
  'customer',
  'customerCategory',
  'customerSubCategory',
  'product',
  'category',
  'subCategory',
  'brand',
];

/**
 * Compact square Material Design 3 Quick-Add Toolbar for transaction & ledger pages.
 * Each item provides:
 *  - Primary button: opens the reusable quick-add modal without leaving the page.
 *  - Paired ↗ icon link: opens the full management page in a new tab (target="_blank").
 */
export default function QuickAddToolbar({
  quickAdd,
  partyRole = 'customer', // 'customer' | 'supplier' | 'account'
  visibleModals = ALL_KEYS,
  routes = QUICK_ADD_ROUTES,
  compact = false,
  sx = {},
}) {
  const partyLabel =
    partyRole === 'supplier'
      ? 'New Supplier'
      : partyRole === 'account'
        ? 'New Account'
        : 'New Customer';

  const partyPageTitle =
    partyRole === 'supplier'
      ? 'Open Customers / Suppliers Page (new tab)'
      : partyRole === 'account'
        ? 'Open Accounts / Customers Page (new tab)'
        : 'Open Customers Page (new tab)';

  const items = [
    {
      key: 'customer',
      label: partyLabel,
      icon: PersonAddAlt1Icon,
      href: routes.customers || QUICK_ADD_ROUTES.customers,
      pageTitle: partyPageTitle,
      accent: '#1565C0',
      payload: { role: partyRole },
    },
    {
      key: 'customerCategory',
      label: 'Cust. Category',
      icon: LabelOutlinedIcon,
      href: routes.customerCategories || QUICK_ADD_ROUTES.customerCategories,
      pageTitle: 'Open Customer Categories Page (new tab)',
      accent: '#0277BD',
    },
    {
      key: 'customerSubCategory',
      label: 'Cust. Type',
      icon: BadgeOutlinedIcon,
      href: routes.customerSubCategories || QUICK_ADD_ROUTES.customerSubCategories,
      pageTitle: 'Open Customer Types Page (new tab)',
      accent: '#334155',
    },
    {
      key: 'product',
      label: 'New Product',
      icon: Inventory2OutlinedIcon,
      href: routes.products || QUICK_ADD_ROUTES.products,
      pageTitle: 'Open Products Page (new tab)',
      accent: '#1B7A43',
    },
    {
      key: 'category',
      label: 'Category',
      icon: CategoryOutlinedIcon,
      href: routes.categories || QUICK_ADD_ROUTES.categories,
      pageTitle: 'Open Product Categories Page (new tab)',
      accent: '#B45309',
    },
    {
      key: 'subCategory',
      label: 'Sub-Category',
      icon: AccountTreeOutlinedIcon,
      href: routes.subCategories || QUICK_ADD_ROUTES.subCategories,
      pageTitle: 'Open Sub-Categories Page (new tab)',
      accent: '#475569',
    },
    {
      key: 'brand',
      label: 'Brand',
      icon: LocalOfferOutlinedIcon,
      href: routes.brands || QUICK_ADD_ROUTES.brands,
      pageTitle: 'Open Brand Management Page (new tab)',
      accent: '#0F766E',
    },
  ].filter((item) => visibleModals.includes(item.key));

  if (items.length === 0) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 0.75,
        px: compact ? 1.25 : 1.5,
        py: compact ? 0.65 : 0.85,
        bgcolor: '#F8FAFC',
        border: '1px solid #DCE2EA',
        borderRadius: 0,
        ...sx,
      }}
    >
      <Typography
        component="span"
        sx={{
          fontSize: '0.67rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.07em',
          color: '#64748B',
          mr: 0.5,
          whiteSpace: 'nowrap',
        }}
      >
        Quick Add:
      </Typography>

      {items.map((item) => {
        const IconComp = item.icon;
        return (
          <Box
            key={item.key}
            sx={{
              display: 'inline-flex',
              alignItems: 'stretch',
              border: '1px solid #CBD5E1',
              bgcolor: '#FFFFFF',
              borderRadius: 0,
              overflow: 'hidden',
              '&:hover': {
                borderColor: item.accent,
              },
            }}
          >
            <Box
              component="button"
              type="button"
              onClick={() => quickAdd?.open?.(item.key, item.payload)}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                px: compact ? 0.85 : 1,
                py: compact ? 0.35 : 0.45,
                border: 0,
                bgcolor: 'transparent',
                color: '#1E293B',
                fontSize: '0.72rem',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: 'pointer',
                borderRadius: 0,
                whiteSpace: 'nowrap',
                transition: 'background-color 120ms ease, color 120ms ease',
                '&:hover': {
                  bgcolor: '#EFF6FF',
                  color: item.accent,
                },
              }}
            >
              <IconComp sx={{ fontSize: 14, color: item.accent }} />
              <span>+ {item.label}</span>
            </Box>

            <Tooltip title={item.pageTitle} arrow>
              <Box
                component="a"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.pageTitle}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  px: 0.6,
                  borderLeft: '1px solid #E2E8F0',
                  color: '#64748B',
                  bgcolor: '#F8FAFC',
                  textDecoration: 'none',
                  borderRadius: 0,
                  transition: 'background-color 120ms ease, color 120ms ease',
                  '&:hover': {
                    bgcolor: item.accent,
                    color: '#FFFFFF',
                  },
                }}
              >
                <OpenInNewIcon sx={{ fontSize: 12 }} />
              </Box>
            </Tooltip>
          </Box>
        );
      })}
    </Box>
  );
}
