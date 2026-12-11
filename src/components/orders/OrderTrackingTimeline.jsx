import React from 'react';
import { Check, Clock, XCircle } from 'lucide-react';
import { formatDate, formatDateTime } from '../../utils/formatters';

const WORKFLOW_STAGES = [
  { key: 'Pending', label: 'Order Requested' },
  { key: 'Accepted', label: 'Admin Approved' },
  { key: 'Paid', label: 'Payment Paid' },
];

export default function OrderTrackingTimeline({ order }) {
  if (!order) return null;

  const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
  const isRejected = order.status === 'Rejected';
  const isCancelled = order.status === 'Cancelled';

  const getHistoryEntry = (stageKey) =>
    [...history].reverse().find((entry) => entry.status === stageKey) || null;

  const isStageDone = (stageKey) => {
    if (stageKey === 'Pending') return true;
    if (stageKey === 'Accepted') return order.status === 'Accepted';
    if (stageKey === 'Paid') {
      return order.status === 'Accepted' && order.paymentStatus === 'Paid';
    }
    return false;
  };

  const formatTimeOnly = (isoString) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Order Approval & Payment Status
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Distributor Request → Admin Approval → Distributor Payment
        </p>
      </div>

      {(isRejected || isCancelled) && (
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60">
          <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <p className="font-bold text-rose-800 dark:text-rose-200">
              Order {order.status}
            </p>
            <p className="text-rose-700 dark:text-rose-300 mt-0.5">
              Reason:{' '}
              {isRejected
                ? order.rejectionReason || 'Rejected by Admin'
                : order.cancellationReason || 'Cancelled by Distributor'}
            </p>
            {(order.rejectedAt || order.cancelledAt) && (
              <p className="text-[11px] text-rose-600/80 dark:text-rose-400 mt-1">
                Recorded on {formatDateTime(order.rejectedAt || order.cancelledAt)}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        {WORKFLOW_STAGES.map((stage, idx) => {
          const entry = getHistoryEntry(stage.key);
          const completed = isStageDone(stage.key);
          const nextDone =
            idx < WORKFLOW_STAGES.length - 1 && isStageDone(WORKFLOW_STAGES[idx + 1].key);

          return (
            <div key={stage.key} className="relative flex sm:flex-col items-start sm:items-center gap-3 sm:gap-0 sm:text-center">
              {idx < WORKFLOW_STAGES.length - 1 && (
                <div
                  className={`hidden sm:block absolute top-4 left-1/2 w-full h-0.5 ${
                    nextDone ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              )}

              <div
                className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 transition-colors ${
                  completed
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400'
                }`}
              >
                {completed ? <Check className="w-4 h-4" /> : <Clock className="w-3.5 h-3.5" />}
              </div>

              <div className="sm:mt-2">
                <p
                  className={`text-xs font-semibold ${
                    completed
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {stage.label}
                </p>

                {entry ? (
                  <div className="mt-0.5 space-y-0.5">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatDate(entry.timestamp)} • {formatTimeOnly(entry.timestamp)}
                    </p>
                    {entry.note && (
                      <p className="text-[11px] text-navy-700 dark:text-softblue-300">
                        {entry.note}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 mt-0.5">Pending</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
