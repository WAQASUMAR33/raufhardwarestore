'use client';

import React from 'react';
import {
  ProductFormDialog,
  CategoryFormDialog,
  SubCategoryFormDialog,
  CustomerCategoryFormDialog,
  CustomerTypeFormDialog,
  CityFormDialog,
} from '@/components/shared';
import { useSalesContext } from './SalesContext';

export default function SaleAddProductDialog() {
  const {
    showAddProductPopup,
    setShowAddProductPopup,
    products,
    setProducts,
    productCategories,
    setProductCategories,
    productSubcategories,
    setProductSubcategories,
    stores,
    formSelectedStore,
    setFormSelectedProduct,
    setProductFormData,
    setShowAddProductCategoryPopup,
    showAddProductCategoryPopup,
    setShowAddProductSubCategoryPopup,
    showAddProductSubCategoryPopup,
    showCustomerCategoryPopup,
    setShowCustomerCategoryPopup,
    setCustomerCategories,
    showCustomerTypePopup,
    setShowCustomerTypePopup,
    setCustomerTypes,
    showCityPopup,
    setShowCityPopup,
    setCities,
    showSnackbar,
  } = useSalesContext();

  const handleProductCreated = (newProduct) => {
    if (!newProduct) return;
    setProducts?.((prev) => [
      newProduct,
      ...(prev || []).filter((p) => Number(p.pro_id) !== Number(newProduct.pro_id)),
    ]);
    // Auto-select newly created product in active sale form without clearing existing cart/customer
    setFormSelectedProduct?.(newProduct);
    setProductFormData?.((prev) => ({
      ...prev,
      productId: newProduct.pro_id,
      productName: newProduct.pro_title || '',
      rate: String(newProduct.pro_sale_price ?? newProduct.pro_baser_price ?? ''),
      unit: newProduct.pro_unit || prev.unit || 'PCS',
    }));
    showSnackbar?.(`Product "${newProduct.pro_title}" created and selected`, 'success');
  };

  return (
    <>
      <ProductFormDialog
        open={showAddProductPopup}
        onClose={() => setShowAddProductPopup(false)}
        categories={productCategories}
        subcategories={productSubcategories}
        stores={stores}
        defaultStoreId={formSelectedStore?.storeid ?? formSelectedStore?.store_id ?? ''}
        onCategoryCreated={(cat) => {
          setProductCategories?.((prev) => [cat, ...(prev || []).filter((c) => Number(c.cat_id) !== Number(cat.cat_id))]);
        }}
        onSubCategoryCreated={(sub) => {
          setProductSubcategories?.((prev) => [sub, ...(prev || []).filter((s) => Number(s.sub_cat_id) !== Number(sub.sub_cat_id))]);
        }}
        onSuccess={handleProductCreated}
      />

      <CategoryFormDialog
        open={showAddProductCategoryPopup}
        onClose={() => setShowAddProductCategoryPopup(false)}
        onSuccess={(newCat) => {
          setProductCategories?.((prev) => [newCat, ...(prev || []).filter((c) => Number(c.cat_id) !== Number(newCat.cat_id))]);
          showSnackbar?.(`Category "${newCat.cat_name}" added successfully`, 'success');
        }}
      />

      <SubCategoryFormDialog
        open={showAddProductSubCategoryPopup}
        onClose={() => setShowAddProductSubCategoryPopup(false)}
        categories={productCategories}
        onCategoryCreated={(cat) => {
          setProductCategories?.((prev) => [cat, ...(prev || []).filter((c) => Number(c.cat_id) !== Number(cat.cat_id))]);
        }}
        onSuccess={(newSub) => {
          setProductSubcategories?.((prev) => [newSub, ...(prev || []).filter((s) => Number(s.sub_cat_id) !== Number(newSub.sub_cat_id))]);
          showSnackbar?.(`Subcategory "${newSub.sub_cat_name}" added successfully`, 'success');
        }}
      />

      <CustomerCategoryFormDialog
        open={showCustomerCategoryPopup}
        onClose={() => setShowCustomerCategoryPopup(false)}
        onSuccess={(newCat) => {
          setCustomerCategories?.((prev) => [newCat, ...(prev || []).filter((c) => Number(c.cus_cat_id) !== Number(newCat.cus_cat_id))]);
          showSnackbar?.(`Customer category "${newCat.cus_cat_title}" added successfully`, 'success');
        }}
      />

      <CustomerTypeFormDialog
        open={showCustomerTypePopup}
        onClose={() => setShowCustomerTypePopup(false)}
        onSuccess={(newType) => {
          setCustomerTypes?.((prev) => [newType, ...(prev || []).filter((t) => Number(t.cus_type_id) !== Number(newType.cus_type_id))]);
          showSnackbar?.(`Customer type "${newType.cus_type_title}" added successfully`, 'success');
        }}
      />

      <CityFormDialog
        open={showCityPopup}
        onClose={() => setShowCityPopup(false)}
        onSuccess={(newCity) => {
          setCities?.((prev) => [newCity, ...(prev || []).filter((c) => Number(c.city_id) !== Number(newCity.city_id))]);
          showSnackbar?.(`City "${newCity.city_name}" added successfully`, 'success');
        }}
      />
    </>
  );
}
