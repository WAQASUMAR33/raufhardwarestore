'use client';

import React from 'react';
import { CustomerTypeFormDialog } from '@/components/shared/forms/CustomerTypeForm';
import QUICK_ADD_ROUTES from './routes';

/**
 * Reusable Quick-Add Customer Sub-Category / Customer Type Modal (POST /api/customer-types).
 * Maps strictly onto the existing CustomerType model & endpoint with zero schema changes.
 */
export default function AddCustomerSubCategoryModal({
  open,
  onClose,
  onCreated,
  onSuccess,
  initialTitle = '',
  managePageHref = QUICK_ADD_ROUTES.customerSubCategories,
  title = 'Add New Customer Type',
}) {
  const handleCreated = (created) => {
    onCreated?.(created);
    onSuccess?.(created);
  };

  return (
    <CustomerTypeFormDialog
      open={open}
      onClose={onClose}
      onSuccess={handleCreated}
      initialTitle={initialTitle}
      title={title}
      footerLink={
        managePageHref
          ? { label: 'Customer Types Page', href: managePageHref }
          : null
      }
    />
  );
}
