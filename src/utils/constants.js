export const ROLES = {
  ADMIN: 'admin',
  DISTRIBUTOR: 'distributor',
};

export const ORDER_STATUSES = [
  'Pending',
  'Accepted',
  'Rejected',
  'Cancelled',
];

export const PAYMENT_STATUSES = ['Unpaid', 'Paid'];

export const ORDER_STATUS_CONFIG = {
  Pending: {
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800/60',
    dot: 'bg-amber-500',
    chartColor: '#D97706',
  },
  Accepted: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
    chartColor: '#059669',
  },
  Rejected: {
    bg: 'bg-rose-50 dark:bg-rose-950/40',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-200 dark:border-rose-800/60',
    dot: 'bg-rose-500',
    chartColor: '#E11D48',
  },
  Cancelled: {
    bg: 'bg-slate-100 dark:bg-slate-800',
    text: 'text-slate-600 dark:text-slate-300',
    border: 'border-slate-300 dark:border-slate-700',
    dot: 'bg-slate-500',
    chartColor: '#64748B',
  },
};

export const PAYMENT_STATUS_CONFIG = {
  Paid: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800/60',
    dot: 'bg-emerald-500',
  },
  Unpaid: {
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800/60',
    dot: 'bg-amber-500',
  },
};

export const NOTIFICATION_TYPES = [
  'New Order Request',
  'Order Approved',
  'Order Rejected',
  'Payment Received',
  'Order Cancelled',
];

export const PRODUCT_CATEGORIES = [
  'Detergent Powder',
  'Detergent Cake',
  'Liquid Detergent',
  'Dishwash Liquid',
  'Dishwash Bar',
  'Washing Soap',
  'Toilet Soap',
];

export const PRODUCT_UNITS = ['KG', 'Litre', 'Piece', 'Box', 'Pack'];

export const AVAILABILITY_OPTIONS = ['In Stock', 'Low Stock', 'Out of Stock'];

export const PAYMENT_METHODS = [
  'UPI Payment',
  'Cash',
  'Online Payment',
  'Cheque',
];

export const PAYMENT_MODE_LABELS = {
  'UPI Payment': 'UPI',
  'UPI / GPay / PhonePe': 'UPI',
  Cash: 'Cash',
  'Online Payment': 'Online',
  'Bank Transfer (NEFT / RTGS)': 'Online',
  Cheque: 'Cheque',
};
