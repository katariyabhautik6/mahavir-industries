import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  IndianRupee,
  Package,
  Plus,
  ShoppingCart,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { ROLES } from '../utils/constants';
import { computeOrderMetrics } from '../utils/analytics';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatCard from '../components/dashboard/StatCard';
import { MonthlyOrdersChart } from '../components/dashboard/DashboardCharts';
import StatusBadge from '../components/common/StatusBadge';
import PaymentBadge from '../components/common/PaymentBadge';
import ProductMedia from '../components/common/ProductMedia';
import BrandMark from '../components/common/BrandMark';
import RejectOrderModal from '../components/orders/RejectOrderModal';
import PaymentModal from '../components/orders/PaymentModal';
import DistributorModal from '../components/common/DistributorModal';

export default function DashboardPage() {
  const {
    currentRole,
    activeDistributorName,
    visibleOrders: orders,
    products,
    companyProfile,
    settings,
    addToCart,
    triggerFlyToCart,
    acceptOrder,
    rejectOrder,
    payOrder,
    cartTotalUnits,
    openCartDrawer,
  } = useApp();

  const currency = settings?.currency || 'INR';
  const isAdmin = currentRole === ROLES.ADMIN;

  const [rejectingOrder, setRejectingOrder] = useState(null);
  const [payingOrder, setPayingOrder] = useState(null);
  const [distModalOpen, setDistModalOpen] = useState(false);

  const metrics = useMemo(
    () => computeOrderMetrics(orders, products),
    [orders, products]
  );

  const pendingApprovals = useMemo(
    () => orders.filter((o) => o.status === 'Pending').slice(0, 4),
    [orders]
  );

  const unpaidAccepted = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'Accepted' && o.paymentStatus !== 'Paid')
        .slice(0, 4),
    [orders]
  );

  const quickProducts = useMemo(() => {
    const active = products.filter((p) => p.active !== false);
    const lowOrOut = active.filter(
      (p) =>
        p.availability === 'Low Stock' ||
        p.availability === 'Out of Stock' ||
        Number(p.availableStock) <= Number(p.minOrderQty || 1) * 2
    );
    const rest = active.filter((p) => !lowOrOut.includes(p));
    return [...lowOrOut, ...rest].slice(0, 4);
  }, [products]);

  const getOrderTotal = (order) =>
    order.grandTotal !== undefined ? order.grandTotal : order.totalAmount || 0;

  return (
    <div className="space-y-5">
      {/* Royal Navy + Mahavir Crimson Welcome Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white rounded-2xl p-4 sm:p-6 shadow-card border-b-4 border-crimson-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 sm:gap-3.5 min-w-0">
          <div className="shrink-0 mt-0.5">
            <BrandMark size="sm" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  isAdmin
                    ? 'bg-crimson-600 text-white'
                    : 'bg-softblue-400/20 text-softblue-100 border border-softblue-300/30'
                }`}
              >
                {isAdmin ? 'Admin Control Panel' : activeDistributorName}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight truncate">
              {companyProfile?.companyName || 'Mahavir Industries'}
            </h2>
            <p className="text-xs sm:text-sm text-softblue-100/90 mt-1">
              {isAdmin
                ? 'Manage detergent catalogue, approve or reject orders, and monitor Cash / UPI / Online payments.'
                : 'Select detergent products from 0, send order requests, and pay once Admin approves.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap w-full sm:w-auto">
          {isAdmin ? (
            <>
              <Link
                to="/orders"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-navy-900 hover:bg-softblue-50 text-sm font-semibold shadow-sm transition-colors"
              >
                Review Requests ({metrics.pendingOrders})
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-softblue-200 hover:text-white px-2 py-2"
              >
                <Package className="w-4 h-4" />
                Manage Products
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-navy-900 hover:bg-softblue-50 text-sm font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                Order Products ({products.length})
              </Link>
              <button
                type="button"
                onClick={() => setDistModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-white/15 hover:bg-white/25 text-white px-3.5 py-2.5 rounded-xl transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Switch / + New
              </button>
              {cartTotalUnits > 0 && (
                <button
                  type="button"
                  onClick={openCartDrawer}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2.5 rounded-xl"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Cart ({cartTotalUnits})
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {/* 4 Clean Summary Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Total Orders"
          value={metrics.totalOrders}
          icon={ShoppingCart}
          tone="navy"
        />
        <StatCard
          title="Pending Approval"
          value={metrics.pendingOrders}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Paid Orders"
          value={metrics.paidOrders}
          subtitle={formatCurrency(metrics.paidOrderValue, currency)}
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          title={isAdmin ? 'Unpaid Orders' : 'Payment Due'}
          value={metrics.unpaidOrders}
          subtitle={formatCurrency(metrics.unpaidDueValue, currency)}
          icon={isAdmin ? AlertCircle : IndianRupee}
          tone="indigo"
        />
      </section>

      {/* Admin: Pending Order Requests Strip */}
      {isAdmin && pendingApprovals.length > 0 && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-amber-200/80 dark:border-amber-800/50 p-4 sm:p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Pending Order Requests ({metrics.pendingOrders})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Accept or reject with a specific reason
              </p>
            </div>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-navy-700 dark:text-softblue-300 hover:underline"
            >
              All Requests
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {pendingApprovals.map((order) => (
              <div
                key={order.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      to={`/orders/${order.id}`}
                      className="text-sm font-bold text-navy-900 dark:text-softblue-300 hover:underline"
                    >
                      {order.id}
                    </Link>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {order.distributorName || 'Distributor'}
                    </span>
                    <PaymentBadge
                      paymentStatus={order.paymentStatus}
                      paymentMethod={order.paymentMethod}
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {order.items?.length || 0} item(s) •{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {formatCurrency(getOrderTotal(order), currency)}
                    </strong>{' '}
                    • {formatDate(order.date)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => acceptOrder(order.id)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectingOrder(order)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Distributor: Approved Orders Awaiting Payment */}
      {!isAdmin && unpaidAccepted.length > 0 && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/50 p-4 sm:p-5 shadow-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Approved Orders — Payment Due ({metrics.unpaidOrders})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Admin accepted these orders. Complete payment to mark them Paid.
              </p>
            </div>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-navy-700 dark:text-softblue-300 hover:underline"
            >
              My Orders
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {unpaidAccepted.map((order) => (
              <div
                key={order.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      to={`/orders/${order.id}`}
                      className="text-sm font-bold text-navy-900 dark:text-softblue-300 hover:underline"
                    >
                      {order.id}
                    </Link>
                    <StatusBadge status={order.status} />
                    <PaymentBadge
                      paymentStatus={order.paymentStatus}
                      paymentMethod={order.paymentMethod}
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Total Payable:{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {formatCurrency(getOrderTotal(order), currency)}
                    </strong>{' '}
                    • {formatDate(order.date)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setPayingOrder(order)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Pay Now
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Distributor Quick Order Strip */}
      {!isAdmin && quickProducts.length > 0 && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-card space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Quick Add to Order
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tap to add detergent items to your cart
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-navy-700 dark:text-softblue-300 hover:underline"
            >
              All {products.length} Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3">
            {quickProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 min-w-0"
              >
                <ProductMedia product={product} className="w-full h-24 sm:w-16 sm:h-16 shrink-0" />
                <div className="min-w-0 flex-1 flex flex-col">
                  <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 sm:truncate">
                    {product.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {formatCurrency(product.pricePerUnit, currency)} / {product.unit}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      const ok = addToCart(product, 20);
                      if (ok) triggerFlyToCart(e.currentTarget.closest('div.min-w-0')?.previousElementSibling || e.currentTarget, product, 20);
                    }}
                    className="mt-2 w-full sm:w-auto inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-[11px] font-semibold transition-colors"
                  >
                    <Plus className="w-3 h-3 shrink-0" />
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Single Simple Monthly Chart & Recent Orders */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6">
          <MonthlyOrdersChart data={metrics.monthlyOrders} currency={currency} />
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Orders
            </h3>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-navy-700 dark:text-softblue-300 hover:underline"
            >
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {metrics.recentOrders.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No orders yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {metrics.recentOrders.slice(0, 4).map((order) => (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {order.id}
                      </span>
                      <StatusBadge status={order.status} />
                      <PaymentBadge
                        paymentStatus={order.paymentStatus}
                        paymentMethod={order.paymentMethod}
                      />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                      {order.distributorName || 'Distributor'} • {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''} •{' '}
                      {formatDate(order.date)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white shrink-0">
                    {formatCurrency(getOrderTotal(order), currency)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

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

      <DistributorModal
        isOpen={distModalOpen}
        onClose={() => setDistModalOpen(false)}
      />
    </div>
  );
}
