


// Seeded LCG Random Generator
function getSeededRandom(seedString) {
    let hash = 0;
    for (let i = 0; i < seedString.length; i++) {
        hash = seedString.charCodeAt(i) + ((hash << 5) - hash);
    }
    let seed = Math.abs(hash);
    return function() {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    };
}

function getUrgencyData(productId) {
    const rng = getSeededRandom(productId);
    const viewers = Math.floor(3 + rng() * 13); // 3 to 15 viewers
    const stockLeft = Math.floor(2 + rng() * 6); // 2 to 7 left
    return { viewers, stockLeft };
}

function getDeliveryEstimate(stock, isUpcoming = false) {
    if (isUpcoming) {
        return '<span style="color:var(--primary-color); font-weight:600; font-size:0.8rem;"><i class="fas fa-calendar-alt"></i> Available after launch</span>';
    }
    if (stock === 0) {
        return '<span style="color:var(--text-secondary); font-weight:500; font-size:0.8rem;">Currently unavailable</span>';
    }
    const today = new Date();
    if (stock > 30) {
        const deliveryDate = new Date(today);
        deliveryDate.setDate(today.getDate() + 1);
        const dayStr = deliveryDate.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
        return `<span style="color:var(--success-color); font-size:0.8rem; font-weight:500;"><i class="fas fa-shipping-fast"></i> Get it by Tomorrow, ${dayStr}</span>`;
    } else {
        const deliveryDate = new Date(today);
        deliveryDate.setDate(today.getDate() + 4);
        const dayStr = deliveryDate.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
        return `<span style="color:var(--text-secondary); font-size:0.8rem;"><i class="fas fa-truck"></i> Get it by ${dayStr}</span>`;
    }
}

