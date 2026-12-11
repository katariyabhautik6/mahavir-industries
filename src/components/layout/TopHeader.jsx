import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  ChevronDown,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Store,
  Sun,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { NAV_ITEMS } from './navConfig';
import { ROLES } from '../../utils/constants';
import { formatCurrency, formatRelativeTime } from '../../utils/formatters';
import { calculateOrderTotals } from '../../utils/pricing';
import BrandMark from '../common/BrandMark';
import DistributorModal from '../common/DistributorModal';

export default function TopHeader({ onOpenMenu }) {
  const {
    companyProfile,
    currentRole,
    switchRole,
    activeDistributorName,
    cart,
    roleNotifications,
    unreadNotificationsCount,
    cartItemCount,
    cartTotalUnits,
    openCartDrawer,
    settings,
    updateSettings,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [distModalOpen, setDistModalOpen] = useState(false);

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const isDark = settings?.theme === 'dark';
  const currency = settings?.currency || 'INR';
  const isDistributor = currentRole === ROLES.DISTRIBUTOR;
  const isAdmin = currentRole === ROLES.ADMIN;

  const cartTotals = useMemo(
    () => calculateOrderTotals(cart, settings?.pricingConfig || {}),
    [cart, settings?.pricingConfig]
  );

  const pageTitle = useMemo(() => {
    if (location.pathname === '/checkout') return 'Confirm Order';
    if (location.pathname.startsWith('/orders/')) return 'Order Details';
    const matched = NAV_ITEMS.find((item) => item.path === location.pathname);
    if (!matched) return isAdmin ? 'Admin Dashboard' : 'Distributor Home';
    return isAdmin
      ? matched.adminLabel || matched.label
      : matched.distributorLabel || matched.label;
  }, [isAdmin, location.pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const recentNotifications = useMemo(
    () =>
      [...roleNotifications]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5),
    [roleNotifications]
  );

  const handleNotificationClick = (notif) => {
    if (!notif.read) markNotificationRead(notif.id);
    setNotifDropdownOpen(false);
    if (notif.orderId) {
      navigate(`/orders/${notif.orderId}`);
    } else {
      navigate('/notifications');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 shadow-sm">
        <div className="h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={onOpenMenu}
              className="lg:hidden p-2 -ml-1 rounded-xl text-navy-900 dark:text-slate-200 hover:bg-navy-50 dark:hover:bg-slate-800 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 lg:hidden min-w-0">
              <BrandMark size="sm" />
              <h1 className="text-xs sm:text-sm font-extrabold text-navy-950 dark:text-white truncate">
                {pageTitle}
              </h1>
            </div>

            <h1 className="hidden lg:block text-lg font-extrabold text-navy-950 dark:text-white truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Distributor Selector / + New Distributor (Tablet/Desktop) */}
            {isDistributor && (
              <button
                type="button"
                onClick={() => setDistModalOpen(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-navy-200 dark:border-slate-700 bg-navy-50/70 dark:bg-slate-800 text-xs font-semibold text-navy-900 dark:text-slate-100 hover:bg-softblue-100 dark:hover:bg-slate-700 max-w-[180px]"
                title="Switch or add new Distributor"
              >
                <UserPlus className="w-3.5 h-3.5 text-crimson-600 dark:text-softblue-300 shrink-0" />
                <span className="truncate">{activeDistributorName}</span>
              </button>
            )}

            {/* Role Switcher (Distributor / Admin) */}
            <div
              className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              role="group"
              aria-label="Switch Role"
            >
              <button
                type="button"
                onClick={() => switchRole(ROLES.DISTRIBUTOR)}
                className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all ${
                  isDistributor
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Store className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Distributor</span>
                <span className="sm:hidden">Dist</span>
              </button>
              <button
                type="button"
                onClick={() => switchRole(ROLES.ADMIN)}
                className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all ${
                  isAdmin
                    ? 'bg-crimson-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Admin</span>
              </button>
            </div>

            {/* Live Cart Pill (Distributor only) */}
            {isDistributor && (
              <button
                type="button"
                onClick={openCartDrawer}
                className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all tabular-nums ${
                  cartTotalUnits > 0
                    ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                }`}
                aria-label="View added products and total calculation"
                title="View added products & calculation"
              >
                <ShoppingCart className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">
                  {cartTotalUnits > 0
                    ? `${cartItemCount} (${cartTotalUnits} qty) • ${formatCurrency(
                        cartTotals.grandTotal,
                        currency
                      )}`
                    : 'Order Cart'}
                </span>
                {cartTotalUnits > 0 && (
                  <span className="sm:hidden min-w-[18px] h-[18px] px-1 rounded-full bg-white text-emerald-700 text-[10px] font-bold flex items-center justify-center">
                    {cartTotalUnits}
                  </span>
                )}
              </button>
            )}

            {/* Notification Bell + Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifDropdownOpen((v) => !v)}
                className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Notifications"
                aria-expanded={notifDropdownOpen}
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-crimson-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[92vw] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {isDistributor ? 'Distributor Alerts' : 'Admin Alerts'} ({unreadNotificationsCount})
                    </p>
                    {unreadNotificationsCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-semibold text-navy-700 dark:text-softblue-300 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {recentNotifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                      No notifications for {isDistributor ? 'Distributor' : 'Admin'} yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
                      {recentNotifications.map((notif) => (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => handleNotificationClick(notif)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${
                            notif.read ? '' : 'bg-softblue-50/70 dark:bg-navy-950/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-navy-700 dark:text-softblue-300">
                              {notif.type}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {formatRelativeTime(notif.timestamp)}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                            {notif.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                            {notif.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}

                  <Link
                    to="/notifications"
                    onClick={() => setNotifDropdownOpen(false)}
                    className="block text-center py-2.5 text-xs font-semibold text-navy-700 dark:text-softblue-300 border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    View All Notifications
                  </Link>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="hidden sm:flex items-center gap-2 pl-1 pr-2 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-expanded={profileMenuOpen}
                aria-label="Profile menu"
              >
                <BrandMark size="sm" />
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {isAdmin ? companyProfile?.companyName || 'Mahavir Industries' : activeDistributorName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Role: {isDistributor ? 'Distributor' : 'Admin'}
                    </p>
                  </div>

                  {isDistributor ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setDistModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <UserPlus className="w-4 h-4 text-navy-700 dark:text-softblue-300" />
                      Switch / + New Distributor
                    </button>
                  ) : (
                    <>
                      <Link
                        to="/company-profile"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <Building2 className="w-4 h-4 text-navy-700 dark:text-softblue-300" />
                        Company Profile
                      </Link>

                      <Link
                        to="/settings"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <Settings className="w-4 h-4 text-navy-700 dark:text-softblue-300" />
                        Settings
                      </Link>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      updateSettings({ theme: isDark ? 'light' : 'dark' });
                      setProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    {isDark ? (
                      <Sun className="w-4 h-4 text-amber-500" />
                    ) : (
                      <Moon className="w-4 h-4 text-navy-700" />
                    )}
                    {isDark ? 'Light Theme' : 'Dark Theme'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean Mobile Sub-bar for Distributor Switch / + New */}
        {isDistributor && (
          <div className="md:hidden px-3 py-1.5 bg-navy-50/90 dark:bg-navy-950/60 border-t border-navy-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Store className="w-3.5 h-3.5 text-navy-700 dark:text-softblue-300 shrink-0" />
              <span className="text-[11px] font-semibold text-navy-950 dark:text-slate-100 truncate">
                {activeDistributorName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDistModalOpen(true)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white dark:bg-slate-800 border border-navy-200 dark:border-slate-700 text-[11px] font-bold text-crimson-600 dark:text-softblue-300 shrink-0"
            >
              <UserPlus className="w-3 h-3" />
              Switch / + New
            </button>
          </div>
        )}
      </header>

      <DistributorModal
        isOpen={distModalOpen}
        onClose={() => setDistModalOpen(false)}
      />
    </>
  );
}
