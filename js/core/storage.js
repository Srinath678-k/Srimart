function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function safeParse(keyOrJson, fallback = null, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    if (keyOrJson === null || keyOrJson === undefined) return fallback;
    let raw = keyOrJson;
    if (storage && typeof storage.getItem === 'function') {
      const fromStore = storage.getItem(keyOrJson);
      if (fromStore !== null && fromStore !== undefined) {
        raw = fromStore;
      }
    }
    if (typeof raw === 'string') {
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    }
    return fallback;
  } catch (e) {
    return fallback;
  }
}

if (typeof window !== 'undefined') {
  window.safeParse = safeParse;
}

function generateId(prefix = '') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return prefix ? `${prefix}${crypto.randomUUID()}` : crypto.randomUUID();
  }
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}${Date.now()}_${rand}`;
}

if (typeof window !== 'undefined') {
  window.generateId = generateId;
}

function formatPrice(amountInINR) {
  const amount = Number.isFinite(Number(amountInINR)) ? Number(amountInINR) : 0;
  return `₹${amount.toLocaleString('en-IN')}`;
}

function showToast(message, type = 'success') {
  if (typeof document === 'undefined') return;
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
  const color = type === 'success' ? 'var(--success-color, #10b981)' : 'var(--error-color, #ef4444)';
  toast.innerHTML = `
    <i class="fas ${icon}" style="color: ${color}; font-size: 1.2rem;"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

const USER_SPECIFIC_KEYS = [
    'srimart_cart',
    'srimart_wishlist',
    'srimart_orders',
    'srimart_delivery_loc',
    'srimart_cart_totals',
    'srimart_buy_now',
    'srimart_recent_searches',
    'srimart_addresses',
    'srimart_saved_card',
    'srimart_saved_upi',
    'srimart_wallet',
    'srimart_wallet_transactions',
    'srimart_user_coupon_usage',
    'srimart_accent',
    'srimart_avatar',
    'srimart_notification_prefs',
    'srimart_devices',
    'srimart_gift_cards',
    'srimart_user_notifications',
    'srimart_notifications'
];

const MIGRATABLE_GLOBAL_KEYS = [
    'srimart_addresses',
    'srimart_saved_card',
    'srimart_saved_upi',
    'srimart_wallet',
    'srimart_accent',
    'srimart_avatar',
    'srimart_notification_prefs',
    'srimart_devices',
    'srimart_delivery_loc'
];

function sanitizeSavedCard(card) {
    if (!card) return null;
    if (typeof card === 'string') {
        const digits = card.replace(/\D/g, '');
        const last4 = digits.slice(-4);
        if (!last4) return null;
        return {
            brand: 'Card',
            last4,
            expiryMonth: '',
            expiryYear: '',
            holderName: ''
        };
    }
    if (typeof card === 'object') {
        const last4 = String(card.last4 || '').replace(/\D/g, '').slice(-4);
        if (!last4) return null;
        return {
            brand: String(card.brand || 'Card').trim() || 'Card',
            last4,
            expiryMonth: String(card.expiryMonth || '').replace(/\D/g, '').slice(0, 2),
            expiryYear: String(card.expiryYear || '').replace(/\D/g, '').slice(-2),
            holderName: String(card.holderName || '').trim()
        };
    }
    return null;
}

function migrateLegacyGlobalKeysForUser(userId) {
    if (!userId || userId === 'guest') return;
    MIGRATABLE_GLOBAL_KEYS.forEach(baseKey => {
        const legacyRaw = localStorage.getItem(baseKey);
        if (legacyRaw === null) return;

        const targetKey = `${baseKey}_${userId}`;
        if (localStorage.getItem(targetKey) === null) {
            let parsedVal;
            try {
                parsedVal = JSON.parse(legacyRaw);
            } catch (e) {
                parsedVal = legacyRaw;
            }

            if (baseKey === 'srimart_saved_card') {
                const normalizedCard = sanitizeSavedCard(parsedVal);
                if (normalizedCard) {
                    localStorage.setItem(targetKey, JSON.stringify(normalizedCard));
                }
            } else if (baseKey === 'srimart_wallet') {
                const numericBal = Math.max(0, Number(parsedVal) || 0);
                localStorage.setItem(targetKey, JSON.stringify(numericBal));
            } else {
                localStorage.setItem(targetKey, JSON.stringify(parsedVal));
            }
        }
        localStorage.removeItem(baseKey);
    });

    // Optional one-time guest wishlist merge into newly logged-in customer's wishlist
    try {
        const active = safeParse('srimart_currentUser', null);
        const isAdm = !!(active && active.id === userId && (active.role === 'admin' || active.isAdmin));
        if (!isAdm) {
            ['srimart_wishlist_guest', 'srimart_wishlist'].forEach(guestKey => {
                const rawGuest = localStorage.getItem(guestKey);
                if (rawGuest === null) return;
                try {
                    const guestItems = safeParse(rawGuest, []);
                    if (Array.isArray(guestItems) && guestItems.length > 0) {
                        const targetWlKey = `srimart_wishlist_${userId}`;
                        let existing = safeParse(targetWlKey, []);
                        if (!Array.isArray(existing)) existing = [];
                        const merged = Array.from(new Set([...existing, ...guestItems]));
                        localStorage.setItem(targetWlKey, JSON.stringify(merged));
                    }
                } catch (e) {}
                localStorage.removeItem(guestKey);
            });
        }
    } catch (e) {}
}

