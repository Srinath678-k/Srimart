document.addEventListener('DOMContentLoaded', () => {
    const cartContainer = document.getElementById('cart-items-container');
    const emptyState = document.getElementById('cart-empty-state');
    const cartWrapper = document.getElementById('cart-page-wrapper');

    const subtotalEl = document.getElementById('summary-subtotal');
    const discountEl = document.getElementById('summary-discount');
    const deliveryEl = document.getElementById('summary-delivery');
    const giftWrapRowEl = document.getElementById('summary-gift-wrap-row');
    const giftWrapEl = document.getElementById('summary-gift-wrap');
    const taxEl = document.getElementById('summary-tax');
    const totalEl = document.getElementById('summary-total');
    const savingsEl = document.getElementById('summary-savings');

    const couponInput = document.getElementById('coupon-input');
    const couponBtn = document.getElementById('coupon-btn');
    const couponMsg = document.getElementById('coupon-message');

    const giftWrapCheck = document.getElementById('gift-wrap-check');
    const checkoutBtn = document.getElementById('checkout-btn');
    const mobileCheckoutBtn = document.getElementById('mobile-cart-checkout-btn');
    const mobileCartBar = document.getElementById('mobile-cart-checkout-bar');
    const mobileCartTotal = document.getElementById('mobile-cart-total');

    function getProductsCatalog() {
        if (typeof getLiveCatalogProducts === 'function') {
            return getLiveCatalogProducts();
        }
        return window.SriMartData ? window.SriMartData.products : [];
    }

    function isUpcomingItem(prod) {
        if (typeof isProductUpcoming === 'function') return isProductUpcoming(prod);
        return !!(prod && (prod.launchStatus === 'upcoming' || !prod.price || prod.price <= 0));
    }

    function getCouponUsageCtx() {
        return {
            userUsageMap: typeof getUserCouponUsage === 'function' ? getUserCouponUsage() : {}
        };
    }

    function readSavedCheckoutOptions() {
        try {
            const raw = sessionStorage.getItem('srimart_checkout_options');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    return {
                        couponCode: String(parsed.couponCode || '').trim().toUpperCase(),
                        giftWrap: !!parsed.giftWrap
                    };
                }
            }
        } catch (e) {}
        return null;
    }

    function writeCheckoutOptions(couponCode, giftWrap) {
        try {
            sessionStorage.removeItem('srimart_last_totals');
            sessionStorage.setItem('srimart_checkout_options', JSON.stringify({
                couponCode: String(couponCode || '').trim().toUpperCase(),
                giftWrap: !!giftWrap
            }));
        } catch (e) {}
    }

    // Surface redirect toast if routed back from empty checkout
    try {
        const redirectToast = sessionStorage.getItem('srimart_cart_toast');
        if (redirectToast) {
            sessionStorage.removeItem('srimart_cart_toast');
            if (typeof window.showToast === 'function') {
                window.showToast(redirectToast, 'error');
            }
        }
    } catch (e) {}

    let currentCouponCode = String(getItem('srimart_applied_coupon', '') || '').trim().toUpperCase();
    const savedOpts = readSavedCheckoutOptions();
    if (savedOpts) {
        if (savedOpts.couponCode && !currentCouponCode) {
            currentCouponCode = savedOpts.couponCode;
        }
        if (giftWrapCheck) {
            giftWrapCheck.checked = !!savedOpts.giftWrap;
        }
    }
    if (couponInput && currentCouponCode) {
        couponInput.value = currentCouponCode;
    }

    function isFirstOrder() {
        const orders = getOrders();
        return Array.isArray(orders) ? orders.length === 0 : true;
    }

    function getCartStockIssues(cart, productsList) {
        const issues = [];
        cart.forEach(item => {
            const p = productsList.find(prod => prod && prod.id === item.id);
            if (!p) {
                issues.push(`Product ${item.id} is no longer available.`);
                return;
            }
            if (isUpcomingItem(p)) {
                issues.push(`${p.name} is an upcoming product and cannot be purchased yet.`);
                return;
            }
            const avail = Math.max(0, Number(p.stock) || 0);
            if (avail <= 0) {
                issues.push(`${p.name} is currently out of stock.`);
            } else if (item.quantity > avail) {
                issues.push(`Only ${avail} unit(s) of ${p.name} in stock (you have ${item.quantity}).`);
            }
        });
        return issues;
    }

    function renderCart() {
        const cart = getCart();

        if (!Array.isArray(cart) || cart.length === 0) {
            if (cartWrapper) cartWrapper.classList.add('hidden');
            if (emptyState) {
                emptyState.classList.remove('hidden');
            }
            document.body.classList.remove('cart-has-items');
            if (mobileCartBar) mobileCartBar.classList.add('hidden');
            writeCheckoutOptions(currentCouponCode, giftWrapCheck ? giftWrapCheck.checked : false);
            return;
        }

        if (cartWrapper) cartWrapper.classList.remove('hidden');
        if (emptyState) {
            emptyState.classList.add('hidden');
        }
        document.body.classList.add('cart-has-items');
        if (mobileCartBar) mobileCartBar.classList.remove('hidden');

        const productsList = getProductsCatalog();

        if (cartContainer) {
            cartContainer.innerHTML = cart.map(item => {
                const p = productsList.find(prod => prod && prod.id === item.id);
                if (!p) {
                    return `
                        <div class="cart-item cart-item-unavailable" data-id="${escapeHtml(item.id)}">
                            <div class="cart-item-message">
                                <div class="cart-item-error-title">Unavailable Product (${escapeHtml(item.id)})</div>
                                <div class="cart-item-error-description">Please remove this item to continue.</div>
                            </div>
                            <button type="button" class="delete-item-btn" aria-label="Remove item" title="Remove Item"><i class="fas fa-trash-alt"></i></button>
                        </div>
                    `;
                }

                const thumb = (Array.isArray(p.images) && p.images[0]) ? p.images[0] : (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(p.name || 'Image') : '');
                const itemSubtotal = (Number(p.discountPrice) || 0) * item.quantity;
                const availStock = Math.max(0, Number(p.stock) || 0);
                const upcoming = isUpcomingItem(p);
                let stockBadgeHtml = '';
                if (upcoming) {
                    stockBadgeHtml = '<div class="cart-stock-badge"><i class="fas fa-clock"></i> Upcoming item — cannot be ordered yet</div>';
                } else if (availStock <= 0) {
                    stockBadgeHtml = '<div class="cart-stock-badge"><i class="fas fa-exclamation-triangle"></i> Out of stock — remove before checkout</div>';
                } else if (item.quantity > availStock) {
                    stockBadgeHtml = `<div class="cart-stock-badge"><i class="fas fa-exclamation-triangle"></i> Only ${availStock} left in stock (reduce quantity)</div>`;
                } else if (availStock <= 5) {
                    stockBadgeHtml = `<div class="cart-stock-badge low-stock">Only ${availStock} left in stock</div>`;
                }

                const originalSubtotal = (Number(p.price) || 0) * item.quantity;
                const discountPercent = p.price > p.discountPrice
                    ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
                    : 0;
                return `
                    <div class="cart-item" data-id="${escapeHtml(p.id)}">
                        <a href="product-details.html?id=${encodeURIComponent(p.id)}" class="cart-item-image">
                            <img src="${escapeHtml(thumb)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('${escapeHtml(p.name || 'SriMart')}');">
                        </a>
                        <div class="cart-item-details">
                            <a href="product-details.html?id=${encodeURIComponent(p.id)}" class="cart-item-name-link">
                                <h3 class="cart-item-title">${escapeHtml(p.name)}</h3>
                            </a>
                            <div class="cart-item-meta">Brand: ${escapeHtml(p.brand)} &bull; Category: ${escapeHtml(p.category)}</div>
                            ${stockBadgeHtml}
                        </div>
                        <div class="cart-item-pricing">
                            <span class="cart-item-price">${formatPrice(itemSubtotal)}</span>
                            <span class="cart-item-original-price">${formatPrice(originalSubtotal)}</span>
                            ${discountPercent ? `<span class="cart-item-discount">${discountPercent}% off</span>` : ''}
                        </div>
                        <div class="cart-item-actions">
                            <div class="cart-item-controls">
                                <div class="quantity-stepper">
                                    <button type="button" class="qty-btn dec-qty" aria-label="Decrease quantity"><i class="fas fa-minus"></i></button>
                                    <span class="quantity-value">${item.quantity}</span>
                                    <button type="button" class="qty-btn inc-qty" aria-label="Increase quantity"><i class="fas fa-plus"></i></button>
                                </div>
                                <button type="button" class="delete-item-btn" aria-label="Remove item" title="Remove Item"><i class="fas fa-trash-alt"></i></button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        updateSummary();
        renderFbtSection();
    }

    function updateSummary() {
        const cart = getCart();
        const productsList = getProductsCatalog();
        const hasGiftWrap = giftWrapCheck ? giftWrapCheck.checked : false;
        const couponsMap = window.SriMartCoupons || {};
        const usageCtx = getCouponUsageCtx();

        const totals = calculateCartTotals(
            cart,
            currentCouponCode,
            isFirstOrder(),
            hasGiftWrap,
            couponsMap,
            productsList,
            'standard',
            usageCtx
        );

        let effectiveCoupon = currentCouponCode;
        if (currentCouponCode && Object.keys(couponsMap).length > 0 && totals.couponValid === false) {
            effectiveCoupon = '';
        }

        if (subtotalEl) subtotalEl.textContent = formatPrice(totals.originalSubtotal);
        if (savingsEl) savingsEl.textContent = formatPrice(totals.savings);
        if (discountEl) discountEl.textContent = totals.couponDiscount > 0 ? `-${formatPrice(totals.couponDiscount)}` : formatPrice(0);

        if (deliveryEl) {
            deliveryEl.innerHTML = totals.deliveryFee === 0
                ? '<span class="free-delivery">Free</span>'
                : formatPrice(totals.deliveryFee);
        }

        if (giftWrapRowEl) {
            giftWrapRowEl.classList.toggle('hidden', !(totals.giftWrapFee > 0));
            if (giftWrapEl) giftWrapEl.textContent = formatPrice(totals.giftWrapFee);
        }

        if (taxEl) taxEl.textContent = formatPrice(totals.tax);
        if (totalEl) totalEl.textContent = formatPrice(totals.total);
        if (mobileCartTotal) mobileCartTotal.textContent = `Total ${formatPrice(totals.total)}`;

        // Save checkout options only (NEVER precomputed monetary totals)
        writeCheckoutOptions(effectiveCoupon, hasGiftWrap);

        if (currentCouponCode && Object.keys(couponsMap).length > 0) {
            const validation = validateCoupon(currentCouponCode, totals.subtotal, isFirstOrder(), couponsMap, usageCtx);
            if (couponMsg) {
                couponMsg.textContent = validation.message;
                couponMsg.className = `coupon-message ${validation.isValid ? 'success' : 'error'}`;
            }
            if (!validation.isValid) {
                currentCouponCode = '';
                removeItem('srimart_applied_coupon');
                writeCheckoutOptions('', hasGiftWrap);
            }
        }
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            const cart = getCart();
            const productsList = getProductsCatalog();
            if (!Array.isArray(cart) || cart.length === 0) {
                if (window.showToast) window.showToast('Your cart is empty.', 'error');
                return;
            }
            const issues = getCartStockIssues(cart, productsList);
            if (issues.length > 0) {
                if (window.showToast) window.showToast(issues[0], 'error');
                return;
            }
            writeCheckoutOptions(currentCouponCode, giftWrapCheck ? giftWrapCheck.checked : false);
            window.location.href = typeof window.adjustUrl === 'function' ? window.adjustUrl('checkout.html') : 'checkout.html';
        });
    }
    if (mobileCheckoutBtn && checkoutBtn) {
        mobileCheckoutBtn.addEventListener('click', () => checkoutBtn.click());
    }

    // Attach cart change listeners
    if (cartContainer) {
        cartContainer.addEventListener('click', (e) => {
            const card = e.target.closest('.cart-item');
            if (!card) return;
            const productId = card.dataset.id;
            let cart = getCart();
            const itemIdx = cart.findIndex(c => c.id === productId);
            if (itemIdx === -1) return;

            const productsList = getProductsCatalog();
            const prod = productsList.find(p => p && p.id === productId);

            // Increment (respect stock)
            if (e.target.closest('.inc-qty')) {
                const availStock = prod ? Math.max(0, Number(prod.stock) || 0) : 0;
                if (prod && isUpcomingItem(prod)) {
                    if (window.showToast) window.showToast('Upcoming products cannot be ordered yet.', 'error');
                    return;
                }
                if (availStock <= 0) {
                    if (window.showToast) window.showToast(`${prod ? prod.name : 'Item'} is out of stock.`, 'error');
                    return;
                }
                const maxAllowed = Math.min(10, availStock);
                if (cart[itemIdx].quantity >= maxAllowed) {
                    const msg = cart[itemIdx].quantity >= availStock
                        ? `Only ${availStock} left in stock!`
                        : 'Maximum quantity reached';
                    if (window.showToast) window.showToast(msg, 'error');
                    return;
                }
                cart[itemIdx].quantity += 1;
                setCart(cart);
                return;
            }

            // Decrement
            if (e.target.closest('.dec-qty')) {
                if (cart[itemIdx].quantity > 1) {
                    cart[itemIdx].quantity -= 1;
                } else {
                    cart.splice(itemIdx, 1);
                }
                setCart(cart);
                return;
            }

            // Delete
            if (e.target.closest('.delete-item-btn')) {
                cart.splice(itemIdx, 1);
                setCart(cart);
                if (window.showToast) window.showToast('Item removed from cart');
                return;
            }
        });
    }

    if (giftWrapCheck) {
        giftWrapCheck.addEventListener('change', updateSummary);
    }

    // Coupon logic
    if (couponBtn && couponInput) {
        couponBtn.addEventListener('click', () => {
            const code = couponInput.value.trim().toUpperCase();
            if (!code) {
                if (window.showToast) window.showToast('Please enter a coupon code', 'error');
                return;
            }

            const cart = getCart();
            const productsList = getProductsCatalog();
            let subtotal = 0;
            cart.forEach(item => {
                const p = productsList.find(prod => prod && prod.id === item.id);
                if (p) subtotal += (Number(p.discountPrice) || 0) * item.quantity;
            });

            const validation = validateCoupon(code, subtotal, isFirstOrder(), window.SriMartCoupons || {}, getCouponUsageCtx());
            if (validation.isValid) {
                currentCouponCode = code;
                setItem('srimart_applied_coupon', code);
                updateSummary();
                if (window.showToast) window.showToast('Coupon applied successfully!', 'success');
            } else {
                if (couponMsg) {
                    couponMsg.textContent = validation.message;
                    couponMsg.className = 'coupon-message error';
                }
                if (window.showToast) window.showToast(validation.message, 'error');
            }
        });
    }

    // Frequently Bought Together (FBT)
    function renderFbtSection() {
        const fbtContainer = document.getElementById('fbt-container');
        if (!fbtContainer) return;

        const cart = getCart();
        if (cart.length === 0 || typeof getRecommendations !== 'function') {
            fbtContainer.classList.remove('is-visible');
            fbtContainer.classList.add('hidden');
            return;
        }

        const bundleItems = getRecommendations(null, { cart }, 3).filter(p => p && !isUpcomingItem(p) && (Number(p.stock) || 0) > 0);

        if (bundleItems.length === 0) {
            fbtContainer.classList.remove('is-visible');
            fbtContainer.classList.add('hidden');
            return;
        }

        fbtContainer.classList.remove('hidden');
        fbtContainer.classList.add('is-visible');

        const totalBundlePrice = bundleItems.reduce((sum, p) => sum + (Number(p.discountPrice) || 0), 0);
        const totalOriginalPrice = bundleItems.reduce((sum, p) => sum + (Number(p.price) || 0), 0);

        function updateBundleTotal() {
            const checkedBoxes = fbtContainer.querySelectorAll('.fbt-checkbox:checked');
            let sumBundle = 0;
            let sumOrig = 0;
            checkedBoxes.forEach(cb => {
                const p = bundleItems.find(item => item.id === cb.dataset.id);
                if (p) {
                    sumBundle += Number(p.discountPrice) || 0;
                    sumOrig += Number(p.price) || 0;
                }
            });

            const fbtTotalEl = document.getElementById('fbt-total-price');
            const fbtOrigEl = document.getElementById('fbt-original-price');
            const fbtSavingsEl = document.getElementById('fbt-savings');
            const addBtn = document.getElementById('add-bundle-btn');

            if (fbtTotalEl) fbtTotalEl.textContent = formatPrice(sumBundle);
            if (fbtOrigEl) fbtOrigEl.textContent = formatPrice(sumOrig);
            if (fbtSavingsEl) fbtSavingsEl.textContent = `You save: ${formatPrice(sumOrig - sumBundle)}`;
            if (addBtn) addBtn.disabled = checkedBoxes.length === 0;
        }

        fbtContainer.innerHTML = `
            <h3 class="fbt-title"><i class="fas fa-layer-group"></i> Frequently Bought Together</h3>
            <p class="fbt-description">Unlock bundle discounts on these highly-rated complementary products:</p>
            
            <div class="fbt-row">
                ${bundleItems.map((p, i) => `
                    <div class="fbt-item">
                        <a href="product-details.html?id=${encodeURIComponent(p.id)}" class="fbt-item-link">
                            <img src="${escapeHtml((p.images && p.images[0]) || '')}" loading="lazy" class="fbt-item-image" alt="${escapeHtml(p.name)}" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('${escapeHtml(p.name || 'SriMart')}');">
                            <div class="fbt-item-name">${escapeHtml(p.name)}</div>
                            <div class="fbt-item-price">${formatPrice(p.discountPrice)}</div>
                        </a>
                        <div>
                            <input type="checkbox" id="fbt-check-${escapeHtml(p.id)}" class="fbt-checkbox" data-id="${escapeHtml(p.id)}" checked>
                            <label for="fbt-check-${escapeHtml(p.id)}" class="fbt-check-label">Add item</label>
                        </div>
                    </div>
                    ${i < bundleItems.length - 1 ? `<div class="fbt-operator"><i class="fas fa-plus"></i></div>` : ''}
                `).join('')}
                
                <div class="fbt-operator"><i class="fas fa-equals"></i></div>
                
                <div class="fbt-summary">
                    <div class="fbt-summary-total">Bundle Total: <span id="fbt-total-price">${formatPrice(totalBundlePrice)}</span></div>
                    <div class="fbt-summary-original" id="fbt-original-price">${formatPrice(totalOriginalPrice)}</div>
                    <div class="fbt-summary-savings" id="fbt-savings">You save: ${formatPrice(totalOriginalPrice - totalBundlePrice)}</div>
                    <button type="button" id="add-bundle-btn" class="btn-primary fbt-add-btn"><i class="fas fa-cart-plus"></i> Add Bundle</button>
                </div>
            </div>
        `;

        const checkboxes = fbtContainer.querySelectorAll('.fbt-checkbox');
        checkboxes.forEach(cb => cb.addEventListener('change', updateBundleTotal));

        const addBtn = document.getElementById('add-bundle-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                const selectedIds = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.dataset.id);
                if (selectedIds.length === 0) return;

                let currentCart = getCart();
                const productsCatalog = getProductsCatalog();
                let skipped = false;

                selectedIds.forEach(id => {
                    const p = productsCatalog.find(prod => prod && prod.id === id);
                    const avail = p ? Math.max(0, Number(p.stock) || 0) : 0;
                    if (!p || isUpcomingItem(p) || avail <= 0) {
                        skipped = true;
                        return;
                    }
                    const maxAllowed = Math.min(10, avail);
                    const existing = currentCart.find(c => c.id === id);
                    if (existing) {
                        if (existing.quantity < maxAllowed) existing.quantity++;
                        else skipped = true;
                    } else {
                        currentCart.push({ id, quantity: 1 });
                    }
                });

                setCart(currentCart);
                if (window.showToast) {
                    window.showToast(
                        skipped ? 'Added available bundle items (stock limit reached on some).' : 'Selected bundle items added to your cart!',
                        skipped ? 'info' : 'success'
                    );
                }
            });
        }
    }

    renderCart();

    // Subscribe to state updates
    const safeRenderCart = () => {
        if (typeof window !== 'undefined' && typeof window.preserveScroll === 'function') {
            window.preserveScroll(renderCart);
        } else {
            renderCart();
        }
    };
    subscribe('cart', safeRenderCart);
    subscribe('currency', safeRenderCart);
});
