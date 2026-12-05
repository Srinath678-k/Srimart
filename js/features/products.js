





function initProductsPage() {
    if (!window.SriMartData || !Array.isArray(window.SriMartData.products)) {
        console.error('SriMartData is missing on products page.');
        const mainEl = document.querySelector('main') || document.querySelector('.products-page-container') || document.body;
        if (mainEl) {
            mainEl.innerHTML = `
                <div class="container" style="text-align:center; padding: 80px 20px; max-width: 600px; margin: 0 auto;">
                    <div style="font-size: 3rem; color: var(--error-color, #e53935); margin-bottom: 16px;">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <h2 style="font-size: 1.6rem; margin-bottom: 12px; color: var(--text-color, #222);">Could not load products.</h2>
                    <p style="color: var(--text-secondary, #666); margin-bottom: 24px; font-size: 0.95rem;">
                        Product catalog data could not be loaded. Please check your connection and reload.
                    </p>
                    <button type="button" class="btn-primary" onclick="window.location.reload();" style="padding: 10px 22px; cursor: pointer;">
                        <i class="fas fa-redo"></i> Reload
                    </button>
                </div>
            `;
        }
        return;
    }

    // Single route enforcement: if visited products.html with ?category=, redirect to category.html
    const isCategoryListingPage = window.location.pathname.includes('category.html') || window.location.pathname.endsWith('/category');
    if (!isCategoryListingPage) {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('category')) {
            const target = (typeof window.adjustUrl === 'function')
                ? window.adjustUrl('category.html?' + urlParams.toString())
                : 'category.html?' + urlParams.toString();
            window.location.replace(target);
            return;
        }
    }

    const productsContainer = document.getElementById('products-container');
    if (!productsContainer) return;
    const searchResultText = document.getElementById('search-result-text');
    const sortSelect = document.getElementById('sort-select');
    const gridViewBtn = document.getElementById('grid-view-btn');
    const listViewBtn = document.getElementById('list-view-btn');
    const categoryFilterContainer = document.getElementById('category-filters');
    const brandFilterContainer = document.getElementById('brand-filters');
    const mobileFilterBtn = document.getElementById('mobile-filter-btn');
    const filtersSidebar = document.getElementById('filters-sidebar');
    const minPriceInput = document.getElementById('min-price');
    const maxPriceInput = document.getElementById('max-price');
    const activeFiltersContainer = document.getElementById('active-filters-container');
    
    let currentProducts = (typeof getLiveCatalogProducts === 'function' ? getLiveCatalogProducts() : (window.SriMartData ? window.SriMartData.products : []));
    let isListView = false;
    let currentPage = 1;
    const itemsPerPage = 8;
    let compareList = getCompareList();

    const isCategoryListing = () => window.location.pathname.includes('category.html') || window.location.pathname.endsWith('/category');

    // Filter State
    let activeFilters = {
        search: '',
        categories: [],
        subcategories: [],
        brands: [],
        rating: 0,
        minPrice: 0,
        maxPrice: Infinity,
        availability: []
    };

    function parseURLParams() {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Reset activeFilters to default values first
        activeFilters = {
            search: '',
            categories: [],
            subcategories: [],
            brands: [],
            rating: 0,
            minPrice: 0,
            maxPrice: Infinity,
            availability: []
        };
        
        if (urlParams.has('search')) activeFilters.search = urlParams.get('search');
        if (urlParams.has('category')) activeFilters.categories = urlParams.get('category').split(',');
        if (urlParams.has('subcategory')) activeFilters.subcategories = urlParams.get('subcategory').split(',');
        if (urlParams.has('brand')) activeFilters.brands = urlParams.get('brand').split(',');
        if (urlParams.has('rating')) activeFilters.rating = parseFloat(urlParams.get('rating'));
        if (urlParams.has('minPrice')) activeFilters.minPrice = parseFloat(urlParams.get('minPrice'));
        if (urlParams.has('maxPrice')) activeFilters.maxPrice = parseFloat(urlParams.get('maxPrice'));
        if (urlParams.has('availability')) activeFilters.availability = urlParams.get('availability').split(',');
    }

    function updateURL() {
        const url = new URL(window.location);
            const isCategoryPage = isCategoryListing();
        const originalCategory = new URLSearchParams(window.location.search).get('category');
        
        url.search = ''; 

        if (isCategoryPage && originalCategory) {
            url.searchParams.set('category', originalCategory);
        } else if (activeFilters.categories.length > 0) {
            url.searchParams.set('category', activeFilters.categories.join(','));
        }

        if (activeFilters.search) url.searchParams.set('search', activeFilters.search);
        if (activeFilters.subcategories.length > 0) url.searchParams.set('subcategory', activeFilters.subcategories.join(','));
        if (activeFilters.brands.length > 0) url.searchParams.set('brand', activeFilters.brands.join(','));
        if (activeFilters.rating > 0) url.searchParams.set('rating', activeFilters.rating);
        if (activeFilters.minPrice > 0) url.searchParams.set('minPrice', activeFilters.minPrice);
        if (activeFilters.maxPrice < Infinity) url.searchParams.set('maxPrice', activeFilters.maxPrice);
        if (activeFilters.availability.length > 0) url.searchParams.set('availability', activeFilters.availability.join(','));

        window.history.pushState({}, '', url);
    }

    function applyFilters(pushToUrl = true) {
            const isCategoryPage = isCategoryListing();
        const originalCategory = new URLSearchParams(window.location.search).get('category');
        
        if (isCategoryPage && originalCategory) {
            activeFilters.categories = [originalCategory];
        } else {
            activeFilters.categories = Array.from(document.querySelectorAll('.category-filter:checked')).map(cb => cb.value);
        }
        
        activeFilters.subcategories = Array.from(document.querySelectorAll('.subcategory-filter:checked')).map(cb => cb.value);
        const selectedRating = document.querySelector('input[name="rating"]:checked');
        activeFilters.rating = selectedRating ? parseFloat(selectedRating.value) : 0;
        activeFilters.minPrice = parseFloat(minPriceInput.value) || 0;
        activeFilters.maxPrice = parseFloat(maxPriceInput.value) || Infinity;
        activeFilters.availability = Array.from(document.querySelectorAll('.availability-filter:checked')).map(cb => cb.value);

        // Filter products using matchesFilters (excluding brand filter for populateBrands)
        const catalogList = (typeof getLiveCatalogProducts === 'function' ? getLiveCatalogProducts() : (window.SriMartData ? window.SriMartData.products : []));
        const filtersWithoutBrand = { ...activeFilters, brands: [] };
        const baseProducts = catalogList.filter(p => matchesFilters(p, filtersWithoutBrand));
        
        populateBrands(baseProducts);
        
        activeFilters.brands = Array.from(document.querySelectorAll('.brand-filter:checked')).map(cb => cb.value);
        let finalFiltered = baseProducts;
        if (activeFilters.brands.length > 0) {
            finalFiltered = finalFiltered.filter(p => activeFilters.brands.includes(p.brand));
        }

        currentProducts = finalFiltered;
        
        const countEl = document.getElementById('filter-result-count');
        if (countEl) {
            countEl.textContent = `${finalFiltered.length} products match`;
        }
        
        if (pushToUrl) {
            updateURL();
            window.dispatchEvent(new Event('filterStateChanged'));
        }
        updateHeaderAndChips();
        sortProducts(sortSelect ? sortSelect.value : 'relevance');

        // Announce matching count for screen readers
        announce(`${finalFiltered.length} products match current filters.`);
    }

    // Expose functions globally for click handlers in dynamic chips
    window.applyFilters = applyFilters;

    function updateHeaderAndChips() {
        const isCategoryPage = isCategoryListing();
        
        // Breadcrumbs & Search Title
        let breadcrumbHtml = `<a href="index.html" style="color: inherit;">Home</a> &gt; <a href="products.html" style="color: inherit;">Products</a>`;
        
        if (activeFilters.search) {
            if (searchResultText) searchResultText.innerHTML = `Showing results for "<b>${activeFilters.search}</b>"`;
            breadcrumbHtml += ` &gt; <span>Search: ${activeFilters.search}</span>`;
        } else if (activeFilters.categories.length === 1 && activeFilters.subcategories.length === 0) {
            if (searchResultText) searchResultText.innerHTML = `Category: <b>${activeFilters.categories[0]}</b>`;
            breadcrumbHtml += ` &gt; <span>${activeFilters.categories[0]}</span>`;
        } else if (activeFilters.subcategories.length === 1) {
            if (searchResultText) searchResultText.innerHTML = `Category: <b>${activeFilters.subcategories[0]}</b>`;
            breadcrumbHtml += ` &gt; <span>${activeFilters.subcategories[0]}</span>`;
        } else {
            if (searchResultText) searchResultText.innerHTML = `All Products`;
        }
        
        if (!isCategoryPage) {
            const bc = document.getElementById('breadcrumbs');
            if(bc) bc.innerHTML = breadcrumbHtml;
        }

        // Render Active Filter Chips
        const activeFiltersContainer = document.getElementById('active-filters-container');
        if (!activeFiltersContainer) return;
        
        let chipsHtml = '';
        if (!isCategoryPage) {
            activeFilters.categories.forEach(c => chipsHtml += `<div class="filter-chip">${c} <i class="fas fa-times" onclick="removeFilter('category', '${c}')"></i></div>`);
        }
        
        activeFilters.subcategories.forEach(s => chipsHtml += `<div class="filter-chip">${s} <i class="fas fa-times" onclick="removeFilter('subcategory', '${s}')"></i></div>`);
        activeFilters.brands.forEach(b => chipsHtml += `<div class="filter-chip">${b} <i class="fas fa-times" onclick="removeFilter('brand', '${b}')"></i></div>`);
        if (activeFilters.rating > 0) {
            let ratingText = activeFilters.rating === 5 ? '5★' : `${activeFilters.rating}★ & above`;
            chipsHtml += `<div class="filter-chip">${ratingText} <i class="fas fa-times" onclick="removeFilter('rating', '')"></i></div>`;
        }
        if (activeFilters.minPrice > 0 || activeFilters.maxPrice < Infinity) {
            let priceText = `₹${activeFilters.minPrice || 0} - ${activeFilters.maxPrice === Infinity ? 'Any' : '₹'+activeFilters.maxPrice}`;
            chipsHtml += `<div class="filter-chip">${priceText} <i class="fas fa-times" onclick="removeFilter('price', '')"></i></div>`;
        }
        activeFilters.availability.forEach(a => {
            let label = a === 'in-stock' ? 'In Stock' : a === 'out-of-stock' ? 'Out of Stock' : a === 'fast-delivery' ? 'Fast Delivery' : 'Discounted';
            chipsHtml += `<div class="filter-chip">${label} <i class="fas fa-times" onclick="removeFilter('availability', '${a}')"></i></div>`;
        });

        if (chipsHtml) {
            chipsHtml += `<button type="button" class="clear-all-filters" onclick="clearAllFilters()" style="background:none; border:none; color:var(--primary-color); font-weight:600; cursor:pointer; font-size:0.9rem;">Clear All</button>`;
            activeFiltersContainer.style.display = 'flex';
            activeFiltersContainer.innerHTML = chipsHtml;
        } else {
            activeFiltersContainer.style.display = 'none';
        }

        // Render Related Categories Strip
        const relatedCatContainer = document.getElementById('related-categories');
        if (relatedCatContainer) {
            let currentCatName = activeFilters.categories.length === 1 ? activeFilters.categories[0] : null;
            let currentSubName = activeFilters.subcategories.length === 1 ? activeFilters.subcategories[0] : null;
            
            let relatedLinksHtml = '';
            if (currentCatName) {
                const catObj = window.SriMartData.categories.find(c => c.name === currentCatName);
                if (catObj && catObj.subcategories) {
                    catObj.subcategories.forEach(sub => {
                        if (sub !== currentSubName) {
                            const subLink = typeof window.adjustUrl === 'function' ? window.adjustUrl(`category.html?category=${encodeURIComponent(currentCatName)}&subcategory=${encodeURIComponent(sub)}`) : `category.html?category=${encodeURIComponent(currentCatName)}&subcategory=${encodeURIComponent(sub)}`;
                            relatedLinksHtml += `<a href="${subLink}" class="category-chip">${sub}</a>`;
                        }
                    });
                }
            } else {
                window.SriMartData.categories.forEach(cat => {
                    const catLink = typeof window.adjustUrl === 'function' ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}`) : `category.html?category=${encodeURIComponent(cat.name)}`;
                    relatedLinksHtml += `<a href="${catLink}" class="category-chip">${cat.name}</a>`;
                });
            }
            
            if (relatedLinksHtml) {
                relatedCatContainer.style.display = 'flex';
                relatedCatContainer.innerHTML = `<span style="font-size: 0.9rem; color: var(--text-secondary); margin-right: 10px; align-self: center; white-space: nowrap;">Related:</span>` + relatedLinksHtml;
            } else {
                relatedCatContainer.style.display = 'none';
            }
        }
    }

    window.removeFilter = function(type, value) {
        if (type === 'category') {
            const el = document.querySelector(`.category-filter[value="${value}"]`);
            if (el) el.checked = false;
        } else if (type === 'subcategory') {
            const el = document.querySelector(`.subcategory-filter[value="${value}"]`);
            if (el) el.checked = false;
        } else if (type === 'brand') {
            const el = document.querySelector(`.brand-filter[value="${value}"]`);
            if (el) el.checked = false;
        } else if (type === 'rating') {
            const rEl = document.querySelector(`input[name="rating"][value="0"]`) || document.querySelector(`input[name="rating"]:checked`);
            if (rEl) rEl.checked = true;
        } else if (type === 'price') {
            minPriceInput.value = '';
            maxPriceInput.value = '';
        } else if (type === 'availability') {
            const el = document.querySelector(`.availability-filter[value="${value}"]`);
            if (el) el.checked = false;
        }
        applyFilters(true);
    };

    window.clearAllFilters = function() {
        document.querySelectorAll('.category-filter, .subcategory-filter, .brand-filter, .availability-filter').forEach(cb => cb.checked = false);
        const rEl = document.querySelector(`input[name="rating"][value="0"]`);
        if (rEl) rEl.checked = true;
        minPriceInput.value = '';
        maxPriceInput.value = '';
        applyFilters(true);
    };

    function renderSkeletons(count) {
        if (!productsContainer) return;
        let skeletonHtml = '';
        for (let i = 0; i < count; i++) {
            skeletonHtml += `
                <div class="skeleton-card">
                    <div class="skeleton skeleton-card-img"></div>
                    <div class="skeleton skeleton-card-brand"></div>
                    <div class="skeleton skeleton-card-title"></div>
                    <div class="skeleton skeleton-card-price"></div>
                </div>
            `;
        }
        productsContainer.innerHTML = skeletonHtml;
    }

    function renderProducts(productsToRender) {
        const noProductsState = document.getElementById('no-products-state');
        const clearBtn = document.getElementById('clear-filters-btn-empty');
        if (clearBtn) clearBtn.onclick = window.clearAllFilters;

        if (productsToRender.length === 0) {
            productsContainer.style.display = 'none';
            if (noProductsState) {
                noProductsState.classList.remove('hidden');
                const headingEl = noProductsState.querySelector('h3');
                const pEl = noProductsState.querySelector('p');
                if (activeFilters.subcategories && activeFilters.subcategories.length > 0) {
                    if (headingEl) headingEl.textContent = "No products here yet";
                    if (pEl) pEl.textContent = "We haven't added any products in this subcategory yet.";
                    if (clearBtn) {
                        clearBtn.textContent = "Browse All Products";
                        clearBtn.onclick = window.clearAllFilters;
                    }
                } else {
                    if (headingEl) headingEl.textContent = "No products found";
                    if (pEl) pEl.textContent = "Try adjusting your filters or search criteria.";
                    if (clearBtn) {
                        clearBtn.textContent = "Clear All Filters";
                        clearBtn.onclick = window.clearAllFilters;
                    }
                }
            }
            renderLoadMoreButton(productsToRender);
            return;
        }

        if (noProductsState) noProductsState.classList.add('hidden');
        productsContainer.style.display = 'grid';

        const visibleProducts = productsToRender.slice(0, currentPage * itemsPerPage);

        const cardsHtml = visibleProducts.map(p => {
            return renderProductCard(p, {
                wishlist: getWishlist(),
                cart: getCart(),
                compareList: compareList,
                showQuickView: true,
                showCompare: true,
                showDescription: true,
                showDelivery: true,
                showUrgency: true,
                isListView: isListView
            });
        }).join('');

        productsContainer.innerHTML = cardsHtml;
        renderLoadMoreButton(productsToRender);
    }

    function renderLoadMoreButton(productsToRender) {
        let loadMoreBtn = document.getElementById('load-more-btn');
        
        if (currentPage * itemsPerPage < productsToRender.length) {
            if (!loadMoreBtn) {
                loadMoreBtn = document.createElement('button');
                loadMoreBtn.id = 'load-more-btn';
                loadMoreBtn.className = 'btn-secondary';
                loadMoreBtn.textContent = 'Load More';
                loadMoreBtn.style.cssText = 'display:block; margin: 30px auto 0; padding: 12px 30px; font-weight:600; cursor:pointer; border-radius:4px;';
                
                const sectionWrapper = document.querySelector('.products-section-wrapper');
                if (sectionWrapper) {
                    sectionWrapper.appendChild(loadMoreBtn);
                }
            }
            loadMoreBtn.style.display = 'block';
            
            loadMoreBtn.onclick = (e) => {
                e.preventDefault();
                currentPage++;
                renderProducts(productsToRender);
            };
        } else {
            if (loadMoreBtn) {
                loadMoreBtn.style.display = 'none';
            }
        }
    }

    function sortProducts(criteria) {
        const sorted = [...currentProducts];
        const isUp = (p) => (typeof isProductUpcoming === 'function') 
            ? isProductUpcoming(p) 
            : (p.launchStatus === 'upcoming' || !p.price || p.price <= 0 || !p.discountPrice || p.discountPrice <= 0);

        switch (criteria) {
            case 'price-low':
                sorted.sort((a, b) => {
                    const aUp = isUp(a);
                    const bUp = isUp(b);
                    if (aUp && !bUp) return 1;
                    if (!aUp && bUp) return -1;
                    if (aUp && bUp) return 0;
                    const priceA = Number(a.discountPrice) || Number(a.price) || 0;
                    const priceB = Number(b.discountPrice) || Number(b.price) || 0;
                    return priceA - priceB;
                });
                break;
            case 'price-high':
                sorted.sort((a, b) => {
                    const aUp = isUp(a);
                    const bUp = isUp(b);
                    if (aUp && !bUp) return 1;
                    if (!aUp && bUp) return -1;
                    if (aUp && bUp) return 0;
                    const priceA = Number(a.discountPrice) || Number(a.price) || 0;
                    const priceB = Number(b.discountPrice) || Number(b.price) || 0;
                    return priceB - priceA;
                });
                break;
            case 'rating':
                sorted.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
                break;
            case 'newest':
                sorted.reverse();
                break;
        }
        
        renderSkeletons(Math.min(6, sorted.length || 6));
        
        setTimeout(() => {
            renderProducts(sorted);
        }, 350);
    }

    function setupEventListeners() {
        if (gridViewBtn && listViewBtn) {
            gridViewBtn.addEventListener('click', () => {
                isListView = false;
                gridViewBtn.classList.add('active');
                listViewBtn.classList.remove('active');
                productsContainer.classList.remove('list-view');
                renderProducts(currentProducts);
            });
            listViewBtn.addEventListener('click', () => {
                isListView = true;
                listViewBtn.classList.add('active');
                gridViewBtn.classList.remove('active');
                productsContainer.classList.add('list-view');
                renderProducts(currentProducts);
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                sortProducts(e.target.value);
            });
        }

        // Live filters
        document.querySelectorAll('.availability-filter').forEach(input => {
            input.addEventListener('change', () => applyFilters(true));
        });

        if (categoryFilterContainer) {
            categoryFilterContainer.addEventListener('change', (e) => {
                if (e.target.classList.contains('category-filter') || e.target.classList.contains('subcategory-filter')) {
                    applyFilters(true);
                }
            });
        }

        document.querySelectorAll('input[name="rating"]').forEach(input => {
            input.addEventListener('change', () => applyFilters(true));
        });

        if (minPriceInput && maxPriceInput) {
            minPriceInput.addEventListener('input', () => applyFilters(true));
            maxPriceInput.addEventListener('input', () => applyFilters(true));
        }

        // Ensure filters sidebar is placed at root body level on mobile for proper modal overlay and layering
        const handleFiltersReparenting = () => {
            if (!filtersSidebar) return;
            if (window.innerWidth <= 992) {
                if (filtersSidebar.parentElement !== document.body) {
                    document.body.appendChild(filtersSidebar);
                }
            } else {
                const mainContainer = document.querySelector('.products-layout') || document.querySelector('.legacy-products-page');
                if (mainContainer && filtersSidebar.parentElement === document.body) {
                    mainContainer.insertBefore(filtersSidebar, mainContainer.firstChild);
                }
            }
        };
        handleFiltersReparenting();
        window.addEventListener('resize', handleFiltersReparenting);

        // Mobile Filter Toggle & Backdrop Management
        let filterBackdrop = document.querySelector('.filters-backdrop');
        if (!filterBackdrop) {
            filterBackdrop = document.createElement('div');
            filterBackdrop.className = 'filters-backdrop';
            filterBackdrop.setAttribute('aria-hidden', 'true');
            document.body.appendChild(filterBackdrop);
        }

        const openFilters = () => {
            if (filtersSidebar) {
                filtersSidebar.classList.add('show');
                if (filterBackdrop) filterBackdrop.classList.add('active');
                document.body.classList.add('filters-open');
            }
        };

        const closeFilters = () => {
            if (filtersSidebar) {
                filtersSidebar.classList.remove('show');
                if (filterBackdrop) filterBackdrop.classList.remove('active');
                document.body.classList.remove('filters-open');
            }
        };

        if (mobileFilterBtn) {
            const toggleFiltersFromMobileButton = (e) => {
                if (e) {
                    e.preventDefault();
                    e.stopPropagation();
                }

                if (filtersSidebar && filtersSidebar.classList.contains('show')) {
                    closeFilters();
                } else {
                    openFilters();
                }
            };

            mobileFilterBtn.addEventListener('click', (e) => {
                toggleFiltersFromMobileButton(e);
            });
        }

        if (filterBackdrop) {
            filterBackdrop.addEventListener('click', closeFilters);
        }

        const closeFiltersBtn = document.getElementById('close-filters-btn');
        if (closeFiltersBtn) {
            closeFiltersBtn.addEventListener('click', closeFilters);
        }

        const applyFiltersBtn = document.getElementById('apply-filters-btn');
        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => {
                applyFilters(true);
                closeFilters();
            });
        }

        // Close on click outside on small screens
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 992 && filtersSidebar && filtersSidebar.classList.contains('show')) {
                const isClickInside = filtersSidebar.contains(e.target);
                const isClickOnBtn = mobileFilterBtn && (mobileFilterBtn.contains(e.target) || e.target.closest('.mobile-filter-chip'));
                if (!isClickInside && !isClickOnBtn) {
                    closeFilters();
                }
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && filtersSidebar && filtersSidebar.classList.contains('show')) {
                closeFilters();
            }
        });

        // Close on browser back / history navigation
        window.addEventListener('popstate', () => {
            if (filtersSidebar && filtersSidebar.classList.contains('show')) {
                closeFilters();
            }
        });

        // Card action event delegation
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
                const catalog = typeof getLiveCatalogProducts === 'function' ? getLiveCatalogProducts() : (window.SriMartData ? window.SriMartData.products : []);
                const prod = catalog.find(p => p && p.id === productId);
                const availStock = prod ? Math.max(0, Number(prod.stock) || 0) : 10;
                const maxAllowed = Math.min(10, availStock);
                if (item) {
                    if (availStock <= 0) {
                        if (window.showToast) window.showToast('This item is out of stock.', 'error');
                        return;
                    }
                    if (item.quantity >= maxAllowed) {
                        if (window.showToast) window.showToast(item.quantity >= availStock ? `Only ${availStock} left in stock!` : 'Maximum quantity reached', 'error');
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

            // 4. Wishlist Button (handled exclusively by navbar.js global delegation)
            if (e.target.closest('.wishlist-btn')) {
                return;
            }

            // Prevent click events within card action controls from triggering card navigation
            if (e.target.closest('.card-actions') || e.target.closest('.quantity-stepper') || e.target.closest('.btn-notify-card')) {
                return;
            }

            // 5. Compare Checkbox
            const compareCb = e.target.closest('.compare-checkbox');
            if (compareCb) {
                handleCompareChange(productId, compareCb.checked, compareCb);
                return;
            }

            // 6. Direct navigation to product details on touch/click
            const targetUrl = typeof window.adjustUrl === 'function' 
                ? window.adjustUrl(`product-details.html?id=${productId}`)
                : `product-details.html?id=${productId}`;
            window.location.href = targetUrl;
        });

    }

    function handleCompareChange(productId, checked, cb) {
        if (checked) {
            if (compareList.length >= 4) {
                if (cb) cb.checked = false;
                if (window.showToast) {
                    window.showToast('You can compare a maximum of 4 products.', 'error');
                } else {
                    alert('You can compare a maximum of 4 products.');
                }
                return;
            }
            if (!compareList.includes(productId)) {
                compareList.push(productId);
            }
        } else {
            compareList = compareList.filter(id => id !== productId);
        }
        setCompareList(compareList);
        updateCompareBar();
    }

    function updateCompareBar() {
        let compareBar = document.getElementById('compare-bar');
        if (compareBar) compareBar.remove();
        return;
    }



    function preFilterAndPopulate() {
        parseURLParams();
        populateFilters();
        
        // Reset check states in UI first to prevent visual carryover
        document.querySelectorAll('.category-filter, .subcategory-filter, .brand-filter, .availability-filter').forEach(cb => cb.checked = false);
        const rEl = document.querySelector(`input[name="rating"][value="0"]`);
        if (rEl) rEl.checked = true;
        if (minPriceInput) minPriceInput.value = '';
        if (maxPriceInput) maxPriceInput.value = '';
        
        // Sync checkboxes and inputs with activeFilters state
        activeFilters.categories.forEach(c => {
            const cb = document.querySelector(`.category-filter[value="${c}"]`);
            if (cb) {
                cb.checked = true;
                const wrapper = document.getElementById(`sub-wrapper-${c.replace(/\s+/g, '')}`);
                if (wrapper) wrapper.style.display = 'block';
            }
        });
        activeFilters.subcategories.forEach(s => {
            const cb = document.querySelector(`.subcategory-filter[value="${s}"]`);
            if (cb) cb.checked = true;
        });
        if (activeFilters.rating > 0) {
            const rb = document.querySelector(`input[name="rating"][value="${activeFilters.rating}"]`);
            if (rb) rb.checked = true;
        }
        if (activeFilters.minPrice > 0 && minPriceInput) minPriceInput.value = activeFilters.minPrice;
        if (activeFilters.maxPrice < Infinity && maxPriceInput) maxPriceInput.value = activeFilters.maxPrice;
        activeFilters.availability.forEach(a => {
            const cb = document.querySelector(`.availability-filter[value="${a}"]`);
            if (cb) cb.checked = true;
        });
        
        applyFilters(false);
        updateCompareBar();
    }

    function populateFilters() {
        if (categoryFilterContainer && window.SriMartData.categories) {
            categoryFilterContainer.innerHTML = '';
            
            const isCategoryPage = isCategoryListing();
            const originalCategory = new URLSearchParams(window.location.search).get('category');
            
            let categoriesToRender = window.SriMartData.categories;
            if (isCategoryPage && originalCategory) {
                categoriesToRender = categoriesToRender.filter(c => c.name.toLowerCase() === originalCategory.toLowerCase());
            }

            categoriesToRender.forEach(cat => {
                const isCatChecked = activeFilters.categories.includes(cat.name) || isCategoryPage;
                
                let subHtml = '';
                if (cat.subcategories && cat.subcategories.length > 0) {
                    if (isCategoryPage) {
                        // On category.html, render subcategories directly as a flat list
                        subHtml = cat.subcategories.map(sub => `
                            <label class="checkbox-label" style="font-size: 0.85rem; margin-bottom: 8px;">
                                <input type="checkbox" class="subcategory-filter" value="${sub}" data-parent="${cat.name}" ${activeFilters.subcategories.includes(sub) ? 'checked' : ''}> ${sub}
                            </label>
                        `).join('');
                    } else {
                        subHtml = `
                        <div class="subcategory-filters-wrapper" style="padding-left: 20px; margin-top: 5px; display: ${isCatChecked ? 'block' : 'none'};" id="sub-wrapper-${cat.name.replace(/\s+/g, '')}">
                            ${cat.subcategories.map(sub => `
                                <label class="checkbox-label" style="font-size: 0.85rem; margin-bottom: 4px;">
                                    <input type="checkbox" class="subcategory-filter" value="${sub}" data-parent="${cat.name}" ${activeFilters.subcategories.includes(sub) ? 'checked' : ''}> ${sub}
                                </label>
                            `).join('')}
                        </div>
                        `;
                    }
                }

                if (isCategoryPage) {
                    const subLabel = document.createElement('div');
                    subLabel.innerHTML = subHtml;
                    categoryFilterContainer.appendChild(subLabel);
                } else {
                    const catLabel = document.createElement('div');
                    catLabel.style.marginBottom = '10px';
                    catLabel.innerHTML = `
                        <label class="checkbox-label" style="font-weight: 500;">
                            <input type="checkbox" class="category-filter" value="${cat.name}" ${isCatChecked ? 'checked' : ''}> ${cat.name}
                        </label>
                        ${subHtml}
                    `;
                    categoryFilterContainer.appendChild(catLabel);
                    
                    // Toggle subcategories wrapper on category check
                    const catCheckbox = catLabel.querySelector('.category-filter');
                    catCheckbox.addEventListener('change', (e) => {
                        const wrapper = document.getElementById(`sub-wrapper-${cat.name.replace(/\s+/g, '')}`);
                        if (wrapper) {
                            wrapper.style.display = e.target.checked ? 'block' : 'none';
                            // Uncheck subcategories if parent unchecked
                            if (!e.target.checked) {
                                wrapper.querySelectorAll('.subcategory-filter').forEach(subCb => subCb.checked = false);
                            }
                        }
                    });
                }
            });
        }
    }

    function populateBrands(baseProducts) {
        const brands = [...new Set(baseProducts.map(p => p.brand))].sort();
        
        if (brandFilterContainer) {
            brandFilterContainer.innerHTML = brands.map(brand => `
                <label class="checkbox-label">
                    <input type="checkbox" class="brand-filter" value="${brand}" ${activeFilters.brands.includes(brand) ? 'checked' : ''}> ${brand}
                </label>
            `).join('');
            
            document.querySelectorAll('.brand-filter').forEach(input => {
                input.addEventListener('change', () => applyFilters(true));
            });
        }
    }

    // Subscribe to cart and wishlist updates to re-render in lockstep without scroll jumps
    const handleCartChange = (cart) => {
        if (typeof window.updateProductCardsCartState === 'function') {
            window.updateProductCardsCartState(cart);
        } else {
            safeRenderProducts();
        }
    };

    const handleWishlistChange = (wishlist) => {
        if (typeof window.updateProductCardsWishlistState === 'function') {
            window.updateProductCardsWishlistState(wishlist);
        } else {
            safeRenderProducts();
        }
    };

    const safeRenderProducts = () => {
        if (typeof window !== 'undefined' && typeof window.preserveScroll === 'function') {
            window.preserveScroll(() => renderProducts(currentProducts));
        } else {
            renderProducts(currentProducts);
        }
    };
    subscribe('cart', handleCartChange);
    subscribe('wishlist', handleWishlistChange);
    subscribe('currency', safeRenderProducts);

    setupEventListeners();
    preFilterAndPopulate();

    // Register filters and routing sync listeners
    window.addEventListener('popstate', preFilterAndPopulate);
    window.addEventListener('filterStateChanged', preFilterAndPopulate);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProductsPage);
} else {
    initProductsPage();
}
