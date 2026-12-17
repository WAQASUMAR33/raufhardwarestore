'use client';

/**
 * Single source of truth for full management page routes linked from
 * Quick-Add modals, toolbars, and inline field links.
 * Every route matches an existing page under src/app/dashboard/.
 */
export const QUICK_ADD_ROUTES = Object.freeze({
  customers: '/dashboard/customers',
  customerCategories: '/dashboard/customercategory',
  customerSubCategories: '/dashboard/customer-types',
  products: '/dashboard/products',
  categories: '/dashboard/categories',
  subCategories: '/dashboard/subcategories',
  brands: '/dashboard/brands',
});

export default QUICK_ADD_ROUTES;
