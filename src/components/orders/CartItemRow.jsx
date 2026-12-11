import React, { useEffect, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import ProductMedia from '../common/ProductMedia';
import { formatCurrency } from '../../utils/formatters';
import { calculateItemTotal } from '../../utils/pricing';

export default function CartItemRow({
  item,
  product,
  currency = 'INR',
  stockTrackingEnabled = true,
  onUpdateQty,
  onRemove,
}) {
  const [draftQty, setDraftQty] = useState(String(item.quantity));
  const minQty = 1;
  const maxStock =
    stockTrackingEnabled && product?.availableStock !== undefined
      ? Number(product.availableStock)
      : null;

  useEffect(() => {
    setDraftQty(String(item.quantity));
  }, [item.quantity]);

  const commitQuantity = (rawVal) => {
    const parsed = Number(rawVal);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setDraftQty(String(item.quantity));
      return;
    }
    const ok = onUpdateQty(item.productId, parsed);
    if (!ok) {
      setDraftQty(String(item.quantity));
    }
  };

  const lineTotal = calculateItemTotal(item.quantity, item.unitPrice);

  return (
    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center gap-3.5">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <ProductMedia
          product={product || item}
          className="w-16 h-16 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {item.productName}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {formatCurrency(item.unitPrice, currency)} / {item.unit}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {maxStock !== null ? `Stock: ${maxStock.toLocaleString('en-IN')} ${item.unit}` : `Unit: ${item.unit}`}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3">
        <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <button
            type="button"
            onClick={() =>
              Number(item.quantity) <= 20
                ? onRemove(item.productId)
                : onUpdateQty(item.productId, Number(item.quantity) - 20)
            }
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700 rounded-l-xl"
            aria-label={`Decrease ${item.productName} quantity by 20`}
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            type="number"
            min={minQty}
            step={20}
            max={maxStock !== null ? maxStock : undefined}
            value={draftQty}
            onChange={(e) => setDraftQty(e.target.value)}
            onBlur={(e) => commitQuantity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitQuantity(draftQty);
              }
            }}
            aria-label={`Quantity for ${item.productName}`}
            className="w-16 text-center text-sm font-semibold bg-transparent focus:outline-none tabular-nums"
          />
          <button
            type="button"
            onClick={() => onUpdateQty(item.productId, Number(item.quantity) + 20)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700 rounded-r-xl"
            aria-label={`Increase ${item.productName} quantity by 20`}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="text-right min-w-[90px]">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {formatCurrency(lineTotal, currency)}
          </p>
          <p className="text-[11px] text-slate-400">
            {item.quantity} {item.unit}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.productId)}
          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
          aria-label={`Remove ${item.productName}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
