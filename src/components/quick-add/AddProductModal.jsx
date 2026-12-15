'use client';

import React from 'react';
import { ProductFormDialog } from '@/components/shared/forms/ProductForm';
import QUICK_ADD_ROUTES from './routes';

/**
 * Reusable Quick-Add Product Modal (POST /api/products).
 * Supports inline nested Category & Sub-Category creation without resetting typed fields.
 */
export default function AddProductModal({
  open,
  onClose,
  onCreated,
  onSuccess,
  onCategoryCreated,
  onSubCategoryCreated,
  categories = null,
  subCategories = null,
  subcategories = null,
  stores = null,
  defaultStoreId = '',
  defaultTitle = '',
  managePageHref = QUICK_ADD_ROUTES.products,
  title = 'Add New Product',
}) {
  const handleCreated = (created) => {
    onCreated?.(created);
    onSuccess?.(created);
  };

  return (
    <ProductFormDialog
      open={open}
      onClose={onClose}
      onSuccess={handleCreated}
      onCategoryCreated={onCategoryCreated}
      onSubCategoryCreated={onSubCategoryCreated}
      categories={categories}
      subcategories={subCategories || subcategories}
      stores={stores}
      defaultStoreId={defaultStoreId}
      defaultTitle={defaultTitle}
      title={title}
      footerLink={
        managePageHref
          ? { label: 'Products Page', href: managePageHref }
          : null
      }
    />
  );
}
