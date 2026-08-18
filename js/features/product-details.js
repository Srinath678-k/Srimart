






document.addEventListener('DOMContentLoaded', () => {
    if (!window.SriMartData) return;

    // Get product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    const product = window.SriMartData.products.find(p => p.id === productId);

    if (!product) {
        document.querySelector('main').innerHTML = `
            <div class="container" style="text-align:center; padding: 100px 20px;">
                <h2>Oops! Product not found.</h2>
                <a href="products.html" class="btn-primary" style="margin-top:20px; display:inline-block; text-decoration:none;">Back to Catalog</a>
            </div>
        `;
        return;
    }

    // --- Track Browsing History (Recently Viewed) ---
    let recentlyViewed = getItem('srimart_recentlyViewed', []);
    recentlyViewed = recentlyViewed.filter(id => id !== product.id);
    recentlyViewed.unshift(product.id);
    recentlyViewed = recentlyViewed.slice(0, 10);
    setItem('srimart_recentlyViewed', recentlyViewed);

    // --- Render Main Product Info ---
    const titleEl = document.getElementById('product-title');
    const brandEl = document.getElementById('product-brand');
    const categoryEl = document.getElementById('product-category-text');
    const ratingBadgeEl = document.getElementById('product-rating-badge');
    const reviewCountEl = document.getElementById('product-review-count');
    
    const curPriceEl = document.getElementById('current-price');
    const origPriceEl = document.getElementById('original-price');
    const discBadgeEl = document.getElementById('discount-badge');

    if (titleEl) titleEl.textContent = product.name;
    if (brandEl) brandEl.innerHTML = `Brand: <strong>${product.brand}</strong>`;
    if (categoryEl) categoryEl.textContent = product.category;

    if (ratingBadgeEl) ratingBadgeEl.textContent = product.rating;
    if (reviewCountEl) reviewCountEl.textContent = `${product.reviewCount} Ratings & Reviews`;

    if (curPriceEl) curPriceEl.textContent = formatPrice(product.discountPrice);
    if (origPriceEl) origPriceEl.textContent = formatPrice(product.price);
    
    if (discBadgeEl) {
        const discountPercent = Math.round(((product.price - product.discountPrice) / product.price) * 100);
        discBadgeEl.textContent = `${discountPercent}% off`;
    }

    // Update dynamically calculated reviews average rating
    window.updateProductDetailsRating = function() {
        const badge = document.getElementById('product-rating-badge');
        const count = document.getElementById('product-review-count');
        if (badge && window.currentProductAverageRating !== undefined) {
            badge.textContent = window.currentProductAverageRating;
        }
        if (count && window.currentProductReviewCount !== undefined) {
            count.textContent = `${window.currentProductReviewCount} Ratings & Reviews`;
        }
    };

    // Stock status display
    const stockEl = document.getElementById('stock-status');
    if (stockEl) {
        if (product.stock > 0) {
            stockEl.textContent = 'In Stock';
            stockEl.classList.remove('out-of-stock');
        } else {
            stockEl.textContent = 'Out of Stock';
            stockEl.classList.add('out-of-stock');
        }
    }

    // --- Inject Urgency Signals ---
    if (stockEl && product.stock > 0) {
        let urgencyEl = document.getElementById('detail-urgency-signals');
        if (!urgencyEl) {
            urgencyEl = document.createElement('div');
            urgencyEl.id = 'detail-urgency-signals';
            stockEl.parentNode.insertBefore(urgencyEl, stockEl.nextSibling);
        }
        const { viewers, stockLeft } = getUrgencyData(product.id);
        urgencyEl.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-top: 15px;
            margin-bottom: 15px;
            font-weight: 600;
            font-size: 0.9rem;
            border-top: 1px dashed var(--border-color);
            border-bottom: 1px dashed var(--border-color);
            padding: 10px 0;
        `;
        urgencyEl.innerHTML = `
            <span style="color: var(--secondary-color, #FFB100); display: flex; align-items: center; gap: 6px;"><i class="fas fa-eye"></i> ${viewers} people viewing this product right now</span>
            <span style="color: var(--error-color, #dc3545); display: flex; align-items: center; gap: 6px;"><i class="fas fa-fire"></i> Only ${stockLeft} left in stock — order soon!</span>
        `;
    }

    // --- Render Gallery ---
    const mainImage = document.getElementById('main-image');
    const thumbnailList = document.getElementById('thumbnail-list');

    if (mainImage) mainImage.src = product.images[0];
    
    if (thumbnailList) {
        const imagesToUse = product.images.length > 1 ? product.images : [product.images[0], product.images[0], product.images[0]];
        
        thumbnailList.innerHTML = imagesToUse.map((img, idx) => `
            <img src="${img}" class="thumbnail ${idx === 0 ? 'active' : ''}" data-src="${img}" alt="Thumbnail ${idx+1}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/500x500/eeeeee/878787?text=Image+Unavailable';">
        `).join('');

        thumbnailList.addEventListener('click', (e) => {
            if (e.target.classList.contains('thumbnail')) {
                document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                if (mainImage) mainImage.src = e.target.getAttribute('data-src');
            }
        });
    }

    // Zoom on hover
    const mainImageContainer = document.querySelector('.main-image-container');
    if (mainImageContainer && mainImage) {
        mainImageContainer.addEventListener('mousemove', (e) => {
            const { left, top, width, height } = mainImageContainer.getBoundingClientRect();
            const x = (e.clientX - left) / width * 100;
            const y = (e.clientY - top) / height * 100;
            mainImage.style.transformOrigin = `${x}% ${y}%`;
        });
    }

    // --- Render Tabs ---
    const descContent = document.getElementById('desc-content');
    if (descContent) descContent.textContent = product.description;
    
    const specsTable = document.getElementById('specs-table');
    if (specsTable) {
        specsTable.innerHTML = product.specs.map(spec => {
            const parts = spec.split(':');
            const key = parts.length > 1 ? parts[0] : 'Feature';
            const val = parts.length > 1 ? parts.slice(1).join(':') : spec;
            return `<tr><td>${key}</td><td>${val}</td></tr>`;
        }).join('');
    }

    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const target = document.getElementById(btn.getAttribute('data-target'));
            if (target) target.classList.add('active');
        });
    });

    // --- Actions ---
    const actionButtonsContainer = document.querySelector('.action-buttons');

    function renderActions() {
        if (!actionButtonsContainer) return;

        const cart = getCart();
        const existingCartItem = cart.find(item => item.id === product.id);
        const cartQty = existingCartItem ? existingCartItem.quantity : 0;
        
        const wishlist = getWishlist();
        const isWishlisted = wishlist.includes(product.id);

        let cartActionHtml = '';
        if (cartQty > 0) {
            cartActionHtml = `
                <div class="quantity-stepper btn-large" style="display: flex; justify-content: space-between; align-items: center; background: var(--primary-color); border:none; padding: 0 15px; color: white; border-radius: 6px;">
                    <button class="qty-btn dec-qty" style="background:transparent; color:white; border:none; font-size:1.5rem; cursor:pointer;"><i class="fas fa-minus"></i></button>
                    <span class="qty-input" style="color:white; border:none; font-weight: bold; background: transparent; font-size: 1.2rem;">${cartQty}</span>
                    <button class="qty-btn inc-qty" style="background:transparent; color:white; border:none; font-size:1.5rem; cursor:pointer;"><i class="fas fa-plus"></i></button>
                </div>
            `;
        } else {
            cartActionHtml = `
                <button class="btn-large btn-add-cart" id="add-to-cart-btn" ${product.stock === 0 ? 'disabled' : ''}><i class="fas fa-shopping-cart"></i> Add to Cart</button>
            `;
        }

        const compareList = getCompareList();
        const isCompared = compareList.includes(product.id);

        actionButtonsContainer.innerHTML = `
            ${cartActionHtml}
            <button class="btn-wishlist-large ${isWishlisted ? 'active' : ''}" id="wishlist-btn-large" title="Add to Wishlist" style="border-radius: 6px;">
                <i class="${isWishlisted ? 'fas' : 'far'} fa-heart" style="${isWishlisted ? 'color:#e91e63;' : ''}"></i>
            </button>
        `;
    }

    renderActions();

    // Bind action events
    if (actionButtonsContainer) {
        actionButtonsContainer.addEventListener('click', (e) => {
            const addBtn = e.target.closest('#add-to-cart-btn');
            if (addBtn && !addBtn.disabled) {
                window.addToCart(product.id);
                renderActions();
                return;
            }

            const incBtn = e.target.closest('.inc-qty');
            if (incBtn) {
                let cart = getCart();
                const item = cart.find(i => i.id === product.id);
                if (item) {
                    if (item.quantity >= 10) {
                        if (window.showToast) window.showToast('Maximum quantity reached', 'error');
                        return;
                    }
                    item.quantity += 1;
                    setCart(cart);
                    renderActions();
                }
                return;
            }

            const decBtn = e.target.closest('.dec-qty');
            if (decBtn) {
                let cart = getCart();
                const itemIdx = cart.findIndex(i => i.id === product.id);
                if (itemIdx > -1) {
                    if (cart[itemIdx].quantity > 1) {
                        cart[itemIdx].quantity -= 1;
                    } else {
                        cart.splice(itemIdx, 1);
                    }
                    setCart(cart);
                    renderActions();
                }
                return;
            }

            const wBtn = e.target.closest('#wishlist-btn-large');
            if (wBtn) {
                wBtn.classList.add('pulse-anim');
                setTimeout(() => wBtn.classList.remove('pulse-anim'), 500);
                window.toggleWishlist(product.id, wBtn);
                renderActions();
                return;
            }


        });
    }

    // --- Related Products ---
    const relatedContainer = document.getElementById('related-grid');
    if (relatedContainer) {
        // Get recommendations using product and history context
        const related = getRecommendations(product, { history: recentlyViewed }, 4);
        
        if (related.length > 0) {
            relatedContainer.innerHTML = related.map(p => {
                return renderProductCard(p, { showDescription: false, showCompare: false, showDelivery: false, showUrgency: true });
            }).join('');
        } else {
            const relProdSection = document.querySelector('.related-products');
            if (relProdSection) relProdSection.style.display = 'none';
        }
    }

    // Render Recently Viewed Carousel
    const rvContainer = document.getElementById('recently-viewed-category-page') || document.getElementById('recently-viewed-details-page');
    if (rvContainer && window.renderRecentlyViewed) {
        window.renderRecentlyViewed(rvContainer);
    }

    // Subscribe to state updates for dynamic sync
    subscribe('cart', renderActions);
    subscribe('wishlist', renderActions);
    subscribe('currency', () => {
        // Reload prices
        const curPriceEl = document.getElementById('current-price');
        const origPriceEl = document.getElementById('original-price');
        if (curPriceEl) curPriceEl.textContent = formatPrice(product.discountPrice);
        if (origPriceEl) origPriceEl.textContent = formatPrice(product.price);
        renderActions();
    });
});
