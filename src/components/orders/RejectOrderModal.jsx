import React, { useEffect, useState } from 'react';
import { XCircle } from 'lucide-react';
import Modal from '../common/Modal';

export default function RejectOrderModal({ order, isOpen, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setError('');
    }
  }, [isOpen, order?.id]);

  if (!order) return null;

  const quickReasons = [
    'Stock currently unavailable',
    'Minimum order quantity not met',
    'Delivery route unavailable on requested date',
    'Price revision pending confirmation',
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please enter a specific reason before rejecting this order.');
      return;
    }
    const ok = onConfirm(order.id, reason.trim());
    if (ok !== false) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Reject Order ${order.id}`}
      subtitle={`Distributor: ${order.distributorName || 'Distributor'}`}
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
            form="reject-order-form"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold shadow-sm"
          >
            <XCircle className="w-4 h-4" />
            Reject Order
          </button>
        </div>
      }
    >
      <form id="reject-order-form" onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          Specify why this order request is being rejected. The Distributor will receive this exact reason.
        </p>

        <div className="flex flex-wrap gap-1.5">
          {quickReasons.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setReason(preset);
                setError('');
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-softblue-50 dark:hover:bg-slate-700"
            >
              {preset}
            </button>
          ))}
        </div>

        <div>
          <label
            htmlFor="rejection-reason"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Rejection Reason *
          </label>
          <textarea
            id="rejection-reason"
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="Enter specific reason for rejecting this order..."
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 ${
              error ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
            }`}
          />
          {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
        </div>
      </form>
    </Modal>
  );
}
