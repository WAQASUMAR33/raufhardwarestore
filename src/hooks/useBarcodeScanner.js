'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Match a scanned barcode / SKU / product ID / product title against the loaded products list.
 * Uses ONLY existing fields already present on this app's Product model (zero schema changes).
 *
 * Priority order:
 * 1. Exact barcode field (`barcode`, `pro_barcode`, `ean`, `upc`)
 * 2. Exact SKU / code field (`sku`, `pro_code`, `code`, `item_code`)
 * 3. Exact numeric product ID (`pro_id` / `id`, including `PRD-123` / `P-123` / `#123` prefixes)
 * 4. Exact case-insensitive product title (`pro_title` / `title` / `name`)
 */
export function matchProductByBarcode(products, rawCode) {
  if (!Array.isArray(products) || products.length === 0) return null;
  const code = String(rawCode || '').trim().toLowerCase();
  if (!code) return null;

  // 1. Exact barcode match
  for (const p of products) {
    const candidates = [p.barcode, p.pro_barcode, p.ean, p.upc];
    for (const c of candidates) {
      if (c != null && String(c).trim().toLowerCase() === code) {
        return p;
      }
    }
  }

  // 2. Exact SKU / product code match
  for (const p of products) {
    const candidates = [p.sku, p.pro_code, p.code, p.item_code];
    for (const c of candidates) {
      if (c != null && String(c).trim().toLowerCase() === code) {
        return p;
      }
    }
  }

  // 3. Exact numeric product ID (supports bare "123" or prefixed "PRD-123", "P-123", "#123")
  const strippedId = code.replace(/^(prd|pro|item|p|#)[-_\s]*/i, '');
  if (/^\d+$/.test(strippedId)) {
    const numericId = parseInt(strippedId, 10);
    for (const p of products) {
      const pid = p.pro_id ?? p.id;
      if (pid != null && Number(pid) === numericId) {
        return p;
      }
    }
  }

  // 4. Exact case-insensitive product title
  for (const p of products) {
    const title = String(p.pro_title ?? p.title ?? p.name ?? '').trim().toLowerCase();
    if (title && title === code) {
      return p;
    }
  }

  return null;
}

/**
 * Dual-capture barcode/QR scanner hook for POS transaction pages:
 * - Dedicated scan input bar (`scanInputRef`) focused via F2 or Alt+S
 * - Global USB/Bluetooth HID rapid-keystroke listener (<50ms between chars, Enter/Tab terminator)
 * - 150ms duplicate-trigger debounce guard
 * - Built-in `mergeDuplicates` toggle (default ON) and 600ms row flash highlight state
 */
export function useBarcodeScanner({
  products = [],
  onProductScanned,
  onNotFound,
  enabled = true,
  defaultMergeDuplicates = true,
}) {
  const [scanValue, setScanValue] = useState('');
  const [mergeDuplicates, setMergeDuplicates] = useState(defaultMergeDuplicates);
  const [lastScanFeedback, setLastScanFeedback] = useState(null);
  const [flashedRowKey, setFlashedRowKey] = useState(null);

  const scanInputRef = useRef(null);
  const flashTimeoutRef = useRef(null);
  const feedbackTimeoutRef = useRef(null);
  const lastTriggerRef = useRef({ code: '', ts: 0 });
  const hidBufferRef = useRef({ chars: '', lastKeyTs: 0, startTs: 0, intervals: [] });

  const productsRef = useRef(products);
  const onScannedRef = useRef(onProductScanned);
  const onNotFoundRef = useRef(onNotFound);
  const mergeRef = useRef(mergeDuplicates);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);
  useEffect(() => {
    onScannedRef.current = onProductScanned;
  }, [onProductScanned]);
  useEffect(() => {
    onNotFoundRef.current = onNotFound;
  }, [onNotFound]);
  useEffect(() => {
    mergeRef.current = mergeDuplicates;
  }, [mergeDuplicates]);

  useEffect(() => {
    return () => {
      if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);
      if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    };
  }, []);

  const flashRow = useCallback((rowKey) => {
    if (!rowKey) return;
    setFlashedRowKey(rowKey);
    if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);
    flashTimeoutRef.current = setTimeout(() => {
      setFlashedRowKey(null);
    }, 650);
  }, []);

  const setTimedFeedback = useCallback((feedback) => {
    setLastScanFeedback(feedback);
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    feedbackTimeoutRef.current = setTimeout(() => {
      setLastScanFeedback(null);
    }, 3200);
  }, []);

  const focusScanner = useCallback(() => {
    const el = scanInputRef.current;
    if (el) {
      el.focus();
      try {
        el.select();
      } catch {
        /* ignore */
      }
    }
  }, []);

  const handleBarcodeScan = useCallback(
    (rawCode) => {
      const trimmed = String(rawCode || '').trim();
      if (!trimmed) return false;

      // 150ms duplicate-trigger guard (e.g., scan input Enter + global HID listener)
      const now = Date.now();
      if (
        lastTriggerRef.current.code === trimmed.toLowerCase() &&
        now - lastTriggerRef.current.ts < 150
      ) {
        return false;
      }
      lastTriggerRef.current = { code: trimmed.toLowerCase(), ts: now };

      const matched = matchProductByBarcode(productsRef.current, trimmed);
      if (!matched) {
        setTimedFeedback({ type: 'error', text: `Not found: "${trimmed}"` });
        if (typeof onNotFoundRef.current === 'function') {
          onNotFoundRef.current(trimmed);
        }
        // Keep text selected so next scan overwrites cleanly
        setTimeout(() => {
          const el = scanInputRef.current;
          if (el && document.activeElement === el) {
            try {
              el.select();
            } catch {
              /* ignore */
            }
          }
        }, 0);
        return false;
      }

      const result = onScannedRef.current?.(matched, {
        mergeDuplicates: mergeRef.current,
        rawCode: trimmed,
        flashRow,
      });

      const title = matched.pro_title || matched.title || 'Product';
      const qtyInfo = result?.qty != null ? ` (Qty: ${result.qty})` : '';
      const prefix = result?.merged ? '+1 Qty' : 'Scanned';
      setTimedFeedback({
        type: 'success',
        text: `${prefix}: ${title}${qtyInfo}`,
      });
      if (result?.rowKey) {
        flashRow(result.rowKey);
      }

      setScanValue('');
      return true;
    },
    [flashRow, setTimedFeedback]
  );

  // Global keyboard listener: F2 / Alt+S focuses scanner + HID rapid-scan detection (<50ms gap)
  useEffect(() => {
    if (!enabled) return undefined;

    const onWindowKeyDown = (e) => {
      // Focus shortcut: F2 or Alt+S
      if (
        e.key === 'F2' ||
        (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 's')
      ) {
        e.preventDefault();
        focusScanner();
        return;
      }

      // Skip global HID capture if focus is inside a modal dialog or multiline textarea
      const active = document.activeElement;
      if (active) {
        if (active.tagName === 'TEXTAREA') return;
        if (active.closest('[role="dialog"], .MuiDialog-root')) return;
        // Let the dedicated scanner input handle its own Enter directly
        if (active === scanInputRef.current) return;
      }

      if (e.ctrlKey || e.altKey || e.metaKey) return;

      const now = performance.now();
      const buf = hidBufferRef.current;

      if (e.key === 'Enter' || e.key === 'Tab') {
        if (buf.chars.length >= 3 && buf.intervals.length > 0) {
          const avgInterval =
            buf.intervals.reduce((sum, v) => sum + v, 0) / buf.intervals.length;
          if (avgInterval < 50 && now - buf.lastKeyTs < 80) {
            e.preventDefault();
            e.stopPropagation();
            const scannedCode = buf.chars;
            hidBufferRef.current = { chars: '', lastKeyTs: 0, startTs: 0, intervals: [] };
            handleBarcodeScan(scannedCode);
            return;
          }
        }
        hidBufferRef.current = { chars: '', lastKeyTs: 0, startTs: 0, intervals: [] };
        return;
      }

      if (e.key.length === 1) {
        const gap = buf.lastKeyTs > 0 ? now - buf.lastKeyTs : 0;
        if (buf.lastKeyTs > 0 && gap > 80) {
          // Normal human typing — reset buffer
          hidBufferRef.current = { chars: e.key, lastKeyTs: now, startTs: now, intervals: [] };
        } else {
          if (buf.lastKeyTs > 0) {
            buf.intervals.push(gap);
          } else {
            buf.startTs = now;
          }
          buf.chars += e.key;
          buf.lastKeyTs = now;
        }
      }
    };

    window.addEventListener('keydown', onWindowKeyDown, true);
    return () => window.removeEventListener('keydown', onWindowKeyDown, true);
  }, [enabled, focusScanner, handleBarcodeScan]);

  return {
    scanInputRef,
    scanValue,
    setScanValue,
    mergeDuplicates,
    setMergeDuplicates,
    lastScanFeedback,
    flashedRowKey,
    flashRow,
    focusScanner,
    handleBarcodeScan,
  };
}
