import React, { useState } from 'react';
import {
  Bell,
  Database,
  Download,
  IndianRupee,
  Info,
  Moon,
  Percent,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import {
  exportApplicationData,
  validateImportedData,
} from '../services/storageService';
import ConfirmDialog from '../components/common/ConfirmDialog';

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-900 dark:text-white">{label}</p>
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
          checked ? 'bg-navy-900 dark:bg-softblue-400' : 'bg-slate-200 dark:bg-slate-700'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const {
    settings,
    orders,
    products,
    notifications,
    updateSettings,
    clearDemoData,
    resetApplication,
    importBackupData,
    showToast,
  } = useApp();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [pendingImportPayload, setPendingImportPayload] = useState(null);
  const [pendingImportName, setPendingImportName] = useState('');

  const handleExportJson = () => {
    const backup = exportApplicationData();
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mahavir-industries-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Application data exported as JSON backup.');
  };

  const handleImportFileSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const check = validateImportedData(parsed);
        if (!check.valid) {
          showToast(check.error, 'error');
          return;
        }
        setPendingImportPayload(parsed);
        setPendingImportName(file.name);
      } catch {
        showToast('Invalid JSON file. Could not parse backup data.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const isDark = settings?.theme === 'dark';
  const prefs = settings?.notificationPreferences || {};
  const pricing = settings?.pricingConfig || {};
  const stockTrackingEnabled = settings?.stockTrackingEnabled !== false;

  const handlePricingChange = (updates) => {
    updateSettings({
      pricingConfig: {
        ...pricing,
        ...updates,
      },
    });
  };

  const handleThemeChange = (nextTheme) => {
    updateSettings({ theme: nextTheme });
    showToast(`Switched to ${nextTheme === 'dark' ? 'Dark' : 'Light'} theme.`);
  };

  const handlePrefChange = (key, value) => {
    updateSettings({
      notificationPreferences: {
        [key]: value,
      },
    });
    showToast('Notification preference updated.');
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Application Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customize theme appearance, notification preferences, currency, and local storage data.
        </p>
      </div>

      {/* Appearance / Theme */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-4">
        <div className="flex items-center gap-2.5">
          {isDark ? (
            <Moon className="w-5 h-5 text-softblue-300" />
          ) : (
            <Sun className="w-5 h-5 text-navy-800" />
          )}
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Appearance
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleThemeChange('light')}
            className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-sm font-semibold transition-all ${
              !isDark
                ? 'border-navy-900 bg-navy-50 text-navy-900'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Sun className="w-4 h-4" />
            Light Theme
          </button>
          <button
            type="button"
            onClick={() => handleThemeChange('dark')}
            className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-sm font-semibold transition-all ${
              isDark
                ? 'border-softblue-400 bg-navy-900 text-white'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Moon className="w-4 h-4" />
            Dark Theme
          </button>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card">
        <div className="flex items-center gap-2.5 mb-2">
          <Bell className="w-5 h-5 text-navy-800 dark:text-softblue-300" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Notification Preferences
          </h3>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <ToggleRow
            label="New Order Alerts"
            description="Create an in-app notification whenever a new purchase order is submitted."
            checked={prefs.newOrder !== false}
            onChange={(v) => handlePrefChange('newOrder', v)}
          />
          <ToggleRow
            label="Order Status & Payment Updates"
            description="Notify when orders are Approved, Rejected, Cancelled, or Paid."
            checked={prefs.statusUpdates !== false}
            onChange={(v) => handlePrefChange('statusUpdates', v)}
          />
          <ToggleRow
            label="Low Stock Alerts"
            description="Highlight products marked as Low Stock or Out of Stock in order workflows."
            checked={prefs.lowStockAlerts !== false}
            onChange={(v) => handlePrefChange('lowStockAlerts', v)}
          />
        </div>
      </section>

      {/* Currency */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-softblue-50 dark:bg-slate-800 text-navy-800 dark:text-softblue-300 flex items-center justify-center">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Currency
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All pricing, order totals, and analytics are formatted in Indian Rupee.
            </p>
          </div>
        </div>
        <select
          value={settings?.currency || 'INR'}
          onChange={(e) => {
            updateSettings({ currency: e.target.value });
            showToast(`Currency set to ${e.target.value}.`);
          }}
          aria-label="Currency"
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white"
        >
          <option value="INR">INR (₹) — Indian Rupee</option>
        </select>
      </section>

      {/* Order Pricing & Stock Configuration */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-4">
        <div className="flex items-center gap-2.5">
          <Percent className="w-5 h-5 text-navy-800 dark:text-softblue-300" />
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Order Pricing & Stock Rules
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Discount and Tax are disabled by default. Configure them here when required.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <ToggleRow
            label="Enforce Available Stock Limits"
            description="Prevent cart or order quantities from exceeding product available stock."
            checked={stockTrackingEnabled}
            onChange={(v) => {
              updateSettings({ stockTrackingEnabled: v });
              showToast(`Stock limit tracking ${v ? 'enabled' : 'disabled'}.`);
            }}
          />

          <div className="py-3 space-y-3">
            <ToggleRow
              label="Enable Order Discount"
              description="Apply an order-level discount automatically in cart and checkout totals."
              checked={Boolean(pricing.discountEnabled)}
              onChange={(v) => {
                handlePricingChange({ discountEnabled: v });
                showToast(`Order discount ${v ? 'enabled' : 'disabled'}.`);
              }}
            />
            {pricing.discountEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Discount Type
                  </label>
                  <select
                    value={pricing.discountType || 'percentage'}
                    onChange={(e) =>
                      handlePricingChange({ discountType: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Discount Value
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={pricing.discountValue ?? 0}
                    onChange={(e) =>
                      handlePricingChange({
                        discountValue: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="py-3 space-y-3">
            <ToggleRow
              label="Enable Order Tax (GST)"
              description="Calculate and include configured tax percentage on orders."
              checked={Boolean(pricing.taxEnabled)}
              onChange={(v) => {
                handlePricingChange({ taxEnabled: v });
                showToast(`Order tax ${v ? 'enabled' : 'disabled'}.`);
              }}
            />
            {pricing.taxEnabled && (
              <div className="max-w-xs pl-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={pricing.taxRate ?? 0}
                  onChange={(e) =>
                    handlePricingChange({
                      taxRate: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-card space-y-4">
        <div className="flex items-center gap-2.5">
          <Database className="w-5 h-5 text-navy-800 dark:text-softblue-300" />
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              LocalStorage Data Management
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current stored records: {products.length} products,{' '}
              {orders.length} orders, {notifications.length} notifications.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-xl bg-softblue-50 dark:bg-navy-950/30 border border-softblue-200 dark:border-navy-800 text-xs text-slate-600 dark:text-slate-300">
          <Info className="w-4 h-4 text-navy-700 dark:text-softblue-300 shrink-0 mt-0.5" />
          <p>
            Changes synchronize across open tabs in the same browser origin only. Cross-device synchronization requires a backend server and is not part of this LocalStorage-only app.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-navy-200 dark:border-navy-700 bg-softblue-50 dark:bg-navy-900/40 text-navy-900 dark:text-softblue-200 text-sm font-semibold hover:bg-softblue-100 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Application Data (JSON)
          </button>

          <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-sm font-semibold hover:bg-emerald-100 cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            Import Backup (JSON)
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportFileSelect}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-sm font-semibold hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-sm font-semibold hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Orders & Alerts
          </button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={Boolean(pendingImportPayload)}
        onClose={() => {
          setPendingImportPayload(null);
          setPendingImportName('');
        }}
        onConfirm={() => {
          if (pendingImportPayload) {
            importBackupData(pendingImportPayload);
          }
        }}
        title="Confirm JSON Data Import"
        message={`Import backup from "${pendingImportName}"? A pre-import backup of your current LocalStorage will be saved automatically before overwriting.`}
        confirmText="Import Backup"
        variant="warning"
      />

      <ConfirmDialog
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={clearDemoData}
        title="Clear Orders, Notifications & Cart"
        message="This will remove all orders, notifications, and cart items from LocalStorage while preserving your product catalogue and company profile."
        confirmText="Clear Application Data"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={resetApplication}
        title="Reset to Demo Data"
        message="This will restore all LocalStorage keys (products, orders, notifications, company profile, and settings) back to factory sample defaults."
        confirmText="Reset Demo Data"
        variant="warning"
      />
    </div>
  );
}
