/**
 * Normalizes a requested shipping speed key.
 * @param {string} speed
 * @returns {'standard'|'express'|'sameday'}
 */
function normalizeShippingSpeed(speed) {
    const val = String(speed || '').trim().toLowerCase();
    if (val === 'express' || val === 'sameday') return val;
    return 'standard';
}

/**
 * Validates a coupon code against a subtotal, customer purchase history, and per-user usage.
 * @param {string} code The coupon code (case-insensitive)
 * @param {number} subtotal The current subtotal of the cart
 * @param {boolean} isFirstOrder Whether this is the customer's first order
 * @param {Object} couponsMap Database of coupons
 * @param {Object|null} usageContext Optional per-user usage context { userUsageMap, usedCount }
 * @returns {Object} Validation result { isValid: boolean, discount: number, message: string, type: string }
 */
function validateCoupon(code, subtotal, isFirstOrder, couponsMap = {}, usageContext = null) {
    const safeSubtotal = Math.max(0, Number(subtotal) || 0);
    const uppercaseCode = (code || '').trim().toUpperCase();
    if (!uppercaseCode) {
        return { isValid: false, discount: 0, message: 'Please enter a coupon code.' };
    }

    const coupon = couponsMap && Object.prototype.hasOwnProperty.call(couponsMap, uppercaseCode)
        ? couponsMap[uppercaseCode]
        : null;
    if (!coupon) {
        return { isValid: false, discount: 0, message: 'Invalid coupon code.' };
    }

    if (coupon.active === false) {
        return { isValid: false, discount: 0, message: 'This coupon is currently inactive.' };
    }

    // Expiry check (if expiry is set)
    if (coupon.expiry) {
        const rawExpiry = String(coupon.expiry).trim();
        const expiryDate = /^\d{4}-\d{2}-\d{2}$/.test(rawExpiry)
            ? new Date(`${rawExpiry}T23:59:59`)
            : new Date(rawExpiry);
        if (!isNaN(expiryDate.getTime()) && expiryDate < new Date()) {
            return { isValid: false, discount: 0, message: 'Coupon code has expired.' };
        }
    }

    // Minimum cart value check
    const minCart = Math.max(0, Number(coupon.minCart) || 0);
    if (minCart > 0 && safeSubtotal < minCart) {
        return {
            isValid: false,
            discount: 0,
            message: `Minimum cart value of ₹${minCart} required for coupon ${uppercaseCode}.`
        };
    }

    // First order only check
    if (coupon.type === 'first_order' && !isFirstOrder) {
        return {
            isValid: false,
            discount: 0,
            message: `Coupon ${uppercaseCode} is only valid on your first order.`
        };
    }

    // Per-user usage check (when usage context is supplied)
    if (usageContext && typeof usageContext === 'object') {
        const usedByUser = usageContext.userUsageMap
            ? (Number(usageContext.userUsageMap[uppercaseCode]) || 0)
            : (Number(usageContext.usedCount) || 0);
        const maxUses = Number(coupon.maxUsesPerUser) > 0
            ? Number(coupon.maxUsesPerUser)
            : (coupon.multiUse === true ? Infinity : 1);
        if (usedByUser >= maxUses) {
            return {
                isValid: false,
                discount: 0,
                message: `Coupon ${uppercaseCode} has already been used on your account.`
            };
        }
    }

    // Calculate discount value, safely bounded to [0, safeSubtotal]
    let discount = 0;
    const rawVal = Math.max(0, Number(coupon.value) || 0);
    if (coupon.type === 'percent') {
        const clampedPct = Math.min(100, rawVal);
        discount = Math.round((safeSubtotal * clampedPct) / 100);
    } else if (coupon.type === 'flat' || coupon.type === 'first_order') {
        discount = rawVal;
    } else if (coupon.type === 'freeship') {
        discount = 0; // Handled in delivery calculations
    }
    discount = Math.min(safeSubtotal, Math.max(0, discount));

    return {
        isValid: true,
        discount,
        message: coupon.type === 'freeship'
            ? 'Free delivery coupon applied!'
            : `Coupon '${uppercaseCode}' applied: ₹${discount} off!`,
        type: coupon.type
    };
}

