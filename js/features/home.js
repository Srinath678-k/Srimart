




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

        // 4. Deals of the Day (Admin deal-flagged products first, then highest discounts)
        const dealsGrid = document.getElementById('deals-grid');
        if (dealsGrid) {
            const adminDeals = products.filter(p => p.deal === true);
            const sortedDiscounts = [...products].sort((a, b) => (b.price - b.discountPrice) - (a.price - a.discountPrice));
            const deals = [...adminDeals];
            sortedDiscounts.forEach(p => {
                if (deals.length < 8 && !deals.some(d => d.id === p.id)) {
                    deals.push(p);
                }
            });
            dealsGrid.innerHTML = deals.slice(0, 8).map(p => renderProductCard(p, { showUrgency: true })).join('');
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

        // 10. Featured Products (Admin featured-flagged products first, then fallback slice)
        const featuredGrid = document.getElementById('featured-grid');
        if (featuredGrid) {
            const adminFeatured = products.filter(p => p.featured === true);
            const featured = [...adminFeatured];
            products.slice(10, 18).forEach(p => {
                if (featured.length < 8 && !featured.some(f => f.id === p.id)) {
                    featured.push(p);
                }
            });
            featuredGrid.innerHTML = featured.slice(0, 8).map(p => renderProductCard(p, { showUrgency: true })).join('');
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

    // Subscribe to state updates for automatic lockstep rendering without scroll jumps
    if (typeof subscribe === 'function') {
        const handleCartChange = (cart) => {
            if (typeof window.updateProductCardsCartState === 'function') {
                window.updateProductCardsCartState(cart);
            }
            // Update recommendations if active
            const recSection = document.getElementById('recommendations-section');
            const recGrid = document.getElementById('recommendations-grid');
            if (recSection && recGrid && typeof getRecommendations === 'function') {
                const cartItems = typeof getCart === 'function' ? getCart() : [];
                const recentSearches = typeof getRecentSearches === 'function' ? getRecentSearches() : [];
                const recs = getRecommendations(null, { cart: cartItems, history: recentSearches }, 8);
                if (recs && recs.length > 0) {
                    if (typeof window.preserveScroll === 'function') {
                        window.preserveScroll(() => {
                            recGrid.innerHTML = recs.map(p => renderProductCard(p, { showUrgency: true })).join('');
                            recSection.style.display = 'block';
                        });
                    } else {
                        recGrid.innerHTML = recs.map(p => renderProductCard(p, { showUrgency: true })).join('');
                        recSection.style.display = 'block';
                    }
                }
            }
        };

        const handleWishlistChange = (wishlist) => {
            if (typeof window.updateProductCardsWishlistState === 'function') {
                window.updateProductCardsWishlistState(wishlist);
            }
        };

        subscribe('cart', handleCartChange);
        subscribe('wishlist', handleWishlistChange);
        subscribe('currency', () => {
            if (typeof window !== 'undefined' && typeof window.preserveScroll === 'function') {
                window.preserveScroll(renderHomeProducts);
            } else {
                renderHomeProducts();
            }
        });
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

        // 4. Wishlist Toggle Button (handled exclusively by navbar.js global delegation)
        if (e.target.closest('.wishlist-btn')) {
            return;
        }

        // Prevent click events within card action controls from triggering card navigation
        if (e.target.closest('.card-actions') || e.target.closest('.quantity-stepper') || e.target.closest('.btn-notify-card')) {
            return;
        }

        // 5. Direct navigation to product details on touch/click
        const targetUrl = typeof window.adjustUrl === 'function' 
            ? window.adjustUrl(`product-details.html?id=${productId}`)
            : `product-details.html?id=${productId}`;
        window.location.href = targetUrl;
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
        const dealsUrl = window.adjustUrl ? window.adjustUrl('deals.html') : 'html/deals.html';
        let catHtml = `
            <a class="category-item category-item-deals" href="${dealsUrl}" aria-label="Today's Deals">
                <div class="category-icon deals-icon" style="background: linear-gradient(135deg, #ef4444 0%, #f97316 100%); color: #fff;">
                    <i class="fas fa-fire" style="font-size: 1.4rem;"></i>
                </div>
                <div class="category-name" style="font-weight: 700; color: #ef4444;">Deals</div>
                <div class="category-count">Hot Offers</div>
            </a>
        `;
        const displayCats = window.SriMartData.categories.slice(0, 10);
        displayCats.forEach(cat => {
            const stats = typeof window.getCategoryStats === 'function' ? window.getCategoryStats(cat.name) : null;
            const productCount = stats ? stats.productCount : window.SriMartData.products.filter(p => p.category === cat.name).length;
            const catUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}`) : `html/category.html?category=${encodeURIComponent(cat.name)}`;
            const catImg = (typeof window.getCategoryImage === 'function' ? window.getCategoryImage(cat.name) : '') || cat.image;
            const catIcon = (typeof window.getCategoryIcon === 'function' ? window.getCategoryIcon(cat.name) : '') || cat.icon || 'fas fa-tag';
            
            catHtml += `
                <a class="category-item" href="${catUrl}" aria-label="Open ${cat.name} category">
                    <div class="category-icon">
                        <img src="${catImg}" alt="${cat.name}" width="48" height="48" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${catIcon}') : (this.style.display='none')">
                    </div>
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
            if (Number.isFinite(savedScroll) && savedScroll > 0) catGrid.scrollLeft = savedScroll;
        };
        catGrid.addEventListener('scroll', () => {
            sessionStorage.setItem(categoryScrollKey, String(catGrid.scrollLeft));
        }, { passive: true });
        window.addEventListener('pageshow', (event) => {
            const navEntries = (typeof performance !== 'undefined' && performance.getEntriesByType) ? performance.getEntriesByType('navigation') : [];
            const isBackForward = event.persisted || (navEntries[0] && navEntries[0].type === 'back_forward');
            if (isBackForward) {
                restoreCategoryScroll();
            }
        });
    }

    // --- Phones Promo Carousel Controller ---
    function renderPromoCarousel() {
        const section = document.getElementById('promo-slider-section');
        const track = document.getElementById('promo-slider-track');
        const dotsContainer = document.getElementById('promo-slider-dots');
        const prevBtn = document.getElementById('promo-prev-btn');
        const nextBtn = document.getElementById('promo-next-btn');
        if (!track || !section) return;

        const allProducts = window.SriMartData ? (window.SriMartData.products || []) : [];
        const promoSlides = window.SriMartData ? (window.SriMartData.promoSlides || []) : [];
        if (promoSlides.length === 0 || allProducts.length === 0) return;

        function adjust(url) {
            if (typeof window.adjustUrl === 'function') {
                return window.adjustUrl(url);
            }
            return url;
        }

        function formatP(val) {
            if (typeof window.formatPrice === 'function') return window.formatPrice(val);
            if (typeof window.formatCurrency === 'function') return window.formatCurrency(val);
            return '₹' + Number(val).toLocaleString('en-IN');
        }

        const MIN_PRICE_DROP_PHONE_PRICE = 10000;
        const phoneSubcategories = new Set([
            'Smartphones',
            'iPhones',
            'Samsung Galaxy',
            'Nothing Phones',
            'Flagship Phones'
        ]);
        const isAvailablePhone = product => product.category === 'Mobiles'
            && phoneSubcategories.has(product.subcategory)
            && product.launchStatus !== 'upcoming'
            && Number.isFinite(product.price)
            && Number.isFinite(product.discountPrice)
            && product.price >= MIN_PRICE_DROP_PHONE_PRICE
            && product.discountPrice > 0
            && product.price > product.discountPrice;

        // Build Slides HTML
        let slidesHtml = '';
        let dotsHtml = '';
        let renderedSlideCount = 0;

        promoSlides.forEach(slide => {
            let targetProducts = [];

            if (slide.id === 'promo_price_drops') {
                targetProducts = allProducts.filter(p => isAvailablePhone(p)
                    && p.price >= MIN_PRICE_DROP_PHONE_PRICE);
                targetProducts.sort((a, b) => {
                    const discountPctA = (a.price - a.discountPrice) / a.price;
                    const discountPctB = (b.price - b.discountPrice) / b.price;
                    return discountPctB - discountPctA;
                });
                targetProducts = targetProducts.slice(0, 4);

                // Keep configured fallbacks under the same phone, price and availability rules.
                if (targetProducts.length < 4) {
                    const fallbackIds = slide.productIds || [];
                    fallbackIds.forEach(id => {
                        if (targetProducts.length < 4 && !targetProducts.some(p => p.id === id)) {
                            const p = allProducts.find(item => item.id === id);
                            if (p && isAvailablePhone(p)) targetProducts.push(p);
                        }
                    });
                }
                if (targetProducts.length < 4) {
                    const topUp = allProducts
                        .filter(p => isAvailablePhone(p) && !targetProducts.some(item => item.id === p.id))
                        .sort((a, b) => ((b.price - b.discountPrice) / b.price) - ((a.price - a.discountPrice) / a.price));
                    targetProducts.push(...topUp.slice(0, 4 - targetProducts.length));
                }
                targetProducts.sort((a, b) => ((b.price - b.discountPrice) / b.price) - ((a.price - a.discountPrice) / a.price));
            } else {
                const isProductForSlide = product => {
                    if (product.launchStatus === 'upcoming'
                        || !Number.isFinite(product.price) || product.price <= 0
                        || !Number.isFinite(product.discountPrice) || product.discountPrice <= 0) return false;
                    if (slide.id === 'promo_iphone_store') return product.category === 'Mobiles' && product.subcategory === 'iPhones';
                    if (slide.id === 'promo_android_flagships') {
                        return isAvailablePhone(product) && product.subcategory !== 'iPhones' && product.brand !== 'Pear';
                    }
                    if (slide.id === 'promo_midrange_5g') return product.category === 'Mobiles' && product.subcategory === 'Smartphones';
                    return true;
                };
                const ids = slide.productIds || [];
                ids.forEach(id => {
                    const p = allProducts.find(item => item.id === id);
                    if (p && isProductForSlide(p) && !targetProducts.some(item => item.id === p.id)) {
                        targetProducts.push(p);
                    }
                });
                if (targetProducts.length < 4) {
                    const topUp = allProducts
                        .filter(p => isProductForSlide(p) && !targetProducts.some(item => item.id === p.id))
                        .sort((a, b) => ((b.price - b.discountPrice) / b.price) - ((a.price - a.discountPrice) / a.price));
                    targetProducts.push(...topUp.slice(0, 4 - targetProducts.length));
                }
            }

            if (slide.id === 'promo_price_drops' && targetProducts.length < 2) return;
            if (targetProducts.length === 0) return;
            const slideIndex = renderedSlideCount++;

            // Build Product Cards HTML (4 cards max)
            let cardsHtml = '';
            targetProducts.slice(0, 4).forEach(p => {
                const discountPct = Math.round(((p.price - p.discountPrice) / p.price) * 100);
                const pImg = (p.images && p.images.length > 0) ? p.images[0] : '';
                const pUrl = adjust(`product-details.html?id=${p.id}`);

                cardsHtml += `
                    <a class="promo-phone-card" href="${pUrl}" aria-label="${p.name} for ${formatP(p.discountPrice)}">
                        ${discountPct > 0 ? `<span class="promo-phone-badge">${discountPct}% OFF</span>` : ''}
                        <div class="promo-phone-img-wrap">
                            <img src="${pImg}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('SriMart');">
                        </div>
                        <div class="promo-phone-name">${p.name}</div>
                        <div class="promo-phone-pricing">
                            <span class="promo-price-discount">${formatP(p.discountPrice)}</span>
                            ${p.price > p.discountPrice ? `<span class="promo-price-original">${formatP(p.price)}</span>` : ''}
                        </div>
                    </a>
                `;
            });

            slidesHtml += `
                <div class="promo-slide ${slide.theme || ''} ${slideIndex === 0 ? 'active' : ''}" data-slide="${slideIndex}">
                    <div class="promo-slide-info">
                        <span class="promo-kicker"><i class="fas fa-bolt"></i> ${slide.kicker}</span>
                        <h2 class="promo-title">${slide.title}</h2>
                        <p class="promo-text">${slide.text}</p>
                        <div class="promo-actions">
                            <a class="btn-primary" href="${adjust(slide.buttonHref)}">${slide.buttonLabel} <i class="fas fa-arrow-right"></i></a>
                            <a class="promo-shop-all" href="${adjust(slide.shopAllHref)}">Shop all phones <i class="fas fa-chevron-right"></i></a>
                        </div>
                    </div>
                    <div class="promo-cards-grid" style="--promo-count: ${Math.min(4, targetProducts.length)};">
                        ${cardsHtml}
                    </div>
                </div>
            `;

            dotsHtml += `
                <button type="button" class="dot ${slideIndex === 0 ? 'active' : ''}" data-index="${slideIndex}" role="tab" aria-selected="${slideIndex === 0 ? 'true' : 'false'}" aria-label="Go to slide ${slideIndex + 1}"></button>
            `;
        });

        track.innerHTML = slidesHtml;
        if (dotsContainer) dotsContainer.innerHTML = dotsHtml;

        // Controller logic for sliding & accessibility
        const slides = track.querySelectorAll('.promo-slide');
        const dots = dotsContainer ? dotsContainer.querySelectorAll('.dot') : [];
        const totalSlides = slides.length;
        if (totalSlides === 0) return;

        let currentIndex = 0;
        let autoplayTimer = null;
        const AUTOPLAY_DURATION = 5000; // 5 seconds

        function goToSlide(index) {
            currentIndex = (index + totalSlides) % totalSlides;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;

            slides.forEach((slide, i) => {
                slide.classList.toggle('active', i === currentIndex);
            });

            dots.forEach((dot, i) => {
                const isActive = i === currentIndex;
                dot.classList.toggle('active', isActive);
                dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });
        }

        function startAutoplay() {
            const prefersReducedMotion = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
            if (prefersReducedMotion) return;

            stopAutoplay();
            autoplayTimer = setInterval(() => {
                goToSlide(currentIndex + 1);
            }, AUTOPLAY_DURATION);
        }

        function stopAutoplay() {
            if (autoplayTimer) clearInterval(autoplayTimer);
        }

        // Attach event listeners
        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const idx = parseInt(dot.dataset.index, 10);
                if (!isNaN(idx)) {
                    goToSlide(idx);
                    startAutoplay();
                }
            });
        });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                goToSlide(currentIndex - 1);
                startAutoplay();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                goToSlide(currentIndex + 1);
                startAutoplay();
            });
        }

        // Pause on Hover & Touch
        section.addEventListener('mouseenter', stopAutoplay);
        section.addEventListener('mouseleave', startAutoplay);

        // Touch Swipe
        let startX = 0;
        track.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            stopAutoplay();
        }, { passive: true });

        track.addEventListener('touchend', (e) => {
            let endX = e.changedTouches[0].clientX;
            let dist = endX - startX;
            if (Math.abs(dist) > 50) {
                if (dist > 0) {
                    goToSlide(currentIndex - 1);
                } else {
                    goToSlide(currentIndex + 1);
                }
            }
            startAutoplay();
        }, { passive: true });

        // Init
        goToSlide(0);
        startAutoplay();
    }

    renderPromoCarousel();

    // --- Trending Spotlight 3-Product Banner Controller ---
    function renderSpotlightCarousel() {
        const section = document.getElementById('spotlight-slider-section');
        const track = document.getElementById('spotlight-slider-track');
        const dotsContainer = document.getElementById('spotlight-slider-dots');
        const prevBtn = document.getElementById('spotlight-prev-btn');
        const nextBtn = document.getElementById('spotlight-next-btn');
        if (!track || !section) return;

        const allProducts = window.SriMartData ? (window.SriMartData.products || []) : [];
        const spotlightSlides = window.SriMartData ? (window.SriMartData.spotlightSlides || []) : [];
        if (spotlightSlides.length === 0 || allProducts.length === 0) return;

        function adjust(url) {
            if (typeof window.adjustUrl === 'function') return window.adjustUrl(url);
            return url;
        }

        function formatP(val) {
            if (typeof window.formatPrice === 'function') return window.formatPrice(val);
            if (typeof window.formatCurrency === 'function') return window.formatCurrency(val);
            return '₹' + Number(val).toLocaleString('en-IN');
        }

        let slidesHtml = '';
        let dotsHtml = '';

        spotlightSlides.forEach((slide, index) => {
            const ids = slide.productIds || [];
            const isProductForSlide = product => {
                if (product.launchStatus === 'upcoming' || !Number.isFinite(product.price) || product.price <= 0) return false;
                if (slide.id === 'spotlight_fashion') return product.category === 'Fashion';
                if (slide.id === 'spotlight_audio') return product.category === 'Electronics' && product.subcategory === 'Audio';
                if (slide.id === 'spotlight_sports') {
                    return product.category === 'Footwear'
                        && ['Cricket Shoes', 'Football Shoes', 'Sports Shoes'].includes(product.subcategory);
                }
                return true;
            };
            const targetProducts = [];
            ids.forEach(id => {
                const p = allProducts.find(item => item.id === id);
                if (p && isProductForSlide(p)) {
                    targetProducts.push(p);
                }
            });

            // Fill from the same category only; never mix unrelated spotlight products.
            if (targetProducts.length < 3) {
                const fillProducts = allProducts.filter(p => isProductForSlide(p) && !targetProducts.some(t => t.id === p.id));
                targetProducts.push(...fillProducts.slice(0, 3 - targetProducts.length));
            }

            let cardsHtml = '';
            targetProducts.slice(0, 3).forEach(p => {
                const isUp = typeof isProductUpcoming === 'function' ? isProductUpcoming(p) : (p.launchStatus === 'upcoming' || !p.price || p.price <= 0);
                const discountPrice = p.discountPrice || p.price;
                const discountPct = p.price > discountPrice ? Math.round(((p.price - discountPrice) / p.price) * 100) : 0;
                const pImg = (p.images && p.images.length > 0) ? p.images[0] : '';
                const pUrl = adjust(`product-details.html?id=${p.id}`);
                const badgeMarkup = isUp ? `<span class="spotlight-card-badge" style="background:#17a2b8;">Coming Soon</span>` : (discountPct > 0 ? `<span class="spotlight-card-badge">${discountPct}% OFF</span>` : '');
                const pricingMarkup = isUp
                    ? `<span class="spotlight-price-discount" style="color:var(--primary-color); font-weight:700;"><i class="fas fa-clock"></i> Coming Soon</span>`
                    : `<span class="spotlight-price-discount">${formatP(discountPrice)}</span>${p.price > discountPrice ? `<span class="spotlight-price-original">${formatP(p.price)}</span>` : ''}`;

                cardsHtml += `
                    <a class="spotlight-card" href="${pUrl}" aria-label="${p.name} ${isUp ? 'Coming Soon' : 'for ' + formatP(discountPrice)}">
                        ${badgeMarkup}
                        <div class="spotlight-card-img-wrap">
                            <img src="${pImg}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('SriMart');">
                        </div>
                        <div class="spotlight-card-name">${p.name}</div>
                        <div class="spotlight-card-pricing">
                            ${pricingMarkup}
                        </div>
                    </a>
                `;
            });

            slidesHtml += `
                <div class="spotlight-slide ${slide.theme || ''} ${index === 0 ? 'active' : ''}" data-slide="${index}">
                    <div class="spotlight-slide-info">
                        <span class="spotlight-kicker"><i class="fas fa-star"></i> ${slide.kicker}</span>
                        <h2 class="spotlight-title">${slide.title}</h2>
                        <p class="spotlight-text">${slide.text}</p>
                        <div class="spotlight-actions">
                            <a class="btn-primary" href="${adjust(slide.buttonHref)}">${slide.buttonLabel} <i class="fas fa-arrow-right"></i></a>
                            <a class="spotlight-shop-all" href="${adjust(slide.shopAllHref)}">Shop all <i class="fas fa-chevron-right"></i></a>
                        </div>
                    </div>
                    <div class="spotlight-cards-grid">
                        ${cardsHtml}
                    </div>
                </div>
            `;

            dotsHtml += `
                <button type="button" class="dot ${index === 0 ? 'active' : ''}" data-index="${index}" role="tab" aria-selected="${index === 0 ? 'true' : 'false'}" aria-label="Go to slide ${index + 1}"></button>
            `;
        });

        track.innerHTML = slidesHtml;
        if (dotsContainer) dotsContainer.innerHTML = dotsHtml;

        const headerTabs = document.getElementById('spotlight-header-tabs');
        const tabBtns = headerTabs ? headerTabs.querySelectorAll('.spotlight-tab-btn') : [];
        const progressBar = document.getElementById('spotlight-progress-bar');
        const slides = track.querySelectorAll('.spotlight-slide');
        const dots = dotsContainer ? dotsContainer.querySelectorAll('.dot') : [];
        const totalSlides = slides.length;
        if (totalSlides === 0) return;

        let currentIndex = 0;
        let autoplayTimer = null;
        let progressAnimFrame = null;
        let startTime = null;
        const AUTOPLAY_DURATION = 5000;

        function animateProgressBar() {
            if (!progressBar) return;
            progressBar.style.width = '0%';
            startTime = (typeof performance !== 'undefined' && typeof performance.now === 'function') ? performance.now() : Date.now();

            function updateProgress(now) {
                const elapsed = now - startTime;
                const progressPct = Math.min(100, (elapsed / AUTOPLAY_DURATION) * 100);
                progressBar.style.width = progressPct + '%';
                if (elapsed < AUTOPLAY_DURATION) {
                    progressAnimFrame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(updateProgress) : setTimeout(updateProgress, 16);
                }
            }
            if (progressAnimFrame) {
                if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(progressAnimFrame);
                else clearTimeout(progressAnimFrame);
            }
            progressAnimFrame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(updateProgress) : setTimeout(updateProgress, 16);
        }

        function goToSlide(index) {
            currentIndex = (index + totalSlides) % totalSlides;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;

            slides.forEach((slide, i) => {
                slide.classList.toggle('active', i === currentIndex);
            });

            dots.forEach((dot, i) => {
                const isActive = i === currentIndex;
                dot.classList.toggle('active', isActive);
                dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            tabBtns.forEach((tab, i) => {
                const isActive = i === currentIndex;
                tab.classList.toggle('active', isActive);
                tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
                if (isActive && headerTabs) {
                    const tabLeft = tab.offsetLeft;
                    const tabRight = tabLeft + tab.offsetWidth;
                    const scrollLeft = headerTabs.scrollLeft;
                    const containerWidth = headerTabs.clientWidth;
                    if (tabLeft < scrollLeft) {
                        headerTabs.scrollTo({ left: tabLeft, behavior: 'smooth' });
                    } else if (tabRight > scrollLeft + containerWidth) {
                        headerTabs.scrollTo({ left: tabRight - containerWidth, behavior: 'smooth' });
                    }
                }
            });
        }

        function startAutoplay() {
            const prefersReducedMotion = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
            if (prefersReducedMotion) return;

            stopAutoplay();
            animateProgressBar();
            autoplayTimer = setInterval(() => {
                goToSlide(currentIndex + 1);
                animateProgressBar();
            }, AUTOPLAY_DURATION);
        }

        function stopAutoplay() {
            if (autoplayTimer) clearInterval(autoplayTimer);
            if (progressAnimFrame) cancelAnimationFrame(progressAnimFrame);
            if (progressBar) progressBar.style.width = '0%';
        }

        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const idx = parseInt(dot.dataset.index, 10);
                if (!isNaN(idx)) {
                    goToSlide(idx);
                    startAutoplay();
                }
            });
        });

        tabBtns.forEach(tab => {
            tab.addEventListener('click', () => {
                const idx = parseInt(tab.dataset.index, 10);
                if (!isNaN(idx)) {
                    goToSlide(idx);
                    startAutoplay();
                }
            });
        });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                goToSlide(currentIndex - 1);
                startAutoplay();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                goToSlide(currentIndex + 1);
                startAutoplay();
            });
        }

        section.addEventListener('mouseenter', stopAutoplay);
        section.addEventListener('mouseleave', startAutoplay);

        let startX = 0;
        track.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            stopAutoplay();
        }, { passive: true });

        track.addEventListener('touchend', (e) => {
            let endX = e.changedTouches[0].clientX;
            let dist = endX - startX;
            if (Math.abs(dist) > 50) {
                if (dist > 0) {
                    goToSlide(currentIndex - 1);
                } else {
                    goToSlide(currentIndex + 1);
                }
            }
            startAutoplay();
        }, { passive: true });

        goToSlide(0);
        startAutoplay();
    }

    renderSpotlightCarousel();

    // Keep every home product row consistent with Flash Sale: swipe or use View All.
    const sectionLinks = {
        'flash-sale-grid': 'products.html',
        'mobiles-grid': 'category.html?category=Mobiles',
        'footwear-grid': 'category.html?category=Footwear',
        'deals-grid': 'products.html',
        'fashion-grid': 'category.html?category=Fashion',
        'electronics-grid': 'category.html?category=Electronics',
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

