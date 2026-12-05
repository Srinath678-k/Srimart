document.addEventListener('DOMContentLoaded', () => {
    function removeAllSkeletons() {
        const skeletonClasses = ['skeleton', 'skeleton-brand', 'skeleton-title', 'skeleton-price', 'skeleton-category', 'skeleton-badge', 'skeleton-breadcrumb'];
        document.querySelectorAll('.skeleton, [class*="skeleton-"]').forEach(el => {
            skeletonClasses.forEach(cls => el.classList.remove(cls));
            el.style.width = '';
            el.style.height = '';
        });
    }

    function renderProductErrorState(message) {
        removeAllSkeletons();
        const mainEl = document.querySelector('main') || document.body;
        if (!mainEl) return;
        const catUrl = typeof window.adjustUrl === 'function' ? window.adjustUrl('products.html') : 'products.html';
        mainEl.innerHTML = `
            <div class="container" style="text-align:center; padding: 80px 20px; max-width: 600px; margin: 0 auto;">
                <div style="font-size: 3rem; color: var(--error-color, #e53935); margin-bottom: 16px;">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <h2 style="font-size: 1.6rem; margin-bottom: 12px; color: var(--text-color, #222);">Could not load this product.</h2>
                <p style="color: var(--text-secondary, #666); margin-bottom: 24px; font-size: 0.95rem;">
                    ${escapeHtml(message || 'An unexpected error occurred while loading product details.')}
                </p>
                <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
                    <button type="button" class="btn-primary" onclick="window.location.reload();" style="padding:10px 22px; cursor:pointer;">
                        <i class="fas fa-redo"></i> Reload
                    </button>
                    <a href="${catUrl}" class="btn-secondary" style="padding:10px 22px; text-decoration:none; display:inline-flex; align-items:center; gap:8px;">
                        <i class="fas fa-arrow-left"></i> Back to Catalog
                    </a>
                </div>
            </div>
        `;
    }

    try {
        if (!window.SriMartData || !Array.isArray(window.SriMartData.products)) {
            console.error('SriMartData is missing on product details page.');
            renderProductErrorState('Product catalog data could not be loaded.');
            return;
        }

        // Get product ID from URL
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        const product = window.SriMartData.products.find(p => p.id === productId);

        if (!product) {
            removeAllSkeletons();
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
        const breadcrumbNameEl = document.getElementById('breadcrumb-name');
        const breadcrumbContainer = document.getElementById('product-breadcrumb-container') || breadcrumbNameEl?.parentElement;
        if (breadcrumbContainer) {
            const homeUrl = typeof window.adjustUrl === 'function' ? window.adjustUrl('index.html') : '../index.html';
            let bcHtml = `<a href="${homeUrl}">Home</a>`;
            if (product.category) {
                const catUrl = typeof window.adjustUrl === 'function' ? window.adjustUrl(`category.html?category=${encodeURIComponent(product.category)}`) : `category.html?category=${encodeURIComponent(product.category)}`;
                bcHtml += ` &gt; <a href="${catUrl}">${escapeHtml(product.category)}</a>`;
                if (product.subcategory) {
                    const subUrl = typeof window.adjustUrl === 'function' ? window.adjustUrl(`category.html?category=${encodeURIComponent(product.category)}&subcategory=${encodeURIComponent(product.subcategory)}`) : `category.html?category=${encodeURIComponent(product.category)}&subcategory=${encodeURIComponent(product.subcategory)}`;
                    bcHtml += ` &gt; <a href="${subUrl}">${escapeHtml(product.subcategory)}</a>`;
                }
            } else {
                const prodUrl = typeof window.adjustUrl === 'function' ? window.adjustUrl('products.html') : 'products.html';
                bcHtml += ` &gt; <a href="${prodUrl}">Products</a>`;
            }
            bcHtml += ` &gt; <span id="breadcrumb-name">${escapeHtml(product.name)}</span>`;
            breadcrumbContainer.innerHTML = bcHtml;
        }

        const titleEl = document.getElementById('product-title');
        const brandEl = document.getElementById('product-brand');
        const categoryEl = document.getElementById('product-category-text');
        const ratingBadgeEl = document.getElementById('product-rating-badge');
        const reviewCountEl = document.getElementById('product-review-count');
        
        const curPriceEl = document.getElementById('current-price');
        const origPriceEl = document.getElementById('original-price');
        const discBadgeEl = document.getElementById('discount-badge');

        const removeSkeleton = (el, modifierClass) => {
            if (!el) return;
            el.classList.remove('skeleton', modifierClass);
            el.style.width = '';
            el.style.height = '';
        };

        if (titleEl) {
            removeSkeleton(titleEl, 'skeleton-title');
            titleEl.textContent = product.name;
        }
        if (brandEl) {
            removeSkeleton(brandEl, 'skeleton-brand');
            brandEl.innerHTML = `Brand: <strong>${escapeHtml(product.brand || 'SriMart')}</strong>`;
        }
        if (categoryEl) {
            removeSkeleton(categoryEl, 'skeleton-category');
            const catUrl = typeof window.adjustUrl === 'function' ? window.adjustUrl(`category.html?category=${encodeURIComponent(product.category)}`) : `category.html?category=${encodeURIComponent(product.category)}`;
            categoryEl.innerHTML = `<a href="${catUrl}" style="color: inherit; text-decoration: none;" title="Browse ${escapeHtml(product.category)}">${escapeHtml(product.category)}</a>`;
        }

        if (ratingBadgeEl) {
            removeSkeleton(ratingBadgeEl, 'skeleton-badge');
            ratingBadgeEl.innerHTML = `${product.rating} <i class="fas fa-star" style="font-size:0.75rem;"></i>`;
        }
        if (reviewCountEl) reviewCountEl.textContent = `${product.reviewCount} Ratings & Reviews`;

        const isUpcoming = typeof isProductUpcoming === 'function' ? isProductUpcoming(product) : (product.launchStatus === 'upcoming' || !product.price || product.price <= 0);

        if (curPriceEl) {
            removeSkeleton(curPriceEl, 'skeleton-price');
        }

        if (isUpcoming) {
            if (curPriceEl) curPriceEl.textContent = 'Coming Soon';
            if (origPriceEl) origPriceEl.style.display = 'none';
            if (discBadgeEl) discBadgeEl.style.display = 'none';
            
            // Append launch date text under price
            const priceContainer = document.querySelector('.price-container');
            if (priceContainer && !document.getElementById('upcoming-launch-date')) {
                const dateEl = document.createElement('div');
                dateEl.id = 'upcoming-launch-date';
                dateEl.style.cssText = 'color: var(--primary-color); font-weight: 600; font-size: 0.95rem; margin-top: 6px; display: flex; align-items: center; gap: 6px;';
                dateEl.innerHTML = `<i class="fas fa-calendar-alt"></i> Expected Launch: ${escapeHtml(product.launchDate || 'September 2026')}`;
                priceContainer.parentNode.appendChild(dateEl);
            }
        } else {
            if (curPriceEl) curPriceEl.textContent = formatPrice(product.discountPrice);
            if (origPriceEl) { origPriceEl.style.display = 'inline'; origPriceEl.textContent = formatPrice(product.price); }
            if (discBadgeEl) {
                discBadgeEl.style.display = 'inline-block';
                const discountPercent = Math.round(((product.price - product.discountPrice) / product.price) * 100);
                discBadgeEl.textContent = `${discountPercent}% off`;
            }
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
            if (isUpcoming) {
                stockEl.textContent = 'Coming Soon';
                stockEl.style.color = '#17a2b8';
                stockEl.classList.remove('out-of-stock');
            } else if (product.stock > 0) {
                stockEl.textContent = 'In Stock';
                stockEl.style.color = 'var(--success-color, #10b981)';
                stockEl.classList.remove('out-of-stock');
            } else {
                stockEl.textContent = 'Out of Stock';
                stockEl.style.color = 'var(--error-color, #ef4444)';
                stockEl.classList.add('out-of-stock');
            }
        }

        // --- Inject Urgency Signals ---
        if (stockEl && product.stock > 0 && !isUpcoming) {
            let urgencyEl = document.getElementById('detail-urgency-signals');
            if (!urgencyEl) {
                urgencyEl = document.createElement('div');
                urgencyEl.id = 'detail-urgency-signals';
                stockEl.parentNode.insertBefore(urgencyEl, stockEl.nextSibling);
            }
            const urgencyData = (typeof window.getUrgencyData === 'function') 
                ? window.getUrgencyData(product.id) 
                : { viewers: 12, stockLeft: product.stock };
            const viewers = urgencyData.viewers || 12;
            const stockLeft = urgencyData.stockLeft || product.stock;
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
        const mainImgWrapper = document.getElementById('main-image-wrapper');
        const thumbnailList = document.getElementById('thumbnail-list');
        const galleryTrack = document.getElementById('gallery-image-track');
        const galleryDots = document.getElementById('gallery-dots');
        const productImages = Array.isArray(product.images)
            ? product.images.filter(image => typeof image === 'string' && image.trim())
            : [];
        if (!productImages.length) {
            productImages.push(typeof getPlaceholderImage === 'function' ? getPlaceholderImage(product.name) : '');
        }

        function setActiveGalleryImage(index, scrollToImage) {
            if (!galleryTrack) return;
            const slides = Array.from(galleryTrack.querySelectorAll('.gallery-slide'));
            const activeIndex = Math.max(0, Math.min(index, slides.length - 1));
            slides.forEach((slide, slideIndex) => {
                slide.classList.toggle('active', slideIndex === activeIndex);
            });
            if (thumbnailList) {
                thumbnailList.querySelectorAll('.thumbnail').forEach((thumbnail, thumbnailIndex) => {
                    thumbnail.classList.toggle('active', thumbnailIndex === activeIndex);
                });
            }
            if (galleryDots) {
                galleryDots.querySelectorAll('.gallery-dot').forEach((dot, dotIndex) => {
                    dot.classList.toggle('active', dotIndex === activeIndex);
                    dot.setAttribute('aria-current', dotIndex === activeIndex ? 'true' : 'false');
                });
            }
            if (scrollToImage && window.matchMedia('(max-width: 576px)').matches) {
                galleryTrack.scrollTo({
                    left: slides[activeIndex].offsetLeft,
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
                });
            }
        }

        if (galleryTrack) {
            galleryTrack.innerHTML = '';
            productImages.forEach((imageUrl, index) => {
                const slide = document.createElement('div');
                slide.className = `gallery-slide${index === 0 ? ' active' : ''}`;

                const image = document.createElement('img');
                image.className = 'main-image';
                if (index === 0) image.id = 'main-image';
                image.src = imageUrl;
                image.alt = `${product.name} - image ${index + 1}`;
                image.loading = index === 0 ? 'eager' : 'lazy';
                image.onerror = function() {
                    this.onerror = null;
                    if (window.getPlaceholderImage) this.src = window.getPlaceholderImage('Image Unavailable');
                };
                slide.appendChild(image);
                galleryTrack.appendChild(slide);

                if (galleryDots) {
                    const dot = document.createElement('button');
                    dot.type = 'button';
                    dot.className = `gallery-dot${index === 0 ? ' active' : ''}`;
                    dot.setAttribute('aria-label', `Show product image ${index + 1}`);
                    dot.setAttribute('aria-current', index === 0 ? 'true' : 'false');
                    dot.addEventListener('click', () => setActiveGalleryImage(index, true));
                    galleryDots.appendChild(dot);
                }

                if (thumbnailList) {
                    const thumbnail = document.createElement('img');
                    thumbnail.src = imageUrl;
                    thumbnail.className = `thumbnail${index === 0 ? ' active' : ''}`;
                    thumbnail.dataset.index = String(index);
                    thumbnail.alt = `Thumbnail ${index + 1} of ${product.name}`;
                    thumbnail.loading = 'lazy';
                    thumbnail.onerror = function() {
                        this.onerror = null;
                        if (window.getPlaceholderImage) this.src = window.getPlaceholderImage('Image Unavailable');
                    };
                    thumbnailList.appendChild(thumbnail);
                }
            });
            if (mainImgWrapper) mainImgWrapper.classList.remove('skeleton');
        } else if (mainImage) {
            mainImage.src = productImages[0] || '';
            mainImage.style.display = '';
        }

        if (galleryDots && productImages.length < 2) galleryDots.hidden = true;
        if (thumbnailList && productImages.length < 2) thumbnailList.hidden = true;

        if (thumbnailList) {
            thumbnailList.addEventListener('click', (e) => {
                const thumbnail = e.target.closest('.thumbnail');
                if (thumbnail) setActiveGalleryImage(Number(thumbnail.dataset.index) || 0, true);
            });
        }

        if (galleryTrack) {
            let galleryScrollFrame = 0;
            galleryTrack.addEventListener('scroll', () => {
                if (!window.matchMedia('(max-width: 576px)').matches || galleryScrollFrame) return;
                galleryScrollFrame = window.requestAnimationFrame(() => {
                    galleryScrollFrame = 0;
                    const slides = Array.from(galleryTrack.querySelectorAll('.gallery-slide'));
                    const nearest = slides.reduce((bestIndex, slide, index) => {
                        const bestDistance = Math.abs(slides[bestIndex].offsetLeft - galleryTrack.scrollLeft);
                        const currentDistance = Math.abs(slide.offsetLeft - galleryTrack.scrollLeft);
                        return currentDistance < bestDistance ? index : bestIndex;
                    }, 0);
                    setActiveGalleryImage(nearest, false);
                });
            }, { passive: true });
        }

        // Zoom on hover (Desktop pointer only)
        const mainImageContainer = document.querySelector('.main-image-container');
        if (mainImageContainer && mainImage) {
            mainImageContainer.addEventListener('mousemove', (e) => {
                if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
                if (window.innerWidth <= 992) return;
                const activeImage = mainImageContainer.querySelector('.gallery-slide.active .main-image');
                if (!activeImage) return;
                const { left, top, width, height } = mainImageContainer.getBoundingClientRect();
                const x = (e.clientX - left) / width * 100;
                const y = (e.clientY - top) / height * 100;
                activeImage.style.transformOrigin = `${x}% ${y}%`;
            });
            mainImageContainer.addEventListener('mouseleave', () => {
                mainImageContainer.querySelectorAll('.main-image').forEach(image => {
                    image.style.transformOrigin = 'center center';
                });
            });
        }

        // --- Render Tabs ---
        const descContent = document.getElementById('desc-content');
        if (descContent) descContent.textContent = product.description;
        
        const specsTable = document.getElementById('specs-table');
        if (specsTable && Array.isArray(product.specs)) {
            specsTable.innerHTML = product.specs.map(spec => {
                const parts = spec.split(':');
                const key = parts.length > 1 ? parts[0] : 'Feature';
                const val = parts.length > 1 ? parts.slice(1).join(':') : spec;
                return `<tr><td>${escapeHtml(key)}</td><td>${escapeHtml(val)}</td></tr>`;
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
        const mobileActionBar = document.getElementById('mobile-product-action-bar');

        function renderActions() {
            if (!actionButtonsContainer) return;

            const cart = getCart();
            const existingCartItem = cart.find(item => item.id === product.id);
            const cartQty = existingCartItem ? existingCartItem.quantity : 0;
            
            const wishlist = getWishlist();
            const isWishlisted = wishlist.includes(product.id);

            let cartActionHtml = '';
            let buyNowHtml = '';

            if (isUpcoming) {
                const notifications = getItem('srimart_notifications', []);
                const isNotified = notifications.includes(product.id);
                cartActionHtml = `
                    <button type="button" class="btn-large btn-notify" id="notify-me-btn" style="background:${isNotified ? 'var(--success-color)' : 'var(--primary-color)'}; color:white; border:none; padding:12px 24px; font-weight:700; font-size:1rem; border-radius:6px; cursor:pointer; display:inline-flex; align-items:center; gap:8px;">
                        <i class="fas ${isNotified ? 'fa-check-circle' : 'fa-bell'}"></i> ${isNotified ? 'Notification Set' : 'Notify Me'}
                    </button>
                `;
            } else if (cartQty > 0) {
                cartActionHtml = `
                    <div class="quantity-stepper btn-large" style="display: flex; justify-content: space-between; align-items: center; background: var(--primary-color); border:none; padding: 0 15px; color: white; border-radius: 6px;">
                        <button type="button" class="qty-btn dec-qty" style="background:transparent; color:white; border:none; font-size:1.5rem; cursor:pointer;"><i class="fas fa-minus"></i></button>
                        <span class="qty-input" style="color:white; border:none; font-weight: bold; background: transparent; font-size: 1.2rem;">${cartQty}</span>
                        <button type="button" class="qty-btn inc-qty" style="background:transparent; color:white; border:none; font-size:1.5rem; cursor:pointer;"><i class="fas fa-plus"></i></button>
                    </div>
                `;
                buyNowHtml = `<button type="button" class="btn-large btn-buy-now buy-now-btn" id="buy-now-btn"><i class="fas fa-bolt"></i> Buy Now</button>`;
            } else {
                cartActionHtml = `
                    <button type="button" class="btn-large btn-add-cart" id="add-to-cart-btn" ${product.stock === 0 ? 'disabled' : ''}><i class="fas fa-shopping-cart"></i> Add to Cart</button>
                `;
                if (product.stock > 0) {
                    buyNowHtml = `<button type="button" class="btn-large btn-buy-now buy-now-btn" id="buy-now-btn"><i class="fas fa-bolt"></i> Buy Now</button>`;
                } else {
                    buyNowHtml = `<button type="button" class="btn-large btn-buy-now buy-now-btn" id="buy-now-btn" disabled style="background:var(--border-color); color:var(--text-secondary); cursor:not-allowed;"><i class="fas fa-bolt"></i> Buy Now</button>`;
                }
            }

            actionButtonsContainer.innerHTML = `
                ${cartActionHtml}
                ${buyNowHtml}
                <button type="button" class="btn-wishlist-large ${isWishlisted ? 'active' : ''}" id="wishlist-btn-large" title="Add to Wishlist" style="border-radius: 6px;">
                    <i class="${isWishlisted ? 'fas' : 'far'} fa-heart" style="${isWishlisted ? 'color:#e91e63;' : ''}"></i>
                </button>
            `;

            if (mobileActionBar) {
                const canOrder = !isUpcoming && (Number(product.stock) || 0) > 0;
                mobileActionBar.hidden = !canOrder;
                document.body.classList.toggle('has-mobile-product-actions', canOrder);
                mobileActionBar.innerHTML = !canOrder ? '' : cartQty > 0
                    ? `
                        <div class="mobile-product-quantity" role="group" aria-label="Product quantity">
                            <button type="button" data-mobile-action="decrease" aria-label="Decrease quantity"><i class="fas fa-minus"></i></button>
                            <span aria-live="polite">${cartQty}</span>
                            <button type="button" data-mobile-action="increase" aria-label="Increase quantity"><i class="fas fa-plus"></i></button>
                        </div>
                        <button type="button" class="mobile-product-buy" data-mobile-action="buy"><i class="fas fa-bolt"></i> Buy Now</button>
                    `
                    : `
                        <button type="button" class="mobile-product-add" data-mobile-action="add"><i class="fas fa-shopping-cart"></i> Add to Cart</button>
                        <button type="button" class="mobile-product-buy" data-mobile-action="buy"><i class="fas fa-bolt"></i> Buy Now</button>
                    `;
            }
        }

        renderActions();
        if (typeof subscribe === 'function') subscribe('cart', renderActions);
        window.addEventListener('storage', (event) => {
            if (event.key === 'srimart_cart' || (event.key && event.key.startsWith('srimart_cart_'))) renderActions();
        });

        if (mobileActionBar) {
            mobileActionBar.addEventListener('click', (e) => {
                const action = e.target.closest('[data-mobile-action]');
                if (!action || action.disabled) return;
                const actionName = action.dataset.mobileAction;
                const desktopAction = actionName === 'add'
                    ? actionButtonsContainer.querySelector('#add-to-cart-btn')
                    : actionName === 'buy'
                        ? actionButtonsContainer.querySelector('#buy-now-btn')
                        : actionButtonsContainer.querySelector(actionName === 'increase' ? '.inc-qty' : '.dec-qty');
                if (desktopAction && !desktopAction.disabled) desktopAction.click();
            });
        }

        // Bind action events
        if (actionButtonsContainer) {
            actionButtonsContainer.addEventListener('click', (e) => {
                const notifyBtn = e.target.closest('#notify-me-btn');
                if (notifyBtn) {
                    if (window.notifyProduct) {
                        window.notifyProduct(product.id);
                        renderActions();
                    }
                    return;
                }

                const addBtn = e.target.closest('#add-to-cart-btn');
                if (addBtn && !addBtn.disabled) {
                    window.addToCart(product.id);
                    renderActions();
                    return;
                }

                const buyNowBtn = e.target.closest('#buy-now-btn');
                if (buyNowBtn && !buyNowBtn.disabled) {
                    if (isUpcoming) {
                        if (window.showToast) window.showToast('Upcoming products cannot be ordered yet.', 'error');
                        return;
                    }
                    if ((Number(product.stock) || 0) <= 0) {
                        if (window.showToast) window.showToast(`${product.name} is out of stock.`, 'error');
                        return;
                    }
                    const user = typeof getCurrentUser === 'function' ? getCurrentUser() : (typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null);
                    if (!user || user.role === 'guest' || !user.id) {
                        try {
                            sessionStorage.setItem('srimart_pending_buy_now', JSON.stringify([{ id: product.id, quantity: 1 }]));
                        } catch (err) {}
                        const redirectUrl = `checkout.html?mode=buy_now`;
                        window.location.href = window.adjustUrl ? window.adjustUrl(`login.html?redirect=${encodeURIComponent(redirectUrl)}`) : `login.html?redirect=${encodeURIComponent(redirectUrl)}`;
                        return;
                    }
                    setItem('srimart_buy_now', [{ id: product.id, quantity: 1 }]);
                    window.location.href = window.adjustUrl ? window.adjustUrl('checkout.html?mode=buy_now') : 'checkout.html?mode=buy_now';
                    return;
                }

                const incBtn = e.target.closest('.inc-qty');
                if (incBtn) {
                    let cart = getCart();
                    const item = cart.find(i => i.id === product.id);
                    const availStock = Math.max(0, Number(product.stock) || 0);
                    const maxAllowed = Math.min(10, availStock);
                    if (item) {
                        if (availStock <= 0) {
                            if (window.showToast) window.showToast('This product is out of stock.', 'error');
                            return;
                        }
                        if (item.quantity >= maxAllowed) {
                            if (window.showToast) window.showToast(item.quantity >= availStock ? `Only ${availStock} left in stock!` : 'Maximum quantity reached', 'error');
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
        function renderRelated() {
            if (relatedContainer && typeof getRecommendations === 'function') {
                const related = getRecommendations(product, { history: recentlyViewed }, 4);
                if (related.length > 0 && typeof renderProductCard === 'function') {
                    relatedContainer.innerHTML = related.map(p => {
                        return renderProductCard(p, { showDescription: false, showCompare: false, showDelivery: false, showUrgency: true });
                    }).join('');
                } else {
                    const relProdSection = document.querySelector('.related-products');
                    if (relProdSection) relProdSection.style.display = 'none';
                }
            }
        }
        renderRelated();

        if (relatedContainer) {
            relatedContainer.addEventListener('click', (e) => {
                const card = e.target.closest('.product-card');
                if (!card) return;
                const relId = card.dataset.id;
                if (!relId) return;

                const addBtn = e.target.closest('.add-to-cart-btn');
                if (addBtn && !addBtn.disabled) {
                    e.preventDefault();
                    if (typeof window.addToCart === 'function') window.addToCart(relId);
                    return;
                }

                // Wishlist Button (handled exclusively by navbar.js global delegation)
                if (e.target.closest('.wishlist-btn')) {
                    return;
                }

                const incBtn = e.target.closest('.inc-qty');
                if (incBtn && !incBtn.disabled) {
                    e.preventDefault();
                    let cart = typeof getCart === 'function' ? getCart() : [];
                    const item = cart.find(i => i.id === relId);
                    if (item && item.quantity < 10) {
                        item.quantity += 1;
                        if (typeof setCart === 'function') setCart(cart);
                    }
                    return;
                }

                const decBtn = e.target.closest('.dec-qty');
                if (decBtn && !decBtn.disabled) {
                    e.preventDefault();
                    let cart = typeof getCart === 'function' ? getCart() : [];
                    const idx = cart.findIndex(i => i.id === relId);
                    if (idx > -1) {
                        if (cart[idx].quantity > 1) cart[idx].quantity -= 1;
                        else cart.splice(idx, 1);
                        if (typeof setCart === 'function') setCart(cart);
                    }
                    return;
                }
            });
        }

        // Render Recently Viewed Carousel
        const rvContainer = document.getElementById('recently-viewed-category-page') || document.getElementById('recently-viewed-details-page');
        if (rvContainer && window.renderRecentlyViewed) {
            window.renderRecentlyViewed(rvContainer);
        }

        // Subscribe to state updates for dynamic sync without scroll jumps
        if (typeof subscribe === 'function') {
            subscribe('cart', (cart) => {
                if (typeof window.updateProductCardsCartState === 'function') {
                    window.updateProductCardsCartState(cart);
                }
                renderActions();
            });
            subscribe('wishlist', (wishlist) => {
                if (typeof window.updateProductCardsWishlistState === 'function') {
                    window.updateProductCardsWishlistState(wishlist);
                }
                renderActions();
            });
            subscribe('currency', () => {
                const curPriceEl = document.getElementById('current-price');
                const origPriceEl = document.getElementById('original-price');
                if (curPriceEl) curPriceEl.textContent = formatPrice(product.discountPrice);
                if (origPriceEl) origPriceEl.textContent = formatPrice(product.price);
                if (typeof window !== 'undefined' && typeof window.preserveScroll === 'function') {
                    window.preserveScroll(() => {
                        renderActions();
                        renderRelated();
                    });
                } else {
                    renderActions();
                    renderRelated();
                }
            });
        }

    } catch (err) {
        console.error('Failed to render product details:', err);
        renderProductErrorState(err && err.message);
    }
});
