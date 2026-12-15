'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { setActiveBranch, persistSessionUser } from '@/lib/branch-client';

export function useLoginRedirect() {
  const router = useRouter();

  return useCallback((user) => {
    persistSessionUser(user);
    const path = '/dashboard';
    if (user.branch) {
      setActiveBranch(user.branch);
    } else if (user.branch_id) {
      setActiveBranch({
        branch_id: user.branch_id,
        branch_name: user.branch?.branch_name || 'Main Store',
        branch_code: user.branch?.branch_code || '',
      });
    }
    // Full navigation after login avoids soft-route chunk races on VPS/nginx.
    if (typeof window !== 'undefined') {
      window.location.assign(path);
    } else {
      router.push(path);
    }
  }, [router]);
}

export function useAuthLogin() {
  const redirectAfterLogin = useLoginRedirect();
  const [email, setEmail] = useState('admin@raufhardware.com');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();

      if (res.ok && data.user) {
        localStorage.setItem('login_mode', 'branch');
        redirectAfterLogin(data.user);
      } else {
        setError(data.error || 'Invalid email or password.');
      }
    } catch {
      setError('Network error. Please try again.');
    }

    setLoading(false);
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    error,
    setError,
    loading,
    handleSubmit,
  };
}

/** Redirect away from login/landing if session exists */
export function useSessionGuard() {
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) return;
    try {
      const u = JSON.parse(userData);
      if (!u?.user_id) return;
      router.replace('/dashboard');
    } catch { /* ignore */ }
  }, [router]);
}
