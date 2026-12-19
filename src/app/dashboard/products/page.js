'use client';

import { useState, useEffect, useCallback, useMemo, Fragment } from 'react';
import { Package, Search, Filter, ArrowUp, LayoutGrid, Clock, ListChecks, DollarSign, AlertTriangle, TrendingUp, Plus, Edit, Trash2, X, ChevronDown, Tag, Folder, Boxes } from 'lucide-react';
import DashboardLayout from '../components/dashboard-layout';
import { BrandFormDialog } from '@/components/shared';
import EditableProductRow from './components/EditableProductRow';

// Material-UI imports
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Card,
  CardContent,
  Grid,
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
  Avatar,
  CircularProgress,
  Tooltip,
  InputAdornment,
  Stack,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  Divider
} from '@mui/material';

// Material Icons
import {

  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Inventory as PackageIcon,
  Close as CloseIcon,
  Save as SaveIcon,
  CheckCircle as CheckIcon,
  FilterList as FilterIcon,
  AttachMoney as DollarIcon,
  Numbers as HashIcon,
  CalendarToday as CalendarIcon,
  LocalOffer as TagIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  TrendingUp as TrendingUpIcon,
  Warning as AlertIcon,
  Star as StarIcon,
  Visibility as EyeIcon,
  BarChart as BarChartIcon
} from '@mui/icons-material';

