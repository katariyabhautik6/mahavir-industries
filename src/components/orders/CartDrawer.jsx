import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { calculateOrderTotals } from '../../utils/pricing';
import CartItemRow from './CartItemRow';
import OrderTotalsSummary from './OrderTotalsSummary';

export default function CartDrawer() {
  const {
    cart,
    products,
    companyProfile,
    settings,
    cartDrawerOpen,
    closeCartDrawer,
    updateCartItemQty,
    removeFromCart,
    clearCart,
    createOrder,
  } = useApp();

  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const currency = settings?.currency || 'INR';
  const stockTrackingEnabled = Boolean(settings?.stockTrackingEnabled);
  const pricingConfig = settings?.pricingConfig || {};

  const totals = useMemo(
    () => calculateOrderTotals(cart, pricingConfig),
    [cart, pricingConfig]
  );

  useEffect(() => {
    if (!cartDrawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeCartDrawer();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [cartDrawerOpen, closeCartDrawer]);

  if (!cartDrawerOpen) return null;

  const handleQuickConfirm = () => {
    if (cart.length === 0) return;
    const created = createOrder({
      items: cart,
      deliveryAddress: companyProfile?.address || 'Surat, Gujarat, India',
      notes,
      pricingConfig,
    });
    setNotes('');
    closeCartDrawer();
    navigate(`/orders/${created.id}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[1px]"
      onClick={closeCartDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Added Products & Calculation Summary"
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-navy-900 text-white flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Added Products ({cart.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quantity & live total calculation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCartDrawer}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close cart summary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-3">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No products added yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                Select quantity and tap &ldquo;Add to Order&rdquo; on any product to calculate totals here.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeCartDrawer();
                  navigate('/products');
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {cart.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  return (
                    <CartItemRow
                      key={item.productId}
                      item={item}
                      product={product}
                      currency={currency}
                      stockTrackingEnabled={stockTrackingEnabled}
                      onUpdateQty={updateCartItemQty}
                      onRemove={removeFromCart}
                    />
                  );
                })}
              </div>

              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Order Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Urgent shop restock, delivery timing..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer with full live calculation */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/90 space-y-3 shrink-0">
            <OrderTotalsSummary
              totals={totals}
              currency={currency}
              showSettingsLink={false}
            />

            <button
              type="button"
              onClick={handleQuickConfirm}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              Confirm & Send Request to Admin
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800/60 text-rose-600 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>

              <button
                type="button"
                onClick={() => {
                  closeCartDrawer();
                  navigate('/checkout');
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Add Delivery Date / Details
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
