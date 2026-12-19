'use client';

import React, { useState, useEffect, useMemo, useRef, useId } from 'react';
import {
  Box,
  TextField,
  Grid,
  Autocomplete,
  Button,
  Typography,
  Divider,
} from '@mui/material';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import AddIcon from '@mui/icons-material/Add';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { IconButton, Tooltip } from '@mui/material';
import ReusableFormDialog from '../dialogs/ReusableFormDialog';
import { CategoryFormDialog } from './CategoryForm';
import { SubCategoryFormDialog } from './SubCategoryForm';
import { BrandFormDialog } from './BrandForm';

const INITIAL_PRODUCT_STATE = {
  pro_title: '',
  pro_brand: '',
  pro_description: '',
  cat_id: '',
  sub_cat_id: '',
  pro_crate: '',
  pro_cost_price: '',
  pro_sale_price: '',
  pro_baser_price: '',
  pro_stock_qnty: '',
  low_stock_quantity: '10',
  pro_unit: 'pcs',
  pro_packing: '',
  store_id: '',
};

/**
 * Centralized Add New Product Form (POST /api/products).
 * Supports inline Category & Subcategory creation with instant list refresh & auto-selection.
 */
export function ProductForm({
  formId,
  categories: externalCategories = null,
  subcategories: externalSubcategories = null,
  stores: externalStores = null,
  defaultStoreId = '',
  defaultTitle = '',
  onSuccess,
  onCategoryCreated,
  onSubCategoryCreated,
  onError,
  onSubmittingChange,
  disabled = false,
}) {
  const [formData, setFormData] = useState({
    ...INITIAL_PRODUCT_STATE,
    pro_title: defaultTitle || '',
    store_id: defaultStoreId || '',
  });
  const [categories, setCategories] = useState(Array.isArray(externalCategories) ? externalCategories : []);
  const [subcategories, setSubcategories] = useState(Array.isArray(externalSubcategories) ? externalSubcategories : []);
  const [brands, setBrands] = useState([]);
  const [stores, setStores] = useState(Array.isArray(externalStores) ? externalStores : []);
  const [fieldErrors, setFieldErrors] = useState({});
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [subCatDialogOpen, setSubCatDialogOpen] = useState(false);
  const [brandDialogOpen, setBrandDialogOpen] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (Array.isArray(externalCategories) && externalCategories.length > 0) {
      setCategories(externalCategories);
    }
  }, [externalCategories]);

  useEffect(() => {
    if (Array.isArray(externalSubcategories) && externalSubcategories.length > 0) {
      setSubcategories(externalSubcategories);
    }
  }, [externalSubcategories]);

  useEffect(() => {
    if (Array.isArray(externalStores) && externalStores.length > 0) {
      setStores(externalStores);
    }
  }, [externalStores]);

  // Self-load reference lists if not passed by caller
  useEffect(() => {
    let active = true;
    const loadMissing = async () => {
      try {
        const tasks = [];
        if (!Array.isArray(externalCategories) || externalCategories.length === 0) {
          tasks.push(
            fetch('/api/categories')
              .then((r) => (r.ok ? r.json() : []))
              .then((d) => {
                if (active && Array.isArray(d)) setCategories(d);
              })
          );
        }
        if (!Array.isArray(externalSubcategories) || externalSubcategories.length === 0) {
          tasks.push(
            fetch('/api/subcategories')
              .then((r) => (r.ok ? r.json() : []))
              .then((d) => {
                if (active && Array.isArray(d)) setSubcategories(d);
              })
          );
        }
        if (!Array.isArray(externalStores) || externalStores.length === 0) {
          tasks.push(
            fetch('/api/stores')
              .then((r) => (r.ok ? r.json() : []))
              .then((d) => {
                const list = Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
                if (active) setStores(list);
              })
          );
        }
        tasks.push(
          fetch('/api/brands')
            .then((r) => (r.ok ? r.json() : []))
            .then((d) => {
              if (active && Array.isArray(d)) setBrands(d);
            })
        );
        await Promise.allSettled(tasks);
      } catch {
        /* ignore network lookup errors */
      }
    };
    loadMissing();
    return () => {
      active = false;
    };
  }, [externalCategories, externalSubcategories, externalStores]);

  const filteredSubcategories = useMemo(() => {
    if (!formData.cat_id) return [];
    return subcategories.filter((s) => Number(s.cat_id) === Number(formData.cat_id));
  }, [subcategories, formData.cat_id]);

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
    if (!formData.pro_title.trim()) errors.pro_title = 'Product title is required';
    if (!formData.cat_id) errors.cat_id = 'Category is required';
    if (!formData.sub_cat_id) errors.sub_cat_id = 'Subcategory is required';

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
        pro_title: formData.pro_title.trim(),
        pro_brand: formData.pro_brand.trim() || null,
        pro_description: formData.pro_description.trim() || '',
        cat_id: parseInt(formData.cat_id, 10),
        sub_cat_id: parseInt(formData.sub_cat_id, 10),
        pro_crate: parseFloat(formData.pro_crate) || 0,
        pro_cost_price: parseFloat(formData.pro_cost_price) || 0,
        pro_sale_price: parseFloat(formData.pro_sale_price) || 0,
        pro_baser_price: parseFloat(formData.pro_baser_price) || 0,
        pro_stock_qnty: parseInt(formData.pro_stock_qnty, 10) || 0,
        low_stock_quantity: formData.low_stock_quantity !== '' ? parseInt(formData.low_stock_quantity, 10) || 10 : 10,
        pro_unit: formData.pro_unit.trim() || 'pcs',
        pro_packing: formData.pro_packing.trim() || null,
        ...(formData.store_id ? { store_id: parseInt(formData.store_id, 10) } : {}),
      };

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to create product');
      }
      setFormData({ ...INITIAL_PRODUCT_STATE, store_id: defaultStoreId || '' });
      onSuccess?.(data);
    } catch (err) {
      onError?.(err?.message || 'Failed to create product');
    } finally {
      submittingRef.current = false;
      onSubmittingChange?.(false);
    }
  };

  const selectedCategory = categories.find((c) => Number(c.cat_id) === Number(formData.cat_id)) || null;
  const selectedSubcategory = filteredSubcategories.find((s) => Number(s.sub_cat_id) === Number(formData.sub_cat_id)) || null;
  const selectedStore = stores.find((st) => Number(st.storeid ?? st.store_id) === Number(formData.store_id)) || null;

  return (
    <>
      <Box component="form" id={formId} onSubmit={handleSubmit} noValidate>
        {/* Basic Information */}
        <Typography sx={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#1565C0', mb: 1.5 }}>
          Basic Details &amp; Classification
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2, mb: 2 }}>
          <Box sx={{ minWidth: 0 }}>
            <TextField
              fullWidth
              required
              autoFocus
              size="small"
              label="Product Title"
              placeholder="Enter product name"
              value={formData.pro_title}
              onChange={(e) => setField('pro_title', e.target.value)}
              error={Boolean(fieldErrors.pro_title)}
              helperText={fieldErrors.pro_title || ''}
              disabled={disabled}
            />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start' }}>
              <Autocomplete
                freeSolo
                fullWidth
                size="small"
                options={brands.map((b) => b.brand_name).filter(Boolean)}
                value={formData.pro_brand || ''}
                onChange={(_, val) => setField('pro_brand', val || '')}
                onInputChange={(_, val) => setField('pro_brand', val || '')}
                disabled={disabled}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Brand"
                    placeholder="Select or type brand"
                  />
                )}
              />
              <Tooltip title="Add New Brand">
                <IconButton
                  size="small"
                  onClick={() => setBrandDialogOpen(true)}
                  disabled={disabled}
                  sx={{
                    border: '1px solid #CBD5E1',
                    borderRadius: 0,
                    width: 44,
                    height: 44,
                    color: '#0F766E',
                    bgcolor: '#F8FAFC',
                    '&:hover': { bgcolor: '#F0FDFA', borderColor: '#0F766E' },
                  }}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Open Brands Page (new tab)">
                <IconButton
                  component="a"
                  href="/dashboard/brands"
                  target="_blank"
                  rel="noopener noreferrer"
                  size="small"
                  sx={{
                    border: '1px solid #CBD5E1',
                    borderRadius: 0,
                    width: 44,
                    height: 44,
                    color: '#64748B',
                    bgcolor: '#F8FAFC',
                    '&:hover': { bgcolor: '#F0FDFA', color: '#0F766E', borderColor: '#0F766E' },
                  }}
                >
                  <OpenInNewIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          <Box sx={{ minWidth: 0, gridColumn: { md: '1 / -1' } }}>
            <TextField
              fullWidth
              size="small"
              label="Description / Specification"
              placeholder="Optional description or grade"
              value={formData.pro_description}
              onChange={(e) => setField('pro_description', e.target.value)}
              disabled={disabled}
            />
          </Box>

          {/* Category + inline New */}
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start' }}>
              <Autocomplete
                fullWidth
                size="small"
                options={categories}
                getOptionLabel={(opt) => opt?.cat_name || ''}
                value={selectedCategory}
                onChange={(_, val) => {
                  setFormData((prev) => ({
                    ...prev,
                    cat_id: val?.cat_id || '',
                    sub_cat_id: '',
                  }));
                  setFieldErrors((prev) => ({ ...prev, cat_id: '', sub_cat_id: '' }));
                }}
                isOptionEqualToValue={(opt, val) => Number(opt?.cat_id) === Number(val?.cat_id)}
                disabled={disabled}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    required
                    label="Category"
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
                startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                sx={{ flexShrink: 0, height: 44, px: 1.25, borderRadius: 0 }}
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
          </Box>

          {/* Subcategory + inline New */}
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start' }}>
              <Autocomplete
                fullWidth
                size="small"
                options={filteredSubcategories}
                getOptionLabel={(opt) => opt?.sub_cat_name || ''}
                value={selectedSubcategory}
                onChange={(_, val) => setField('sub_cat_id', val?.sub_cat_id || '')}
                isOptionEqualToValue={(opt, val) => Number(opt?.sub_cat_id) === Number(val?.sub_cat_id)}
                disabled={disabled || !formData.cat_id}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    required
                    label="Subcategory"
                    placeholder={formData.cat_id ? 'Select subcategory' : 'Select category first'}
                    error={Boolean(fieldErrors.sub_cat_id)}
                    helperText={fieldErrors.sub_cat_id || ''}
                  />
                )}
              />
              <Button
                type="button"
                variant="outlined"
                size="small"
                onClick={() => setSubCatDialogOpen(true)}
                disabled={disabled}
                startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                sx={{ flexShrink: 0, height: 44, px: 1.25, borderRadius: 0 }}
              >
                New
              </Button>
              <Tooltip title="Open Sub-Categories Page (new tab)">
                <IconButton
                  component="a"
                  href="/dashboard/subcategories"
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

        {/* Pricing */}
        <Typography sx={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#1B7A43', mb: 1.5 }}>
          Pricing (PKR)
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 2, mb: 2 }}>
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Purchase / Crate Rate"
            placeholder="0"
            value={formData.pro_crate}
            onChange={(e) => setField('pro_crate', e.target.value)}
            disabled={disabled}
            inputProps={{ step: 'any' }}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Cost Price"
            placeholder="0"
            value={formData.pro_cost_price}
            onChange={(e) => setField('pro_cost_price', e.target.value)}
            disabled={disabled}
            inputProps={{ step: 'any' }}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Sale Price"
            placeholder="0"
            value={formData.pro_sale_price}
            onChange={(e) => setField('pro_sale_price', e.target.value)}
            disabled={disabled}
            inputProps={{ step: 'any' }}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Wholesale Price"
            placeholder="0"
            value={formData.pro_baser_price}
            onChange={(e) => setField('pro_baser_price', e.target.value)}
            disabled={disabled}
            inputProps={{ step: 'any' }}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Inventory & Packaging */}
        <Typography sx={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#B45309', mb: 1.5 }}>
          Stock &amp; Packaging
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 2 }}>
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Opening Stock"
            placeholder="0"
            value={formData.pro_stock_qnty}
            onChange={(e) => setField('pro_stock_qnty', e.target.value)}
            disabled={disabled}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Low Stock Alert"
            placeholder="10"
            value={formData.low_stock_quantity}
            onChange={(e) => setField('low_stock_quantity', e.target.value)}
            disabled={disabled}
          />
          <TextField
            fullWidth
            size="small"
            label="Unit"
            placeholder="pcs, bag, kg, ft"
            value={formData.pro_unit}
            onChange={(e) => setField('pro_unit', e.target.value)}
            disabled={disabled}
          />
          <TextField
            fullWidth
            size="small"
            label="Packing"
            placeholder="e.g. 50kg bag, box"
            value={formData.pro_packing}
            onChange={(e) => setField('pro_packing', e.target.value)}
            disabled={disabled}
          />
          {stores.length > 0 && (
            <Box sx={{ gridColumn: { xs: '1 / -1', md: 'span 2' } }}>
              <Autocomplete
                fullWidth
                size="small"
                options={stores}
                getOptionLabel={(opt) => opt?.store_name || ''}
                value={selectedStore}
                onChange={(_, val) => setField('store_id', val?.storeid ?? val?.store_id ?? '')}
                isOptionEqualToValue={(opt, val) =>
                  Number(opt?.storeid ?? opt?.store_id) === Number(val?.storeid ?? val?.store_id)
                }
                disabled={disabled}
                renderInput={(params) => (
                  <TextField {...params} label="Initial Store (Optional)" placeholder="Assign opening stock to store" />
                )}
              />
            </Box>
          )}
        </Box>
      </Box>

      {/* Nested Category creation */}
      <CategoryFormDialog
        open={catDialogOpen}
        onClose={() => setCatDialogOpen(false)}
        onSuccess={(createdCat) => {
          setCategories((prev) => [createdCat, ...prev.filter((c) => Number(c.cat_id) !== Number(createdCat.cat_id))]);
          setFormData((prev) => ({ ...prev, cat_id: createdCat.cat_id, sub_cat_id: '' }));
          setFieldErrors((prev) => ({ ...prev, cat_id: '' }));
          onCategoryCreated?.(createdCat);
        }}
      />

      {/* Nested Subcategory creation */}
      <SubCategoryFormDialog
        open={subCatDialogOpen}
        onClose={() => setSubCatDialogOpen(false)}
        categories={categories}
        defaultCategoryId={formData.cat_id}
        onCategoryCreated={(createdCat) => {
          setCategories((prev) => [createdCat, ...prev.filter((c) => Number(c.cat_id) !== Number(createdCat.cat_id))]);
          onCategoryCreated?.(createdCat);
        }}
        onSuccess={(createdSub) => {
          setSubcategories((prev) => [
            createdSub,
            ...prev.filter((s) => Number(s.sub_cat_id) !== Number(createdSub.sub_cat_id)),
          ]);
          setFormData((prev) => ({
            ...prev,
            cat_id: createdSub.cat_id || prev.cat_id,
            sub_cat_id: createdSub.sub_cat_id,
          }));
          setFieldErrors((prev) => ({ ...prev, cat_id: '', sub_cat_id: '' }));
          onSubCategoryCreated?.(createdSub);
        }}
      />

      {/* Nested Brand creation */}
      <BrandFormDialog
        open={brandDialogOpen}
        onClose={() => setBrandDialogOpen(false)}
        onSuccess={(createdBrand) => {
          if (createdBrand) {
            setBrands((prev) => [
              createdBrand,
              ...prev.filter((b) => Number(b.brand_id) !== Number(createdBrand.brand_id)),
            ]);
            setField('pro_brand', createdBrand.brand_name || '');
          }
        }}
      />
    </>
  );
}

