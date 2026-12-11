import React, { useEffect, useRef, useState } from 'react';
import { Minus, Pencil, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import ProductMedia from '../common/ProductMedia';
import { ROLES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

const QTY_STEP = 20;

function AvailabilityBadge({ status }) {
  const styles =
    status === 'In Stock'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
      : status === 'Low Stock'
      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60'
      : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60';

  return (
    <span
      className={`inline-flex items-center px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-semibold border shadow-sm ${styles}`}
    >
      {status}
    </span>
  );
}

export default function ProductCard({
  product,
  role = ROLES.DISTRIBUTOR,
  cartQuantity = 0,
  viewMode = 'grid',
  currency = 'INR',
  onViewDetails,
  onAddToOrder,
  onUpdateCartQty,
  onRemoveFromCart,
  onEdit,
  onDelete,
}) {
  const [qty, setQty] = useState(QTY_STEP);
  const mediaRef = useRef(null);

  useEffect(() => {
    setQty(QTY_STEP);
  }, [product.id]);

  useEffect(() => {
    if (cartQuantity === 0) {
      setQty(QTY_STEP);
    }
  }, [cartQuantity]);

  const isAdmin = role === ROLES.ADMIN;
  const isInactive = product.active === false;
  const inCart = !isAdmin && cartQuantity > 0;

  const handleDecreaseCart = () => {
    if (cartQuantity <= QTY_STEP) {
      if (onRemoveFromCart) onRemoveFromCart(product.id);
    } else if (onUpdateCartQty) {
      onUpdateCartQty(product.id, cartQuantity - QTY_STEP);
    }
  };

  const handleAdd20 = () => {
    if (onAddToOrder) {
      onAddToOrder(product, QTY_STEP, mediaRef.current);
    }
  };

  const renderRoleActions = () => {
    if (isAdmin) {
      return (
        <div className="flex items-center gap-1.5 sm:gap-2 w-full">
          <button
            type="button"
            onClick={() => onEdit && onEdit(product)}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-1 px-1.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border border-navy-200 dark:border-navy-700 bg-softblue-50 dark:bg-navy-900/40 text-navy-900 dark:text-softblue-200 hover:bg-softblue-100 transition-colors"
          >
            <Pencil className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete && onDelete(product)}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-1 px-1.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>Delete</span>
          </button>
        </div>
      );
    }

    if (inCart) {
      return (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2 w-full">
          <div className="inline-flex items-center justify-between sm:justify-center rounded-xl border-2 border-emerald-500/80 bg-emerald-50/70 dark:bg-emerald-950/30 shrink-0">
            <button
              type="button"
              onClick={handleDecreaseCart}
              className="p-1.5 sm:p-2 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-l-lg"
              aria-label={`Decrease ${product.name} cart quantity by 20`}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="min-w-[36px] px-1 text-center text-xs font-extrabold text-emerald-800 dark:text-emerald-200 tabular-nums">
              {cartQuantity}
            </span>
            <button
              type="button"
              onClick={handleAdd20}
              className="p-1.5 sm:p-2 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-r-lg"
              aria-label={`Increase ${product.name} cart quantity by 20`}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={isInactive}
            onClick={handleAdd20}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors whitespace-nowrap"
          >
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
            <span>Add</span>
          </button>
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2 w-full">
        <div className="inline-flex items-center justify-between sm:justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 shrink-0">
          <button
            type="button"
            disabled={isInactive || qty <= QTY_STEP}
            onClick={() => setQty((q) => Math.max(QTY_STEP, q - QTY_STEP))}
            className="p-1.5 sm:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 rounded-l-xl disabled:opacity-40"
            aria-label={`Decrease ${product.name} quantity by 20`}
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <input
            type="number"
            min={QTY_STEP}
            step={QTY_STEP}
            value={qty}
            disabled={isInactive}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              setQty(Number.isFinite(val) && val > 0 ? val : QTY_STEP);
            }}
            aria-label={`${product.name} quantity`}
            className="w-10 text-center text-xs font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none tabular-nums"
          />
          <button
            type="button"
            disabled={isInactive}
            onClick={() => setQty((q) => q + QTY_STEP)}
            className="p-1.5 sm:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 rounded-r-xl disabled:opacity-40"
            aria-label={`Increase ${product.name} quantity by 20`}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          disabled={isInactive}
          onClick={() => {
            const amount = qty > 0 ? qty : QTY_STEP;
            onAddToOrder && onAddToOrder(product, amount, mediaRef.current);
          }}
          className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-navy-900 hover:bg-navy-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white shadow-sm transition-colors whitespace-nowrap"
        >
          <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
          <span>{isInactive ? 'Inactive' : 'Add'}</span>
        </button>
      </div>
    );
  };

  if (viewMode === 'list') {
    return (
      <div
        className={`bg-white dark:bg-slate-900 rounded-2xl border p-4 shadow-card hover:shadow-card-hover transition-all flex flex-col sm:flex-row sm:items-center gap-4 ${
          inCart
            ? 'border-emerald-500 ring-1 ring-emerald-500/40'
            : isInactive
            ? 'border-slate-200/60 dark:border-slate-800/60 opacity-75'
            : 'border-slate-200/80 dark:border-slate-800'
        }`}
      >
        <button
          ref={mediaRef}
          type="button"
          onClick={() => onViewDetails(product)}
          className="text-left shrink-0 focus:outline-none"
          aria-label={`View ${product.name} details`}
        >
          <ProductMedia
            product={product}
            className="w-full sm:w-28 h-28 sm:h-24"
          />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className="text-left group"
            >
              <span className="inline-block px-2 py-0.5 rounded-md bg-softblue-50 dark:bg-navy-900/50 text-[10px] font-bold uppercase tracking-wider text-navy-700 dark:text-softblue-300">
                {product.category}
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-navy-700 dark:group-hover:text-softblue-300 mt-1">
                {product.name}
              </h3>
            </button>
            <AvailabilityBadge status={product.availability} />
          </div>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-lg font-extrabold text-navy-900 dark:text-white tabular-nums">
                {formatCurrency(product.pricePerUnit, currency)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                / {product.unit}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                • Stock: {Number(product.availableStock || 0).toLocaleString('en-IN')} {product.unit}
              </span>
            </div>

            <div className="sm:w-72">{renderRoleActions()}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`group bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border overflow-hidden shadow-card hover:shadow-card-hover transition-all flex flex-col min-w-0 ${
        inCart
          ? 'border-emerald-500 ring-2 ring-emerald-500/30'
          : isInactive
          ? 'border-slate-200/60 dark:border-slate-800/60 opacity-80'
          : 'border-slate-200/90 dark:border-slate-800 hover:border-navy-200'
      }`}
    >
      <button
        ref={mediaRef}
        type="button"
        onClick={() => onViewDetails(product)}
        className="relative text-left w-full focus:outline-none overflow-hidden"
        aria-label={`View ${product.name} details`}
      >
        <ProductMedia
          product={product}
          className="w-full h-28 sm:h-44 rounded-none border-0 border-b border-slate-100 dark:border-slate-800 group-hover:scale-[1.02] transition-transform duration-300"
        />
        <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 flex items-center gap-1 flex-wrap max-w-[90%]">
          <AvailabilityBadge status={product.availability} />
          {isInactive && (
            <span className="px-1.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-semibold bg-slate-800/90 text-white">
              Inactive
            </span>
          )}
        </div>
        {inCart && (
          <div className="absolute bottom-1.5 right-1.5 sm:bottom-auto sm:top-2.5 sm:right-2.5 px-2 py-0.5 sm:py-1 rounded-full bg-emerald-600 text-white text-[9px] sm:text-[11px] font-bold shadow-sm tabular-nums">
            In Cart: {cartQuantity}
          </div>
        )}
      </button>

      <div className="p-2.5 sm:p-4 flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between gap-1.5">
          <span className="inline-block px-1.5 sm:px-2 py-0.5 rounded-md bg-softblue-50 dark:bg-navy-900/50 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-navy-700 dark:text-softblue-300 truncate max-w-full">
            {product.category}
          </span>
          <span className="hidden sm:inline text-[11px] font-medium text-slate-400 shrink-0">
            Per {product.unit}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onViewDetails(product)}
          className="text-left mt-1.5 sm:mt-2"
        >
          <h3 className="text-xs sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-navy-700 dark:group-hover:text-softblue-300 leading-snug line-clamp-2 min-h-[2rem] sm:min-h-[2.75rem]">
            {product.name}
          </h3>
        </button>

        <div className="mt-1.5 sm:mt-2.5 flex items-baseline justify-between gap-1">
          <p className="text-sm sm:text-xl font-extrabold text-navy-900 dark:text-white tabular-nums truncate">
            {formatCurrency(product.pricePerUnit, currency)}
            <span className="text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 ml-0.5">
              /{product.unit}
            </span>
          </p>
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="text-[10px] sm:text-xs text-navy-700 dark:text-softblue-300 font-semibold hover:underline shrink-0"
          >
            Details
          </button>
        </div>

        <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 mb-2 sm:mb-3 truncate">
          Stock: {Number(product.availableStock || 0).toLocaleString('en-IN')} {product.unit}
        </p>

        <div className="mt-auto pt-2 sm:pt-3 border-t border-slate-100 dark:border-slate-800">
          {renderRoleActions()}
        </div>
      </div>
    </div>
  );
}