const fmtAmt = (val) => {
  const n = parseFloat(val || 0);
  if (n % 1 === 0) return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export default function ProductsPage() {
  // State management
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isInlineEditMode, setIsInlineEditMode] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [stockFilter, setStockFilter] = useState('all');

  // Keyboard navigation states for Category/Subcategory Autocomplete
  const [categoryInput, setCategoryInput] = useState('');
  const [subcategoryInput, setSubcategoryInput] = useState('');
  const [categoryHighlighted, setCategoryHighlighted] = useState(null);
  const [subcategoryHighlighted, setSubcategoryHighlighted] = useState(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [subcategoryOpen, setSubcategoryOpen] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    pro_title: '',
    pro_brand: '',
    pro_description: '',
    pro_cost_price: '',
    pro_sale_price: '',
    pro_baser_price: '',
    pro_crate: '',
    pro_stock_qnty: '',
    low_stock_quantity: '',
    pro_unit: '',
    pro_packing: '',
    cat_id: '',
    sub_cat_id: '',
    store_id: ''
  });

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // Quick action states
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showSubcategoryForm, setShowSubcategoryForm] = useState(false);
  const [showBrandForm, setShowBrandForm] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState({ cat_name: '' });
  const [subcategoryFormData, setSubcategoryFormData] = useState({ sub_cat_name: '', cat_id: '' });

  // Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes, subcategoriesRes, brandsRes, storesRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
        fetch('/api/subcategories'),
        fetch('/api/brands'),
        fetch('/api/stores')
      ]);

      if (productsRes.ok) {
        const productsData = await productsRes.json();
        setProducts(productsData);
      }
      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json();
        setCategories(categoriesData);
      }
      if (subcategoriesRes.ok) {
        const subcategoriesData = await subcategoriesRes.json();
        setSubcategories(subcategoriesData);
      }
      if (brandsRes.ok) {
        const brandsData = await brandsRes.json();
        if (Array.isArray(brandsData)) setBrands(brandsData);
      }
      if (storesRes.ok) {
        const storesData = await storesRes.json();
        if (storesData.success && Array.isArray(storesData.data)) {
          setStores(storesData.data);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching data',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort logic
  const getFilteredSubcategories = () => {
    if (!selectedCategory) return subcategories;
    return subcategories.filter(sub => sub.cat_id === selectedCategory);
  };

  // Get subcategories for the form based on selected category in form
  const getFormSubcategories = () => {
    if (!formData.cat_id) return subcategories;
    return subcategories.filter(sub => sub.cat_id === formData.cat_id);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newProduct = await response.json();
        setProducts(prev => [...prev, newProduct]);
        setShowProductForm(false);
        setFormData({
          pro_title: '',
          pro_brand: '',
          pro_description: '',
          pro_cost_price: '',
          pro_sale_price: '',
          pro_baser_price: '',
          pro_crate: '',
          pro_stock_qnty: '',
          low_stock_quantity: '',
          pro_unit: '',
          pro_packing: '',
          cat_id: '',
          sub_cat_id: '',
          store_id: ''
        });
        setSnackbar({
          open: true,
          message: 'Product added successfully!',
          severity: 'success'
        });
      } else {
        const error = await response.json();
        setSnackbar({
          open: true,
          message: error.error || 'Failed to create product',
          severity: 'error'
        });
      }
    } catch (error) {
      console.error('Error creating product:', error);
      setSnackbar({
        open: true,
        message: 'Failed to create product',
        severity: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditProduct = useCallback((product) => {
    setEditingProduct(product);
    setFormData({
      pro_title: product.pro_title || '',
      pro_brand: product.pro_brand || '',
      pro_description: product.pro_description || '',
      pro_cost_price: product.pro_cost_price || '',
      pro_sale_price: product.pro_sale_price || '',
      pro_baser_price: product.pro_baser_price || '',
      pro_crate: product.pro_crate || '',
      pro_stock_qnty: product.pro_stock_qnty || '',
      low_stock_quantity: product.low_stock_quantity || '',
      pro_unit: product.pro_unit || '',
      pro_packing: product.pro_packing || '',
      cat_id: product.cat_id || '',
      sub_cat_id: product.sub_cat_id || '',
      store_id: product.store_stocks?.[0]?.store_id || ''
    });
    // Populate Category and Subcategory input states
    const category = categories.find(c => c.cat_id === product.cat_id);
    const subcategory = subcategories.find(s => s.sub_cat_id === product.sub_cat_id);
    if (category) setCategoryInput(category.cat_name);
    if (subcategory) setSubcategoryInput(subcategory.sub_cat_name);
    setShowProductForm(true);
  }, [categories, subcategories]);

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/products', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: editingProduct.pro_id,
          ...formData
        }),
      });

      if (response.ok) {
        const updatedProduct = await response.json();
        setProducts(prev => prev.map(product =>
          product.pro_id === editingProduct.pro_id ? updatedProduct : product
        ));
        setShowProductForm(false);
        setEditingProduct(null);
        setFormData({
          pro_title: '',
          pro_brand: '',
          pro_description: '',
          pro_cost_price: '',
          pro_sale_price: '',
          pro_baser_price: '',
          pro_crate: '',
          pro_stock_qnty: '',
          low_stock_quantity: '',
          pro_unit: '',
          pro_packing: '',
          cat_id: '',
          sub_cat_id: '',
          store_id: ''
        });
        setSnackbar({
          open: true,
          message: 'Product updated successfully!',
          severity: 'success'
        });
      } else {
        const error = await response.json();
        setSnackbar({
          open: true,
          message: error.error || 'Failed to update product',
          severity: 'error'
        });
      }
    } catch (error) {
      console.error('Error updating product:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update product',
        severity: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = useCallback(async (productId) => {
    if (window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      try {
        const response = await fetch(`/api/products?id=${productId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setProducts(prev => prev.filter(product => product.pro_id !== productId));
          setSnackbar({
            open: true,
            message: 'Product deleted successfully!',
            severity: 'success'
          });
        } else {
          const error = await response.json();
          setSnackbar({
            open: true,
            message: error.error || 'Failed to delete product',
            severity: 'error'
          });
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        setSnackbar({
          open: true,
          message: 'Failed to delete product',
          severity: 'error'
        });
      }
    }
  }, []);

  // Inline spreadsheet row auto-save handler
  const handleInlineSaveProduct = useCallback(async (productId, payload) => {
    try {
      const response = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: productId, ...payload }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSnackbar({
          open: true,
          message: data?.error || 'Failed to save product changes',
          severity: 'error',
        });
        return false;
      }
      setProducts((prev) =>
        prev.map((p) => (Number(p.pro_id) === Number(productId) ? data : p))
      );
      return true;
    } catch (error) {
      console.error('Inline save error:', error);
      setSnackbar({
        open: true,
        message: 'Network error while saving product',
        severity: 'error',
      });
      return false;
    }
  }, []);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // When purchase cost changes, auto-sync cost price
      ...(name === 'pro_crate' ? { pro_cost_price: value } : {})
    }));
  };

  const handleInputChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle Tab key on Category field (select highlighted option and move to Subcategory)
  const handleCategoryKeyDown = (e) => {
    if (e.key === 'Tab' && categoryOpen) {
      e.preventDefault();
      
      // Select the highlighted option
      if (categoryHighlighted) {
        setFormData(prev => ({
          ...prev,
          cat_id: categoryHighlighted.cat_id,
          sub_cat_id: '' // Reset subcategory when category changes
        }));
        setCategoryInput(categoryHighlighted.cat_name);
      } else if (categories.length > 0) {
        // If no highlighted, select first match
        const firstMatch = categories.find(c => c.cat_name.toLowerCase().includes(categoryInput.toLowerCase())) || categories[0];
        setFormData(prev => ({
          ...prev,
          cat_id: firstMatch.cat_id,
          sub_cat_id: ''
        }));
        setCategoryInput(firstMatch.cat_name);
      }
      
      setCategoryOpen(false);
      
      // Auto-focus and auto-open Subcategory after a brief delay
      setTimeout(() => {
        const subcategoryInput = document.querySelector('[data-field="subcategoryAutocomplete"] input');
        if (subcategoryInput) {
          subcategoryInput.focus();
          setSubcategoryOpen(true);
        }
      }, 50);
    }
  };

  // Handle Tab key on Subcategory field (select highlighted option and close)
  const handleSubcategoryKeyDown = (e) => {
    if (e.key === 'Tab' && subcategoryOpen) {
      e.preventDefault();
      
      // Select the highlighted option
      if (subcategoryHighlighted) {
        setFormData(prev => ({
          ...prev,
          sub_cat_id: subcategoryHighlighted.sub_cat_id
        }));
        setSubcategoryInput(subcategoryHighlighted.sub_cat_name);
      } else {
        const formSubcats = getFormSubcategories();
        if (formSubcats.length > 0) {
          const firstMatch = formSubcats.find(s => s.sub_cat_name.toLowerCase().includes(subcategoryInput.toLowerCase())) || formSubcats[0];
          setFormData(prev => ({
            ...prev,
            sub_cat_id: firstMatch.sub_cat_id
          }));
          setSubcategoryInput(firstMatch.sub_cat_name);
        }
      }
      
      setSubcategoryOpen(false);
      
      // Move focus to next field (Purchase Cost - first pricing field)
      setTimeout(() => {
        const purchaseCostInput = document.querySelector('input[name="pro_crate"]');
        if (purchaseCostInput) {
          purchaseCostInput.focus();
        }
      }, 50);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!formData.pro_title.trim()) {
      setSnackbar({
        open: true,
        message: 'Product title is required',
        severity: 'error'
      });
      return;
    }

    if (!formData.cat_id) {
      setSnackbar({
        open: true,
        message: 'Please select a category',
        severity: 'error'
      });
      return;
    }

    if (parseFloat(formData.pro_stock_qnty) > 0 && !formData.store_id) {
      setSnackbar({
        open: true,
        message: 'Please select a store for the initial stock quantity',
        severity: 'error'
      });
      return;
    }

    if (editingProduct) {
      await handleUpdateProduct(e);
    } else {
      await handleAddProduct(e);
    }
  };

  const handleCloseDialog = () => {
    setShowProductForm(false);
    setEditingProduct(null);
    setFormData({
      pro_title: '',
      pro_brand: '',
      pro_description: '',
      pro_cost_price: '',
      pro_sale_price: '',
      pro_baser_price: '',
      pro_crate: '',
      pro_stock_qnty: '',
      low_stock_quantity: '',
      pro_unit: '',
      pro_packing: '',
      cat_id: '',
      sub_cat_id: '',
      store_id: ''
    });
    // Clear Category and Subcategory input states
    setCategoryInput('');
    setSubcategoryInput('');
    setCategoryHighlighted(null);
    setSubcategoryHighlighted(null);
    setCategoryOpen(false);
    setSubcategoryOpen(false);
  };

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Quick action handlers
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!categoryFormData.cat_name.trim()) {
      setSnackbar({
        open: true,
        message: 'Category name is required',
        severity: 'error'
      });
      return;
    }

    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryFormData)
      });

      if (response.ok) {
        const newCategory = await response.json();
        setSnackbar({
          open: true,
          message: 'Category added successfully',
          severity: 'success'
        });
        setCategoryFormData({ cat_name: '' });
        setShowCategoryForm(false);
        // Update categories dropdown locally
        setCategories(prev => [...prev, newCategory]);
      } else {
        throw new Error('Failed to add category');
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Error adding category',
        severity: 'error'
      });
    }
  };

  const handleAddSubcategory = async (e) => {
    e.preventDefault();
    if (!subcategoryFormData.sub_cat_name.trim() || !subcategoryFormData.cat_id) {
      setSnackbar({
        open: true,
        message: 'Subcategory name and category are required',
        severity: 'error'
      });
      return;
    }

    try {
      const response = await fetch('/api/subcategories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subcategoryFormData)
      });

      if (response.ok) {
        const newSubcategory = await response.json();
        setSnackbar({
          open: true,
          message: 'Subcategory added successfully',
          severity: 'success'
        });
        setSubcategoryFormData({ sub_cat_name: '', cat_id: '' });
        setShowSubcategoryForm(false);
        // Update subcategories dropdown locally
        setSubcategories(prev => [...prev, newSubcategory]);
      } else {
        throw new Error('Failed to add subcategory');
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Error adding subcategory',
        severity: 'error'
      });
    }
  };

  // Distinct brands from Brands table + loaded products (for Brand filter & inline dropdown)
  const availableBrands = useMemo(
    () =>
      Array.from(
        new Set(
          [
            ...brands.map((b) => (b.brand_name || '').trim()),
            ...products.map((p) => (p.pro_brand || '').trim()),
          ].filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b)),
    [brands, products]
  );

  const defaultStoreId = stores?.[0]?.storeid || null;

  // Filter and sort products
  const filteredAndSortedProducts = products
    .filter(product => {
      const q = searchTerm.toLowerCase();
      const matchesSearch = !q ||
        product.pro_title.toLowerCase().includes(q) ||
        product.pro_description?.toLowerCase().includes(q) ||
        product.pro_brand?.toLowerCase().includes(q) ||
        product.category?.cat_name?.toLowerCase().includes(q) ||
        product.sub_category?.sub_cat_name?.toLowerCase().includes(q);
      const matchesCategory = !selectedCategory || product.cat_id === selectedCategory;
      const matchesSubcategory = !selectedSubcategory || product.sub_cat_id === selectedSubcategory;
      const matchesBrand = !selectedBrand || (product.pro_brand || '').trim().toLowerCase() === selectedBrand.toLowerCase();

      let matchesStock = true;
      if (stockFilter === 'low') {
        matchesStock = product.pro_stock_qnty < 10;
      } else if (stockFilter === 'out') {
        matchesStock = product.pro_stock_qnty <= 0;
      }

      return matchesSearch && matchesCategory && matchesSubcategory && matchesBrand && matchesStock;
    })
    .sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Handle date sorting
      if (sortBy === 'created_at' || sortBy === 'updated_at') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      // Handle numeric sorting
      if (sortBy === 'pro_cost_price' || sortBy === 'pro_sale_price' || sortBy === 'pro_stock_qnty') {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    })
    .map((product, index) => ({
      ...product,
      sequentialId: index + 1
    }));

  // Calculate stats
  const totalProducts = products.length;
  const totalValue = products.reduce((sum, product) => sum + (parseFloat(product.pro_cost_price) * parseFloat(product.pro_stock_qnty) || 0), 0);
  const lowStockProducts = products.filter(product => parseFloat(product.pro_stock_qnty) < (product.low_stock_quantity ?? 10)).length;
  const outOfStockProducts = products.filter(product => product.pro_stock_qnty <= 0).length;

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedSubcategory('');
    setSelectedBrand('');
    setSortBy('created_at');
    setSortOrder('desc');
    setStockFilter('all');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'background.default'
          }}
        >
          <CircularProgress size={80} />
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Container maxWidth={false} sx={{ py: 4 }}>
        <Stack spacing={4}>
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                Products Management
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="small"
              startIcon={<Plus size={16} />}
              onClick={() => setShowProductForm(true)}
              sx={{
                bgcolor: '#1565C0',
                color: '#FFFFFF',
                borderRadius: 0,
                px: 2,
                py: 0.75,
                minHeight: 36,
                fontSize: '0.8125rem',
                fontWeight: 600,
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  bgcolor: '#0D47A1',
                  boxShadow: 'none',
                },
              }}
            >
              Add New Product
            </Button>
          </Box>

          {/* Premium Filters Section */}
          <Box sx={{ flexShrink: 0, width: '100%' }}>
            <Card sx={{
              borderRadius: 0,
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
              border: '1px solid #e2e8f0',
              bgcolor: '#f8fafc'
            }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#334155' }}>
                    Filters & Sorting
                  </Typography>
                  <Button
                    onClick={clearFilters}
                    size="small"
                    sx={{
                      color: '#64748b',
                      textTransform: 'none',
                      fontWeight: 600,
                      '&:hover': { color: '#ef4444' }
                    }}
                  >
                    Clear All Filters
                  </Button>
                </Box>

                <Box sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: '1fr 1fr',
                    md: 'repeat(4, 1fr)'
                  },
                  gap: 3,
                  width: '100%'
                }}>
                  {/* Search */}
                  <Box>
                    <TextField
                      fullWidth
                      label="Search"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start" sx={{ mr: 1 }}>
                            <Search size={18} color="#94a3b8" />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 0,
                          bgcolor: 'white',
                        }
                      }}
                    />
                  </Box>

                  {/* Category Filter */}
                  <Box>
                    <FormControl fullWidth>
                      <InputLabel>Category</InputLabel>
                      <Select
                        value={selectedCategory}
                        label="Category"
                        onChange={(e) => {
                          setSelectedCategory(e.target.value);
                          setSelectedSubcategory('');
                        }}
                        startAdornment={
                          <InputAdornment position="start" sx={{ mr: 1, ml: -0.5 }}>
                            <Folder size={18} color="#94a3b8" />
                          </InputAdornment>
                        }
                        sx={{
                          borderRadius: 0,
                          bgcolor: 'white',
                        }}
                      >
                        <MenuItem value="">All Categories</MenuItem>
                        {categories.map(category => (
                          <MenuItem key={category.cat_id} value={category.cat_id}>
                            {category.cat_name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Subcategory Filter */}
                  <Box>
                    <FormControl fullWidth disabled={!selectedCategory}>
                      <InputLabel>Subcategory</InputLabel>
                      <Select
                        value={selectedSubcategory}
                        label="Subcategory"
                        onChange={(e) => setSelectedSubcategory(e.target.value)}
                        startAdornment={
                          <InputAdornment position="start" sx={{ mr: 1, ml: -0.5 }}>
                            <Boxes size={18} color="#94a3b8" />
                          </InputAdornment>
                        }
                        sx={{
                          borderRadius: 0,
                          bgcolor: 'white',
                        }}
                      >
                        <MenuItem value="">All Subcategories</MenuItem>
                        {getFilteredSubcategories().map(subcategory => (
                          <MenuItem key={subcategory.sub_cat_id} value={subcategory.sub_cat_id}>
                            {subcategory.sub_cat_name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Stock Filter */}
                  <Box>
                    <FormControl fullWidth>
                      <InputLabel>Stock Status</InputLabel>
                      <Select
                        value={stockFilter}
                        label="Stock Status"
                        onChange={(e) => setStockFilter(e.target.value)}
                        startAdornment={
                          <InputAdornment position="start" sx={{ mr: 1, ml: -0.5 }}>
                            <Tag size={18} color="#94a3b8" />
                          </InputAdornment>
                        }
                        sx={{
                          borderRadius: 0,
                          bgcolor: 'white',
                        }}
                      >
                        <MenuItem value="all">All Products</MenuItem>
                        <MenuItem value="low">Low Stock</MenuItem>
                        <MenuItem value="out">Out of Stock</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Brand Filter */}
                  <Box>
                    <FormControl fullWidth>
                      <InputLabel>Brand</InputLabel>
                      <Select
                        value={selectedBrand}
                        label="Brand"
                        onChange={(e) => setSelectedBrand(e.target.value)}
                        startAdornment={
                          <InputAdornment position="start" sx={{ mr: 1, ml: -0.5 }}>
                            <Tag size={18} color="#94a3b8" />
                          </InputAdornment>
                        }
                        sx={{
                          borderRadius: 0,
                          bgcolor: 'white',
                        }}
                      >
                        <MenuItem value="">All Brands</MenuItem>
                        {availableBrands.map((brand) => (
                          <MenuItem key={brand} value={brand}>
                            {brand}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Sort By */}
                  <Box>
                    <FormControl fullWidth>
                      <InputLabel>Sort By</InputLabel>
                      <Select
                        value={sortBy}
                        label="Sort By"
                        onChange={(e) => setSortBy(e.target.value)}
                        startAdornment={
                          <InputAdornment position="start" sx={{ mr: 1, ml: -0.5 }}>
                            <Filter size={18} color="#94a3b8" />
                          </InputAdornment>
                        }
                        sx={{
                          borderRadius: 0,
                          bgcolor: 'white',
                        }}
                      >
                        <MenuItem value="pro_title">Product Name</MenuItem>
                        <MenuItem value="pro_brand">Brand</MenuItem>
                        <MenuItem value="pro_cost_price">Cost Price</MenuItem>
                        <MenuItem value="pro_sale_price">Sale Price</MenuItem>
                        <MenuItem value="pro_stock_qnty">Stock Quantity</MenuItem>
                        <MenuItem value="created_at">Created Date</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Sort Order */}
                  <Box sx={{ gridColumn: { md: 'span 2' } }}>
                    <FormControl fullWidth>
                      <InputLabel>Order</InputLabel>
                      <Select
                        value={sortOrder}
                        label="Order"
                        onChange={(e) => setSortOrder(e.target.value)}
                        startAdornment={
                          <InputAdornment position="start" sx={{ mr: 1, ml: -0.5 }}>
                            <ArrowUp size={18} color="#94a3b8" />
                          </InputAdornment>
                        }
                        sx={{
                          borderRadius: 0,
                          bgcolor: 'white',
                        }}
                      >
                        <MenuItem value="asc">Ascending</MenuItem>
                        <MenuItem value="desc">Descending</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>

          {/* Unified Professional Stats Bar */}
          <Box sx={{ flexShrink: 0, width: '100%' }}>
            <Card sx={{
              borderRadius: 0,
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden',
              bgcolor: 'white',
              border: '1px solid #e5e7eb'
            }}>
              <Box sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: 'stretch',
                justifyContent: 'space-between',
                p: 0
              }}>
                {[
                  { title: 'Total Products', val: totalProducts, color: '#2563eb', bg: '#eff6ff', icon: <Package size={24} />, isCurrency: false },
                  { title: 'Total Value', val: totalValue, color: '#16a34a', bg: '#f0fdf4', icon: <DollarSign size={24} />, isCurrency: true },
                  { title: 'Low Stock', val: lowStockProducts, color: '#d97706', bg: '#fffbeb', icon: <AlertTriangle size={24} />, isCurrency: false },
                  { title: 'Out of Stock', val: outOfStockProducts, color: '#dc2626', bg: '#fef2f2', icon: <Boxes size={24} />, isCurrency: false }
                ].map((stat, i) => (
                  <Fragment key={i}>
                    <Box sx={{
                      flex: 1,
                      p: 3,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2.5,
                      width: '100%',
                      bgcolor: stat.bg,
                      position: 'relative',
                      borderBottom: i < 3 && { xs: '1px solid #e5e7eb', md: 'none' },
                      '&:hover': {
                        bgcolor: 'white',
                        transition: 'background-color 0.3s'
                      }
                    }}>
                      <Avatar sx={{
                        bgcolor: 'white',
                        color: stat.color,
                        width: 52,
                        height: 52,
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        border: `1.5px solid ${stat.color}20`
                      }}>
                        {stat.icon}
                      </Avatar>
                      <Box>
                        <Typography variant="overline" sx={{
                          display: 'block',
                          lineHeight: 1,
                          mb: 0.5,
                          color: '#6b7280',
                          fontWeight: 700,
                          letterSpacing: 1.2
                        }}>
                          {stat.title}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: 0.5, color: stat.color }}>
                          {stat.isCurrency && <span style={{ fontSize: '0.8rem', marginRight: 4, opacity: 0.6 }}>PKR</span>}
                          {stat.val.toLocaleString(undefined, { minimumFractionDigits: stat.isCurrency ? 2 : 0, maximumFractionDigits: stat.isCurrency ? 2 : 0 })}
                        </Typography>
                      </Box>
                    </Box>
                    {i < 3 && (
                      <Divider
                        orientation="vertical"
                        flexItem
                        sx={{
                          display: { xs: 'none', md: 'block' },
                          bgcolor: '#e5e7eb',
                          height: 60,
                          my: 'auto'
                        }}
                      />
                    )}
                  </Fragment>
                ))}
              </Box>
            </Card>
          </Box>

          {/* Products Table (Toggleable Inline Edit) */}
          <Card sx={{ height: 'calc(100vh - 280px)', minHeight: 540, display: 'flex', flexDirection: 'column', borderRadius: 0, border: '1px solid #e2e8f0' }}>
            <Box
              sx={{
                px: 2,
                py: 1.5,
                borderBottom: 1,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1.5,
                bgcolor: isInlineEditMode ? '#EFF6FF' : '#f8fafc',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <Typography variant="h6" component="h3" sx={{ fontWeight: 700, color: '#334155' }}>
                  Products List
                </Typography>
                {isInlineEditMode && (
                  <Chip
                    label="Edit Mode Active · Click any cell to edit (Enter / Blur auto-saves)"
                    size="small"
                    sx={{
                      borderRadius: 0,
                      height: 24,
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      bgcolor: '#FFFFFF',
                      color: '#1565C0',
                      border: '1px solid #93C5FD',
                    }}
                  />
                )}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                {isInlineEditMode && (
                  <>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                      onClick={() => setShowCategoryForm(true)}
                      sx={{ borderRadius: 0, minHeight: 32, fontSize: '0.75rem', fontWeight: 600, borderColor: '#1565C0', color: '#1565C0', bgcolor: '#FFFFFF', textTransform: 'none' }}
                    >
                      Category
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                      onClick={() => setShowSubcategoryForm(true)}
                      sx={{ borderRadius: 0, minHeight: 32, fontSize: '0.75rem', fontWeight: 600, borderColor: '#0277BD', color: '#0277BD', bgcolor: '#FFFFFF', textTransform: 'none' }}
                    >
                      Subcategory
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<AddIcon sx={{ fontSize: 15 }} />}
                      onClick={() => setShowBrandForm(true)}
                      sx={{ borderRadius: 0, minHeight: 32, fontSize: '0.75rem', fontWeight: 600, borderColor: '#0F766E', color: '#0F766E', bgcolor: '#FFFFFF', textTransform: 'none' }}
                    >
                      Brand
                    </Button>
                  </>
                )}
                <Button
                  size="small"
                  variant={isInlineEditMode ? 'contained' : 'outlined'}
                  startIcon={isInlineEditMode ? <CheckIcon sx={{ fontSize: 16 }} /> : <EditIcon sx={{ fontSize: 16 }} />}
                  onClick={() => setIsInlineEditMode((prev) => !prev)}
                  sx={{
                    borderRadius: 0,
                    minHeight: 32,
                    px: 1.75,
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    textTransform: 'none',
                    ...(isInlineEditMode
                      ? { bgcolor: '#15803D', color: '#FFFFFF', '&:hover': { bgcolor: '#166534' } }
                      : { borderColor: '#1565C0', color: '#1565C0', bgcolor: '#FFFFFF', '&:hover': { bgcolor: '#EFF6FF', borderColor: '#0D47A1' } }),
                  }}
                >
                  {isInlineEditMode ? 'Done Editing' : 'Edit List'}
                </Button>
                <Typography variant="body2" sx={{ color: '#64748b', fontWeight: 500, ml: 0.5 }}>
                  Showing {filteredAndSortedProducts.length} of {products.length}
                </Typography>
              </Box>
            </Box>
            <TableContainer component={Paper} sx={{ flex: 1, overflow: 'auto', boxShadow: 'none', borderRadius: 0 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { bgcolor: '#F1F5F9', fontWeight: 700, fontSize: '0.74rem', color: '#334155', py: 1.25, px: 1, whiteSpace: 'nowrap', borderBottom: '2px solid #CBD5E1' } }}>
                    <TableCell align="center">NO</TableCell>
                    <TableCell>PRODUCT &amp; CODE</TableCell>
                    <TableCell>CATEGORY</TableCell>
                    <TableCell>SUBCATEGORY</TableCell>
                    <TableCell>BRAND</TableCell>
                    <TableCell align="right">QTY</TableCell>
                    <TableCell align="right">PURCHASE RATE</TableCell>
                    <TableCell align="right">CRATE (CODERATE)</TableCell>
                    <TableCell align="right">SALE RATE</TableCell>
                    <TableCell align="right">WHOLESALE RATE</TableCell>
                    <TableCell align="center">ACTION</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isInlineEditMode
                    ? filteredAndSortedProducts.map((product, index) => (
                        <EditableProductRow
                          key={product.pro_id}
                          product={product}
                          index={index}
                          categories={categories}
                          subcategories={subcategories}
                          availableBrands={availableBrands}
                          defaultStoreId={defaultStoreId}
                          onInlineSave={handleInlineSaveProduct}
                          onOpenEditModal={handleEditProduct}
                          onDelete={handleDeleteProduct}
                        />
                      ))
                    : filteredAndSortedProducts.map((product, index) => (
                        <TableRow key={product.pro_id} hover sx={{ '& > td': { py: 1, px: 1 } }}>
                          <TableCell align="center">
                            <Typography variant="body2" sx={{ fontWeight: 500, color: '#64748B' }}>
                              {index + 1}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A' }}>
                                {product.pro_title}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {product.pro_description || 'No description'}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={product.category?.cat_name || categories.find((c) => c.cat_id === product.cat_id)?.cat_name || '—'}
                              size="small"
                              sx={{
                                borderRadius: 0,
                                fontSize: '0.74rem',
                                height: '22px',
                                backgroundColor: '#eff6ff',
                                color: '#1d4ed8',
                                fontWeight: 600,
                                border: '1px solid #bfdbfe',
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={product.sub_category?.sub_cat_name || subcategories.find((s) => s.sub_cat_id === product.sub_cat_id)?.sub_cat_name || '—'}
                              size="small"
                              sx={{
                                borderRadius: 0,
                                fontSize: '0.74rem',
                                height: '22px',
                                backgroundColor: '#f8fafc',
                                color: '#334155',
                                fontWeight: 500,
                                border: '1px solid #cbd5e1',
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            {product.pro_brand ? (
                              <Chip
                                label={product.pro_brand}
                                size="small"
                                sx={{
                                  borderRadius: 0,
                                  fontSize: '0.74rem',
                                  height: '22px',
                                  backgroundColor: '#f0fdf4',
                                  color: '#15803d',
                                  fontWeight: 600,
                                  border: '1px solid #bbf7d0',
                                }}
                              />
                            ) : (
                              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                                —
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 600,
                                fontVariantNumeric: 'tabular-nums',
                                color: Number(product.pro_stock_qnty) <= 0 ? '#DC2626' : '#0F172A',
                              }}
                            >
                              {product.pro_stock_qnty} {product.pro_unit || 'pcs'}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                              {fmtAmt(product.pro_cost_price)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                              {fmtAmt(product.pro_crate)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={{ fontWeight: 600, color: '#0D47A1', fontVariantNumeric: 'tabular-nums' }}>
                              {fmtAmt(product.pro_sale_price)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                              {fmtAmt(product.pro_baser_price)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                              <Tooltip title="Edit Product">
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => handleEditProduct(product)}
                                  sx={{ borderRadius: 0 }}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Product">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleDeleteProduct(product.pro_id)}
                                  sx={{ borderRadius: 0 }}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>

          {/* Product Dialog */}
          <Dialog
            open={showProductForm}
            onClose={handleCloseDialog}
            maxWidth="md"
            fullWidth
            PaperProps={{
              sx: {
                borderRadius: 0,
                bgcolor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                boxShadow: '0 16px 40px rgba(15, 23, 42, 0.2)',
                overflow: 'hidden',
              }
            }}
          >
            <DialogTitle
              component="div"
              sx={{
                bgcolor: '#1565C0',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 3,
                py: 2,
                borderBottom: '1px solid #0D47A1',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: 'rgba(255,255,255,0.16)',
                    border: '1px solid rgba(255,255,255,0.28)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    flexShrink: 0,
                  }}
                >
                  <PackageIcon sx={{ fontSize: 22, color: '#FFFFFF' }} />
                </Box>
                <Box>
                  <Typography component="div" sx={{ fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25 }}>
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </Typography>
                  <Typography component="div" sx={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.88)', mt: 0.2 }}>
                    {editingProduct ? 'Update product pricing, classification, and inventory details' : 'Create a new product in your inventory'}
                  </Typography>
                </Box>
              </Box>
              <IconButton
                onClick={handleCloseDialog}
                aria-label="Close product dialog"
                sx={{
                  color: '#FFFFFF',
                  bgcolor: 'rgba(255,255,255,0.14)',
                  borderRadius: 0,
                  width: 34,
                  height: 34,
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.26)',
                  },
                }}
              >
                <CloseIcon sx={{ fontSize: 18, color: '#FFFFFF' }} />
              </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 0, bgcolor: '#F8FAFC' }}>
              {/* Top Interactive Bar: Quick-Add Actions + Live Margin / Stock Value Preview */}
              {(() => {
                const costNum = parseFloat(formData.pro_cost_price) || parseFloat(formData.pro_crate) || 0;
                const saleNum = parseFloat(formData.pro_sale_price) || 0;
                const qtyNum = parseFloat(formData.pro_stock_qnty) || 0;
                const profit = saleNum - costNum;
                const marginPct = costNum > 0 ? (profit / costNum) * 100 : 0;
                const stockValue = qtyNum * costNum;
                const showPricingPreview = costNum > 0 || saleNum > 0;

                return (
                  <Box
                    sx={{
                      px: 3,
                      py: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 1.5,
                      borderBottom: '1px solid #DCE2EA',
                      bgcolor: '#FFFFFF',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Button
                        type="button"
                        variant="outlined"
                        size="small"
                        startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                        onClick={() => setShowCategoryForm(true)}
                        sx={{
                          borderRadius: 0,
                          borderColor: '#1565C0',
                          color: '#1565C0',
                          fontWeight: 600,
                          minHeight: 34,
                          '&:hover': { borderColor: '#0D47A1', bgcolor: '#EBF3FC' },
                        }}
                      >
                        Add Category
                      </Button>
                      <Button
                        type="button"
                        variant="outlined"
                        size="small"
                        startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                        onClick={() => setShowSubcategoryForm(true)}
                        sx={{
                          borderRadius: 0,
                          borderColor: '#0277BD',
                          color: '#0277BD',
                          fontWeight: 600,
                          minHeight: 34,
                          '&:hover': { borderColor: '#01579B', bgcolor: '#E8F4FA' },
                        }}
                      >
                        Add Subcategory
                      </Button>
                      <Button
                        type="button"
                        variant="outlined"
                        size="small"
                        startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                        onClick={() => setShowBrandForm(true)}
                        sx={{
                          borderRadius: 0,
                          borderColor: '#0F766E',
                          color: '#0F766E',
                          fontWeight: 600,
                          minHeight: 34,
                          '&:hover': { borderColor: '#115E59', bgcolor: '#F0FDFA' },
                        }}
                      >
                        Add Brand
                      </Button>
                    </Box>

                    {showPricingPreview && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Box
                          sx={{
                            px: 1.25,
                            py: 0.45,
                            border: '1px solid',
                            borderColor: profit >= 0 ? '#B7DFC8' : '#F5BDBD',
                            bgcolor: profit >= 0 ? '#EDF7F1' : '#FDEEEE',
                            color: profit >= 0 ? '#135A31' : '#9A1B1B',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          Margin: {profit >= 0 ? '+' : ''}Rs {profit.toFixed(0)}
                          {costNum > 0 ? ` (${marginPct.toFixed(1)}%)` : ''}
                        </Box>
                        {qtyNum > 0 && costNum > 0 && (
                          <Box
                            sx={{
                              px: 1.25,
                              py: 0.45,
                              border: '1px solid #BBD4F0',
                              bgcolor: '#EBF3FC',
                              color: '#0D47A1',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            Stock Value: Rs {stockValue.toLocaleString('en-PK', { maximumFractionDigits: 0 })}
                          </Box>
                        )}
                      </Box>
                    )}
                  </Box>
                );
              })()}

              <Box
                component="form"
                id="product-management-form"
                onSubmit={handleSubmit}
                sx={{ p: 3, maxHeight: '68vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2.5 }}
              >
                {/* SECTION 1: Basic Information */}
                <Box sx={{ p: 2.25, bgcolor: '#FFFFFF', border: '1px solid #DCE2EA', borderTop: '3px solid #1565C0' }}>
                  <Typography
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      color: '#1565C0',
                      mb: 1.75,
                    }}
                  >
                    1. Basic Information
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
                      gap: 2,
                      alignItems: 'start',
                    }}
                  >
                    <TextField
                      fullWidth
                      required
                      autoFocus
                      size="small"
                      label="Product Title"
                      name="pro_title"
                      value={formData.pro_title}
                      onChange={handleFormChange}
                      placeholder="e.g. Brass Cylindrical Door Lock Set"
                      variant="outlined"
                    />
                    <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start', minWidth: 0 }}>
                      <Autocomplete
                        freeSolo
                        fullWidth
                        size="small"
                        options={availableBrands}
                        value={formData.pro_brand || ''}
                        onChange={(_, newVal) => {
                          setFormData((prev) => ({ ...prev, pro_brand: newVal || '' }));
                        }}
                        onInputChange={(_, newInput) => {
                          setFormData((prev) => ({ ...prev, pro_brand: newInput || '' }));
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Brand"
                            name="pro_brand"
                            placeholder="Select or type brand"
                            variant="outlined"
                          />
                        )}
                      />
                      <Tooltip title="Add New Brand">
                        <IconButton
                          type="button"
                          onClick={() => setShowBrandForm(true)}
                          sx={{
                            flexShrink: 0,
                            width: 44,
                            height: 44,
                            borderRadius: 0,
                            border: '1px solid #CBD5E1',
                            bgcolor: '#F8FAFC',
                            color: '#0F766E',
                            '&:hover': { bgcolor: '#F0FDFA', borderColor: '#0F766E' },
                          }}
                        >
                          <AddIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <TextField
                      fullWidth
                      size="small"
                      label="Description / Specification"
                      name="pro_description"
                      value={formData.pro_description}
                      onChange={handleFormChange}
                      placeholder="Size, grade, or key specs"
                      variant="outlined"
                    />
                  </Box>
                </Box>

                {/* SECTION 2: Category & Classification */}
                <Box sx={{ p: 2.25, bgcolor: '#FFFFFF', border: '1px solid #DCE2EA', borderTop: '3px solid #0277BD' }}>
                  <Typography
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      color: '#0277BD',
                      mb: 1.75,
                    }}
                  >
                    2. Category &amp; Classification
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                      gap: 2,
                      alignItems: 'start',
                    }}
                  >
                    <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start', minWidth: 0 }}>
                      <Autocomplete
                        fullWidth
                        size="small"
                        openOnFocus
                        autoHighlight
                        selectOnFocus
                        inputValue={categoryInput}
                        onInputChange={(_, v) => setCategoryInput(v)}
                        options={categories}
                        getOptionLabel={(opt) => opt.cat_name || ''}
                        value={categories.find(c => c.cat_id === formData.cat_id) || null}
                        onChange={(_, newVal) => {
                          if (newVal) {
                            setFormData(prev => ({
                              ...prev,
                              cat_id: newVal.cat_id,
                              sub_cat_id: ''
                            }));
                            setCategoryInput(newVal.cat_name);
                          } else {
                            setFormData(prev => ({ ...prev, cat_id: '', sub_cat_id: '' }));
                            setCategoryInput('');
                          }
                        }}
                        onHighlightChange={(_, option) => setCategoryHighlighted(option)}
                        open={categoryOpen}
                        onOpen={() => setCategoryOpen(true)}
                        onClose={() => setCategoryOpen(false)}
                        onKeyDown={handleCategoryKeyDown}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Category"
                            required
                            placeholder="Select category"
                            data-field="categoryAutocomplete"
                          />
                        )}
                      />
                      <Tooltip title="Add New Category">
                        <IconButton
                          type="button"
                          onClick={() => setShowCategoryForm(true)}
                          sx={{
                            flexShrink: 0,
                            width: 44,
                            height: 44,
                            borderRadius: 0,
                            border: '1px solid #CBD5E1',
                            bgcolor: '#F8FAFC',
                            color: '#1565C0',
                            '&:hover': { bgcolor: '#EBF3FC', borderColor: '#1565C0' },
                          }}
                        >
                          <AddIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start', minWidth: 0 }}>
                      <Autocomplete
                        fullWidth
                        size="small"
                        openOnFocus
                        autoHighlight
                        selectOnFocus
                        disabled={!formData.cat_id}
                        inputValue={subcategoryInput}
                        onInputChange={(_, v) => setSubcategoryInput(v)}
                        options={getFormSubcategories()}
                        getOptionLabel={(opt) => opt.sub_cat_name || ''}
                        value={getFormSubcategories().find(s => s.sub_cat_id === formData.sub_cat_id) || null}
                        onChange={(_, newVal) => {
                          if (newVal) {
                            setFormData(prev => ({
                              ...prev,
                              sub_cat_id: newVal.sub_cat_id
                            }));
                            setSubcategoryInput(newVal.sub_cat_name);
                          } else {
                            setFormData(prev => ({ ...prev, sub_cat_id: '' }));
                            setSubcategoryInput('');
                          }
                        }}
                        onHighlightChange={(_, option) => setSubcategoryHighlighted(option)}
                        open={subcategoryOpen}
                        onOpen={() => setSubcategoryOpen(true)}
                        onClose={() => setSubcategoryOpen(false)}
                        onKeyDown={handleSubcategoryKeyDown}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="Subcategory"
                            placeholder={formData.cat_id ? 'Select subcategory' : 'Select category first'}
                            data-field="subcategoryAutocomplete"
                            disabled={!formData.cat_id}
                          />
                        )}
                      />
                      <Tooltip title="Add New Subcategory">
                        <IconButton
                          type="button"
                          onClick={() => setShowSubcategoryForm(true)}
                          sx={{
                            flexShrink: 0,
                            width: 44,
                            height: 44,
                            borderRadius: 0,
                            border: '1px solid #CBD5E1',
                            bgcolor: '#F8FAFC',
                            color: '#0277BD',
                            '&:hover': { bgcolor: '#E8F4FA', borderColor: '#0277BD' },
                          }}
                        >
                          <AddIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Box>

                {/* SECTION 3: Pricing Information */}
                <Box sx={{ p: 2.25, bgcolor: '#FFFFFF', border: '1px solid #DCE2EA', borderTop: '3px solid #1B7A43' }}>
                  <Typography
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      color: '#1B7A43',
                      mb: 1.75,
                    }}
                  >
                    3. Pricing Information (PKR)
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
                      gap: 2,
                      alignItems: 'start',
                    }}
                  >
                    <TextField
                      fullWidth
                      size="small"
                      label="Purchase Cost"
                      name="pro_crate"
                      type="number"
                      inputProps={{ step: '0.01' }}
                      value={formData.pro_crate}
                      onChange={handleFormChange}
                      onFocus={(e) => e.target.select()}
                      placeholder="0.00"
                      InputProps={{
                        startAdornment: <InputAdornment position="start" sx={{ '& p': { fontSize: '0.8rem', fontWeight: 700, color: '#64748B' } }}>Rs</InputAdornment>,
                      }}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Cost Price"
                      name="pro_cost_price"
                      type="number"
                      inputProps={{ step: '0.01' }}
                      value={formData.pro_cost_price}
                      onChange={handleFormChange}
                      onFocus={(e) => e.target.select()}
                      placeholder="0.00"
                      data-field="costPrice"
                      InputProps={{
                        startAdornment: <InputAdornment position="start" sx={{ '& p': { fontSize: '0.8rem', fontWeight: 700, color: '#64748B' } }}>Rs</InputAdornment>,
                      }}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Sale Price"
                      name="pro_sale_price"
                      type="number"
                      inputProps={{ step: '0.01' }}
                      value={formData.pro_sale_price}
                      onChange={handleFormChange}
                      onFocus={(e) => e.target.select()}
                      placeholder="0.00"
                      InputProps={{
                        startAdornment: <InputAdornment position="start" sx={{ '& p': { fontSize: '0.8rem', fontWeight: 700, color: '#1B7A43' } }}>Rs</InputAdornment>,
                      }}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label="Wholesale Price"
                      name="pro_baser_price"
                      type="number"
                      inputProps={{ step: '0.01' }}
                      value={formData.pro_baser_price}
                      onChange={handleFormChange}
                      onFocus={(e) => e.target.select()}
                      placeholder="0.00"
                      InputProps={{
                        startAdornment: <InputAdornment position="start" sx={{ '& p': { fontSize: '0.8rem', fontWeight: 700, color: '#64748B' } }}>Rs</InputAdornment>,
                      }}
                    />
                  </Box>
                </Box>

                {/* SECTION 4: Inventory & Packaging Details */}
                <Box sx={{ p: 2.25, bgcolor: '#FFFFFF', border: '1px solid #DCE2EA', borderTop: '3px solid #B45309' }}>
                  <Typography
                    sx={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      color: '#B45309',
                      mb: 1.75,
                    }}
                  >
                    4. Inventory &amp; Packaging Details
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
                      gap: 2,
                      alignItems: 'start',
                      mb: 2,
                    }}
                  >
                    <TextField
                      fullWidth
                      size="small"
                      label="Opening Stock Qty"
                      name="pro_stock_qnty"
                      type="number"
                      value={formData.pro_stock_qnty}
                      onChange={handleFormChange}
                      onFocus={(e) => e.target.select()}
                      placeholder="0"
                    />
                    <FormControl fullWidth size="small" required={parseFloat(formData.pro_stock_qnty) > 0}>
                      <InputLabel id="store-select-label">Target Store</InputLabel>
                      <Select
                        labelId="store-select-label"
                        name="store_id"
                        value={formData.store_id}
                        label="Target Store"
                        onChange={handleFormChange}
                      >
                        <MenuItem value="">
                          <em>None</em>
                        </MenuItem>
                        {stores.map((store) => (
                          <MenuItem key={store.storeid} value={store.storeid}>
                            {store.store_name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <TextField
                      fullWidth
                      size="small"
                      label="Low Stock Alert Qty"
                      name="low_stock_quantity"
                      type="number"
                      value={formData.low_stock_quantity}
                      onChange={handleFormChange}
                      onFocus={(e) => e.target.select()}
                      placeholder="10"
                    />
                  </Box>

                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                      gap: 2,
                      alignItems: 'start',
                    }}
                  >
                    <Box>
                      <TextField
                        fullWidth
                        size="small"
                        label="Unit"
                        name="pro_unit"
                        value={formData.pro_unit}
                        onChange={handleFormChange}
                        placeholder="e.g., pcs, kg, box, gallon"
                      />
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.75 }}>
                        {['pcs', 'kg', 'box', 'pair', 'bag', 'ft', 'coil', 'gallon', 'tube'].map((u) => {
                          const selected = (formData.pro_unit || '').toLowerCase() === u;
                          return (
                            <Box
                              key={u}
                              component="button"
                              type="button"
                              onClick={() => setFormData((prev) => ({ ...prev, pro_unit: u }))}
                              sx={{
                                px: 0.85,
                                py: 0.2,
                                fontSize: '0.68rem',
                                fontWeight: 600,
                                borderRadius: 0,
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                                border: '1px solid',
                                borderColor: selected ? '#1565C0' : '#CBD5E1',
                                bgcolor: selected ? '#1565C0' : '#F8FAFC',
                                color: selected ? '#FFFFFF' : '#475569',
                                transition: 'all 120ms ease',
                                '&:hover': {
                                  borderColor: '#1565C0',
                                  bgcolor: selected ? '#0D47A1' : '#EBF3FC',
                                  color: selected ? '#FFFFFF' : '#1565C0',
                                },
                              }}
                            >
                              {u}
                            </Box>
                          );
                        })}
                      </Box>
                    </Box>

                    <TextField
                      fullWidth
                      size="small"
                      label="Packing"
                      name="pro_packing"
                      value={formData.pro_packing}
                      onChange={handleFormChange}
                      placeholder="e.g., 1 kg Pack, 500 pcs Box, 3.64L Tin"
                    />
                  </Box>
                </Box>
              </Box>
            </DialogContent>

            <DialogActions
              sx={{
                px: 3,
                py: 2,
                gap: 1.5,
                borderTop: '1px solid #DCE2EA',
                bgcolor: '#F8FAFC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
              }}
            >
              <Typography sx={{ fontSize: '0.75rem', color: '#64748B' }}>
                * Required fields — Category &amp; Product Title
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Button
                  type="button"
                  onClick={handleCloseDialog}
                  variant="outlined"
                  sx={{
                    borderColor: '#CBD5E1',
                    color: '#475569',
                    px: 2.5,
                    minHeight: 38,
                    borderRadius: 0,
                    textTransform: 'none',
                    fontWeight: 600,
                    '&:hover': {
                      borderColor: '#64748B',
                      bgcolor: '#F1F5F9',
                    },
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form="product-management-form"
                  variant="contained"
                  disabled={isSubmitting}
                  startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : <SaveIcon sx={{ fontSize: 17 }} />}
                  sx={{
                    bgcolor: '#1565C0',
                    color: '#FFFFFF',
                    px: 3,
                    minHeight: 38,
                    borderRadius: 0,
                    textTransform: 'none',
                    fontWeight: 600,
                    boxShadow: 'none',
                    '&:hover': {
                      bgcolor: '#0D47A1',
                      boxShadow: 'none',
                    },
                    '&:disabled': {
                      bgcolor: '#94A3B8',
                      color: 'rgba(255,255,255,0.8)',
                    },
                  }}
                >
                  {isSubmitting ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </Button>
              </Box>
            </DialogActions>
          </Dialog>

          {/* Add Category Modal */}
          <Dialog
            open={showCategoryForm}
            onClose={() => setShowCategoryForm(false)}
            maxWidth="sm"
            fullWidth
            PaperProps={{
              sx: {
                borderRadius: 0,
                background: '#F8FAFC',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
              }
            }}
          >
            <DialogTitle
              sx={{
                background: '#1565C0',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 3
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    mr: 2,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <PackageIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', color: '#FFFFFF' }}>
                    Add New Category
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)' }}>
                    Create a new product category
                  </Typography>
                </Box>
              </Box>
              <IconButton
                onClick={() => setShowCategoryForm(false)}
                sx={{
                  color: 'white',
                  bgcolor: 'rgba(255,255,255,0.2)',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.3)',
                    transform: 'scale(1.1)'
                  },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 3 }}>
              <Box component="form" onSubmit={handleAddCategory} sx={{ mt: 2 }}>
                <TextField
                  fullWidth
                  required
                  label="Category Name"
                  name="cat_name"
                  value={categoryFormData.cat_name}
                  onChange={(e) => setCategoryFormData({ cat_name: e.target.value })}
                  placeholder="Enter category name"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 0,
                    },
                    mb: 3
                  }}
                />
              </Box>
            </DialogContent>

            <DialogActions sx={{ p: 3, gap: 2 }}>
              <Button
                onClick={() => setShowCategoryForm(false)}
                variant="outlined"
                sx={{
                  borderColor: '#666',
                  color: '#666',
                  '&:hover': {
                    borderColor: '#333',
                    backgroundColor: 'rgba(0,0,0,0.04)'
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddCategory}
                variant="contained"
                sx={{
                  background: '#1565C0',
                  '&:hover': {
                    background: '#0D47A1',
                    boxShadow: 6,
                    transform: 'translateY(-2px)',
                  },
                  px: 3,
                  py: 1,
                  borderRadius: 0,
                  textTransform: 'none',
                  fontWeight: 600,
                  boxShadow: 3,
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                Add Category
              </Button>
            </DialogActions>
          </Dialog>

          {/* Add Subcategory Modal */}
          <Dialog
            open={showSubcategoryForm}
            onClose={() => setShowSubcategoryForm(false)}
            maxWidth="sm"
            fullWidth
            PaperProps={{
              sx: {
                borderRadius: 0,
                background: '#F8FAFC',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
              }
            }}
          >
            <DialogTitle
              sx={{
                background: '#283593',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 3
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    mr: 2,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <PackageIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', color: '#FFFFFF' }}>
                    Add New Subcategory
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)' }}>
                    Create a new product subcategory
                  </Typography>
                </Box>
              </Box>
              <IconButton
                onClick={() => setShowSubcategoryForm(false)}
                sx={{
                  color: 'white',
                  bgcolor: 'rgba(255,255,255,0.2)',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.3)',
                    transform: 'scale(1.1)'
                  },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 3 }}>
              <Box component="form" onSubmit={handleAddSubcategory} sx={{ mt: 2 }}>
                <FormControl fullWidth required sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 0,
                  },
                  mb: 3,
                  minWidth: 300
                }}>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={subcategoryFormData.cat_id}
                    label="Category"
                    onChange={(e) => setSubcategoryFormData(prev => ({ ...prev, cat_id: e.target.value }))}
                  >
                    {categories.map(category => (
                      <MenuItem key={category.cat_id} value={category.cat_id}>
                        {category.cat_name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  fullWidth
                  required
                  label="Subcategory Name"
                  name="sub_cat_name"
                  value={subcategoryFormData.sub_cat_name}
                  onChange={(e) => setSubcategoryFormData(prev => ({ ...prev, sub_cat_name: e.target.value }))}
                  placeholder="Enter subcategory name"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 0,
                    }
                  }}
                />
              </Box>
            </DialogContent>

            <DialogActions sx={{ p: 3, gap: 2 }}>
              <Button
                onClick={() => setShowSubcategoryForm(false)}
                variant="outlined"
                sx={{
                  borderColor: '#666',
                  color: '#666',
                  '&:hover': {
                    borderColor: '#333',
                    backgroundColor: 'rgba(0,0,0,0.04)'
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddSubcategory}
                variant="contained"
                sx={{
                  background: '#283593',
                  '&:hover': {
                    background: '#283593',
                    boxShadow: 6,
                    transform: 'translateY(-2px)',
                  },
                  px: 3,
                  py: 1,
                  borderRadius: 0,
                  textTransform: 'none',
                  fontWeight: 600,
                  boxShadow: 3,
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                Add Subcategory
              </Button>
            </DialogActions>
          </Dialog>

          {/* Reusable Quick-Add Brand Dialog */}
          <BrandFormDialog
            open={showBrandForm}
            onClose={() => setShowBrandForm(false)}
            onSuccess={(createdBrand) => {
              if (createdBrand) {
                setBrands((prev) => [
                  createdBrand,
                  ...prev.filter((b) => Number(b.brand_id) !== Number(createdBrand.brand_id)),
                ]);
                setFormData((prev) => ({ ...prev, pro_brand: createdBrand.brand_name || prev.pro_brand }));
                setSnackbar({
                  open: true,
                  message: `Brand "${createdBrand.brand_name}" added and selected!`,
                  severity: 'success',
                });
              }
            }}
          />

          {/* Snackbar for notifications */}
          <Snackbar
            open={snackbar.open}
            autoHideDuration={6000}
            onClose={handleSnackbarClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Alert
              onClose={handleSnackbarClose}
              severity={snackbar.severity}
              sx={{ width: '100%' }}
            >
              {snackbar.message}
            </Alert>
          </Snackbar>
        </Stack>
      </Container>
    </DashboardLayout >
  );
}