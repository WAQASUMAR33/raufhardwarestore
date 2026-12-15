'use client';

import React from 'react';
import { CustomerFormDialog } from '@/components/shared';
import { useSalesContext } from './SalesContext';

export default function SaleCustomerDialog() {
  const {
    customerPopupOpen,
    handleCloseCustomerPopup,
    editingCustomer,
    formSelectedCustomer,
    setCustomers,
    setFormSelectedCustomer,
    customerCategories,
    setCustomerCategories,
    customerTypes,
    setCustomerTypes,
    cities,
    setCities,
    showSnackbar,
  } = useSalesContext();

  const handleCustomerSaved = (savedCustomer) => {
    if (!savedCustomer) return;
    setCustomers?.((prev) => [
      savedCustomer,
      ...(prev || []).filter((c) => Number(c.cus_id) !== Number(savedCustomer.cus_id)),
    ]);
    // Auto-select newly created / updated customer while keeping all sale form data intact
    setFormSelectedCustomer?.(savedCustomer);
    showSnackbar?.(
      editingCustomer
        ? `Customer "${savedCustomer.cus_name}" updated`
        : `Customer "${savedCustomer.cus_name}" created and selected`,
      'success'
    );
  };

  return (
    <CustomerFormDialog
      open={customerPopupOpen}
      onClose={handleCloseCustomerPopup}
      initialData={editingCustomer ? formSelectedCustomer : null}
      customerCategories={customerCategories}
      customerTypes={customerTypes}
      cities={cities}
      defaultCategoryHint="customer"
      onCustomerCategoryCreated={(cat) => {
        setCustomerCategories?.((prev) => [cat, ...(prev || []).filter((c) => Number(c.cus_cat_id) !== Number(cat.cus_cat_id))]);
      }}
      onCustomerTypeCreated={(t) => {
        setCustomerTypes?.((prev) => [t, ...(prev || []).filter((x) => Number(x.cus_type_id) !== Number(t.cus_type_id))]);
      }}
      onCityCreated={(city) => {
        setCities?.((prev) => [city, ...(prev || []).filter((c) => Number(c.city_id) !== Number(city.city_id))]);
      }}
      onSuccess={handleCustomerSaved}
    />
  );
}
