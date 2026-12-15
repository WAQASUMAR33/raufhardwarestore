'use client';

import { MapPin, Phone, Store } from 'lucide-react';
import { Box, Typography, Divider } from '@mui/material';
import { LoginFormFields } from './login-shell';
import { useAuthLogin, useSessionGuard } from './use-login';
import { COMPANY, POWERED_BY } from '@/lib/brand-theme';
import { useBranding } from '@/app/providers/branding-provider';

const PORTAL = {
  badge: 'ERP Portal',
  badgeColor: '#1565C0',
  title: 'Sign in to your store ERP — sales, inventory, accounts, and financial reporting.',
  subtitle: 'Enter your email address and password to continue.',
  accent: '#1565C0',
  accentDark: '#0D47A1',
  submitLabel: 'Sign In',
};

export default function LandingLogin() {
  useSessionGuard();
  const auth = useAuthLogin();
  const { branding } = useBranding();

  return (
    <Box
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
        sx={{
          flex: { xs: 'none', md: '1 1 50%' },
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 4, md: 6 },
          bgcolor: '#0F172A',
          borderRight: { md: `4px solid ${PORTAL.accent}` },
          borderBottom: { xs: `4px solid ${PORTAL.accent}`, md: 'none' },
        }}
      >
        {/* Subtle dark photo backdrop */}
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundImage: "url('/landing-brand-bg.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.16,
          }}
        />

        <Box sx={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 420 }}>
            <Box
              sx={{
                width: 68,
                height: 68,
                mx: 'auto',
                mb: 2.5,
                bgcolor: branding?.logo_url ? '#FFFFFF' : PORTAL.accent,
                border: '1px solid rgba(255,255,255,0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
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
                fontSize: { xs: '1.55rem', md: '1.9rem' },
                fontWeight: 700,
                lineHeight: 1.2,
                mb: 0.75,
              }}
            >
              {branding?.title || COMPANY.name}
            </Typography>

            {(branding?.title_urdu || COMPANY.nameUr) && (
              <Typography
                sx={{
                  color: '#E2E8F0',
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  mb: 1,
                  direction: 'rtl',
                }}
              >
                {branding?.title_urdu || COMPANY.nameUr}
              </Typography>
            )}

            <Typography
              sx={{
                color: '#94A3B8',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                mb: 2.5,
              }}
            >
              {branding?.subtitle || COMPANY.tagline}
            </Typography>

          <Box sx={{ width: 48, height: 2, bgcolor: PORTAL.accent, mx: 'auto', mb: 2.5 }} />

          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 0.75,
              bgcolor: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.22)',
              color: '#FFFFFF',
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              mb: 2,
            }}
          >
            <Box component="span" sx={{ width: 8, height: 8, bgcolor: PORTAL.badgeColor }} />
            {PORTAL.badge}
          </Box>

          <Typography sx={{ color: '#CBD5E1', fontSize: '0.875rem', lineHeight: 1.6, mb: 0.75 }}>
            {PORTAL.title}
          </Typography>
          <Typography sx={{ color: '#94A3B8', fontSize: '0.78rem', mb: 3 }}>
            {PORTAL.subtitle}
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, alignItems: 'center' }}>
            {(branding?.address || COMPANY.address) && (
              <Typography sx={{ color: '#CBD5E1', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                <MapPin size={14} /> {branding?.address || COMPANY.address}
              </Typography>
            )}
            {(branding?.phones?.length > 0 || COMPANY.phones.length > 0) && (
              <Typography sx={{ color: '#CBD5E1', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                <Phone size={14} /> {(branding?.phones?.length > 0 ? branding.phones : COMPANY.phones).join(' · ')}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>

      {/* Right Enterprise Sign-In Panel */}
      <Box
        sx={{
          flex: { xs: 1, md: '1 1 50%' },
          bgcolor: '#F3F5F8',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 2.5, md: 5 },
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 420,
            bgcolor: '#FFFFFF',
            border: '1px solid #DCE2EA',
            borderTop: `3px solid ${PORTAL.accent}`,
          }}
        >
          <Box sx={{ p: { xs: 2.5, md: 3.5 } }}>
            <Box sx={{ mb: 2.5 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#0F172A', fontSize: '1.25rem', mb: 0.25 }}>
                Sign In
              </Typography>
              <Typography sx={{ color: '#64748B', fontSize: '0.8rem' }}>
                Enter your credentials to access ERP operations
              </Typography>
            </Box>

            <LoginFormFields
              email={auth.email}
              setEmail={auth.setEmail}
              password={auth.password}
              setPassword={auth.setPassword}
              showPassword={auth.showPassword}
              setShowPassword={auth.setShowPassword}
              error={auth.error}
              loading={auth.loading}
              submitLabel={PORTAL.submitLabel}
              accent={PORTAL.accent}
              accentDark={PORTAL.accentDark}
              onSubmit={auth.handleSubmit}
            />
          </Box>

          <Divider />
          <Box
            component="footer"
            sx={{
              px: 3,
              py: 1.5,
              bgcolor: '#F8FAFC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Typography sx={{ fontSize: '0.7rem', color: '#64748B' }}>
              © {new Date().getFullYear()} {branding?.title || COMPANY.name}
            </Typography>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#1565C0', letterSpacing: '0.04em' }}>
              {POWERED_BY.label} {POWERED_BY.name}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
