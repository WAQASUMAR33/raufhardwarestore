'use client';

import React from 'react';
import AddCustomerModal from './AddCustomerModal';
import AddCustomerCategoryModal from './AddCustomerCategoryModal';
import AddCustomerSubCategoryModal from './AddCustomerSubCategoryModal';
import AddProductModal from './AddProductModal';
import AddCategoryModal from './AddCategoryModal';
import AddSubCategoryModal from './AddSubCategoryModal';
import AddBrandModal from './AddBrandModal';
import QUICK_ADD_ROUTES from './routes';

/**
 * Single drop-in host component mounting all 6 reusable Quick-Add modals
 * bound to a `useQuickAddModals()` instance.
 *
 * Eliminates duplicated modal JSX & open/close state across every transaction
 * and ledger page.
 */
export default function QuickAddModalsHost({
  quickAdd,
  partyRole = 'customer', // 'customer' | 'supplier' | 'account'
  // Master lists (optional — each modal auto-fetches if omitted)
  customerCategories = null,
  customerSubCategories = null,
  customerTypes = null,
  cities = null,
  categories = null,
  subCategories = null,
  subcategories = null,
  stores = null,
  defaultStoreId = '',
  defaultCategoryId = '',
  // Creation callbacks
  onCustomerCreated,
  onCustomerCategoryCreated,
  onCustomerSubCategoryCreated,
  onCustomerTypeCreated,
  onCityCreated,
  onProductCreated,
  onCategoryCreated,
  onSubCategoryCreated,
  onBrandCreated,
  routes = QUICK_ADD_ROUTES,
}) {
  if (!quickAdd) return null;

  const resolvedRole = quickAdd.payload?.role || partyRole;
  const resolvedTypes = customerTypes || customerSubCategories || null;
  const resolvedSubCats = subCategories || subcategories || null;

  const handleCustomerTypeCreated = (created) => {
    onCustomerSubCategoryCreated?.(created);
    onCustomerTypeCreated?.(created);
  };

  return (
    <>
      <AddCustomerModal
        open={quickAdd.isOpen('customer')}
        onClose={() => quickAdd.close('customer')}
        defaultRole={resolvedRole}
        defaultName={quickAdd.payload?.defaultName || ''}
        initialData={quickAdd.payload?.initialData || null}
        customerCategories={customerCategories}
        customerTypes={resolvedTypes}
        cities={cities}
        onCustomerCategoryCreated={onCustomerCategoryCreated}
        onCustomerTypeCreated={handleCustomerTypeCreated}
        onCityCreated={onCityCreated}
        onCreated={onCustomerCreated}
        managePageHref={routes.customers || QUICK_ADD_ROUTES.customers}
      />

      <AddCustomerCategoryModal
        open={quickAdd.isOpen('customerCategory')}
        onClose={() => quickAdd.close('customerCategory')}
        initialTitle={quickAdd.payload?.initialTitle || ''}
        onCreated={onCustomerCategoryCreated}
        managePageHref={routes.customerCategories || QUICK_ADD_ROUTES.customerCategories}
      />

      <AddCustomerSubCategoryModal
        open={quickAdd.isOpen('customerSubCategory')}
        onClose={() => quickAdd.close('customerSubCategory')}
        initialTitle={quickAdd.payload?.initialTitle || ''}
        onCreated={handleCustomerTypeCreated}
        managePageHref={routes.customerSubCategories || QUICK_ADD_ROUTES.customerSubCategories}
      />

      <AddProductModal
        open={quickAdd.isOpen('product')}
        onClose={() => quickAdd.close('product')}
        categories={categories}
        subCategories={resolvedSubCats}
        stores={stores}
        defaultStoreId={quickAdd.payload?.defaultStoreId ?? defaultStoreId}
        defaultTitle={quickAdd.payload?.defaultTitle || ''}
        onCategoryCreated={onCategoryCreated}
        onSubCategoryCreated={onSubCategoryCreated}
        onCreated={onProductCreated}
        managePageHref={routes.products || QUICK_ADD_ROUTES.products}
      />

      <AddCategoryModal
        open={quickAdd.isOpen('category')}
        onClose={() => quickAdd.close('category')}
        initialName={quickAdd.payload?.initialName || ''}
        onCreated={onCategoryCreated}
        managePageHref={routes.categories || QUICK_ADD_ROUTES.categories}
      />

      <AddSubCategoryModal
        open={quickAdd.isOpen('subCategory')}
        onClose={() => quickAdd.close('subCategory')}
        categories={categories}
        defaultCategoryId={quickAdd.payload?.defaultCategoryId ?? defaultCategoryId}
        onCategoryCreated={onCategoryCreated}
        onCreated={onSubCategoryCreated}
        managePageHref={routes.subCategories || QUICK_ADD_ROUTES.subCategories}
      />

      <AddBrandModal
        open={quickAdd.isOpen('brand')}
        onClose={() => quickAdd.close('brand')}
        initialName={quickAdd.payload?.initialName || ''}
        onCreated={onBrandCreated}
        managePageHref={routes.brands || QUICK_ADD_ROUTES.brands}
      />
    </>
  );
}
