/**
 * SriMart Admin Data Layer (Promise-based API backed by localStorage).
 * All admin panel reads and writes go through window.adminApi so a future
 * backend (Node/Express/SQL) can replace this single module.
 */
(function (global) {
    'use strict';

    const KEYS = {
        PRODUCTS: 'srimart_admin_products',
        DELETED_PRODUCTS: 'srimart_deleted_products',
        USERS: 'srimart_users',
        CURRENT_USER: 'srimart_currentUser',
        CUSTOM_COUPONS: 'srimart_custom_coupons',
        DELETED_COUPONS: 'srimart_deleted_coupons',
        COUPON_USAGE: 'srimart_coupon_usage',
        REVIEWS: 'srimart_reviews',
        CATEGORIES: 'srimart_admin_categories',
        BANNERS: 'srimart_admin_banners',
        SETTINGS: 'srimart_admin_settings',
        ACTIVITY_LOG: 'srimart_activity_log'
    };

    const BASE_COUPONS = {
        'WELCOME100': { type: 'flat', value: 100, minCart: 500, active: true, expiry: '' },
        'SAVE20': { type: 'percent', value: 20, minCart: 0, active: true, expiry: '' },
        'FIRSTORDER': { type: 'first_order', value: 150, minCart: 0, active: true, expiry: '' },
        'FREESHIP': { type: 'freeship', value: 0, minCart: 0, active: true, expiry: '' }
    };

    function safeParse(raw, fallback) {
        if (!raw) return fallback;
        try {
            const parsed = JSON.parse(raw);
            return parsed !== null && parsed !== undefined ? parsed : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function readJSON(key, fallback) {
        return safeParse(localStorage.getItem(key), fallback);
    }

    function writeJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return { ok: true };
        } catch (err) {
            const name = (err && err.name) || '';
            const msg = (err && err.message) || '';
            const isQuota = !!(
                name === 'QuotaExceededError' ||
                name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
                (err && (err.code === 22 || err.code === 1014)) ||
                /quota/i.test(`${name} ${msg}`)
            );
            return {
                ok: false,
                error: isQuota ? 'QuotaExceededError' : (name || 'StorageError'),
                quotaExceeded: isQuota,
                message: isQuota
                    ? 'Storage is full - remove large images or old data'
                    : 'Could not save changes to storage.'
            };
        }
    }

    function getActorLabel() {
        const cur = readJSON(KEYS.CURRENT_USER, null);
        return cur ? `${cur.name || 'Admin'} (${cur.phone || cur.id})` : 'Admin';
    }

    function appendActivity(action, details = '') {
        const logs = readJSON(KEYS.ACTIVITY_LOG, []);
        const list = Array.isArray(logs) ? [...logs] : [];
        const actId = (typeof generateId === 'function')
            ? generateId('act_')
            : ('act_' + (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : (Date.now() + '_' + Math.random().toString(36).slice(2, 8))));
        list.unshift({
            id: actId,
            actor: getActorLabel(),
            action,
            details,
            timestamp: new Date().toISOString()
        });
        const trimmed = list.slice(0, 200);
        const res = writeJSON(KEYS.ACTIVITY_LOG, trimmed);
        if (!res.ok) {
            // Try smaller slice if log storage is tight, never throw
            writeJSON(KEYS.ACTIVITY_LOG, trimmed.slice(0, 50));
        }
    }

    function getBaseProductIdSet() {
        const list = global.SriMartData && Array.isArray(global.SriMartData.baseProductIds)
            ? global.SriMartData.baseProductIds
            : [];
        return new Set(list);
    }

    function isUpcomingProduct(p) {
        if (!p || typeof p !== 'object') return false;
        if (p.launchStatus === 'upcoming') return true;
        return !!(p.launchDate && (Number(p.price) || 0) === 0 && (Number(p.stock) || 0) === 0);
    }

    function isAddedByAdmin(p) {
        if (!p || typeof p !== 'object') return false;
        if (p.addedByAdmin === true) return true;
        const baseSet = getBaseProductIdSet();
        if (baseSet.size > 0 && !baseSet.has(p.id)) return true;
        return /^p_\d{10,}$/.test(String(p.id || ''));
    }

    function getMergedProductsSync() {
        const baseList = (global.SriMartData && Array.isArray(global.SriMartData.products))
            ? global.SriMartData.products
            : [];
        const stored = readJSON(KEYS.PRODUCTS, null);
        const deletedIds = new Set(readJSON(KEYS.DELETED_PRODUCTS, []));

        let merged;
        if (!Array.isArray(stored)) {
            merged = baseList.filter(p => p && !deletedIds.has(p.id));
        } else {
            const storedMap = new Map(stored.filter(Boolean).map(p => [p.id, p]));
            merged = stored.filter(p => p && !deletedIds.has(p.id));
            baseList.forEach(p => {
                if (p && !storedMap.has(p.id) && !deletedIds.has(p.id)) {
                    merged.push(p);
                }
            });
        }

        // Order newest products first: admin/createdAt products descending first, then catalog order
        const withTs = merged.filter(p => p.createdAt);
        const withoutTs = merged.filter(p => !p.createdAt);
        withTs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return [...withTs, ...withoutTs];
    }

    function syncCouponsGlobal() {
        const custom = readJSON(KEYS.CUSTOM_COUPONS, {});
        const deleted = new Set(readJSON(KEYS.DELETED_COUPONS, []));
        const combined = {};

        Object.keys(BASE_COUPONS).forEach(code => {
            if (!deleted.has(code)) {
                combined[code] = { ...BASE_COUPONS[code] };
            }
        });
        if (custom && typeof custom === 'object') {
            Object.keys(custom).forEach(code => {
                if (!deleted.has(code) && custom[code]) {
                    combined[code] = { ...custom[code] };
                }
            });
        }
        global.SriMartCoupons = combined;
        return combined;
    }

    function scanAllOrdersSync() {
        const users = readJSON(KEYS.USERS, []);
        const usersMap = {};
        if (Array.isArray(users)) {
            users.forEach(u => {
                if (u && u.id) usersMap[u.id] = u;
            });
        }

        const orders = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (!key || !key.startsWith('srimart_orders_')) continue;

            const userOrders = readJSON(key, null);
            if (!Array.isArray(userOrders)) continue;

            const userId = key.slice('srimart_orders_'.length);
            const user = usersMap[userId];
            userOrders.forEach(ord => {
                if (!ord || typeof ord !== 'object') return;
                const customerName = ord.customerName
                    || (ord.shippingAddress && ord.shippingAddress.name)
                    || (user && user.name)
                    || (userId === 'guest' ? 'Guest Customer' : 'Customer');
                const customerPhone = ord.customerPhone
                    || (ord.shippingAddress && ord.shippingAddress.phone)
                    || (user && user.phone)
                    || (userId === 'guest' ? 'Guest' : userId);

                orders.push({
                    ...ord,
                    _storageKey: key,
                    _userId: userId,
                    _customerName: customerName,
                    _customerPhone: customerPhone
                });
            });
        }

        return orders.sort((a, b) => {
            const ta = new Date(a.date).getTime();
            const tb = new Date(b.date).getTime();
            return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
        });
    }

    const adminApi = {
        writeJSON,
        readJSON,
        isUpcomingProduct,
        isAddedByAdmin,

        // --- Products ---
        async getProducts() {
            return getMergedProductsSync();
        },

        async saveProduct(productData) {
            const products = [...getMergedProductsSync()];
            const deletedIds = new Set(readJSON(KEYS.DELETED_PRODUCTS, []));
            const id = productData.id || ((typeof generateId === 'function')
                ? generateId('p_')
                : ('p_' + (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : (Date.now() + '_' + Math.random().toString(36).slice(2, 8)))));
            const existingIdx = products.findIndex(p => p.id === id);

            const price = Math.max(0, Number(productData.price) || 0);
            const discountPrice = Math.max(0, Number(productData.discountPrice) || 0);
            const stock = Math.max(0, parseInt(productData.stock, 10) || 0);
            const images = Array.isArray(productData.images) && productData.images.length > 0
                ? productData.images
                : [(typeof getPlaceholderImage === 'function' ? getPlaceholderImage(productData.name || 'Image') : '')];

            let saved;
            const isEdit = existingIdx > -1;
            if (isEdit) {
                const prev = products[existingIdx];
                const extra = Array.isArray(prev.images) ? prev.images.slice(1) : [];
                const mergedImages = images.length === 1 && extra.length > 0 && productData.preserveExtraImages
                    ? [images[0], ...extra]
                    : images;

                saved = {
                    ...prev,
                    name: productData.name,
                    brand: productData.brand || prev.brand || 'SriMart',
                    category: productData.category,
                    price,
                    discountPrice,
                    stock,
                    images: mergedImages,
                    description: productData.description !== undefined ? productData.description : (prev.description || ''),
                    featured: !!productData.featured,
                    deal: !!productData.deal,
                    updatedAt: new Date().toISOString()
                };
                products[existingIdx] = saved;
            } else {
                saved = {
                    id,
                    name: productData.name,
                    category: productData.category,
                    subcategory: productData.subcategory || (productData.category + ' Item'),
                    brand: productData.brand || 'SriMart',
                    price,
                    discountPrice,
                    stock,
                    images,
                    rating: 4.5,
                    reviewCount: 0,
                    specs: ['General: Authentic Product'],
                    description: productData.description || 'Quality product curated by SriMart administrators.',
                    featured: !!productData.featured,
                    deal: !!productData.deal,
                    addedByAdmin: true,
                    createdAt: new Date().toISOString()
                };
                products.unshift(saved);
            }

            // Write main products payload first so storage quota failure leaves everything intact
            const prodWrite = writeJSON(KEYS.PRODUCTS, products);
            if (!prodWrite.ok) {
                return { success: false, ...prodWrite };
            }

            deletedIds.delete(id);
            writeJSON(KEYS.DELETED_PRODUCTS, Array.from(deletedIds));
            if (global.SriMartData) {
                global.SriMartData.products = products;
            }
            appendActivity(isEdit ? 'Updated Product' : 'Created Product', `${saved.name} (${saved.id})`);
            return { success: true, product: saved, ...saved };
        },

        async updateProductStock(id, stock) {
            const products = [...getMergedProductsSync()];
            const idx = products.findIndex(p => p.id === id);
            if (idx === -1) return { success: false, message: 'Product not found.' };
            const nextStock = Math.max(0, parseInt(stock, 10) || 0);
            products[idx] = { ...products[idx], stock: nextStock };
            const res = writeJSON(KEYS.PRODUCTS, products);
            if (!res.ok) return { success: false, ...res };
            if (global.SriMartData) {
                global.SriMartData.products = products;
            }
            appendActivity('Updated Stock', `${products[idx].name}: stock -> ${products[idx].stock}`);
            return { success: true, product: products[idx] };
        },

        async deleteProduct(id) {
            const products = getMergedProductsSync();
            const target = products.find(p => p.id === id);
            const filtered = products.filter(p => p.id !== id);
            const deletedIds = new Set(readJSON(KEYS.DELETED_PRODUCTS, []));
            deletedIds.add(id);

            const delWrite = writeJSON(KEYS.DELETED_PRODUCTS, Array.from(deletedIds));
            if (!delWrite.ok) return { success: false, ...delWrite };
            const prodWrite = writeJSON(KEYS.PRODUCTS, filtered);
            if (!prodWrite.ok) return { success: false, ...prodWrite };

            if (global.SriMartData) {
                global.SriMartData.products = filtered;
            }
            appendActivity('Deleted Product', target ? `${target.name} (${id})` : id);
            return { success: true };
        },

        // --- Orders ---
        async getOrders() {
            return scanAllOrdersSync();
        },

        async getOrdersByUser(userId) {
            const key = `srimart_orders_${userId}`;
            const list = readJSON(key, []);
            return Array.isArray(list) ? list : [];
        },

        async updateOrderStatus(orderId, status, storageKey) {
            const isCancelOrReturn = (s) => s === 'Cancelled' || s === 'Returned';

            const applyStockAdjustmentForTransition = (order, nextStatus) => {
                const items = Array.isArray(order.items) ? order.items : [];
                if (items.length === 0) return { nextStockRestored: !!order.stockRestored };

                const wasRestored = !!order.stockRestored || isCancelOrReturn(order.status);
                const nowCancelled = isCancelOrReturn(nextStatus);

                let deltas = [];
                let nextStockRestored = !!order.stockRestored;

                if (!wasRestored && nowCancelled) {
                    // Order moving from active state -> Cancelled/Returned: restore stock once
                    deltas = items.map(it => ({ id: it.id, delta: Math.max(0, parseInt(it.quantity, 10) || 1) }));
                    nextStockRestored = true;
                } else if (order.stockRestored && !nowCancelled) {
                    // Admin re-activated a previously restored order: re-deduct stock
                    deltas = items.map(it => ({ id: it.id, delta: -(Math.max(0, parseInt(it.quantity, 10) || 1)) }));
                    nextStockRestored = false;
                }

                if (deltas.length > 0) {
                    if (typeof global.adjustProductStockBatch === 'function') {
                        const stockRes = global.adjustProductStockBatch(deltas);
                        if (!stockRes || !stockRes.success) return { error: stockRes };
                    } else {
                        const deltaMap = new Map();
                        deltas.forEach(d => deltaMap.set(d.id, (deltaMap.get(d.id) || 0) + d.delta));
                        const products = getMergedProductsSync().map(p => {
                            if (!p || !deltaMap.has(p.id) || isUpcomingProduct(p)) return p;
                            return { ...p, stock: Math.max(0, (Number(p.stock) || 0) + deltaMap.get(p.id)) };
                        });
                        const w = writeJSON(KEYS.PRODUCTS, products);
                        if (!w.ok) return { error: w };
                        if (global.SriMartData) global.SriMartData.products = products;
                    }
                }
                return { nextStockRestored };
            };

            const tryUpdateKey = (key) => {
                const ords = readJSON(key, null);
                if (!Array.isArray(ords)) return null;
                const idx = ords.findIndex(o => o && String(o.id) === String(orderId));
                if (idx === -1) return null;
                const prevOrder = ords[idx];
                const prevStatus = prevOrder.status;

                const stockSync = applyStockAdjustmentForTransition(prevOrder, status);
                if (stockSync && stockSync.error) return { errorResult: stockSync.error };

                const history = Array.isArray(prevOrder.statusHistory) ? [...prevOrder.statusHistory] : [];
                history.push({ status, updatedAt: new Date().toISOString() });
                const copy = [...ords];
                copy[idx] = {
                    ...prevOrder,
                    status,
                    stockRestored: stockSync.nextStockRestored,
                    statusHistory: history
                };
                const res = writeJSON(key, copy);
                if (!res.ok) return { errorResult: res };
                appendActivity('Updated Order Status', `${orderId}: ${prevStatus} -> ${status}${stockSync.nextStockRestored && !prevOrder.stockRestored ? ' (Stock restored)' : ''}`);
                return { order: copy[idx] };
            };

            if (storageKey && storageKey.startsWith('srimart_orders_')) {
                const result = tryUpdateKey(storageKey);
                if (result && result.errorResult) return { success: false, ...result.errorResult };
                if (result && result.order) return { success: true, order: result.order };
            }

            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith('srimart_orders_')) {
                    const result = tryUpdateKey(key);
                    if (result && result.errorResult) return { success: false, ...result.errorResult };
                    if (result && result.order) return { success: true, order: result.order };
                }
            }
            return { success: false, message: 'Order record not found.' };
        },

        // --- Users / Customers ---
        async getUsers() {
            const users = readJSON(KEYS.USERS, []);
            return Array.isArray(users) ? users : [];
        },

        async getCustomers() {
            const users = await this.getUsers();
            const orders = scanAllOrdersSync();
            const statsByUser = {};

            orders.forEach(o => {
                const uid = o._userId;
                if (!statsByUser[uid]) {
                    statsByUser[uid] = { orderCount: 0, totalSpent: 0 };
                }
                statsByUser[uid].orderCount += 1;
                if (o.status !== 'Cancelled' && o.status !== 'Returned') {
                    statsByUser[uid].totalSpent += Number(o.total) || 0;
                }
            });

            return users
                .filter(u => u && u.role !== 'admin' && !u.isAdmin)
                .map(u => {
                    const st = statsByUser[u.id] || { orderCount: 0, totalSpent: 0 };
                    const createdFallback = (() => {
                        const match = String(u.id || '').match(/^user_(\d{10,})$/);
                        return match ? new Date(Number(match[1])).toISOString() : null;
                    })();
                    return {
                        id: u.id,
                        name: u.name || 'Customer',
                        phone: u.phone || '-',
                        joinedDate: u.createdAt || createdFallback,
                        blocked: !!u.blocked,
                        orderCount: st.orderCount,
                        totalSpent: st.totalSpent
                    };
                });
        },

        async setUserBlocked(userId, blocked) {
            const users = await this.getUsers();
            const idx = users.findIndex(u => u && u.id === userId);
            if (idx === -1) return { success: false, message: 'User not found.' };
            if (users[idx].role === 'admin' || users[idx].isAdmin) {
                return { success: false, message: 'Administrator accounts cannot be blocked.' };
            }
            users[idx] = { ...users[idx], blocked: !!blocked };
            const res = writeJSON(KEYS.USERS, users);
            if (!res.ok) return { success: false, ...res };
            appendActivity(blocked ? 'Blocked Customer' : 'Unblocked Customer', `${users[idx].name} (${users[idx].phone})`);
            return { success: true, blocked: users[idx].blocked };
        },

        async changeAdminPassword(userId, currentPassword, newPassword) {
            if (typeof global.hashPassword !== 'function' || typeof global.generateSalt !== 'function') {
                return { success: false, message: 'Security module unavailable.' };
            }
            if (currentPassword === newPassword) {
                return { success: false, message: 'New password must be different from your current password' };
            }
            const users = await this.getUsers();
            const idx = users.findIndex(u => u && u.id === userId);
            if (idx === -1) return { success: false, message: 'Account not found.' };

            const user = users[idx];
            if (user.passwordHash && user.salt) {
                const computed = await global.hashPassword(currentPassword, user.salt);
                if (computed !== user.passwordHash) {
                    return { success: false, message: 'Current password is incorrect.' };
                }
            } else if (user.password !== undefined) {
                if (user.password !== currentPassword) {
                    return { success: false, message: 'Current password is incorrect.' };
                }
            } else {
                return { success: false, message: 'Current password could not be verified.' };
            }

            const newSalt = global.generateSalt();
            const newHash = await global.hashPassword(newPassword, newSalt);
            const updatedUser = { ...users[idx], salt: newSalt, passwordHash: newHash };
            delete updatedUser.password;
            users[idx] = updatedUser;
            const res = writeJSON(KEYS.USERS, users);
            if (!res.ok) return { success: false, ...res };
            appendActivity('Changed Password', user.phone);
            return { success: true };
        },

        // --- Coupons ---
        async getCoupons() {
            const custom = readJSON(KEYS.CUSTOM_COUPONS, {});
            const deleted = new Set(readJSON(KEYS.DELETED_COUPONS, []));
            const usageMap = readJSON(KEYS.COUPON_USAGE, {});
            const orders = scanAllOrdersSync();

            const orderUsageCounts = {};
            orders.forEach(o => {
                if (o.couponCode) {
                    const code = String(o.couponCode).toUpperCase();
                    orderUsageCounts[code] = (orderUsageCounts[code] || 0) + 1;
                }
            });

            const combined = {};
            Object.keys(BASE_COUPONS).forEach(code => {
                if (!deleted.has(code)) {
                    combined[code] = { ...BASE_COUPONS[code], isDefault: true };
                }
            });
            if (custom && typeof custom === 'object') {
                Object.keys(custom).forEach(code => {
                    if (!deleted.has(code) && custom[code]) {
                        combined[code] = {
                            ...combined[code],
                            ...custom[code],
                            isDefault: Object.prototype.hasOwnProperty.call(BASE_COUPONS, code)
                        };
                    }
                });
            }

            return Object.keys(combined).map(code => {
                const c = combined[code];
                const trackedCount = Number(usageMap && usageMap[code]) || 0;
                const usageCount = Math.max(trackedCount, orderUsageCounts[code] || 0, Number(c.usageCount) || 0);
                return {
                    code,
                    type: c.type || 'flat',
                    value: Number(c.value) || 0,
                    minCart: Number(c.minCart) || 0,
                    expiry: c.expiry || '',
                    active: c.active !== false,
                    isDefault: !!c.isDefault,
                    usageCount
                };
            });
        },

        async saveCoupon(couponData, originalCode = '') {
            const code = String(couponData.code || '').trim().toUpperCase();
            if (!code) return { success: false, message: 'Coupon code is required.' };

            const custom = { ...(readJSON(KEYS.CUSTOM_COUPONS, {}) || {}) };
            const deleted = new Set(readJSON(KEYS.DELETED_COUPONS, []));

            if (originalCode && originalCode !== code) {
                delete custom[originalCode];
                if (Object.prototype.hasOwnProperty.call(BASE_COUPONS, originalCode)) {
                    deleted.add(originalCode);
                }
            }

            deleted.delete(code);
            custom[code] = {
                type: couponData.type || 'flat',
                value: couponData.type === 'freeship' ? 0 : (Number(couponData.value) || 0),
                minCart: Number(couponData.minCart) || 0,
                expiry: couponData.expiry || '',
                active: couponData.active !== false
            };

            const res1 = writeJSON(KEYS.CUSTOM_COUPONS, custom);
            if (!res1.ok) return { success: false, ...res1 };
            writeJSON(KEYS.DELETED_COUPONS, Array.from(deleted));
            syncCouponsGlobal();
            appendActivity(originalCode ? 'Updated Coupon' : 'Created Coupon', code);
            return { success: true, coupon: { code, ...custom[code] } };
        },

        async toggleCouponActive(code, active) {
            const upperCode = String(code || '').trim().toUpperCase();
            const custom = { ...(readJSON(KEYS.CUSTOM_COUPONS, {}) || {}) };
            const existing = custom[upperCode] || BASE_COUPONS[upperCode];
            if (!existing) return { success: false, message: 'Coupon not found.' };

            custom[upperCode] = { ...existing, active: !!active };
            const res = writeJSON(KEYS.CUSTOM_COUPONS, custom);
            if (!res.ok) return { success: false, ...res };
            syncCouponsGlobal();
            appendActivity(active ? 'Activated Coupon' : 'Deactivated Coupon', upperCode);
            return { success: true, coupon: custom[upperCode] };
        },

        async deleteCoupon(code) {
            const upperCode = String(code || '').trim().toUpperCase();
            const custom = { ...(readJSON(KEYS.CUSTOM_COUPONS, {}) || {}) };
            const deleted = new Set(readJSON(KEYS.DELETED_COUPONS, []));

            delete custom[upperCode];
            if (Object.prototype.hasOwnProperty.call(BASE_COUPONS, upperCode)) {
                deleted.add(upperCode);
            }

            const res1 = writeJSON(KEYS.CUSTOM_COUPONS, custom);
            if (!res1.ok) return { success: false, ...res1 };
            const res2 = writeJSON(KEYS.DELETED_COUPONS, Array.from(deleted));
            if (!res2.ok) return { success: false, ...res2 };
            syncCouponsGlobal();
            appendActivity('Deleted Coupon', upperCode);
            return { success: true };
        },

        // --- Reviews ---
        async getReviews() {
            const products = getMergedProductsSync();
            const productMap = new Map(products.map(p => [p.id, p]));
            const allReviewsObj = readJSON(KEYS.REVIEWS, {});
            const list = [];

            if (allReviewsObj && typeof allReviewsObj === 'object') {
                Object.keys(allReviewsObj).forEach(prodId => {
                    if (!Array.isArray(allReviewsObj[prodId])) return;
                    const prod = productMap.get(prodId);
                    allReviewsObj[prodId].forEach(rev => {
                        if (!rev || typeof rev !== 'object') return;
                        list.push({
                            ...rev,
                            productId: prodId,
                            productName: prod ? prod.name : `Product (${prodId})`,
                            hidden: !!rev.hidden
                        });
                    });
                });
            }

            return list.sort((a, b) => {
                const ta = new Date(a.date).getTime();
                const tb = new Date(b.date).getTime();
                return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
            });
        },

        async toggleReviewHidden(productId, reviewId, hidden) {
            const allReviewsObj = readJSON(KEYS.REVIEWS, {});
            if (!allReviewsObj || !Array.isArray(allReviewsObj[productId])) return { success: false, message: 'Review not found.' };

            const idx = allReviewsObj[productId].findIndex(r => String(r.id) === String(reviewId));
            if (idx === -1) return { success: false, message: 'Review not found.' };
            allReviewsObj[productId][idx] = { ...allReviewsObj[productId][idx], hidden: !!hidden };
            const res = writeJSON(KEYS.REVIEWS, allReviewsObj);
            if (!res.ok) return { success: false, ...res };
            appendActivity(hidden ? 'Hid Review' : 'Unhid Review', `${productId} / ${reviewId}`);
            return { success: true };
        },

        async deleteReview(productId, reviewId) {
            const allReviewsObj = readJSON(KEYS.REVIEWS, {});
            if (!allReviewsObj || !Array.isArray(allReviewsObj[productId])) return { success: false, message: 'Review not found.' };

            allReviewsObj[productId] = allReviewsObj[productId].filter(r => String(r.id) !== String(reviewId));
            if (allReviewsObj[productId].length === 0) {
                delete allReviewsObj[productId];
            }
            const res = writeJSON(KEYS.REVIEWS, allReviewsObj);
            if (!res.ok) return { success: false, ...res };
            appendActivity('Deleted Review', `${productId} / ${reviewId}`);
            return { success: true };
        },

        // --- Categories (with rename propagation & product-count delete block) ---
        async getCategories() {
            const stored = readJSON(KEYS.CATEGORIES, null);
            if (Array.isArray(stored) && stored.length > 0) return stored;
            if (global.SriMartData && Array.isArray(global.SriMartData.categories)) {
                return global.SriMartData.categories.map(c => ({ ...c }));
            }
            return [];
        },

        async saveCategories(categories, renameInfo = null, activityAction = 'Updated Categories', activityDetails = null) {
            if (!Array.isArray(categories) || categories.length === 0) {
                return { success: false, message: 'At least one category must remain.' };
            }
            const cleanCats = categories.map(c => ({
                name: String(c.name || '').trim(),
                icon: String(c.icon || 'fas fa-tag').trim() || 'fas fa-tag',
                image: String(c.image || (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(c.name || 'Category') : '')).trim(),
                heroImage: c.heroImage || c.image || (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(c.name || 'Category') : ''),
                tagline: String(c.tagline || '').trim(),
                accentColor: c.accentColor || '#0B6E4F',
                subcategories: Array.isArray(c.subcategories) ? c.subcategories.filter(Boolean) : []
            }));

            const catRes = writeJSON(KEYS.CATEGORIES, cleanCats);
            if (!catRes.ok) return { success: false, ...catRes };

            if (renameInfo && renameInfo.oldName && renameInfo.newName && renameInfo.oldName !== renameInfo.newName) {
                const oldLower = renameInfo.oldName.toLowerCase();
                const products = getMergedProductsSync().map(p => {
                    if (p && String(p.category || '').toLowerCase() === oldLower) {
                        return { ...p, category: renameInfo.newName };
                    }
                    return p;
                });
                const prodRes = writeJSON(KEYS.PRODUCTS, products);
                if (!prodRes.ok) return { success: false, ...prodRes };
                if (global.SriMartData) global.SriMartData.products = products;
            }

            if (global.SriMartData) global.SriMartData.categories = cleanCats;
            appendActivity(activityAction, activityDetails || `${cleanCats.length} categories`);
            return { success: true, categories: cleanCats };
        },

        async deleteCategory(categoryName) {
            const targetName = String(categoryName || '').trim();
            const products = getMergedProductsSync();
            const attachedCount = products.filter(p => p && String(p.category || '').toLowerCase() === targetName.toLowerCase()).length;
            if (attachedCount > 0) {
                return {
                    success: false,
                    blocked: true,
                    message: `Cannot delete "${targetName}" — ${attachedCount} product${attachedCount === 1 ? ' still uses' : 's still use'} this category.`
                };
            }

            const categories = await this.getCategories();
            const nextCats = categories.filter(c => String(c.name || '').toLowerCase() !== targetName.toLowerCase());
            if (nextCats.length === categories.length) {
                return { success: false, message: 'Category not found.' };
            }
            if (nextCats.length === 0) {
                return { success: false, message: 'Cannot delete the last remaining category.' };
            }

            const res = await this.saveCategories(nextCats, null, 'Deleted Category', targetName);
            return res;
        },

        // --- Banners / Store Settings / Activity Log ---
        async getBanners() {
            const stored = readJSON(KEYS.BANNERS, null);
            if (stored && typeof stored === 'object') return stored;
            return {
                promoSlides: (global.SriMartData && global.SriMartData.promoSlides) || [],
                spotlightSlides: (global.SriMartData && global.SriMartData.spotlightSlides) || []
            };
        },

        async saveBanners(banners) {
            const res = writeJSON(KEYS.BANNERS, banners);
            if (!res.ok) return { success: false, ...res };
            appendActivity('Updated Banners', 'Home hero/promo slides');
            return { success: true, banners };
        },

        async getSettings() {
            const defaults = {
                shopName: 'SriMart',
                logo: '../assets/logo/logo.png',
                phone: '+91-800-SRIMART',
                email: 'support@srimart.com',
                deliveryCharge: 50,
                freeShippingThreshold: 500,
                lowStockThreshold: 10,
                announcementText: ''
            };
            const stored = readJSON(KEYS.SETTINGS, {});
            return { ...defaults, ...(stored && typeof stored === 'object' ? stored : {}) };
        },

        async saveSettings(settings, activityAction = 'Updated Store Settings', activityDetails = null) {
            const current = await this.getSettings();
            const merged = { ...current, ...settings };
            const res = writeJSON(KEYS.SETTINGS, merged);
            if (!res.ok) return { success: false, ...res };
            appendActivity(activityAction, activityDetails || merged.shopName || 'Settings');
            return { success: true, settings: merged };
        },

        async getActivityLog() {
            const logs = readJSON(KEYS.ACTIVITY_LOG, []);
            return Array.isArray(logs) ? logs : [];
        },

        async clearActivityLog() {
            const res = writeJSON(KEYS.ACTIVITY_LOG, []);
            if (!res.ok) return { success: false, ...res };
            return { success: true };
        },

        async logActivity(action, details = '') {
            appendActivity(action, details);
            return { success: true };
        }
    };

    global.adminApi = adminApi;
})(typeof window !== 'undefined' ? window : globalThis);
