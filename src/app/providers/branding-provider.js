'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_BRANDING,
  BRANDING_UPDATED_EVENT,
  normalizeBranding,
  getActiveBranding,
  setActiveBranding,
} from '@/lib/branding';

const BrandingContext = createContext({
  branding: normalizeBranding(DEFAULT_BRANDING),
  loading: false,
  refreshBranding: async () => normalizeBranding(DEFAULT_BRANDING),
  updateBrandingState: () => {},
});

export function BrandingProvider({ children }) {
  const [branding, setBranding] = useState(() => normalizeBranding(DEFAULT_BRANDING));
  const [loading, setLoading] = useState(true);

  const fetchBranding = useCallback(async () => {
    try {
      const res = await fetch('/api/branding', { cache: 'no-store' });
      if (!res.ok) return getActiveBranding();
      const data = await res.json();
      const normalized = setActiveBranding(data, { broadcast: false });
      setBranding(normalized);
      return normalized;
    } catch {
      return getActiveBranding();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Hydrate from local cache first for zero flicker, then sync live from DB
    const cached = getActiveBranding();
    setBranding(cached);
    if (cached?.title) {
      document.title = cached.title;
    }
    void fetchBranding();

    const onUpdated = (e) => {
      if (e?.detail) {
        setBranding(normalizeBranding(e.detail));
      } else {
        setBranding(getActiveBranding());
      }
    };

    const onStorage = (e) => {
      if (e.key === 'pos_business_branding_v1') {
        setBranding(getActiveBranding());
      }
    };

    const onBranchChanged = () => {
      void fetchBranding();
    };

    window.addEventListener(BRANDING_UPDATED_EVENT, onUpdated);
    window.addEventListener('storage', onStorage);
    window.addEventListener('branch-changed', onBranchChanged);
    return () => {
      window.removeEventListener(BRANDING_UPDATED_EVENT, onUpdated);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('branch-changed', onBranchChanged);
    };
  }, [fetchBranding]);

  const updateBrandingState = useCallback((nextRaw) => {
    const normalized = setActiveBranding(nextRaw, { broadcast: true });
    setBranding(normalized);
    return normalized;
  }, []);

  return (
    <BrandingContext.Provider
      value={{
        branding,
        loading,
        refreshBranding: fetchBranding,
        updateBrandingState,
      }}
    >
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  return useContext(BrandingContext);
}

export default BrandingProvider;
