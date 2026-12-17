'use client';

import React, { useState, useEffect, useRef, memo } from 'react';
import { formatDatePK } from '@/lib/date-helper';
import { Edit, Trash2, Check, Save, Loader2, ExternalLink } from 'lucide-react';

const inputStyle = {
  width: '100%',
  border: '1px solid #DCE2EA',
  borderRadius: 0,
  backgroundColor: '#FFFFFF',
  color: '#0F172A',
  fontSize: '0.78rem',
  fontFamily: 'inherit',
  padding: '4px 6px',
  outline: 'none',
  boxSizing: 'border-box',
};

const selectStyle = {
  width: '100%',
  height: '30px',
  border: '1px solid #DCE2EA',
  borderRadius: 0,
  backgroundColor: '#FFFFFF',
  color: '#0F172A',
  fontSize: '0.75rem',
  fontWeight: 600,
  fontFamily: 'inherit',
  padding: '0 4px',
  outline: 'none',
  cursor: 'pointer',
  boxSizing: 'border-box',
};

const toNumStr = (val) => {
  if (val === null || val === undefined || val === '') return '0';
  const n = Number(val);
  return Number.isNaN(n) ? '0' : String(n);
};

function buildDraft(c) {
  return {
    cus_name: c.cus_name || '',
    name_urdu: c.name_urdu || '',
    cus_reference: c.cus_reference || '',
    cus_phone_no: c.cus_phone_no || '',
    cus_phone_no2: c.cus_phone_no2 || '',
    cus_address: c.cus_address || '',
    city_id: c.city_id ?? '',
    cus_type: c.cus_type ?? '',
    cus_category: c.cus_category ?? '',
    cus_balance: toNumStr(c.cus_balance),
  };
}

function isChanged(draft, c) {
  const o = buildDraft(c);
  return (
    draft.cus_name.trim() !== o.cus_name.trim() ||
    draft.name_urdu.trim() !== o.name_urdu.trim() ||
    draft.cus_reference.trim() !== o.cus_reference.trim() ||
    draft.cus_phone_no.trim() !== o.cus_phone_no.trim() ||
    draft.cus_phone_no2.trim() !== o.cus_phone_no2.trim() ||
    draft.cus_address.trim() !== o.cus_address.trim() ||
    Number(draft.city_id || 0) !== Number(o.city_id || 0) ||
    Number(draft.cus_type || 0) !== Number(o.cus_type || 0) ||
    Number(draft.cus_category || 0) !== Number(o.cus_category || 0) ||
    Number(draft.cus_balance || 0) !== Number(o.cus_balance || 0)
  );
}

