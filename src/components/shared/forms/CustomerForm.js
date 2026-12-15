'use client';

import React, { useState, useEffect, useRef, useId } from 'react';
import {
  Box,
  TextField,
  Grid,
  Autocomplete,
  Button,
  Typography,
  Divider,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AddIcon from '@mui/icons-material/Add';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { IconButton, Tooltip } from '@mui/material';
import ReusableFormDialog from '../dialogs/ReusableFormDialog';
import { CustomerCategoryFormDialog } from './CustomerCategoryForm';
import { CustomerTypeFormDialog } from './CustomerTypeForm';
import { CityFormDialog } from './CityForm';

const INITIAL_CUSTOMER_STATE = {
  cus_category: '',
  cus_type: '',
  cus_name: '',
  name_urdu: '',
  cus_phone_no: '',
  cus_phone_no2: '',
  city_id: '',
  cus_address: '',
  cus_reference: '',
  CNIC: '',
  NTN_NO: '',
  cus_account_info: '',
  cus_balance: '0',
  other: '',
};

/**
 * Centralized Add New Customer / Account Form (POST /api/customers).
 * Supports inline Customer Category, Customer Type, and City creation with instant refresh & auto-selection.
 */
export function CustomerForm({
  formId,
  initialData = null,
  customerCategories: externalCategories = null,
  customerTypes: externalTypes = null,
  cities: externalCities = null,
  defaultCategoryHint = '', // e.g. 'customer' or 'supplier'
  defaultName = '',
  onSuccess,
  onCustomerCategoryCreated,
  onCustomerTypeCreated,
  onCityCreated,
  onError,
  onSubmittingChange,
  disabled = false,
}) {
  const isEdit = Boolean(initialData?.cus_id);
  const [formData, setFormData] = useState(() =>
    isEdit
      ? {
          cus_category: initialData.cus_category ?? initialData.customer_category?.cus_cat_id ?? '',
          cus_type: initialData.cus_type ?? initialData.customer_type?.cus_type_id ?? '',
          cus_name: initialData.cus_name || '',
          name_urdu: initialData.name_urdu || '',
          cus_phone_no: initialData.cus_phone_no || '',
          cus_phone_no2: initialData.cus_phone_no2 || '',
          city_id: initialData.city_id ?? initialData.city?.city_id ?? '',
          cus_address: initialData.cus_address || '',
          cus_reference: initialData.cus_reference || '',
          CNIC: initialData.CNIC || '',
          NTN_NO: initialData.NTN_NO || '',
          cus_account_info: initialData.cus_account_info || '',
          cus_balance: initialData.cus_balance != null ? String(initialData.cus_balance) : '0',
          other: initialData.other || '',
        }
      : {
          ...INITIAL_CUSTOMER_STATE,
          cus_name: defaultName || '',
        }
  );
  const [categories, setCategories] = useState(Array.isArray(externalCategories) ? externalCategories : []);
  const [types, setTypes] = useState(Array.isArray(externalTypes) ? externalTypes : []);
  const [cities, setCities] = useState(Array.isArray(externalCities) ? externalCities : []);
  const [fieldErrors, setFieldErrors] = useState({});
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [typeDialogOpen, setTypeDialogOpen] = useState(false);
  const [cityDialogOpen, setCityDialogOpen] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (Array.isArray(externalCategories) && externalCategories.length > 0) {
      setCategories(externalCategories);
    }
  }, [externalCategories]);

  useEffect(() => {
    if (Array.isArray(externalTypes) && externalTypes.length > 0) {
      setTypes(externalTypes);
    }
  }, [externalTypes]);

  useEffect(() => {
    if (Array.isArray(externalCities) && externalCities.length > 0) {
      setCities(externalCities);
    }
  }, [externalCities]);

  // Self-load reference lists if not passed by caller
  useEffect(() => {
    let active = true;
    const loadMissing = async () => {
      try {
        const tasks = [];
        if (!Array.isArray(externalCategories) || externalCategories.length === 0) {
          tasks.push(
            fetch('/api/customer-category')
              .then((r) => (r.ok ? r.json() : []))
              .then((d) => {
                if (active && Array.isArray(d)) setCategories(d);
              })
          );
        }
        if (!Array.isArray(externalTypes) || externalTypes.length === 0) {
          tasks.push(
            fetch('/api/customer-types')
              .then((r) => (r.ok ? r.json() : []))
              .then((d) => {
                if (active && Array.isArray(d)) setTypes(d);
              })
          );
        }
        if (!Array.isArray(externalCities) || externalCities.length === 0) {
          tasks.push(
            fetch('/api/cities')
              .then((r) => (r.ok ? r.json() : []))
              .then((d) => {
                if (active && Array.isArray(d)) setCities(d);
              })
          );
        }
        await Promise.allSettled(tasks);
      } catch {
        /* ignore network errors */
      }
    };
    loadMissing();
    return () => {
      active = false;
    };
  }, [externalCategories, externalTypes, externalCities]);

  // Pre-select default category based on hint (e.g. 'supplier' on purchases, 'customer' on sales)
  useEffect(() => {
    if (formData.cus_category || !defaultCategoryHint || categories.length === 0) return;
    const hint = defaultCategoryHint.toLowerCase();
    const match = categories.find((c) => (c?.cus_cat_title || '').toLowerCase().includes(hint));
    if (match) {
      setFormData((prev) => (prev.cus_category ? prev : { ...prev, cus_category: match.cus_cat_id }));
    }
  }, [categories, defaultCategoryHint, formData.cus_category]);

  // Pre-select first customer type if only one or none selected
  useEffect(() => {
    if (formData.cus_type || types.length === 0) return;
    if (types.length === 1) {
      setFormData((prev) => (prev.cus_type ? prev : { ...prev, cus_type: types[0].cus_type_id }));
    }
  }, [types, formData.cus_type]);

  const setField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || disabled) return;

    const errors = {};
    if (!formData.cus_category) errors.cus_category = 'Customer category is required';
    if (!formData.cus_type) errors.cus_type = 'Customer type is required';
    if (!formData.cus_name.trim()) errors.cus_name = 'Customer name is required';
    if (!formData.cus_phone_no.trim()) errors.cus_phone_no = 'Primary phone number is required';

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
      const payload = {
        ...(isEdit ? { id: initialData.cus_id } : {}),
        cus_category: parseInt(formData.cus_category, 10),
        cus_type: parseInt(formData.cus_type, 10),
        cus_name: formData.cus_name.trim(),
        name_urdu: formData.name_urdu.trim() || null,
        cus_phone_no: formData.cus_phone_no.trim(),
        cus_phone_no2: formData.cus_phone_no2.trim() || null,
        city_id: formData.city_id ? parseInt(formData.city_id, 10) : null,
        cus_address: formData.cus_address.trim() || null,
        cus_reference: formData.cus_reference.trim() || null,
        CNIC: formData.CNIC.trim() || null,
        NTN_NO: formData.NTN_NO.trim() || null,
        cus_account_info: formData.cus_account_info.trim() || null,
        cus_balance: parseFloat(formData.cus_balance) || 0,
        other: formData.other.trim() || null,
      };

      const res = await fetch('/api/customers', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || (isEdit ? 'Failed to update customer' : 'Failed to create customer'));
      }
      if (!isEdit) setFormData(INITIAL_CUSTOMER_STATE);
      onSuccess?.(data);
    } catch (err) {
      onError?.(err?.message || (isEdit ? 'Failed to update customer' : 'Failed to create customer'));
    } finally {
      submittingRef.current = false;
      onSubmittingChange?.(false);
    }
  };

  const selectedCategory = categories.find((c) => Number(c.cus_cat_id) === Number(formData.cus_category)) || null;
  const selectedType = types.find((t) => Number(t.cus_type_id) === Number(formData.cus_type)) || null;
  const selectedCity = cities.find((c) => Number(c.city_id) === Number(formData.city_id)) || null;

  return (
    <>
      <Box component="form" id={formId} onSubmit={handleSubmit} noValidate>
        {/* Classification */}
        <Typography sx={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#1565C0', mb: 1.5 }}>
          Account Classification
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2, mb: 2 }}>
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start' }}>
              <Autocomplete
                fullWidth
                size="small"
                options={categories}
                getOptionLabel={(opt) => opt?.cus_cat_title || ''}
                value={selectedCategory}
                onChange={(_, val) => setField('cus_category', val?.cus_cat_id || '')}
                isOptionEqualToValue={(opt, val) => Number(opt?.cus_cat_id) === Number(val?.cus_cat_id)}
                disabled={disabled}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    required
                    label="Customer Category"
                    placeholder="Select category"
                    error={Boolean(fieldErrors.cus_category)}
                    helperText={fieldErrors.cus_category || ''}
                  />
                )}
              />
              <Button
                type="button"
                variant="outlined"
                size="small"
                onClick={() => setCatDialogOpen(true)}
                disabled={disabled}
                startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                sx={{ flexShrink: 0, height: 44, px: 1.25, borderRadius: 0 }}
              >
                New
              </Button>
              <Tooltip title="Open Customer Categories Page (new tab)">
                <IconButton
                  component="a"
                  href="/dashboard/customercategory"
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
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start' }}>
              <Autocomplete
                fullWidth
                size="small"
                options={types}
                getOptionLabel={(opt) => opt?.cus_type_title || ''}
                value={selectedType}
                onChange={(_, val) => setField('cus_type', val?.cus_type_id || '')}
                isOptionEqualToValue={(opt, val) => Number(opt?.cus_type_id) === Number(val?.cus_type_id)}
                disabled={disabled}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    required
                    label="Customer Type"
                    placeholder="Select type"
                    error={Boolean(fieldErrors.cus_type)}
                    helperText={fieldErrors.cus_type || ''}
                  />
                )}
              />
              <Button
                type="button"
                variant="outlined"
                size="small"
                onClick={() => setTypeDialogOpen(true)}
                disabled={disabled}
                startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                sx={{ flexShrink: 0, height: 44, px: 1.25, borderRadius: 0 }}
              >
                New
              </Button>
              <Tooltip title="Open Customer Types Page (new tab)">
                <IconButton
                  component="a"
                  href="/dashboard/customer-types"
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
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Contact & Identity */}
        <Typography sx={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#0277BD', mb: 1.5 }}>
          Identity &amp; Contact Information
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2, mb: 2 }}>
          <TextField
            fullWidth
            required
            autoFocus
            size="small"
            label="Full Name"
            placeholder="Enter customer / supplier name"
            value={formData.cus_name}
            onChange={(e) => setField('cus_name', e.target.value)}
            error={Boolean(fieldErrors.cus_name)}
            helperText={fieldErrors.cus_name || ''}
            disabled={disabled}
          />
          <TextField
            fullWidth
            size="small"
            label="Urdu Name (Optional)"
            placeholder="اردو نام"
            value={formData.name_urdu}
            onChange={(e) => setField('name_urdu', e.target.value)}
            disabled={disabled}
            inputProps={{ dir: 'rtl' }}
          />
          <TextField
            fullWidth
            required
            size="small"
            label="Primary Phone"
            placeholder="e.g. 0300-1234567"
            value={formData.cus_phone_no}
            onChange={(e) => setField('cus_phone_no', e.target.value)}
            error={Boolean(fieldErrors.cus_phone_no)}
            helperText={fieldErrors.cus_phone_no || ''}
            disabled={disabled}
          />
          <TextField
            fullWidth
            size="small"
            label="Secondary Phone (Optional)"
            placeholder="Alternate contact number"
            value={formData.cus_phone_no2}
            onChange={(e) => setField('cus_phone_no2', e.target.value)}
            disabled={disabled}
          />

          {/* City + inline New */}
          <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start', minWidth: 0 }}>
            <Autocomplete
              fullWidth
              size="small"
              options={cities}
              getOptionLabel={(opt) => opt?.city_name || ''}
              value={selectedCity}
              onChange={(_, val) => setField('city_id', val?.city_id || '')}
              isOptionEqualToValue={(opt, val) => Number(opt?.city_id) === Number(val?.city_id)}
              disabled={disabled}
              renderInput={(params) => (
                <TextField {...params} label="City" placeholder="Select city" />
              )}
            />
            <Button
              type="button"
              variant="outlined"
              size="small"
              onClick={() => setCityDialogOpen(true)}
              disabled={disabled}
              startIcon={<AddIcon sx={{ fontSize: 15 }} />}
              sx={{ flexShrink: 0, height: 44, px: 1.25, borderRadius: 0 }}
            >
              New
            </Button>
          </Box>

          <TextField
            fullWidth
            size="small"
            label="Address"
            placeholder="Street / area address"
            value={formData.cus_address}
            onChange={(e) => setField('cus_address', e.target.value)}
            disabled={disabled}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Financial & Additional Details */}
        <Typography sx={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#1B7A43', mb: 1.5 }}>
          Financial &amp; Reference Details
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 2, mb: 2 }}>
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Opening Balance (PKR)"
            placeholder="0"
            value={formData.cus_balance}
            onChange={(e) => setField('cus_balance', e.target.value)}
            disabled={disabled}
            inputProps={{ step: 'any' }}
          />
          <TextField
            fullWidth
            size="small"
            label="CNIC (Optional)"
            placeholder="XXXXX-XXXXXXX-X"
            value={formData.CNIC}
            onChange={(e) => setField('CNIC', e.target.value)}
            disabled={disabled}
          />
          <TextField
            fullWidth
            size="small"
            label="NTN (Optional)"
            placeholder="Tax number"
            value={formData.NTN_NO}
            onChange={(e) => setField('NTN_NO', e.target.value)}
            disabled={disabled}
          />
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
          <TextField
            fullWidth
            size="small"
            label="Reference"
            placeholder="Referred by / guarantor"
            value={formData.cus_reference}
            onChange={(e) => setField('cus_reference', e.target.value)}
            disabled={disabled}
          />
          <TextField
            fullWidth
            size="small"
            label="Notes / Account Info"
            placeholder="Bank info or notes"
            value={formData.other}
            onChange={(e) => setField('other', e.target.value)}
            disabled={disabled}
          />
        </Box>
      </Box>

      {/* Nested Customer Category creation */}
      <CustomerCategoryFormDialog
        open={catDialogOpen}
        onClose={() => setCatDialogOpen(false)}
        onSuccess={(created) => {
          setCategories((prev) => [
            created,
            ...prev.filter((c) => Number(c.cus_cat_id) !== Number(created.cus_cat_id)),
          ]);
          setField('cus_category', created.cus_cat_id);
          onCustomerCategoryCreated?.(created);
        }}
      />

      {/* Nested Customer Type creation */}
      <CustomerTypeFormDialog
        open={typeDialogOpen}
        onClose={() => setTypeDialogOpen(false)}
        onSuccess={(created) => {
          setTypes((prev) => [
            created,
            ...prev.filter((t) => Number(t.cus_type_id) !== Number(created.cus_type_id)),
          ]);
          setField('cus_type', created.cus_type_id);
          onCustomerTypeCreated?.(created);
        }}
      />

      {/* Nested City creation */}
      <CityFormDialog
        open={cityDialogOpen}
        onClose={() => setCityDialogOpen(false)}
        onSuccess={(created) => {
          setCities((prev) => [
            created,
            ...prev.filter((c) => Number(c.city_id) !== Number(created.city_id)),
          ]);
          setField('city_id', created.city_id);
          onCityCreated?.(created);
        }}
      />
    </>
  );
}

