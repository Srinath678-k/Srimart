// Quick View Logic
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('quick-view-modal');
    const closeBtn = document.getElementById('close-quick-view');
    const modalBody = document.getElementById('quick-view-body');

    if (!modal || !closeBtn || !modalBody) return;

    window.openQuickView = function(productId) {
        if (!window.SriMartData) return;
        const product = window.SriMartData.products.find(p => p.id === productId);
        if (!product) return;

        const isUpcoming = product.launchStatus === 'upcoming' || !product.price || product.price <= 0;

        let badges = '';
        if (isUpcoming) {
            badges = `<span style="display:inline-block; padding: 4px 10px; background:#17a2b8; color:#fff; border-radius:20px; font-size:0.8rem; font-weight:bold; margin-bottom:10px;">Coming Soon</span>`;
        } else if (product.stock === 0) {
            badges = `<span style="display:inline-block; padding: 4px 10px; background:var(--error-color); color:#fff; border-radius:20px; font-size:0.8rem; font-weight:bold; margin-bottom:10px;">Out of Stock</span>`;
        } else if (product.stock < 10) {
            badges = `<span style="display:inline-block; padding: 4px 10px; background:var(--secondary-color); color:#000; border-radius:20px; font-size:0.8rem; font-weight:bold; margin-bottom:10px;">Only ${product.stock} left</span>`;
        }

        const priceHtml = isUpcoming ? `
            <div style="color: var(--primary-color); font-size: 1.3rem; font-weight: bold; margin-bottom: 10px;">
                <i class="fas fa-clock"></i> Coming Soon ${product.launchDate ? `<span style="font-size:0.85rem; font-weight:normal; color:var(--text-secondary);">(Expected: ${product.launchDate})</span>` : ''}
            </div>
        ` : `
            <div style="color: var(--primary-color); font-size: 1.5rem; font-weight: bold; margin-bottom: 10px;">
                ${formatPrice(product.discountPrice)} 
                <span style="font-size: 1rem; color: var(--text-light); text-decoration: line-through;">${formatPrice(product.price)}</span>
            </div>
        `;

        const actionHtml = isUpcoming ? `
            <button type="button" class="add-to-cart-btn btn-primary" onclick="if(window.notifyProduct) window.notifyProduct('${product.id}');" style="flex: 1;"><i class="fas fa-bell"></i> Notify Me</button>
        ` : `
            <button type="button" class="add-to-cart-btn btn-primary" onclick="if(typeof addToCart==='function') addToCart('${product.id}');" style="flex: 1;" ${product.stock === 0 ? 'disabled style="background:var(--border-color); color:var(--text-secondary);"' : ''}>Add to Cart</button>
            <button type="button" class="buy-now-btn btn-primary" onclick="if(window.handleQuickBuyNow) window.handleQuickBuyNow('${product.id}');" style="flex: 1; background:linear-gradient(135deg, var(--primary-color) 0%, var(--primary-hover) 100%); color:#fff; border:none; padding:10px; border-radius:6px; font-weight:600; cursor:pointer;" ${product.stock === 0 ? 'disabled style="background:var(--border-color); color:var(--text-secondary); cursor:not-allowed;"' : ''}><i class="fas fa-bolt"></i> Buy Now</button>
        `;

        modalBody.innerHTML = `
            <div class="quick-view-grid">
                <div class="quick-view-image">
                    <img class="quick-view-img" src="${(Array.isArray(product.images) && product.images[0]) ? product.images[0] : (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(product.name) : '')}" alt="${product.name}" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('Image Unavailable');">
                </div>
                <div class="quick-view-details">
                    ${badges}
                    <h2>${product.name}</h2>
                    <div class="quick-view-brand">${product.brand}</div>
                    ${priceHtml}
                    <p class="quick-view-desc">${product.description}</p>
                    ${Array.isArray(product.specs) && product.specs.length ? `
                    <ul class="quick-view-specs">
                        ${product.specs.slice(0, 4).map(spec => `<li>${spec}</li>`).join('')}
                    </ul>` : ''}
                    <div class="card-actions quick-view-actions">
                        ${actionHtml}
                    </div>
                    <a href="${typeof window.adjustUrl === 'function' ? window.adjustUrl(`product-details.html?id=${product.id}`) : `product-details.html?id=${product.id}`}" class="quick-view-details-link">View Full Details</a>
                </div>
            </div>
        `;

        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeBtn.focus({ preventScroll: true });
    };

    const closeQuickViewModal = () => {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    closeBtn.addEventListener('click', closeQuickViewModal);

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeQuickViewModal();
        }
    });

    // Escape key to close modal
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('show')) {
            closeQuickViewModal();
        }
    });

    window.addEventListener('popstate', () => {
        if (modal.classList.contains('show')) {
            closeQuickViewModal();
        }
    });

    window.handleQuickBuyNow = function(productId) {
        if (!window.SriMartData || !Array.isArray(window.SriMartData.products)) return;
        const prod = window.SriMartData.products.find(p => p.id === productId);
        if (!prod) return;
        const isUpc = typeof isProductUpcoming === 'function' ? isProductUpcoming(prod) : (prod.launchStatus === 'upcoming' || !prod.price || prod.price <= 0);
        if (isUpc) {
            if (window.showToast) window.showToast('Upcoming products cannot be ordered yet.', 'error');
            return;
        }
        if ((Number(prod.stock) || 0) <= 0) {
            if (window.showToast) window.showToast(`${prod.name} is out of stock.`, 'error');
            return;
        }
        const user = typeof getCurrentUser === 'function' ? getCurrentUser() : (typeof Auth !== 'undefined' ? Auth.getCurrentUser() : null);
        if (!user || user.role === 'guest' || !user.id) {
            try {
                sessionStorage.setItem('srimart_pending_buy_now', JSON.stringify([{ id: prod.id, quantity: 1 }]));
            } catch (err) {}
            const redirectUrl = `checkout.html?mode=buy_now`;
            window.location.href = window.adjustUrl ? window.adjustUrl(`login.html?redirect=${encodeURIComponent(redirectUrl)}`) : `login.html?redirect=${encodeURIComponent(redirectUrl)}`;
            return;
        }
        setItem('srimart_buy_now', [{ id: prod.id, quantity: 1 }]);
        window.location.href = window.adjustUrl ? window.adjustUrl('checkout.html?mode=buy_now') : 'checkout.html?mode=buy_now';
    };
});
