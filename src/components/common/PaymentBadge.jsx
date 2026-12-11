import React from 'react';
import { PAYMENT_MODE_LABELS, PAYMENT_STATUS_CONFIG } from '../../utils/constants';

export default function PaymentBadge({ paymentStatus = 'Unpaid', paymentMethod = '' }) {
  const normalized = paymentStatus === 'Paid' ? 'Paid' : 'Unpaid';
  const cfg = PAYMENT_STATUS_CONFIG[normalized];
  const modeLabel =
    normalized === 'Paid' && paymentMethod
      ? PAYMENT_MODE_LABELS[paymentMethod] || paymentMethod
      : '';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {modeLabel ? `Paid • ${modeLabel}` : normalized}
    </span>
  );
}