const EditableCustomerRow = memo(function EditableCustomerRow({
  customer,
  rowIndex,
  customerCategories,
  customerTypes,
  cities,
  onInlineSave,
  onOpenLedger,
  onEditModal,
  onDelete,
}) {
  const [draft, setDraft] = useState(() => buildDraft(customer));
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savedTimerRef = useRef(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  useEffect(() => {
    setDraft(buildDraft(customer));
  }, [
    customer.cus_id,
    customer.cus_name,
    customer.name_urdu,
    customer.cus_reference,
    customer.cus_phone_no,
    customer.cus_phone_no2,
    customer.cus_address,
    customer.city_id,
    customer.cus_type,
    customer.cus_category,
    customer.cus_balance,
  ]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  const dirty = isChanged(draft, customer);

  const commitSave = async (override = null) => {
    const target = override || draftRef.current;
    if (!isChanged(target, customer)) return true;
    if (!target.cus_name.trim()) {
      setDraft((prev) => ({ ...prev, cus_name: customer.cus_name || '' }));
      return false;
    }

    setSaving(true);
    setSaveError(false);
    try {
      const ok = await onInlineSave(customer.cus_id, {
        cus_name: target.cus_name.trim(),
        name_urdu: target.name_urdu.trim() || null,
        cus_reference: target.cus_reference.trim() || null,
        cus_phone_no: target.cus_phone_no.trim(),
        cus_phone_no2: target.cus_phone_no2.trim() || null,
        cus_address: target.cus_address.trim(),
        city_id: target.city_id ? Number(target.city_id) : null,
        cus_type: Number(target.cus_type),
        cus_category: Number(target.cus_category),
        cus_balance: target.cus_balance === '' ? 0 : parseFloat(target.cus_balance),
        // Preserve untouched extended fields
        cus_account_info: customer.cus_account_info ?? null,
        other: customer.other ?? null,
        CNIC: customer.CNIC ?? null,
        NTN_NO: customer.NTN_NO ?? null,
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

  const handleChange = (field, value) => {
    setSaveError(false);
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectChange = (field) => async (e) => {
    const val = e.target.value;
    const next = { ...draftRef.current, [field]: val };
    setDraft(next);
    await commitSave(next);
  };

  const handleKeyDown = (col) => (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setDraft(buildDraft(customer));
      setSaveError(false);
      e.currentTarget.blur();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      commitSave();
      const nextEl = document.querySelector(
        `[data-cus-row="${rowIndex + 1}"][data-cus-col="${col}"]`
      );
      if (nextEl) {
        nextEl.focus();
        if (typeof nextEl.select === 'function') nextEl.select();
      } else {
        e.currentTarget.blur();
      }
    }
  };

  const handleFocus = (e) => {
    e.currentTarget.style.borderColor = '#1565C0';
    e.currentTarget.style.boxShadow = '0 0 0 1px #1565C0';
  };

  const handleBlur = (e) => {
    e.currentTarget.style.borderColor = '#DCE2EA';
    e.currentTarget.style.boxShadow = 'none';
    commitSave();
  };

  const rowBg = saveError
    ? 'bg-red-50'
    : justSaved
      ? 'bg-emerald-50'
      : dirty
        ? 'bg-amber-50'
        : 'even:bg-white odd:bg-slate-50/70';

  const balNum = parseFloat(draft.cus_balance || 0);

  return (
    <tr className={`transition-colors border-b border-slate-200 ${rowBg}`}>
      {/* # */}
      <td className="px-2 py-1.5 text-center text-[11px] font-bold text-slate-400 tabular-nums">
        {customer.sequentialId}
      </td>

      {/* Account Name + Urdu + Reference */}
      <td className="px-1.5 py-1.5">
        <div className="flex flex-col gap-1">
          <input
            type="text"
            value={draft.cus_name}
            placeholder="Account name *"
            data-cus-row={rowIndex}
            data-cus-col="cus_name"
            onChange={(e) => handleChange('cus_name', e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown('cus_name')}
            style={{ ...inputStyle, fontWeight: 700 }}
          />
          <div className="grid grid-cols-2 gap-1">
            <input
              type="text"
              value={draft.cus_reference}
              placeholder="Reference"
              data-cus-row={rowIndex}
              data-cus-col="cus_reference"
              onChange={(e) => handleChange('cus_reference', e.target.value)}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown('cus_reference')}
              style={{ ...inputStyle, fontSize: '0.7rem', padding: '2px 5px', color: '#475569' }}
            />
            <input
              type="text"
              value={draft.name_urdu}
              placeholder="Urdu name"
              dir="rtl"
              data-cus-row={rowIndex}
              data-cus-col="name_urdu"
              onChange={(e) => handleChange('name_urdu', e.target.value)}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown('name_urdu')}
              style={{ ...inputStyle, fontSize: '0.7rem', padding: '2px 5px', color: '#475569' }}
            />
          </div>
        </div>
      </td>

      {/* Phone & Phone 2 */}
      <td className="px-1.5 py-1.5">
        <div className="flex flex-col gap-1">
          <input
            type="text"
            value={draft.cus_phone_no}
            placeholder="Phone"
            data-cus-row={rowIndex}
            data-cus-col="cus_phone_no"
            onChange={(e) => handleChange('cus_phone_no', e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown('cus_phone_no')}
            style={{ ...inputStyle, fontVariantNumeric: 'tabular-nums' }}
          />
          <input
            type="text"
            value={draft.cus_phone_no2}
            placeholder="Phone 2"
            data-cus-row={rowIndex}
            data-cus-col="cus_phone_no2"
            onChange={(e) => handleChange('cus_phone_no2', e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown('cus_phone_no2')}
            style={{ ...inputStyle, fontSize: '0.7rem', padding: '2px 5px', color: '#64748B' }}
          />
        </div>
      </td>

      {/* Address + City */}
      <td className="px-1.5 py-1.5">
        <div className="flex flex-col gap-1">
          <input
            type="text"
            value={draft.cus_address}
            placeholder="Address"
            data-cus-row={rowIndex}
            data-cus-col="cus_address"
            onChange={(e) => handleChange('cus_address', e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown('cus_address')}
            style={inputStyle}
          />
          <select
            value={draft.city_id}
            onChange={handleSelectChange('city_id')}
            aria-label="City"
            style={{ ...selectStyle, height: '26px', fontSize: '0.7rem', fontWeight: 500, color: '#475569' }}
          >
            <option value="">— City —</option>
            {cities.map((ct) => (
              <option key={ct.city_id} value={ct.city_id}>
                {ct.city_name}
              </option>
            ))}
          </select>
        </div>
      </td>

      {/* Type */}
      <td className="px-1.5 py-1.5">
        <select
          value={draft.cus_type}
          onChange={handleSelectChange('cus_type')}
          aria-label="Account Type"
          style={{ ...selectStyle, backgroundColor: '#EFF6FF', borderColor: '#BFDBFE', color: '#1D4ED8' }}
        >
          {customerTypes.map((t) => (
            <option key={t.cus_type_id} value={t.cus_type_id}>
              {t.cus_type_title}
            </option>
          ))}
        </select>
      </td>

      {/* Category */}
      <td className="px-1.5 py-1.5">
        <select
          value={draft.cus_category}
          onChange={handleSelectChange('cus_category')}
          aria-label="Account Category"
          style={{ ...selectStyle, backgroundColor: '#F8FAFC', borderColor: '#CBD5E1', color: '#334155' }}
        >
          {customerCategories.map((cat) => (
            <option key={cat.cus_cat_id} value={cat.cus_cat_id}>
              {cat.cus_cat_title}
            </option>
          ))}
        </select>
      </td>

      {/* Balance */}
      <td className="px-1.5 py-1.5">
        <input
          type="number"
          step="any"
          value={draft.cus_balance}
          data-cus-row={rowIndex}
          data-cus-col="cus_balance"
          onChange={(e) => handleChange('cus_balance', e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown('cus_balance')}
          style={{
            ...inputStyle,
            textAlign: 'right',
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            color: balNum > 0 ? '#15803D' : balNum < 0 ? '#DC2626' : '#334155',
          }}
        />
      </td>

      {/* Created */}
      <td className="px-1.5 py-1.5 text-center">
        <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
          {formatDatePK(customer.created_at)}
        </span>
      </td>

      {/* Actions */}
      <td className="px-1.5 py-1.5 text-center">
        <div className="inline-flex items-center justify-center gap-0.5 border border-slate-200 bg-white p-0.5">
          {saving ? (
            <span className="p-1 text-blue-600">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            </span>
          ) : dirty || saveError ? (
            <button
              type="button"
              onClick={() => commitSave()}
              title="Save row"
              className="p-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
          ) : justSaved ? (
            <span className="p-1 text-emerald-600" title="Saved">
              <Check className="w-3.5 h-3.5" />
            </span>
          ) : null}

          <button
            type="button"
            onClick={(e) => onOpenLedger(customer, e)}
            title="Open ledger"
            className="p-1 text-[#1565C0] hover:bg-[#EBF3FC]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onEditModal(customer)}
            title="Full edit dialog"
            className="p-1 text-indigo-700 hover:bg-indigo-50"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(customer.cus_id)}
            title="Delete account"
            className="p-1 text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
});

export default EditableCustomerRow;
