'use client';

import React, { useState, useEffect, useMemo, useRef, memo } from 'react';
import {
  Box,
  TableRow,
  TableCell,
  Typography,
  IconButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Check as CheckIcon,
  Save as SaveIcon,
} from '@mui/icons-material';

const baseCellInputStyle = {
  width: '100%',
  border: '1px solid transparent',
  borderRadius: 0,
  background: 'transparent',
  color: '#0F172A',
  fontSize: '0.82rem',
  fontFamily: 'inherit',
  padding: '5px 6px',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s, background-color 0.15s',
};

const baseSelectStyle = {
  width: '100%',
  height: '32px',
  border: '1px solid #DCE2EA',
  borderRadius: 0,
  backgroundColor: '#FFFFFF',
  color: '#0F172A',
  fontSize: '0.78rem',
  fontWeight: 500,
  fontFamily: 'inherit',
  padding: '0 6px',
  outline: 'none',
  cursor: 'pointer',
  boxSizing: 'border-box',
};

const toNumStr = (val) => {
  if (val === null || val === undefined || val === '') return '0';
  const n = Number(val);
  if (Number.isNaN(n)) return '0';
  return String(n);
};

function buildDraft(product) {
  return {
    pro_title: product.pro_title || '',
    pro_description: product.pro_description || '',
    cat_id: product.cat_id ?? '',
    sub_cat_id: product.sub_cat_id ?? '',
    pro_brand: product.pro_brand || '',
    pro_stock_qnty: toNumStr(product.pro_stock_qnty),
    pro_cost_price: toNumStr(product.pro_cost_price),
    pro_crate: toNumStr(product.pro_crate),
    pro_sale_price: toNumStr(product.pro_sale_price),
    pro_baser_price: toNumStr(product.pro_baser_price),
  };
}

function isDraftChanged(draft, product) {
  const orig = buildDraft(product);
  return (
    draft.pro_title.trim() !== orig.pro_title.trim() ||
    draft.pro_description.trim() !== orig.pro_description.trim() ||
    Number(draft.cat_id || 0) !== Number(orig.cat_id || 0) ||
    Number(draft.sub_cat_id || 0) !== Number(orig.sub_cat_id || 0) ||
    (draft.pro_brand || '').trim() !== (orig.pro_brand || '').trim() ||
    Number(draft.pro_stock_qnty || 0) !== Number(orig.pro_stock_qnty || 0) ||
    Number(draft.pro_cost_price || 0) !== Number(orig.pro_cost_price || 0) ||
    Number(draft.pro_crate || 0) !== Number(orig.pro_crate || 0) ||
    Number(draft.pro_sale_price || 0) !== Number(orig.pro_sale_price || 0) ||
    Number(draft.pro_baser_price || 0) !== Number(orig.pro_baser_price || 0)
  );
}

