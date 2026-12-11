import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, ExternalLink, Trash2 } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { NOTIFICATION_TYPES } from '../utils/constants';
import { formatDateTime, formatRelativeTime } from '../utils/formatters';
import EmptyState from '../components/common/EmptyState';

function TypePill({ type }) {
  const map = {
    'New Order Request': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
    'Order Approved': 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
    'Order Rejected': 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
    'Payment Received': 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
    'Order Cancelled': 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
        map[type] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {type}
    </span>
  );
}

export default function NotificationsPage() {
  const {
    currentRole,
    roleNotifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useApp();

  const navigate = useNavigate();
  const [readFilter, setReadFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const filtered = useMemo(() => {
    return [...roleNotifications]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .filter((n) => {
        const matchesRead =
          readFilter === 'All' || (readFilter === 'Unread' ? !n.read : n.read);
        const matchesType = typeFilter === 'All' || n.type === typeFilter;
        return matchesRead && matchesType;
      });
  }, [roleNotifications, readFilter, typeFilter]);

  const handleOpenOrder = (notif) => {
    if (!notif.read) markNotificationRead(notif.id);
    if (notif.orderId) {
      navigate(`/orders/${notif.orderId}`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Notifications
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing alerts for {currentRole === 'admin' ? 'Admin' : 'Distributor'} ({unreadNotificationsCount} unread).
          </p>
        </div>

        {unreadNotificationsCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All as Read
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {['All', 'Unread', 'Read'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setReadFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  readFilter === tab
                    ? 'bg-white dark:bg-slate-700 text-navy-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter notification type"
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
          >
            <option value="All">All Types</option>
            {NOTIFICATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="Order alerts and updates will appear here automatically."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((notif) => (
            <div
              key={notif.id}
              className={`rounded-2xl border p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                notif.read
                  ? 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                  : 'bg-softblue-50/70 dark:bg-navy-950/40 border-softblue-200 dark:border-navy-800 shadow-card'
              }`}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {!notif.read && (
                    <span className="w-2 h-2 rounded-full bg-navy-700 dark:bg-softblue-400 shrink-0" />
                  )}
                  <TypePill type={notif.type} />
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {formatRelativeTime(notif.timestamp)} • {formatDateTime(notif.timestamp)}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {notif.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {notif.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center flex-wrap">
                {notif.orderId && (
                  <button
                    type="button"
                    onClick={() => handleOpenOrder(notif)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-navy-900 text-white hover:bg-navy-800"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View Order
                  </button>
                )}
                {!notif.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(notif.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-navy-800 dark:text-softblue-300 hover:bg-navy-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Mark Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteNotification(notif.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  aria-label="Delete notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