/**
 * Single source of truth for SriMart cart & checkout money calculations.
 * Uses 18% GST inclusive across both cart and checkout.
 * @param {Array} cartItems Array of { id, quantity }
 * @param {string} couponCode Applied coupon code
 * @param {boolean} isFirstOrder Whether this is the customer's first order
 * @param {boolean} hasGiftWrap Whether gift wrapping is selected
 * @param {Object} couponsMap Coupons database
 * @param {Array} productsList Products catalog
 * @param {string|Object} shippingOrOptions Shipping speed ('standard'|'express'|'sameday') or options { shippingSpeed, usageContext }
 * @param {Object|null} usageContext Optional { userUsageMap } when 7th arg is shippingSpeed string
 * @returns {Object} Computed totals
 */
function calculateCartTotals(
    cartItems,
    couponCode,
    isFirstOrder,
    hasGiftWrap = false,
    couponsMap = {},
    productsList = [],
    shippingOrOptions = 'standard',
    usageContext = null
) {
    let shippingSpeedRaw = shippingOrOptions;
    let resolvedUsage = usageContext;
    if (shippingOrOptions && typeof shippingOrOptions === 'object') {
        shippingSpeedRaw = shippingOrOptions.shippingSpeed;
        resolvedUsage = shippingOrOptions.usageContext || usageContext;
    }
    const shippingSpeed = normalizeShippingSpeed(shippingSpeedRaw);

    let subtotal = 0;
    let originalSubtotal = 0;

    if (Array.isArray(cartItems)) {
        cartItems.forEach(item => {
            if (!item) return;
            const prod = Array.isArray(productsList) ? productsList.find(p => p && p.id === item.id) : null;
            const qty = Math.max(0, parseInt(item.quantity, 10) || 0);
            if (prod && qty > 0) {
                const sellPrice = Math.max(0, Number(prod.discountPrice) || 0);
                const listPrice = Math.max(sellPrice, Number(prod.price) || 0);
                subtotal += sellPrice * qty;
                originalSubtotal += listPrice * qty;
            }
        });
    }

    if (!Array.isArray(cartItems) || cartItems.length === 0 || subtotal <= 0) {
        return {
            subtotal: 0,
            originalSubtotal: 0,
            savings: 0,
            couponDiscount: 0,
            deliveryFee: 0,
            giftWrapFee: 0,
            tax: 0,
            total: 0,
            shippingSpeed,
            couponValid: true,
            couponMessage: ''
        };
    }

    // Coupon validation
    let couponDiscount = 0;
    let isFreeshipCoupon = false;
    let couponValid = true;
    let couponMessage = '';
    const trimmedCode = (couponCode || '').trim().toUpperCase();

    if (trimmedCode) {
        const validation = validateCoupon(trimmedCode, subtotal, isFirstOrder, couponsMap, resolvedUsage);
        couponValid = !!validation.isValid;
        couponMessage = validation.message || '';
        if (validation.isValid) {
            couponDiscount = Math.min(subtotal, Math.max(0, Number(validation.discount) || 0));
            if (validation.type === 'freeship') {
                isFreeshipCoupon = true;
            }
        }
    }

    // Delivery Fee calculation
    let deliveryFee = 0;
    if (shippingSpeed === 'express') {
        deliveryFee = 99;
    } else if (shippingSpeed === 'sameday') {
        deliveryFee = 199;
    } else {
        deliveryFee = (subtotal > 500 || isFreeshipCoupon) ? 0 : 50;
    }

    // Gift wrap fee
    const giftWrapFee = hasGiftWrap ? 30 : 0;

    // Subtotal after coupon (clamped >= 0) and before delivery/giftwrap
    const afterCoupon = Math.max(0, subtotal - couponDiscount);

    // Grand total calculation (clamped >= 0)
    const total = Math.max(0, afterCoupon + deliveryFee + giftWrapFee);

    // Single GST rule: 18% GST inclusive in the final payable total
    const tax = Math.round((total * 0.18) / 1.18);

    return {
        subtotal,
        originalSubtotal,
        savings: Math.max(0, originalSubtotal - subtotal),
        couponDiscount,
        deliveryFee,
        giftWrapFee,
        tax,
        total,
        shippingSpeed,
        couponValid,
        couponMessage
    };
}

if (typeof window !== 'undefined') {
    window.validateCoupon = validateCoupon;
    window.calculateCartTotals = calculateCartTotals;
    window.normalizeShippingSpeed = normalizeShippingSpeed;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { validateCoupon, calculateCartTotals, normalizeShippingSpeed };
}
