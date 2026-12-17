'use client';

import React, { useState, useRef, useId } from 'react';
import { Box, TextField } from '@mui/material';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ReusableFormDialog from '../dialogs/ReusableFormDialog';

/**
 * Centralized Add New Brand Form (POST /api/brands).
 */
export function BrandForm({
  formId,
  initialName = '',
  onSuccess,
  onError,
  onSubmittingChange,
  disabled = false,
}) {
  const [brandName, setBrandName] = useState(initialName);
  const [fieldErrors, setFieldErrors] = useState({});
  const submittingRef = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || disabled) return;

    const trimmedName = brandName.trim();
    const errors = {};

    if (!trimmedName) {
      errors.brand_name = 'Brand name is required';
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
      const res = await fetch('/api/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand_name: trimmedName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to create brand');
      }
      setBrandName('');
      onSuccess?.(data);
    } catch (err) {
      onError?.(err?.message || 'Failed to create brand');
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
          label="Brand Name"
          placeholder="e.g. S.A, NC, Royal, Haris, LG"
          value={brandName}
          onChange={(e) => {
            setBrandName(e.target.value);
            if (fieldErrors.brand_name) setFieldErrors((p) => ({ ...p, brand_name: '' }));
          }}
          error={Boolean(fieldErrors.brand_name)}
          helperText={fieldErrors.brand_name || ''}
          disabled={disabled}
        />
      </Box>
    </Box>
  );
}

/**
 * Dialog wrapper for Add New Brand.
 */
export function BrandFormDialog({
  open,
  onClose,
  onSuccess,
  initialName = '',
  title = 'Add New Brand',
  footerLink = { label: 'Brands Page', href: '/dashboard/brands' },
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
    setSuccessMsg(`Brand "${created?.brand_name || ''}" created successfully.`);
    onSuccess?.(created);
    onClose?.();
  };

  return (
    <ReusableFormDialog
      open={open}
      onClose={handleClose}
      title={title}
      subtitle="Create a product brand"
      icon={LocalOfferIcon}
      maxWidth="xs"
      submitLabel="Create Brand"
      loading={loading}
      error={error}
      onClearError={() => setError('')}
      formId={formId}
      footerLink={footerLink}
      successMessage={successMsg}
      onClearSuccess={() => setSuccessMsg('')}
    >
      {open && (
        <BrandForm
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

export default BrandFormDialog;