function renderProductCard(p, options = {}) {
    const wishlist = options.wishlist || (typeof getState === 'function' ? getState('wishlist') : (typeof getWishlist === 'function' ? getWishlist() : [])) || [];
    const cart = options.cart || (typeof getState === 'function' ? getState('cart') : (typeof getCart === 'function' ? getCart() : [])) || [];
    const compareList = options.compareList || [];

    const isWishlisted = wishlist.includes(p.id) || (wishlist.some && wishlist.some(item => item === p.id || item.id === p.id));
    const existingCartItem = cart.find(item => item.id === p.id);
    const cartQty = existingCartItem ? existingCartItem.quantity : 0;
    const isCompared = compareList.includes(p.id);

    const showQuickView = !!options.showQuickView;
    const showCompare = !!options.showCompare;
    const showDescription = !!options.showDescription;
    const showDelivery = !!options.showDelivery;
    const showUrgency = options.showUrgency !== false;
    const isFlashSale = !!options.isFlashSale;
    const isUpcoming = typeof isProductUpcoming === 'function' ? isProductUpcoming(p) : (p.launchStatus === 'upcoming' || !p.price || p.price <= 0);
    const detailUrl = typeof window.adjustUrl === 'function' ? window.adjustUrl(`product-details.html?id=${p.id}`) : `product-details.html?id=${p.id}`;

    // Badges
    let badges = '';
    if (isUpcoming) {
        badges += `<div class="product-badge badge-stock upcoming-badge" style="background:#17a2b8; color:#fff;">Coming Soon</div>`;
    } else if (p.stock === 0) {
        badges += `<div class="product-badge badge-stock">Unavailable</div>`;
    } else if (p.stock < 10) {
        badges += `<div class="product-badge badge-stock" style="background:var(--secondary-color); color:#000;">Only ${p.stock} left</div>`;
    }
    if (p.discountPrice >= 500 && p.stock > 0 && !isUpcoming) { 
        badges += `<div class="product-badge badge-free-delivery" ${p.stock > 0 && p.stock < 10 ? 'style="top:35px;"' : ''}>Free Delivery</div>`;
    }

    // Cart Action HTML
    let cartActionHtml = '';
    if (isUpcoming) {
        cartActionHtml = `
            <button class="add-to-cart-btn btn-primary btn-notify-card" type="button" onclick="if(window.notifyProduct){window.notifyProduct('${p.id}');} event.stopPropagation();" aria-label="Notify Me" style="width: 100%; padding: 8px;">
                <i class="fas fa-bell"></i> Notify Me
            </button>
        `;
    } else if (p.stock === 0) {
        cartActionHtml = `
            <button class="add-to-cart-btn btn-primary unavailable-product-btn" type="button" disabled aria-label="Unavailable" style="width: 100%; padding: 8px;">
                <i class="fas fa-ban"></i> Unavailable
            </button>
        `;
    } else if (cartQty > 0) {
        cartActionHtml = `
            <div class="quantity-stepper" style="width: 100%; display: flex; justify-content: center; align-items: center; background: var(--primary-color); border:none; border-radius: 6px; padding: 6px 0;">
                <button type="button" class="qty-btn dec-qty" style="background:transparent; color:white; border:none; outline:none; font-size:1rem; width: 40px; cursor: pointer;"><i class="fas fa-minus"></i></button>
                <span class="qty-input" style="color:white; display:flex; align-items:center; justify-content:center; width:40px; border:none; font-weight: bold; background: transparent;">${cartQty}</span>
                <button type="button" class="qty-btn inc-qty" style="background:transparent; color:white; border:none; outline:none; font-size:1rem; width: 40px; cursor: pointer;" ${cartQty >= 10 ? 'disabled' : ''}><i class="fas fa-plus"></i></button>
            </div>
        `;
    } else {
        cartActionHtml = `
            <button type="button" class="add-to-cart-btn btn-primary" style="width: 100%; padding: 8px;" ${p.stock === 0 ? 'disabled' : ''} aria-label="Add to Cart">
                <i class="fas fa-shopping-cart"></i> <span class="add-btn-text">Add to Cart</span>
            </button>
        `;
    }

    // Flash Sale Progress Bar
    let progressHtml = '';
    if (isFlashSale && !isUpcoming) {
        const percent = Math.min(100, Math.round((p.stock / 150) * 100));
        progressHtml = `
        <div class="flash-sale-stock" style="margin-top: 10px; margin-bottom: 10px;">
            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 4px;">
                <span>Stock Left: ${p.stock}</span>
                <span>${percent}%</span>
            </div>
            <div style="width: 100%; height: 6px; background: var(--border-color); border-radius: 3px; overflow: hidden;">
                <div style="width: ${percent}%; height: 100%; background: var(--error-color); border-radius: 3px;"></div>
            </div>
        </div>`;
    }

    // Urgency Signals
    let urgencyHtml = '';
    if (showUrgency && p.stock > 0 && !isUpcoming) {
        const { viewers, stockLeft } = getUrgencyData(p.id);
        urgencyHtml = `
            <div class="urgency-signals" style="display:flex; flex-direction:column; gap:4px; margin-top:8px; margin-bottom:8px; font-size:0.75rem; font-weight:600; border-top: 1px dashed var(--border-color); padding-top: 6px;">
                <span class="urgency-viewers" style="color: var(--secondary-color, #FFB100); display: flex; align-items: center; gap: 4px;"><i class="fas fa-eye"></i> ${viewers} people viewing this</span>
                <span class="urgency-stock" style="color: var(--error-color, #dc3545); display: flex; align-items: center; gap: 4px;"><i class="fas fa-fire"></i> Only ${stockLeft} left — order soon</span>
            </div>
        `;
    }

    const isListView = !!options.isListView;
    const cardClass = `product-card ${p.stock === 0 && !isUpcoming ? 'out-of-stock-card' : ''} ${isUpcoming ? 'upcoming-product-card' : ''} ${isListView ? 'list-view-card' : ''}`;
    const discountPercent = Number.isFinite(p.price) && Number.isFinite(p.discountPrice) && p.price > 0
        ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
        : 0;

    const pricingHtml = isUpcoming ? `
        <div class="product-pricing">
            <div class="price-container">
                <span class="current-price" style="color: var(--primary-color); font-weight: 700; font-size: 0.95rem;"><i class="fas fa-clock"></i> Coming Soon</span>
            </div>
        </div>
    ` : `
        <div class="product-pricing">
            <div class="price-container">
                <span class="current-price">${formatPrice(p.discountPrice)}</span>
                <span class="original-price">${formatPrice(p.price)}</span>
                <span class="discount-badge">${discountPercent}% off</span>
            </div>
        </div>
    `;

    return `
        <div class="${cardClass}" data-id="${p.id}" style="cursor: pointer;">
            ${badges}
            <button type="button" class="wishlist-btn ${isWishlisted ? 'active' : ''}" aria-label="Add to Wishlist"><i class="fas fa-heart"></i></button>
            <div class="product-img-wrapper" style="position:relative;">
                <a href="${detailUrl}">
                    <img src="${(Array.isArray(p.images) && p.images[0]) ? p.images[0] : (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(p.name) : '')}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('Image Unavailable');">
                </a>
                ${showQuickView ? `<button type="button" class="quick-view-btn" onclick="if(window.openQuickView){window.openQuickView('${p.id}');} event.stopPropagation();" aria-label="Quick View ${p.name}"><i class="fas fa-eye"></i> <span>Quick View</span></button>` : ''}
            </div>
            <div class="product-info">
                <a href="${detailUrl}"><h3 class="product-title">${p.name}</h3></a>
                <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 5px;">${p.brand} &bull; ${p.category}</div>
                <div class="product-rating">
                    <div class="rating-badge">${p.rating} <i class="fas fa-star" style="font-size:0.6rem;"></i></div>
                    <span>(${p.reviewCount})</span>
                </div>
                ${showDescription && p.specs ? `
                    <ul class="product-description-list" style="margin-bottom: 8px;">
                        ${p.specs.slice(0,3).map(spec => `<li>• ${spec}</li>`).join('')}
                    </ul>
                ` : ''}
                
                ${progressHtml}

                ${showDelivery ? `<div class="delivery-estimate-wrapper" style="margin-bottom: 6px; display: flex; flex-direction: column; gap: 4px;">${getDeliveryEstimate(p.stock, isUpcoming)}</div>` : ''}

                ${urgencyHtml}

                ${pricingHtml}
                <div class="card-actions">
                    ${cartActionHtml}
                </div>
            </div>
        </div>
    `;
}

