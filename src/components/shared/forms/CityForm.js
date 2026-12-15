'use client';

import React, { useState, useRef, useId } from 'react';
import { Box, TextField } from '@mui/material';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import ReusableFormDialog from '../dialogs/ReusableFormDialog';

/**
 * Centralized Add New City Form (POST /api/cities).
 */
export function CityForm({
  formId,
  initialName = '',
  onSuccess,
  onError,
  onSubmittingChange,
  disabled = false,
}) {
  const [cityName, setCityName] = useState(initialName);
  const [fieldError, setFieldError] = useState('');
  const submittingRef = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || disabled) return;

    const trimmed = cityName.trim();
    if (!trimmed) {
      setFieldError('City name is required');
      onError?.('City name is required');
      return;
    }

    setFieldError('');
    onError?.('');
    submittingRef.current = true;
    onSubmittingChange?.(true);

    try {
      const res = await fetch('/api/cities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city_name: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to create city');
      }
      setCityName('');
      onSuccess?.(data);
    } catch (err) {
      onError?.(err?.message || 'Failed to create city');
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
        label="City Name"
        placeholder="e.g. Gujrat, Sargodha, Lahore"
        value={cityName}
        onChange={(e) => {
          setCityName(e.target.value);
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
 * Dialog wrapper for Add New City.
 */
export function CityFormDialog({
  open,
  onClose,
  onSuccess,
  initialName = '',
  title = 'Add New City',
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
    setSuccessMsg(`City "${created?.city_name || ''}" created successfully.`);
    onSuccess?.(created);
    onClose?.();
  };

  return (
    <ReusableFormDialog
      open={open}
      onClose={handleClose}
      title={title}
      subtitle="Add a city to the address directory"
      icon={LocationCityIcon}
      maxWidth="xs"
      submitLabel="Create City"
      loading={loading}
      error={error}
      onClearError={() => setError('')}
      formId={formId}
      successMessage={successMsg}
      onClearSuccess={() => setSuccessMsg('')}
    >
      {open && (
        <CityForm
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

export default CityForm;
