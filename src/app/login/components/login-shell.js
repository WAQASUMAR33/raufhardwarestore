'use client';

import Link from 'next/link';
import { Building2, Store, ArrowRight, Shield, MapPin, Phone, Eye, EyeOff } from 'lucide-react';
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Typography,
} from '@mui/material';
import { COMPANY } from '@/lib/brand-theme';
import { useBranding } from '@/app/providers/branding-provider';

export default function LoginShell({
  children,
  badge,
  badgeColor = '#1565C0',
  title,
  subtitle,
  backHref = '/',
  backLabel = 'Back to home',
}) {
  const { branding } = useBranding();
  return (
    <Box
      className="login-shell"
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        minHeight: '100vh',
        width: '100%',
        bgcolor: '#F3F5F8',
      }}
    >
      {/* Left Enterprise Brand Panel */}
      <Box
        className="login-brand-panel"
        sx={{
          flex: { xs: 'none', md: '1 1 48%' },
          bgcolor: '#0F172A',
          borderRight: { md: '4px solid #1565C0' },
          borderBottom: { xs: '4px solid #1565C0', md: 'none' },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 4, md: 6 },
          color: '#FFFFFF',
        }}
      >
        <Box
          sx={{
            width: 68,
            height: 68,
            bgcolor: branding?.logo_url ? '#FFFFFF' : '#1565C0',
            border: '1px solid rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 3,
            overflow: 'hidden',
            p: branding?.logo_url ? 0.75 : 0,
          }}
        >
          {branding?.logo_url ? (
            <Box component="img" src={branding.logo_url} alt={branding.title} sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
          ) : (
            <Store size={34} color="white" strokeWidth={1.75} />
          )}
        </Box>

        <Typography
          variant="h1"
          sx={{
            color: '#FFFFFF',
            fontSize: { xs: '1.5rem', md: '1.85rem' },
            fontWeight: 700,
            textAlign: 'center',
            mb: 1,
            lineHeight: 1.2,
          }}
        >
          {branding?.title || COMPANY.name}
        </Typography>

        <Typography
          sx={{
            color: '#CBD5E1',
            fontSize: '1.1rem',
            fontWeight: 600,
            textAlign: 'center',
            mb: 2.5,
            direction: 'rtl',
          }}
        >
          {branding?.title_urdu || COMPANY.nameUr}
        </Typography>

        <Box sx={{ width: 48, height: 2, bgcolor: '#1565C0', mb: 2.5 }} />

        {badge && (
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 0.75,
              bgcolor: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#FFFFFF',
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              mb: 2,
            }}
          >
            <Box component="span" sx={{ width: 8, height: 8, bgcolor: badgeColor }} />
            {badge}
          </Box>
        )}

        <Typography sx={{ color: '#CBD5E1', fontSize: '0.875rem', textAlign: 'center', lineHeight: 1.6, maxWidth: 360 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ color: '#94A3B8', fontSize: '0.8rem', textAlign: 'center', mt: 1, maxWidth: 360 }}>
            {subtitle}
          </Typography>
        )}

        <Box sx={{ mt: 3.5, display: 'flex', flexDirection: 'column', gap: 0.75, alignItems: 'center' }}>
          {(branding?.address || COMPANY.address) && (
            <Typography sx={{ color: '#94A3B8', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <MapPin size={14} /> {branding?.address || COMPANY.address}
            </Typography>
          )}
          {(branding?.phones?.length > 0 || COMPANY.phones.length > 0) && (
            <Typography sx={{ color: '#94A3B8', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Phone size={14} /> {(branding?.phones?.length > 0 ? branding.phones : COMPANY.phones).join(' · ')}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Right Form Panel */}
      <Box
        sx={{
          flex: { xs: 1, md: '1 1 52%' },
          bgcolor: '#F3F5F8',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 3, md: 5 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 420, bgcolor: '#FFFFFF', border: '1px solid #DCE2EA', p: { xs: 3, md: 4 } }}>
          <Link
            href={backHref}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: '#475569',
              fontSize: '0.8rem',
              fontWeight: 600,
              textDecoration: 'none',
              marginBottom: 20,
            }}
          >
            ← {backLabel}
          </Link>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

export function LoginFormFields({
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  branchCode,
  setBranchCode,
  showBranchCode = false,
  branchOptions = null,
  branchesLoading = false,
  error,
  loading,
  submitLabel = 'Sign In',
  accent = '#1565C0',
  accentDark = '#0D47A1',
  onSubmit,
}) {
  const selectedBranch = branchOptions?.find((b) => b.branch_code === branchCode);

  return (
    <Box component="form" onSubmit={onSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {showBranchCode && (
        <Box>
          {branchesLoading ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                px: 1.5,
                py: 1.25,
                border: '1px solid #CBD5E1',
                bgcolor: '#F8FAFC',
                color: '#64748B',
                fontSize: '0.8125rem',
              }}
            >
              <CircularProgress size={16} />
              <span>Loading branches…</span>
            </Box>
          ) : branchOptions && branchOptions.length > 0 ? (
            <>
              <TextField
                select
                fullWidth
                required
                label="Select Branch"
                value={branchCode}
                onChange={(e) => setBranchCode(e.target.value)}
                size="medium"
              >
                <MenuItem value="" disabled>
                  Choose your branch…
                </MenuItem>
                {branchOptions.map((b) => (
                  <MenuItem key={b.branch_id || b.branch_code} value={b.branch_code}>
                    {b.branch_code} — {b.branch_name}
                  </MenuItem>
                ))}
              </TextField>
              {selectedBranch && (
                <Typography sx={{ fontSize: '0.725rem', color: '#64748B', mt: 0.5 }}>
                  Signing in to <strong>{selectedBranch.branch_name}</strong> ({selectedBranch.branch_code})
                </Typography>
              )}
            </>
          ) : (
            <>
              <TextField
                fullWidth
                required
                label="Branch Code"
                value={branchCode}
                onChange={(e) => setBranchCode(e.target.value.toUpperCase())}
                placeholder="e.g. MAIN, LHR"
                autoComplete="off"
                size="medium"
              />
              <Typography sx={{ fontSize: '0.725rem', color: '#64748B', mt: 0.5 }}>
                No branches loaded — enter your branch code.
              </Typography>
            </>
          )}
        </Box>
      )}

      <TextField
        fullWidth
        type="email"
        label="Email Address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        autoComplete="email"
        autoFocus={!showBranchCode}
        size="medium"
      />

      <TextField
        fullWidth
        type={showPassword ? 'text' : 'password'}
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter your password"
        autoComplete="current-password"
        size="medium"
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                edge="end"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      {error && (
        <Alert severity="error" sx={{ py: 0.5 }}>
          {error}
        </Alert>
      )}

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        disabled={loading}
        sx={{
          bgcolor: accent,
          color: '#FFFFFF',
          py: 1.2,
          fontWeight: 700,
          '&:hover': { bgcolor: accentDark },
        }}
      >
        {loading ? 'Signing in…' : submitLabel}
      </Button>
    </Box>
  );
}

export { Building2, Store, ArrowRight, Shield };