function preserveScroll(renderFn) {
    if (typeof renderFn !== 'function') return;
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return renderFn();
    }

    const savedScrollX = window.scrollX || window.pageXOffset || 0;
    const savedScrollY = window.scrollY || window.pageYOffset || 0;

    const trackSelector = '.product-slider-track, .product-grid, .category-scroll, [data-keep-scroll]';
    const trackScrolls = [];
    try {
        const elements = document.querySelectorAll(trackSelector);
        elements.forEach((el, index) => {
            const h = el.offsetHeight;
            trackScrolls.push({
                element: el,
                scrollLeft: el.scrollLeft,
                scrollTop: el.scrollTop,
                id: el.id || null,
                className: el.className || null,
                index,
                minHeight: h > 0 ? h + 'px' : ''
            });
            if (h > 0) {
                el.style.minHeight = h + 'px';
            }
        });
    } catch (e) {}

    // Lock document height to prevent browser from clamping scrollY to a collapsed page height
    const docEl = document.documentElement;
    const body = document.body;
    const originalDocMinHeight = docEl.style.minHeight;
    const originalBodyMinHeight = body ? body.style.minHeight : '';
    const currentDocHeight = Math.max(
        docEl.scrollHeight || 0,
        body ? body.scrollHeight : 0,
        docEl.offsetHeight || 0,
        body ? body.offsetHeight : 0,
        savedScrollY + (window.innerHeight || 0) + 120
    );

    docEl.style.minHeight = currentDocHeight + 'px';
    if (body) body.style.minHeight = currentDocHeight + 'px';

    const originalScrollBehavior = docEl.style.scrollBehavior;
    const originalBodyScrollBehavior = body ? body.style.scrollBehavior : '';
    docEl.style.setProperty('scroll-behavior', 'auto', 'important');
    if (body) body.style.setProperty('scroll-behavior', 'auto', 'important');

    const restore = () => {
        try {
            window.scrollTo({ left: savedScrollX, top: savedScrollY, behavior: 'instant' });
        } catch (e) {
            try {
                window.scrollTo(savedScrollX, savedScrollY);
            } catch (err) {}
        }
        trackScrolls.forEach(item => {
            try {
                let targetEl = item.element;
                if (!document.body.contains(targetEl)) {
                    if (item.id) {
                        targetEl = document.getElementById(item.id);
                    } else {
                        const candidates = document.querySelectorAll(trackSelector);
                        targetEl = candidates[item.index] || null;
                    }
                }
                if (targetEl) {
                    targetEl.scrollLeft = item.scrollLeft;
                    if (item.scrollTop) targetEl.scrollTop = item.scrollTop;
                }
            } catch (e) {}
        });
    };

    const cleanup = () => {
        docEl.style.minHeight = originalDocMinHeight;
        if (body) body.style.minHeight = originalBodyMinHeight;
        docEl.style.scrollBehavior = originalScrollBehavior;
        if (body) body.style.scrollBehavior = originalBodyScrollBehavior;
        trackScrolls.forEach(item => {
            try {
                let targetEl = item.element;
                if (!document.body.contains(targetEl) && item.id) {
                    targetEl = document.getElementById(item.id);
                }
                if (targetEl && item.minHeight) {
                    targetEl.style.minHeight = '';
                }
            } catch (e) {}
        });
    };

    try {
        return renderFn();
    } finally {
        restore();
        // Settle across 2 animation frames to accommodate layout and image sizing
        requestAnimationFrame(() => {
            restore();
            requestAnimationFrame(() => {
                restore();
                cleanup();
            });
        });
    }
}