function getUserId() {
    try {
        const user = safeParse('srimart_currentUser', null);
        if (user && user.id) {
            migrateLegacyGlobalKeysForUser(user.id);
            return user.id;
        }
        return 'guest';
    } catch (e) {
        return 'guest';
    }
}

function getKey(baseKey) {
    if (USER_SPECIFIC_KEYS.includes(baseKey)) {
        return `${baseKey}_${getUserId()}`;
    }
    return baseKey;
}

function getItem(baseKey, defaultValue = null) {
    const val = localStorage.getItem(getKey(baseKey));
    if (val === null || val === undefined) return defaultValue;
    try {
        const parsed = JSON.parse(val);
        return parsed !== null && parsed !== undefined ? parsed : defaultValue;
    } catch (e) {
        return val;
    }
}

function setItem(baseKey, value) {
    localStorage.setItem(getKey(baseKey), JSON.stringify(value));
}

function removeItem(baseKey) {
    localStorage.removeItem(getKey(baseKey));
}

function removeUserSpecificData(userId) {
    if (!userId) return;
    USER_SPECIFIC_KEYS.forEach(baseKey => {
        localStorage.removeItem(`${baseKey}_${userId}`);
    });
}

// Named operations that trigger state publications
function getCart() {
    return getItem('srimart_cart', []);
}

function setCart(cart) {
    setItem('srimart_cart', cart);
    if (typeof publish === 'function') publish('cart', cart);
}

function getWishlist() {
    const userId = getUserId();
    if (userId === 'guest') return [];
    try {
        const user = safeParse('srimart_currentUser', null);
        if (user && (user.role === 'admin' || user.isAdmin)) return [];
    } catch (e) {}
    return getItem('srimart_wishlist', []);
}

function setWishlist(wishlist) {
    if (getUserId() === 'guest') return;
    setItem('srimart_wishlist', wishlist);
    if (typeof publish === 'function') publish('wishlist', wishlist);
}

function getCurrentUser() {
    const raw = localStorage.getItem('srimart_currentUser');
    if (!raw) return null;
    try {
        const user = JSON.parse(raw);
        // Session expiry check (24 hours = 86400000 ms)
        if (user && user.timestamp && (Date.now() - user.timestamp > 86400000)) {
            localStorage.removeItem('srimart_currentUser');
            if (typeof publish === 'function') publish('currentUser', null);
            return null;
        }
        if (user && user.id) {
            migrateLegacyGlobalKeysForUser(user.id);
        }
        return user;
    } catch (e) {
        return null;
    }
}

function setCurrentUser(user) {
    if (user) {
        // Store only user metadata and role in session, NEVER password or hash
        const sessionUser = {
            id: user.id,
            name: user.name,
            phone: user.phone,
            email: user.email || '',
            dob: user.dob || '',
            gender: user.gender || '',
            role: user.role || (user.isAdmin ? 'admin' : 'user'),
            isAdmin: !!(user.role === 'admin' || user.isAdmin),
            timestamp: Date.now()
        };
        localStorage.setItem('srimart_currentUser', JSON.stringify(sessionUser));
        migrateLegacyGlobalKeysForUser(sessionUser.id);
        if (typeof recordCurrentDevice === 'function') {
            recordCurrentDevice();
        }
        if (typeof publish === 'function') publish('currentUser', sessionUser);
    } else {
        localStorage.removeItem('srimart_currentUser');
        if (typeof publish === 'function') publish('currentUser', null);
    }
}

