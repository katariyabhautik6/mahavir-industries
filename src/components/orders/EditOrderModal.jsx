import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import { useApp } from '../../hooks/useApp';
import { PAYMENT_METHODS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import {
  calculateItemTotal,
  calculateOrderTotals,
  validateOrderItemQuantity,
} from '../../utils/pricing';
import OrderTotalsSummary from './OrderTotalsSummary';

export default function EditOrderModal({ order, isOpen, onClose, onSave }) {
  const { products, settings, showToast } = useApp();
  const currency = settings?.currency || 'INR';
  const stockTrackingEnabled = Boolean(settings?.stockTrackingEnabled);

  const [items, setItems] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [requiredDeliveryDate, setRequiredDeliveryDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [notes, setNotes] = useState('');
  const [addProductId, setAddProductId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (order && isOpen) {
      setItems((order.items || []).map((i) => ({ ...i })));
      setDeliveryAddress(order.deliveryAddress || '');
      setRequiredDeliveryDate(order.requiredDeliveryDate || '');
      setPaymentMethod(order.paymentMethod || PAYMENT_METHODS[0]);
      setNotes(order.notes || '');
      setAddProductId('');
      setErrorMsg('');
    }
  }, [order, isOpen]);

  const totals = useMemo(() => {
    const pricing = {
      discountEnabled: order?.discountEnabled ?? false,
      discountType: order?.discountType || 'percentage',
      discountValue: order?.discountValue || 0,
      taxEnabled: order?.taxEnabled ?? false,
      taxRate: order?.taxRate || 0,
    };
    return calculateOrderTotals(items, pricing);
  }, [items, order]);

  const addableProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.active !== false &&
          !items.some((i) => i.productId === p.id)
      ),
    [products, items]
  );

  if (!order) return null;

  const updateQty = (productId, nextQty) => {
    const qty = Math.max(1, Number(nextQty) || 1);
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: qty,
              total: calculateItemTotal(qty, item.unitPrice),
            }
          : item
      )
    );
  };

  const removeItem = (productId) => {
    if (items.length <= 1) {
      setErrorMsg('An order must contain at least one product. Cancel the order instead.');
      return;
    }
    setItems((prev) => prev.filter((item) => item.productId !== productId));
    setErrorMsg('');
  };

  const handleAddProduct = () => {
    if (!addProductId) return;
    const prod = products.find((p) => p.id === addProductId);
    if (!prod) return;
    const minQty = Math.max(1, Number(prod.minOrderQty) || 1);
    setItems((prev) => [
      ...prev,
      {
        productId: prod.id,
        sku: prod.sku,
        productName: prod.name,
        category: prod.category,
        unit: prod.unit,
        image: prod.image || '',
        illustrationType: prod.illustrationType,
        quantity: minQty,
        unitPrice: Number(prod.pricePerUnit),
        total: calculateItemTotal(minQty, prod.pricePerUnit),
      },
    ]);
    setAddProductId('');
    setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      setErrorMsg('Delivery address is required.');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Order must have at least one product.');
      return;
    }

    for (const item of items) {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        const check = validateOrderItemQuantity(
          prod,
          item.quantity,
          stockTrackingEnabled
        );
        if (!check.valid) {
          setErrorMsg(check.error);
          return;
        }
      } else if (!item.quantity || Number(item.quantity) <= 0) {
        setErrorMsg(`Invalid quantity for ${item.productName}.`);
        return;
      }
    }

    const ok = onSave({
      items,
      deliveryAddress: deliveryAddress.trim(),
      requiredDeliveryDate,
      paymentMethod,
      notes: notes.trim(),
    });
    if (ok !== false) {
      onClose();
    } else {
      showToast('Unable to update order.', 'error');
    }
  };

  const inputClass =
    'w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy-500';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Edit Order ${order.id}`}
      subtitle="Update quantities or delivery details while Pending"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Order Items
          </p>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-3">
            {items.map((item) => (
              <div
                key={item.productId}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.productName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatCurrency(item.unitPrice, currency)} / {item.unit}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2.5">
                  <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, Number(item.quantity) - 1)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateQty(item.productId, e.target.value)}
                      className="w-14 text-center text-xs font-semibold bg-transparent focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, Number(item.quantity) + 1)}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-xs sm:text-sm font-bold min-w-[75px] text-right">
                    {formatCurrency(
                      calculateItemTotal(item.quantity, item.unitPrice),
                      currency
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                    aria-label={`Remove ${item.productName}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {addableProducts.length > 0 && (
            <div className="flex gap-2 pt-1">
              <select
                value={addProductId}
                onChange={(e) => setAddProductId(e.target.value)}
                className={inputClass}
              >
                <option value="">+ Add another product...</option>
                {addableProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatCurrency(p.pricePerUnit, currency)}/{p.unit})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddProduct}
                disabled={!addProductId}
                className="px-4 py-2 rounded-xl bg-navy-900 disabled:bg-slate-300 text-white text-xs font-semibold shrink-0"
              >
                Add
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className={inputClass}
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Required Delivery Date
            </label>
            <input
              type="date"
              value={requiredDeliveryDate}
              onChange={(e) => setRequiredDeliveryDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Delivery Address *
            </label>
            <textarea
              rows={2}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Order Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <OrderTotalsSummary
            totals={totals}
            currency={currency}
            showSettingsLink={false}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800"
          >
            Save Changes
          </button>
        </div>
      </form>
    </Modal>
  );
}