/**
 * Dialog wrapper for Add New Customer / Account.
 */
export function CustomerFormDialog({
  open,
  onClose,
  onSuccess,
  onCustomerCategoryCreated,
  onCustomerTypeCreated,
  onCityCreated,
  initialData = null,
  customerCategories = null,
  customerTypes = null,
  cities = null,
  defaultCategoryHint = '',
  defaultName = '',
  title,
  subtitle,
  footerLink = { label: 'Customers Page', href: '/dashboard/customers' },
}) {
  const formId = useId();
  const isEdit = Boolean(initialData?.cus_id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleClose = () => {
    if (loading) return;
    setError('');
    onClose?.();
  };

  const handleSuccess = (saved) => {
    setError('');
    setSuccessMsg(
      isEdit
        ? `Account "${saved?.cus_name || ''}" updated successfully.`
        : `Account "${saved?.cus_name || ''}" created successfully.`
    );
    onSuccess?.(saved);
    onClose?.();
  };

  return (
    <ReusableFormDialog
      open={open}
      onClose={handleClose}
      title={title || (isEdit ? 'Edit Customer Account' : 'Add New Customer')}
      subtitle={subtitle || (isEdit ? 'Update account details' : 'Create a new account and automatically select it')}
      icon={PersonAddIcon}
      maxWidth="md"
      submitLabel={isEdit ? 'Save Changes' : 'Create Account'}
      loading={loading}
      error={error}
      onClearError={() => setError('')}
      formId={formId}
      footerLink={footerLink}
      successMessage={successMsg}
      onClearSuccess={() => setSuccessMsg('')}
    >
      {open && (
        <CustomerForm
          formId={formId}
          initialData={initialData}
          customerCategories={customerCategories}
          customerTypes={customerTypes}
          cities={cities}
          defaultCategoryHint={defaultCategoryHint}
          defaultName={defaultName}
          onSuccess={handleSuccess}
          onCustomerCategoryCreated={onCustomerCategoryCreated}
          onCustomerTypeCreated={onCustomerTypeCreated}
          onCityCreated={onCityCreated}
          onError={setError}
          onSubmittingChange={setLoading}
          disabled={loading}
        />
      )}
    </ReusableFormDialog>
  );
}

export default CustomerForm;