// In-place UI updater for product cards to avoid destroying DOM and causing scroll jumps
function updateProductCardsCartState(cart) {
    if (typeof document === 'undefined') return;
    if (!Array.isArray(cart)) {
        cart = (typeof getState === 'function' ? getState('cart') : (typeof getCart === 'function' ? getCart() : [])) || [];
    }
    const cards = document.querySelectorAll('.product-card[data-id]');
    cards.forEach(card => {
        const id = card.dataset.id;
        if (!id) return;
        const cardActions = card.querySelector('.card-actions');
        if (!cardActions) return;

        let stock = 10;
        let isUpcoming = card.classList.contains('upcoming-product-card');
        if (window.SriMartData && Array.isArray(window.SriMartData.products)) {
            const p = window.SriMartData.products.find(item => item.id === id);
            if (p) {
                stock = typeof p.stock === 'number' ? p.stock : 10;
                isUpcoming = typeof isProductUpcoming === 'function' ? isProductUpcoming(p) : (p.launchStatus === 'upcoming' || !p.price || p.price <= 0);
            }
        }

        const existingItem = cart.find(item => item.id === id);
        const cartQty = existingItem ? existingItem.quantity : 0;

        // If quantity stepper already exists and cartQty > 0, simply update text to preserve DOM nodes & focus
        const existingStepper = cardActions.querySelector('.quantity-stepper');
        if (existingStepper && cartQty > 0) {
            const qtySpan = existingStepper.querySelector('.qty-input');
            const incBtn = existingStepper.querySelector('.inc-qty');
            if (qtySpan) qtySpan.textContent = String(cartQty);
            if (incBtn) incBtn.disabled = cartQty >= 10;
            return;
        }

        let newActionHtml = '';
        if (isUpcoming) {
            newActionHtml = `
                <button class="add-to-cart-btn btn-primary btn-notify-card" type="button" onclick="if(window.notifyProduct){window.notifyProduct('${id}');} event.stopPropagation();" aria-label="Notify Me" style="width: 100%; padding: 8px;">
                    <i class="fas fa-bell"></i> Notify Me
                </button>
            `;
        } else if (stock === 0) {
            newActionHtml = `
                <button class="add-to-cart-btn btn-primary unavailable-product-btn" type="button" disabled aria-label="Unavailable" style="width: 100%; padding: 8px;">
                    <i class="fas fa-ban"></i> Unavailable
                </button>
            `;
        } else if (cartQty > 0) {
            newActionHtml = `
                <div class="quantity-stepper" style="width: 100%; display: flex; justify-content: center; align-items: center; background: var(--primary-color); border:none; border-radius: 6px; padding: 6px 0;">
                    <button type="button" class="qty-btn dec-qty" style="background:transparent; color:white; border:none; outline:none; font-size:1rem; width: 40px; cursor: pointer;"><i class="fas fa-minus"></i></button>
                    <span class="qty-input" style="color:white; display:flex; align-items:center; justify-content:center; width:40px; border:none; font-weight: bold; background: transparent;">${cartQty}</span>
                    <button type="button" class="qty-btn inc-qty" style="background:transparent; color:white; border:none; outline:none; font-size:1rem; width: 40px; cursor: pointer;" ${cartQty >= 10 ? 'disabled' : ''}><i class="fas fa-plus"></i></button>
                </div>
            `;
        } else {
            newActionHtml = `
                <button type="button" class="add-to-cart-btn btn-primary" style="width: 100%; padding: 8px;" ${stock === 0 ? 'disabled' : ''} aria-label="Add to Cart">
                    <i class="fas fa-shopping-cart"></i> <span class="add-btn-text">Add to Cart</span>
                </button>
            `;
        }

        cardActions.innerHTML = newActionHtml;
    });
}

