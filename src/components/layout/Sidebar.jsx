import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Store, X } from 'lucide-react';
import { NAV_ITEMS } from './navConfig';
import { useApp } from '../../hooks/useApp';
import { ROLES } from '../../utils/constants';
import BrandMark from '../common/BrandMark';
import DistributorModal from '../common/DistributorModal';

export default function Sidebar({ mobileOpen, onClose }) {
  const {
    companyProfile,
    currentRole,
    switchRole,
    activeDistributorName,
    visibleOrders,
    unreadNotificationsCount,
  } = useApp();

  const [distModalOpen, setDistModalOpen] = useState(false);

  const isAdmin = currentRole === ROLES.ADMIN;
  const pendingOrdersCount = visibleOrders.filter((o) => o.status === 'Pending').length;

  const roleItems = NAV_ITEMS.filter((item) => item.roles.includes(currentRole));

  const renderBadge = (badgeKey) => {
    if (badgeKey === 'notifications' && unreadNotificationsCount > 0) {
      return (
        <span className="ml-auto px-2 py-0.5 text-[11px] font-bold rounded-full bg-navy-900 text-white dark:bg-softblue-400 dark:text-navy-950">
          {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
        </span>
      );
    }
    if (badgeKey === 'pendingOrders' && pendingOrdersCount > 0) {
      return (
        <span className="ml-auto px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-500 text-white">
          {pendingOrdersCount}
        </span>
      );
    }
    return null;
  };

  const groups = isAdmin
    ? [
        { key: 'main', label: 'Admin Operations' },
        { key: 'operations', label: 'Alerts & Summary' },
        { key: 'admin', label: 'Admin Settings' },
      ]
    : [
        { key: 'main', label: 'Distributor Ordering' },
        { key: 'operations', label: 'Notifications' },
      ];

  const getLabel = (item) =>
    isAdmin ? item.adminLabel || item.label : item.distributorLabel || item.label;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-navy-900 dark:text-white truncate">
              {companyProfile?.companyName || 'Mahavir Industries'}
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              {isAdmin ? 'Admin Panel' : 'Distributor Portal'}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Role Selector */}
      <div className="px-3 pt-4 space-y-2.5">
        <div>
          <p className="px-2 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Active Role
          </p>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => switchRole(ROLES.DISTRIBUTOR)}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
                !isAdmin
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              Distributor
            </button>
            <button
              type="button"
              onClick={() => switchRole(ROLES.ADMIN)}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
                isAdmin
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </button>
          </div>
        </div>

        {/* Distributor Account Switcher / Add New Distributor */}
        {!isAdmin && (
          <button
            type="button"
            onClick={() => setDistModalOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-softblue-50 dark:bg-navy-950/40 border border-softblue-200 dark:border-navy-800 text-left hover:bg-softblue-100/70 transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-navy-700 dark:text-softblue-300">
                Active Distributor
              </p>
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {activeDistributorName}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-navy-700 dark:text-softblue-300 shrink-0" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main Navigation">
        {groups.map((group) => {
          const items = roleItems.filter((item) => item.section === group.key);
          if (items.length === 0) return null;
          return (
            <div key={group.key}>
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
              <div className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-navy-900 text-white shadow-sm dark:bg-navy-700'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-softblue-50 dark:hover:bg-slate-800 hover:text-navy-900 dark:hover:text-white'
                        }`
                      }
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <span className="truncate">{getLabel(item)}</span>
                      {renderBadge(item.badgeKey)}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-3 border border-slate-200/80 dark:border-slate-700">
          <p className="text-xs font-semibold text-navy-900 dark:text-white truncate">
            {isAdmin ? companyProfile?.contactPerson || 'Mahavir Shah' : activeDistributorName}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {isAdmin ? 'Admin Control Mode' : 'Distributor Ordering Mode'}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <DistributorModal
        isOpen={distModalOpen}
        onClose={() => setDistModalOpen(false)}
      />
    </>
  );
}
