'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * Centralized state hook managing all 6 Quick-Add modals for any transaction
 * or ledger page:
 *   'customer' | 'customerCategory' | 'customerSubCategory' | 'product' | 'category' | 'subCategory'
 *
 * Optionally accepts { onWindowFocusRefresh } to silently refresh master dropdowns
 * when the user switches back from a "... Page ↗" management tab (throttled to avoid
 * redundant network calls).
 */
export default function useQuickAddModals(options = {}) {
  const { onWindowFocusRefresh = null, focusRefreshCooldownMs = 4000 } = options || {};
  const [openModal, setOpenModal] = useState(null);
  const [payload, setPayload] = useState(null);

  const refreshRef = useRef(onWindowFocusRefresh);
  refreshRef.current = onWindowFocusRefresh;
  const lastBlurAtRef = useRef(0);
  const lastRefreshAtRef = useRef(0);

  const open = useCallback((name, nextPayload = null) => {
    setPayload(nextPayload);
    setOpenModal(name);
  }, []);

  const close = useCallback((name = null) => {
    setOpenModal((prev) => {
      if (!name || prev === name) {
        setPayload(null);
        return null;
      }
      return prev;
    });
  }, []);

  const isOpen = useCallback((name) => openModal === name, [openModal]);

  useEffect(() => {
    if (typeof window === 'undefined' || !refreshRef.current) return undefined;

    const handleBlur = () => {
      lastBlurAtRef.current = Date.now();
    };

    const handleFocus = () => {
      if (!refreshRef.current) return;
      const now = Date.now();
      const wasAway = lastBlurAtRef.current > 0 && now - lastBlurAtRef.current >= 1000;
      const cooldownPassed = now - lastRefreshAtRef.current >= focusRefreshCooldownMs;
      if (wasAway && cooldownPassed) {
        lastRefreshAtRef.current = now;
        try {
          refreshRef.current();
        } catch {
          // Non-fatal silent background refresh
        }
      }
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [focusRefreshCooldownMs]);

  return {
    openModal,
    payload,
    open,
    close,
    isOpen,
  };
}
