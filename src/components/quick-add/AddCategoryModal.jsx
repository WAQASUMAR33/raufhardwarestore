'use client';

import React from 'react';
import { CategoryFormDialog } from '@/components/shared/forms/CategoryForm';
import QUICK_ADD_ROUTES from './routes';

/**
 * Reusable Quick-Add Product Category Modal (POST /api/categories).
 */
export default function AddCategoryModal({
  open,
  onClose,
  onCreated,
  onSuccess,
  initialName = '',
  managePageHref = QUICK_ADD_ROUTES.categories,
  title = 'Add New Category',
}) {
  const handleCreated = (created) => {
    onCreated?.(created);
    onSuccess?.(created);
  };

  return (
    <CategoryFormDialog
      open={open}
      onClose={onClose}
      onSuccess={handleCreated}
      initialName={initialName}
      title={title}
      footerLink={
        managePageHref
          ? { label: 'Categories Page', href: managePageHref }
          : null
      }
    />
  );
}
