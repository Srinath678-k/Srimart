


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
    const wishlist = options.wishlist || getState('wishlist') || [];
    const cart = options.cart || getState('cart') || [];
    const compareList = options.compareList || [];

    const isWishlisted = wishlist.includes(p.id) || (wishlist.some && wishlist.some(item => item === p.id || item.id === p.id));
    const existingCartItem = cart.find(item => item.id === p.id);
    const cartQty = existingCartItem ? existingCartItem.quantity : 0;
    const isCompared = compareList.includes(p.id);

    const showQuickView = options.showQuickView !== false;
    const showCompare = !!options.showCompare;
    const showDescription = !!options.showDescription;
    const showDelivery = !!options.showDelivery;
    const showUrgency = options.showUrgency !== false;
    const isFlashSale = !!options.isFlashSale;
    const isUpcoming = p.launchStatus === 'upcoming';

    // Badges
    let badges = '';
    if (isUpcoming) {
        badges += `<div class="product-badge badge-stock upcoming-badge">Upcoming</div>`;
    } else if (p.stock === 0) {
        badges += `<div class="product-badge badge-stock">Unavailable</div>`;
    } else if (p.stock < 10) {
        badges += `<div class="product-badge badge-stock" style="background:var(--secondary-color); color:#000;">Only ${p.stock} left</div>`;
    }
    if (p.discountPrice >= 500 && p.stock > 0) { 
        badges += `<div class="product-badge badge-free-delivery" ${p.stock > 0 && p.stock < 10 ? 'style="top:35px;"' : ''}>Free Delivery</div>`;
    }

    // Cart Action HTML
    let cartActionHtml = '';
    if (isUpcoming || p.stock === 0) {
        cartActionHtml = `
            <button class="add-to-cart-btn btn-primary unavailable-product-btn" type="button" disabled aria-label="${isUpcoming ? 'Coming soon' : 'Unavailable'}">
                <i class="fas fa-calendar-alt"></i> ${isUpcoming ? 'Coming Soon' : 'Unavailable'}
            </button>
        `;
    } else if (cartQty > 0) {
        cartActionHtml = `
            <div class="quantity-stepper" style="width: 100%; display: flex; justify-content: center; align-items: center; background: var(--primary-color); border:none; border-radius: 6px; padding: 6px 0;">
                <button class="qty-btn dec-qty" style="background:transparent; color:white; border:none; outline:none; font-size:1rem; width: 40px; cursor: pointer;"><i class="fas fa-minus"></i></button>
                <span class="qty-input" style="color:white; display:flex; align-items:center; justify-content:center; width:40px; border:none; font-weight: bold; background: transparent;">${cartQty}</span>
                <button class="qty-btn inc-qty" style="background:transparent; color:white; border:none; outline:none; font-size:1rem; width: 40px; cursor: pointer;" ${cartQty >= 10 ? 'disabled' : ''}><i class="fas fa-plus"></i></button>
            </div>
        `;
    } else {
        cartActionHtml = `
            <button class="add-to-cart-btn btn-primary" style="width: 100%; padding: 8px;" ${p.stock === 0 ? 'disabled' : ''} aria-label="Add to Cart">
                <i class="fas fa-shopping-cart"></i> <span class="add-btn-text">Add to Cart</span>
            </button>
        `;
    }

    // Flash Sale Progress Bar
    let progressHtml = '';
    if (isFlashSale) {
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
    if (showUrgency && p.stock > 0) {
        const { viewers, stockLeft } = getUrgencyData(p.id);
        urgencyHtml = `
            <div class="urgency-signals" style="display:flex; flex-direction:column; gap:4px; margin-top:8px; margin-bottom:8px; font-size:0.75rem; font-weight:600; border-top: 1px dashed var(--border-color); padding-top: 6px;">
                <span class="urgency-viewers" style="color: var(--secondary-color, #FFB100); display: flex; align-items: center; gap: 4px;"><i class="fas fa-eye"></i> ${viewers} people viewing this</span>
                <span class="urgency-stock" style="color: var(--error-color, #dc3545); display: flex; align-items: center; gap: 4px;"><i class="fas fa-fire"></i> Only ${stockLeft} left — order soon</span>
            </div>
        `;
    }

    const isListView = !!options.isListView;
    const cardClass = `product-card ${p.stock === 0 ? 'out-of-stock-card' : ''} ${isUpcoming ? 'upcoming-product-card' : ''} ${isListView ? 'list-view-card' : ''}`;
    const discountPercent = Number.isFinite(p.price) && Number.isFinite(p.discountPrice) && p.price > 0
        ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
        : 0;

    return `
        <div class="${cardClass}" data-id="${p.id}">
            ${badges}
            <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" aria-label="Add to Wishlist"><i class="fas fa-heart"></i></button>
            <div class="product-img-wrapper" style="position:relative;">
                <a href="product-details.html?id=${p.id}" tabindex="-1">
                    <img src="${p.images[0]}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/500x500/eeeeee/878787?text=Image+Unavailable';">
                </a>
                ${showQuickView ? `<button class="quick-view-btn" aria-label="Quick View ${p.name}"><i class="fas fa-eye"></i> <span>Quick View</span></button>` : ''}
            </div>
            <div class="product-info">
                <a href="product-details.html?id=${p.id}"><h3 class="product-title">${p.name}</h3></a>
                <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 5px;">${p.brand} &bull; ${p.category}</div>
                <div class="product-rating">
                    <div class="rating-badge">${p.rating} <i class="fas fa-star" style="font-size:0.6rem;"></i></div>
                    <span>(${p.reviewCount})</span>
                </div>
                ${showDescription ? `
                    <ul class="product-description-list" style="margin-bottom: 8px;">
                        ${p.specs.slice(0,3).map(spec => `<li>• ${spec}</li>`).join('')}
                    </ul>
                ` : ''}
                
                ${progressHtml}

                ${showDelivery ? `<div class="delivery-estimate-wrapper" style="margin-bottom: 6px; display: flex; flex-direction: column; gap: 4px;">${getDeliveryEstimate(p.stock, isUpcoming)}</div>` : ''}

                ${urgencyHtml}

                <div class="product-pricing">
                    <div class="price-container">
                        <span class="current-price">${formatPrice(p.discountPrice)}</span>
                        <span class="original-price">${formatPrice(p.price)}</span>
                        <span class="discount-badge">${discountPercent}% off</span>
                    </div>
                </div>
                <div class="card-actions">
                    ${cartActionHtml}
                </div>
            </div>
        </div>
    `;
}

// Expose to window for backward compatibility
if (typeof window !== 'undefined') {
    window.renderProductCard = renderProductCard;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { getUrgencyData, getDeliveryEstimate, renderProductCard };
}

