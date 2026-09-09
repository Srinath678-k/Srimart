// SriMart - All Categories Hub Page Controller (Flipkart-Style Two-Pane Layout)

document.addEventListener('DOMContentLoaded', () => {
    if (!window.SriMartData || !window.SriMartData.categories) return;

    const railContainer = document.getElementById('categories-rail');
    const contentContainer = document.getElementById('categories-content');
    if (!railContainer || !contentContainer) return;

    const categories = window.SriMartData.categories;
    const products = window.SriMartData.products || [];

    // Fallback dictionary for subcategory imagery consistent with category.js
    const subcategoryImagesMap = window.subcategoryImages || {
        "Laptops": "https://images.unsplash.com/photo-1496181130204-7552cc145cdb?w=150&h=150&fit=crop",
        "Audio": "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=150&h=150&fit=crop",
        "Wearables": "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=150&h=150&fit=crop",
        "Accessories": "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=150&h=150&fit=crop",
        "Cameras": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=150&h=150&fit=crop",
        "Gaming": "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=150&h=150&fit=crop",
        "Smartphones": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=150&h=150&fit=crop",
        "iPhones": "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=150&h=150&fit=crop",
        "Samsung Galaxy": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=150&h=150&fit=crop",
        "Nothing Phones": "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=150&h=150&fit=crop",
        "Flagship Phones": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=150&h=150&fit=crop",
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
        "Formal Shoes": "https://images.unsplash.com/photo-1614252332824-f2fcdd6651a0?w=150&h=150&fit=crop",
        "Cookware": "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=150&h=150&fit=crop",
        "Furniture": "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=150&h=150&fit=crop",
        "Home Decor": "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=150&h=150&fit=crop",
        "Fresh Produce": "https://images.unsplash.com/photo-1560806887-1e4cd0b6fac6?w=150&h=150&fit=crop",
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
        "Moisturizers": "https://images.unsplash.com/photo-1608248597359-009943f07a04?w=150&h=150&fit=crop",
        "Face Wash & Cleansers": "https://images.unsplash.com/photo-1556228722-d0b5be04912d?w=150&h=150&fit=crop",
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

    // Determine initial selected category from URL or default to first category
    const urlParams = new URLSearchParams(window.location.search);
    const initialCatName = urlParams.get('category');
    
    let activeCategory = categories[0];
    if (initialCatName) {
        const found = categories.find(c => c.name.toLowerCase() === initialCatName.toLowerCase());
        if (found) activeCategory = found;
    }

    // Function to render the left rail items
    function renderRail() {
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

            btn.innerHTML = `
                <div class="rail-icon-wrap">
                    ${cat.image ? `<img src="${cat.image}" alt="${cat.name}" loading="lazy" onerror="this.onerror=null;this.parentElement.innerHTML='<i class=\\'${cat.icon}\\'></i>';">` : `<i class="${cat.icon}"></i>`}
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
        if (!cat) return;
        activeCategory = cat;

        // Update active class on rail items
        railContainer.querySelectorAll('.rail-item').forEach(el => {
            const isMatch = el.getAttribute('data-category').toLowerCase() === cat.name.toLowerCase();
            el.classList.toggle('active', isMatch);
            el.setAttribute('aria-selected', isMatch ? 'true' : 'false');
            if (isMatch) {
                // Ensure active item is visible in rail scroll view
                el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });

        // Update URL query parameter without page reload
        if (updateUrl && window.history.pushState) {
            const newUrl = `${window.location.pathname}?category=${encodeURIComponent(cat.name)}`;
            window.history.pushState({ category: cat.name }, '', newUrl);
        }

        // Render right content pane
        renderContent(cat);
    }

    // Function to render the right content pane for selected category
    function renderContent(cat) {
        const subcategories = cat.subcategories || [];
        const categoryTargetUrl = window.adjustUrl ? window.adjustUrl(`products.html?category=${encodeURIComponent(cat.name)}`) : `products.html?category=${encodeURIComponent(cat.name)}`;

        // Filter 4 featured products for this category
        const featuredProducts = products
            .filter(p => p.category && p.category.toLowerCase() === cat.name.toLowerCase())
            .slice(0, 4);

        let subcategoriesHtml = '';
        if (subcategories.length > 0) {
            subcategories.forEach(sub => {
                const subImg = subcategoryImagesMap[sub] || cat.image || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=150&h=150&fit=crop';
                const subTargetUrl = window.adjustUrl ? window.adjustUrl(`products.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`) : `products.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`;

                subcategoriesHtml += `
                    <a href="${subTargetUrl}" class="subcategory-tile">
                        <div class="tile-img-wrap">
                            <img src="${subImg}" alt="${sub}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/150x150/eeeeee/878787?text=${encodeURIComponent(sub.substring(0, 3))}';">
                        </div>
                        <span class="tile-title">${sub}</span>
                    </a>
                `;
            });
        } else {
            subcategoriesHtml = `
                <a href="${categoryTargetUrl}" class="subcategory-tile" style="grid-column: 1 / -1; padding: 20px;">
                    <div class="tile-img-wrap" style="width: 70px; height: 70px;">
                        <img src="${cat.image}" alt="${cat.name}">
                    </div>
                    <span class="tile-title" style="font-size: 0.9rem; font-weight: 600;">Browse All ${cat.name}</span>
                </a>
            `;
        }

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
                            const discountPrice = p.discountPrice ? p.discountPrice.toLocaleString('en-IN') : p.price.toLocaleString('en-IN');
                            return `
                                <a href="${detailsUrl}" class="hub-mini-card">
                                    <img src="${p.images[0]}" alt="${p.name}" class="hub-mini-img" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/200x200/eeeeee/878787?text=Product';">
                                    <span class="hub-mini-title">${p.name}</span>
                                    <span class="hub-mini-price">₹${discountPrice}</span>
                                </a>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        }

        contentContainer.innerHTML = `
            <!-- Content Header Banner -->
            <div class="content-header-banner">
                <div class="content-heading-group">
                    <h2 class="content-heading">
                        <i class="${cat.icon}" style="color: var(--primary-color);"></i>
                        ${cat.name}
                    </h2>
                    <span class="content-subheading">${subcategories.length} subcategories available</span>
                </div>
                <a href="${categoryTargetUrl}" class="view-all-category-btn">
                    Explore All <i class="fas fa-arrow-right"></i>
                </a>
            </div>

            <!-- Popular Subcategories Section -->
            <div class="subcategories-section-title">
                <i class="fas fa-th-large" style="color: var(--primary-color); font-size: 0.85rem;"></i>
                Popular in ${cat.name}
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
    window.addEventListener('popstate', (e) => {
        const params = new URLSearchParams(window.location.search);
        const catName = params.get('category');
        if (catName) {
            const found = categories.find(c => c.name.toLowerCase() === catName.toLowerCase());
            if (found) {
                selectCategory(found, false);
            }
        }
    });

    // Initialize Rail and Initial Content
    renderRail();
    selectCategory(activeCategory, false);
});
