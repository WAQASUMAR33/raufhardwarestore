'use client';

import { useCallback, useRef, useState } from 'react';

/**
 * Global switch for Biometric / PIN identity confirmation across all pages.
 * Disabled by default (nothing removed). Set NEXT_PUBLIC_BIOMETRIC_AUTH_ENABLED=true
 * in .env to re-enable biometric/PIN prompts across the entire application.
 */
export const BIOMETRIC_AUTH_ENABLED =
  process.env.NEXT_PUBLIC_BIOMETRIC_AUTH_ENABLED === 'true';

export function usePinAuth() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const resolveRef = useRef(null);

  const requireAuth = useCallback(() => {
    if (!BIOMETRIC_AUTH_ENABLED) {
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setDialogOpen(true);
    });
  }, []);

  const handleAuthSuccess = useCallback(() => {
    setDialogOpen(false);
    if (resolveRef.current) {
      resolveRef.current(true);
      resolveRef.current = null;
    }
  }, []);

  const handleAuthCancel = useCallback(() => {
    setDialogOpen(false);
    if (resolveRef.current) {
      resolveRef.current(false);
      resolveRef.current = null;
    }
  }, []);

  return {
    requireAuth,
    authDialogOpen: BIOMETRIC_AUTH_ENABLED ? dialogOpen : false,
    handleAuthSuccess,
    handleAuthCancel,
    biometricAuthEnabled: BIOMETRIC_AUTH_ENABLED,
  };
}
