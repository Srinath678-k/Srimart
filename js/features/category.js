document.addEventListener('DOMContentLoaded', () => {
    if (!window.SriMartData) return;

    // Element references
    const heroSection = document.getElementById('category-hero');
    const heroTitle = document.getElementById('category-hero-title');
    const subcategoryChipsContainer = document.getElementById('subcategory-chips');
    const topPicksGrid = document.getElementById('top-picks-grid');
    const topPicksSection = document.getElementById('top-picks-section');
    const exploreSection = document.getElementById('explore-section');
    const mobSecContainer = document.getElementById('mobile-sections-container');
    const mainContainer = document.querySelector('.products-page-container');
    const breadcrumbs = document.getElementById('breadcrumbs');

    let categoryData = null;

    // Subcategory custom imagery mapping
    const subcategoryImages = {
        "Laptops": "https://images.unsplash.com/photo-1496181130204-7552cc145cdb?w=150&h=150&fit=crop",
        "Audio": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=150&h=150&fit=crop",
        "Wearables": "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=150&h=150&fit=crop",
        "Accessories": "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=150&h=150&fit=crop",
        "Smartphones": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=150&h=150&fit=crop",
        "Feature Phones": "https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=150&h=150&fit=crop",
        "Cases & Covers": "https://images.unsplash.com/photo-1605464315542-bda3e2f4e605?w=150&h=150&fit=crop",
        "Men's Clothing": "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=150&h=150&fit=crop",
        "Women's Clothing": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=150&h=150&fit=crop",
        "Bags & Wallets": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=150&h=150&fit=crop",
        "Watches": "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=150&h=150&fit=crop",
        "Sports Shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&h=150&fit=crop",
        "Casual Shoes": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=150&h=150&fit=crop",
        "Formal Shoes": "https://images.unsplash.com/photo-1614252332824-f2fcdd6651a0?w=150&h=150&fit=crop",
        "Cookware": "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=150&h=150&fit=crop",
        "Furniture": "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=150&h=150&fit=crop",
        "Home Decor": "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=150&h=150&fit=crop",
        "Fresh Produce": "https://images.unsplash.com/photo-1560806887-1e4cd0b6fac6?w=150&h=150&fit=crop",
        "Dairy & Bakery": "https://images.unsplash.com/photo-1598373182133-52452f7691ef?w=150&h=150&fit=crop",
        "Snacks & Dry Fruits": "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=150&h=150&fit=crop",
        "Action Figures": "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=150&h=150&fit=crop",
        "Board Games": "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=150&h=150&fit=crop",
        "Educational": "https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=150&h=150&fit=crop",
        "Skincare": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150&h=150&fit=crop",
        "Makeup": "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=150&h=150&fit=crop",
        "Fragrance": "https://images.unsplash.com/photo-1541643600914-78b084683601?w=150&h=150&fit=crop",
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
            if (window.innerWidth > 768) {
                // Desktop redirect to default Mobiles category
                window.location.replace(window.adjustUrl('category.html?category=Mobiles'));
            } else {
                // Mobile layout: render swipeable category row blocks
                renderAllCategoriesMobile();
            }
        } else {
            // Render single category view focused
            renderSingleCategory(categoryName);
        }
    }

    function renderAllCategoriesMobile() {
        // Show mobile Sections, hide single category standard layouts
        if (mobSecContainer) {
            mobSecContainer.classList.add('active');
            mobSecContainer.style.display = 'block';
        }
        if (heroSection) heroSection.style.display = 'none';
        if (exploreSection) exploreSection.style.display = 'none';
        if (topPicksSection) topPicksSection.style.display = 'none';
        if (mainContainer) mainContainer.style.display = 'none';
        if (breadcrumbs) breadcrumbs.style.display = 'none';
        if (subcategoryChipsContainer) subcategoryChipsContainer.style.display = 'none';

        const categoriesList = window.SriMartData.categories;
        const productsList = window.SriMartData.products;

        let html = '';
        categoriesList.forEach(cat => {
            // Fetch first 6 matching products for this category
            let products = productsList.filter(p => p.category.toLowerCase() === cat.name.toLowerCase()).slice(0, 6);
            if (products.length === 0) return;
            if (products.length < 3) {
                const other = productsList.filter(p => p.category.toLowerCase() === cat.name.toLowerCase() && !products.some(pr => pr.id === p.id));
                const needed = 3 - products.length;
                products = products.concat(other.slice(0, needed));
            }

            html += `
                <div class="mobile-section-block" style="margin-bottom: 25px;">
                    <div class="section-header" style="display:flex; justify-content:space-between; align-items:center; margin-top:20px; margin-bottom:12px; padding: 0 15px;">
                        <h2 style="font-size: 1.15rem; font-weight: 700; color: var(--primary-color); display:flex; align-items:center; gap:8px; margin:0;">
                            <i class="${cat.icon}"></i> ${cat.name}
                        </h2>
                        <a href="category.html?category=${encodeURIComponent(cat.name)}" class="view-all-link" data-category="${cat.name}" style="color: var(--secondary-color); font-weight:600; text-decoration:none; font-size:0.85rem; display:flex; align-items:center; gap:4px;">
                            View All <i class="fas fa-arrow-right" style="font-size:0.75rem;"></i>
                        </a>
                    </div>
                    <div class="category-slider-row" style="display:flex; gap:12px; overflow-x:auto; padding: 5px 15px 15px 15px; scroll-snap-type: x mandatory; scrollbar-width: none; -webkit-overflow-scrolling: touch;">
                        ${products.map(p => {
                            // Reuse canonical renderProductCard style
                            return renderProductCard(p, {
                                wishlist: getWishlist(),
                                cart: getCart(),
                                showQuickView: true,
                                showCompare: false,
                                showDescription: false,
                                showDelivery: false,
                                showUrgency: true
                            });
                        }).join('')}
                    </div>
                </div>
            `;
        });

        if (mobSecContainer) {
            mobSecContainer.innerHTML = html;
            
            // In-place switching navigation when clicking "View All" link
            mobSecContainer.querySelectorAll('.view-all-link').forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const selectedCat = link.dataset.category;
                    switchToSingleCategoryInPlace(selectedCat);
                });
            });
        }
    }

    function renderSingleCategory(categoryName) {
        categoryData = window.SriMartData.categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());

        if (!categoryData) {
            if (heroTitle) heroTitle.textContent = "Category Not Found";
            if (heroSection) {
                heroSection.style.display = 'flex';
                heroSection.style.backgroundImage = "url('https://placehold.co/1200x400/eeeeee/878787?text=Not+Found')";
            }
            if (mainContainer) {
                mainContainer.style.display = 'block';
                mainContainer.innerHTML = `
                    <div style="text-align:center; padding: 100px 20px;">
                        <h2>Oops! We couldn't find that category.</h2>
                        <button class="btn-primary" onclick="switchToAllCategoriesInPlace()" style="margin-top:20px;">View All Categories</button>
                    </div>
                `;
            }
            return;
        }

        // Show single category elements, hide mobile Sections
        if (mobSecContainer) {
            mobSecContainer.style.display = 'none';
            mobSecContainer.classList.remove('active');
        }
        if (heroSection) {
            heroSection.style.display = 'flex';
            heroSection.style.backgroundImage = `url('${categoryData.image}')`;
        }
        if (exploreSection) {
            exploreSection.style.display = 'block';
            // Auto open explore section details on desktop, collapse on mobile
            if (window.innerWidth > 768) {
                exploreSection.setAttribute('open', '');
            } else {
                exploreSection.removeAttribute('open');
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
            "Fashion": "Step up your style game. Explore trending collections, seasonal must-haves, and timeless classics for every occasion.",
            "Footwear": "Find your perfect pair. From athletic sneakers to elegant formals, step out in comfort and style.",
            "Home & Kitchen": "Transform your living space. Discover aesthetic decor, smart appliances, and everyday essentials to make your house a home.",
            "Grocery": "Fresh, fast, and reliable. Explore our curated selection of fresh produce, dairy, bakery, snacks, and grocery essentials delivered right to your doorstep.",
            "Gadgets": "Accessorize your tech. Explore smartwatches, premium audio gear, and innovative accessories to complement your devices."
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

        // Related Explore section rendering
        renderRelatedSection();

        // Render Top Picks section
        renderTopPicks();

        // Sync Cart indicators
        syncCartIndicators();
    }

    function renderBreadcrumbs() {
        if (!breadcrumbs || !categoryData) return;
        
        let backLink = '';
        if (window.innerWidth <= 768) {
            backLink = `<a href="category.html" class="back-to-all-categories-link" style="color:var(--secondary-color); font-weight:600; margin-right:15px; text-decoration:none; display:inline-flex; align-items:center; gap:5px;"><i class="fas fa-arrow-left"></i> All Categories</a>`;
        }
        
        breadcrumbs.innerHTML = `
            <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
                ${backLink}
                <a href="index.html" style="color: inherit; text-decoration:none;">Home</a> &gt; 
                <span>Categories</span> &gt; 
                <strong id="breadcrumb-current" style="color:var(--text-color);">${categoryData.name}</strong>
            </div>
        `;
        
        const backBtn = breadcrumbs.querySelector('.back-to-all-categories-link');
        if (backBtn) {
            backBtn.addEventListener('click', (e) => {
                e.preventDefault();
                switchToAllCategoriesInPlace();
            });
        }
    }

    function renderChipsAndVisualTiles() {
        if (!subcategoryChipsContainer || !categoryData) return;

        const activeSubs = new Set(window.SriMartData.products.filter(p => p.category === categoryData.name).map(p => p.subcategory));
        const validSubs = categoryData.subcategories.filter(s => activeSubs.has(s));

        const currentUrlParams = new URLSearchParams(window.location.search);
        const activeSubcategories = currentUrlParams.get('subcategory') ? currentUrlParams.get('subcategory').split(',') : [];

        let chipsHtml = `
            <button class="category-chip mobile-filter-chip" onclick="document.getElementById('mobile-filter-btn')?.click()">
                <i class="fas fa-filter"></i> Filters
            </button>
            <button class="category-chip ${activeSubcategories.length === 0 ? 'active' : ''}" data-sub="all" role="tab" aria-selected="${activeSubcategories.length === 0}">
                All ${categoryData.name}
            </button>
        `;

        let visualTilesHtml = `
            <div class="visual-tile ${activeSubcategories.length === 0 ? 'active' : ''}" data-sub="all">
                <img src="${categoryData.image}" alt="All" class="visual-tile-img" onerror="this.onerror=null;this.src='https://placehold.co/150x150?text=All';">
                <span class="visual-tile-label">All</span>
            </div>
        `;

        validSubs.forEach(sub => {
            const isActive = activeSubcategories.includes(sub);
            chipsHtml += `
                <button class="category-chip ${isActive ? 'active' : ''}" data-sub="${sub}" role="tab" aria-selected="${isActive}">
                    ${sub}
                </button>
            `;
            const tileImgUrl = subcategoryImages[sub] || `https://placehold.co/150x150?text=${encodeURIComponent(sub)}`;
            visualTilesHtml += `
                <div class="visual-tile ${isActive ? 'active' : ''}" data-sub="${sub}">
                    <img src="${tileImgUrl}" alt="${sub}" class="visual-tile-img" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/150x150?text=Subcategory';">
                    <span class="visual-tile-label">${sub}</span>
                </div>
            `;
        });

        subcategoryChipsContainer.innerHTML = chipsHtml;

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

        let buckets = [
            { label: 'Under ₹500', min: 0, max: 500 },
            { label: '₹500 - ₹2000', min: 500, max: 2000 },
            { label: 'Above ₹2000', min: 2000, max: Infinity }
        ];

        if (categoryData.name === 'Phones' || categoryData.name === 'Mobiles') {
            buckets = [
                { label: 'Under ₹15000', min: 0, max: 15000 },
                { label: '₹15000 - ₹30000', min: 15000, max: 30000 },
                { label: 'Above ₹30000', min: 30000, max: Infinity }
            ];
        } else if (categoryData.name === 'Electronics') {
            buckets = [
                { label: 'Under ₹1000', min: 0, max: 1000 },
                { label: '₹1000 - ₹5000', min: 1000, max: 5000 },
                { label: 'Above ₹5000', min: 5000, max: Infinity }
            ];
        }

        let html = `<div class="price-pill active" data-min="0" data-max="Infinity">Any Price</div>`;
        buckets.forEach(b => {
            html += `<div class="price-pill" data-min="${b.min}" data-max="${b.max}">${b.label}</div>`;
        });
        priceContainer.innerHTML = html;

        priceContainer.querySelectorAll('.price-pill').forEach(pill => {
            pill.addEventListener('click', (e) => {
                priceContainer.querySelectorAll('.price-pill').forEach(p => p.classList.remove('active'));
                e.currentTarget.classList.add('active');

                const min = e.currentTarget.dataset.min;
                const max = e.currentTarget.dataset.max;

                const minInput = document.getElementById('min-price');
                const maxInput = document.getElementById('max-price');

                if (minInput && maxInput) {
                    minInput.value = min === '0' ? '' : min;
                    maxInput.value = max === 'Infinity' ? '' : max;

                    minInput.dispatchEvent(new Event('input'));
                    maxInput.dispatchEvent(new Event('input'));

                    const pc = document.getElementById('products-container');
                    if (pc) pc.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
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
                        <img src="${rc.image}" alt="${rc.name}" class="related-category-img">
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

    function syncCartIndicators() {
        const cart = getCart();

        // Sync Mini-Cart Widget
        const miniCartWidget = document.getElementById('mini-cart-widget');
        const miniCartCount = document.getElementById('mini-cart-count');
        const miniCartTotal = document.getElementById('mini-cart-total');

        if (miniCartWidget && miniCartCount && miniCartTotal) {
            if (cart.length > 0) {
                miniCartWidget.classList.remove('hidden');
                miniCartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
                const total = cart.reduce((sum, item) => {
                    const prod = window.SriMartData.products.find(p => p.id === item.id);
                    return sum + ((prod ? prod.discountPrice : 0) * item.quantity);
                }, 0);
                
                if (window.SriMartI18n) {
                    miniCartTotal.textContent = window.SriMartI18n.formatPrice(total);
                } else {
                    miniCartTotal.textContent = '₹' + total.toLocaleString('en-IN');
                }
            } else {
                miniCartWidget.classList.add('hidden');
            }
        }

        // Sync In-Category indicator on focused view
        if (categoryData) {
            const catIndicator = document.getElementById('category-cart-indicator');
            const catIndicatorText = document.getElementById('category-cart-indicator-text');
            if (catIndicator && catIndicatorText) {
                const itemsInCat = cart.filter(item => {
                    const prod = window.SriMartData.products.find(p => p.id === item.id);
                    return prod && prod.category === categoryData.name;
                });
                const qtyInCat = itemsInCat.reduce((sum, item) => sum + item.quantity, 0);

                if (qtyInCat > 0) {
                    catIndicator.classList.remove('hidden');
                    catIndicatorText.innerHTML = `<strong>${qtyInCat} items</strong> from ${categoryData.name} already in your cart`;
                } else {
                    catIndicator.classList.add('hidden');
                }
            }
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

    function switchToAllCategoriesInPlace() {
        window.history.pushState({}, '', 'category.html');
        renderAllCategoriesMobile();

        // Dispatch filterStateChanged to reset products grid filters in background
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
    subscribe('cart', () => {
        syncCartIndicators();
        if (mobSecContainer && mobSecContainer.classList.contains('active')) {
            renderAllCategoriesMobile();
        } else if (categoryData) {
            renderSingleCategory(categoryData.name);
        }
    });

    subscribe('currency', () => {
        syncCartIndicators();
        if (categoryData) {
            renderRelatedSection();
        }
    });

    // Initialize Page on first load
    initPage();
});