function getOrders() {
    return getItem('srimart_orders', []);
}

function setOrders(orders) {
    setItem('srimart_orders', orders);
    if (typeof publish === 'function') publish('orders', orders);
}

// General settings / collections
function getUsers() {
    return getItem('srimart_users', []);
}

function setUsers(users) {
    setItem('srimart_users', users);
}

function setTheme(theme) {
    localStorage.setItem('srimart_theme', theme);
}

function getAccent() {
    const val = getItem('srimart_accent', '');
    return typeof val === 'string' ? val : '';
}

function setAccent(accent) {
    setItem('srimart_accent', accent || '');
}

function getWalletBalance() {
    const val = Number(getItem('srimart_wallet', 0));
    return Number.isFinite(val) && val >= 0 ? val : 0;
}

function setWalletBalance(balance) {
    const num = Math.max(0, Number(balance) || 0);
    setItem('srimart_wallet', num);
}

function getWalletTransactions() {
    const raw = getItem('srimart_wallet_transactions', []);
    return Array.isArray(raw) ? raw : [];
}

function addWalletTransaction(tx) {
    if (!tx || typeof tx !== 'object') return;
    const list = getWalletTransactions();
    const entry = {
        id: tx.id || generateId('wtx_'),
        type: tx.type === 'credit' ? 'credit' : 'debit',
        amount: Math.max(0, Number(tx.amount) || 0),
        description: String(tx.description || '').trim(),
        orderId: tx.orderId ? String(tx.orderId) : '',
        balanceAfter: Number.isFinite(Number(tx.balanceAfter)) ? Number(tx.balanceAfter) : getWalletBalance(),
        date: tx.date || new Date().toISOString()
    };
    list.unshift(entry);
    setItem('srimart_wallet_transactions', list.slice(0, 100));
    return entry;
}

function getUserCouponUsage() {
    const stored = getItem('srimart_user_coupon_usage', {});
    const map = (stored && typeof stored === 'object' && !Array.isArray(stored)) ? { ...stored } : {};
    const orderCounts = {};
    const orders = getOrders();
    if (Array.isArray(orders)) {
        orders.forEach(o => {
            if (o && o.couponCode) {
                const code = String(o.couponCode).trim().toUpperCase();
                if (code) orderCounts[code] = (orderCounts[code] || 0) + 1;
            }
        });
    }
    Object.keys(orderCounts).forEach(code => {
        map[code] = Math.max(Number(map[code]) || 0, orderCounts[code]);
    });
    return map;
}

function recordUserCouponUsage(code) {
    const upper = String(code || '').trim().toUpperCase();
    if (!upper) return;
    const stored = getItem('srimart_user_coupon_usage', {});
    const map = (stored && typeof stored === 'object' && !Array.isArray(stored)) ? { ...stored } : {};
    map[upper] = (Number(map[upper]) || 0) + 1;
    setItem('srimart_user_coupon_usage', map);
}

function normalizeAddress(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const addressStr = String(raw.address !== undefined ? raw.address : (raw.full !== undefined ? raw.full : '')).trim();
    const pincodeStr = String(raw.pincode !== undefined ? raw.pincode : (raw.pin !== undefined ? raw.pin : '')).trim();
    return {
        id: String(raw.id || generateId('addr_')),
        label: String(raw.label || 'Address').trim().slice(0, 40),
        name: String(raw.name || '').trim().slice(0, 80),
        phone: String(raw.phone || '').trim().slice(0, 15),
        address: addressStr.slice(0, 250),
        locality: String(raw.locality || '').trim().slice(0, 100),
        city: String(raw.city || '').trim().slice(0, 80),
        state: String(raw.state || '').trim().slice(0, 60),
        pincode: pincodeStr.slice(0, 10),
        isDefault: !!raw.isDefault
    };
}

function getNormalizedAddresses() {
    const raw = getItem('srimart_addresses', []);
    if (!Array.isArray(raw)) return [];
    let changed = false;
    const list = [];
    raw.forEach(item => {
        const norm = normalizeAddress(item);
        if (!norm) return;
        if (item.full !== undefined || item.pin !== undefined || item.address === undefined || item.pincode === undefined) {
            changed = true;
        }
        list.push(norm);
    });
    if (list.length > 0 && !list.some(a => a.isDefault === true)) {
        list[0].isDefault = true;
        changed = true;
    }
    if (changed) {
        setItem('srimart_addresses', list);
    }
    return list;
}

