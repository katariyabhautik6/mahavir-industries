import { ORDER_STATUSES, ORDER_STATUS_CONFIG } from './constants.js';

/**
 * Computes all dashboard and analytics metrics strictly from LocalStorage orders
 * and products — never hardcoded.
 */
export function computeOrderMetrics(orders = [], products = []) {
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const acceptedOrders = orders.filter((o) => o.status === 'Accepted').length;
  const rejectedOrders = orders.filter((o) => o.status === 'Rejected').length;
  const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;

  const paidOrders = orders.filter(
    (o) => o.status === 'Accepted' && o.paymentStatus === 'Paid'
  ).length;
  const unpaidOrders = orders.filter(
    (o) => o.status === 'Accepted' && o.paymentStatus !== 'Paid'
  ).length;
  const completedOrders = paidOrders;

  const billableOrders = orders.filter(
    (o) => o.status !== 'Cancelled' && o.status !== 'Rejected'
  );

  const getOrderValue = (order) =>
    Number(order.grandTotal !== undefined ? order.grandTotal : order.totalAmount) || 0;

  const totalOrderValue = billableOrders.reduce(
    (sum, order) => sum + getOrderValue(order),
    0
  );

  const paidOrderValue = orders
    .filter((o) => o.status === 'Accepted' && o.paymentStatus === 'Paid')
    .reduce((sum, order) => sum + getOrderValue(order), 0);

  const unpaidDueValue = orders
    .filter((o) => o.status === 'Accepted' && o.paymentStatus !== 'Paid')
    .reduce((sum, order) => sum + getOrderValue(order), 0);

  // Monthly aggregation sorted chronologically
  const monthMap = new Map();
  billableOrders.forEach((order) => {
    const d = new Date(order.date);
    if (Number.isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    if (!monthMap.has(key)) {
      monthMap.set(key, { key, month: label, orders: 0, value: 0 });
    }
    const entry = monthMap.get(key);
    entry.orders += 1;
    entry.value += getOrderValue(order);
  });

  const monthlyOrders = Array.from(monthMap.values()).sort((a, b) =>
    a.key.localeCompare(b.key)
  );

  const allStatusStats = ORDER_STATUSES.map((status) => {
    const matching = orders.filter((o) => o.status === status);
    const count = matching.length;
    const value = matching.reduce((s, o) => s + getOrderValue(o), 0);
    return {
      status,
      count,
      value,
      percentage: totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0,
      color: ORDER_STATUS_CONFIG[status]?.chartColor || '#64748B',
    };
  });

  // Product-wise aggregation
  const productMap = new Map();
  billableOrders.forEach((order) => {
    (order.items || []).forEach((item) => {
      const pid = item.productId || item.productName;
      if (!productMap.has(pid)) {
        const productMeta = products.find((p) => p.id === item.productId);
        productMap.set(pid, {
          productId: pid,
          name: productMeta?.name || item.productName || 'Unknown Product',
          category: productMeta?.category || item.category || 'Detergent',
          unit: item.unit || productMeta?.unit || 'Unit',
          totalQuantity: 0,
          orderCount: 0,
          totalValue: 0,
        });
      }
      const entry = productMap.get(pid);
      entry.totalQuantity += Number(item.quantity) || 0;
      entry.orderCount += 1;
      entry.totalValue += Number(item.total) || 0;
    });
  });

  const productWiseOrders = Array.from(productMap.values()).sort(
    (a, b) => b.totalValue - a.totalValue
  );

  const recentOrders = [...orders].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return {
    totalOrders,
    pendingOrders,
    acceptedOrders,
    paidOrders,
    unpaidOrders,
    completedOrders,
    rejectedOrders,
    cancelledOrders,
    totalOrderValue,
    paidOrderValue,
    unpaidDueValue,
    monthlyOrders,
    allStatusStats,
    productWiseOrders,
    recentOrders,
  };
}
