import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  MapPin,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { PAYMENT_METHODS } from '../utils/constants';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import {
  calculateItemTotal,
  calculateOrderTotals,
  validateOrderItemQuantity,
} from '../utils/pricing';
import ProductMedia from '../components/common/ProductMedia';
import OrderTotalsSummary from '../components/orders/OrderTotalsSummary';
import EmptyState from '../components/common/EmptyState';
import DistributorModal from '../components/common/DistributorModal';

export default function CheckoutPage() {
  const {
    cart,
    products,
    activeDistributor,
    activeDistributorName,
    companyProfile,
    settings,
    createOrder,
    showToast,
  } = useApp();

  const [distModalOpen, setDistModalOpen] = useState(false);

  const currency = settings?.currency || 'INR';
  const stockTrackingEnabled = Boolean(settings?.stockTrackingEnabled);
  const pricingConfig = settings?.pricingConfig || {};

  const [deliveryAddress, setDeliveryAddress] = useState(
    () => companyProfile?.address || ''
  );
  const [requiredDeliveryDate, setRequiredDeliveryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [paymentNotes, setPaymentNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitLockRef = useRef(false);

  const totals = useMemo(
    () => calculateOrderTotals(cart, pricingConfig),
    [cart, pricingConfig]
  );

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const nextErrors = {};
    if (!deliveryAddress.trim()) {
      nextErrors.deliveryAddress = 'Delivery address is required.';
    }
    if (cart.length === 0) {
      nextErrors.cart = 'Your cart is empty.';
    }

    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      const check = validateOrderItemQuantity(
        product,
        item.quantity,
        stockTrackingEnabled
      );
      if (!check.valid) {
        nextErrors.cart = check.error;
        break;
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast(
        nextErrors.cart ||
          nextErrors.deliveryAddress ||
          'Please fix the highlighted checkout errors.',
        'error'
      );
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const created = createOrder({
        items: cart,
        deliveryAddress,
        requiredDeliveryDate,
        notes,
        paymentMethod,
        paymentNotes,
        pricingConfig,
      });
      setConfirmedOrder(created);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-xl mx-auto py-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 p-6 sm:p-8 shadow-card text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60">
              Status: {confirmedOrder.status} • {confirmedOrder.paymentStatus || 'Unpaid'}
            </span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-3">
              Order Request Sent to Admin
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Once Admin accepts your request, you can complete payment from My Orders.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 text-sm">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Order ID</p>
              <p className="font-bold text-navy-900 dark:text-softblue-300">
                {confirmedOrder.id}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Order Date</p>
              <p className="font-semibold text-slate-900 dark:text-white">
                {formatDateTime(confirmedOrder.date)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Products</p>
              <p className="font-semibold text-slate-900 dark:text-white">
                {confirmedOrder.items?.length || 0} item(s)
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Grand Total</p>
              <p className="font-bold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(confirmedOrder.grandTotal, currency)}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to={`/orders/${confirmedOrder.id}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm"
            >
              <FileText className="w-4 h-4" />
              View Invoice
            </Link>
            <Link
              to="/orders"
              className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              My Orders
            </Link>
            <Link
              to="/products"
              className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-navy-700 dark:text-softblue-300 hover:underline"
            >
              Order More
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <EmptyState
          icon={ShoppingBag}
          title="No items in cart"
          description="Add detergent products from the catalogue before checking out."
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
            >
              Browse Products
            </Link>
          }
        />
      </div>
    );
  }

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy-500';

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 dark:text-softblue-300 hover:underline mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Products
        </Link>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Review & Confirm Order
        </h2>
      </div>

      <form onSubmit={handleConfirmOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          {/* Distributor Details */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Store className="w-4 h-4 text-navy-700 dark:text-softblue-300" />
                Distributor Details
              </h3>
              <button
                type="button"
                onClick={() => setDistModalOpen(true)}
                className="text-xs font-semibold text-navy-700 dark:text-softblue-300 hover:underline"
              >
                Switch / + New Distributor
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Distributor</p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {activeDistributorName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Contact & Phone</p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {activeDistributor?.contactPerson || companyProfile?.contactPerson} •{' '}
                  {activeDistributor?.phone || companyProfile?.phone}
                </p>
              </div>
            </div>
          </section>

          {/* Order Items */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-navy-700 dark:text-softblue-300" />
                Order Items ({cart.length})
              </h3>
              <Link
                to="/products"
                className="text-xs font-semibold text-navy-700 dark:text-softblue-300 hover:underline"
              >
                Add More Products
              </Link>
            </div>

            {errors.cart && (
              <p className="text-xs font-medium text-rose-600">{errors.cart}</p>
            )}

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                const lineTotal = calculateItemTotal(item.quantity, item.unitPrice);
                return (
                  <div
                    key={item.productId}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ProductMedia
                        product={product || item}
                        className="w-12 h-12 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {item.productName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.quantity} {item.unit} × {formatCurrency(item.unitPrice, currency)}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white shrink-0">
                      {formatCurrency(lineTotal, currency)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Delivery & Payment */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-navy-700 dark:text-softblue-300" />
              Delivery & Payment Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    setErrors((prev) => ({ ...prev, deliveryAddress: undefined }));
                  }}
                  placeholder="Enter shop or workshop delivery address..."
                  className={inputClass}
                />
                {errors.deliveryAddress && (
                  <p className="text-xs text-rose-600 mt-1">{errors.deliveryAddress}</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Required Delivery Date
                </label>
                <input
                  type="date"
                  value={requiredDeliveryDate}
                  onChange={(e) => setRequiredDeliveryDate(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  <CreditCard className="w-3.5 h-3.5" />
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className={inputClass}
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Order Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional instructions..."
                  className={inputClass}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Order Totals & Confirm Button */}
        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-4 lg:sticky lg:top-24">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Order Calculation
            </h3>

            <OrderTotalsSummary totals={totals} currency={currency} />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:bg-slate-400 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isSubmitting ? 'Confirming...' : 'Confirm Order'}
            </button>
          </div>
        </div>
      </form>

      <DistributorModal
        isOpen={distModalOpen}
        onClose={() => setDistModalOpen(false)}
      />
    </div>
  );
}