function saveNormalizedAddresses(list) {
    const clean = (Array.isArray(list) ? list : []).map(normalizeAddress).filter(Boolean);
    if (clean.length > 0 && !clean.some(a => a.isDefault === true)) {
        clean[0].isDefault = true;
    }
    setItem('srimart_addresses', clean);
    return clean;
}

function validateAddressFields(input, options = {}) {
    const requireLabel = !!options.requireLabel;
    const d = input && typeof input === 'object' ? input : {};
    const sanitized = {
        label: String(d.label || '').trim().slice(0, 40),
        name: String(d.name || '').trim().slice(0, 80),
        phone: String(d.phone || '').replace(/\s+/g, '').slice(0, 15),
        pincode: String(d.pincode || '').replace(/\s+/g, '').slice(0, 10),
        address: String(d.address || '').trim().slice(0, 250),
        locality: String(d.locality || '').trim().slice(0, 100),
        city: String(d.city || '').trim().slice(0, 80),
        state: String(d.state || '').trim().slice(0, 60)
    };
    const errors = {};

    if (requireLabel && !sanitized.label) {
        errors.label = 'Label is required (e.g. Home, Work).';
    }
    if (!sanitized.name || sanitized.name.length < 2) {
        errors.name = 'Recipient name must be at least 2 characters.';
    }
    if (!/^[6-9][0-9]{9}$/.test(sanitized.phone)) {
        errors.phone = 'Enter a valid 10-digit mobile number starting with 6-9.';
    }
    if (!/^[1-9][0-9]{5}$/.test(sanitized.pincode)) {
        errors.pincode = 'Enter a valid 6-digit pincode (cannot start with 0).';
    }
    if (!sanitized.address || sanitized.address.length < 3) {
        errors.address = 'Address (area and street) is required.';
    }
    if (!sanitized.locality || sanitized.locality.length < 2) {
        errors.locality = 'Locality is required.';
    }
    if (!sanitized.city || sanitized.city.length < 2) {
        errors.city = 'City is required.';
    }
    if (!sanitized.state || sanitized.state.length < 2) {
        errors.state = 'State is required.';
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors,
        sanitized
    };
}

