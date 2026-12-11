import React, { useEffect, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Globe,
  Smartphone,
} from 'lucide-react';
import Modal from '../common/Modal';
import { PAYMENT_METHODS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

const MODE_META = {
  'UPI Payment': { label: 'UPI Payment', sub: 'GPay / PhonePe / Paytm', icon: Smartphone },
  Cash: { label: 'Cash', sub: 'Cash on counter / collection', icon: Banknote },
  'Online Payment': { label: 'Online Payment', sub: 'NEFT / RTGS / NetBanking', icon: Globe },
  Cheque: { label: 'Cheque', sub: 'Bank cheque payment', icon: CreditCard },
};

export default function PaymentModal({
  order,
  currency = 'INR',
  isOpen,
  onClose,
  onConfirmPayment,
}) {
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  useEffect(() => {
    if (isOpen && order) {
      setPaymentMethod(
        PAYMENT_METHODS.includes(order.paymentMethod)
          ? order.paymentMethod
          : PAYMENT_METHODS[0]
      );
      setPaymentReference(order.paymentReference || '');
      setPaymentNotes('');
    }
  }, [isOpen, order]);

  if (!order) return null;

  const amount =
    order.grandTotal !== undefined ? order.grandTotal : order.totalAmount || 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = onConfirmPayment(order.id, {
      paymentMethod,
      paymentReference,
      paymentNotes,
    });
    if (ok !== false) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Pay for Order ${order.id}`}
      subtitle="Select Cash, UPI, Online Payment or Cheque"
      maxWidth="max-w-md"
      footer={
        <div className="flex items-center justify-end gap-2.5 w-full">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="distributor-payment-form"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            Pay {formatCurrency(amount, currency)}
          </button>
        </div>
      }
    >
      <form id="distributor-payment-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 rounded-xl bg-softblue-50 dark:bg-navy-950/40 border border-softblue-200 dark:border-navy-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Payable Amount</p>
            <p className="text-xl font-bold text-navy-900 dark:text-white mt-0.5 tabular-nums">
              {formatCurrency(amount, currency)}
            </p>
          </div>
          <CreditCard className="w-7 h-7 text-navy-700 dark:text-softblue-300" />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Payment Mode
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {PAYMENT_METHODS.map((method) => {
              const meta = MODE_META[method] || {
                label: method,
                sub: '',
                icon: CreditCard,
              };
              const Icon = meta.icon;
              const selected = paymentMethod === method;

              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 ${
                    selected
                      ? 'border-navy-900 bg-navy-900 text-white shadow-sm dark:border-softblue-400'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-navy-300'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight">{meta.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 truncate ${
                        selected ? 'text-softblue-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {meta.sub}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
            {paymentMethod === 'Cash'
              ? 'Cash Receipt / Voucher No. (Optional)'
              : 'Transaction / UPI / UTR Reference (Optional)'}
          </label>
          <input
            type="text"
            value={paymentReference}
            onChange={(e) => setPaymentReference(e.target.value)}
            placeholder={
              paymentMethod === 'Cash'
                ? 'e.g. CASH-042'
                : 'e.g. UPI40981234 or NEFT-9921'
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
            Payment Notes (Optional)
          </label>
          <input
            type="text"
            value={paymentNotes}
            onChange={(e) => setPaymentNotes(e.target.value)}
            placeholder="Any note for Mahavir Industries Admin..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
          />
        </div>
      </form>
    </Modal>
  );
}
