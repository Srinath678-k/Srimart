





function initProductsPage() {
    if (!window.SriMartData) return;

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
    
    let currentProducts = window.SriMartData.products.filter(p => p.launchStatus !== 'upcoming');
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
        const filtersWithoutBrand = { ...activeFilters, brands: [] };
        const baseProducts = window.SriMartData.products.filter(p => p.launchStatus !== 'upcoming' && matchesFilters(p, filtersWithoutBrand));
        
        populateBrands(baseProducts);
        
        activeFilters.brands = Array.from(document.querySelectorAll('.brand-filter:checked')).map(cb => cb.value);
        let finalFiltered = baseProducts;
        if (activeFilters.brands.length > 0) {
            finalFiltered = finalFiltered.filter(p => activeFilters.brands.includes(p.brand));
        }

        // On category page, make sure we show at least 3 suitable products of the category
        if (isCategoryPage && originalCategory && finalFiltered.length < 3) {
            const otherProducts = window.SriMartData.products.filter(p => 
                p.category.toLowerCase() === originalCategory.toLowerCase() && 
                !finalFiltered.some(fp => fp.id === p.id)
            );
            const needed = 3 - finalFiltered.length;
            finalFiltered = finalFiltered.concat(otherProducts.slice(0, needed));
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
            chipsHtml += `<button class="clear-all-filters" onclick="clearAllFilters()" style="background:none; border:none; color:var(--primary-color); font-weight:600; cursor:pointer; font-size:0.9rem;">Clear All</button>`;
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
                            relatedLinksHtml += `<a href="products.html?category=${encodeURIComponent(currentCatName)}&subcategory=${encodeURIComponent(sub)}" class="category-chip">${sub}</a>`;
                        }
                    });
                }
            } else {
                window.SriMartData.categories.forEach(cat => {
                    relatedLinksHtml += `<a href="products.html?category=${encodeURIComponent(cat.name)}" class="category-chip">${cat.name}</a>`;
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
                <div class="skeleton-card" style="background:var(--bg-card); border-radius:12px; padding:15px; border:1px solid var(--border-color); height:400px; display:flex; flex-direction:column; gap:15px;">
                    <div style="background:var(--bg-hover); height:180px; border-radius:8px; animation:pulse 1.5s infinite ease-in-out;"></div>
                    <div style="background:var(--bg-hover); height:20px; width:70%; border-radius:4px; animation:pulse 1.5s infinite ease-in-out;"></div>
                    <div style="background:var(--bg-hover); height:15px; width:40%; border-radius:4px; animation:pulse 1.5s infinite ease-in-out;"></div>
                    <div style="background:var(--bg-hover); height:30px; border-radius:6px; animation:pulse 1.5s infinite ease-in-out; margin-top:auto;"></div>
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
            if (noProductsState) noProductsState.classList.remove('hidden');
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
        switch (criteria) {
            case 'price-low':
                sorted.sort((a, b) => a.discountPrice - b.discountPrice);
                break;
            case 'price-high':
                sorted.sort((a, b) => b.discountPrice - a.discountPrice);
                break;
            case 'rating':
                sorted.sort((a, b) => b.rating - a.rating);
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

            mobileFilterBtn.addEventListener('touchstart', (e) => {
                if (window.innerWidth <= 992) {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleFiltersFromMobileButton(e);
                    mobileFilterBtn.dataset.ignoreFilterClick = 'true';
                    window.setTimeout(() => {
                        delete mobileFilterBtn.dataset.ignoreFilterClick;
                    }, 80);
                }
            }, { passive: false });

            mobileFilterBtn.addEventListener('click', (e) => {
                if (mobileFilterBtn.dataset.ignoreFilterClick === 'true') {
                    delete mobileFilterBtn.dataset.ignoreFilterClick;
                    return;
                }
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

            // 4. Quick View Button
            const qvBtn = e.target.closest('.quick-view-btn');
            if (qvBtn) {
                e.preventDefault();
                if (typeof window.openQuickView === 'function') window.openQuickView(productId);
                return;
            }
            
            // 5. Wishlist Button
            const wishlistBtn = e.target.closest('.wishlist-btn');
            if (wishlistBtn) {
                e.preventDefault();
                window.toggleWishlist(productId, wishlistBtn);
                return;
            }

            // 6. Compare Checkbox
            const compareCb = e.target.closest('.compare-checkbox');
            if (compareCb) {
                handleCompareChange(productId, compareCb.checked, compareCb);
                return;
            }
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

    // Subscribe to cart and wishlist updates to re-render in lockstep
    subscribe('cart', () => renderProducts(currentProducts));
    subscribe('wishlist', () => renderProducts(currentProducts));
    subscribe('currency', () => renderProducts(currentProducts));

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
