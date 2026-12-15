'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Alert,
  Snackbar,
  CircularProgress,
  Divider,
  Tabs,
  Tab,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import DashboardLayout from '../components/dashboard-layout';
import { useBranding } from '@/app/providers/branding-provider';
import { DEFAULT_BRANDING, normalizeBranding } from '@/lib/branding';
import { ReceiptBrandingHeader, ReceiptNotesFooter } from '@/components/shared';

const EMPTY_FORM = {
  title: DEFAULT_BRANDING.title,
  title_short: DEFAULT_BRANDING.title_short,
  subtitle: DEFAULT_BRANDING.subtitle,
  title_urdu: DEFAULT_BRANDING.title_urdu,
  address: DEFAULT_BRANDING.address,
  address_urdu: DEFAULT_BRANDING.address_urdu,
  phone_1: DEFAULT_BRANDING.phone_1,
  phone_2: DEFAULT_BRANDING.phone_2,
  email: '',
  website: '',
  ntn_no: '',
  strn_no: '',
  logo_url: '',
  receipt_notes: DEFAULT_BRANDING.receipt_notes,
  receipt_footer: DEFAULT_BRANDING.receipt_footer,
  other_info: '',
};

export default function BusinessBrandingPage() {
  const { branding, refreshBranding, updateBrandingState } = useBranding();
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [previewMode, setPreviewMode] = useState('a4'); // 'a4' | 'thermal'
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const fileInputRef = useRef(null);

  const hydrateForm = (src) => {
    const b = normalizeBranding(src);
    setFormData({
      title: b.title || '',
      title_short: b.title_short || '',
      subtitle: b.subtitle || '',
      title_urdu: b.title_urdu || '',
      address: b.address || '',
      address_urdu: b.address_urdu || '',
      phone_1: b.phone_1 || '',
      phone_2: b.phone_2 || '',
      email: b.email || '',
      website: b.website || '',
      ntn_no: b.ntn_no || '',
      strn_no: b.strn_no || '',
      logo_url: b.logo_url || '',
      receipt_notes: b.receipt_notes || '',
      receipt_footer: b.receipt_footer || '',
      other_info: b.other_info || '',
    });
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const latest = await refreshBranding();
        if (active) hydrateForm(latest || branding);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP, or SVG).');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setError('Logo image must be smaller than 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setField('logo_url', reader.result);
      }
    };
    reader.onerror = () => {
      setError('Failed to read selected logo file.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (!formData.title.trim()) {
      setError('Business title is required.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const res = await fetch('/api/branding', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save branding settings.');
      }
      const savedBranding = updateBrandingState(data.branding || formData);
      hydrateForm(savedBranding);
      setSnackbar({
        open: true,
        message: 'Business branding saved! Updated across all pages and receipts.',
        severity: 'success',
      });
    } catch (err) {
      const msg = err?.message || 'Failed to save branding settings.';
      setError(msg);
      setSnackbar({ open: true, message: msg, severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const previewBranding = normalizeBranding({ ...formData, id: 1 });

  return (
    <DashboardLayout>
      <Container maxWidth={false} sx={{ py: 3, px: { xs: 2, md: 3 } }}>
        {/* Header Bar */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, color: '#0F172A' }}>
              Business Branding &amp; Receipt Settings
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mt: 0.25 }}>
              Configure your store title, logo, contact numbers, address, and receipt notes — automatically populated across all pages and printed receipts.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Button
              type="button"
              variant="outlined"
              size="small"
              startIcon={<RefreshIcon sx={{ fontSize: 16 }} />}
              onClick={async () => {
                setLoading(true);
                const latest = await refreshBranding();
                hydrateForm(latest);
                setLoading(false);
              }}
              disabled={loading || saving}
              sx={{
                borderRadius: 0,
                minHeight: 38,
                borderColor: '#CBD5E1',
                color: '#334155',
                bgcolor: '#FFFFFF',
                '&:hover': { borderColor: '#1565C0', color: '#1565C0', bgcolor: '#F8FAFC' },
              }}
            >
              Reload
            </Button>
            <Button
              type="submit"
              form="business-branding-form"
              variant="contained"
              size="small"
              disabled={saving || loading}
              startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon sx={{ fontSize: 17 }} />}
              sx={{
                borderRadius: 0,
                minHeight: 38,
                px: 2.5,
                bgcolor: '#1565C0',
                color: '#FFFFFF',
                fontWeight: 600,
                boxShadow: 'none',
                '&:hover': { bgcolor: '#0D47A1', boxShadow: 'none' },
              }}
            >
              {saving ? 'Saving...' : 'Save Branding'}
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2.5, borderRadius: 0 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ py: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2 }}>
            <CircularProgress size={32} />
            <Typography sx={{ color: '#64748B' }}>Loading business branding...</Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', xl: 'minmax(0, 1.55fr) minmax(340px, 1fr)' },
              gap: 3,
              alignItems: 'start',
            }}
          >
            {/* Left Column: Branding Configuration Form */}
            <Box
              component="form"
              id="business-branding-form"
              onSubmit={handleSave}
              sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}
            >
              {/* Section 1: Business Identity */}
              <Card sx={{ borderRadius: 0, border: '1px solid #DCE2EA', borderTop: '3px solid #1565C0' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      color: '#1565C0',
                      mb: 2,
                    }}
                  >
                    1. Business Identity
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                      gap: 2,
                    }}
                  >
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Business Title"
                      value={formData.title}
                      onChange={(e) => setField('title', e.target.value)}
                      placeholder="e.g. Rauf Hardware Store"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Short Title (Sidebar / Header)"
                      value={formData.title_short}
                      onChange={(e) => setField('title_short', e.target.value)}
                      placeholder="e.g. Rauf Hardware Store"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Subtitle / Tagline"
                      value={formData.subtitle}
                      onChange={(e) => setField('subtitle', e.target.value)}
                      placeholder="e.g. Hardware, Tools & Building Supplies"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Business Title in Urdu (Optional)"
                      value={formData.title_urdu}
                      onChange={(e) => setField('title_urdu', e.target.value)}
                      placeholder="رؤف ہارڈویئر سٹور"
                      inputProps={{ dir: 'rtl' }}
                    />
                  </Box>
                </CardContent>
              </Card>

              {/* Section 2: Business Logo */}
              <Card sx={{ borderRadius: 0, border: '1px solid #DCE2EA', borderTop: '3px solid #0277BD' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      color: '#0277BD',
                      mb: 2,
                    }}
                  >
                    2. Business Logo
                  </Typography>

                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '120px minmax(0, 1fr)' },
                      gap: 2.25,
                      alignItems: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        width: 120,
                        height: 120,
                        border: '1px dashed #94A3B8',
                        bgcolor: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        p: 1,
                      }}
                    >
                      {formData.logo_url ? (
                        <Box
                          component="img"
                          src={formData.logo_url}
                          alt="Business logo preview"
                          sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        <Box sx={{ textAlign: 'center', color: '#94A3B8' }}>
                          <StorefrontIcon sx={{ fontSize: 32, mb: 0.5 }} />
                          <Typography sx={{ fontSize: '0.7rem', color: '#64748B' }}>No Logo</Typography>
                        </Box>
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          style={{ display: 'none' }}
                          onChange={handleLogoFileChange}
                        />
                        <Button
                          type="button"
                          variant="outlined"
                          size="small"
                          startIcon={<CloudUploadIcon sx={{ fontSize: 16 }} />}
                          onClick={() => fileInputRef.current?.click()}
                          sx={{
                            borderRadius: 0,
                            borderColor: '#1565C0',
                            color: '#1565C0',
                            minHeight: 36,
                            '&:hover': { bgcolor: '#EBF3FC', borderColor: '#0D47A1' },
                          }}
                        >
                          Upload Logo Image
                        </Button>
                        {formData.logo_url && (
                          <Button
                            type="button"
                            variant="outlined"
                            size="small"
                            color="error"
                            startIcon={<DeleteOutlineIcon sx={{ fontSize: 16 }} />}
                            onClick={() => setField('logo_url', '')}
                            sx={{ borderRadius: 0, minHeight: 36 }}
                          >
                            Remove Logo
                          </Button>
                        )}
                      </Box>

                      <TextField
                        fullWidth
                        size="small"
                        label="Or Paste Logo Image URL"
                        value={formData.logo_url.startsWith('data:') ? '' : formData.logo_url}
                        onChange={(e) => setField('logo_url', e.target.value)}
                        placeholder="https://example.com/logo.png (leave blank if uploaded)"
                        helperText={
                          formData.logo_url.startsWith('data:')
                            ? 'Uploaded logo image is loaded and ready to save (PNG/JPG/WEBP/SVG up to 1.5 MB).'
                            : 'Supports uploaded PNG/JPG/WEBP/SVG files (max 1.5 MB) or an external image URL.'
                        }
                      />
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              {/* Section 3: Contact Numbers & Address */}
              <Card sx={{ borderRadius: 0, border: '1px solid #DCE2EA', borderTop: '3px solid #1B7A43' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      color: '#1B7A43',
                      mb: 2,
                    }}
                  >
                    3. Contact Information &amp; Address
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                      gap: 2,
                    }}
                  >
                    <TextField
                      fullWidth
                      size="small"
                      label="Phone Number 1 (Primary)"
                      value={formData.phone_1}
                      onChange={(e) => setField('phone_1', e.target.value)}
                      placeholder="e.g. 0300-7560306"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Phone Number 2 (Secondary)"
                      value={formData.phone_2}
                      onChange={(e) => setField('phone_2', e.target.value)}
                      placeholder="e.g. 042-35761200"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Business Email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setField('email', e.target.value)}
                      placeholder="e.g. info@raufhardware.com"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Website (Optional)"
                      value={formData.website}
                      onChange={(e) => setField('website', e.target.value)}
                      placeholder="e.g. www.raufhardware.com"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Business Address"
                      value={formData.address}
                      onChange={(e) => setField('address', e.target.value)}
                      placeholder="Shop / Street / Market / City"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Business Address in Urdu (Optional)"
                      value={formData.address_urdu}
                      onChange={(e) => setField('address_urdu', e.target.value)}
                      placeholder="گجرات سرگودھا روڈ، پاہڑیانوالی"
                      inputProps={{ dir: 'rtl' }}
                    />
                  </Box>
                </CardContent>
              </Card>

              {/* Section 4: Receipt Notes, Tax & Other Information */}
              <Card sx={{ borderRadius: 0, border: '1px solid #DCE2EA', borderTop: '3px solid #B45309' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      color: '#B45309',
                      mb: 2,
                    }}
                  >
                    4. Receipt Notes, Tax &amp; Other Information
                  </Typography>

                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
                      gap: 2,
                      mb: 2,
                    }}
                  >
                    <TextField
                      fullWidth
                      size="small"
                      label="NTN Number"
                      value={formData.ntn_no}
                      onChange={(e) => setField('ntn_no', e.target.value)}
                      placeholder="e.g. 1234567-8"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="STRN / Tax Reg No."
                      value={formData.strn_no}
                      onChange={(e) => setField('strn_no', e.target.value)}
                      placeholder="Optional"
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Receipt Thank-You Footer"
                      value={formData.receipt_footer}
                      onChange={(e) => setField('receipt_footer', e.target.value)}
                      placeholder="Thank you for your business!"
                    />
                  </Box>

                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                      gap: 2,
                    }}
                  >
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      size="small"
                      label="Receipt Notes / Terms & Conditions"
                      value={formData.receipt_notes}
                      onChange={(e) => setField('receipt_notes', e.target.value)}
                      placeholder="Printed at the bottom of Sale, Quotation, Order, Purchase, Return, Debit & Credit receipts"
                    />
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      size="small"
                      label="Other Business Information"
                      value={formData.other_info}
                      onChange={(e) => setField('other_info', e.target.value)}
                      placeholder="e.g. Bank IBAN, Business Hours, Dealers Notice, License No."
                    />
                  </Box>
                </CardContent>
              </Card>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.25 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon sx={{ fontSize: 17 }} />}
                  sx={{
                    borderRadius: 0,
                    minHeight: 42,
                    px: 3.5,
                    bgcolor: '#1565C0',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    boxShadow: 'none',
                    '&:hover': { bgcolor: '#0D47A1', boxShadow: 'none' },
                  }}
                >
                  {saving ? 'Saving...' : 'Save All Branding Settings'}
                </Button>
              </Box>
            </Box>

            {/* Right Column: Live Interactive Preview */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, position: { xl: 'sticky' }, top: { xl: 16 } }}>
              {/* Live Sidebar Brand Preview */}
              <Card sx={{ borderRadius: 0, border: '1px solid #DCE2EA' }}>
                <Box sx={{ px: 2, py: 1.25, bgcolor: '#F8FAFC', borderBottom: '1px solid #DCE2EA' }}>
                  <Typography sx={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#475569' }}>
                    Live Sidebar Brand Preview
                  </Typography>
                </Box>
                <Box sx={{ p: 2, bgcolor: '#092431' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        bgcolor: '#0D3342',
                        border: '1px solid rgba(45, 212, 191, 0.38)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        flexShrink: 0,
                        p: previewBranding.logo_url ? 0.4 : 0,
                      }}
                    >
                      {previewBranding.logo_url ? (
                        <Box component="img" src={previewBranding.logo_url} alt="" sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                      ) : (
                        <StorefrontIcon sx={{ fontSize: 20, color: '#2DD4BF' }} />
                      )}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontSize: '0.95rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {previewBranding.title_short || previewBranding.title}
                      </Typography>
                      {previewBranding.subtitle && (
                        <Typography sx={{ fontSize: '0.73rem', fontWeight: 500, color: 'rgba(255,255,255,0.88)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {previewBranding.subtitle}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>
              </Card>

              {/* Live Receipt Preview */}
              <Card sx={{ borderRadius: 0, border: '1px solid #DCE2EA' }}>
                <Box
                  sx={{
                    px: 2,
                    py: 1,
                    bgcolor: '#F8FAFC',
                    borderBottom: '1px solid #DCE2EA',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <ReceiptLongIcon sx={{ fontSize: 16, color: '#1565C0' }} />
                    <Typography sx={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#475569' }}>
                      Live Receipt Preview
                    </Typography>
                  </Box>
                  <Tabs
                    value={previewMode}
                    onChange={(_, v) => setPreviewMode(v)}
                    sx={{
                      minHeight: 30,
                      borderBottom: 0,
                      '& .MuiTab-root': { minHeight: 30, py: 0.25, px: 1.25, fontSize: '0.72rem' },
                    }}
                  >
                    <Tab value="a4" label="A4 / A5" />
                    <Tab value="thermal" label="80mm Thermal" />
                  </Tabs>
                </Box>

                <Box sx={{ p: 2, bgcolor: '#F1F5F9', display: 'flex', justifyContent: 'center' }}>
                  <Box
                    sx={{
                      width: previewMode === 'thermal' ? 290 : '100%',
                      bgcolor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      p: previewMode === 'thermal' ? 1.5 : 2.5,
                    }}
                  >
                    <ReceiptBrandingHeader
                      branding={previewBranding}
                      variant={previewMode}
                      docTitle="SALE INVOICE"
                      sx={{ pb: 1.25, borderBottom: '1.5px solid #0F172A' }}
                    />

                    {/* Sample line items preview */}
                    <Box sx={{ py: 1.25, fontSize: previewMode === 'thermal' ? '11px' : '0.78rem', color: '#334155' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <span><strong>Invoice #:</strong> INV-1001</span>
                        <span><strong>Date:</strong> 15/12/2026</span>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <span><strong>Customer:</strong> Walk-in Customer</span>
                        <span><strong>Status:</strong> PAID</span>
                      </Box>
                      <Divider sx={{ my: 0.75 }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                        <span>Brass Cylindrical Door Lock × 2</span>
                        <span>Rs 4,300</span>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.75, pt: 0.75, borderTop: '1px solid #0F172A', fontWeight: 800, color: '#0F172A' }}>
                        <span>NET TOTAL</span>
                        <span>Rs 4,300.00</span>
                      </Box>
                    </Box>

                    <ReceiptNotesFooter branding={previewBranding} variant={previewMode} />
                  </Box>
                </Box>
              </Card>
            </Box>
          </Box>
        )}

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
            sx={{ borderRadius: 0 }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </DashboardLayout>
  );
}
