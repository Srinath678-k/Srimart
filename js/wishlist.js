document.addEventListener('DOMContentLoaded', () => {
    const activeUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    if (!activeUser) {
        const msg = encodeURIComponent('Please log in to use your wishlist');
        const loginUrl = typeof window.adjustUrl === 'function'
            ? window.adjustUrl(`login.html?redirect=wishlist.html&msg=${msg}`)
            : `login.html?redirect=wishlist.html&msg=${msg}`;
        window.location.replace(loginUrl);
        return;
    }

    if (activeUser.role === 'admin' || activeUser.isAdmin) {
        window.location.replace(typeof window.adjustUrl === 'function' ? window.adjustUrl('admin.html') : 'admin.html');
        return;
    }

    const wishlistGrid = document.getElementById('wishlist-grid');
    const emptyWishlist = document.getElementById('empty-wishlist');
    const wishlistTitle = document.getElementById('wishlist-title');
    if (!wishlistGrid || !emptyWishlist || !wishlistTitle) return;

    let wishlist = typeof getWishlist === 'function' ? getWishlist() : window.AppStorage.getItem('srimart_wishlist', []);
    const productsData = window.SriMartData ? window.SriMartData.products : [];

    function renderWishlist() {
        wishlist = typeof getWishlist === 'function' ? getWishlist() : window.AppStorage.getItem('srimart_wishlist', []);
        if (!Array.isArray(wishlist) || wishlist.length === 0) {
            wishlistGrid.style.display = 'none';
            emptyWishlist.style.display = 'block';
            wishlistTitle.textContent = 'My Wishlist (0)';
            return;
        }

        wishlistGrid.style.display = 'grid';
        emptyWishlist.style.display = 'none';
        wishlistTitle.textContent = `My Wishlist (${wishlist.length})`;

        let html = '';
        wishlist.forEach(id => {
            const p = productsData.find(prod => prod.id === id);
            if (!p) return;

            const isUpcoming = p.launchStatus === 'upcoming' || !p.price || p.price <= 0;
            const priceHtml = isUpcoming ? `
                <div class="price-container" style="display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap;">
                    <span class="current-price" style="color:var(--primary-color); font-weight:700;"><i class="fas fa-clock"></i> Coming Soon</span>
                </div>
            ` : `
                <div class="price-container" style="display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap;">
                    <span class="current-price">${formatPrice(p.discountPrice)}</span>
                    <span class="original-price">${formatPrice(p.price)}</span>
                    <span class="discount-badge">${Math.round(((p.price - p.discountPrice) / p.price) * 100)}% off</span>
                </div>
            `;

            const actionHtml = isUpcoming ? `
                <button type="button" class="add-to-cart-btn btn-primary" onclick="if(window.notifyProduct) window.notifyProduct('${escapeHtml(p.id)}');" style="width: 100%; border: none; border-radius: 6px; padding: 8px; font-weight: 600; cursor: pointer; box-sizing: border-box; font-size: 0.88rem;">
                    <i class="fas fa-bell"></i> Notify Me
                </button>
            ` : `
                <button type="button" class="add-to-cart-btn btn-primary" onclick="moveToCart('${escapeHtml(p.id)}')" style="width: 100%; border: none; border-radius: 6px; padding: 8px; font-weight: 600; cursor: pointer; box-sizing: border-box; font-size: 0.88rem;">
                    <i class="fas fa-shopping-cart"></i> Move to Cart
                </button>
            `;

            const thumb = (Array.isArray(p.images) && p.images[0]) ? p.images[0] : (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(p.name) : '');

            html += `
                <div class="product-card" data-id="${escapeHtml(p.id)}" style="display: flex; flex-direction: column; height: 100%; box-sizing: border-box;">
                    <a href="product-details.html?id=${escapeHtml(p.id)}" class="product-img-wrapper" style="width: 100%; box-sizing: border-box;">
                        <img src="${escapeHtml(thumb)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('Image Unavailable');">
                    </a>
                    <div class="product-info" style="display: flex; flex-direction: column; flex: 1; width: 100%; box-sizing: border-box;">
                        <a href="product-details.html?id=${escapeHtml(p.id)}"><h3 class="product-title">${escapeHtml(p.name)}</h3></a>
                        <div class="product-pricing" style="margin-top: auto; padding-top: 8px; margin-bottom: 8px; width: 100%;">
                            ${priceHtml}
                        </div>
                        <div class="card-actions" style="display: flex; flex-direction: column; gap: 6px; width: 100%; margin-top: 4px; box-sizing: border-box;">
                            ${actionHtml}
                            <button type="button" class="remove-wishlist-btn" onclick="removeFromWishlist('${escapeHtml(p.id)}')" style="width: 100%; padding: 8px; border: 1px solid var(--border-color); background: transparent; color: var(--error-color); border-radius: 6px; cursor: pointer; font-weight: 600; transition: background-color var(--transition-fast); box-sizing: border-box; font-size: 0.88rem;">
                                <i class="fas fa-trash"></i> Remove
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });

        wishlistGrid.innerHTML = html;
    }

    window.removeFromWishlist = function(id) {
        let current = typeof getWishlist === 'function' ? getWishlist() : window.AppStorage.getItem('srimart_wishlist', []);
        const index = current.indexOf(id);
        if (index > -1) {
            current.splice(index, 1);
            if (typeof setWishlist === 'function') setWishlist(current);
            else window.AppStorage.setItem('srimart_wishlist', current);
            if (window.showToast) showToast('Removed from wishlist');
            renderWishlist();
        }
    };

    window.moveToCart = function(id) {
        const p = productsData.find(prod => prod.id === id);
        const isUp = p && (typeof isProductUpcoming === 'function' ? isProductUpcoming(p) : (p.launchStatus === 'upcoming' || !p.price || p.price <= 0));
        if (isUp) {
            if (window.notifyProduct) window.notifyProduct(id);
            return;
        }

        let cart = typeof getCart === 'function' ? getCart() : window.AppStorage.getItem('srimart_cart', []);
        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ id, quantity: 1 });
        }
        if (typeof setCart === 'function') setCart(cart);
        else window.AppStorage.setItem('srimart_cart', cart);
        window.dispatchEvent(new Event('cartUpdated'));

        window.removeFromWishlist(id);
        const cartHref = typeof window.adjustUrl === 'function' ? window.adjustUrl('cart.html') : 'cart.html';
        if (window.showToast) showToast(`Item moved to cart! <a href="${cartHref}" class="toast-cart-btn">View Cart</a>`, 'success');
    };

    if (typeof subscribe === 'function') {
        const safeRenderWishlist = () => {
            if (typeof window !== 'undefined' && typeof window.preserveScroll === 'function') {
                window.preserveScroll(renderWishlist);
            } else {
                renderWishlist();
            }
        };
        subscribe('wishlist', safeRenderWishlist);
    }

    renderWishlist();
});
