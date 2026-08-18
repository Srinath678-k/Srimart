




document.addEventListener('DOMContentLoaded', () => {
    const products = window.SriMartData ? window.SriMartData.products : [];

    function renderHomeProducts() {
        if (products.length === 0) return;

        // 1. Flash Sale (first 4 items with progress bar)
        const flashSaleGrid = document.getElementById('flash-sale-grid');
        if (flashSaleGrid) {
            const flashSaleItems = products.slice(0, 4);
            flashSaleGrid.innerHTML = flashSaleItems.map(p => renderProductCard(p, { isFlashSale: true, showUrgency: true })).join('');
        }

        // 2. Deals of the Day (next 4 items)
        const dealsGrid = document.getElementById('deals-grid');
        if (dealsGrid) {
            const deals = products.slice(4, 8);
            dealsGrid.innerHTML = deals.map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 3. Best Sellers (products rated >= 4.7)
        const bestSellersGrid = document.getElementById('best-sellers-grid');
        if (bestSellersGrid) {
            const bestSellers = [...products].filter(p => p.rating >= 4.7).slice(0, 4);
            bestSellersGrid.innerHTML = bestSellers.map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 4. New Arrivals (last 4 items)
        const newArrivalsGrid = document.getElementById('new-arrivals-grid');
        if (newArrivalsGrid) {
            const newArrivals = [...products].slice(-4).reverse();
            newArrivalsGrid.innerHTML = newArrivals.map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 5. Featured (middle 8 items)
        const featuredGrid = document.getElementById('featured-grid');
        if (featuredGrid) {
            const featured = products.slice(8, 16);
            featuredGrid.innerHTML = featured.map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 6. Recommendations
        const recSection = document.getElementById('recommendations-section');
        const recGrid = document.getElementById('recommendations-grid');
        if (recSection && recGrid) {
            const cartItems = getCart();
            const recentSearches = getRecentSearches();
            // Get recommendations using current cart and browsing history as context
            const recs = getRecommendations(null, { cart: cartItems, history: recentSearches }, 4);
            if (recs.length > 0) {
                recGrid.innerHTML = recs.map(p => renderProductCard(p, { showUrgency: true })).join('');
                recSection.style.display = 'block';
            } else {
                recSection.style.display = 'none';
            }
        }
    }

    // Trigger Initial Render
    renderHomeProducts();

    // Subscribe to state updates for automatic lockstep rendering
    subscribe('cart', renderHomeProducts);
    subscribe('wishlist', renderHomeProducts);
    subscribe('currency', renderHomeProducts);

    // Event Delegation for Product Card Actions on Home Page
    document.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card');
        if (!card) return;
        
        const productId = card.dataset.id;
        if (!productId) return;

        // 1. Add to Cart Button
        const addBtn = e.target.closest('.add-to-cart-btn');
        if (addBtn && !addBtn.disabled) {
            e.preventDefault();
            window.addToCart(productId);
            return;
        }

        // 2. Increment Quantity Stepper
        const incBtn = e.target.closest('.inc-qty');
        if (incBtn && !incBtn.disabled) {
            e.preventDefault();
            let cart = getCart();
            const item = cart.find(i => i.id === productId);
            if (item) {
                if (item.quantity >= 10) {
                    if (window.showToast) window.showToast('Maximum quantity reached', 'error');
                    return;
                }
                item.quantity += 1;
                setCart(cart);
            }
            return;
        }

        // 3. Decrement Quantity Stepper
        const decBtn = e.target.closest('.dec-qty');
        if (decBtn && !decBtn.disabled) {
            e.preventDefault();
            let cart = getCart();
            const itemIdx = cart.findIndex(i => i.id === productId);
            if (itemIdx > -1) {
                if (cart[itemIdx].quantity > 1) {
                    cart[itemIdx].quantity -= 1;
                } else {
                    cart.splice(itemIdx, 1);
                }
                setCart(cart);
            }
            return;
        }

        // 4. Wishlist Toggle Button
        const wishlistBtn = e.target.closest('.wishlist-btn');
        if (wishlistBtn) {
            e.preventDefault();
            window.toggleWishlist(productId, wishlistBtn);
            return;
        }

        // 5. Quick View Button
        const qvBtn = e.target.closest('.quick-view-btn');
        if (qvBtn) {
            e.preventDefault();
            if (typeof window.openQuickView === 'function') {
                window.openQuickView(productId);
            }
            return;
        }
    });

    // Real Countdown Timer for Flash Sale
    function startCountdown() {
        const timerEl = document.getElementById('flash-sale-timer');
        if (!timerEl) return;
        
        let duration = 2 * 60 * 60; // 2 hours
        const interval = setInterval(() => {
            const hrs = Math.floor(duration / 3600);
            const mins = Math.floor((duration % 3600) / 60);
            const secs = duration % 60;
            
            timerEl.textContent = `Ends in ${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            
            if (duration <= 0) {
                clearInterval(interval);
                timerEl.textContent = "Expired";
            }
            duration--;
        }, 1000);
    }
    startCountdown();

    // Render Home Categories with Dynamic Counts
    const catGrid = document.getElementById('home-category-grid');
    if (catGrid && window.SriMartData && window.SriMartData.categories) {
        let catHtml = '';
        const displayCats = window.SriMartData.categories.slice(0, 11);
        displayCats.forEach(cat => {
            const productCount = window.SriMartData.products.filter(p => p.category === cat.name).length;
            catHtml += `
                <div class="category-item" onclick="window.location.href='category.html?category=${encodeURIComponent(cat.name)}'" style="border-radius: 12px; padding: 15px 10px; background: var(--bg-card); box-shadow: var(--shadow-sm); transition: transform 0.2s, box-shadow 0.2s; cursor: pointer;">
                    <div class="category-icon" style="background: none;"><img src="${cat.image}" alt="${cat.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;"></div>
                    <div class="category-name" style="font-weight: 600; font-size: 1rem;">${cat.name}</div>
                    <div class="category-count" style="font-size: 0.8rem; color: var(--text-secondary); margin-top: -5px;">${productCount} Products</div>
                </div>
            `;
        });
        catHtml += `
            <div class="category-item" onclick="window.location.href='products.html'" style="border-radius: 12px; padding: 15px 10px; background: var(--bg-card); box-shadow: var(--shadow-sm); transition: transform 0.2s, box-shadow 0.2s; cursor: pointer;">
                <div class="category-icon" style="background: var(--bg-hover); display: flex; align-items: center; justify-content: center;"><i class="fas fa-arrow-right" style="font-size: 1.5rem; color: var(--primary-color);"></i></div>
                <div class="category-name" style="font-weight: 600; font-size: 1rem;">View All</div>
                <div class="category-count" style="font-size: 0.8rem; color: var(--text-secondary); margin-top: -5px;">Explore More</div>
            </div>
        `;
        catGrid.innerHTML = catHtml;
    }

    // Render recently viewed strip
    const recentlyViewedContainer = document.createElement('div');
    recentlyViewedContainer.id = 'recently-viewed-home';
    const dealsSection = document.querySelector('.deals-section');
    if (dealsSection && dealsSection.parentNode) {
        dealsSection.parentNode.insertBefore(recentlyViewedContainer, dealsSection.nextSibling);
    }
    
    if (window.renderRecentlyViewed) {
        window.renderRecentlyViewed(recentlyViewedContainer);
    }
});