const EditableProductRow = memo(function EditableProductRow({
  product,
  index,
  categories,
  subcategories,
  availableBrands,
  defaultStoreId,
  onInlineSave,
  onOpenEditModal,
  onDelete,
}) {
  const [draft, setDraft] = useState(() => buildDraft(product));
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savedTimerRef = useRef(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  // Sync local draft whenever the parent product record updates from server
  useEffect(() => {
    setDraft(buildDraft(product));
  }, [
    product.pro_id,
    product.pro_title,
    product.pro_description,
    product.cat_id,
    product.sub_cat_id,
    product.pro_brand,
    product.pro_stock_qnty,
    product.pro_cost_price,
    product.pro_crate,
    product.pro_sale_price,
    product.pro_baser_price,
  ]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  const rowSubcategories = useMemo(() => {
    if (!draft.cat_id) return [];
    return subcategories.filter((s) => Number(s.cat_id) === Number(draft.cat_id));
  }, [subcategories, draft.cat_id]);

  const brandOptions = useMemo(() => {
    const cur = (draft.pro_brand || '').trim();
    if (cur && !availableBrands.some((b) => b.toLowerCase() === cur.toLowerCase())) {
      return [cur, ...availableBrands];
    }
    return availableBrands;
  }, [availableBrands, draft.pro_brand]);

  const dirty = isDraftChanged(draft, product);

  const commitSave = async (nextDraftOverride = null) => {
    const target = nextDraftOverride || draftRef.current;
    if (!isDraftChanged(target, product)) return true;
    if (!target.pro_title.trim()) {
      setDraft((prev) => ({ ...prev, pro_title: product.pro_title || '' }));
      return false;
    }

    setSaving(true);
    setSaveError(false);
    try {
      const storeId = product.store_stocks?.[0]?.store_id || defaultStoreId || undefined;
      const ok = await onInlineSave(product.pro_id, {
        pro_title: target.pro_title.trim(),
        pro_description: target.pro_description.trim(),
        cat_id: Number(target.cat_id),
        sub_cat_id: Number(target.sub_cat_id),
        pro_brand: (target.pro_brand || '').trim(),
        pro_stock_qnty: target.pro_stock_qnty === '' ? 0 : parseFloat(target.pro_stock_qnty),
        pro_cost_price: target.pro_cost_price === '' ? 0 : parseFloat(target.pro_cost_price),
        pro_crate: target.pro_crate === '' ? 0 : parseFloat(target.pro_crate),
        pro_sale_price: target.pro_sale_price === '' ? 0 : parseFloat(target.pro_sale_price),
        pro_baser_price: target.pro_baser_price === '' ? 0 : parseFloat(target.pro_baser_price),
        ...(storeId ? { store_id: storeId } : {}),
      });
      if (ok) {
        setJustSaved(true);
        if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
        savedTimerRef.current = setTimeout(() => setJustSaved(false), 1600);
        return true;
      }
      setSaveError(true);
      return false;
    } catch {
      setSaveError(true);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleFieldChange = (field, value) => {
    setSaveError(false);
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleCategoryChange = async (e) => {
    const newCatId = Number(e.target.value);
    const matchingSubs = subcategories.filter((s) => Number(s.cat_id) === newCatId);
    const nextSubId = matchingSubs[0]?.sub_cat_id || '';
    const nextDraft = {
      ...draftRef.current,
      cat_id: newCatId,
      sub_cat_id: nextSubId,
    };
    setDraft(nextDraft);
    if (nextSubId) {
      await commitSave(nextDraft);
    }
  };

  const handleSubcategoryChange = async (e) => {
    const nextSubId = Number(e.target.value);
    const nextDraft = { ...draftRef.current, sub_cat_id: nextSubId };
    setDraft(nextDraft);
    if (nextSubId) {
      await commitSave(nextDraft);
    }
  };

  const handleBrandChange = async (e) => {
    const nextBrand = e.target.value;
    const nextDraft = { ...draftRef.current, pro_brand: nextBrand };
    setDraft(nextDraft);
    await commitSave(nextDraft);
  };

  const handleKeyDown = (colName) => (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setDraft(buildDraft(product));
      setSaveError(false);
      e.currentTarget.blur();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      commitSave();
      // Move focus down to same column in next row (Excel-style)
      const nextEl = document.querySelector(
        `[data-row-idx="${index + 1}"][data-col="${colName}"]`
      );
      if (nextEl) {
        nextEl.focus();
        if (typeof nextEl.select === 'function') nextEl.select();
      } else {
        e.currentTarget.blur();
      }
    }
  };

  const handleFocusStyle = (e) => {
    e.currentTarget.style.borderColor = '#1565C0';
    e.currentTarget.style.backgroundColor = '#FFFFFF';
  };

  const handleBlurStyle = (e) => {
    e.currentTarget.style.borderColor = 'transparent';
    e.currentTarget.style.backgroundColor = 'transparent';
    commitSave();
  };

  const rowBg = saveError
    ? '#FEF2F2'
    : justSaved
      ? '#F0FDF4'
      : dirty
        ? '#FFFBEB'
        : undefined;

  return (
    <TableRow
      hover
      sx={{
        bgcolor: rowBg,
        transition: 'background-color 0.2s',
        '& > td': {
          py: 0.75,
          px: 1,
          borderBottom: '1px solid #E2E8F0',
          verticalAlign: 'middle',
        },
      }}
    >
      {/* No */}
      <TableCell sx={{ width: 48, textAlign: 'center' }}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#64748B', fontSize: '0.78rem' }}>
          {index + 1}
        </Typography>
      </TableCell>

      {/* Product Title + Description */}
      <TableCell sx={{ minWidth: 230 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          <input
            type="text"
            value={draft.pro_title}
            data-row-idx={index}
            data-col="pro_title"
            aria-label="Product Title"
            onChange={(e) => handleFieldChange('pro_title', e.target.value)}
            onFocus={handleFocusStyle}
            onBlur={handleBlurStyle}
            onKeyDown={handleKeyDown('pro_title')}
            style={{
              ...baseCellInputStyle,
              fontWeight: 600,
              fontSize: '0.82rem',
              padding: '3px 6px',
            }}
          />
          <input
            type="text"
            value={draft.pro_description}
            placeholder="Description / Code..."
            data-row-idx={index}
            data-col="pro_description"
            aria-label="Product Description"
            onChange={(e) => handleFieldChange('pro_description', e.target.value)}
            onFocus={handleFocusStyle}
            onBlur={handleBlurStyle}
            onKeyDown={handleKeyDown('pro_description')}
            style={{
              ...baseCellInputStyle,
              fontSize: '0.72rem',
              color: '#64748B',
              padding: '2px 6px',
            }}
          />
        </Box>
      </TableCell>

      {/* Category */}
      <TableCell sx={{ minWidth: 165 }}>
        <select
          value={draft.cat_id}
          onChange={handleCategoryChange}
          aria-label="Category"
          style={{
            ...baseSelectStyle,
            backgroundColor: '#EFF6FF',
            borderColor: '#BFDBFE',
            color: '#1D4ED8',
            fontWeight: 600,
          }}
        >
          {categories.map((cat) => (
            <option key={cat.cat_id} value={cat.cat_id}>
              {cat.cat_name}
            </option>
          ))}
        </select>
      </TableCell>

      {/* Subcategory */}
      <TableCell sx={{ minWidth: 165 }}>
        <select
          value={draft.sub_cat_id}
          onChange={handleSubcategoryChange}
          aria-label="Subcategory"
          disabled={rowSubcategories.length === 0}
          style={{
            ...baseSelectStyle,
            backgroundColor: '#F8FAFC',
            borderColor: '#CBD5E1',
            color: '#334155',
          }}
        >
          {rowSubcategories.length === 0 ? (
            <option value="">No subcategory</option>
          ) : (
            rowSubcategories.map((sub) => (
              <option key={sub.sub_cat_id} value={sub.sub_cat_id}>
                {sub.sub_cat_name}
              </option>
            ))
          )}
        </select>
      </TableCell>

      {/* Brand */}
      <TableCell sx={{ minWidth: 130 }}>
        <select
          value={draft.pro_brand}
          onChange={handleBrandChange}
          aria-label="Brand"
          style={{
            ...baseSelectStyle,
            backgroundColor: draft.pro_brand ? '#F0FDF4' : '#FFFFFF',
            borderColor: draft.pro_brand ? '#BBF7D0' : '#DCE2EA',
            color: draft.pro_brand ? '#15803D' : '#64748B',
            fontWeight: draft.pro_brand ? 600 : 400,
          }}
        >
          <option value="">— No Brand —</option>
          {brandOptions.map((brandName) => (
            <option key={brandName} value={brandName}>
              {brandName}
            </option>
          ))}
        </select>
      </TableCell>

      {/* Qty */}
      <TableCell sx={{ width: 96 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <input
            type="number"
            step="any"
            value={draft.pro_stock_qnty}
            data-row-idx={index}
            data-col="pro_stock_qnty"
            aria-label="Quantity"
            onChange={(e) => handleFieldChange('pro_stock_qnty', e.target.value)}
            onFocus={handleFocusStyle}
            onBlur={handleBlurStyle}
            onKeyDown={handleKeyDown('pro_stock_qnty')}
            style={{
              ...baseCellInputStyle,
              textAlign: 'right',
              fontWeight: 600,
              fontVariantNumeric: 'tabular-nums',
              color: Number(draft.pro_stock_qnty) <= 0 ? '#DC2626' : '#0F172A',
              borderColor: '#E2E8F0',
              backgroundColor: '#FFFFFF',
            }}
          />
          <Typography variant="caption" sx={{ color: '#64748B', flexShrink: 0, fontSize: '0.7rem' }}>
            {product.pro_unit || 'pcs'}
          </Typography>
        </Box>
      </TableCell>

      {/* Purchase Rate (pro_cost_price) */}
      <TableCell sx={{ width: 105 }}>
        <input
          type="number"
          step="any"
          value={draft.pro_cost_price}
          data-row-idx={index}
          data-col="pro_cost_price"
          aria-label="Purchase Rate"
          onChange={(e) => handleFieldChange('pro_cost_price', e.target.value)}
          onFocus={handleFocusStyle}
          onBlur={handleBlurStyle}
          onKeyDown={handleKeyDown('pro_cost_price')}
          style={{
            ...baseCellInputStyle,
            textAlign: 'right',
            fontWeight: 500,
            fontVariantNumeric: 'tabular-nums',
            borderColor: '#E2E8F0',
            backgroundColor: '#FFFFFF',
          }}
        />
      </TableCell>

      {/* Crate / CodeRate (pro_crate) */}
      <TableCell sx={{ width: 105 }}>
        <input
          type="number"
          step="any"
          value={draft.pro_crate}
          data-row-idx={index}
          data-col="pro_crate"
          aria-label="Crate Rate"
          onChange={(e) => handleFieldChange('pro_crate', e.target.value)}
          onFocus={handleFocusStyle}
          onBlur={handleBlurStyle}
          onKeyDown={handleKeyDown('pro_crate')}
          style={{
            ...baseCellInputStyle,
            textAlign: 'right',
            fontWeight: 500,
            fontVariantNumeric: 'tabular-nums',
            borderColor: '#E2E8F0',
            backgroundColor: '#FFFFFF',
          }}
        />
      </TableCell>

      {/* Sale Rate (pro_sale_price) */}
      <TableCell sx={{ width: 105 }}>
        <input
          type="number"
          step="any"
          value={draft.pro_sale_price}
          data-row-idx={index}
          data-col="pro_sale_price"
          aria-label="Sale Rate"
          onChange={(e) => handleFieldChange('pro_sale_price', e.target.value)}
          onFocus={handleFocusStyle}
          onBlur={handleBlurStyle}
          onKeyDown={handleKeyDown('pro_sale_price')}
          style={{
            ...baseCellInputStyle,
            textAlign: 'right',
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
            color: '#0D47A1',
            borderColor: '#E2E8F0',
            backgroundColor: '#FFFFFF',
          }}
        />
      </TableCell>

      {/* Wholesale Rate (pro_baser_price) */}
      <TableCell sx={{ width: 105 }}>
        <input
          type="number"
          step="any"
          value={draft.pro_baser_price}
          data-row-idx={index}
          data-col="pro_baser_price"
          aria-label="Wholesale Rate"
          onChange={(e) => handleFieldChange('pro_baser_price', e.target.value)}
          onFocus={handleFocusStyle}
          onBlur={handleBlurStyle}
          onKeyDown={handleKeyDown('pro_baser_price')}
          style={{
            ...baseCellInputStyle,
            textAlign: 'right',
            fontWeight: 500,
            fontVariantNumeric: 'tabular-nums',
            borderColor: '#E2E8F0',
            backgroundColor: '#FFFFFF',
          }}
        />
      </TableCell>

      {/* Action */}
      <TableCell align="center" sx={{ width: 112 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.25 }}>
          {saving ? (
            <CircularProgress size={16} sx={{ mx: 0.75 }} />
          ) : dirty || saveError ? (
            <Tooltip title="Save row changes">
              <IconButton
                size="small"
                color="success"
                onClick={() => commitSave()}
                sx={{ borderRadius: 0, bgcolor: '#DCFCE7', '&:hover': { bgcolor: '#BBF7D0' } }}
              >
                <SaveIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          ) : justSaved ? (
            <Tooltip title="Saved">
              <Box sx={{ display: 'inline-flex', alignItems: 'center', color: '#15803D', px: 0.5 }}>
                <CheckIcon sx={{ fontSize: 18 }} />
              </Box>
            </Tooltip>
          ) : null}

          <Tooltip title="Full Edit Dialog">
            <IconButton
              size="small"
              color="primary"
              onClick={() => onOpenEditModal(product)}
              sx={{ borderRadius: 0 }}
            >
              <EditIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Product">
            <IconButton
              size="small"
              color="error"
              onClick={() => onDelete(product.pro_id)}
              sx={{ borderRadius: 0 }}
            >
              <DeleteIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </TableCell>
    </TableRow>
  );
});

export default EditableProductRow;
