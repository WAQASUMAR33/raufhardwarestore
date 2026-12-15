'use client';

import React, { useState, useEffect, useRef, useId } from 'react';
import { Box, TextField, Grid, Autocomplete, Button, IconButton, Tooltip } from '@mui/material';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import AddIcon from '@mui/icons-material/Add';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ReusableFormDialog from '../dialogs/ReusableFormDialog';
import { CategoryFormDialog } from './CategoryForm';

/**
 * Centralized Add New Subcategory Form (POST /api/subcategories).
 * Supports inline creation of a parent category via CategoryFormDialog.
 */
export function SubCategoryForm({
  formId,
  categories: externalCategories = null,
  defaultCategoryId = '',
  onSuccess,
  onCategoryCreated,
  onError,
  onSubmittingChange,
  disabled = false,
}) {
  const [categories, setCategories] = useState(Array.isArray(externalCategories) ? externalCategories : []);
  const [catId, setCatId] = useState(defaultCategoryId || '');
  const [subCatName, setSubCatName] = useState('');
  const [subCatCode, setSubCatCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (Array.isArray(externalCategories)) {
      setCategories(externalCategories);
    }
  }, [externalCategories]);

  useEffect(() => {
    if (defaultCategoryId) {
      setCatId(defaultCategoryId);
    }
  }, [defaultCategoryId]);

  useEffect(() => {
    if (Array.isArray(externalCategories) && externalCategories.length > 0) return;
    let active = true;
    fetch('/api/categories')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setCategories(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [externalCategories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || disabled) return;

    const trimmedName = subCatName.trim();
    const trimmedCode = subCatCode.trim();
    const errors = {};

    if (!catId) errors.cat_id = 'Parent category is required';
    if (!trimmedName) errors.sub_cat_name = 'Subcategory name is required';
    if (trimmedCode && !/^[A-Za-z0-9_-]+$/.test(trimmedCode)) {
      errors.sub_cat_code = 'Use letters, numbers, hyphens, or underscores only';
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
      const res = await fetch('/api/subcategories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cat_id: parseInt(catId, 10),
          sub_cat_name: trimmedName,
          sub_cat_code: trimmedCode || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to create subcategory');
      }
      setSubCatName('');
      setSubCatCode('');
      onSuccess?.(data);
    } catch (err) {
      onError?.(err?.message || 'Failed to create subcategory');
    } finally {
      submittingRef.current = false;
      onSubmittingChange?.(false);
    }
  };

  const selectedCategory = categories.find((c) => Number(c.cat_id) === Number(catId)) || null;

  return (
    <>
      <Box component="form" id={formId} onSubmit={handleSubmit} noValidate>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            <Autocomplete
              fullWidth
              size="small"
              options={categories}
              getOptionLabel={(opt) => opt?.cat_name || ''}
              value={selectedCategory}
              onChange={(_, val) => {
                setCatId(val?.cat_id || '');
                if (fieldErrors.cat_id) setFieldErrors((p) => ({ ...p, cat_id: '' }));
              }}
              isOptionEqualToValue={(opt, val) => Number(opt?.cat_id) === Number(val?.cat_id)}
              disabled={disabled}
              renderInput={(params) => (
                <TextField
                  {...params}
                  required
                  label="Parent Category"
                  placeholder="Select category"
                  error={Boolean(fieldErrors.cat_id)}
                  helperText={fieldErrors.cat_id || ''}
                />
              )}
            />
            <Button
              type="button"
              variant="outlined"
              size="small"
              onClick={() => setCatDialogOpen(true)}
              disabled={disabled}
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              sx={{ flexShrink: 0, height: 44, borderRadius: 0 }}
            >
              New
            </Button>
            <Tooltip title="Open Categories Page (new tab)">
              <IconButton
                component="a"
                href="/dashboard/categories"
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                sx={{
                  flexShrink: 0,
                  height: 44,
                  width: 34,
                  borderRadius: 0,
                  border: '1px solid #CBD5E1',
                  color: '#64748B',
                  '&:hover': { color: '#1565C0', borderColor: '#1565C0', bgcolor: '#EFF6FF' },
                }}
              >
                <OpenInNewIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          </Box>

          <TextField
            fullWidth
            required
            autoFocus={Boolean(catId)}
            size="small"
            label="Subcategory Name"
            placeholder="e.g. OPC Cement, 60-Grade Steel"
            value={subCatName}
            onChange={(e) => {
              setSubCatName(e.target.value);
              if (fieldErrors.sub_cat_name) setFieldErrors((p) => ({ ...p, sub_cat_name: '' }));
            }}
            error={Boolean(fieldErrors.sub_cat_name)}
            helperText={fieldErrors.sub_cat_name || ''}
            disabled={disabled}
          />

          <TextField
            fullWidth
            size="small"
            label="Subcategory Code (Optional)"
            placeholder="Auto-generated if left blank"
            value={subCatCode}
            onChange={(e) => {
              setSubCatCode(e.target.value.toUpperCase());
              if (fieldErrors.sub_cat_code) setFieldErrors((p) => ({ ...p, sub_cat_code: '' }));
            }}
            error={Boolean(fieldErrors.sub_cat_code)}
            helperText={fieldErrors.sub_cat_code || 'Alphanumeric code (optional)'}
            disabled={disabled}
          />
        </Box>
      </Box>

      <CategoryFormDialog
        open={catDialogOpen}
        onClose={() => setCatDialogOpen(false)}
        onSuccess={(createdCat) => {
          setCategories((prev) => [createdCat, ...prev.filter((c) => Number(c.cat_id) !== Number(createdCat.cat_id))]);
          setCatId(createdCat.cat_id);
          setFieldErrors((p) => ({ ...p, cat_id: '' }));
          onCategoryCreated?.(createdCat);
        }}
      />
    </>
  );
}

/**
 * Dialog wrapper for Add New Subcategory.
 */
export function SubCategoryFormDialog({
  open,
  onClose,
  onSuccess,
  onCategoryCreated,
  categories = null,
  defaultCategoryId = '',
  title = 'Add New Subcategory',
  footerLink = { label: 'Sub-Categories Page', href: '/dashboard/subcategories' },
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
    setSuccessMsg(`Subcategory "${created?.sub_cat_name || ''}" created successfully.`);
    onSuccess?.(created);
    onClose?.();
  };

  return (
    <ReusableFormDialog
      open={open}
      onClose={handleClose}
      title={title}
      subtitle="Create a subcategory under a product category"
      icon={AccountTreeIcon}
      maxWidth="xs"
      submitLabel="Create Subcategory"
      loading={loading}
      error={error}
      onClearError={() => setError('')}
      formId={formId}
      footerLink={footerLink}
      successMessage={successMsg}
      onClearSuccess={() => setSuccessMsg('')}
    >
      {open && (
        <SubCategoryForm
          formId={formId}
          categories={categories}
          defaultCategoryId={defaultCategoryId}
          onSuccess={handleSuccess}
          onCategoryCreated={onCategoryCreated}
          onError={setError}
          onSubmittingChange={setLoading}
          disabled={loading}
        />
      )}
    </ReusableFormDialog>
  );
}

export default SubCategoryForm;
