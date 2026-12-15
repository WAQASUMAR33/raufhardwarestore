'use client';

import React, { useState, useRef, useId } from 'react';
import { Box, TextField } from '@mui/material';
import BadgeIcon from '@mui/icons-material/Badge';
import ReusableFormDialog from '../dialogs/ReusableFormDialog';

/**
 * Centralized Add New Customer Type Form (POST /api/customer-types).
 */
export function CustomerTypeForm({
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
      setFieldError('Customer type title is required');
      onError?.('Customer type title is required');
      return;
    }

    setFieldError('');
    onError?.('');
    submittingRef.current = true;
    onSubmittingChange?.(true);

    try {
      const res = await fetch('/api/customer-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cus_type_title: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to create customer type');
      }
      setTitle('');
      onSuccess?.(data);
    } catch (err) {
      onError?.(err?.message || 'Failed to create customer type');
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
        label="Customer Type Title"
        placeholder="e.g. Cash Customer, Credit Customer, Wholesale"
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
 * Dialog wrapper for Add New Customer Type.
 */
export function CustomerTypeFormDialog({
  open,
  onClose,
  onSuccess,
  initialTitle = '',
  title = 'Add New Customer Type',
  footerLink = { label: 'Customer Types Page', href: '/dashboard/customer-types' },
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
    setSuccessMsg(`Customer type "${created?.cus_type_title || ''}" created successfully.`);
    onSuccess?.(created);
    onClose?.();
  };

  return (
    <ReusableFormDialog
      open={open}
      onClose={handleClose}
      title={title}
      subtitle="Create a new account / customer type"
      icon={BadgeIcon}
      maxWidth="xs"
      submitLabel="Create Type"
      loading={loading}
      error={error}
      onClearError={() => setError('')}
      formId={formId}
      footerLink={footerLink}
      successMessage={successMsg}
      onClearSuccess={() => setSuccessMsg('')}
    >
      {open && (
        <CustomerTypeForm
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

export default CustomerTypeForm;
