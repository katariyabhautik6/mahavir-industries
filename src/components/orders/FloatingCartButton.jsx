import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { ROLES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import { calculateOrderTotals } from '../../utils/pricing';

export default function FloatingCartButton() {
  const {
    currentRole,
    cart,
    cartTotalUnits,
    cartBump,
    openCartDrawer,
    settings,
  } = useApp();

  if (currentRole !== ROLES.DISTRIBUTOR || cartTotalUnits <= 0) return null;

  const currency = settings?.currency || 'INR';
  const totals = calculateOrderTotals(cart, settings?.pricingConfig || {});

  return (
    <div className="no-print fixed right-3 sm:right-5 top-[40%] -translate-y-1/2 z-30">
      <button
        id="floating-cart-button"
        type="button"
        onClick={openCartDrawer}
        aria-label="Open order cart"
        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-white dark:border-slate-900 bg-emerald-600 text-white px-3 py-3 shadow-2xl transition-all duration-300 animate-cart-enter ${
          cartBump
            ? 'scale-125 ring-4 ring-emerald-400/70 bg-emerald-500'
            : 'scale-100 hover:scale-105'
        }`}
      >
        {cartBump && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl border-2 border-emerald-300 animate-ping opacity-75"
          />
        )}
        <div className="relative">
          <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="absolute -top-2.5 -right-2.5 min-w-[22px] h-[22px] px-1 rounded-full bg-crimson-600 text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums shadow-md ring-2 ring-white dark:ring-slate-900">
            {cartTotalUnits}
          </span>
        </div>
        <span className="mt-1.5 text-[10px] font-extrabold tracking-tight tabular-nums leading-none">
          {formatCurrency(totals.grandTotal, currency)}
        </span>
      </button>
    </div>
  );
}
