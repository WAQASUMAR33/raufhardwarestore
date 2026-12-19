/**
 * Shared Retail / Wholesale rate and Purchase Rate lookup helpers
 * used across Sales, Orders, and Quotations.
 */

export const SALE_MODES = {
  RETAIL: 'RETAIL',
  WHOLESALE: 'WHOLESALE',
};

export function normalizeSaleMode(mode) {
  return String(mode || 'RETAIL').trim().toUpperCase() === 'WHOLESALE'
    ? 'WHOLESALE'
    : 'RETAIL';
}

export function formatSaleModeLabel(mode) {
  return normalizeSaleMode(mode) === 'WHOLESALE' ? 'Wholesale' : 'Retail Sale';
}

/**
 * Resolve the selling price for a product based on Retail vs Wholesale mode.
 * Uses `pro_baser_price` (Wholesale Price) when WHOLESALE and > 0, falling back to `pro_sale_price`.
 */
export function getProductRateForMode(product, saleMode = 'RETAIL') {
  if (!product) return 0;
  const retail = parseFloat(product.pro_sale_price ?? product.pro_sale_rate ?? 0) || 0;
  const wholesale = parseFloat(product.pro_baser_price ?? 0) || 0;
  if (normalizeSaleMode(saleMode) === 'WHOLESALE') {
    return wholesale > 0 ? wholesale : retail;
  }
  return retail;
}

/**
 * Resolve purchase rate (`pro_cost_price`) for a grid line item or product.
 */
export function getProductPurchaseRate(rowOrProduct, products = []) {
  if (!rowOrProduct) return 0;
  const direct = parseFloat(rowOrProduct.pro_cost_price);
  if (Number.isFinite(direct) && direct > 0) return direct;

  const pid = rowOrProduct.pro_id ?? rowOrProduct.product?.pro_id;
  if (pid != null && Array.isArray(products)) {
    const found = products.find((p) => Number(p.pro_id) === Number(pid));
    if (found) {
      const fromCatalog = parseFloat(found.pro_cost_price);
      if (Number.isFinite(fromCatalog) && fromCatalog > 0) return fromCatalog;
    }
  }

  const fallback = parseFloat(rowOrProduct.cost_price ?? rowOrProduct.pro_crate ?? 0);
  return Number.isFinite(fallback) ? fallback : 0;
}
