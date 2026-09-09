




// SriMart Home Page Feature Controller

document.addEventListener('DOMContentLoaded', () => {
    function getProductList() {
        return window.SriMartData ? window.SriMartData.products : [];
    }

    function getAvailableProducts() {
        return getProductList().filter(product => product.launchStatus !== 'upcoming');
    }

    function renderHomeProducts() {
        const products = getAvailableProducts();
        if (products.length === 0) return;

        // 1. Flash Sale (High discount products with progress bar & countdown)
        const flashSaleGrid = document.getElementById('flash-sale-grid');
        if (flashSaleGrid) {
            const flashSaleItems = products.filter(p => p.price > p.discountPrice && ((p.price - p.discountPrice) / p.price) >= 0.25).slice(0, 8);
            flashSaleGrid.innerHTML = (flashSaleItems.length > 0 ? flashSaleItems : products.slice(0, 8))
                .map(p => renderProductCard(p, { isFlashSale: true, showUrgency: true })).join('');
        }

        // 2. Mobiles & Flagships (iPhones, Nothing Phones, Samsung Galaxy)
        const mobilesGrid = document.getElementById('mobiles-grid');
        if (mobilesGrid) {
            const mobiles = products.filter(p => p.category === 'Mobiles' || p.subcategory === 'Smartphones' || p.subcategory === 'iPhones' || p.subcategory === 'Samsung Galaxy' || p.subcategory === 'Nothing Phones').slice(0, 8);
            mobilesGrid.innerHTML = (mobiles.length > 0 ? mobiles : products.slice(0, 8))
                .map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 3. Footwear & Sports (Cricket Shoes, Football Shoes, Casual & Formal)
        const footwearGrid = document.getElementById('footwear-grid');
        if (footwearGrid) {
            const footwear = products.filter(p => p.category === 'Footwear' || p.subcategory === 'Cricket Shoes' || p.subcategory === 'Football Shoes' || p.subcategory === 'Sports Shoes').slice(0, 8);
            footwearGrid.innerHTML = (footwear.length > 0 ? footwear : products.slice(8, 16))
                .map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 4. Deals of the Day (Curated top deals)
        const dealsGrid = document.getElementById('deals-grid');
        if (dealsGrid) {
            const deals = [...products].sort((a, b) => (b.price - b.discountPrice) - (a.price - a.discountPrice)).slice(0, 8);
            dealsGrid.innerHTML = deals.map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 5. Fashion & Apparel (Girls & Boys Dresses, Shirts, Chinos, Cargos)
        const fashionGrid = document.getElementById('fashion-grid');
        if (fashionGrid) {
            const fashion = products.filter(p => p.category === 'Fashion' || p.subcategory === 'Girls Dresses' || p.subcategory === 'Boys Dresses' || p.subcategory === 'Shirts & Pants' || p.subcategory === "Men's Clothing" || p.subcategory === "Women's Clothing").slice(0, 8);
            fashionGrid.innerHTML = (fashion.length > 0 ? fashion : products.slice(16, 24))
                .map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 6. Electronics & Tech Essentials (MacBook, Sony XM5, iPad, PS5, JBL, etc.)
        const electronicsGrid = document.getElementById('electronics-grid');
        if (electronicsGrid) {
            const electronics = products.filter(p => p.category === 'Electronics').slice(0, 8);
            electronicsGrid.innerHTML = (electronics.length > 0 ? electronics : products.slice(24, 32))
                .map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 7. Best Sellers (Products rated >= 4.8)
        const bestSellersGrid = document.getElementById('best-sellers-grid');
        if (bestSellersGrid) {
            const bestSellers = [...products].filter(p => p.rating >= 4.8).slice(0, 8);
            bestSellersGrid.innerHTML = bestSellers.map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 8. Beauty, Skincare, Toys & Books (Neutrogena, CeraVe, LEGO, Barbie, Atomic Habits)
        const lifestyleGrid = document.getElementById('lifestyle-grid');
        if (lifestyleGrid) {
            const lifestyle = products.filter(p => ['Beauty', 'Toys', 'Books'].includes(p.category)).slice(0, 8);
            lifestyleGrid.innerHTML = (lifestyle.length > 0 ? lifestyle : products.slice(32, 40))
                .map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 9. New Arrivals (Latest added items)
        const newArrivalsGrid = document.getElementById('new-arrivals-grid');
        if (newArrivalsGrid) {
            const newArrivals = [...products].slice(-8).reverse();
            newArrivalsGrid.innerHTML = newArrivals.map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 10. Featured Products
        const featuredGrid = document.getElementById('featured-grid');
        if (featuredGrid) {
            const featured = products.slice(10, 18);
            featuredGrid.innerHTML = featured.map(p => renderProductCard(p, { showUrgency: true })).join('');
        }

        // 11. Personalized Recommendations
        const recSection = document.getElementById('recommendations-section');
        const recGrid = document.getElementById('recommendations-grid');
        if (recSection && recGrid) {
            const cartItems = typeof getCart === 'function' ? getCart() : [];
            const recentSearches = typeof getRecentSearches === 'function' ? getRecentSearches() : [];
            if (typeof getRecommendations === 'function') {
                const recs = getRecommendations(null, { cart: cartItems, history: recentSearches }, 8);
                if (recs && recs.length > 0) {
                    recGrid.innerHTML = recs.map(p => renderProductCard(p, { showUrgency: true })).join('');
                    recSection.style.display = 'block';
                } else {
                    recSection.style.display = 'none';
                }
            }
        }

        // Initialize carousel slider controls & arrow buttons
        if (typeof window.initProductSliders === 'function') {
            window.initProductSliders();
        }
    }

    // Trigger Initial Render
    renderHomeProducts();

    // Subscribe to state updates for automatic lockstep rendering
    if (typeof subscribe === 'function') {
        subscribe('cart', renderHomeProducts);
        subscribe('wishlist', renderHomeProducts);
        subscribe('currency', renderHomeProducts);
    }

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
            if (typeof window.addToCart === 'function') {
                window.addToCart(productId);
            }
            return;
        }

        // 2. Increment Quantity Stepper
        const incBtn = e.target.closest('.inc-qty');
        if (incBtn && !incBtn.disabled) {
            e.preventDefault();
            let cart = typeof getCart === 'function' ? getCart() : [];
            const item = cart.find(i => i.id === productId);
            if (item) {
                if (item.quantity >= 10) {
                    if (window.showToast) window.showToast('Maximum quantity reached', 'error');
                    return;
                }
                item.quantity += 1;
                if (typeof setCart === 'function') setCart(cart);
            }
            return;
        }

        // 3. Decrement Quantity Stepper
        const decBtn = e.target.closest('.dec-qty');
        if (decBtn && !decBtn.disabled) {
            e.preventDefault();
            let cart = typeof getCart === 'function' ? getCart() : [];
            const itemIdx = cart.findIndex(i => i.id === productId);
            if (itemIdx > -1) {
                if (cart[itemIdx].quantity > 1) {
                    cart[itemIdx].quantity -= 1;
                } else {
                    cart.splice(itemIdx, 1);
                }
                if (typeof setCart === 'function') setCart(cart);
            }
            return;
        }

        // 4. Wishlist Toggle Button
        const wishlistBtn = e.target.closest('.wishlist-btn');
        if (wishlistBtn) {
            e.preventDefault();
            if (typeof window.toggleWishlist === 'function') {
                window.toggleWishlist(productId, wishlistBtn);
            }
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

    // Render Home Categories with Dynamic Counts & Safe Links
    const catGrid = document.getElementById('home-category-grid');
    if (catGrid && window.SriMartData && window.SriMartData.categories) {
        let catHtml = '';
        const displayCats = window.SriMartData.categories.slice(0, 11);
        displayCats.forEach(cat => {
            const productCount = window.SriMartData.products.filter(p => p.category === cat.name).length;
            const catUrl = window.adjustUrl ? window.adjustUrl(`products.html?category=${encodeURIComponent(cat.name)}`) : `html/products.html?category=${encodeURIComponent(cat.name)}`;
            catHtml += `
                <a class="category-item" href="${catUrl}" aria-label="Open ${cat.name} category">
                    <div class="category-icon"><img src="${cat.image}" alt="${cat.name}" loading="lazy"></div>
                    <div class="category-name">${cat.name}</div>
                    <div class="category-count">${productCount} Products</div>
                </a>
            `;
        });
        const allCategoriesUrl = window.adjustUrl ? window.adjustUrl('categories.html') : 'html/categories.html';
        catHtml += `
            <a class="category-item category-item-view-all" href="${allCategoriesUrl}" aria-label="View all categories">
                <div class="category-icon view-all-icon"><i class="fas fa-layer-group"></i></div>
                <div class="category-name">View All</div>
                <div class="category-count">Explore All</div>
            </a>
        `;
        catGrid.innerHTML = catHtml;

        const categoryScrollKey = 'srimart-home-category-scroll';
        const restoreCategoryScroll = () => {
            const savedScroll = Number(sessionStorage.getItem(categoryScrollKey));
            if (Number.isFinite(savedScroll)) catGrid.scrollLeft = savedScroll;
        };
        catGrid.addEventListener('scroll', () => {
            sessionStorage.setItem(categoryScrollKey, String(catGrid.scrollLeft));
        }, { passive: true });
        window.addEventListener('pageshow', restoreCategoryScroll);
        restoreCategoryScroll();
    }

    const upcomingProducts = getProductList().filter(product => product.launchStatus === 'upcoming');
    const upcomingProductsContainer = document.getElementById('upcoming-iphone-products');
    if (upcomingProductsContainer) {
        upcomingProductsContainer.innerHTML = upcomingProducts.slice(0, 2).map(product => `
            <a class="upcoming-phone-card" href="${window.adjustUrl ? window.adjustUrl(`product-details.html?id=${product.id}`) : `html/product-details.html?id=${product.id}`}">
                <span class="upcoming-phone-status">Coming soon</span>
                <img src="${product.images[0]}" alt="${product.name}" loading="lazy">
                <span class="upcoming-phone-name">${product.name.replace('Apple ', '')}</span>
                <span class="upcoming-phone-spec">${product.specs[0].replace('Processor: ', '')}</span>
            </a>
        `).join('');
    }

    // Keep every home product row consistent with Flash Sale: swipe or use View All.
    const sectionLinks = {
        'flash-sale-grid': 'products.html',
        'mobiles-grid': 'products.html?category=Mobiles',
        'footwear-grid': 'products.html?category=Footwear',
        'deals-grid': 'products.html',
        'fashion-grid': 'products.html?category=Fashion',
        'electronics-grid': 'products.html?category=Electronics',
        'best-sellers-grid': 'products.html?sort=rating',
        'lifestyle-grid': 'products.html',
        'new-arrivals-grid': 'products.html?sort=newest',
        'featured-grid': 'products.html',
        'recommendations-grid': 'products.html'
    };
    Object.entries(sectionLinks).forEach(([gridId, target]) => {
        const grid = document.getElementById(gridId);
        const header = grid && grid.closest('.deals-section')?.querySelector('.section-header');
        if (!header || header.querySelector('.view-all-btn')) return;
        const link = document.createElement('a');
        link.className = 'view-all-btn';
        link.href = window.adjustUrl ? window.adjustUrl(target) : `html/${target}`;
        link.innerHTML = 'View All <i class="fas fa-arrow-right" aria-hidden="true"></i>';
        header.appendChild(link);
    });

    // Render recently viewed strip
    const recentlyViewedContainer = document.createElement('div');
    recentlyViewedContainer.id = 'recently-viewed-home';
    const dealsSection = document.querySelector('.deals-section');
    if (dealsSection && dealsSection.parentNode) {
        dealsSection.parentNode.insertBefore(recentlyViewedContainer, dealsSection.nextSibling);
    }
    
    if (typeof window.renderRecentlyViewed === 'function') {
        window.renderRecentlyViewed(recentlyViewedContainer);
    }
});

