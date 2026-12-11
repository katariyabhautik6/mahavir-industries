import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Eye,
  Pencil,
  Printer,
  Search,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { ORDER_STATUSES, PAYMENT_STATUSES, ROLES } from '../utils/constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatusBadge from '../components/common/StatusBadge';
import PaymentBadge from '../components/common/PaymentBadge';
import EditOrderModal from '../components/orders/EditOrderModal';
import RejectOrderModal from '../components/orders/RejectOrderModal';
import PaymentModal from '../components/orders/PaymentModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';

export default function OrdersPage() {
  const {
    currentRole,
    visibleOrders: orders,
    settings,
    acceptOrder,
    rejectOrder,
    payOrder,
    editPendingOrder,
    cancelPendingOrder,
  } = useApp();

  const navigate = useNavigate();
  const currency = settings?.currency || 'INR';
  const isAdmin = currentRole === ROLES.ADMIN;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  const [editingOrder, setEditingOrder] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [rejectingOrder, setRejectingOrder] = useState(null);
  const [payingOrder, setPayingOrder] = useState(null);

  const statusCounts = useMemo(() => {
    const counts = { All: orders.length };
    ORDER_STATUSES.forEach((st) => {
      counts[st] = orders.filter((o) => o.status === st).length;
    });
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'All' || order.status === statusFilter;
      const orderPay = order.paymentStatus === 'Paid' ? 'Paid' : 'Unpaid';
      const matchesPayment =
        paymentFilter === 'All' || orderPay === paymentFilter;
      const orderTime = new Date(order.date).getTime();
      const matchesFrom =
        !dateFrom || orderTime >= new Date(`${dateFrom}T00:00:00`).getTime();
      const itemMatch = (order.items || []).some((item) =>
        item.productName.toLowerCase().includes(q)
      );
      const distMatch = (order.distributorName || '').toLowerCase().includes(q);
      const matchesSearch =
        !q || order.id.toLowerCase().includes(q) || itemMatch || distMatch;

      return matchesStatus && matchesPayment && matchesFrom && matchesSearch;
    });

    return [...list].sort((a, b) => {
      const ta = new Date(a.date).getTime();
      const tb = new Date(b.date).getTime();
      return sortOrder === 'oldest' ? ta - tb : tb - ta;
    });
  }, [orders, search, statusFilter, paymentFilter, dateFrom, sortOrder]);

  const summarizeProducts = (items = []) => {
    if (items.length === 0) return 'No items';
    if (items.length === 1) return items[0].productName;
    return `${items[0].productName} +${items.length - 1} more`;
  };

  const totalUnits = (items = []) =>
    items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const getGrandTotal = (order) =>
    order.grandTotal !== undefined ? order.grandTotal : order.totalAmount || 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {isAdmin ? 'Admin Order Requests' : 'My Orders & Payments'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? `Review distributor order requests, Accept or Reject with reason, and track Paid / Unpaid status (${orders.length} total).`
              : `Track order approvals, pay approved orders, and download invoices (${orders.length} total).`}
          </p>
        </div>

        {!isAdmin && (
          <Link
            to="/products"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            Order Products
          </Link>
        )}
      </div>

      {/* Search, Payment Status, Date & Approval Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-card space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID, distributor, or product..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy-500"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              aria-label="Filter by payment status"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200"
            >
              <option value="All">All Payments</option>
              {PAYMENT_STATUSES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Filter from date"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort orders"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 max-w-full">
          {['All', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-navy-900 text-white dark:bg-navy-700'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-softblue-50'
              }`}
            >
              {st} ({statusCounts[st] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {/* Orders Display */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders match your criteria"
          description={
            isAdmin
              ? 'Incoming distributor orders will appear here for approval.'
              : 'Browse products and add items to place an order.'
          }
          action={
            !isAdmin && (
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
              >
                <ShoppingBag className="w-4 h-4" />
                Browse Products
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Order ID</th>
                    <th className="py-3.5 px-4 font-semibold">Distributor</th>
                    <th className="py-3.5 px-4 font-semibold">Products</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Total</th>
                    <th className="py-3.5 px-4 font-semibold">Approval</th>
                    <th className="py-3.5 px-4 font-semibold">Payment</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredOrders.map((order) => {
                    const isPending = order.status === 'Pending';
                    const canPay =
                      !isAdmin &&
                      order.status === 'Accepted' &&
                      order.paymentStatus !== 'Paid';

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Link
                            to={`/orders/${order.id}`}
                            className="font-bold text-navy-900 dark:text-softblue-300 hover:underline block"
                          >
                            {order.id}
                          </Link>
                          <span className="text-[11px] text-slate-400">
                            {formatDate(order.date)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 whitespace-nowrap font-medium">
                          {order.distributorName || 'Distributor'}
                        </td>
                        <td className="py-3.5 px-4 max-w-[230px]">
                          <p className="text-slate-700 dark:text-slate-200 truncate">
                            {summarizeProducts(order.items)}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {totalUnits(order.items).toLocaleString('en-IN')} units
                          </p>
                          {order.status === 'Rejected' && order.rejectionReason && (
                            <p className="text-[11px] text-rose-600 dark:text-rose-400 truncate mt-0.5">
                              Reason: {order.rejectionReason}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {formatCurrency(getGrandTotal(order), currency)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <PaymentBadge
                            paymentStatus={order.paymentStatus}
                            paymentMethod={order.paymentMethod}
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {isAdmin && isPending && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => acceptOrder(order.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRejectingOrder(order)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  Reject
                                </button>
                              </>
                            )}

                            {canPay && (
                              <button
                                type="button"
                                onClick={() => setPayingOrder(order)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                Pay Now
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => navigate(`/orders/${order.id}`)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-softblue-50 dark:bg-slate-800 text-navy-900 dark:text-softblue-300 hover:bg-softblue-100"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Details
                            </button>

                            <button
                              type="button"
                              onClick={() => navigate(`/orders/${order.id}?print=1`)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-navy-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                              title="Print Invoice"
                            >
                              <Printer className="w-4 h-4" />
                            </button>

                            {!isAdmin && isPending && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setEditingOrder(order)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-navy-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                                  title="Edit Pending Order"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancellingOrder(order)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                  title="Cancel Pending Order"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="md:hidden space-y-3.5">
            {filteredOrders.map((order) => {
              const isPending = order.status === 'Pending';
              const canPay =
                !isAdmin &&
                order.status === 'Accepted' &&
                order.paymentStatus !== 'Paid';

              return (
                <div
                  key={order.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-card space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/orders/${order.id}`}
                        className="text-sm font-bold text-navy-900 dark:text-softblue-300"
                      >
                        {order.id}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {order.distributorName || 'Distributor'} • {formatDate(order.date)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <StatusBadge status={order.status} />
                      <PaymentBadge
                        paymentStatus={order.paymentStatus}
                        paymentMethod={order.paymentMethod}
                      />
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {summarizeProducts(order.items)} •{' '}
                    {totalUnits(order.items).toLocaleString('en-IN')} units
                  </p>

                  {order.status === 'Rejected' && order.rejectionReason && (
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300">
                      <strong>Rejection Reason:</strong> {order.rejectionReason}
                    </div>
                  )}

                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-bold text-slate-900 dark:text-white">
                      {formatCurrency(getGrandTotal(order), currency)}
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {isAdmin && isPending && (
                        <>
                          <button
                            type="button"
                            onClick={() => acceptOrder(order.id)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectingOrder(order)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      )}

                      {canPay && (
                        <button
                          type="button"
                          onClick={() => setPayingOrder(order)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          Pay Now
                        </button>
                      )}

                      {!isAdmin && isPending && (
                        <>
                          <button
                            type="button"
                            onClick={() => setEditingOrder(order)}
                            className="p-2 rounded-xl text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-200"
                            aria-label={`Edit ${order.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancellingOrder(order)}
                            className="p-2 rounded-xl text-rose-600 bg-rose-50 dark:bg-rose-950/40"
                            aria-label={`Cancel ${order.id}`}
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => navigate(`/orders/${order.id}`)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-navy-900 text-white"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <EditOrderModal
        order={editingOrder}
        isOpen={Boolean(editingOrder)}
        onClose={() => setEditingOrder(null)}
        onSave={(updates) => editingOrder && editPendingOrder(editingOrder.id, updates)}
      />

      <RejectOrderModal
        order={rejectingOrder}
        isOpen={Boolean(rejectingOrder)}
        onClose={() => setRejectingOrder(null)}
        onConfirm={rejectOrder}
      />

      <PaymentModal
        order={payingOrder}
        currency={currency}
        isOpen={Boolean(payingOrder)}
        onClose={() => setPayingOrder(null)}
        onConfirmPayment={payOrder}
      />

      <ConfirmDialog
        isOpen={Boolean(cancellingOrder)}
        onClose={() => setCancellingOrder(null)}
        onConfirm={() => {
          if (cancellingOrder) {
            cancelPendingOrder(cancellingOrder.id, 'Cancelled by Distributor');
          }
        }}
        title="Cancel Pending Order"
        message={`Are you sure you want to cancel order "${cancellingOrder?.id}"? Cancelled order records remain in history.`}
        confirmText="Cancel Order"
      />
    </div>
  );
}
