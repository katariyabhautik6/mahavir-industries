import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Pencil,
  Printer,
  XCircle,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { ROLES } from '../utils/constants';
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatters';
import StatusBadge from '../components/common/StatusBadge';
import PaymentBadge from '../components/common/PaymentBadge';
import BrandMark from '../components/common/BrandMark';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import EditOrderModal from '../components/orders/EditOrderModal';
import RejectOrderModal from '../components/orders/RejectOrderModal';
import PaymentModal from '../components/orders/PaymentModal';
import OrderTrackingTimeline from '../components/orders/OrderTrackingTimeline';

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    currentRole,
    orders,
    companyProfile,
    settings,
    acceptOrder,
    rejectOrder,
    payOrder,
    editPendingOrder,
    cancelPendingOrder,
  } = useApp();

  const currency = settings?.currency || 'INR';
  const isAdmin = currentRole === ROLES.ADMIN;

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get('print') === '1') {
      const timer = window.setTimeout(() => window.print(), 250);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [searchParams]);

  const order = useMemo(
    () => orders.find((o) => o.id === orderId) || null,
    [orders, orderId]
  );

  if (!order) {
    return (
      <div className="max-w-xl mx-auto py-10">
        <EmptyState
          icon={FileText}
          title="Order not found"
          description={`Could not locate order "${orderId}".`}
          action={
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Orders
            </Link>
          }
        />
      </div>
    );
  }

  const company = order.companySnapshot || companyProfile || {};
  const isPending = order.status === 'Pending';
  const canPay =
    !isAdmin && order.status === 'Accepted' && order.paymentStatus !== 'Paid';

  const subtotal =
    order.subtotal !== undefined ? order.subtotal : order.totalAmount || 0;
  const discount = Number(order.discount) || 0;
  const tax = Number(order.tax) || 0;
  const grandTotal =
    order.grandTotal !== undefined ? order.grandTotal : order.totalAmount || 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 dark:text-softblue-300 hover:underline self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          {isAdmin ? 'Back to Order Requests' : 'Back to My Orders'}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && isPending && (
            <>
              <button
                type="button"
                onClick={() => acceptOrder(order.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                Accept Order
              </button>
              <button
                type="button"
                onClick={() => setRejectModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold shadow-sm"
              >
                <XCircle className="w-4 h-4" />
                Reject Order
              </button>
            </>
          )}

          {canPay && (
            <button
              type="button"
              onClick={() => setPaymentModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm"
            >
              <CreditCard className="w-4 h-4" />
              Pay Now ({formatCurrency(grandTotal, currency)})
            </button>
          )}

          {!isAdmin && isPending && (
            <>
              <button
                type="button"
                onClick={() => setEditModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
              >
                <Pencil className="w-4 h-4" />
                Edit Order
              </button>
              <button
                type="button"
                onClick={() => setCancelConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs sm:text-sm font-semibold hover:bg-rose-100"
              >
                <XCircle className="w-4 h-4" />
                Cancel Order
              </button>
            </>
          )}

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-semibold shadow-sm"
          >
            <Download className="w-4 h-4" />
            Save PDF
          </button>
        </div>
      </div>

      <div className="no-print">
        <OrderTrackingTimeline order={order} />
      </div>

      {/* Printable Invoice Sheet */}
      <article className="print-invoice bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-start gap-3.5">
            <BrandMark size="md" />
            <div>
              <h1 className="text-xl font-bold text-navy-900 dark:text-white">
                {company.companyName || 'Mahavir Industries'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-sm">
                {company.address}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {company.contactPerson} • {company.phone}
              </p>
            </div>
          </div>

          <div className="sm:text-right space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Order Invoice
            </p>
            <p className="text-lg font-bold text-navy-900 dark:text-softblue-300">
              {order.id}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Date: {formatDateTime(order.date)}
            </p>
            <div className="pt-1 flex sm:justify-end items-center gap-2 flex-wrap">
              <StatusBadge status={order.status} />
              <PaymentBadge
                paymentStatus={order.paymentStatus}
                paymentMethod={order.paymentMethod}
              />
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs sm:text-sm">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Distributor</p>
            <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
              {order.distributorName || 'Shree Ganesh Distributors'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Delivery Address</p>
            <p className="font-medium text-slate-900 dark:text-white mt-0.5">
              {order.deliveryAddress || company.address || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Required Date</p>
            <p className="font-medium text-slate-900 dark:text-white mt-0.5">
              {order.requiredDeliveryDate ? formatDate(order.requiredDeliveryDate) : 'Standard'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Payment</p>
            <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
              {order.paymentStatus === 'Paid'
                ? `Paid (${order.paymentMethod || 'UPI'})`
                : 'Unpaid'}
            </p>
            {order.paymentReference && (
              <p className="text-[11px] text-slate-500 mt-0.5">
                Ref: {order.paymentReference}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-navy-900 text-white">
                <tr>
                  <th className="py-3 px-4 font-semibold">#</th>
                  <th className="py-3 px-4 font-semibold">Product</th>
                  <th className="py-3 px-4 font-semibold text-right">Quantity</th>
                  <th className="py-3 px-4 font-semibold text-right">Unit Price</th>
                  <th className="py-3 px-4 font-semibold text-right">Item Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(order.items || []).map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`}>
                    <td className="py-3 px-4 text-slate-500">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {item.productName}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {Number(item.quantity).toLocaleString('en-IN')} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {formatCurrency(item.unitPrice, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatCurrency(item.total, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-2">
          <div className="md:col-span-7 text-xs sm:text-sm space-y-3">
            {order.notes && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Order Notes
                </p>
                <p className="text-slate-700 dark:text-slate-200">{order.notes}</p>
              </div>
            )}
            {order.paymentNotes && (
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-1">
                  Payment Notes
                </p>
                <p className="text-emerald-800 dark:text-emerald-200">{order.paymentNotes}</p>
              </div>
            )}
          </div>

          <div className="md:col-span-5 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Subtotal</span>
              <span className="font-semibold">{formatCurrency(subtotal, currency)}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Discount</span>
              <span className="font-medium">
                {discount > 0 ? `- ${formatCurrency(discount, currency)}` : formatCurrency(0, currency)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Tax {order.taxRate ? `(${order.taxRate}%)` : ''}</span>
              <span className="font-medium">{formatCurrency(tax, currency)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2.5 border-t border-slate-200 dark:border-slate-700">
              <span className="font-bold text-slate-900 dark:text-white">Grand Total</span>
              <span className="text-lg font-bold text-navy-900 dark:text-softblue-300">
                {formatCurrency(grandTotal, currency)}
              </span>
            </div>
          </div>
        </div>
      </article>

      <EditOrderModal
        order={order}
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={(updates) => editPendingOrder(order.id, updates)}
      />

      <RejectOrderModal
        order={order}
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        onConfirm={rejectOrder}
      />

      <PaymentModal
        order={order}
        currency={currency}
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        onConfirmPayment={payOrder}
      />

      <ConfirmDialog
        isOpen={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        onConfirm={() => cancelPendingOrder(order.id, 'Cancelled from Order Details')}
        title="Cancel Pending Order"
        message={`Are you sure you want to cancel order "${order.id}"? Its record will remain in Orders with status Cancelled.`}
        confirmText="Cancel Order"
      />
    </div>
  );
}
