import React from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export default function OrderTotalsSummary({
  totals,
  currency = 'INR',
  showSettingsLink = true,
}) {
  return (
    <div className="space-y-2.5 text-sm">
      <div className="flex justify-between text-slate-500 dark:text-slate-400">
        <span>Total Products</span>
        <span className="font-semibold text-slate-900 dark:text-white">
          {totals.totalProducts}
        </span>
      </div>

      <div className="flex justify-between text-slate-500 dark:text-slate-400">
        <span>Total Quantity</span>
        <span className="font-semibold text-slate-900 dark:text-white">
          {Number(totals.totalQuantity || 0).toLocaleString('en-IN')} units
        </span>
      </div>

      <div className="flex justify-between text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
        <span>Subtotal</span>
        <span className="font-semibold text-slate-900 dark:text-white">
          {formatCurrency(totals.subtotal, currency)}
        </span>
      </div>

      <div className="flex justify-between text-slate-500 dark:text-slate-400">
        <span>
          Discount
          {totals.discountEnabled && totals.discountValue > 0
            ? totals.discountType === 'percentage'
              ? ` (${totals.discountValue}%)`
              : ' (Fixed)'
            : ' (Disabled)'}
        </span>
        <span
          className={`font-medium ${
            totals.discount > 0
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {totals.discount > 0 ? `- ${formatCurrency(totals.discount, currency)}` : formatCurrency(0, currency)}
        </span>
      </div>

      <div className="flex justify-between text-slate-500 dark:text-slate-400">
        <span>
          Tax
          {totals.taxEnabled && totals.taxRate > 0
            ? ` (${totals.taxRate}%)`
            : ' (Disabled)'}
        </span>
        <span className="font-medium text-slate-900 dark:text-white">
          {formatCurrency(totals.tax, currency)}
        </span>
      </div>

      <div className="flex justify-between items-baseline pt-3 border-t border-slate-200 dark:border-slate-700">
        <span className="font-bold text-slate-900 dark:text-white">Grand Total</span>
        <span className="text-xl font-bold text-navy-900 dark:text-softblue-300">
          {formatCurrency(totals.grandTotal, currency)}
        </span>
      </div>

      {showSettingsLink && (
        <div className="pt-1 flex justify-end">
          <Link
            to="/settings"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-navy-600 dark:text-softblue-300 hover:underline"
          >
            <SlidersHorizontal className="w-3 h-3" />
            Configure Tax & Discount
          </Link>
        </div>
      )}
    </div>
  );
}
