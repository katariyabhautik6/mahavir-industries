import React, { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import Modal from '../common/Modal';
import ProductMedia from '../common/ProductMedia';
import { useApp } from '../../hooks/useApp';
import {
  AVAILABILITY_OPTIONS,
  PRODUCT_CATEGORIES,
  PRODUCT_UNITS,
} from '../../utils/constants';

const CATEGORY_TO_ILLUSTRATION = {
  'Detergent Powder': 'detergent-powder',
  'Washing Powder': 'washing-powder',
  'Liquid Detergent': 'liquid-detergent',
  'Detergent Cake': 'detergent-cake',
  'Washing Soap': 'detergent-cake',
  'Dishwash Liquid': 'dishwash-liquid',
  'Dishwash Bar': 'dishwash-bar',
  'Cleaning Powder': 'washing-powder',
};

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: PRODUCT_CATEGORIES[0],
  description: '',
  unit: 'KG',
  packSize: '',
  pricePerUnit: '',
  minOrderQty: '10',
  availableStock: '500',
  availability: 'In Stock',
  active: true,
  image: '',
};

export default function ProductFormModal({ isOpen, onClose, onSave, initialProduct }) {
  const { showToast } = useApp();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialProduct) {
      setForm({
        name: initialProduct.name || '',
        sku: initialProduct.sku || '',
        category: initialProduct.category || PRODUCT_CATEGORIES[0],
        description: initialProduct.description || '',
        unit: initialProduct.unit || 'KG',
        packSize: initialProduct.packSize || '',
        pricePerUnit: String(initialProduct.pricePerUnit ?? ''),
        minOrderQty: String(initialProduct.minOrderQty ?? '1'),
        availableStock: String(initialProduct.availableStock ?? '500'),
        availability: initialProduct.availability || 'In Stock',
        active: initialProduct.active !== undefined ? Boolean(initialProduct.active) : true,
        image: initialProduct.image || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [initialProduct, isOpen]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WebP).', 'error');
      return;
    }
    if (file.size > 1024 * 1024) {
      showToast('Product image must be under 1 MB for LocalStorage.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required.';
    if (!form.sku.trim()) next.sku = 'SKU code is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (!form.pricePerUnit || Number(form.pricePerUnit) <= 0) {
      next.pricePerUnit = 'Price must be greater than 0.';
    }
    if (!form.minOrderQty || Number(form.minOrderQty) < 1) {
      next.minOrderQty = 'Minimum order quantity must be at least 1.';
    }
    if (form.availableStock === '' || Number(form.availableStock) < 0) {
      next.availableStock = 'Available stock cannot be negative.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      description: form.description.trim(),
      packSize: form.packSize.trim(),
      pricePerUnit: Number(form.pricePerUnit),
      minOrderQty: Number(form.minOrderQty),
      availableStock: Number(form.availableStock),
      active: Boolean(form.active),
      image: form.image || '',
      illustrationType:
        CATEGORY_TO_ILLUSTRATION[form.category] || 'washing-powder',
    });
    onClose();
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy-500';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialProduct ? 'Edit Product' : 'Add New Product'}
      subtitle="Manage Mahavir Industries detergent catalogue SKU"
      maxWidth="max-w-xl"
    >
      <form id="product-form" onSubmit={handleSubmit} className="space-y-4">
        {/* Product Image Upload */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800">
          <ProductMedia
            product={{
              name: form.name,
              image: form.image,
              illustrationType:
                CATEGORY_TO_ILLUSTRATION[form.category] || 'washing-powder',
            }}
            className="w-24 h-20 shrink-0"
          />
          <div className="flex-1 space-y-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Product Image (Optional)
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Upload a product photo (max 1 MB) or use the built-in category illustration.
            </p>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-navy-900 dark:text-softblue-300 cursor-pointer hover:bg-softblue-50">
                <Upload className="w-3.5 h-3.5" />
                Select Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {form.image && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, image: '' }))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Product Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Mahavir UltraClean Washing Powder"
              className={inputClass}
            />
            {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              SKU Code *
            </label>
            <input
              type="text"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="e.g., MI-WP-25"
              className={inputClass}
            />
            {errors.sku && <p className="text-xs text-rose-600 mt-1">{errors.sku}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Category *
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Unit *
            </label>
            <select
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className={inputClass}
            >
              {PRODUCT_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Price per Unit (INR) *
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.pricePerUnit}
              onChange={(e) => setForm({ ...form, pricePerUnit: e.target.value })}
              placeholder="e.g., 95"
              className={inputClass}
            />
            {errors.pricePerUnit && (
              <p className="text-xs text-rose-600 mt-1">{errors.pricePerUnit}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Minimum Order Qty *
            </label>
            <input
              type="number"
              min="1"
              value={form.minOrderQty}
              onChange={(e) => setForm({ ...form, minOrderQty: e.target.value })}
              className={inputClass}
            />
            {errors.minOrderQty && (
              <p className="text-xs text-rose-600 mt-1">{errors.minOrderQty}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Available Stock ({form.unit}) *
            </label>
            <input
              type="number"
              min="0"
              value={form.availableStock}
              onChange={(e) => setForm({ ...form, availableStock: e.target.value })}
              className={inputClass}
            />
            {errors.availableStock && (
              <p className="text-xs text-rose-600 mt-1">{errors.availableStock}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Availability Status
            </label>
            <select
              value={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.value })}
              className={inputClass}
            >
              {AVAILABILITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Active Status
            </label>
            <select
              value={form.active ? 'active' : 'inactive'}
              onChange={(e) => setForm({ ...form, active: e.target.value === 'active' })}
              className={inputClass}
            >
              <option value="active">Active (Orderable)</option>
              <option value="inactive">Inactive (Hidden from ordering)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Pack Size Note
            </label>
            <input
              type="text"
              value={form.packSize}
              onChange={(e) => setForm({ ...form, packSize: e.target.value })}
              placeholder="e.g., 25 KG HDPE Bag"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Product specifications and B2B usage details..."
              className={inputClass}
            />
            {errors.description && (
              <p className="text-xs text-rose-600 mt-1">{errors.description}</p>
            )}
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800"
          >
            {initialProduct ? 'Save Changes' : 'Add Product'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
