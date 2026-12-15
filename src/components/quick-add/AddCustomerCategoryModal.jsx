'use client';

import React from 'react';
import { CustomerCategoryFormDialog } from '@/components/shared/forms/CustomerCategoryForm';
import QUICK_ADD_ROUTES from './routes';

/**
 * Reusable Quick-Add Customer Category Modal (POST /api/customer-category).
 */
export default function AddCustomerCategoryModal({
  open,
  onClose,
  onCreated,
  onSuccess,
  initialTitle = '',
  managePageHref = QUICK_ADD_ROUTES.customerCategories,
  title = 'Add New Customer Category',
}) {
  const handleCreated = (created) => {
    onCreated?.(created);
    onSuccess?.(created);
  };

  return (
    <CustomerCategoryFormDialog
      open={open}
      onClose={onClose}
      onSuccess={handleCreated}
      initialTitle={initialTitle}
      title={title}
      footerLink={
        managePageHref
          ? { label: 'Customer Categories Page', href: managePageHref }
          : null
      }
    />
  );
}
