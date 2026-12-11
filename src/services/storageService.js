import {
  INITIAL_AUTH_SESSION,
  INITIAL_CART,
  INITIAL_COMPANY_PROFILE,
  INITIAL_DISTRIBUTORS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/seedData.js';

export const STORAGE_KEYS = {
  PRODUCTS: 'products',
  DISTRIBUTORS: 'distributors',
  ORDERS: 'orders',
  NOTIFICATIONS: 'notifications',
  COMPANY_PROFILE: 'companyProfile',
  SETTINGS: 'settings',
  CART: 'cart',
  AUTH_SESSION: 'authSession',
  PRE_IMPORT_BACKUP: 'mahavir_pre_import_backup',
};

const DEFAULTS_MAP = {
  [STORAGE_KEYS.PRODUCTS]: INITIAL_PRODUCTS,
  [STORAGE_KEYS.DISTRIBUTORS]: INITIAL_DISTRIBUTORS,
  [STORAGE_KEYS.ORDERS]: INITIAL_ORDERS,
  [STORAGE_KEYS.NOTIFICATIONS]: INITIAL_NOTIFICATIONS,
  [STORAGE_KEYS.COMPANY_PROFILE]: INITIAL_COMPANY_PROFILE,
  [STORAGE_KEYS.SETTINGS]: INITIAL_SETTINGS,
  [STORAGE_KEYS.CART]: INITIAL_CART,
  [STORAGE_KEYS.AUTH_SESSION]: INITIAL_AUTH_SESSION,
};

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function isValidForKey(key, parsed) {
  if (parsed === null || parsed === undefined) return false;
  if (
    key === STORAGE_KEYS.PRODUCTS ||
    key === STORAGE_KEYS.DISTRIBUTORS ||
    key === STORAGE_KEYS.ORDERS ||
    key === STORAGE_KEYS.NOTIFICATIONS ||
    key === STORAGE_KEYS.CART
  ) {
    return Array.isArray(parsed);
  }
  return typeof parsed === 'object' && !Array.isArray(parsed);
}

const DEFAULT_IMAGE_BY_TYPE = {
  'washing-powder': '/images/products/washing-powder.jpg',
  'detergent-powder': '/images/products/detergent-powder.jpg',
  'liquid-detergent': '/images/products/liquid-detergent.jpg',
  'dishwash-liquid': '/images/products/dishwash-liquid.jpg',
  'dishwash-bar': '/images/products/dishwash-bar.jpg',
  'detergent-cake': '/images/products/detergent-cake.jpg',
};

const CATALOG_VERSION = '7';

function normalizeProduct(product) {
  const defaultStock =
    product.availability === 'Out of Stock'
      ? 0
      : product.availability === 'Low Stock'
      ? 50
      : 400;
  return {
    ...product,
    pricePerUnit: Number(product.pricePerUnit) || 0,
    minOrderQty: Math.max(1, Number(product.minOrderQty) || 1),
    availableStock:
      product.availableStock !== undefined && product.availableStock !== null
        ? Math.max(0, Number(product.availableStock) || 0)
        : defaultStock,
    active: product.active !== undefined ? Boolean(product.active) : true,
    image:
      product.image ||
      DEFAULT_IMAGE_BY_TYPE[product.illustrationType] ||
      '/images/products/detergent-powder.jpg',
  };
}

function buildDefaultStatusHistory(order) {
  if (Array.isArray(order.statusHistory) && order.statusHistory.length > 0) {
    return order.statusHistory;
  }
  const baseTime = order.date || new Date().toISOString();
  const history = [
    {
      status: 'Pending',
      timestamp: baseTime,
      actorRole: 'distributor',
      note: order.notes || 'Order request submitted by distributor',
    },
  ];

  if (order.status === 'Accepted') {
    history.push({
      status: 'Accepted',
      timestamp: order.acceptedAt || order.updatedAt || baseTime,
      actorRole: 'admin',
      note: 'Order approved by Admin',
    });
  } else if (order.status === 'Rejected') {
    history.push({
      status: 'Rejected',
      timestamp: order.rejectedAt || order.updatedAt || baseTime,
      actorRole: 'admin',
      note: order.rejectionReason || 'Rejected by Admin',
    });
  } else if (order.status === 'Cancelled') {
    history.push({
      status: 'Cancelled',
      timestamp: order.cancelledAt || order.updatedAt || baseTime,
      actorRole: 'distributor',
      note: order.cancellationReason || 'Cancelled by Distributor',
    });
  }

  if (order.paymentStatus === 'Paid') {
    history.push({
      status: 'Paid',
      timestamp: order.paidAt || order.updatedAt || baseTime,
      actorRole: 'distributor',
      note: `Payment completed (${order.paymentMethod || 'UPI / QR Payment'})`,
    });
  }

  return history;
}

function normalizeOrder(order) {
  const subtotal =
    order.subtotal !== undefined
      ? Number(order.subtotal) || 0
      : Number(order.totalAmount) || 0;
  const discount = Number(order.discount) || 0;
  const tax = Number(order.tax) || 0;
  const grandTotal =
    order.grandTotal !== undefined
      ? Number(order.grandTotal) || 0
      : Number(order.totalAmount) || 0;

  const allowedStatuses = ['Pending', 'Accepted', 'Rejected', 'Cancelled'];
  const status = allowedStatuses.includes(order.status) ? order.status : 'Pending';
  const paymentStatus = order.paymentStatus === 'Paid' ? 'Paid' : 'Unpaid';

  const normalized = {
    ...order,
    status,
    paymentStatus,
    distributorName: order.distributorName || 'Shree Ganesh Distributors',
    subtotal,
    discount,
    tax,
    grandTotal,
    totalAmount: grandTotal,
    deliveryAddress: order.deliveryAddress || INITIAL_COMPANY_PROFILE.address,
    requiredDeliveryDate: order.requiredDeliveryDate || '',
    paymentMethod: order.paymentMethod || 'UPI Payment',
    paymentReference: order.paymentReference || '',
    paymentNotes: order.paymentNotes || '',
    rejectionReason: order.rejectionReason || '',
    companySnapshot: order.companySnapshot || cloneData(INITIAL_COMPANY_PROFILE),
  };

  normalized.statusHistory = buildDefaultStatusHistory(normalized);
  return normalized;
}

function normalizeNotification(notif) {
  const type = notif.type || notif.category || 'New Order Request';
  const description = notif.description || notif.message || '';
  const recipientRole = notif.recipientRole === 'admin' ? 'admin' : 'distributor';
  return {
    ...notif,
    type,
    category: notif.category || type,
    description,
    message: description,
    recipientRole,
    read: Boolean(notif.read),
  };
}

function normalizeSettings(settings) {
  return {
    ...INITIAL_SETTINGS,
    ...settings,
    stockTrackingEnabled:
      settings?.stockTrackingEnabled !== undefined
        ? Boolean(settings.stockTrackingEnabled)
        : INITIAL_SETTINGS.stockTrackingEnabled,
    pricingConfig: {
      ...INITIAL_SETTINGS.pricingConfig,
      ...(settings?.pricingConfig || {}),
    },
    notificationPreferences: {
      ...INITIAL_SETTINGS.notificationPreferences,
      ...(settings?.notificationPreferences || {}),
    },
  };
}

function normalizeAuthSession(session) {
  const role = session?.role === 'admin' ? 'admin' : 'distributor';
  return {
    ...INITIAL_AUTH_SESSION,
    ...(session || {}),
    isAuthenticated: true,
    role,
    distributorName: session?.distributorName || INITIAL_AUTH_SESSION.distributorName,
  };
}

/**
 * Safely reads a key from LocalStorage.
 * Initializes with seed data ONLY if the key does not exist or is corrupted.
 */
export function getStorageItem(key) {
  const fallback = DEFAULTS_MAP[key];
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      const initial = cloneData(fallback);
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!isValidForKey(key, parsed)) {
      const initial = cloneData(fallback);
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }

    if (key === STORAGE_KEYS.PRODUCTS) return parsed.map(normalizeProduct);
    if (key === STORAGE_KEYS.ORDERS) return parsed.map(normalizeOrder);
    if (key === STORAGE_KEYS.NOTIFICATIONS) return parsed.map(normalizeNotification);
    if (key === STORAGE_KEYS.SETTINGS) return normalizeSettings(parsed);
    if (key === STORAGE_KEYS.AUTH_SESSION) return normalizeAuthSession(parsed);
    return parsed;
  } catch (error) {
    console.error(`Error reading LocalStorage key "${key}":`, error);
    return cloneData(fallback);
  }
}

