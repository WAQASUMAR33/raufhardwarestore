'use client';

import React from 'react';
import { BrandFormDialog } from '@/components/shared/forms/BrandForm';
import QUICK_ADD_ROUTES from './routes';

/**
 * Reusable Quick-Add Brand Modal (POST /api/brands).
 */
export default function AddBrandModal({
  open,
  onClose,
  onCreated,
  onSuccess,
  initialName = '',
  managePageHref = QUICK_ADD_ROUTES.brands,
  title = 'Add New Brand',
}) {
  const handleCreated = (created) => {
    onCreated?.(created);
    onSuccess?.(created);
  };

  return (
    <BrandFormDialog
      open={open}
      onClose={onClose}
      onSuccess={handleCreated}
      initialName={initialName}
      title={title}
      footerLink={
        managePageHref
          ? { label: 'Brands Page', href: managePageHref }
          : null
      }
    />
  );
}