function getPlaceholderImage(label = 'SriMart') {
    const cleanLabel = String(label || 'SriMart').replace(/[<>&"]/g, '').substring(0, 24);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300" fill="none">` +
      `<rect width="300" height="300" fill="#f1f5f9"/>` +
      `<rect x="15" y="15" width="270" height="270" rx="12" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 6"/>` +
      `<path d="M120 115a20 20 0 100-40 20 20 0 000 40zm-40 85h160l-50-65-35 45-25-30-50 50z" fill="#94a3b8"/>` +
      `<text x="150" y="240" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="15" font-weight="600" fill="#64748b" text-anchor="middle">${cleanLabel}</text>` +
    `</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function isProductUpcoming(prod) {
    if (!prod || typeof prod !== 'object') return false;
    if (prod.launchStatus === 'upcoming') return true;
    if ((Number(prod.discountPrice) || 0) <= 0 || (Number(prod.price) || 0) <= 0) return true;
    if (prod.launchDate) {
        const dt = new Date(prod.launchDate);
        if (Number.isFinite(dt.getTime()) && dt.getTime() > Date.now() && (Number(prod.stock) || 0) <= 0) {
            return true;
        }
    }
    return false;
}

function getLiveCatalogProducts() {
    const baseList = (typeof window !== 'undefined' && window.SriMartData && Array.isArray(window.SriMartData.products))
        ? window.SriMartData.products
        : [];
    let stored = null;
    let deletedIds = new Set();
    try {
        const parsed = safeParse('srimart_admin_products', null);
        if (Array.isArray(parsed)) stored = parsed;
        const parsedDel = safeParse('srimart_deleted_products', null);
        if (Array.isArray(parsedDel)) deletedIds = new Set(parsedDel);
    } catch (e) {}

    if (!stored) return baseList.filter(p => p && !deletedIds.has(p.id));
    const storedMap = new Map(stored.filter(Boolean).map(p => [p.id, p]));
    const merged = stored.filter(p => p && !deletedIds.has(p.id));
    baseList.forEach(p => {
        if (p && !storedMap.has(p.id) && !deletedIds.has(p.id)) merged.push(p);
    });
    return merged;
}

function adjustProductStockBatch(deltas) {
    if (!Array.isArray(deltas) || deltas.length === 0) return { success: true };
    const deltaMap = new Map();
    deltas.forEach(d => {
        if (!d || !d.id) return;
        const n = Number(d.delta) || 0;
        if (n !== 0) deltaMap.set(d.id, (deltaMap.get(d.id) || 0) + n);
    });
    if (deltaMap.size === 0) return { success: true };

    const products = getLiveCatalogProducts().map(p => {
        if (!p || !deltaMap.has(p.id) || isProductUpcoming(p)) return p;
        const delta = deltaMap.get(p.id);
        const nextStock = Math.max(0, (Number(p.stock) || 0) + delta);
        return { ...p, stock: nextStock };
    });

    try {
        localStorage.setItem('srimart_admin_products', JSON.stringify(products));
        if (typeof window !== 'undefined' && window.SriMartData) {
            window.SriMartData.products = products;
        }
        return { success: true, products };
    } catch (err) {
        return { success: false, message: 'Failed to update product inventory.' };
    }
}

function enforceActiveUserSession(options = {}) {
    const current = getCurrentUser();
    let blockedMsg = '';
    try {
        blockedMsg = sessionStorage.getItem('srimart_auth_notice') || '';
    } catch (e) {}

    if (current) {
        const users = getUsers();
        const dbUser = Array.isArray(users) ? users.find(u => u && u.id === current.id) : null;
        if (dbUser && dbUser.blocked) {
            blockedMsg = 'Your account has been blocked. Please contact support.';
            setCurrentUser(null);
            try { sessionStorage.setItem('srimart_auth_notice', blockedMsg); } catch (e) {}
        }
    }

    const activeAfter = getCurrentUser();
    if (!activeAfter && options.redirectToLogin) {
        const baseLogin = (typeof window !== 'undefined' && typeof window.adjustUrl === 'function')
            ? window.adjustUrl('login.html')
            : 'login.html';
        const target = blockedMsg
            ? `${baseLogin}?msg=${encodeURIComponent(blockedMsg)}`
            : baseLogin;
        if (typeof window !== 'undefined') {
            if (blockedMsg && typeof window.showToast === 'function') {
                window.showToast(blockedMsg, 'error');
            }
            window.location.href = target;
        }
        return null;
    }
    return activeAfter;
}

function getSavedCard() {
    return sanitizeSavedCard(getItem('srimart_saved_card', null));
}

function setSavedCard(card) {
    const sanitized = sanitizeSavedCard(card);
    if (sanitized) {
        setItem('srimart_saved_card', sanitized);
    } else {
        removeItem('srimart_saved_card');
    }
}

function removeSavedCard() {
    removeItem('srimart_saved_card');
}

function getSavedUpi() {
    return getItem('srimart_saved_upi', '');
}

function setSavedUpi(upi) {
    setItem('srimart_saved_upi', String(upi || '').trim());
}

function removeSavedUpi() {
    removeItem('srimart_saved_upi');
}

function getAvatar() {
    const val = getItem('srimart_avatar', '');
    return typeof val === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(val) ? val : '';
}

function setAvatar(avatar) {
    const clean = typeof avatar === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(avatar) ? avatar : '';
    if (clean) {
        setItem('srimart_avatar', clean);
    } else {
        removeItem('srimart_avatar');
    }
    if (typeof publish === 'function') publish('avatar', clean);
}

function getNotificationPrefs() {
    return getItem('srimart_notification_prefs', { orders: true, promos: true });
}

function setNotificationPrefs(prefs) {
    setItem('srimart_notification_prefs', prefs || { orders: true, promos: true });
}

function getDeviceDetails() {
    if (typeof navigator === 'undefined') {
        return { browser: 'Browser', os: 'Unknown OS', type: 'Desktop', userAgent: '' };
    }
    const ua = navigator.userAgent || '';
    let browser = 'Unknown Browser';
    if (/edg\//i.test(ua)) browser = 'Microsoft Edge';
    else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = 'Opera';
    else if (/chrome|crios/i.test(ua)) browser = 'Google Chrome';
    else if (/firefox|fxios/i.test(ua)) browser = 'Mozilla Firefox';
    else if (/safari/i.test(ua)) browser = 'Apple Safari';
    else if (/msie|trident/i.test(ua)) browser = 'Internet Explorer';

    let os = 'Unknown OS';
    if (/windows/i.test(ua)) os = 'Windows';
    else if (/android/i.test(ua)) os = 'Android';
    else if (/ipad|iphone|ipod/i.test(ua)) os = 'iOS';
    else if (/macintosh|mac os x/i.test(ua)) os = 'macOS';
    else if (/linux/i.test(ua)) os = 'Linux';

    const isMobile = /mobile|android|iphone|ipad|ipod/i.test(ua);
    const type = isMobile ? 'Mobile' : 'Desktop';

    return {
        browser,
        os,
        type,
        userAgent: ua.slice(0, 160)
    };
}

function recordCurrentDevice() {
    const user = getCurrentUser();
    if (!user || user.id === 'guest') return null;
    const info = getDeviceDetails();
    const entry = {
        id: 'dev_' + user.id,
        browser: info.browser,
        os: info.os,
        type: info.type,
        isCurrent: true,
        lastActive: new Date().toISOString(),
        userAgent: info.userAgent
    };
    setItem('srimart_devices', [entry]);
    return entry;
}

function getDevices() {
    let list = getItem('srimart_devices', []);
    if (!Array.isArray(list) || list.length === 0) {
        const recorded = recordCurrentDevice();
        if (recorded) list = [recorded];
        else list = [];
    }
    return list;
}

function setDevices(devices) {
    setItem('srimart_devices', Array.isArray(devices) ? devices : []);
}

const DEMO_GIFT_CARDS = {
    'SRIGIFT100': { amount: 100, label: 'SriMart ₹100 Demo Gift Card' },
    'SRIGIFT250': { amount: 250, label: 'SriMart ₹250 Demo Gift Card' },
    'SRIGIFT500': { amount: 500, label: 'SriMart ₹500 Demo Gift Card' },
    'SRIGIFT1000': { amount: 1000, label: 'SriMart ₹1,000 Demo Gift Card' }
};

function getGiftCardRedemptions() {
    const raw = getItem('srimart_gift_cards', []);
    return Array.isArray(raw) ? raw : [];
}

function redeemGiftCard(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
        return { success: false, message: 'Please enter a gift card code.' };
    }
    const cardInfo = DEMO_GIFT_CARDS[code];
    if (!cardInfo) {
        return { success: false, message: 'Invalid gift card code. Try SRIGIFT100, SRIGIFT250, SRIGIFT500, or SRIGIFT1000.' };
    }
    const redemptions = getGiftCardRedemptions();
    if (redemptions.some(r => r && r.code === code)) {
        return { success: false, message: `Gift card ${code} has already been redeemed on this account.` };
    }
    const amount = cardInfo.amount;
    const currentBal = getWalletBalance();
    const newBal = currentBal + amount;
    setWalletBalance(newBal);
    const tx = addWalletTransaction({
        type: 'credit',
        amount,
        description: `Redeemed Gift Card (${code})`,
        balanceAfter: newBal
    });
    const record = {
        code,
        amount,
        label: cardInfo.label,
        redeemedAt: new Date().toISOString(),
        transactionId: tx ? tx.id : null
    };
    redemptions.unshift(record);
    setItem('srimart_gift_cards', redemptions);
    return {
        success: true,
        message: `Successfully redeemed ₹${amount} from gift card ${code}! Credited to your Demo Wallet.`,
        amount,
        code,
        balanceAfter: newBal,
        record
    };
}

function exportUserData() {
    const user = getCurrentUser();
    if (!user || user.id === 'guest') return null;
    const users = getUsers();
    const dbUser = Array.isArray(users) ? users.find(u => u && u.id === user.id) : null;
    const profileData = {
        id: user.id,
        name: (dbUser && dbUser.name) || user.name || '',
        phone: (dbUser && dbUser.phone) || user.phone || '',
        email: (dbUser && dbUser.email) || user.email || '',
        dob: (dbUser && dbUser.dob) || user.dob || '',
        gender: (dbUser && dbUser.gender) || user.gender || '',
        role: user.role || 'user'
    };
    return {
        exportedAt: new Date().toISOString(),
        store: 'SriMart',
        user: profileData,
        orders: getOrders(),
        addresses: getNormalizedAddresses(),
        wishlist: getWishlist(),
        notificationPreferences: getNotificationPrefs(),
        walletBalance: getWalletBalance(),
        walletTransactions: getWalletTransactions(),
        giftCardRedemptions: getGiftCardRedemptions()
    };
}

function getReviews() {
    return getItem('srimart_reviews', {});
}

function setReviews(reviews) {
    setItem('srimart_reviews', reviews);
}

function getCompareList() {
    return getItem('srimart_compare_list', []);
}

function setCompareList(list) {
    setItem('srimart_compare_list', list);
}

function getDeliveryLoc() {
    return getItem('srimart_delivery_loc', null);
}

function setDeliveryLoc(loc) {
    setItem('srimart_delivery_loc', loc);
}

function getRecentSearches() {
    return getItem('srimart_recent_searches', []);
}

function setRecentSearches(searches) {
    setItem('srimart_recent_searches', searches);
}

function copyToClipboard(text, successMsg = 'Copied to clipboard!') {
    if (!text && text !== 0) return Promise.resolve(false);
    const str = String(text);
    const notify = (msg, type = 'success') => {
        if (typeof window !== 'undefined') {
            if (typeof window.showToast === 'function') {
                window.showToast(msg, type);
            } else if (typeof window.notifyUser === 'function') {
                window.notifyUser(msg, type);
            }
        }
    };

    const fallbackExecCopy = () => {
        try {
            const textArea = document.createElement('textarea');
            textArea.value = str;
            textArea.style.position = 'fixed';
            textArea.style.top = '-9999px';
            textArea.style.left = '-9999px';
            textArea.style.opacity = '0';
            textArea.setAttribute('readonly', '');
            document.body.appendChild(textArea);
            textArea.focus({ preventScroll: true });
            textArea.select();
            textArea.setSelectionRange(0, 99999);
            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);
            if (successful) {
                notify(successMsg, 'success');
                return true;
            }
        } catch (err) {}
        notify('Press Ctrl+C to copy', 'info');
        return false;
    };

    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
        return navigator.clipboard.writeText(str).then(() => {
            notify(successMsg, 'success');
            return true;
        }).catch(() => fallbackExecCopy());
    }
    return Promise.resolve(fallbackExecCopy());
}

// Backward compatibility layer
if (typeof window !== 'undefined') {
    window.AppStorage = {
        USER_SPECIFIC_KEYS,
        getUserId,
        getKey,
        getItem,
        setItem,
        removeItem,
        removeUserSpecificData,
        migrateLegacyGlobalKeysForUser,
        getAvatar,
        setAvatar,
        getNotificationPrefs,
        setNotificationPrefs,
        getWalletTransactions,
        addWalletTransaction,
        getUserCouponUsage,
        recordUserCouponUsage,
        normalizeAddress,
        getNormalizedAddresses,
        saveNormalizedAddresses,
        validateAddressFields,
        isProductUpcoming,
        getLiveCatalogProducts,
        adjustProductStockBatch,
        enforceActiveUserSession,
        removeSavedUpi,
        getDeviceDetails,
        recordCurrentDevice,
        getDevices,
        setDevices,
        getGiftCardRedemptions,
        redeemGiftCard,
        exportUserData,
        getPlaceholderImage,
        escapeHtml,
        escapeAttr,
        formatPrice,
        showToast,
        copyToClipboard
    };
    Object.assign(window, {
        copyToClipboard,
        getWalletTransactions,
        addWalletTransaction,
        getUserCouponUsage,
        recordUserCouponUsage,
        normalizeAddress,
        getNormalizedAddresses,
        saveNormalizedAddresses,
        validateAddressFields,
        isProductUpcoming,
        getLiveCatalogProducts,
        adjustProductStockBatch,
        enforceActiveUserSession,
        removeSavedUpi,
        getDeviceDetails,
        recordCurrentDevice,
        getDevices,
        setDevices,
        getGiftCardRedemptions,
        redeemGiftCard,
        exportUserData,
        getPlaceholderImage,
        escapeHtml,
        escapeAttr,
        safeParse,
        generateId,
        formatPrice: window.formatPrice || formatPrice,
        showToast: window.showToast || showToast
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        safeParse,
        generateId,
        getPlaceholderImage,
        isProductUpcoming,
        getLiveCatalogProducts,
        escapeHtml,
        escapeAttr,
        formatPrice,
        showToast,
        copyToClipboard,
        getItem,
        setItem,
        removeItem
    };
}
