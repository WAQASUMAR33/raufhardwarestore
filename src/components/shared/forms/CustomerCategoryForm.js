'use client';

import React, { useState, useRef, useId } from 'react';
import { Box, TextField } from '@mui/material';
import LabelIcon from '@mui/icons-material/Label';
import ReusableFormDialog from '../dialogs/ReusableFormDialog';

/**
 * Centralized Add New Customer Category Form (POST /api/customer-category).
 */
export function CustomerCategoryForm({
  formId,
  initialTitle = '',
  onSuccess,
  onError,
  onSubmittingChange,
  disabled = false,
}) {
  const [title, setTitle] = useState(initialTitle);
  const [fieldError, setFieldError] = useState('');
  const submittingRef = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || disabled) return;

    const trimmed = title.trim();
    if (!trimmed) {
      setFieldError('Customer category title is required');
      onError?.('Customer category title is required');
      return;
    }

    setFieldError('');
    onError?.('');
    submittingRef.current = true;
    onSubmittingChange?.(true);

    try {
      const res = await fetch('/api/customer-category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cus_cat_title: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to create customer category');
      }
      setTitle('');
      onSuccess?.(data);
    } catch (err) {
      onError?.(err?.message || 'Failed to create customer category');
    } finally {
      submittingRef.current = false;
      onSubmittingChange?.(false);
    }
  };

  return (
    <Box component="form" id={formId} onSubmit={handleSubmit} noValidate>
      <TextField
        fullWidth
        required
        autoFocus
        size="small"
        label="Customer Category Title"
        placeholder="e.g. Customer, Supplier, Dealer, Contractor"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (fieldError) setFieldError('');
        }}
        error={Boolean(fieldError)}
        helperText={fieldError || ''}
        disabled={disabled}
      />
    </Box>
  );
}

/**
 * Dialog wrapper for Add New Customer Category.
 */
export function CustomerCategoryFormDialog({
  open,
  onClose,
  onSuccess,
  initialTitle = '',
  title = 'Add New Customer Category',
  footerLink = { label: 'Customer Categories Page', href: '/dashboard/customercategory' },
}) {
  const formId = useId();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleClose = () => {
    if (loading) return;
    setError('');
    onClose?.();
  };

  const handleSuccess = (created) => {
    setError('');
    setSuccessMsg(`Customer category "${created?.cus_cat_title || ''}" created successfully.`);
    onSuccess?.(created);
    onClose?.();
  };

  return (
    <ReusableFormDialog
      open={open}
      onClose={handleClose}
      title={title}
      subtitle="Create a new account / customer category"
      icon={LabelIcon}
      maxWidth="xs"
      submitLabel="Create Category"
      loading={loading}
      error={error}
      onClearError={() => setError('')}
      formId={formId}
      footerLink={footerLink}
      successMessage={successMsg}
      onClearSuccess={() => setSuccessMsg('')}
    >
      {open && (
        <CustomerCategoryForm
          formId={formId}
          initialTitle={initialTitle}
          onSuccess={handleSuccess}
          onError={setError}
          onSubmittingChange={setLoading}
          disabled={loading}
        />
      )}
    </ReusableFormDialog>
  );
}

export default CustomerCategoryForm;
