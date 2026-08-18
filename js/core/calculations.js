/**
 * Validates a coupon code against a subtotal and customer purchase history.
 * @param {string} code The coupon code (case-insensitive)
 * @param {number} subtotal The current subtotal of the cart
 * @param {boolean} isFirstOrder Whether this is the customer's first order
 * @param {Object} couponsMap Database of coupons
 * @returns {Object} Validation result { isValid: boolean, discount: number, message: string, type: string }
 */
function validateCoupon(code, subtotal, isFirstOrder, couponsMap = {}) {
    const uppercaseCode = (code || '').trim().toUpperCase();
    if (!uppercaseCode) {
        return { isValid: false, discount: 0, message: 'Please enter a coupon code.' };
    }

    const coupon = couponsMap[uppercaseCode];
    if (!coupon) {
        return { isValid: false, discount: 0, message: 'Invalid coupon code.' };
    }

    // Expiry check (if expiry is set)
    if (coupon.expiry) {
        const expiryDate = new Date(coupon.expiry);
        if (!isNaN(expiryDate.getTime()) && expiryDate < new Date()) {
            return { isValid: false, discount: 0, message: 'Coupon code has expired.' };
        }
    }

    // Minimum cart value check
    if (coupon.minCart && subtotal < coupon.minCart) {
        return { 
            isValid: false, 
            discount: 0, 
            message: `Minimum cart value of ₹${coupon.minCart} required for coupon ${uppercaseCode}.` 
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

    // Calculate discount value
    let discount = 0;
    if (coupon.type === 'percent') {
        discount = Math.round((subtotal * coupon.value) / 100);
    } else if (coupon.type === 'flat' || coupon.type === 'first_order') {
        discount = Math.min(subtotal, coupon.value);
    } else if (coupon.type === 'freeship') {
        discount = 0; // Handled in delivery calculations
    }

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
 * Calculates cart totals including subtotal, original total, delivery, coupon discount, gift wrap, and tax.
 * @param {Array} cartItems Array of { id, quantity }
 * @param {string} couponCode Applied coupon code
 * @param {boolean} isFirstOrder Whether this is the customer's first order
 * @param {boolean} hasGiftWrap Whether gift wrapping is selected
 * @param {Object} couponsMap Coupons database
 * @param {Array} productsList Products catalog
 * @returns {Object} Computed totals { subtotal, originalSubtotal, discount, deliveryFee, giftWrapFee, tax, total }
 */
function calculateCartTotals(cartItems, couponCode, isFirstOrder, hasGiftWrap = false, couponsMap = {}, productsList = []) {
    let subtotal = 0;
    let originalSubtotal = 0;

    cartItems.forEach(item => {
        const prod = productsList.find(p => p.id === item.id);
        if (prod) {
            subtotal += (prod.discountPrice * item.quantity);
            originalSubtotal += (prod.price * item.quantity);
        }
    });

    if (cartItems.length === 0) {
        return {
            subtotal: 0,
            originalSubtotal: 0,
            savings: 0,
            couponDiscount: 0,
            deliveryFee: 0,
            giftWrapFee: 0,
            tax: 0,
            total: 0
        };
    }

    // Coupon validation
    let couponDiscount = 0;
    let isFreeshipCoupon = false;
    if (couponCode) {
        const validation = validateCoupon(couponCode, subtotal, isFirstOrder, couponsMap);
        if (validation.isValid) {
            couponDiscount = validation.discount;
            if (validation.type === 'freeship') {
                isFreeshipCoupon = true;
            }
        }
    }

    // Delivery Fee calculation
    let deliveryFee = 0;
    // Standard rule: Free above ₹500, else ₹50
    if (subtotal > 500 || isFreeshipCoupon) {
        deliveryFee = 0;
    } else {
        deliveryFee = 50;
    }

    // Gift wrap fee
    const giftWrapFee = hasGiftWrap ? 30 : 0;

    // Subtotal after coupon and before delivery/giftwrap
    const afterCoupon = subtotal - couponDiscount;

    // Total calculation
    const total = Math.max(0, afterCoupon + deliveryFee + giftWrapFee);

    // Tax calculation: e.g. 5% GST included in the price
    const tax = Math.round(total * 0.05);

    return {
        subtotal,
        originalSubtotal,
        savings: originalSubtotal - subtotal,
        couponDiscount,
        deliveryFee,
        giftWrapFee,
        tax,
        total
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { validateCoupon, calculateCartTotals };
}