/**
 * Dialog wrapper for Add New Product.
 */
export function ProductFormDialog({
  open,
  onClose,
  onSuccess,
  onCategoryCreated,
  onSubCategoryCreated,
  categories = null,
  subcategories = null,
  stores = null,
  defaultStoreId = '',
  defaultTitle = '',
  title = 'Add New Product',
  footerLink = { label: 'Products Page', href: '/dashboard/products' },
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
    setSuccessMsg(`Product "${created?.pro_title || ''}" created successfully.`);
    onSuccess?.(created);
    onClose?.();
  };

  return (
    <ReusableFormDialog
      open={open}
      onClose={handleClose}
      title={title}
      subtitle="Create a new product and automatically select it"
      icon={Inventory2Icon}
      maxWidth="md"
      submitLabel="Create Product"
      loading={loading}
      error={error}
      onClearError={() => setError('')}
      formId={formId}
      footerLink={footerLink}
      successMessage={successMsg}
      onClearSuccess={() => setSuccessMsg('')}
    >
      {open && (
        <ProductForm
          formId={formId}
          categories={categories}
          subcategories={subcategories}
          stores={stores}
          defaultStoreId={defaultStoreId}
          defaultTitle={defaultTitle}
          onSuccess={handleSuccess}
          onCategoryCreated={onCategoryCreated}
          onSubCategoryCreated={onSubCategoryCreated}
          onError={setError}
          onSubmittingChange={setLoading}
          disabled={loading}
        />
      )}
    </ReusableFormDialog>
  );
}

export default ProductForm;
