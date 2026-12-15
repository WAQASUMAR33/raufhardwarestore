'use client';

import React from 'react';
import { CustomerFormDialog } from '@/components/shared/forms/CustomerForm';
import QUICK_ADD_ROUTES from './routes';

/**
 * Reusable Quick-Add Customer / Supplier / Account Modal.
 * Wraps the centralized CustomerFormDialog (POST /api/customers) with zero schema changes.
 */
export default function AddCustomerModal({
  open,
  onClose,
  onCreated,
  onSuccess,
  defaultRole = 'customer', // 'customer' | 'supplier' | 'account'
  customerCategories = null,
  customerSubCategories = null,
  customerTypes = null,
  cities = null,
  onCustomerCategoryCreated,
  onCustomerSubCategoryCreated,
  onCustomerTypeCreated,
  onCityCreated,
  defaultName = '',
  initialData = null,
  managePageHref = QUICK_ADD_ROUTES.customers,
  title,
  subtitle,
}) {
  const isSupplier = defaultRole === 'supplier';
  const isAccount = defaultRole === 'account';

  const resolvedTitle =
    title ||
    (initialData?.cus_id
      ? 'Edit Account'
      : isSupplier
        ? 'Add New Supplier'
        : isAccount
          ? 'Add New Account'
          : 'Add New Customer');

  const resolvedSubtitle =
    subtitle ||
    (isSupplier
      ? 'Create a new supplier account and automatically select it'
      : isAccount
        ? 'Create a new ledger account and automatically select it'
        : 'Create a new customer account and automatically select it');

  const resolvedTypes = customerTypes || customerSubCategories || null;
  const handleCreated = (created) => {
    onCreated?.(created);
    onSuccess?.(created);
  };
  const handleTypeCreated = (createdType) => {
    onCustomerSubCategoryCreated?.(createdType);
    onCustomerTypeCreated?.(createdType);
  };

  return (
    <CustomerFormDialog
      open={open}
      onClose={onClose}
      onSuccess={handleCreated}
      onCustomerCategoryCreated={onCustomerCategoryCreated}
      onCustomerTypeCreated={handleTypeCreated}
      onCityCreated={onCityCreated}
      initialData={initialData}
      customerCategories={customerCategories}
      customerTypes={resolvedTypes}
      cities={cities}
      defaultCategoryHint={isSupplier ? 'supplier' : isAccount ? '' : 'customer'}
      defaultName={defaultName}
      title={resolvedTitle}
      subtitle={resolvedSubtitle}
      footerLink={
        managePageHref
          ? {
              label: isSupplier ? 'Manage Suppliers / Customers' : 'Customers Page',
              href: managePageHref,
            }
          : null
      }
    />
  );
}
