





document.addEventListener('DOMContentLoaded', () => {
    const cartContainer = document.getElementById('cart-items-container');
    const emptyState = document.getElementById('cart-empty-state');
    const cartWrapper = document.getElementById('cart-page-wrapper');

    const subtotalEl = document.getElementById('summary-subtotal');
    const discountEl = document.getElementById('summary-discount');
    const deliveryEl = document.getElementById('summary-delivery');
    const totalEl = document.getElementById('summary-total');
    const savingsEl = document.getElementById('summary-savings');

    const couponInput = document.getElementById('coupon-input');
    const couponBtn = document.getElementById('coupon-btn');
    const couponMsg = document.getElementById('coupon-message');

    const giftWrapCheck = document.getElementById('gift-wrap-check');

    let currentCouponCode = getItem('srimart_applied_coupon', '');
    let appliedCouponDiscount = 0;
    let appliedCouponType = '';

    function isFirstOrder() {
        const orders = getOrders();
        return orders.length === 0;
    }

    function renderCart() {
        const cart = getCart();

        if (cart.length === 0) {
            if (cartWrapper) cartWrapper.classList.add('hidden');
            if (emptyState) emptyState.classList.remove('hidden');
            return;
        }

        if (cartWrapper) cartWrapper.classList.remove('hidden');
        if (emptyState) emptyState.classList.add('hidden');

        if (cartContainer) {
            const productsList = window.SriMartData ? window.SriMartData.products : [];
            cartContainer.innerHTML = cart.map(item => {
                const p = productsList.find(prod => prod.id === item.id);
                if (!p) return '';

                const itemSubtotal = p.discountPrice * item.quantity;
                const isGrocery = p.category.toLowerCase() === 'grocery';

                return `
                    <div class="cart-item" data-id="${p.id}" style="border: 1px solid var(--border-color); padding: 15px; border-radius: 8px; margin-bottom: 15px; display: flex; gap: 15px; background: var(--bg-card); position: relative; flex-wrap: wrap;">
                        <a href="product-details.html?id=${p.id}" style="display: block; width: 100px; height: 100px; flex-shrink: 0; background: var(--surface-color); border-radius: 6px; padding: 5px;">
                            <img src="${p.images[0]}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: contain;">
                        </a>
                        <div class="cart-item-details" style="flex: 1; min-width: 200px;">
                            <a href="product-details.html?id=${p.id}" style="text-decoration: none; color: inherit;">
                                <h3 style="font-size: 1.05rem; font-weight: 600; margin: 0 0 5px 0; color: var(--text-primary);">${p.name}</h3>
                            </a>
                            <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 10px;">Brand: ${p.brand} &bull; Category: ${p.category}</div>
                            

                        </div>
                        <div class="cart-item-actions" style="display: flex; flex-direction: column; align-items: flex-end; justify-content: space-between; min-width: 150px; gap: 10px;">
                            <div style="font-weight: 700; font-size: 1.15rem; color: var(--text-primary);">${formatPrice(itemSubtotal)}</div>
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <div class="quantity-stepper" style="display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: 4px; overflow: hidden; background: var(--surface-color);">
                                    <button class="qty-btn dec-qty" style="padding: 4px 10px; background: none; border: none; cursor: pointer; color: var(--text-primary);"><i class="fas fa-minus" style="font-size: 0.75rem;"></i></button>
                                    <span style="padding: 0 10px; font-weight: 600; color: var(--text-primary);">${item.quantity}</span>
                                    <button class="qty-btn inc-qty" style="padding: 4px 10px; background: none; border: none; cursor: pointer; color: var(--text-primary);"><i class="fas fa-plus" style="font-size: 0.75rem;"></i></button>
                                </div>
                                <button class="delete-item-btn" style="background: none; border: none; color: var(--error-color); cursor: pointer; padding: 5px; font-size: 1.1rem;" title="Remove Item"><i class="fas fa-trash-alt"></i></button>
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
        const productsList = window.SriMartData ? window.SriMartData.products : [];
        const hasGiftWrap = giftWrapCheck ? giftWrapCheck.checked : false;

        const totals = calculateCartTotals(
            cart,
            currentCouponCode,
            isFirstOrder(),
            hasGiftWrap,
            window.SriMartCoupons || {},
            productsList
        );

        if (subtotalEl) subtotalEl.textContent = formatPrice(totals.originalSubtotal);
        if (savingsEl) savingsEl.textContent = formatPrice(totals.savings);
        if (discountEl) discountEl.textContent = totals.couponDiscount > 0 ? `-${formatPrice(totals.couponDiscount)}` : formatPrice(0);
        
        if (deliveryEl) {
            deliveryEl.innerHTML = totals.deliveryFee === 0 
                ? '<span style="color:var(--success-color); font-weight:600;">Free</span>' 
                : formatPrice(totals.deliveryFee);
        }

        if (totalEl) totalEl.textContent = formatPrice(totals.total);

        // Store totals in session storage for checkout access
        sessionStorage.setItem('srimart_last_totals', JSON.stringify(totals));

        // Sync coupon field messages
        if (currentCouponCode && window.SriMartCoupons) {
            const validation = validateCoupon(currentCouponCode, totals.subtotal, isFirstOrder(), window.SriMartCoupons);
            if (couponMsg) {
                couponMsg.textContent = validation.message;
                couponMsg.className = `coupon-message ${validation.isValid ? 'success' : 'error'}`;
            }
        }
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

            // Increment
            if (e.target.closest('.inc-qty')) {
                if (cart[itemIdx].quantity >= 10) {
                    if(window.showToast) window.showToast('Maximum quantity reached', 'error');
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
                if(window.showToast) window.showToast('Item removed from cart');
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
                if(window.showToast) window.showToast('Please enter a coupon code', 'error');
                return;
            }

            const cart = getCart();
            const productsList = window.SriMartData ? window.SriMartData.products : [];
            let subtotal = 0;
            cart.forEach(item => {
                const p = productsList.find(prod => prod.id === item.id);
                if (p) subtotal += p.discountPrice * item.quantity;
            });

            const validation = validateCoupon(code, subtotal, isFirstOrder(), window.SriMartCoupons || {});
            if (validation.isValid) {
                currentCouponCode = code;
                setItem('srimart_applied_coupon', code);
                updateSummary();
                if(window.showToast) window.showToast('Coupon applied successfully!', 'success');
            } else {
                if (couponMsg) {
                    couponMsg.textContent = validation.message;
                    couponMsg.className = 'coupon-message error';
                }
            }
        });
    }

    // Frequently Bought Together (FBT)
    function renderFbtSection() {
        const fbtContainer = document.getElementById('fbt-container');
        if (!fbtContainer) return;

        const cart = getCart();
        const cartProductIds = cart.map(item => item.id);

        if (cart.length === 0) {
            fbtContainer.style.display = 'none';
            return;
        }

        // Get recommendations using cart items as context
        const bundleItems = getRecommendations(null, { cart }, 3);

        if (bundleItems.length === 0) {
            fbtContainer.style.display = 'none';
            return;
        }

        fbtContainer.style.display = 'block';

        let totalBundlePrice = bundleItems.reduce((sum, p) => sum + p.discountPrice, 0);
        let totalOriginalPrice = bundleItems.reduce((sum, p) => sum + p.price, 0);

        function updateBundleTotal() {
            const checkedBoxes = fbtContainer.querySelectorAll('.fbt-checkbox:checked');
            let sumBundle = 0;
            let sumOrig = 0;
            checkedBoxes.forEach(cb => {
                const p = bundleItems.find(item => item.id === cb.dataset.id);
                if (p) {
                    sumBundle += p.discountPrice;
                    sumOrig += p.price;
                }
            });

            const fbtTotalEl = document.getElementById('fbt-total-price');
            const fbtOrigEl = document.getElementById('fbt-original-price');
            const fbtSavingsEl = document.getElementById('fbt-savings');
            const addBtn = document.getElementById('add-bundle-btn');

            if (fbtTotalEl) fbtTotalEl.textContent = formatPrice(sumBundle);
            if (fbtOrigEl) fbtOrigEl.textContent = formatPrice(sumOrig);
            if (fbtSavingsEl) fbtSavingsEl.textContent = `You save: ${formatPrice(sumOrig - sumBundle)}`;

            if (addBtn) {
                addBtn.disabled = checkedBoxes.length === 0;
            }
        }

        fbtContainer.innerHTML = `
            <h3 style="margin-bottom: 5px; color: var(--text-primary); font-weight:700;"><i class="fas fa-layer-group" style="color:var(--primary-color);"></i> Frequently Bought Together</h3>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 20px;">Unlock bundle discounts on these highly-rated complementary products:</p>
            
            <div class="fbt-row" style="display: flex; gap: 20px; align-items: center; overflow-x: auto; padding-bottom: 20px;">
                ${bundleItems.map((p, i) => `
                    <div class="fbt-item" style="width: 160px; flex-shrink: 0; background: var(--bg-card); padding: 15px; border-radius: 8px; border: 1px solid var(--border-color); display:flex; flex-direction:column; justify-content:space-between; height: 220px;">
                        <a href="product-details.html?id=${p.id}" style="text-decoration: none; color: inherit;">
                            <img src="${p.images[0]}" style="width: 100%; height: 80px; object-fit: contain; margin-bottom: 10px;" alt="${p.name}">
                            <div style="font-size: 0.85rem; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; overflow: hidden; color: var(--text-primary);">${p.name}</div>
                            <div style="color: var(--primary-color); font-weight: 700; font-size: 0.95rem; margin-top: 5px;">${formatPrice(p.discountPrice)}</div>
                        </a>
                        <div style="margin-top: 10px; display: flex; align-items: center; gap: 6px;">
                            <input type="checkbox" id="fbt-check-${p.id}" class="fbt-checkbox" data-id="${p.id}" checked style="accent-color: var(--primary-color); width: 15px; height: 15px; cursor: pointer;">
                            <label for="fbt-check-${p.id}" style="font-size: 0.8rem; cursor: pointer; color: var(--text-secondary); font-weight: 500;">Add item</label>
                        </div>
                    </div>
                    ${i < bundleItems.length - 1 ? `<div style="font-size: 1.25rem; color: var(--text-secondary);"><i class="fas fa-plus"></i></div>` : ''}
                `).join('')}
                
                <div style="font-size: 1.25rem; color: var(--text-secondary); margin: 0 5px;"><i class="fas fa-equals"></i></div>
                
                <div class="fbt-summary" style="border: 1px solid var(--border-color); border-radius: 8px; padding: 20px; min-width: 220px; background: var(--bg-card);">
                    <div style="font-size: 1.1rem; font-weight: 700; margin-bottom: 5px; color: var(--text-primary);">Bundle Total: <span id="fbt-total-price" style="color: var(--primary-color);">${formatPrice(totalBundlePrice)}</span></div>
                    <div style="font-size: 0.85rem; color: var(--text-secondary); text-decoration: line-through; margin-bottom: 5px;" id="fbt-original-price">${formatPrice(totalOriginalPrice)}</div>
                    <div style="font-size: 0.85rem; color: var(--success-color); font-weight: 600; margin-bottom: 15px;" id="fbt-savings">You save: ${formatPrice(totalOriginalPrice - totalBundlePrice)}</div>
                    <button id="add-bundle-btn" class="btn-primary" style="width: 100%; border:none; padding:10px; font-weight:600; border-radius:4px; cursor:pointer;"><i class="fas fa-cart-plus" style="margin-right: 5px;"></i> Add Bundle</button>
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

                let cart = getCart();
                selectedIds.forEach(id => {
                    const existing = cart.find(c => c.id === id);
                    if (existing) {
                        if (existing.quantity < 10) existing.quantity++;
                    } else {
                        cart.push({ id, quantity: 1 });
                    }
                });

                setCart(cart);
                if(window.showToast) window.showToast('Selected bundle items added to your cart!', 'success');
            });
        }
    }

    renderCart();

    // Subscribe to state updates
    subscribe('cart', renderCart);
    subscribe('currency', () => {
        renderCart();
    });
});
