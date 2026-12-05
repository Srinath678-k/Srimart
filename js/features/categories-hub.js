// SriMart - All Categories Hub Page Controller (Desktop Rich Hub & Mobile Two-Pane Layout)

document.addEventListener('DOMContentLoaded', () => {
    if (!window.SriMartData || !window.SriMartData.categories) return;

    const categories = window.SriMartData.categories;
    const products = (typeof window.getLiveCatalogProducts === 'function' ? window.getLiveCatalogProducts() : window.SriMartData.products) || [];

    // Helper functions for imagery and icons
    const getCatImg = (name, fallback) => (typeof window.getCategoryImage === 'function' ? window.getCategoryImage(name) : '') || fallback || '';
    const getSubImg = (subName) => (typeof window.getSubcategoryImage === 'function' ? window.getSubcategoryImage(subName) : '') || '';
    const getCatIcon = (name, fallback) => (typeof window.getCategoryIcon === 'function' ? window.getCategoryIcon(name) : '') || fallback || 'fas fa-tag';
    const getSubIcon = (subName, catName) => (typeof window.getSubcategoryIcon === 'function' ? window.getSubcategoryIcon(subName, catName) : '') || getCatIcon(catName);

    // =========================================================================
    // 1. DESKTOP HUB IMPLEMENTATION (>= 993px)
    // =========================================================================
    const desktopGrid = document.getElementById('categories-hub-grid');
    const desktopSearchInput = document.getElementById('categories-hub-search');
    const desktopSearchClear = document.getElementById('categories-search-clear');
    const desktopEmptyState = document.getElementById('categories-search-empty');
    const trendingGrid = document.getElementById('trending-categories-grid');
    const priceShortcutsGrid = document.getElementById('price-shortcuts-grid');
    const topBrandsGrid = document.getElementById('top-brands-hub-grid');

    function renderDesktopCategoriesGrid() {
        if (!desktopGrid) return;

        let cardsHtml = '';
        categories.forEach(cat => {
            const stats = typeof window.getCategoryStats === 'function' ? window.getCategoryStats(cat.name) : null;
            const prodCount = stats ? stats.productCount : products.filter(p => p.category === cat.name).length;
            const maxDisc = stats ? stats.maxDiscount : 0;
            const catUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}`) : `category.html?category=${encodeURIComponent(cat.name)}`;
            const catImage = getCatImg(cat.name, cat.image);
            const catIcon = getCatIcon(cat.name, cat.icon);

            // Subcategory chips (up to 3)
            const subs = cat.subcategories || [];
            let subChipsHtml = '';
            subs.slice(0, 3).forEach(sub => {
                const subUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`) : `category.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`;
                subChipsHtml += `<a href="${subUrl}" class="hub-sub-chip">${sub}</a>`;
            });
            if (subs.length > 3) {
                subChipsHtml += `<a href="${catUrl}" class="hub-sub-chip" style="font-weight:700;">+${subs.length - 3} more</a>`;
            }

            // Image markup with fallback tile
            let imgMarkup = '';
            if (catImage) {
                imgMarkup = `<img src="${catImage}" alt="${cat.name}" width="56" height="56" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${catIcon}') : (this.style.display='none')">`;
            } else {
                imgMarkup = `<div class="cat-icon-fallback-tile" style="width:56px;height:56px;"><i class="${catIcon}"></i></div>`;
            }

            // Search indexing attributes for fast DOM filtering
            const searchIndex = `${cat.name.toLowerCase()} ${subs.join(' ').toLowerCase()}`;

            cardsHtml += `
                <div class="category-hub-card" data-cat-name="${cat.name.toLowerCase()}" data-search-index="${searchIndex}">
                    <div class="hub-card-header">
                        <div class="hub-card-thumb">
                            ${imgMarkup}
                        </div>
                        <div class="hub-card-info">
                            <a href="${catUrl}" class="hub-card-name">${cat.name}</a>
                            <span class="hub-card-count">${stats && stats.productCountLabel ? stats.productCountLabel : `${prodCount} Products`}</span>
                            ${maxDisc > 0 ? `<span class="hub-card-discount"><i class="fas fa-fire"></i> Up to ${maxDisc}% OFF</span>` : ''}
                        </div>
                    </div>
                    <div class="hub-card-subs">
                        ${subChipsHtml}
                    </div>
                    <a href="${catUrl}" class="hub-card-shop-btn">
                        Shop Now <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            `;
        });

        desktopGrid.innerHTML = cardsHtml;
    }

    function setupDesktopSearch() {
        if (!desktopSearchInput || !desktopGrid) return;

        function filterCards(query) {
            const trimmed = query.trim().toLowerCase();
            const cards = desktopGrid.querySelectorAll('.category-hub-card');
            let visibleCount = 0;

            cards.forEach(card => {
                const searchIndex = card.dataset.searchIndex || '';
                const matches = !trimmed || searchIndex.includes(trimmed);
                card.style.display = matches ? 'flex' : 'none';
                if (matches) visibleCount++;
            });

            if (desktopSearchClear) {
                desktopSearchClear.style.display = trimmed ? 'block' : 'none';
            }

            if (desktopEmptyState) {
                desktopEmptyState.style.display = visibleCount === 0 ? 'block' : 'none';
            }
        }

        desktopSearchInput.addEventListener('input', (e) => {
            filterCards(e.target.value);
        });

        if (desktopSearchClear) {
            desktopSearchClear.addEventListener('click', () => {
                desktopSearchInput.value = '';
                filterCards('');
                desktopSearchInput.focus({ preventScroll: true });
            });
        }
    }

    function renderTrendingCategories() {
        if (!trendingGrid) return;

        // Top 4 high-interest categories
        const trendingNames = ['Mobiles', 'Electronics', 'Fashion', 'Footwear'];
        let html = '';

        trendingNames.forEach(name => {
            const cat = categories.find(c => c.name.toLowerCase() === name.toLowerCase());
            if (!cat) return;

            const stats = typeof window.getCategoryStats === 'function' ? window.getCategoryStats(cat.name) : null;
            const catUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}`) : `category.html?category=${encodeURIComponent(cat.name)}`;
            const catImage = getCatImg(cat.name, cat.image);
            const catIcon = getCatIcon(cat.name, cat.icon);
            const maxDisc = stats ? stats.maxDiscount : 0;
            const prodCount = stats ? stats.productCount : 0;

            let imgMarkup = catImage 
                ? `<img src="${catImage}" alt="${cat.name}" width="48" height="48" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${catIcon}') : (this.style.display='none')">`
                : `<div class="cat-icon-fallback-tile" style="width:48px;height:48px;"><i class="${catIcon}"></i></div>`;

            html += `
                <a href="${catUrl}" class="trending-card">
                    <div class="trending-thumb">
                        ${imgMarkup}
                    </div>
                    <div class="trending-info">
                        <span class="trending-name">${cat.name}</span>
                        <span class="trending-meta">${stats && stats.productCountLabel ? stats.productCountLabel : `${prodCount} Products`} ${maxDisc > 0 ? `&bull; Up to ${maxDisc}% OFF` : ''}</span>
                    </div>
                </a>
            `;
        });

        trendingGrid.innerHTML = html;
    }

    function renderPriceShortcuts() {
        if (!priceShortcutsGrid) return;

        const shortcuts = [
            {
                title: 'Budget Friendly (Under ₹500)',
                desc: 'Everyday groceries, reading classics, beauty essentials, and pet treats.',
                tags: [
                    { label: 'Books Under ₹350', url: 'category.html?category=Books' },
                    { label: 'Grocery Under ₹150', url: 'category.html?category=Grocery' },
                    { label: 'Beauty Under ₹500', url: 'category.html?category=Beauty' },
                    { label: 'Beverages Under ₹200', url: 'category.html?category=Beverages' }
                ]
            },
            {
                title: 'Everyday Lifestyle (₹500 - ₹2,000)',
                desc: 'Trending casual wear, stylish footwear, home living & toys.',
                tags: [
                    { label: 'Fashion Deals', url: 'category.html?category=Fashion' },
                    { label: 'Footwear Collection', url: 'category.html?category=Footwear' },
                    { label: 'Home & Kitchen Decor', url: 'category.html?category=Home%20%26%20Kitchen' },
                    { label: 'Toys & Board Games', url: 'category.html?category=Toys' }
                ]
            },
            {
                title: 'Premium Tech & Gear (Above ₹2,000)',
                desc: 'Flagship smartphones, high-fidelity audio, laptops, and automotive upgrades.',
                tags: [
                    { label: 'Smartphones & Flagships', url: 'category.html?category=Mobiles' },
                    { label: 'Laptops & Wearables', url: 'category.html?category=Electronics' },
                    { label: 'Car & Bike Accessories', url: 'category.html?category=Automotive' }
                ]
            }
        ];

        let html = '';
        shortcuts.forEach(sc => {
            let tagsHtml = sc.tags.map(t => {
                const url = window.adjustUrl ? window.adjustUrl(t.url) : t.url;
                return `<a href="${url}" class="price-shortcut-tag">${t.label}</a>`;
            }).join('');

            html += `
                <div class="price-shortcut-card">
                    <h3 class="price-shortcut-title">${sc.title}</h3>
                    <p class="price-shortcut-desc">${sc.desc}</p>
                    <div class="price-shortcut-tags">
                        ${tagsHtml}
                    </div>
                </div>
            `;
        });

        priceShortcutsGrid.innerHTML = html;
    }

    function renderTopBrandsHub() {
        if (!topBrandsGrid) return;

        // Aggregate top brands across all categories
        const brandMap = new Map();
        categories.forEach(cat => {
            const stats = typeof window.getCategoryStats === 'function' ? window.getCategoryStats(cat.name) : null;
            if (stats && stats.topBrands) {
                stats.topBrands.forEach(b => {
                    const current = brandMap.get(b.name) || { count: 0, category: cat.name };
                    current.count += b.count;
                    brandMap.set(b.name, current);
                });
            }
        });

        const sortedBrands = Array.from(brandMap.entries())
            .map(([name, data]) => ({ name, count: data.count, category: data.category }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 16);

        let html = '';
        sortedBrands.forEach(b => {
            const catUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(b.category)}`) : `category.html?category=${encodeURIComponent(b.category)}`;
            html += `
                <a href="${catUrl}" class="hub-brand-pill">
                    <span>${b.name}</span>
                    <span class="hub-brand-pill-cnt">${b.count}</span>
                </a>
            `;
        });

        topBrandsGrid.innerHTML = html;
    }

    // =========================================================================
    // 2. MOBILE TWO-PANE RAIL IMPLEMENTATION (<= 992px)
    // =========================================================================
    const railContainer = document.getElementById('categories-rail');
    const contentContainer = document.getElementById('categories-content');

    // Determine initial selected category from URL or default to first category
    const urlParams = new URLSearchParams(window.location.search);
    const initialCatName = urlParams.get('category');
    
    let activeCategory = categories[0];
    if (initialCatName) {
        const canonical = (initialCatName.toLowerCase() === 'phones') ? 'Mobiles' : initialCatName;
        const found = categories.find(c => c.name.toLowerCase() === canonical.toLowerCase());
        if (found) activeCategory = found;
    }

    // Function to render the left rail items
    function renderRail() {
        if (!railContainer) return;
        railContainer.innerHTML = '';
        
        categories.forEach(cat => {
            const isActive = cat.name.toLowerCase() === activeCategory.name.toLowerCase();
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `rail-item ${isActive ? 'active' : ''}`;
            btn.setAttribute('data-category', cat.name);
            btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            btn.setAttribute('role', 'tab');
            btn.setAttribute('title', cat.name);

            const catImage = getCatImg(cat.name, cat.image);
            const catIcon = getCatIcon(cat.name, cat.icon);

            let thumbHtml = '';
            if (catImage) {
                thumbHtml = `<img src="${catImage}" alt="${cat.name}" width="44" height="44" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${catIcon}') : (this.style.display='none')">`;
            } else {
                thumbHtml = `<div class="cat-icon-fallback-tile" style="width:44px;height:44px;"><i class="${catIcon}"></i></div>`;
            }

            btn.innerHTML = `
                <div class="rail-icon-wrap">
                    ${thumbHtml}
                </div>
                <span class="rail-label">${cat.name}</span>
            `;

            btn.addEventListener('click', (e) => {
                e.preventDefault();
                selectCategory(cat);
            });

            railContainer.appendChild(btn);
        });
    }

    // Function to handle category selection
    function selectCategory(cat, updateUrl = true) {
        if (!cat || !railContainer || !contentContainer) return;
        activeCategory = cat;

        // Update active class on rail items
        railContainer.querySelectorAll('.rail-item').forEach(el => {
            const elCat = (el.getAttribute('data-category') || (el.dataset && el.dataset.category) || '').toLowerCase();
            const targetCat = (cat.name || '').toLowerCase();
            const isMatch = elCat === targetCat && targetCat.length > 0;
            el.classList.toggle('active', isMatch);
            el.setAttribute('aria-selected', isMatch ? 'true' : 'false');
            if (isMatch && railContainer) {
                const elTop = el.offsetTop;
                const elBottom = elTop + el.offsetHeight;
                const rScroll = railContainer.scrollTop;
                const rHeight = railContainer.clientHeight;
                if (elTop < rScroll) {
                    railContainer.scrollTo({ top: elTop, behavior: 'smooth' });
                } else if (elBottom > rScroll + rHeight) {
                    railContainer.scrollTo({ top: elBottom - rHeight, behavior: 'smooth' });
                }
            }
        });

        // Update URL query parameter without page reload
        if (updateUrl && window.history.replaceState) {
            const newUrl = `${window.location.pathname}?category=${encodeURIComponent(cat.name)}`;
            window.history.replaceState({ category: cat.name }, '', newUrl);
        }

        // Render right content pane
        renderMobileContent(cat);
    }

    // Function to render the mobile right content pane for selected category
    function renderMobileContent(cat) {
        if (!contentContainer) return;

        const subcategories = cat.subcategories || [];
        const categoryTargetUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}`) : `category.html?category=${encodeURIComponent(cat.name)}`;
        const stats = typeof window.getCategoryStats === 'function' ? window.getCategoryStats(cat.name) : null;

        const prodCount = stats ? stats.productCount : products.filter(p => p.category === cat.name).length;
        const brandCount = stats ? stats.brandCount : 0;
        const maxDisc = stats ? stats.maxDiscount : 0;
        const catImage = getCatImg(cat.name, cat.image);
        const catIcon = getCatIcon(cat.name, cat.icon);

        // Subcategory circular tiles (2-3 per row)
        let subcategoriesHtml = '';
        if (subcategories.length > 0) {
            subcategories.forEach(sub => {
                const subImg = getSubImg(sub);
                const subIcon = getSubIcon(sub, cat.name);
                const subTargetUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`) : `category.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`;

                let imgHtml = '';
                if (subImg) {
                    imgHtml = `<img src="${subImg}" alt="${sub}" width="58" height="58" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${subIcon}') : (this.style.display='none')">`;
                } else {
                    imgHtml = `<div class="cat-icon-fallback-tile" style="width:58px;height:58px;"><i class="${subIcon}"></i></div>`;
                }

                subcategoriesHtml += `
                    <a href="${subTargetUrl}" class="subcategory-tile">
                        <div class="tile-img-wrap">
                            ${imgHtml}
                        </div>
                        <span class="tile-title">${sub}</span>
                    </a>
                `;
            });
        }

        // Shop by price chips row for mobile
        let priceChipsHtml = '';
        const buckets = stats ? stats.priceBuckets : [];
        if (buckets && buckets.length > 0) {
            priceChipsHtml = `
                <div class="mobile-price-section">
                    <div class="subcategories-section-title" style="margin-bottom: 8px;">
                        <i class="fas fa-tags" style="color: var(--primary-color); font-size: 0.85rem;"></i> Shop by Price
                    </div>
                    <div class="mobile-price-pills">
                        ${buckets.map(b => {
                            return `<a href="${categoryTargetUrl}" class="mobile-price-pill">${b.label} (${b.count})</a>`;
                        }).join('')}
                    </div>
                </div>
            `;
        }

        // Top Deals slider for mobile
        const catProducts = products.filter(p => p.category && p.category.toLowerCase() === cat.name.toLowerCase());
        const featuredProducts = catProducts.slice(0, 4);

        let featuredHtml = '';
        if (featuredProducts.length > 0) {
            featuredHtml = `
                <div class="hub-featured-section">
                    <div class="hub-featured-header">
                        <h3><i class="fas fa-bolt" style="color: var(--secondary-color);"></i> Top Deals in ${cat.name}</h3>
                        <a href="${categoryTargetUrl}" class="view-all-category-btn" style="font-size: 0.76rem; padding: 3px 8px;">View All</a>
                    </div>
                    <div class="hub-products-slider">
                        ${featuredProducts.map(p => {
                            const detailsUrl = window.adjustUrl ? window.adjustUrl(`product-details.html?id=${p.id}`) : `product-details.html?id=${p.id}`;
                            const pr = p.discountPrice || p.price;
                            const formattedPrice = window.SriMartI18n ? window.SriMartI18n.formatPrice(pr) : `₹${pr}`;
                            const pImg = (p.images && p.images[0]) || p.image || '';
                            return `
                                <a href="${detailsUrl}" class="hub-mini-card">
                                    <img src="${pImg}" alt="${p.name}" class="hub-mini-img" width="70" height="70" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${catIcon}') : (this.style.display='none')">
                                    <span class="hub-mini-title">${p.name}</span>
                                    <span class="hub-mini-price">${formattedPrice}</span>
                                </a>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }

        const dealsUrl = window.adjustUrl ? window.adjustUrl('deals.html') : 'deals.html';
        const countText = stats && stats.productCountLabel ? stats.productCountLabel : `${prodCount} Products`;

        contentContainer.innerHTML = `
            <!-- Today's Deals Tile -->
            <a href="${dealsUrl}" class="mobile-today-deals-tile" aria-label="Explore Today's Deals">
                <div class="today-deals-badge">
                    <i class="fas fa-fire"></i>
                    <span>Today's Deals</span>
                </div>
                <div class="today-deals-text">Up to 70% OFF &bull; Top Offers</div>
                <i class="fas fa-arrow-right today-deals-arrow"></i>
            </a>

            <!-- Rich Content Header Banner -->
            <div class="content-header-banner">
                <div class="content-heading-group">
                    <h2 class="content-heading">
                        <i class="${catIcon}" style="color: var(--primary-color);"></i>
                        ${cat.name}
                    </h2>
                    <span class="content-subheading">
                        ${countText} &bull; ${brandCount} Brands ${maxDisc > 0 ? `&bull; Up to ${maxDisc}% OFF` : ''}
                    </span>
                </div>
                <a href="${categoryTargetUrl}" class="view-all-category-btn">
                    Shop All <i class="fas fa-arrow-right"></i>
                </a>
            </div>

            <!-- Shop by price pills -->
            ${priceChipsHtml}

            <!-- Popular Subcategories Section -->
            <div class="subcategories-section-title">
                <i class="fas fa-th-large" style="color: var(--primary-color); font-size: 0.85rem;"></i>
                Subcategories in ${cat.name}
            </div>

            <div class="subcategories-grid">
                ${subcategoriesHtml}
            </div>

            <!-- Featured Products Row -->
            ${featuredHtml}
        `;

        // Scroll content pane back to top on switch
        contentContainer.scrollTop = 0;
    }

    // Handle browser back/forward history events
    window.addEventListener('popstate', () => {
        const params = new URLSearchParams(window.location.search);
        const catName = params.get('category');
        if (catName) {
            const canonical = (catName.toLowerCase() === 'phones') ? 'Mobiles' : catName;
            const found = categories.find(c => c.name.toLowerCase() === canonical.toLowerCase());
            if (found) {
                selectCategory(found, false);
            }
        }
    });

    // =========================================================================
    // 3. INITIALIZATION
    // =========================================================================
    // Desktop View Init
    renderDesktopCategoriesGrid();
    setupDesktopSearch();
    renderTrendingCategories();
    renderPriceShortcuts();
    renderTopBrandsHub();

    // Mobile View Init
    if (railContainer && contentContainer) {
        renderRail();
        selectCategory(activeCategory, false);
    }
});
