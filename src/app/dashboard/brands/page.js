'use client';

import { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '../components/dashboard-layout';
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Card,
  CardContent,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Tooltip,
  InputAdornment,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Save as SaveIcon,
  LocalOffer as BrandIcon,
  Search as SearchIcon,
  Inventory2 as InventoryIcon,
  CheckCircle as ActiveIcon,
} from '@mui/icons-material';

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('brand_name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({
    brand_name: '',
  });
  const [formError, setFormError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/brands');
      if (res.ok) {
        const data = await res.json();
        setBrands(Array.isArray(data) ? data : []);
      } else {
        throw new Error('Failed to load brands');
      }
    } catch (err) {
      setSnackbar({ open: true, message: err?.message || 'Error fetching brands', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const openAddDialog = () => {
    setEditingBrand(null);
    setFormData({ brand_name: '' });
    setFormError('');
    setDialogOpen(true);
  };

  const openEditDialog = (brand) => {
    setEditingBrand(brand);
    setFormData({
      brand_name: brand.brand_name || '',
    });
    setFormError('');
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (isSubmitting) return;
    setDialogOpen(false);
    setEditingBrand(null);
    setFormError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmedName = formData.brand_name.trim();
    if (!trimmedName) {
      setFormError('Brand name is required');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    try {
      const isEdit = Boolean(editingBrand);
      const res = await fetch('/api/brands', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEdit
            ? {
                id: editingBrand.brand_id,
                brand_name: trimmedName,
              }
            : {
                brand_name: trimmedName,
              }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save brand');
      }

      if (isEdit) {
        setBrands((prev) => prev.map((b) => (b.brand_id === data.brand_id ? data : b)));
        setSnackbar({ open: true, message: 'Brand updated successfully', severity: 'success' });
      } else {
        setBrands((prev) => [data, ...prev]);
        setSnackbar({ open: true, message: 'Brand created successfully', severity: 'success' });
      }
      setDialogOpen(false);
      setEditingBrand(null);
    } catch (err) {
      setFormError(err?.message || 'Failed to save brand');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (brand) => {
    const prodCount = brand?._count?.products || 0;
    const msg =
      prodCount > 0
        ? `Brand "${brand.brand_name}" is linked to ${prodCount} product(s). Delete this brand record?`
        : `Delete brand "${brand.brand_name}"?`;
    if (!window.confirm(msg)) return;

    try {
      const res = await fetch(`/api/brands?id=${brand.brand_id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to delete brand');
      setBrands((prev) => prev.filter((b) => b.brand_id !== brand.brand_id));
      setSnackbar({ open: true, message: 'Brand deleted successfully', severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: err?.message || 'Failed to delete brand', severity: 'error' });
    }
  };

  const filteredBrands = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...brands]
      .filter((b) => {
        if (!q) return true;
        return (b.brand_name || '').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        let av = a[sortBy];
        let bv = b[sortBy];
        if (sortBy === 'products') {
          av = a._count?.products || 0;
          bv = b._count?.products || 0;
        } else if (sortBy === 'created_at') {
          av = new Date(av || 0).getTime();
          bv = new Date(bv || 0).getTime();
        } else {
          av = String(av || '').toLowerCase();
          bv = String(bv || '').toLowerCase();
        }
        if (av === bv) return 0;
        return sortOrder === 'asc' ? (av > bv ? 1 : -1) : av < bv ? 1 : -1;
      });
  }, [brands, searchTerm, sortBy, sortOrder]);

  const totalBrands = brands.length;
  const linkedProducts = brands.reduce((sum, b) => sum + (b._count?.products || 0), 0);
  const activeBrands = brands.filter((b) => (b._count?.products || 0) > 0).length;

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
            mb: 2.5,
          }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
              Brand Management
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mt: 0.25 }}>
              Create and manage product brands used across inventory, sales, and purchases
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon sx={{ fontSize: 18 }} />}
            onClick={openAddDialog}
            sx={{
              borderRadius: 0,
              bgcolor: '#1565C0',
              color: '#FFFFFF',
              fontWeight: 700,
              px: 2,
              minHeight: 38,
              textTransform: 'none',
              '&:hover': { bgcolor: '#0D47A1' },
            }}
          >
            Add New Brand
          </Button>
        </Box>

        {/* KPI Summary Strip */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
            gap: 2,
            mb: 2.5,
          }}
        >
          {[
            { label: 'Total Brands', value: totalBrands, color: '#1565C0', bg: '#EFF6FF', icon: <BrandIcon sx={{ color: '#1565C0' }} /> },
            { label: 'Linked Products', value: linkedProducts, color: '#15803D', bg: '#F0FDF4', icon: <InventoryIcon sx={{ color: '#15803D' }} /> },
            { label: 'Active Brands (With Products)', value: activeBrands, color: '#B45309', bg: '#FFFBEB', icon: <ActiveIcon sx={{ color: '#B45309' }} /> },
          ].map((kpi) => (
            <Card key={kpi.label} sx={{ borderRadius: 0, border: '1px solid #E2E8F0', boxShadow: 'none' }}>
              <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 }, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    bgcolor: kpi.bg,
                    border: `1px solid ${kpi.color}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {kpi.icon}
                </Box>
                <Box>
                  <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748B' }}>
                    {kpi.label}
                  </Typography>
                  <Typography sx={{ fontSize: '1.35rem', fontWeight: 800, color: kpi.color, lineHeight: 1.2 }}>
                    {kpi.value}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Filters */}
        <Card sx={{ borderRadius: 0, border: '1px solid #E2E8F0', boxShadow: 'none', mb: 2.5 }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' },
                gap: 2,
                alignItems: 'center',
              }}
            >
              <TextField
                fullWidth
                size="small"
                label="Search Brands"
                placeholder="Search by brand name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 18, color: '#94A3B8' }} />
                    </InputAdornment>
                  ),
                }}
              />
              <FormControl fullWidth size="small">
                <InputLabel>Sort By</InputLabel>
                <Select value={sortBy} label="Sort By" onChange={(e) => setSortBy(e.target.value)}>
                  <MenuItem value="brand_name">Brand Name</MenuItem>
                  <MenuItem value="products">Linked Products</MenuItem>
                  <MenuItem value="created_at">Created Date</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth size="small">
                <InputLabel>Order</InputLabel>
                <Select value={sortOrder} label="Order" onChange={(e) => setSortOrder(e.target.value)}>
                  <MenuItem value="asc">Ascending</MenuItem>
                  <MenuItem value="desc">Descending</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </CardContent>
        </Card>

        {/* Table */}
        <Card sx={{ borderRadius: 0, border: '1px solid #E2E8F0', boxShadow: 'none' }}>
          <Box
            sx={{
              px: 2.25,
              py: 1.5,
              borderBottom: '1px solid #E2E8F0',
              bgcolor: '#F8FAFC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: '#1E293B' }}>
              Brands List
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', fontWeight: 500 }}>
              Showing {filteredBrands.length} of {brands.length} brands
            </Typography>
          </Box>

          <TableContainer component={Paper} sx={{ boxShadow: 'none', borderRadius: 0 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, width: 64 }}>No</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Brand Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Products</TableCell>
                  <TableCell sx={{ fontWeight: 700, width: 140 }}>Created</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, width: 120 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                      <CircularProgress size={28} />
                    </TableCell>
                  </TableRow>
                ) : filteredBrands.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 6, color: '#64748B' }}>
                      No brands found. Click <strong>Add New Brand</strong> to create one.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBrands.map((brand, idx) => (
                    <TableRow key={brand.brand_id} hover>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A' }}>
                          {brand.brand_name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={`${brand._count?.products || 0} products`}
                          size="small"
                          sx={{
                            borderRadius: 0,
                            fontSize: '0.72rem',
                            height: 22,
                            bgcolor: (brand._count?.products || 0) > 0 ? '#F0FDF4' : '#F8FAFC',
                            color: (brand._count?.products || 0) > 0 ? '#15803D' : '#64748B',
                            border: '1px solid',
                            borderColor: (brand._count?.products || 0) > 0 ? '#BBF7D0' : '#E2E8F0',
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" sx={{ color: '#64748B' }}>
                          {brand.created_at ? new Date(brand.created_at).toLocaleDateString('en-GB') : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Edit Brand">
                          <IconButton size="small" color="primary" onClick={() => openEditDialog(brand)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Brand">
                          <IconButton size="small" color="error" onClick={() => handleDelete(brand)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>

        {/* Add / Edit Brand Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={closeDialog}
          maxWidth="xs"
          fullWidth
          PaperProps={{ sx: { borderRadius: 0, border: '1px solid #CBD5E1' } }}
        >
          <DialogTitle
            component="div"
            sx={{
              bgcolor: '#1565C0',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2.5,
              py: 1.75,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <BrandIcon sx={{ color: '#FFFFFF', fontSize: 20 }} />
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#FFFFFF', lineHeight: 1.2 }}>
                  {editingBrand ? 'Edit Brand' : 'Add New Brand'}
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.85)' }}>
                  {editingBrand ? 'Update brand information' : 'Create a new product brand'}
                </Typography>
              </Box>
            </Box>
            <IconButton
              size="small"
              onClick={closeDialog}
              sx={{ color: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.14)', borderRadius: 0 }}
            >
              <CloseIcon sx={{ fontSize: 18, color: '#FFFFFF' }} />
            </IconButton>
          </DialogTitle>

          <Box component="form" onSubmit={handleSave} noValidate>
            <DialogContent sx={{ p: 2.5 }}>
              {formError && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: 0 }} onClose={() => setFormError('')}>
                  {formError}
                </Alert>
              )}
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 2 }}>
                <TextField
                  fullWidth
                  required
                  autoFocus
                  size="small"
                  label="Brand Name"
                  placeholder="e.g. S.A, NC, Royal, Haris, LG"
                  value={formData.brand_name}
                  onChange={(e) => setFormData((p) => ({ ...p, brand_name: e.target.value }))}
                  disabled={isSubmitting}
                />
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 2.5, py: 1.75, borderTop: '1px solid #E2E8F0', bgcolor: '#F8FAFC' }}>
              <Button onClick={closeDialog} variant="outlined" size="small" disabled={isSubmitting} sx={{ borderRadius: 0 }}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                size="small"
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                sx={{ borderRadius: 0, bgcolor: '#1565C0', '&:hover': { bgcolor: '#0D47A1' } }}
              >
                {editingBrand ? 'Update Brand' : 'Create Brand'}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3500}
          onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
            sx={{ borderRadius: 0 }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </DashboardLayout>
  );
}
