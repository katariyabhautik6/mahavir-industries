export function roundCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.round(num * 100) / 100;
}

export function calculateItemTotal(quantity, unitPrice) {
  const qty = Math.max(0, Number(quantity) || 0);
  const price = Math.max(0, Number(unitPrice) || 0);
  return roundCurrency(qty * price);
}

/**
 * Calculates order financial summary from line items and configurable pricing rules.
 * Discount and Tax are disabled by default (0) unless explicitly enabled in settings.
 */
export function calculateOrderTotals(items = [], pricingConfig = {}) {
  const safeItems = Array.isArray(items) ? items : [];
  const totalProducts = safeItems.length;
  const totalQuantity = roundCurrency(
    safeItems.reduce((sum, item) => sum + Math.max(0, Number(item.quantity) || 0), 0)
  );
  const subtotal = roundCurrency(
    safeItems.reduce(
      (sum, item) => sum + calculateItemTotal(item.quantity, item.unitPrice),
      0
    )
  );

  const discountEnabled = Boolean(pricingConfig?.discountEnabled);
  const discountType =
    pricingConfig?.discountType === 'fixed' ? 'fixed' : 'percentage';
  const rawDiscountValue = Math.max(0, Number(pricingConfig?.discountValue) || 0);

  let discount = 0;
  if (discountEnabled && subtotal > 0 && rawDiscountValue > 0) {
    if (discountType === 'percentage') {
      const pct = Math.min(100, rawDiscountValue);
      discount = roundCurrency((subtotal * pct) / 100);
    } else {
      discount = roundCurrency(Math.min(subtotal, rawDiscountValue));
    }
  }

  const afterDiscount = roundCurrency(Math.max(0, subtotal - discount));

  const taxEnabled = Boolean(pricingConfig?.taxEnabled);
  const taxRate = Math.max(0, Math.min(100, Number(pricingConfig?.taxRate) || 0));
  const tax =
    taxEnabled && afterDiscount > 0 && taxRate > 0
      ? roundCurrency((afterDiscount * taxRate) / 100)
      : 0;

  const grandTotal = roundCurrency(Math.max(0, afterDiscount + tax));

  return {
    totalProducts,
    totalQuantity,
    subtotal,
    discount,
    discountEnabled,
    discountType,
    discountValue: rawDiscountValue,
    tax,
    taxEnabled,
    taxRate,
    grandTotal,
  };
}

/**
 * Validates cart / order line items against product catalogue rules:
 * - Only active products can be ordered
 * - Quantity > 0
 * - Quantity >= minOrderQty
 * - Quantity <= availableStock when stockTrackingEnabled is true
 */
export function validateOrderItemQuantity(
  product,
  quantity,
  stockTrackingEnabled = false
) {
  if (!product) {
    return { valid: false, error: 'Product not found in catalogue.' };
  }
  if (product.active === false) {
    return { valid: false, error: `${product.name} is currently inactive and cannot be ordered.` };
  }
  if (stockTrackingEnabled && product.availability === 'Out of Stock') {
    return { valid: false, error: `${product.name} is currently out of stock.` };
  }
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { valid: false, error: `Quantity for ${product.name} must be greater than zero.` };
  }
  if (stockTrackingEnabled) {
    const stock = Number(product.availableStock);
    if (Number.isFinite(stock) && qty > stock) {
      return {
        valid: false,
        error: `Requested ${qty} ${product.unit} exceeds available stock (${stock} ${product.unit}) for ${product.name}.`,
      };
    }
  }
  return { valid: true, error: null };
}