// In-place UI updater for wishlist buttons to avoid page re-renders
function updateProductCardsWishlistState(wishlist) {
    if (typeof document === 'undefined') return;
    if (!Array.isArray(wishlist)) {
        wishlist = (typeof getState === 'function' ? getState('wishlist') : (typeof getWishlist === 'function' ? getWishlist() : [])) || [];
    }
    const cards = document.querySelectorAll('.product-card[data-id]');
    cards.forEach(card => {
        const id = card.dataset.id;
        if (!id) return;
        const wBtn = card.querySelector('.wishlist-btn');
        if (!wBtn) return;
        const isWishlisted = wishlist.includes(id) || (wishlist.some && wishlist.some(item => item === id || item.id === id));
        wBtn.classList.toggle('active', isWishlisted);
        const icon = wBtn.querySelector('i');
        if (icon) {
            icon.className = isWishlisted ? 'fas fa-heart' : 'far fa-heart';
            icon.style.color = isWishlisted ? '#e91e63' : '';
        }
    });
}

// Expose to window for backward compatibility
if (typeof window !== 'undefined') {
    window.renderProductCard = renderProductCard;
    window.getUrgencyData = getUrgencyData;
    window.getDeliveryEstimate = getDeliveryEstimate;
    window.preserveScroll = preserveScroll;
    window.updateProductCardsCartState = updateProductCardsCartState;
    window.updateProductCardsWishlistState = updateProductCardsWishlistState;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getUrgencyData,
        getDeliveryEstimate,
        renderProductCard,
        preserveScroll,
        updateProductCardsCartState,
        updateProductCardsWishlistState
    };
}

