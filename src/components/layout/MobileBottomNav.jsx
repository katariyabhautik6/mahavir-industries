import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  Menu,
  Package,
  ShoppingCart,
} from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { ROLES } from '../../utils/constants';

export default function MobileBottomNav({ onOpenMore }) {
  const {
    currentRole,
    cartTotalUnits,
    openCartDrawer,
    visibleOrders,
    unreadNotificationsCount,
  } = useApp();

  const pendingCount = visibleOrders.filter((o) => o.status === 'Pending').length;
  const isDistributor = currentRole === ROLES.DISTRIBUTOR;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/90 dark:border-slate-800 shadow-[0_-4px_16px_rgba(11,34,66,0.06)] pb-safe"
    >
      <div className="grid grid-cols-5 h-16">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              isActive
                ? 'text-navy-900 dark:text-softblue-300 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <LayoutDashboard className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : ''}`} />
              <span>Home</span>
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-navy-900 dark:bg-softblue-300" />
              )}
            </>
          )}
        </NavLink>

        <NavLink
          to="/products"
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              isActive
                ? 'text-navy-900 dark:text-softblue-300 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Package className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : ''}`} />
              <span>Products</span>
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-navy-900 dark:bg-softblue-300" />
              )}
            </>
          )}
        </NavLink>

        <NavLink
          to="/orders"
          className={({ isActive }) =>
            `relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              isActive
                ? 'text-navy-900 dark:text-softblue-300 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="relative">
                <ClipboardList className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : ''}`} />
                {pendingCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {pendingCount}
                  </span>
                )}
              </div>
              <span>Orders</span>
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-navy-900 dark:bg-softblue-300" />
              )}
            </>
          )}
        </NavLink>

        {isDistributor ? (
          <button
            type="button"
            onClick={openCartDrawer}
            className="relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 active:text-navy-900"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cartTotalUnits > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-4 px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartTotalUnits > 999 ? '999+' : cartTotalUnits}
                </span>
              )}
            </div>
            <span>Cart</span>
          </button>
        ) : (
          <NavLink
            to="/notifications"
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-navy-900 dark:text-softblue-300 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <Bell className={`w-5 h-5 ${isActive ? 'stroke-[2.3]' : ''}`} />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                    </span>
                  )}
                </div>
                <span>Alerts</span>
                {isActive && (
                  <span className="absolute top-0 w-8 h-0.5 rounded-full bg-navy-900 dark:bg-softblue-300" />
                )}
              </>
            )}
          </NavLink>
        )}

        <button
          type="button"
          onClick={onOpenMore}
          className="relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 active:text-navy-900"
        >
          <div className="relative">
            <Menu className="w-5 h-5" />
            {isDistributor && unreadNotificationsCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
              </span>
            )}
          </div>
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}
