import React, { useState } from 'react';
import { Check, Plus, Store, UserPlus } from 'lucide-react';
import Modal from './Modal';
import { useApp } from '../../hooks/useApp';

export default function DistributorModal({ isOpen, onClose }) {
  const {
    distributors = [],
    activeDistributorName,
    selectDistributor,
    addDistributor,
  } = useApp();

  const [showNewForm, setShowNewForm] = useState(false);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Distributor business name is required.');
      return;
    }
    const created = addDistributor({ name, contactPerson, phone, address });
    if (created) {
      setName('');
      setContactPerson('');
      setPhone('');
      setAddress('');
      setError('');
      setShowNewForm(false);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Select or Add Distributor"
      subtitle="Switch active distributor account or register a new distributor"
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {!showNewForm ? (
          <>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {distributors.map((dist) => {
                const active = dist.name === activeDistributorName;
                return (
                  <button
                    key={dist.id || dist.name}
                    type="button"
                    onClick={() => {
                      selectDistributor(dist.name);
                      onClose();
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      active
                        ? 'border-navy-900 bg-softblue-50/80 dark:bg-navy-900/40 dark:border-softblue-400'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-navy-900 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Store className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {dist.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {[dist.contactPerson, dist.phone].filter(Boolean).join(' • ') ||
                            dist.address ||
                            'Mahavir Distributor'}
                        </p>
                      </div>
                    </div>

                    {active && <Check className="w-4 h-4 text-navy-900 dark:text-softblue-300 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowNewForm(true)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              + Add New Distributor
            </button>
          </>
        ) : (
          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Distributor / Shop Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Ambica Detergent Agencies"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
              {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Contact Person
                </label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Shop / Delivery Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="City / Market address"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowNewForm(false);
                  setError('');
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-semibold"
              >
                <Plus className="w-4 h-4" />
                Save & Select Distributor
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
