'use client';

import React, { useState, useRef, useId } from 'react';
import { Box, TextField, Grid } from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';
import ReusableFormDialog from '../dialogs/ReusableFormDialog';

/**
 * Centralized Add New Category Form (POST /api/categories).
 */
export function CategoryForm({
  formId,
  initialName = '',
  onSuccess,
  onError,
  onSubmittingChange,
  disabled = false,
}) {
  const [catName, setCatName] = useState(initialName);
  const [catCode, setCatCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const submittingRef = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || disabled) return;

    const trimmedName = catName.trim();
    const trimmedCode = catCode.trim();
    const errors = {};

    if (!trimmedName) {
      errors.cat_name = 'Category name is required';
    }
    if (trimmedCode && !/^[A-Za-z0-9_-]+$/.test(trimmedCode)) {
      errors.cat_code = 'Use letters, numbers, hyphens, or underscores only';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      onError?.(Object.values(errors)[0]);
      return;
    }

    setFieldErrors({});
    onError?.('');
    submittingRef.current = true;
    onSubmittingChange?.(true);

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cat_name: trimmedName,
          cat_code: trimmedCode || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to create category');
      }
      setCatName('');
      setCatCode('');
      onSuccess?.(data);
    } catch (err) {
      onError?.(err?.message || 'Failed to create category');
    } finally {
      submittingRef.current = false;
      onSubmittingChange?.(false);
    }
  };

  return (
    <Box component="form" id={formId} onSubmit={handleSubmit} noValidate>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 2 }}>
        <TextField
          fullWidth
          required
          autoFocus
          size="small"
          label="Category Name"
          placeholder="e.g. Cement, Steel Bars, Hardware"
          value={catName}
          onChange={(e) => {
            setCatName(e.target.value);
            if (fieldErrors.cat_name) setFieldErrors((p) => ({ ...p, cat_name: '' }));
          }}
          error={Boolean(fieldErrors.cat_name)}
          helperText={fieldErrors.cat_name || ''}
          disabled={disabled}
        />
        <TextField
          fullWidth
          size="small"
          label="Category Code (Optional)"
          placeholder="Auto-generated if left blank"
          value={catCode}
          onChange={(e) => {
            setCatCode(e.target.value.toUpperCase());
            if (fieldErrors.cat_code) setFieldErrors((p) => ({ ...p, cat_code: '' }));
          }}
          error={Boolean(fieldErrors.cat_code)}
          helperText={fieldErrors.cat_code || 'Alphanumeric code (optional)'}
          disabled={disabled}
        />
      </Box>
    </Box>
  );
}

/**
 * Dialog wrapper for Add New Category.
 */
export function CategoryFormDialog({
  open,
  onClose,
  onSuccess,
  initialName = '',
  title = 'Add New Category',
  footerLink = { label: 'Categories Page', href: '/dashboard/categories' },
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
    setSuccessMsg(`Category "${created?.cat_name || ''}" created successfully.`);
    onSuccess?.(created);
    onClose?.();
  };

  return (
    <ReusableFormDialog
      open={open}
      onClose={handleClose}
      title={title}
      subtitle="Create a product category"
      icon={CategoryIcon}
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
        <CategoryForm
          formId={formId}
          initialName={initialName}
          onSuccess={handleSuccess}
          onError={setError}
          onSubmittingChange={setLoading}
          disabled={loading}
        />
      )}
    </ReusableFormDialog>
  );
}

export default CategoryForm;
