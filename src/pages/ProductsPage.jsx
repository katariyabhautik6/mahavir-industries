import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  LayoutGrid,
  List,
  Package,
  Plus,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { AVAILABILITY_OPTIONS, PRODUCT_CATEGORIES, ROLES } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';
import { calculateOrderTotals } from '../utils/pricing';
import ProductCard from '../components/products/ProductCard';
import ProductDetailsModal from '../components/products/ProductDetailsModal';
import ProductFormModal from '../components/products/ProductFormModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';

export default function ProductsPage() {
  const {
    currentRole,
    products,
    cart,
    settings,
    cartItemCount,
    cartTotalUnits,
    openCartDrawer,
    addToCart,
    triggerFlyToCart,
    updateCartItemQty,
    removeFromCart,
    addProduct,
    updateProduct,
    toggleProductActive,
    deleteProduct,
  } = useApp();

  const isAdmin = currentRole === ROLES.ADMIN;

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [activeFilter, setActiveFilter] = useState('All');
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [sortBy, setSortBy] = useState('name-asc');
  const [viewMode, setViewMode] = useState('grid');

  const [detailsProduct, setDetailsProduct] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  const currency = settings?.currency || 'INR';

  const cartTotals = useMemo(
    () => calculateOrderTotals(cart, settings?.pricingConfig || {}),
    [cart, settings?.pricingConfig]
  );

  const cartQtyMap = useMemo(() => {
    const map = new Map();
    cart.forEach((item) => map.set(item.productId, Number(item.quantity) || 0));
    return map;
  }, [cart]);

  const categories = useMemo(() => {
    const existing = new Set(products.map((p) => p.category));
    PRODUCT_CATEGORIES.forEach((c) => existing.add(c));
    return ['All', ...Array.from(existing)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat =
        selectedCategory === 'All' || p.category === selectedCategory;
      const matchesAvail =
        availabilityFilter === 'All' || p.availability === availabilityFilter;
      const matchesActive =
        activeFilter === 'All' ||
        (activeFilter === 'Active' ? p.active !== false : p.active === false);
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q);
      return matchesCat && matchesAvail && matchesActive && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'price-asc') return a.pricePerUnit - b.pricePerUnit;
      if (sortBy === 'price-desc') return b.pricePerUnit - a.pricePerUnit;
      if (sortBy === 'stock-desc') {
        return (Number(b.availableStock) || 0) - (Number(a.availableStock) || 0);
      }
      if (sortBy === 'availability') {
        const rank = { 'In Stock': 0, 'Low Stock': 1, 'Out of Stock': 2 };
        return (rank[a.availability] ?? 3) - (rank[b.availability] ?? 3);
      }
      return a.name.localeCompare(b.name);
    });
  }, [products, search, selectedCategory, availabilityFilter, activeFilter, sortBy]);

  const handleSaveProduct = (payload) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
    } else {
      addProduct(payload);
    }
    setEditingProduct(null);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {isAdmin ? 'Admin Product Management' : 'Detergent Product Catalogue'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? `Add, Edit, or Delete any of the ${products.length} detergent products.`
              : `Select quantity and tap Add to Order (${products.length} products). Added items appear right below & at the top bar.`}
          </p>
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        ) : (
          <button
            type="button"
            onClick={openCartDrawer}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors tabular-nums"
          >
            <ShoppingCart className="w-4 h-4" />
            Order Cart: {cartTotalUnits} qty ({formatCurrency(cartTotals.grandTotal, currency)})
          </button>
        )}
      </div>

      {/* Live Added Products Summary Strip at Top (Distributor only) */}
      {!isAdmin && cart.length > 0 && (
        <section className="bg-emerald-50/95 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 p-3.5 sm:p-4 shadow-sm space-y-3 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <p className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Added to Order ({cartItemCount} product{cartItemCount > 1 ? 's' : ''},{' '}
                <span className="tabular-nums">{cartTotalUnits}</span> qty) —{' '}
                <span className="tabular-nums">{formatCurrency(cartTotals.grandTotal, currency)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={openCartDrawer}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold shadow-sm self-start sm:self-auto"
            >
              Review & Confirm Order
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 max-w-full">
            {cart.map((item) => (
              <div
                key={item.productId}
                className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-sm shrink-0"
              >
                <span className="truncate max-w-[160px]">{item.productName}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 font-bold tabular-nums">
                  {item.quantity} {item.unit}
                </span>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId)}
                  className="p-0.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  aria-label={`Remove ${item.productName} from order`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filters & Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-3.5 sm:p-4 shadow-card space-y-3.5 min-w-0">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search detergent, SKU, or description..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy-500"
            />
          </div>

          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={() => setFiltersExpanded((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                filtersExpanded ||
                availabilityFilter !== 'All' ||
                activeFilter !== 'All'
                  ? 'border-navy-700 bg-softblue-50 text-navy-900 dark:bg-navy-900/50 dark:text-softblue-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="flex-1 md:w-48 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-navy-500"
            >
              <option value="name-asc">Sort: Name (A–Z)</option>
              <option value="name-desc">Sort: Name (Z–A)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="stock-desc">Stock: High to Low</option>
              <option value="availability">Availability</option>
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-700 text-navy-900 dark:text-white shadow-sm'
                    : 'text-slate-500'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-700 text-navy-900 dark:text-white shadow-sm'
                    : 'text-slate-500'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Panel */}
        {filtersExpanded && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Availability
              </label>
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="All">All Availability</option>
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Active Status
              </label>
              <select
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="All">All Products</option>
                <option value="Active">Active Only</option>
                <option value="Inactive">Inactive Only</option>
              </select>
            </div>
          </div>
        )}

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-navy-900 text-white dark:bg-navy-700'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-softblue-50 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid / List */}
      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No matching products found"
          description="Try clearing your search query or adjusting category and status filters."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setAvailabilityFilter('All');
                setActiveFilter('All');
              }}
              className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold"
            >
              Reset Filters
            </button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              role={currentRole}
              cartQuantity={cartQtyMap.get(product.id) || 0}
              viewMode="grid"
              currency={currency}
              onViewDetails={setDetailsProduct}
              onAddToOrder={(p, qty, sourceEl) => {
                const ok = addToCart(p, qty);
                if (ok) triggerFlyToCart(sourceEl, p, qty);
              }}
              onUpdateCartQty={updateCartItemQty}
              onRemoveFromCart={removeFromCart}
              onEdit={(p) => {
                setEditingProduct(p);
                setFormOpen(true);
              }}
              onDelete={setDeletingProduct}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              role={currentRole}
              cartQuantity={cartQtyMap.get(product.id) || 0}
              viewMode="list"
              currency={currency}
              onViewDetails={setDetailsProduct}
              onAddToOrder={(p, qty, sourceEl) => {
                const ok = addToCart(p, qty);
                if (ok) triggerFlyToCart(sourceEl, p, qty);
              }}
              onUpdateCartQty={updateCartItemQty}
              onRemoveFromCart={removeFromCart}
              onEdit={(p) => {
                setEditingProduct(p);
                setFormOpen(true);
              }}
              onDelete={setDeletingProduct}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <ProductDetailsModal
        product={detailsProduct}
        role={currentRole}
        isOpen={Boolean(detailsProduct)}
        onClose={() => setDetailsProduct(null)}
        onAddToOrder={(p, qty, sourceEl) => {
          const ok = addToCart(p, qty);
          if (ok) triggerFlyToCart(sourceEl, p, qty);
          return ok;
        }}
        onEdit={(p) => {
          setEditingProduct(p);
          setFormOpen(true);
        }}
        onToggleActive={toggleProductActive}
        onDelete={setDeletingProduct}
        currency={currency}
      />

      <ProductFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        initialProduct={editingProduct}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={() => {
          if (deletingProduct) deleteProduct(deletingProduct.id);
        }}
        title="Delete Product"
        message={`Are you sure you want to remove "${deletingProduct?.name}" from the product catalogue?`}
        confirmText="Delete Product"
      />
    </div>
  );
}
