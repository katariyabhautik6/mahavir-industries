import React, { useEffect, useRef, useState } from 'react';
import { Minus, Pencil, Plus, Power, ShoppingBag, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import ProductMedia from '../common/ProductMedia';
import { ROLES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import { calculateItemTotal } from '../../utils/pricing';

export default function ProductDetailsModal({
  product,
  role = ROLES.DISTRIBUTOR,
  isOpen,
  onClose,
  onAddToOrder,
  onEdit,
  onToggleActive,
  onDelete,
  currency = 'INR',
}) {
  const [qty, setQty] = useState(20);
  const mediaWrapRef = useRef(null);

  useEffect(() => {
    if (product) {
      setQty(20);
    }
  }, [product]);

  if (!product) return null;
  const isInactive = product.active === false;
  const isAdmin = role === ROLES.ADMIN;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={product.name}
      subtitle={`${product.category} • SKU: ${product.sku || 'N/A'}`}
      maxWidth="max-w-xl"
      footer={
        isAdmin ? (
          <div className="w-full flex flex-wrap items-center gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(product);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-navy-900 hover:bg-navy-800 text-white"
              >
                <Pencil className="w-4 h-4" />
                Edit Product
              </button>
            )}
            {onToggleActive && (
              <button
                type="button"
                onClick={() => onToggleActive(product.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
              >
                <Power className="w-4 h-4" />
                {isInactive ? 'Activate' : 'Deactivate'}
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(product);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 hover:bg-rose-100 ml-auto"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            )}
          </div>
        ) : (
          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Qty ({product.unit}):
              </span>
              <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                <button
                  type="button"
                  disabled={qty <= 20}
                  onClick={() => setQty((q) => Math.max(20, q - 20))}
                  className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-l-xl disabled:opacity-40"
                  aria-label="Decrease quantity by 20"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min={20}
                  step={20}
                  value={qty}
                  onChange={(e) => setQty(Math.max(20, Number(e.target.value) || 20))}
                  className="w-16 text-center text-sm font-semibold bg-transparent focus:outline-none tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 20)}
                  className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-r-xl"
                  aria-label="Increase quantity by 20"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={isInactive}
              onClick={() => {
                const addCount = qty > 0 ? qty : 20;
                const ok = onAddToOrder && onAddToOrder(product, addCount, mediaWrapRef.current);
                if (ok !== false) onClose();
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-400 text-white text-sm font-semibold transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {isInactive
                ? 'Product Inactive'
                : `Add ${qty} ${product.unit} • ${formatCurrency(
                    calculateItemTotal(qty, product.pricePerUnit),
                    currency
                  )}`}
            </button>
          </div>
        )
      }
    >
      <div className="space-y-4">
        <div ref={mediaWrapRef}>
          <ProductMedia product={product} className="w-full h-48" />
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {product.description}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500 dark:text-slate-400">Unit Price</p>
            <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {formatCurrency(product.pricePerUnit, currency)} / {product.unit}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500 dark:text-slate-400">Stock</p>
            <p className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {Number(product.availableStock || 0).toLocaleString('en-IN')} {product.unit}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500 dark:text-slate-400">Availability</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
              {product.availability}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500 dark:text-slate-400">Packaging</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
              {product.packSize || `Standard ${product.unit}`}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500 dark:text-slate-400">Unit</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
              {product.unit}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
            <p className="text-xs text-slate-500 dark:text-slate-400">Status</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
              {isInactive ? 'Inactive' : 'Active'}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
