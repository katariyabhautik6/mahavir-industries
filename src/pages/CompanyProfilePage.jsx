import React, { useEffect, useState } from 'react';
import { Building2, Save, Trash2, Upload } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import BrandMark from '../components/common/BrandMark';

export default function CompanyProfilePage() {
  const { companyProfile, updateCompanyProfile, showToast } = useApp();

  const [form, setForm] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    logo: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (companyProfile) {
      setForm({
        companyName: companyProfile.companyName || '',
        contactPerson: companyProfile.contactPerson || '',
        phone: companyProfile.phone || '',
        email: companyProfile.email || '',
        address: companyProfile.address || '',
        logo: companyProfile.logo || '',
      });
    }
  }, [companyProfile]);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, SVG, or WebP).', 'error');
      return;
    }
    if (file.size > 1024 * 1024) {
      showToast('Logo image must be under 1 MB for reliable local storage.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logo: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.companyName.trim()) next.companyName = 'Company name is required.';
    if (!form.contactPerson.trim()) next.contactPerson = 'Contact person is required.';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 10) {
      next.phone = 'Valid phone number (min 10 digits) is required.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email address is required.';
    }
    if (!form.address.trim()) next.address = 'Business address is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    updateCompanyProfile({
      companyName: form.companyName.trim(),
      contactPerson: form.contactPerson.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      logo: form.logo,
    });
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy-500';

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Company Profile
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage business identity and contact information for Mahavir Industries.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-card space-y-6"
      >
        {/* Logo Section */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            {form.logo ? (
              <img
                src={form.logo}
                alt="Company Logo Preview"
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 bg-white"
              />
            ) : (
              <BrandMark size="lg" />
            )}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Company Logo
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                PNG, JPG, or SVG (max 1 MB). Saved locally in browser storage.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:ml-auto">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-softblue-50 dark:bg-slate-800 text-navy-900 dark:text-softblue-300 hover:bg-softblue-100 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              Upload Logo
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
            {form.logo && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, logo: '' }))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>

        {/* Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Company Name *
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className={`${inputClass} pl-10`}
              />
            </div>
            {errors.companyName && (
              <p className="text-xs text-rose-600 mt-1">{errors.companyName}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Contact Person *
            </label>
            <input
              type="text"
              value={form.contactPerson}
              onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              className={inputClass}
            />
            {errors.contactPerson && (
              <p className="text-xs text-rose-600 mt-1">{errors.contactPerson}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Phone Number *
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClass}
            />
            {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Business Address *
            </label>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputClass}
            />
            {errors.address && (
              <p className="text-xs text-rose-600 mt-1">{errors.address}</p>
            )}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Company Profile
          </button>
        </div>
      </form>
    </div>
  );
}