/**
 * Safely writes a value to LocalStorage.
 */
export function setStorageItem(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing LocalStorage key "${key}":`, error);
    return false;
  }
}

export function getProducts() {
  return getStorageItem(STORAGE_KEYS.PRODUCTS);
}

export function saveProducts(products) {
  const normalized = (Array.isArray(products) ? products : []).map(normalizeProduct);
  setStorageItem(STORAGE_KEYS.PRODUCTS, normalized);
  return normalized;
}

export function getDistributors() {
  return getStorageItem(STORAGE_KEYS.DISTRIBUTORS);
}

export function saveDistributors(distributors) {
  const safe = Array.isArray(distributors) ? distributors : [];
  setStorageItem(STORAGE_KEYS.DISTRIBUTORS, safe);
  return safe;
}

export function getCart() {
  return getStorageItem(STORAGE_KEYS.CART);
}

export function saveCart(cart) {
  const safe = Array.isArray(cart) ? cart : [];
  setStorageItem(STORAGE_KEYS.CART, safe);
  return safe;
}

export function getOrders() {
  return getStorageItem(STORAGE_KEYS.ORDERS);
}

export function saveOrders(orders) {
  const normalized = (Array.isArray(orders) ? orders : []).map(normalizeOrder);
  setStorageItem(STORAGE_KEYS.ORDERS, normalized);
  return normalized;
}

export function getNotifications() {
  return getStorageItem(STORAGE_KEYS.NOTIFICATIONS);
}

export function saveNotifications(notifications) {
  const normalized = (Array.isArray(notifications) ? notifications : []).map(
    normalizeNotification
  );
  setStorageItem(STORAGE_KEYS.NOTIFICATIONS, normalized);
  return normalized;
}

export function getAuthSession() {
  return getStorageItem(STORAGE_KEYS.AUTH_SESSION);
}

export function saveAuthSession(session) {
  const safe = normalizeAuthSession(session);
  setStorageItem(STORAGE_KEYS.AUTH_SESSION, safe);
  return safe;
}

export function createOrder(orderRecord) {
  const current = getOrders();
  if (current.some((o) => o.id === orderRecord.id)) {
    return current;
  }
  const normalized = normalizeOrder(orderRecord);
  const updated = [normalized, ...current];
  saveOrders(updated);
  return updated;
}

export function updateOrder(orderId, updater) {
  const current = getOrders();
  const updated = current.map((order) => {
    if (order.id !== orderId) return order;
    const next =
      typeof updater === 'function' ? updater(order) : { ...order, ...updater };
    return normalizeOrder({ ...next, updatedAt: new Date().toISOString() });
  });
  saveOrders(updated);
  return updated;
}

export function cancelOrder(orderId, reason = 'Cancelled by Distributor') {
  const timestamp = new Date().toISOString();
  return updateOrder(orderId, (order) => ({
    ...order,
    status: 'Cancelled',
    cancelledAt: timestamp,
    cancellationReason: reason,
    statusHistory: [
      ...(order.statusHistory || []),
      {
        status: 'Cancelled',
        timestamp,
        actorRole: 'distributor',
        note: reason,
      },
    ],
  }));
}

function migrateCatalogIfNeeded() {
  try {
    if (window.localStorage.getItem('catalogVersion') === CATALOG_VERSION) {
      return;
    }

    const expectedIds = new Set(INITIAL_PRODUCTS.map((p) => p.id));
    const rawProducts = window.localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (rawProducts !== null) {
      const parsed = JSON.parse(rawProducts);
      const isAlreadyExact22 =
        Array.isArray(parsed) &&
        parsed.length === INITIAL_PRODUCTS.length &&
        parsed.every((p) => expectedIds.has(p?.id));
      if (!isAlreadyExact22) {
        saveProducts(cloneData(INITIAL_PRODUCTS));
        saveOrders(cloneData(INITIAL_ORDERS));
        saveNotifications(cloneData(INITIAL_NOTIFICATIONS));
        saveCart([]);
      }
    }

    const rawProfile = window.localStorage.getItem(STORAGE_KEYS.COMPANY_PROFILE);
    if (rawProfile !== null) {
      const parsedProfile = JSON.parse(rawProfile);
      if (
        parsedProfile &&
        (!parsedProfile.logo || parsedProfile.logo === '/images/mahavir-logo.png')
      ) {
        setStorageItem(STORAGE_KEYS.COMPANY_PROFILE, {
          ...parsedProfile,
          logo: INITIAL_COMPANY_PROFILE.logo,
        });
      }
    }

    window.localStorage.removeItem('suppliers');
    window.localStorage.setItem('catalogVersion', CATALOG_VERSION);
  } catch (error) {
    console.error('Error migrating catalog version:', error);
  }
}

export function initializeStorage() {
  migrateCatalogIfNeeded();
  return {
    products: getProducts(),
    distributors: getDistributors(),
    orders: getOrders(),
    notifications: getNotifications(),
    companyProfile: getStorageItem(STORAGE_KEYS.COMPANY_PROFILE),
    settings: getStorageItem(STORAGE_KEYS.SETTINGS),
    cart: getCart(),
    authSession: getAuthSession(),
  };
}

export function createRecord(key, record, prepend = true) {
  const current = getStorageItem(key);
  const updated = prepend ? [record, ...current] : [...current, record];
  setStorageItem(key, updated);
  return updated;
}

export function updateRecord(key, id, updater) {
  const current = getStorageItem(key);
  const updated = current.map((item) => {
    if (item.id !== id) return item;
    return typeof updater === 'function' ? updater(item) : { ...item, ...updater };
  });
  setStorageItem(key, updated);
  return updated;
}

export function deleteRecord(key, id) {
  const current = getStorageItem(key);
  const updated = current.filter((item) => item.id !== id);
  setStorageItem(key, updated);
  return updated;
}

/**
 * Clears transactional application data (orders, notifications, cart) safely.
 */
export function clearDemoDataStorage() {
  saveOrders([]);
  saveNotifications([]);
  saveCart([]);
  return {
    orders: [],
    notifications: [],
    cart: [],
  };
}

/**
 * Resets the entire application LocalStorage back to factory sample state.
 * Preserves current authSession so active role is kept.
 */
export function resetApplicationStorage() {
  const currentAuth = getAuthSession();
  const fresh = {
    products: cloneData(INITIAL_PRODUCTS).map(normalizeProduct),
    distributors: cloneData(INITIAL_DISTRIBUTORS),
    orders: cloneData(INITIAL_ORDERS).map(normalizeOrder),
    notifications: cloneData(INITIAL_NOTIFICATIONS).map(normalizeNotification),
    companyProfile: cloneData(INITIAL_COMPANY_PROFILE),
    settings: cloneData(INITIAL_SETTINGS),
    cart: cloneData(INITIAL_CART),
    authSession: currentAuth,
  };

  saveProducts(fresh.products);
  saveDistributors(fresh.distributors);
  saveOrders(fresh.orders);
  saveNotifications(fresh.notifications);
  setStorageItem(STORAGE_KEYS.COMPANY_PROFILE, fresh.companyProfile);
  setStorageItem(STORAGE_KEYS.SETTINGS, fresh.settings);
  saveCart(fresh.cart);
  window.localStorage.setItem('catalogVersion', CATALOG_VERSION);

  return fresh;
}

/**
 * Exports all LocalStorage application data into a validated backup object.
 */
export function exportApplicationData() {
  const current = initializeStorage();
  return {
    app: 'Mahavir Industries',
    version: '3.0.0',
    exportedAt: new Date().toISOString(),
    data: {
      products: current.products,
      distributors: current.distributors,
      orders: current.orders,
      notifications: current.notifications,
      companyProfile: current.companyProfile,
      settings: current.settings,
      cart: current.cart,
    },
  };
}

/**
 * Validates an imported JSON backup object before applying it.
 */
export function validateImportedData(rawPayload) {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    return { valid: false, error: 'Backup must be a valid JSON object.' };
  }

  const payload =
    rawPayload.data && typeof rawPayload.data === 'object' ? rawPayload.data : rawPayload;

  const requiredArrays = ['products', 'orders', 'notifications', 'cart'];
  for (const key of requiredArrays) {
    if (!Array.isArray(payload[key])) {
      return {
        valid: false,
        error: `Invalid backup file: "${key}" must be an array.`,
      };
    }
  }

  if (
    !payload.companyProfile ||
    typeof payload.companyProfile !== 'object' ||
    Array.isArray(payload.companyProfile)
  ) {
    return {
      valid: false,
      error: 'Invalid backup file: "companyProfile" must be an object.',
    };
  }

  if (
    !payload.settings ||
    typeof payload.settings !== 'object' ||
    Array.isArray(payload.settings)
  ) {
    return {
      valid: false,
      error: 'Invalid backup file: "settings" must be an object.',
    };
  }

  return { valid: true, payload, error: null };
}

/**
 * Creates a pre-import backup in LocalStorage, then imports validated data.
 */
export function importApplicationData(rawPayload) {
  const check = validateImportedData(rawPayload);
  if (!check.valid) {
    return { success: false, error: check.error };
  }

  const backup = exportApplicationData();
  setStorageItem(STORAGE_KEYS.PRE_IMPORT_BACKUP, backup);

  const { payload } = check;
  const imported = {
    products: saveProducts(payload.products),
    distributors: saveDistributors(
      Array.isArray(payload.distributors) ? payload.distributors : INITIAL_DISTRIBUTORS
    ),
    orders: saveOrders(payload.orders),
    notifications: saveNotifications(payload.notifications),
    companyProfile: payload.companyProfile,
    settings: normalizeSettings(payload.settings),
    cart: saveCart(payload.cart),
  };

  setStorageItem(STORAGE_KEYS.COMPANY_PROFILE, imported.companyProfile);
  setStorageItem(STORAGE_KEYS.SETTINGS, imported.settings);

  return { success: true, data: imported };
}
