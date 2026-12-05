



document.addEventListener('DOMContentLoaded', () => {
    if (window.innerWidth <= 768) {
        window.location.replace(window.adjustUrl('index.html'));
        return;
    }
    const workspace = document.getElementById('compare-workspace');
    if (!workspace) return;

    function renderCompare() {
        const compareIds = getCompareList();
        const products = window.SriMartData ? window.SriMartData.products : [];
        
        const compareProducts = compareIds
            .map(id => products.find(p => p.id === id))
            .filter(p => p);

        if (compareProducts.length === 0) {
            workspace.innerHTML = `
                <div class="empty-compare-state" style="text-align:center; padding:50px 20px;">
                    <i class="fas fa-balance-scale" style="font-size:3rem; margin-bottom:15px; color:var(--text-secondary);"></i>
                    <h2>Your Comparison List is Empty</h2>
                    <p style="color:var(--text-secondary); margin-bottom: 20px;">Add up to 4 products to compare details side-by-side.</p>
                    <button type="button" class="btn-primary" onclick="window.location.href=window.adjustUrl ? window.adjustUrl('products.html') : 'products.html'" style="padding: 10px 20px; border-radius:4px; border:none; cursor:pointer;">Browse Products</button>
                </div>
            `;
            return;
        }

        document.documentElement.style.setProperty('--compare-cols', compareProducts.length.toString());

        const specKeys = new Set();
        const parsedProducts = compareProducts.map(p => {
            const specsMap = {};
            if (Array.isArray(p.specs)) {
                p.specs.forEach(s => {
                    const colonIndex = s.indexOf(':');
                    if (colonIndex > -1) {
                        const key = s.substring(0, colonIndex).trim();
                        const val = s.substring(colonIndex + 1).trim();
                        specsMap[key] = val;
                        specKeys.add(key);
                    } else {
                        specsMap[s.trim()] = "Yes";
                        specKeys.add(s.trim());
                    }
                });
            }
            return { ...p, specsMap };
        });

        const uniqueSpecKeys = Array.from(specKeys);

        const availablePrices = compareProducts
            .filter(p => p.launchStatus !== 'upcoming' && (p.discountPrice || p.price) > 0)
            .map(p => p.discountPrice || p.price);
        const minPrice = availablePrices.length > 0 ? Math.min(...availablePrices) : Infinity;
        const maxRating = Math.max(...compareProducts.map(p => p.rating || 0));

        let html = `<div class="compare-grid">`;

        // Row 1: Header
        html += `<div class="compare-row-header" style="height: auto;">Product Details</div>`;
        parsedProducts.forEach((p) => {
            const isUpcoming = p.launchStatus === 'upcoming' || !p.price || p.price <= 0;
            const btnHtml = isUpcoming ? `
                <button type="button" class="btn-primary add-cart-btn" data-id="${escapeHtml(p.id)}" onclick="if(window.notifyProduct) window.notifyProduct('${escapeHtml(p.id)}');" style="width:100%; padding: 8px; font-size:0.8rem; margin-top: auto; border-radius:4px; border:none; cursor:pointer;"><i class="fas fa-bell"></i> Notify Me</button>
            ` : `
                <button type="button" class="btn-primary add-cart-btn" data-id="${escapeHtml(p.id)}" style="width:100%; padding: 8px; font-size:0.8rem; margin-top: auto; border-radius:4px; border:none; cursor:pointer;"><i class="fas fa-shopping-cart"></i> Add to Cart</button>
            `;
            html += `
                <div class="compare-cell product-card-cell">
                    <button type="button" class="remove-compare-btn" data-id="${escapeHtml(p.id)}" title="Remove from Comparison"><i class="fas fa-times-circle"></i></button>
                    <img src="${(Array.isArray(p.images) && p.images[0]) ? escapeHtml(p.images[0]) : (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(p.name) : '')}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('${escapeHtml(p.name || 'SriMart')}');">
                    <h3 style="font-size:0.95rem; font-weight:600; margin:0 0 10px 0; text-overflow:ellipsis; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; height:40px;">${escapeHtml(p.name)}</h3>
                    ${btnHtml}
                </div>
            `;
        });

        // Row 2: Brand
        html += `<div class="compare-row-header">Brand</div>`;
        parsedProducts.forEach(p => {
            html += `<div class="compare-cell"><strong>${escapeHtml(p.brand || 'SriMart')}</strong></div>`;
        });

        // Row 3: Price
        html += `<div class="compare-row-header">Price</div>`;
        parsedProducts.forEach(p => {
            const isUpcoming = p.launchStatus === 'upcoming' || !p.price || p.price <= 0;
            if (isUpcoming) {
                html += `
                    <div class="compare-cell">
                        <span style="font-size:1rem; font-weight:700; color:var(--primary-color);"><i class="fas fa-clock"></i> Coming Soon</span>
                    </div>
                `;
            } else {
                const price = p.discountPrice || p.price;
                const isBest = price === minPrice && compareProducts.length > 1;
                html += `
                    <div class="compare-cell ${isBest ? 'highlight-better' : ''}">
                        <div style="display:flex; flex-direction:column; align-items:center;">
                            <span style="font-size:1.1rem; font-weight:700; color:var(--primary-color);">${formatPrice(price)}</span>
                            ${p.discountPrice && p.price !== p.discountPrice ? `<span style="font-size:0.8rem; text-decoration:line-through; color:var(--text-secondary);">${formatPrice(p.price)}</span>` : ''}
                            ${isBest ? `<span class="badge status-delivered" style="font-size:0.65rem; padding: 2px 6px; margin-top:4px;"><i class="fas fa-tag"></i> Best Price</span>` : ''}
                        </div>
                    </div>
                `;
            }
        });

        // Row 4: Ratings
        html += `<div class="compare-row-header">Customer Rating</div>`;
        parsedProducts.forEach(p => {
            const rating = p.rating || 0;
            const isBest = rating === maxRating && compareProducts.length > 1;
            html += `
                <div class="compare-cell ${isBest ? 'highlight-better' : ''}">
                    <div>
                        <div class="rating-badge" style="display:inline-flex; align-items:center; gap:4px; padding:3px 8px; font-size:0.85rem; background:var(--success-color); color:white; border-radius:12px; font-weight:600;">
                            ${rating} <i class="fas fa-star" style="font-size:0.7rem;"></i>
                        </div>
                        <div style="font-size:0.75rem; color:var(--text-secondary); margin-top:4px;">(${p.reviewCount || 0} reviews)</div>
                    </div>
                </div>
            `;
        });

        // Row 5: Stock
        html += `<div class="compare-row-header">Availability</div>`;
        parsedProducts.forEach(p => {
            const isUpcoming = p.launchStatus === 'upcoming' || !p.price || p.price <= 0;
            const inStock = p.stock > 0;
            html += `
                <div class="compare-cell">
                    <span class="badge ${isUpcoming ? 'status-delivered' : inStock ? 'status-delivered' : 'status-cancelled'}" style="${isUpcoming ? 'background:#17a2b8; color:#fff;' : ''}">
                        ${isUpcoming ? 'Coming Soon' : inStock ? `${p.stock} In Stock` : 'Out of Stock'}
                    </span>
                </div>
            `;
        });

        // Technical Specs
        if (uniqueSpecKeys.length > 0) {
            html += `<div class="compare-section-title">Technical Specifications</div>`;
            uniqueSpecKeys.forEach(key => {
                html += `<div class="compare-row-header">${escapeHtml(key)}</div>`;
                parsedProducts.forEach(p => {
                    const value = p.specsMap[key] || '-';
                    html += `<div class="compare-cell">${escapeHtml(value)}</div>`;
                });
            });
        }

        // Row End: Description
        html += `<div class="compare-section-title">Description Overview</div>`;
        html += `<div class="compare-row-header">About</div>`;
        parsedProducts.forEach(p => {
            html += `<div class="compare-cell" style="font-size:0.85rem; line-height:1.5; color:var(--text-secondary); text-align:left;">${escapeHtml(p.description || 'No description available.')}</div>`;
        });

        html += `</div>`;
        workspace.innerHTML = html;

        // Attach Event Listeners
        workspace.querySelectorAll('.remove-compare-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const list = getCompareList().filter(item => item !== id);
                setCompareList(list);
                renderCompare();
                if (window.showToast) window.showToast('Product removed from comparison');
            });
        });

        workspace.querySelectorAll('.add-cart-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                window.addToCart(id);
            });
        });
    }

    renderCompare();

    // Re-render when wishlist/cart/currency changes
    if (typeof subscribe === 'function') {
        const safeRenderCompare = () => {
            if (typeof window !== 'undefined' && typeof window.preserveScroll === 'function') {
                window.preserveScroll(renderCompare);
            } else {
                renderCompare();
            }
        };
        subscribe('cart', safeRenderCompare);
        subscribe('currency', safeRenderCompare);
    }
});
