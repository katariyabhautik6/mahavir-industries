import React, { useMemo } from 'react';
import {
  CheckCircle2,
  IndianRupee,
  Package,
  ShoppingCart,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { computeOrderMetrics } from '../utils/analytics';
import { formatCurrency } from '../utils/formatters';
import StatCard from '../components/dashboard/StatCard';

export default function AnalyticsPage() {
  const { orders, products, settings } = useApp();
  const currency = settings?.currency || 'INR';

  const metrics = useMemo(
    () => computeOrderMetrics(orders, products),
    [orders, products]
  );

  const avgOrderValue =
    metrics.totalOrders > 0
      ? Math.round(metrics.totalOrderValue / metrics.totalOrders)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Order Summary & Analytics
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Summary statistics calculated from your saved orders.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Orders"
          value={metrics.totalOrders}
          subtitle={`${metrics.pendingOrders} pending`}
          icon={ShoppingCart}
          tone="navy"
        />
        <StatCard
          title="Total Order Value"
          value={formatCurrency(metrics.totalOrderValue, currency)}
          subtitle={`Avg ${formatCurrency(avgOrderValue, currency)} / order`}
          icon={IndianRupee}
          tone="emerald"
        />
        <StatCard
          title="Paid Orders"
          value={metrics.paidOrders}
          subtitle={`${metrics.unpaidOrders} awaiting payment`}
          icon={CheckCircle2}
          tone="sky"
        />
        <StatCard
          title="Products Ordered"
          value={metrics.productWiseOrders.length}
          subtitle={`Out of ${products.length} products`}
          icon={Package}
          tone="indigo"
        />
      </div>

      {/* Clean Breakdowns (No duplicate charts — single simple graph lives on Dashboard) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Product-wise Summary */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Most Ordered Products
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Total quantity and spend per detergent SKU
            </p>
          </div>

          {metrics.productWiseOrders.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No product order data yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
              {metrics.productWiseOrders.map((item) => (
                <div
                  key={item.productId}
                  className="py-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.totalQuantity.toLocaleString('en-IN')} {item.unit} •{' '}
                      {item.orderCount} order(s)
                    </p>
                  </div>
                  <span className="font-bold text-navy-900 dark:text-softblue-300 shrink-0">
                    {formatCurrency(item.totalValue, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Statistics */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Order Status Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Order counts by status
            </p>
          </div>

          <div className="space-y-3">
            {metrics.allStatusStats.map((st) => (
              <div key={st.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {st.status}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {st.count} ({st.percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${st.percentage}%`,
                      backgroundColor: st.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
