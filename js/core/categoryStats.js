// SriMart - Centralized Category Data, Stats & Imagery Engine
// Single source of truth for category statistics, imagery, and icon fallbacks.

(function() {
    'use strict';

    // In-memory cache for per-page-load category statistics
    const statsCache = new Map();

    // Comprehensive mapping of all 59+ catalog subcategories
    const SUBCATEGORY_IMAGES = {
        // Electronics
        "Laptops": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=150&h=150&fit=crop",
        "Audio": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=150&h=150&fit=crop",
        "Wearables": "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=150&h=150&fit=crop",
        "Accessories": "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=150&h=150&fit=crop",
        "Cameras": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=150&h=150&fit=crop",
        "Gaming": "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=150&h=150&fit=crop",

        // Mobiles
        "Smartphones": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=150&h=150&fit=crop",
        "iPhones": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=150&h=150&fit=crop",
        "Samsung Galaxy": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=150&h=150&fit=crop",
        "Nothing Phones": "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=150&h=150&fit=crop",
        "Flagship Phones": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=150&h=150&fit=crop",
        "Feature Phones": "https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=150&h=150&fit=crop",
        "Cases & Covers": "https://images.unsplash.com/photo-1605464315542-bda3e2f4e605?w=150&h=150&fit=crop",

        // Fashion
        "Men's Clothing": "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=150&h=150&fit=crop",
        "Women's Clothing": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=150&h=150&fit=crop",
        "Girls Dresses": "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=150&h=150&fit=crop",
        "Boys Dresses": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=150&h=150&fit=crop",
        "Shirts & Pants": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=150&h=150&fit=crop",
        "Kids Fashion": "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=150&h=150&fit=crop",
        "Bags & Wallets": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=150&h=150&fit=crop",
        "Watches": "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=150&h=150&fit=crop",

        // Footwear
        "Cricket Shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&h=150&fit=crop",
        "Football Shoes": "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=150&h=150&fit=crop",
        "Sports Shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&h=150&fit=crop",
        "Casual Shoes": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=150&h=150&fit=crop",
        "Formal Shoes": "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=150&h=150&fit=crop",

        // Home & Kitchen
        "Cookware": "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=150&h=150&fit=crop",
        "Furniture": "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=150&h=150&fit=crop",
        "Home Decor": "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=150&h=150&fit=crop",

        // Grocery
        "Fresh Produce": "https://images.unsplash.com/photo-1579613832125-5d34a13ffe2a?w=150&h=150&fit=crop",
        "Dairy & Bakery": "https://images.unsplash.com/photo-1598373182133-52452f7691ef?w=150&h=150&fit=crop",
        "Snacks & Dry Fruits": "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=150&h=150&fit=crop",

        // Toys
        "Action Figures": "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=150&h=150&fit=crop",
        "Building Sets": "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=150&h=150&fit=crop",
        "Dolls & Playsets": "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&h=150&fit=crop",
        "Blasters & Vehicles": "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=150&h=150&fit=crop",
        "Board Games": "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=150&h=150&fit=crop",
        "Educational": "https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=150&h=150&fit=crop",

        // Beauty
        "Skincare": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150&h=150&fit=crop",
        "Sunscreens": "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=150&h=150&fit=crop",
        "Moisturizers": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150&h=150&fit=crop",
        "Face Wash & Cleansers": "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=150&h=150&fit=crop",
        "Serums & Treatments": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150&h=150&fit=crop",
        "Makeup": "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=150&h=150&fit=crop",
        "Fragrance": "https://images.unsplash.com/photo-1541643600914-78b084683601?w=150&h=150&fit=crop",

        // Books
        "Self-Help & Productivity": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=150&h=150&fit=crop",
        "Finance & Investing": "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=150&h=150&fit=crop",
        "History & Science": "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=150&h=150&fit=crop",
        "Fiction": "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=150&h=150&fit=crop",
        "Non-Fiction": "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=150&h=150&fit=crop",
        "Academic": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=150&h=150&fit=crop",

        // Beverages
        "Tea & Coffee": "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=150&h=150&fit=crop",
        "Juices": "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=150&h=150&fit=crop",
        "Soft Drinks": "https://images.unsplash.com/photo-1556881286-fc6915169721?w=150&h=150&fit=crop",

        // Pet Care
        "Pet Food": "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=150&h=150&fit=crop",
        "Pet Toys": "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=150&h=150&fit=crop",
        "Grooming": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=150&h=150&fit=crop",

        // Automotive
        "Car Accessories": "https://images.unsplash.com/photo-1507136566006-cfc505b114fc?w=150&h=150&fit=crop",
        "Bike Accessories": "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=150&h=150&fit=crop",
        "Maintenance": "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=150&h=150&fit=crop"
    };

    // Category Font Awesome Icons mapping
    const CATEGORY_ICONS = {
        "Electronics": "fas fa-laptop",
        "Mobiles": "fas fa-mobile-alt",
        "Phones": "fas fa-mobile-alt",
        "Fashion": "fas fa-tshirt",
        "Footwear": "fas fa-shoe-prints",
        "Home & Kitchen": "fas fa-couch",
        "Grocery": "fas fa-shopping-basket",
        "Toys": "fas fa-gamepad",
        "Beauty": "fas fa-paint-brush",
        "Books": "fas fa-book",
        "Beverages": "fas fa-coffee",
        "Pet Care": "fas fa-paw",
        "Automotive": "fas fa-car"
    };

    // Subcategory Font Awesome Icons mapping
    const SUBCATEGORY_ICONS = {
        "Laptops": "fas fa-laptop",
        "Audio": "fas fa-headphones",
        "Wearables": "fas fa-clock",
        "Accessories": "fas fa-plug",
        "Cameras": "fas fa-camera",
        "Gaming": "fas fa-gamepad",
        "Smartphones": "fas fa-mobile-alt",
        "iPhones": "fab fa-apple",
        "Samsung Galaxy": "fas fa-mobile-alt",
        "Nothing Phones": "fas fa-mobile-alt",
        "Flagship Phones": "fas fa-star",
        "Feature Phones": "fas fa-phone",
        "Cases & Covers": "fas fa-shield-alt",
        "Men's Clothing": "fas fa-male",
        "Women's Clothing": "fas fa-female",
        "Girls Dresses": "fas fa-child",
        "Boys Dresses": "fas fa-child",
        "Shirts & Pants": "fas fa-tshirt",
        "Kids Fashion": "fas fa-baby",
        "Bags & Wallets": "fas fa-wallet",
        "Watches": "far fa-clock",
        "Cricket Shoes": "fas fa-running",
        "Football Shoes": "fas fa-futbol",
        "Sports Shoes": "fas fa-shoe-prints",
        "Casual Shoes": "fas fa-shoe-prints",
        "Formal Shoes": "fas fa-shoe-prints",
        "Cookware": "fas fa-utensils",
        "Furniture": "fas fa-couch",
        "Home Decor": "fas fa-home",
        "Fresh Produce": "fas fa-apple-alt",
        "Dairy & Bakery": "fas fa-bread-slice",
        "Snacks & Dry Fruits": "fas fa-cookie-bite",
        "Action Figures": "fas fa-robot",
        "Building Sets": "fas fa-cubes",
        "Dolls & Playsets": "fas fa-smile",
        "Blasters & Vehicles": "fas fa-rocket",
        "Board Games": "fas fa-chess-board",
        "Educational": "fas fa-graduation-cap",
        "Skincare": "fas fa-spa",
        "Sunscreens": "fas fa-sun",
        "Moisturizers": "fas fa-tint",
        "Face Wash & Cleansers": "fas fa-pump-soap",
        "Serums & Treatments": "fas fa-vial",
        "Makeup": "fas fa-magic",
        "Fragrance": "fas fa-spray-can",
        "Self-Help & Productivity": "fas fa-lightbulb",
        "Finance & Investing": "fas fa-chart-line",
        "History & Science": "fas fa-flask",
        "Fiction": "fas fa-book-open",
        "Non-Fiction": "fas fa-bookmark",
        "Academic": "fas fa-graduation-cap",
        "Tea & Coffee": "fas fa-coffee",
        "Juices": "fas fa-cocktail",
        "Soft Drinks": "fas fa-wine-bottle",
        "Pet Food": "fas fa-bone",
        "Pet Toys": "fas fa-baseball-ball",
        "Grooming": "fas fa-bath",
        "Car Accessories": "fas fa-car-side",
        "Bike Accessories": "fas fa-motorcycle",
        "Maintenance": "fas fa-wrench"
    };

    // Category Price Bucket Ranges
    const CATEGORY_PRICE_BUCKETS = {
        'Mobiles': [
            { label: 'Under ₹15,000', min: 0, max: 15000 },
            { label: '₹15,000 - ₹30,000', min: 15000, max: 30000 },
            { label: 'Above ₹30,000', min: 30000, max: Infinity }
        ],
        'Electronics': [
            { label: 'Under ₹2,500', min: 0, max: 2500 },
            { label: '₹2,500 - ₹10,000', min: 2500, max: 10000 },
            { label: 'Above ₹10,000', min: 10000, max: Infinity }
        ],
        'Fashion': [
            { label: 'Under ₹1,000', min: 0, max: 1000 },
            { label: '₹1,000 - ₹2,500', min: 1000, max: 2500 },
            { label: 'Above ₹2,500', min: 2500, max: Infinity }
        ],
        'Footwear': [
            { label: 'Under ₹1,500', min: 0, max: 1500 },
            { label: '₹1,500 - ₹3,500', min: 1500, max: 3500 },
            { label: 'Above ₹3,500', min: 3500, max: Infinity }
        ],
        'Home & Kitchen': [
            { label: 'Under ₹1,500', min: 0, max: 1500 },
            { label: '₹1,500 - ₹5,000', min: 1500, max: 5000 },
            { label: 'Above ₹5,000', min: 5000, max: Infinity }
        ],
        'Grocery': [
            { label: 'Under ₹150', min: 0, max: 150 },
            { label: '₹150 - ₹400', min: 150, max: 400 },
            { label: 'Above ₹400', min: 400, max: Infinity }
        ],
        'Beverages': [
            { label: 'Under ₹200', min: 0, max: 200 },
            { label: '₹200 - ₹400', min: 200, max: 400 },
            { label: 'Above ₹400', min: 400, max: Infinity }
        ],
        'Toys': [
            { label: 'Under ₹1,500', min: 0, max: 1500 },
            { label: '₹1,500 - ₹3,500', min: 1500, max: 3500 },
            { label: 'Above ₹3,500', min: 3500, max: Infinity }
        ],
        'Beauty': [
            { label: 'Under ₹500', min: 0, max: 500 },
            { label: '₹500 - ₹1,500', min: 500, max: 1500 },
            { label: 'Above ₹1,500', min: 1500, max: Infinity }
        ],
        'Books': [
            { label: 'Under ₹350', min: 0, max: 350 },
            { label: '₹350 - ₹700', min: 350, max: 700 },
            { label: 'Above ₹700', min: 700, max: Infinity }
        ],
        'Pet Care': [
            { label: 'Under ₹500', min: 0, max: 500 },
            { label: '₹500 - ₹1,500', min: 500, max: 1500 },
            { label: 'Above ₹1,500', min: 1500, max: Infinity }
        ],
        'Automotive': [
            { label: 'Under ₹1,000', min: 0, max: 1000 },
            { label: '₹1,000 - ₹3,000', min: 1000, max: 3000 },
            { label: 'Above ₹3,000', min: 3000, max: Infinity }
        ]
    };

    /**
     * Retrieve live products array from storage or global dataset.
     */
    function getLiveProducts() {
        if (typeof window !== 'undefined') {
            if (typeof window.getLiveCatalogProducts === 'function') {
                return window.getLiveCatalogProducts();
            }
            if (window.SriMartStorage && typeof window.SriMartStorage.getLiveCatalogProducts === 'function') {
                return window.SriMartStorage.getLiveCatalogProducts();
            }
            if (window.SriMartData && Array.isArray(window.SriMartData.products)) {
                return window.SriMartData.products;
            }
        }
        return [];
    }

    /**
     * Normalize category name (handling aliases like "Phones" -> "Mobiles").
     */
    function normalizeCategoryName(cat) {
        if (!cat) return '';
        const name = (typeof cat === 'string' ? cat : (cat.name || '')).trim();
        if (name.toLowerCase() === 'phones') return 'Mobiles';
        return name;
    }

    /**
     * Get image URL for category.
     */
    function getCategoryImage(name) {
        const canonical = normalizeCategoryName(name);
        if (!canonical) return '';
        if (typeof window !== 'undefined' && window.SriMartData && Array.isArray(window.SriMartData.categories)) {
            const found = window.SriMartData.categories.find(c => c.name.toLowerCase() === canonical.toLowerCase());
            if (found && found.image) return found.image;
        }
        return '';
    }

    /**
     * Get image URL for subcategory.
     */
    function getSubcategoryImage(name) {
        if (!name) return '';
        return SUBCATEGORY_IMAGES[name] || '';
    }

    /**
     * Get Font Awesome icon class for category.
     */
    function getCategoryIcon(name) {
        const canonical = normalizeCategoryName(name);
        if (!canonical) return 'fas fa-tag';
        if (CATEGORY_ICONS[canonical]) return CATEGORY_ICONS[canonical];
        if (typeof window !== 'undefined' && window.SriMartData && Array.isArray(window.SriMartData.categories)) {
            const found = window.SriMartData.categories.find(c => c.name.toLowerCase() === canonical.toLowerCase());
            if (found && found.icon) return found.icon;
        }
        return 'fas fa-tag';
    }

    /**
     * Get Font Awesome icon class for subcategory.
     */
    function getSubcategoryIcon(subName, parentCatName) {
        if (subName && SUBCATEGORY_ICONS[subName]) return SUBCATEGORY_ICONS[subName];
        return getCategoryIcon(parentCatName);
    }

    /**
     * Replacement handler for broken <img> tags to render a CSS-only gradient icon tile.
     * Eliminates placehold.co grey fallback tiles.
     */
    function handleCategoryImgError(imgEl, iconClass) {
        if (!imgEl) return;
        imgEl.onerror = null;
        const icon = iconClass || 'fas fa-tag';
        const parent = imgEl.parentElement;
        const tile = document.createElement('div');
        tile.className = (imgEl.className ? imgEl.className + ' ' : '') + 'cat-icon-fallback-tile';
        tile.setAttribute('aria-hidden', 'true');
        tile.innerHTML = `<i class="${icon}"></i>`;
        
        const w = imgEl.getAttribute('width') || (imgEl.offsetWidth ? imgEl.offsetWidth + 'px' : '48px');
        const h = imgEl.getAttribute('height') || (imgEl.offsetHeight ? imgEl.offsetHeight + 'px' : '48px');
        tile.style.width = typeof w === 'number' || /^\d+$/.test(w) ? w + 'px' : w;
        tile.style.height = typeof h === 'number' || /^\d+$/.test(h) ? h + 'px' : h;
        
        if (parent) {
            parent.replaceChild(tile, imgEl);
        }
    }

    /**
     * Generate HTML for a fallback gradient icon tile.
     */
    function renderCategoryIconTileHtml(categoryName, label, extraClass, width, height) {
        const icon = getCategoryIcon(categoryName);
        const wStyle = width ? `width:${typeof width === 'number' ? width + 'px' : width};` : '';
        const hStyle = height ? `height:${typeof height === 'number' ? height + 'px' : height};` : '';
        const styleAttr = (wStyle || hStyle) ? ` style="${wStyle}${hStyle}"` : '';
        return `<div class="cat-icon-fallback-tile ${extraClass || ''}"${styleAttr} aria-hidden="true"><i class="${icon}"></i></div>`;
    }

    /**
     * Compute comprehensive category statistics from live catalog products.
     * In-memory memoized per page load. Handles empty categories gracefully.
     */
    function getCategoryStats(catNameOrObj) {
        const canonical = normalizeCategoryName(catNameOrObj);
        if (!canonical) {
            return {
                productCount: 0,
                brandCount: 0,
                topBrands: [],
                maxDiscount: 0,
                minPrice: 0,
                maxPrice: 0,
                priceBuckets: [],
                featuredProducts: [],
                subcategoryCounts: {}
            };
        }

        const cacheKey = canonical.toLowerCase();
        if (statsCache.has(cacheKey)) {
            return statsCache.get(cacheKey);
        }

        const liveProducts = getLiveProducts();
        const catProducts = liveProducts.filter(p => p.category && p.category.toLowerCase() === canonical.toLowerCase());
        const validProducts = catProducts.filter(p => {
            if (typeof isProductUpcoming === 'function') {
                return !isProductUpcoming(p) && (Number(p.discountPrice) || Number(p.price) || 0) > 0;
            }
            return p.launchStatus !== 'upcoming' && (Number(p.discountPrice) || Number(p.price) || 0) > 0;
        });
        const upcomingProducts = catProducts.filter(p => !validProducts.includes(p));

        // Category object from data.js
        let catObj = null;
        if (typeof window !== 'undefined' && window.SriMartData && Array.isArray(window.SriMartData.categories)) {
            catObj = window.SriMartData.categories.find(c => c.name.toLowerCase() === canonical.toLowerCase());
        }

        // Brands and Top 6 Brands (purchasable products rule)
        const brandMap = new Map();
        validProducts.forEach(p => {
            if (p.brand && typeof p.brand === 'string') {
                const bTrimmed = p.brand.trim();
                if (bTrimmed) {
                    brandMap.set(bTrimmed, (brandMap.get(bTrimmed) || 0) + 1);
                }
            }
        });
        const topBrands = Array.from(brandMap.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
            .slice(0, 6);

        // Max discount percentage (purchasable products rule)
        let maxDiscount = 0;
        validProducts.forEach(p => {
            const pr = Number(p.price) || 0;
            const dp = Number(p.discountPrice) || pr;
            if (pr > dp && pr > 0) {
                const pct = Math.round(((pr - dp) / pr) * 100);
                if (pct > maxDiscount) maxDiscount = pct;
            }
        });

        // Min & Max Price
        const prices = validProducts.map(p => Number(p.discountPrice) || Number(p.price) || 0).filter(pr => pr > 0);
        const minPrice = prices.length ? Math.min(...prices) : 0;
        const maxPrice = prices.length ? Math.max(...prices) : 0;

        // Price Buckets
        let bucketTemplates = CATEGORY_PRICE_BUCKETS[canonical];
        if (!bucketTemplates) {
            // Dynamic generation based on maxPrice
            if (maxPrice > 10000) {
                bucketTemplates = [
                    { label: `Under ₹${(typeof window !== 'undefined' && window.SriMartI18n && window.SriMartI18n.formatPrice) ? '2,500' : '2,500'}`, min: 0, max: 2500 },
                    { label: '₹2,500 - ₹10,000', min: 2500, max: 10000 },
                    { label: 'Above ₹10,000', min: 10000, max: Infinity }
                ];
            } else if (maxPrice > 2000) {
                bucketTemplates = [
                    { label: 'Under ₹500', min: 0, max: 500 },
                    { label: '₹500 - ₹2,000', min: 500, max: 2000 },
                    { label: 'Above ₹2,000', min: 2000, max: Infinity }
                ];
            } else {
                bucketTemplates = [
                    { label: 'Under ₹200', min: 0, max: 200 },
                    { label: '₹200 - ₹500', min: 200, max: 500 },
                    { label: 'Above ₹500', min: 500, max: Infinity }
                ];
            }
        }

        const priceBuckets = bucketTemplates.map(b => ({
            ...b,
            count: validProducts.filter(p => {
                const pr = Number(p.discountPrice) || Number(p.price) || 0;
                return pr >= b.min && (b.max === Infinity ? true : pr <= b.max);
            }).length
        }));

        // Featured Products (top 3 by rating / discount)
        const sortedForFeatured = [...validProducts].sort((a, b) => {
            const prA = Number(a.price) || 0;
            const dpA = Number(a.discountPrice) || prA;
            const discA = prA > dpA && prA > 0 ? Math.round(((prA - dpA) / prA) * 100) : 0;

            const prB = Number(b.price) || 0;
            const dpB = Number(b.discountPrice) || prB;
            const discB = prB > dpB && prB > 0 ? Math.round(((prB - dpB) / prB) * 100) : 0;

            const scoreA = ((Number(a.rating) || 0) * 10) + discA;
            const scoreB = ((Number(b.rating) || 0) * 10) + discB;
            return scoreB - scoreA;
        });
        const featuredProducts = sortedForFeatured.slice(0, 3);

        // Subcategory counts
        const subcategoryCounts = {};
        const definedSubs = (catObj && Array.isArray(catObj.subcategories)) ? catObj.subcategories : [];
        definedSubs.forEach(sub => {
            subcategoryCounts[sub] = catProducts.filter(p => p.subcategory === sub).length;
        });
        // Also capture any other subcategories appearing in products
        catProducts.forEach(p => {
            if (p.subcategory && subcategoryCounts[p.subcategory] === undefined) {
                subcategoryCounts[p.subcategory] = (subcategoryCounts[p.subcategory] || 0) + 1;
            }
        });

        const productCount = validProducts.length;
        const upcomingCount = upcomingProducts.length;
        const productCountLabel = upcomingCount > 0 
            ? `${productCount} Products (+${upcomingCount} coming soon)` 
            : `${productCount} Products`;
        const productCountHtml = upcomingCount > 0 
            ? `${productCount} Products <small class="coming-soon-subtext">(+${upcomingCount} coming soon)</small>` 
            : `${productCount} Products`;

        const stats = {
            productCount,
            upcomingCount,
            productCountLabel,
            productCountHtml,
            brandCount: brandMap.size,
            topBrands,
            maxDiscount,
            minPrice,
            maxPrice,
            priceBuckets,
            featuredProducts,
            subcategoryCounts
        };

        statsCache.set(cacheKey, stats);
        return stats;
    }

    /**
     * Formats category product count with standardized "(+N coming soon)" label.
     */
    function formatCategoryProductCount(catNameOrStats, isHtml = false) {
        let stats = catNameOrStats;
        if (typeof catNameOrStats === 'string' || (catNameOrStats && typeof catNameOrStats.productCount !== 'number' && catNameOrStats.name)) {
            stats = getCategoryStats(catNameOrStats);
        }
        if (!stats) return '0 Products';
        return isHtml ? (stats.productCountHtml || `${stats.productCount || 0} Products`) : (stats.productCountLabel || `${stats.productCount || 0} Products`);
    }

    /**
     * Invalidate in-memory stats cache (e.g. after catalog update).
     */
    function clearCategoryStatsCache() {
        statsCache.clear();
    }

    // Expose CategoryStats API
    const CategoryStats = {
        getCategoryStats,
        formatCategoryProductCount,
        getCategoryImage,
        getSubcategoryImage,
        getCategoryIcon,
        getSubcategoryIcon,
        handleCategoryImgError,
        renderCategoryIconTileHtml,
        clearCategoryStatsCache,
        normalizeCategoryName,
        SUBCATEGORY_IMAGES,
        CATEGORY_ICONS,
        SUBCATEGORY_ICONS
    };

    if (typeof window !== 'undefined') {
        window.CategoryStats = CategoryStats;
        window.getCategoryStats = getCategoryStats;
        window.formatCategoryProductCount = formatCategoryProductCount;
        window.getCategoryImage = getCategoryImage;
        window.getSubcategoryImage = getSubcategoryImage;
        window.getCategoryIcon = getCategoryIcon;
        window.getSubcategoryIcon = getSubcategoryIcon;
        window.handleCategoryImgError = handleCategoryImgError;
        window.renderCategoryIconTileHtml = renderCategoryIconTileHtml;
        window.subcategoryImages = SUBCATEGORY_IMAGES;
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = CategoryStats;
    }
})();
