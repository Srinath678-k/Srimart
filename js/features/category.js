document.addEventListener('DOMContentLoaded', () => {
    if (!window.SriMartData || !Array.isArray(window.SriMartData.categories) || !Array.isArray(window.SriMartData.products)) {
        console.error('SriMartData is missing on category page.');
        const mainEl = document.querySelector('main') || document.querySelector('.products-page-container') || document.body;
        if (mainEl) {
            mainEl.innerHTML = `
                <div class="container" style="text-align:center; padding: 80px 20px; max-width: 600px; margin: 0 auto;">
                    <div style="font-size: 3rem; color: var(--error-color, #e53935); margin-bottom: 16px;">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <h2 style="font-size: 1.6rem; margin-bottom: 12px; color: var(--text-color, #222);">Could not load category.</h2>
                    <p style="color: var(--text-secondary, #666); margin-bottom: 24px; font-size: 0.95rem;">
                        Category catalog data could not be loaded. Please check your connection and reload.
                    </p>
                    <button type="button" class="btn-primary" onclick="window.location.reload();" style="padding: 10px 22px; cursor: pointer;">
                        <i class="fas fa-redo"></i> Reload
                    </button>
                </div>
            `;
        }
        return;
    }

    // Element references
    const heroSection = document.getElementById('category-hero');
    const heroTitle = document.getElementById('category-hero-title');
    const subcategoryChipsContainer = document.getElementById('subcategory-chips');
    const topPicksGrid = document.getElementById('top-picks-grid');
    const topPicksSection = document.getElementById('top-picks-section');
    const topBrandsSection = document.getElementById('top-brands-section');
    const exploreSection = document.getElementById('explore-section');
    const mainContainer = document.querySelector('.products-page-container');
    const breadcrumbs = document.getElementById('breadcrumbs');
    const mobileHighlightsQuery = window.matchMedia('(max-width: 576px)');
    const highlightSections = [topBrandsSection, topPicksSection].filter(Boolean);
    const highlightPlaceholders = new Map();

    function updateMobileHighlightPlacement() {
        if (!mainContainer || !mainContainer.parentNode) return;
        if (mobileHighlightsQuery.matches) {
            const parent = mainContainer.parentNode;
            let insertionPoint = mainContainer.nextSibling;
            highlightSections.forEach(section => {
                if (!highlightPlaceholders.has(section)) {
                    const placeholder = document.createComment('category highlight position');
                    section.parentNode.insertBefore(placeholder, section);
                    highlightPlaceholders.set(section, placeholder);
                }
                parent.insertBefore(section, insertionPoint);
                insertionPoint = section.nextSibling;
            });
            return;
        }

        highlightSections.forEach(section => {
            const placeholder = highlightPlaceholders.get(section);
            if (placeholder && placeholder.parentNode) {
                placeholder.parentNode.insertBefore(section, placeholder);
                placeholder.remove();
                highlightPlaceholders.delete(section);
            }
        });
    }

    if (typeof mobileHighlightsQuery.addEventListener === 'function') {
        mobileHighlightsQuery.addEventListener('change', updateMobileHighlightPlacement);
    } else if (typeof mobileHighlightsQuery.addListener === 'function') {
        mobileHighlightsQuery.addListener(updateMobileHighlightPlacement);
    }
    updateMobileHighlightPlacement();

    let categoryData = null;

    // Subcategory custom imagery mapping from centralized categoryStats helper
    const subcategoryImages = (window.CategoryStats && window.CategoryStats.SUBCATEGORY_IMAGES) || window.subcategoryImages || {
        "Laptops": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=150&h=150&fit=crop",
        "Audio": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=150&h=150&fit=crop",
        "Wearables": "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=150&h=150&fit=crop",
        "Accessories": "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=150&h=150&fit=crop",
        "Cameras": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=150&h=150&fit=crop",
        "Gaming": "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=150&h=150&fit=crop",
        "Smartphones": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=150&h=150&fit=crop",
        "iPhones": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=150&h=150&fit=crop",
        "Samsung Galaxy": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=150&h=150&fit=crop",
        "Nothing Phones": "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=150&h=150&fit=crop",
        "Flagship Phones": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=150&h=150&fit=crop",
        "Feature Phones": "https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=150&h=150&fit=crop",
        "Cases & Covers": "https://images.unsplash.com/photo-1605464315542-bda3e2f4e605?w=150&h=150&fit=crop",
        "Men's Clothing": "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=150&h=150&fit=crop",
        "Women's Clothing": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=150&h=150&fit=crop",
        "Girls Dresses": "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=150&h=150&fit=crop",
        "Boys Dresses": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=150&h=150&fit=crop",
        "Shirts & Pants": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=150&h=150&fit=crop",
        "Kids Fashion": "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=150&h=150&fit=crop",
        "Bags & Wallets": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=150&h=150&fit=crop",
        "Watches": "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=150&h=150&fit=crop",
        "Cricket Shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&h=150&fit=crop",
        "Football Shoes": "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=150&h=150&fit=crop",
        "Sports Shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&h=150&fit=crop",
        "Casual Shoes": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=150&h=150&fit=crop",
        "Formal Shoes": "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=150&h=150&fit=crop",
        "Cookware": "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=150&h=150&fit=crop",
        "Furniture": "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=150&h=150&fit=crop",
        "Home Decor": "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=150&h=150&fit=crop",
        "Fresh Produce": "https://images.unsplash.com/photo-1579613832125-5d34a13ffe2a?w=150&h=150&fit=crop",
        "Dairy & Bakery": "https://images.unsplash.com/photo-1598373182133-52452f7691ef?w=150&h=150&fit=crop",
        "Snacks & Dry Fruits": "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=150&h=150&fit=crop",
        "Action Figures": "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=150&h=150&fit=crop",
        "Building Sets": "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=150&h=150&fit=crop",
        "Dolls & Playsets": "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&h=150&fit=crop",
        "Blasters & Vehicles": "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=150&h=150&fit=crop",
        "Board Games": "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=150&h=150&fit=crop",
        "Educational": "https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=150&h=150&fit=crop",
        "Skincare": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150&h=150&fit=crop",
        "Sunscreens": "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=150&h=150&fit=crop",
        "Moisturizers": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150&h=150&fit=crop",
        "Face Wash & Cleansers": "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=150&h=150&fit=crop",
        "Serums & Treatments": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150&h=150&fit=crop",
        "Makeup": "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=150&h=150&fit=crop",
        "Fragrance": "https://images.unsplash.com/photo-1541643600914-78b084683601?w=150&h=150&fit=crop",
        "Self-Help & Productivity": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=150&h=150&fit=crop",
        "Finance & Investing": "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=150&h=150&fit=crop",
        "History & Science": "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=150&h=150&fit=crop",
        "Fiction": "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=150&h=150&fit=crop",
        "Non-Fiction": "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=150&h=150&fit=crop",
        "Academic": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=150&h=150&fit=crop",
        "Tea & Coffee": "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=150&h=150&fit=crop",
        "Juices": "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=150&h=150&fit=crop",
        "Soft Drinks": "https://images.unsplash.com/photo-1556881286-fc6915169721?w=150&h=150&fit=crop",
        "Pet Food": "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=150&h=150&fit=crop",
        "Pet Toys": "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=150&h=150&fit=crop",
        "Grooming": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=150&h=150&fit=crop",
        "Car Accessories": "https://images.unsplash.com/photo-1507136566006-cfc505b114fc?w=150&h=150&fit=crop",
        "Bike Accessories": "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=150&h=150&fit=crop",
        "Maintenance": "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=150&h=150&fit=crop"
    };

    function initPage() {
        const urlParams = new URLSearchParams(window.location.search);
        const categoryName = urlParams.get('category');

        if (!categoryName) {
            // Keep the page usable if a clean-url server drops the query string.
            if (window.location.pathname.endsWith('/category.html') || window.location.pathname.endsWith('/category')) {
                renderSingleCategory('Mobiles');
            } else {
                window.location.replace(window.adjustUrl('categories.html'));
            }
            return;
        }

        // Render single category view focused
        renderSingleCategory(categoryName);
    }

    function renderSingleCategory(categoryName) {
        const canonicalName = (categoryName && categoryName.toLowerCase() === 'phones') ? 'Mobiles' : categoryName;
        categoryData = window.SriMartData.categories.find(c => c.name.toLowerCase() === canonicalName.toLowerCase());

        if (!categoryData) {
            if (heroSection) {
                heroSection.style.display = 'flex';
                heroSection.style.background = 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)';
                const heroBgEl = document.getElementById('category-hero-bg');
                if (heroBgEl) heroBgEl.innerHTML = '';
                if (heroTitle) heroTitle.textContent = 'Category Not Found';
                const heroDescEl = document.getElementById('category-hero-desc');
                if (heroDescEl) heroDescEl.textContent = 'The requested category does not exist or may have been moved.';
                const heroStatsEl = document.getElementById('category-hero-stats');
                if (heroStatsEl) heroStatsEl.innerHTML = '';
                const heroActionsEl = document.getElementById('category-hero-actions');
                if (heroActionsEl) {
                    heroActionsEl.innerHTML = `<a class="hero-btn hero-btn-all" href="${window.adjustUrl('categories.html')}"><i class="fas fa-th-large"></i> Browse All Categories</a>`;
                }
            }
            if (exploreSection) exploreSection.style.display = 'none';
            if (topPicksSection) topPicksSection.style.display = 'none';
            if (subcategoryChipsContainer) subcategoryChipsContainer.style.display = 'none';
            if (breadcrumbs) breadcrumbs.style.display = 'none';
            if (mainContainer) mainContainer.style.display = 'none';
            return;
        }

        // If a subcategory parameter is present, check if valid; if invalid, remove it
        const currentUrlParams = new URLSearchParams(window.location.search);
        const subParam = currentUrlParams.get('subcategory');
        if (subParam) {
            const requestedSubs = subParam.split(',');
            const validSubs = requestedSubs.filter(s => categoryData.subcategories.includes(s));
            if (validSubs.length === 0) {
                const cleanUrl = new URL(window.location);
                cleanUrl.searchParams.delete('subcategory');
                window.history.replaceState({}, '', cleanUrl);
            }
        }

        if (heroSection) {
            heroSection.style.display = 'flex';
            heroSection.style.background = '#0f172a';
            if (categoryData.accentColor) {
                heroSection.style.setProperty('--hero-accent', categoryData.accentColor);
            }

            // Image element with fetchpriority="high" and alt text
            const heroBgEl = document.getElementById('category-hero-bg');
            const heroSrc = categoryData.heroImage || (categoryData.image ? categoryData.image.replace('w=100&h=100', 'w=1600&h=500') : '');
            if (heroBgEl && heroSrc) {
                heroBgEl.innerHTML = `<img src="${heroSrc}" alt="${categoryData.name}" fetchpriority="high" loading="eager" onerror="this.style.display='none';">`;
            }

            // Title & Tagline
            if (heroTitle) heroTitle.textContent = categoryData.name;
            const heroDescEl = document.getElementById('category-hero-desc');
            if (heroDescEl) {
                heroDescEl.textContent = categoryData.tagline || "Explore the best products tailored for you.";
            }

            // Real calculated Stats Chips using categoryStats helper
            const heroStatsEl = document.getElementById('category-hero-stats');
            const stats = typeof window.getCategoryStats === 'function' ? window.getCategoryStats(categoryData.name) : null;
            if (heroStatsEl) {
                const productCount = stats ? stats.productCount : (window.SriMartData.products || []).filter(p => p.category && p.category.toLowerCase() === categoryData.name.toLowerCase()).length;
                const brandCount = stats ? stats.brandCount : 0;
                const maxDiscount = stats ? stats.maxDiscount : 0;

                let statsHtml = '';
                if (productCount > 0) {
                    const countLabel = stats && stats.productCountLabel ? stats.productCountLabel : `${productCount} Products`;
                    statsHtml += `<span class="hero-stat-chip"><i class="fas fa-box"></i> ${countLabel}</span>`;
                }
                if (brandCount > 0) {
                    statsHtml += `<span class="hero-stat-chip"><i class="fas fa-tags"></i> ${brandCount} Brands</span>`;
                }
                if (maxDiscount > 0) {
                    statsHtml += `<span class="hero-stat-chip"><i class="fas fa-fire"></i> Up to ${maxDiscount}% OFF</span>`;
                }
                heroStatsEl.innerHTML = statsHtml;
            }

            // Action Buttons: Hero keeps ONLY Shop All button (subcategories shown once in sticky chip row & Explore circles)
            const heroActionsEl = document.getElementById('category-hero-actions');
            if (heroActionsEl) {
                const shopAllUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(categoryData.name)}`) : `category.html?category=${encodeURIComponent(categoryData.name)}`;
                heroActionsEl.innerHTML = `<a class="hero-btn hero-btn-all" href="${shopAllUrl}"><i class="fas fa-shopping-bag"></i> Shop All ${categoryData.name}</a>`;
            }
        }
        if (exploreSection) {
            exploreSection.style.display = 'block';
            // Persist open/closed state in sessionStorage
            const exploreStorageKey = `srimart_explore_open_${categoryData.name.toLowerCase()}`;
            const savedState = sessionStorage.getItem(exploreStorageKey);
            if (savedState !== null) {
                if (savedState === 'true') {
                    exploreSection.setAttribute('open', '');
                } else {
                    exploreSection.removeAttribute('open');
                }
            } else {
                if (window.innerWidth > 768) {
                    exploreSection.setAttribute('open', '');
                } else {
                    exploreSection.removeAttribute('open');
                }
            }

            if (!exploreSection.dataset.listenerAttached) {
                exploreSection.dataset.listenerAttached = 'true';
                exploreSection.addEventListener('toggle', () => {
                    const catKey = categoryData ? `srimart_explore_open_${categoryData.name.toLowerCase()}` : 'srimart_explore_open';
                    sessionStorage.setItem(catKey, exploreSection.open ? 'true' : 'false');
                });
            }
        }
        if (topPicksSection) topPicksSection.style.display = 'block';
        if (mainContainer) mainContainer.style.display = 'block';
        if (breadcrumbs) breadcrumbs.style.display = 'block';
        if (subcategoryChipsContainer) subcategoryChipsContainer.style.display = 'flex';

        if (heroTitle) heroTitle.textContent = categoryData.name;

        // Populate Explore details
        const exploreCatName = document.getElementById('explore-category-name');
        if (exploreCatName) exploreCatName.textContent = categoryData.name;

        const categoryBlurbs = {
            "Electronics": "Discover the latest cutting-edge tech. From high-performance laptops to smart home devices, upgrade your lifestyle with our premium electronics.",
            "Phones": "Stay connected with top-tier smartphones. Whether you're looking for flagship cameras or budget-friendly performance, we have the perfect device for you.",
            "Mobiles": "Stay connected with top-tier smartphones. Whether you're looking for flagship cameras or budget-friendly performance, we have the perfect device for you.",
            "Fashion": "Step up your style game. Explore trending collections, seasonal must-haves, and timeless classics for every occasion.",
            "Footwear": "Find your perfect pair. From athletic sneakers to elegant formals, step out in comfort and style.",
            "Home & Kitchen": "Transform your living space. Discover aesthetic decor, smart appliances, and everyday essentials to make your house a home.",
            "Grocery": "Fresh, fast, and reliable. Explore our curated selection of fresh produce, dairy, bakery, snacks, and grocery essentials delivered right to your doorstep.",
            "Toys": "Delight imaginations of all ages with trending action figures, building sets, board games, and creative learning playsets.",
            "Beauty": "Pamper yourself with premium skincare, makeup, fragrances, and essential grooming products from trusted beauty brands.",
            "Books": "Fuel your mind with bestselling fiction, non-fiction, productivity classics, finance guides, and academic favorites.",
            "Beverages": "Refresh and revitalize with organic green teas, artisan coffee blends, natural juices, and chilled soft drinks.",
            "Pet Care": "Show love to your pets with wholesome foods, durable toys, and gentle grooming essentials.",
            "Automotive": "Keep your ride in peak condition with high-grade car and motorcycle accessories, riding gear, and maintenance supplies."
        };

        const blurbEl = document.getElementById('category-blurb');
        if (blurbEl) {
            blurbEl.textContent = categoryBlurbs[categoryData.name] || `Explore the best of ${categoryData.name} with our curated collection of top-rated products.`;
        }

        // Render dynamic breadcrumbs with back button on mobile
        renderBreadcrumbs();

        // Render subcategory chips & visual tiles
        renderChipsAndVisualTiles();

        // Render price buckets
        renderPriceBuckets();

        // Render Top Brands row
        renderTopBrands();

        // Related Explore section rendering
        renderRelatedSection();

        // Render Top Picks section
        renderTopPicks();

    }

    function renderBreadcrumbs() {
        if (!breadcrumbs || !categoryData) return;
        
        breadcrumbs.innerHTML = `
            <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
                <a href="${window.adjustUrl ? window.adjustUrl('index.html') : '../index.html'}" style="color: inherit; text-decoration:none;">Home</a> &gt; 
                <a href="${window.adjustUrl ? window.adjustUrl('categories.html') : 'categories.html'}" style="color: inherit; text-decoration:none;">Categories</a> &gt; 
                <strong id="breadcrumb-current" style="color:var(--text-color);">${categoryData.name}</strong>
            </div>
        `;
    }

    function renderChipsAndVisualTiles() {
        if (!subcategoryChipsContainer || !categoryData) return;

        const activeSubs = new Set(window.SriMartData.products.filter(p => p.category === categoryData.name && p.launchStatus !== 'upcoming').map(p => p.subcategory));
        const validSubs = categoryData.subcategories.filter(s => activeSubs.has(s));

        const currentUrlParams = new URLSearchParams(window.location.search);
        const activeSubcategories = currentUrlParams.get('subcategory') ? currentUrlParams.get('subcategory').split(',') : [];

        let chipsHtml = `
            <button type="button" class="category-chip ${activeSubcategories.length === 0 ? 'active' : ''}" data-sub="all" role="tab" aria-selected="${activeSubcategories.length === 0}">
                All ${categoryData.name}
            </button>
        `;

        const catIcon = typeof window.getCategoryIcon === 'function' ? window.getCategoryIcon(categoryData.name) : (categoryData.icon || 'fas fa-tag');
        const catImg = (typeof window.getCategoryImage === 'function' ? window.getCategoryImage(categoryData.name) : '') || categoryData.image;

        let visualTilesHtml = `
            <div class="visual-tile ${activeSubcategories.length === 0 ? 'active' : ''}" data-sub="all">
                <img src="${catImg}" alt="All" class="visual-tile-img" width="80" height="80" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${catIcon}') : (this.style.display='none')">
                <span class="visual-tile-label">All</span>
            </div>
        `;

        validSubs.forEach(sub => {
            const isActive = activeSubcategories.includes(sub);
            chipsHtml += `
                <button type="button" class="category-chip ${isActive ? 'active' : ''}" data-sub="${sub}" role="tab" aria-selected="${isActive}">
                    ${sub}
                </button>
            `;
            const tileImgUrl = (typeof window.getSubcategoryImage === 'function' ? window.getSubcategoryImage(sub) : subcategoryImages[sub]) || '';
            const subIcon = typeof window.getSubcategoryIcon === 'function' ? window.getSubcategoryIcon(sub, categoryData.name) : catIcon;
            
            let imgMarkup = '';
            if (tileImgUrl) {
                imgMarkup = `<img src="${tileImgUrl}" alt="${sub}" class="visual-tile-img" width="80" height="80" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${subIcon}') : (this.style.display='none')">`;
            } else {
                imgMarkup = `<div class="visual-tile-img cat-icon-fallback-tile" style="width:80px;height:80px;"><i class="${subIcon}"></i></div>`;
            }

            visualTilesHtml += `
                <div class="visual-tile ${isActive ? 'active' : ''}" data-sub="${sub}">
                    ${imgMarkup}
                    <span class="visual-tile-label">${sub}</span>
                </div>
            `;
        });

        subcategoryChipsContainer.innerHTML = chipsHtml;

        // Scroll active chip into view inside its container only, or reset scroll to 0
        const activeChip = subcategoryChipsContainer.querySelector('.category-chip.active');
        if (activeChip) {
            const chipLeft = activeChip.offsetLeft;
            const chipRight = chipLeft + activeChip.offsetWidth;
            const scrollLeft = subcategoryChipsContainer.scrollLeft;
            const containerWidth = subcategoryChipsContainer.clientWidth;
            if (chipLeft < scrollLeft) {
                subcategoryChipsContainer.scrollTo({ left: chipLeft, behavior: 'smooth' });
            } else if (chipRight > scrollLeft + containerWidth) {
                subcategoryChipsContainer.scrollTo({ left: chipRight - containerWidth, behavior: 'smooth' });
            }
        } else {
            subcategoryChipsContainer.scrollLeft = 0;
        }

        const visualTilesContainer = document.getElementById('explore-visual-tiles');
        if (visualTilesContainer) {
            visualTilesContainer.innerHTML = visualTilesHtml;

            // Click listener for subcategory visual tiles
            visualTilesContainer.querySelectorAll('.visual-tile').forEach(tile => {
                tile.addEventListener('click', () => {
                    const sub = tile.dataset.sub;
                    updateSubcategory(sub);
                    
                    // Scroll to products listing grid
                    const pc = document.getElementById('products-container');
                    if (pc) pc.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });
        }

        // Click listener for chips
        subcategoryChipsContainer.querySelectorAll('.category-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                const sub = btn.dataset.sub;
                updateSubcategory(sub);
            });
        });
    }

    function updateSubcategory(sub) {
        const newUrl = new URL(window.location);
        if (sub === 'all') {
            newUrl.searchParams.delete('subcategory');
        } else {
            newUrl.searchParams.set('subcategory', sub);
        }
        window.history.pushState({}, '', newUrl);
        renderChipsAndVisualTiles();

        // Trigger products.js to re-filter products in-place
        window.dispatchEvent(new Event('filterStateChanged'));
    }

    function renderPriceBuckets() {
        const priceContainer = document.getElementById('price-bucket-pills');
        if (!priceContainer || !categoryData) return;

        const stats = typeof window.getCategoryStats === 'function' ? window.getCategoryStats(categoryData.name) : null;
        const buckets = (stats && Array.isArray(stats.priceBuckets) && stats.priceBuckets.length > 0)
            ? stats.priceBuckets
            : [
                { label: 'Under ₹500', min: 0, max: 500 },
                { label: '₹500 - ₹2,000', min: 500, max: 2000 },
                { label: 'Above ₹2,000', min: 2000, max: Infinity }
            ];

        const minInput = document.getElementById('min-price');
        const maxInput = document.getElementById('max-price');
        const currentMin = minInput ? minInput.value.trim() : '';
        const currentMax = maxInput ? maxInput.value.trim() : '';

        const isAnyActive = !currentMin && !currentMax;
        let html = `<button type="button" class="price-pill ${isAnyActive ? 'active' : ''}" data-min="0" data-max="Infinity">Any Price</button>`;
        buckets.forEach(b => {
            const minMatches = (String(b.min) === currentMin) || (!currentMin && b.min === 0);
            const maxMatches = (String(b.max) === currentMax) || (!currentMax && b.max === Infinity);
            const isMatch = !isAnyActive && minMatches && maxMatches;
            const countLabel = typeof b.count === 'number' ? ` (${b.count})` : '';
            html += `<button type="button" class="price-pill ${isMatch ? 'active' : ''}" data-min="${b.min}" data-max="${b.max}">${b.label}${countLabel}</button>`;
        });
        priceContainer.innerHTML = html;

        priceContainer.querySelectorAll('.price-pill').forEach(pill => {
            pill.addEventListener('click', (e) => {
                priceContainer.querySelectorAll('.price-pill').forEach(p => p.classList.remove('active'));
                e.currentTarget.classList.add('active');

                const min = e.currentTarget.dataset.min;
                const max = e.currentTarget.dataset.max;

                if (minInput && maxInput) {
                    minInput.value = (min === '0' || min === '') ? '' : min;
                    maxInput.value = (max === 'Infinity' || max === '') ? '' : max;

                    minInput.dispatchEvent(new Event('input', { bubbles: true }));
                    maxInput.dispatchEvent(new Event('input', { bubbles: true }));

                    const pc = document.getElementById('products-container');
                    if (pc) pc.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    function renderTopBrands() {
        const brandsContainer = document.getElementById('top-brands-chips');
        const brandsSection = document.getElementById('top-brands-section');
        if (!brandsContainer || !categoryData) return;

        const stats = typeof window.getCategoryStats === 'function' ? window.getCategoryStats(categoryData.name) : null;
        const topBrands = stats ? stats.topBrands : [];

        if (!topBrands || topBrands.length === 0) {
            if (brandsSection) brandsSection.style.display = 'none';
            return;
        }

        if (brandsSection) brandsSection.style.display = 'block';

        let html = `<button type="button" class="brand-chip active" data-brand="all"><span class="brand-chip-name">All Brands</span></button>`;
        topBrands.forEach(b => {
            html += `
                <button type="button" class="brand-chip" data-brand="${b.name}">
                    <span class="brand-chip-name">${b.name}</span>
                    <span class="brand-chip-count">${b.count}</span>
                </button>
            `;
        });
        brandsContainer.innerHTML = html;

        brandsContainer.querySelectorAll('.brand-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                brandsContainer.querySelectorAll('.brand-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                const brand = chip.dataset.brand;

                const brandCheckboxes = document.querySelectorAll('.brand-filter');
                if (brand === 'all') {
                    brandCheckboxes.forEach(cb => { cb.checked = false; });
                } else {
                    brandCheckboxes.forEach(cb => {
                        cb.checked = (cb.value.toLowerCase() === brand.toLowerCase());
                    });
                }

                if (brandCheckboxes.length > 0) {
                    brandCheckboxes[0].dispatchEvent(new Event('change', { bubbles: true }));
                } else {
                    window.dispatchEvent(new Event('filterStateChanged'));
                }

                const pc = document.getElementById('products-container');
                if (pc) pc.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    }

    function renderRelatedSection() {
        if (!categoryData) return;
        
        const relatedMap = {
            "Phones": ["Electronics", "Gadgets", "Fashion"],
            "Mobiles": ["Electronics", "Gadgets", "Fashion"],
            "Electronics": ["Mobiles", "Gadgets", "Home & Kitchen"],
            "Fashion": ["Footwear", "Home & Kitchen", "Mobiles"],
            "Footwear": ["Fashion", "Electronics"],
            "Home & Kitchen": ["Grocery", "Electronics", "Fashion"],
            "Grocery": ["Home & Kitchen", "Fashion"],
            "Gadgets": ["Mobiles", "Electronics", "Footwear"]
        };

        const relatedCatNames = relatedMap[categoryData.name] || [];
        const relatedCats = window.SriMartData.categories.filter(c => relatedCatNames.includes(c.name));

        const cardsContainer = document.getElementById('related-category-cards');
        if (cardsContainer && relatedCats.length > 0) {
            let cardsHtml = '';
            relatedCats.forEach(rc => {
                cardsHtml += `
                    <a href="category.html?category=${encodeURIComponent(rc.name)}" class="related-category-card">
                        <img src="${rc.image}" alt="${rc.name}" class="related-category-img" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${rc.icon || 'tag'}') : (this.style.display='none')">
                        <div class="related-category-name">${rc.name}</div>
                    </a>
                `;
            });
            cardsContainer.innerHTML = cardsHtml;
            
            // Enable in-place navigation for related category cards on mobile
            cardsContainer.querySelectorAll('.related-category-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    if (window.innerWidth <= 768) {
                        e.preventDefault();
                        const href = card.getAttribute('href');
                        const urlParams = new URLSearchParams(href.split('?')[1]);
                        const cat = urlParams.get('category');
                        switchToSingleCategoryInPlace(cat);
                    }
                });
            });
        }

        const carouselContainer = document.getElementById('cross-category-top-picks');
        if (carouselContainer) {
            const crossProducts = getRecommendations(null, { category: relatedCatNames[0] }, 4);
            if (crossProducts.length > 0) {
                carouselContainer.innerHTML = crossProducts.map(p => `
                    <div style="min-width: 250px; flex-shrink: 0;">
                        ${renderProductCard(p, { showDescription: false, showCompare: false, showDelivery: false, showUrgency: true })}
                    </div>
                `).join('');
            } else {
                const el = document.getElementById('related-explore-section');
                if (el) el.style.display = 'none';
            }
        }
    }

    function renderTopPicks() {
        if (!topPicksSection || !topPicksGrid || !categoryData) return;
        
        const catProducts = window.SriMartData.products.filter(p => p.category.toLowerCase() === categoryData.name.toLowerCase());

        if (catProducts.length > 0) {
            const topPicks = catProducts.sort((a, b) => b.rating - a.rating).slice(0, 4);
            topPicksGrid.innerHTML = topPicks.map(p => {
                return renderProductCard(p, { showDescription: false, showCompare: false, showDelivery: false, showUrgency: true });
            }).join('');
        } else {
            topPicksSection.style.display = 'none';
        }
    }

    function switchToSingleCategoryInPlace(catName) {
        window.history.pushState({}, '', `?category=${encodeURIComponent(catName)}`);
        renderSingleCategory(catName);
        
        // Dispatch filterStateChanged event to trigger products.js
        window.dispatchEvent(new Event('filterStateChanged'));
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Event listeners
    window.addEventListener('popstate', initPage);

    window.addEventListener('filterStateChanged', () => {
        if (categoryData) {
            renderChipsAndVisualTiles();
        }
    });

    // Dynamic cart & currency listeners
    subscribe('cart', (cart) => {
        if (typeof window.updateProductCardsCartState === 'function') {
            window.updateProductCardsCartState(cart);
        }
    });

    subscribe('wishlist', (wishlist) => {
        if (typeof window.updateProductCardsWishlistState === 'function') {
            window.updateProductCardsWishlistState(wishlist);
        }
    });

    subscribe('currency', () => {
        if (categoryData) {
            if (typeof window !== 'undefined' && typeof window.preserveScroll === 'function') {
                window.preserveScroll(() => renderRelatedSection());
            } else {
                renderRelatedSection();
            }
        }
    });

    // Initialize Page on first load
    initPage();
});
