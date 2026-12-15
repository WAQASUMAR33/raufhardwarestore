'use client';

import React from 'react';
import { SubCategoryFormDialog } from '@/components/shared/forms/SubCategoryForm';
import QUICK_ADD_ROUTES from './routes';

/**
 * Reusable Quick-Add Product Sub-Category Modal (POST /api/subcategories).
 * Supports inline nested parent Category creation without resetting typed fields.
 */
export default function AddSubCategoryModal({
  open,
  onClose,
  onCreated,
  onSuccess,
  onCategoryCreated,
  categories = null,
  defaultCategoryId = '',
  managePageHref = QUICK_ADD_ROUTES.subCategories,
  title = 'Add New Sub-Category',
}) {
  const handleCreated = (created) => {
    onCreated?.(created);
    onSuccess?.(created);
  };

  return (
    <SubCategoryFormDialog
      open={open}
      onClose={onClose}
      onSuccess={handleCreated}
      onCategoryCreated={onCategoryCreated}
      categories={categories}
      defaultCategoryId={defaultCategoryId}
      title={title}
      footerLink={
        managePageHref
          ? { label: 'Sub-Categories Page', href: managePageHref }
          : null
      }
    />
  );
}
