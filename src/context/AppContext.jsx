import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  cancelOrder as cancelOrderStorage,
  clearDemoDataStorage,
  createOrder as createOrderStorage,
  importApplicationData,
  initializeStorage,
  resetApplicationStorage,
  saveAuthSession,
  saveCart,
  saveDistributors,
  saveNotifications,
  saveProducts,
  setStorageItem,
  STORAGE_KEYS,
  updateOrder as updateOrderStorage,
} from '../services/storageService.js';
import { ROLES } from '../utils/constants.js';
import { generateId, generateOrderId } from '../utils/formatters.js';
import { canTransitionOrderStatus } from '../utils/orderWorkflow.js';
import {
  calculateItemTotal,
  calculateOrderTotals,
  validateOrderItemQuantity,
} from '../utils/pricing.js';

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [data, setData] = useState(() => initializeStorage());
  const [toasts, setToasts] = useState([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [flyItems, setFlyItems] = useState([]);
  const [cartBump, setCartBump] = useState(false);

  // Apply light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (data.settings?.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.settings?.theme]);

  // Multi-tab LocalStorage synchronization (same browser origin only)
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (!event.key || Object.values(STORAGE_KEYS).includes(event.key)) {
        setData(initializeStorage());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openCartDrawer = useCallback(() => setCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);

  const triggerFlyToCart = useCallback((sourceEl, product, qty = 20) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const srcRect = sourceEl?.getBoundingClientRect?.();
    const startX = srcRect ? srcRect.left + srcRect.width / 2 : window.innerWidth * 0.45;
    const startY = srcRect ? srcRect.top + srcRect.height / 2 : window.innerHeight * 0.68;

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const targetEl = document.getElementById('floating-cart-button');
        const dstRect = targetEl?.getBoundingClientRect?.();
        const endX = dstRect ? dstRect.left + dstRect.width / 2 : window.innerWidth - 36;
        const endY = dstRect ? dstRect.top + dstRect.height / 2 : window.innerHeight * 0.4;

        const id = generateId('fly');
        setFlyItems((prev) => [
          ...prev,
          {
            id,
            startX,
            startY,
            endX,
            endY,
            image: product?.image || '',
            name: product?.name || '',
            qty,
          },
        ]);

        window.setTimeout(() => {
          setCartBump(true);
          window.setTimeout(() => setCartBump(false), 380);
        }, 720);

        window.setTimeout(() => {
          setFlyItems((prev) => prev.filter((item) => item.id !== id));
        }, 930);
      });
    });
  }, []);

  const currentRole =
    data.authSession?.role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.DISTRIBUTOR;

  const activeDistributorName =
    data.authSession?.distributorName ||
    data.distributors?.[0]?.name ||
    'Shree Ganesh Distributors';

  const activeDistributor = useMemo(
    () =>
      (data.distributors || []).find((d) => d.name === activeDistributorName) || {
        id: 'dist-default',
        name: activeDistributorName,
        contactPerson: '',
        phone: '',
        address: data.companyProfile?.address || '',
      },
    [activeDistributorName, data.companyProfile?.address, data.distributors]
  );

  const selectDistributor = useCallback(
    (distributorName) => {
      if (!distributorName) return;
      const nextSession = saveAuthSession({
        ...data.authSession,
        isAuthenticated: true,
        role: ROLES.DISTRIBUTOR,
        distributorName,
      });
      setData((prev) => ({ ...prev, authSession: nextSession }));
      showToast(`Active distributor: ${distributorName}`, 'info');
    },
    [data.authSession, showToast]
  );

  const addDistributor = useCallback(
    ({ name, contactPerson = '', phone = '', address = '' }) => {
      const cleanName = (name || '').trim();
      if (!cleanName) {
        showToast('Distributor name is required.', 'error');
        return null;
      }
      const existing = (data.distributors || []).find(
        (d) => d.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (existing) {
        selectDistributor(existing.name);
        return existing;
      }

      const newDist = {
        id: generateId('dist'),
        name: cleanName,
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        address: address.trim() || data.companyProfile?.address || '',
      };
      const updated = saveDistributors([newDist, ...(data.distributors || [])]);
      const nextSession = saveAuthSession({
        ...data.authSession,
        isAuthenticated: true,
        role: ROLES.DISTRIBUTOR,
        distributorName: newDist.name,
      });
      setData((prev) => ({
        ...prev,
        distributors: updated,
        authSession: nextSession,
      }));
      showToast(`New distributor "${newDist.name}" added & selected!`);
      return newDist;
    },
    [
      data.authSession,
      data.companyProfile?.address,
      data.distributors,
      selectDistributor,
      showToast,
    ]
  );

  const switchRole = useCallback(
    (nextRole, distributorName) => {
      const normalizedRole = nextRole === ROLES.ADMIN ? ROLES.ADMIN : ROLES.DISTRIBUTOR;
      const nextSession = saveAuthSession({
        ...data.authSession,
        isAuthenticated: true,
        role: normalizedRole,
        distributorName:
          distributorName ||
          data.authSession?.distributorName ||
          'Shree Ganesh Distributors',
      });
      setData((prev) => ({ ...prev, authSession: nextSession }));
      if (normalizedRole === ROLES.ADMIN) {
        setCartDrawerOpen(false);
      }
      showToast(
        normalizedRole === ROLES.ADMIN
          ? 'Switched to Admin Panel'
          : 'Switched to Distributor Panel',
        'info'
      );
    },
    [data.authSession, showToast]
  );

  // --- PRODUCTS CRUD (ADMIN) ---
  const addProduct = useCallback(
    (productInput) => {
      const newProduct = {
        ...productInput,
        id: generateId('prod'),
        pricePerUnit: Math.max(0, Number(productInput.pricePerUnit) || 0),
        minOrderQty: Math.max(1, Number(productInput.minOrderQty) || 1),
        availableStock: Math.max(0, Number(productInput.availableStock) || 0),
        active: productInput.active !== undefined ? Boolean(productInput.active) : true,
        image: productInput.image || '/images/products/detergent-powder.jpg',
      };
      const updated = saveProducts([newProduct, ...data.products]);
      setData((prev) => ({ ...prev, products: updated }));
      showToast(`Product "${newProduct.name}" added.`);
      return newProduct;
    },
    [data.products, showToast]
  );

  const updateProduct = useCallback(
    (id, updates) => {
      const nextList = data.products.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          ...updates,
          pricePerUnit:
            updates.pricePerUnit !== undefined
              ? Math.max(0, Number(updates.pricePerUnit) || 0)
              : p.pricePerUnit,
          minOrderQty:
            updates.minOrderQty !== undefined
              ? Math.max(1, Number(updates.minOrderQty) || 1)
              : p.minOrderQty,
          availableStock:
            updates.availableStock !== undefined
              ? Math.max(0, Number(updates.availableStock) || 0)
              : p.availableStock,
        };
      });
      const updated = saveProducts(nextList);
      setData((prev) => ({ ...prev, products: updated }));
      showToast('Product updated successfully.');
    },
    [data.products, showToast]
  );

  const toggleProductActive = useCallback(
    (id) => {
      const target = data.products.find((p) => p.id === id);
      if (!target) return;
      const nextActive = target.active === false;
      const nextList = data.products.map((p) =>
        p.id === id ? { ...p, active: nextActive } : p
      );
      const updated = saveProducts(nextList);
      setData((prev) => ({ ...prev, products: updated }));
      showToast(
        `"${target.name}" ${nextActive ? 'activated' : 'deactivated'}.`,
        nextActive ? 'success' : 'info'
      );
    },
    [data.products, showToast]
  );

  const deleteProduct = useCallback(
    (id) => {
      const updated = saveProducts(data.products.filter((p) => p.id !== id));
      const updatedCart = saveCart(data.cart.filter((item) => item.productId !== id));
      setData((prev) => ({ ...prev, products: updated, cart: updatedCart }));
      showToast('Product deleted.', 'info');
    },
    [data.cart, data.products, showToast]
  );

  // --- CART CRUD (DISTRIBUTOR) ---
  const addToCart = useCallback(
    (product, quantityToAdd) => {
      const stockTrackingEnabled = Boolean(data.settings?.stockTrackingEnabled);
      const requestedAdd =
        quantityToAdd !== undefined ? Math.max(1, Number(quantityToAdd) || 20) : 20;

      const existingItem = data.cart.find((c) => c.productId === product.id);
      const nextQuantity = existingItem
        ? Number(existingItem.quantity) + requestedAdd
        : requestedAdd;

      const check = validateOrderItemQuantity(
        product,
        nextQuantity,
        stockTrackingEnabled
      );
      if (!check.valid) {
        showToast(check.error, 'error');
        return false;
      }

      let updatedCart;
      if (existingItem) {
        updatedCart = data.cart.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                productName: product.name,
                category: product.category,
                sku: product.sku,
                unit: product.unit,
                unitPrice: Number(product.pricePerUnit),
                minOrderQty: Math.max(1, Number(product.minOrderQty) || 1),
                availableStock: Number(product.availableStock) || 0,
                image: product.image || '',
                illustrationType: product.illustrationType,
                quantity: nextQuantity,
              }
            : item
        );
      } else {
        updatedCart = [
          ...data.cart,
          {
            productId: product.id,
            sku: product.sku,
            productName: product.name,
            category: product.category,
            unit: product.unit,
            unitPrice: Number(product.pricePerUnit),
            minOrderQty: Math.max(1, Number(product.minOrderQty) || 1),
            availableStock: Number(product.availableStock) || 0,
            image: product.image || '',
            illustrationType: product.illustrationType,
            quantity: nextQuantity,
          },
        ];
      }

      saveCart(updatedCart);
      setData((prev) => ({ ...prev, cart: updatedCart }));
      showToast(`Added ${requestedAdd} ${product.unit} of ${product.name} to order.`);
      return true;
    },
    [data.cart, data.settings?.stockTrackingEnabled, showToast]
  );

  const updateCartItemQty = useCallback(
    (productId, quantity, silent = false) => {
      const product = data.products.find((p) => p.id === productId);
      const stockTrackingEnabled = Boolean(data.settings?.stockTrackingEnabled);
      const numericQty = Number(quantity);

      if (!Number.isFinite(numericQty) || numericQty <= 0) {
        if (!silent) showToast('Quantity must be greater than zero.', 'error');
        return false;
      }

      if (product) {
        const check = validateOrderItemQuantity(
          product,
          numericQty,
          stockTrackingEnabled
        );
        if (!check.valid) {
          if (!silent) showToast(check.error, 'error');
          return false;
        }
      }

      const updatedCart = data.cart.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: numericQty,
              unitPrice: product ? Number(product.pricePerUnit) : item.unitPrice,
            }
          : item
      );
      saveCart(updatedCart);
      setData((prev) => ({ ...prev, cart: updatedCart }));
      return true;
    },
    [data.cart, data.products, data.settings?.stockTrackingEnabled, showToast]
  );

  const removeFromCart = useCallback(
    (productId) => {
      const updatedCart = saveCart(
        data.cart.filter((item) => item.productId !== productId)
      );
      setData((prev) => ({ ...prev, cart: updatedCart }));
      showToast('Item removed from order cart.', 'info');
    },
    [data.cart, showToast]
  );

  const clearCart = useCallback(() => {
    saveCart([]);
    setData((prev) => ({ ...prev, cart: [] }));
  }, []);

  // --- NOTIFICATIONS ---
  const createAppNotification = useCallback((currentList, notifInput) => {
    const recipientRole = notifInput.recipientRole || ROLES.ADMIN;
    const isDuplicate = currentList.some(
      (n) =>
        n.orderId === notifInput.orderId &&
        n.type === notifInput.type &&
        n.recipientRole === recipientRole
    );
    if (isDuplicate) return currentList;

    const newNotif = {
      id: generateId('notif'),
      timestamp: new Date().toISOString(),
      read: false,
      recipientRole,
      category: notifInput.type,
      message: notifInput.description,
      ...notifInput,
    };
    return saveNotifications([newNotif, ...currentList]);
  }, []);

  const markNotificationRead = useCallback(
    (id) => {
      const updated = saveNotifications(
        data.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      setData((prev) => ({ ...prev, notifications: updated }));
    },
    [data.notifications]
  );

  const markAllNotificationsRead = useCallback(() => {
    const updated = saveNotifications(
      data.notifications.map((n) =>
        n.recipientRole === currentRole ? { ...n, read: true } : n
      )
    );
    setData((prev) => ({ ...prev, notifications: updated }));
    showToast('All notifications marked as read.');
  }, [currentRole, data.notifications, showToast]);

  const deleteNotification = useCallback(
    (id) => {
      const updated = saveNotifications(
        data.notifications.filter((n) => n.id !== id)
      );
      setData((prev) => ({ ...prev, notifications: updated }));
    },
    [data.notifications]
  );

  // --- STEP 2: DISTRIBUTOR CREATES ORDER REQUEST ---
  const createOrder = useCallback(
    ({
      items,
      deliveryAddress = '',
      requiredDeliveryDate = '',
      notes = '',
      paymentMethod = 'UPI / GPay / PhonePe',
      paymentNotes = '',
      pricingConfig,
    }) => {
      const effectivePricing = pricingConfig || data.settings?.pricingConfig || {};
      const nowIso = new Date().toISOString();
      const distributorName =
        data.authSession?.distributorName || 'Shree Ganesh Distributors';

      const snapshotItems = items.map((item) => {
        const prodMeta = data.products.find((p) => p.id === item.productId);
        const qty = Number(item.quantity);
        const price = Number(item.unitPrice);
        return {
          productId: item.productId,
          sku: item.sku || prodMeta?.sku || '',
          productName: item.productName || prodMeta?.name || 'Product',
          category: item.category || prodMeta?.category || 'Detergent',
          unit: item.unit || prodMeta?.unit || 'Unit',
          image: item.image || prodMeta?.image || '',
          illustrationType:
            item.illustrationType || prodMeta?.illustrationType || 'detergent-powder',
          quantity: qty,
          unitPrice: price,
          total: calculateItemTotal(qty, price),
        };
      });

      const totals = calculateOrderTotals(snapshotItems, effectivePricing);

      const newOrder = {
        id: generateOrderId(data.orders),
        date: nowIso,
        distributorName,
        companySnapshot: {
          companyName: data.companyProfile?.companyName || 'Mahavir Industries',
          contactPerson: data.companyProfile?.contactPerson || '',
          phone: data.companyProfile?.phone || '',
          email: data.companyProfile?.email || '',
          address: data.companyProfile?.address || '',
        },
        status: 'Pending',
        paymentStatus: 'Unpaid',
        rejectionReason: '',
        statusHistory: [
          {
            status: 'Pending',
            timestamp: nowIso,
            actorRole: ROLES.DISTRIBUTOR,
            note: notes.trim() || `Order request submitted by ${distributorName}`,
          },
        ],
        deliveryAddress:
          deliveryAddress.trim() || data.companyProfile?.address || '',
        requiredDeliveryDate,
        notes: notes.trim(),
        paymentMethod,
        paymentReference: '',
        paymentNotes: paymentNotes.trim(),
        items: snapshotItems,
        subtotal: totals.subtotal,
        discount: totals.discount,
        discountEnabled: totals.discountEnabled,
        discountType: totals.discountType,
        discountValue: totals.discountValue,
        tax: totals.tax,
        taxEnabled: totals.taxEnabled,
        taxRate: totals.taxRate,
        grandTotal: totals.grandTotal,
        totalAmount: totals.grandTotal,
      };

      const updatedOrders = createOrderStorage(newOrder);
      saveCart([]);

      let updatedNotifications = data.notifications;
      if (data.settings?.notificationPreferences?.newOrder !== false) {
        updatedNotifications = createAppNotification(data.notifications, {
          orderId: newOrder.id,
          recipientRole: ROLES.ADMIN,
          type: 'New Order Request',
          title: `New Order Request ${newOrder.id}`,
          description: `${distributorName} requested ${snapshotItems.length} item${
            snapshotItems.length > 1 ? 's' : ''
          } (₹${totals.grandTotal.toLocaleString('en-IN')}). Please Accept or Reject.`,
          timestamp: nowIso,
        });
      }

      setData((prev) => ({
        ...prev,
        orders: updatedOrders,
        notifications: updatedNotifications,
        cart: [],
      }));

      showToast(`Order request ${newOrder.id} sent to Admin for approval!`);
      return newOrder;
    },
    [
      createAppNotification,
      data.authSession?.distributorName,
      data.companyProfile,
      data.notifications,
      data.orders,
      data.products,
      data.settings,
      showToast,
    ]
  );

  // --- STEP 3 & 4: ADMIN ACCEPTS OR REJECTS ORDER ---
  const acceptOrder = useCallback(
    (orderId, adminNote = '') => {
      const targetOrder = data.orders.find((o) => o.id === orderId);
      if (!targetOrder) return false;
      if (!canTransitionOrderStatus(targetOrder.status, 'Accepted')) {
        showToast(
          `Order ${orderId} is already ${targetOrder.status} and cannot be accepted.`,
          'error'
        );
        return false;
      }

      const nowIso = new Date().toISOString();
      const updatedOrders = updateOrderStorage(orderId, {
        status: 'Accepted',
        acceptedAt: nowIso,
        adminNote: adminNote.trim(),
        statusHistory: [
          ...(targetOrder.statusHistory || []),
          {
            status: 'Accepted',
            timestamp: nowIso,
            actorRole: ROLES.ADMIN,
            note: adminNote.trim() || 'Order approved by Admin — awaiting payment',
          },
        ],
      });

      let updatedNotifications = data.notifications;
      if (data.settings?.notificationPreferences?.statusUpdates !== false) {
        updatedNotifications = createAppNotification(data.notifications, {
          orderId,
          recipientRole: ROLES.DISTRIBUTOR,
          type: 'Order Approved',
          title: `Order ${orderId} Approved — Payment Due`,
          description: `Admin accepted order ${orderId} (₹${Number(
            targetOrder.grandTotal || targetOrder.totalAmount
          ).toLocaleString('en-IN')}). Please complete payment.`,
          timestamp: nowIso,
        });
      }

      setData((prev) => ({
        ...prev,
        orders: updatedOrders,
        notifications: updatedNotifications,
      }));
      showToast(`Order ${orderId} accepted and approval sent to Distributor.`);
      return true;
    },
    [createAppNotification, data.notifications, data.orders, data.settings, showToast]
  );

  const rejectOrder = useCallback(
    (orderId, reason) => {
      const cleanReason = (reason || '').trim();
      if (!cleanReason) {
        showToast('Please provide a specific rejection reason.', 'error');
        return false;
      }

      const targetOrder = data.orders.find((o) => o.id === orderId);
      if (!targetOrder) return false;
      if (!canTransitionOrderStatus(targetOrder.status, 'Rejected')) {
        showToast(
          `Order ${orderId} is already ${targetOrder.status} and cannot be rejected.`,
          'error'
        );
        return false;
      }

      const nowIso = new Date().toISOString();
      const updatedOrders = updateOrderStorage(orderId, {
        status: 'Rejected',
        rejectedAt: nowIso,
        rejectionReason: cleanReason,
        statusHistory: [
          ...(targetOrder.statusHistory || []),
          {
            status: 'Rejected',
            timestamp: nowIso,
            actorRole: ROLES.ADMIN,
            note: cleanReason,
          },
        ],
      });

      let updatedNotifications = data.notifications;
      if (data.settings?.notificationPreferences?.statusUpdates !== false) {
        updatedNotifications = createAppNotification(data.notifications, {
          orderId,
          recipientRole: ROLES.DISTRIBUTOR,
          type: 'Order Rejected',
          title: `Order ${orderId} Rejected`,
          description: `Admin rejected order ${orderId}. Reason: ${cleanReason}`,
          timestamp: nowIso,
        });
      }

      setData((prev) => ({
        ...prev,
        orders: updatedOrders,
        notifications: updatedNotifications,
      }));
      showToast(`Order ${orderId} rejected.`, 'info');
      return true;
    },
    [createAppNotification, data.notifications, data.orders, data.settings, showToast]
  );

  // --- STEP 5 & 6: DISTRIBUTOR PAYS FOR ACCEPTED ORDER ---
  const payOrder = useCallback(
    (orderId, { paymentMethod, paymentReference = '', paymentNotes = '' }) => {
      const targetOrder = data.orders.find((o) => o.id === orderId);
      if (!targetOrder) return false;

      if (targetOrder.status !== 'Accepted') {
        showToast('Only Admin-approved orders can be paid.', 'error');
        return false;
      }

      if (targetOrder.paymentStatus === 'Paid') {
        showToast(`Order ${orderId} is already marked as Paid.`, 'info');
        return false;
      }

      const nowIso = new Date().toISOString();
      const methodLabel = paymentMethod || 'UPI / GPay / PhonePe';
      const refClean = paymentReference.trim();
      const notesClean = paymentNotes.trim();

      const updatedOrders = updateOrderStorage(orderId, {
        paymentStatus: 'Paid',
        paidAt: nowIso,
        paymentMethod: methodLabel,
        paymentReference: refClean,
        paymentNotes: notesClean,
        statusHistory: [
          ...(targetOrder.statusHistory || []),
          {
            status: 'Paid',
            timestamp: nowIso,
            actorRole: ROLES.DISTRIBUTOR,
            note: `Paid via ${methodLabel}${refClean ? ` (Ref: ${refClean})` : ''}`,
          },
        ],
      });

      const distributorLabel = targetOrder.distributorName || 'Distributor';
      const updatedNotifications = createAppNotification(data.notifications, {
        orderId,
        recipientRole: ROLES.ADMIN,
        type: 'Payment Received',
        title: `Payment Received — ${orderId} (Paid)`,
        description: `${distributorLabel} paid ₹${Number(
          targetOrder.grandTotal || targetOrder.totalAmount
        ).toLocaleString('en-IN')} via ${methodLabel}${
          refClean ? ` (Ref: ${refClean})` : ''
        }.`,
        timestamp: nowIso,
      });

      setData((prev) => ({
        ...prev,
        orders: updatedOrders,
        notifications: updatedNotifications,
      }));
      showToast(`Payment confirmed for ${orderId}! Status is now Paid.`);
      return true;
    },
    [createAppNotification, data.notifications, data.orders, showToast]
  );

  const editPendingOrder = useCallback(
    (orderId, updates) => {
      const target = data.orders.find((o) => o.id === orderId);
      if (!target) return false;
      if (target.status !== 'Pending') {
        showToast(
          `Order ${orderId} is ${target.status} and cannot be edited.`,
          'error'
        );
        return false;
      }

      const nextItems = (updates.items || target.items).map((item) => {
        const qty = Number(item.quantity);
        const price = Number(item.unitPrice);
        return {
          ...item,
          quantity: qty,
          unitPrice: price,
          total: calculateItemTotal(qty, price),
        };
      });

      const pricingToUse = {
        discountEnabled: target.discountEnabled ?? false,
        discountType: target.discountType || 'percentage',
        discountValue: target.discountValue || 0,
        taxEnabled: target.taxEnabled ?? false,
        taxRate: target.taxRate || 0,
      };

      const totals = calculateOrderTotals(nextItems, pricingToUse);

      const updatedOrders = updateOrderStorage(orderId, {
        ...updates,
        items: nextItems,
        subtotal: totals.subtotal,
        discount: totals.discount,
        tax: totals.tax,
        grandTotal: totals.grandTotal,
        totalAmount: totals.grandTotal,
      });

      setData((prev) => ({ ...prev, orders: updatedOrders }));
      showToast(`Order ${orderId} updated.`);
      return true;
    },
    [data.orders, showToast]
  );

  const cancelPendingOrder = useCallback(
    (orderId, reason = 'Cancelled by Distributor') => {
      const target = data.orders.find((o) => o.id === orderId);
      if (!target) return false;
      if (target.status !== 'Pending') {
        showToast(
          `Only Pending orders can be cancelled (current status: ${target.status}).`,
          'error'
        );
        return false;
      }

      const updatedOrders = cancelOrderStorage(orderId, reason);
      let updatedNotifications = data.notifications;
      if (data.settings?.notificationPreferences?.statusUpdates !== false) {
        updatedNotifications = createAppNotification(data.notifications, {
          orderId,
          recipientRole: ROLES.ADMIN,
          type: 'Order Cancelled',
          title: `Order ${orderId} Cancelled`,
          description: `Pending order ${orderId} was cancelled: ${reason}`,
        });
      }

      setData((prev) => ({
        ...prev,
        orders: updatedOrders,
        notifications: updatedNotifications,
      }));
      showToast(`Order ${orderId} cancelled.`, 'info');
      return true;
    },
    [createAppNotification, data.notifications, data.orders, data.settings, showToast]
  );

  // --- COMPANY PROFILE ---
  const updateCompanyProfile = useCallback(
    (profileUpdates) => {
      const nextProfile = { ...data.companyProfile, ...profileUpdates };
      setStorageItem(STORAGE_KEYS.COMPANY_PROFILE, nextProfile);
      setData((prev) => ({ ...prev, companyProfile: nextProfile }));
      showToast('Company profile saved successfully.');
    },
    [data.companyProfile, showToast]
  );

  // --- SETTINGS & DATA MANAGEMENT ---
  const updateSettings = useCallback((settingsUpdates) => {
    setData((prev) => {
      const nextSettings = {
        ...prev.settings,
        ...settingsUpdates,
        pricingConfig: {
          ...prev.settings.pricingConfig,
          ...(settingsUpdates.pricingConfig || {}),
        },
        notificationPreferences: {
          ...prev.settings.notificationPreferences,
          ...(settingsUpdates.notificationPreferences || {}),
        },
      };
      setStorageItem(STORAGE_KEYS.SETTINGS, nextSettings);
      return { ...prev, settings: nextSettings };
    });
  }, []);

  const clearDemoData = useCallback(() => {
    const cleared = clearDemoDataStorage();
    setData((prev) => ({
      ...prev,
      orders: cleared.orders,
      notifications: cleared.notifications,
      cart: cleared.cart,
    }));
    showToast('Orders, notifications, and cart cleared.', 'info');
  }, [showToast]);

  const resetApplication = useCallback(() => {
    const fresh = resetApplicationStorage();
    setData(fresh);
    showToast('Application restored to default sample data.');
  }, [showToast]);

  const importBackupData = useCallback(
    (rawJson) => {
      const result = importApplicationData(rawJson);
      if (!result.success) {
        showToast(result.error || 'Invalid backup file.', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        ...result.data,
      }));
      showToast('Backup imported successfully!');
      return true;
    },
    [showToast]
  );

  const visibleOrders = useMemo(
    () =>
      currentRole === ROLES.ADMIN
        ? data.orders
        : data.orders.filter(
            (o) =>
              (o.distributorName || 'Shree Ganesh Distributors') ===
              activeDistributorName
          ),
    [activeDistributorName, currentRole, data.orders]
  );

  const roleNotifications = useMemo(
    () => data.notifications.filter((n) => n.recipientRole === currentRole),
    [currentRole, data.notifications]
  );

  const unreadNotificationsCount = useMemo(
    () => roleNotifications.filter((n) => !n.read).length,
    [roleNotifications]
  );

  const cartItemCount = useMemo(() => data.cart.length, [data.cart]);

  const cartTotalUnits = useMemo(
    () => data.cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
    [data.cart]
  );

  const value = useMemo(
    () => ({
      ...data,
      visibleOrders,
      activeDistributorName,
      activeDistributor,
      selectDistributor,
      addDistributor,
      currentRole,
      switchRole,
      roleNotifications,
      unreadNotificationsCount,
      cartItemCount,
      cartTotalUnits,
      cartDrawerOpen,
      openCartDrawer,
      closeCartDrawer,
      flyItems,
      cartBump,
      triggerFlyToCart,
      toasts,
      showToast,
      dismissToast,
      addProduct,
      updateProduct,
      toggleProductActive,
      deleteProduct,
      addToCart,
      updateCartItemQty,
      removeFromCart,
      clearCart,
      createOrder,
      acceptOrder,
      rejectOrder,
      payOrder,
      editPendingOrder,
      cancelPendingOrder,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      updateCompanyProfile,
      updateSettings,
      clearDemoData,
      resetApplication,
      importBackupData,
    }),
    [
      data,
      visibleOrders,
      activeDistributorName,
      activeDistributor,
      selectDistributor,
      addDistributor,
      currentRole,
      switchRole,
      roleNotifications,
      unreadNotificationsCount,
      cartItemCount,
      cartTotalUnits,
      cartDrawerOpen,
      openCartDrawer,
      closeCartDrawer,
      flyItems,
      cartBump,
      triggerFlyToCart,
      toasts,
      showToast,
      dismissToast,
      addProduct,
      updateProduct,
      toggleProductActive,
      deleteProduct,
      addToCart,
      updateCartItemQty,
      removeFromCart,
      clearCart,
      createOrder,
      acceptOrder,
      rejectOrder,
      payOrder,
      editPendingOrder,
      cancelPendingOrder,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      updateCompanyProfile,
      updateSettings,
      clearDemoData,
      resetApplication,
      importBackupData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
