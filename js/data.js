// SriMart Dummy Data - Phase 2 with Subcategories

// Dynamic path resolver for SriMart (GitHub Pages compatibility)
(function() {
    window.adjustUrl = function(url) {
        if (!url) return url;
        if (url.startsWith('http') || url.startsWith('#') || url.startsWith('data:') || url.startsWith('javascript:')) {
            return url;
        }
        
        const pathname = ((window.location && window.location.pathname) || '').replace(/\\/g, '/');
        const isRoot = !pathname.includes('/html/');
        
        // Fix asset paths like ../assets/...
        if (url.startsWith('../assets/')) {
            return isRoot ? url.substring(3) : url; // remove '../' at root
        }
        if (url.startsWith('assets/')) {
            return isRoot ? url : '../' + url;
        }

        // Clean query/hash from page checking
        const pagePart = url.split(/[?#]/)[0];
        const queryAndHash = url.substring(pagePart.length);

        // Normalize pagePart to find basename
        if (pagePart.endsWith('index.html')) {
            return isRoot ? 'index.html' + queryAndHash : '../index.html' + queryAndHash;
        }

        // For other .html pages
        if (pagePart.endsWith('.html')) {
            const basename = pagePart.substring(pagePart.lastIndexOf('/') + 1);
            if (isRoot) {
                return 'html/' + basename + queryAndHash;
            } else {
                return basename + queryAndHash;
            }
        }
        
        return url;
    };

    // Helper to fix element attributes (href and src)
    function fixPaths(el) {
        if (el.tagName === 'A') {
            const href = el.getAttribute('href');
            if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('javascript:') && !href.startsWith('data:')) {
                const adjusted = window.adjustUrl(href);
                if (adjusted !== href) {
                    el.setAttribute('href', adjusted);
                }
            }
        } else if (el.tagName === 'IMG') {
            const src = el.getAttribute('src');
            if (src && !src.startsWith('http') && !src.startsWith('data:')) {
                const adjusted = window.adjustUrl(src);
                if (adjusted !== src) {
                    el.setAttribute('src', adjusted);
                }
            }
        }
    }

    // Capture-phase click listener to intercept links and inline redirects
    document.addEventListener('click', function(e) {
        let anchor = e.target.closest('a');
        if (anchor) {
            fixPaths(anchor);
            return;
        }

        let clickEl = e.target.closest('[onclick]');
        if (clickEl) {
            let onclickAttr = clickEl.getAttribute('onclick');
            if (onclickAttr && onclickAttr.includes('window.location.href=')) {
                const match = onclickAttr.match(/window\.location\.href\s*=\s*['"]([^'"]+)['"]/);
                if (match && match[1]) {
                    const originalUrl = match[1];
                    const adjustedUrl = window.adjustUrl(originalUrl);
                    if (adjustedUrl !== originalUrl) {
                        e.preventDefault();
                        e.stopPropagation();
                        window.location.href = adjustedUrl;
                    }
                }
            }
        }
    }, true);

    // Initial DOM pass & MutationObserver for dynamically loaded elements
    function initObserver() {
        document.querySelectorAll('a, img').forEach(fixPaths);

        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        fixPaths(node);
                        node.querySelectorAll('a, img').forEach(fixPaths);
                    }
                });
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initObserver);
    } else {
        initObserver();
    }
})();

function safeParse(keyOrJson, fallback = null) {
    if (typeof window !== 'undefined' && typeof window.safeParse === 'function') {
        return window.safeParse(keyOrJson, fallback);
    }
    try {
        if (keyOrJson === null || keyOrJson === undefined) return fallback;
        let raw = keyOrJson;
        if (typeof localStorage !== 'undefined') {
            const stored = localStorage.getItem(keyOrJson);
            if (stored !== null && stored !== undefined) raw = stored;
        }
        if (typeof raw === 'string') {
            const parsed = JSON.parse(raw);
            return parsed !== null && parsed !== undefined ? parsed : fallback;
        }
        return fallback;
    } catch (e) {
        return fallback;
    }
}
if (typeof window !== 'undefined' && !window.safeParse) {
    window.safeParse = safeParse;
}

window.AppStorage = {
    // Get the current user ID, default to 'guest'
    getUserId: function() {
        try {
            const user = safeParse('srimart_currentUser', null);
            return user ? user.id : 'guest';
        } catch(e) {
            return 'guest';
        }
    },
    // Generate a user-specific key
    getKey: function(baseKey) {
        return `${baseKey}_${this.getUserId()}`;
    },
    // Get an item (automatically parsing JSON)
    getItem: function(baseKey, defaultValue = null) {
        return safeParse(this.getKey(baseKey), defaultValue);
    },
    // Set an item (automatically stringifying JSON)
    setItem: function(baseKey, value) {
        localStorage.setItem(this.getKey(baseKey), JSON.stringify(value));
    },
    // Remove an item
    removeItem: function(baseKey) {
        localStorage.removeItem(this.getKey(baseKey));
    }
};
const categories = [
    {
        "name": "Electronics",
        "icon": "fas fa-laptop",
        "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&h=500&fit=crop",
        "tagline": "Premium Laptops, Smart Audio, Wearables & Next-Gen Gadgets",
        "accentColor": "#3b82f6",
        "subcategories": [
            "Laptops",
            "Audio",
            "Wearables",
            "Cameras",
            "Gaming",
            "Accessories"
        ]
    },
    {
        "name": "Mobiles",
        "icon": "fas fa-mobile-alt",
        "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1600&h=500&fit=crop",
        "tagline": "Latest 5G Smartphones, Flagship iPhones & Accessories",
        "accentColor": "#8b5cf6",
        "subcategories": [
            "Smartphones",
            "iPhones",
            "Samsung Galaxy",
            "Nothing Phones",
            "Flagship Phones",
            "Cases & Covers"
        ]
    },
    {
        "name": "Fashion",
        "icon": "fas fa-tshirt",
        "image": "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600&h=500&fit=crop",
        "tagline": "Trendy Apparel, Designer Outfits & Everyday Style",
        "accentColor": "#ec4899",
        "subcategories": [
            "Men's Clothing",
            "Women's Clothing",
            "Girls Dresses",
            "Boys Dresses",
            "Shirts & Pants",
            "Kids Fashion",
            "Bags & Wallets",
            "Watches"
        ]
    },
    {
        "name": "Footwear",
        "icon": "fas fa-shoe-prints",
        "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1600&h=500&fit=crop",
        "tagline": "Performance Sports Shoes, Sneakers & Formal Footwear",
        "accentColor": "#f97316",
        "subcategories": [
            "Cricket Shoes",
            "Football Shoes",
            "Sports Shoes",
            "Casual Shoes",
            "Formal Shoes"
        ]
    },
    {
        "name": "Home & Kitchen",
        "icon": "fas fa-couch",
        "image": "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=1600&h=500&fit=crop",
        "tagline": "Modern Furniture, Premium Cookware & Elegant Home Decor",
        "accentColor": "#10b981",
        "subcategories": [
            "Cookware",
            "Furniture",
            "Home Decor"
        ]
    },
    {
        "name": "Grocery",
        "icon": "fas fa-shopping-basket",
        "image": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&h=500&fit=crop",
        "tagline": "Farm-Fresh Produce, Daily Essentials & Healthy Snacks",
        "accentColor": "#84cc16",
        "subcategories": [
            "Fresh Produce",
            "Dairy & Bakery",
            "Snacks & Dry Fruits"
        ]
    },
    {
        "name": "Toys",
        "icon": "fas fa-gamepad",
        "image": "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=1600&h=500&fit=crop",
        "tagline": "Fun Action Figures, Building Sets & Educational Games",
        "accentColor": "#f59e0b",
        "subcategories": [
            "Action Figures",
            "Building Sets",
            "Dolls & Playsets",
            "Blasters & Vehicles",
            "Board Games",
            "Educational"
        ]
    },
    {
        "name": "Beauty",
        "icon": "fas fa-paint-brush",
        "image": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1600&h=500&fit=crop",
        "tagline": "Nourishing Skincare, Sunscreens, Cosmetics & Fragrances",
        "accentColor": "#f43f5e",
        "subcategories": [
            "Skincare",
            "Sunscreens",
            "Moisturizers",
            "Face Wash & Cleansers",
            "Serums & Treatments",
            "Makeup",
            "Fragrance"
        ]
    },
    {
        "name": "Books",
        "icon": "fas fa-book",
        "image": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1600&h=500&fit=crop",
        "tagline": "Best-Selling Fiction, Self-Help, Finance & Academic Books",
        "accentColor": "#6366f1",
        "subcategories": [
            "Self-Help & Productivity",
            "Finance & Investing",
            "History & Science",
            "Fiction",
            "Non-Fiction",
            "Academic"
        ]
    },
    {
        "name": "Beverages",
        "icon": "fas fa-coffee",
        "image": "https://images.unsplash.com/photo-1556881286-fc6915169721?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1556881286-fc6915169721?w=1600&h=500&fit=crop",
        "tagline": "Artisanal Teas, Gourmet Coffee & Refreshing Juices",
        "accentColor": "#d97706",
        "subcategories": [
            "Tea & Coffee",
            "Juices",
            "Soft Drinks"
        ]
    },
    {
        "name": "Pet Care",
        "icon": "fas fa-paw",
        "image": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=1600&h=500&fit=crop",
        "tagline": "Nutritious Pet Food, Interactive Toys & Grooming Essentials",
        "accentColor": "#14b8a6",
        "subcategories": [
            "Pet Food",
            "Pet Toys",
            "Grooming"
        ]
    },
    {
        "name": "Automotive",
        "icon": "fas fa-car",
        "image": "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=100&h=100&fit=crop",
        "heroImage": "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=1600&h=500&fit=crop",
        "tagline": "High-Performance Car Accessories, Bike Gear & Care",
        "accentColor": "#06b6d4",
        "subcategories": [
            "Car Accessories",
            "Bike Accessories",
            "Maintenance"
        ]
    }
];

const products = [
{
        "id": "p_iphone18pro",
        "name": "Apple iPhone 18 Pro",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "launchStatus": "upcoming",
        "launchDate": "2026-09-18",
        "rating": 5.0,
        "reviewCount": 0,
        "images": [
            "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80",
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80"
        ],
        "description": "Next-generation Apple flagship powered by the 2nm A20 Pro Bionic chip, revolutionary under-display Face ID, enhanced titanium unibody, and pro tetraprism optical zoom.",
        "specs": [
            "Processor: Apple A20 Pro Bionic (Next-Gen 2nm Architecture)",
            "Display: 6.3-inch Super Retina XDR ProMotion 120Hz with Under-Display Face ID",
            "Camera: 48MP Quad-Pixel Main + 48MP Ultra-Wide + 48MP 5x Periscope Telephoto",
            "Battery: Next-Gen Stacked Graphene Battery with 45W Fast Charging",
            "Connectivity: Wi-Fi 7, 5G Advanced, USB-C Thunderbolt 4"
        ],
        "stock": 0
    },
    {
        "id": "p_iphone18promax",
        "name": "Apple iPhone 18 Pro Max",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "launchStatus": "upcoming",
        "launchDate": "2026-09-18",
        "rating": 5.0,
        "reviewCount": 0,
        "images": [
            "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&q=80",
            "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80"
        ],
        "description": "The pinnacle of mobile innovation. Featuring a massive 6.9-inch borderless Micro-OLED display, 10x Optical Tetraprism Zoom, Apple Intelligence 2.0, and 2TB ultra-fast NVMe storage.",
        "specs": [
            "Processor: Apple A20 Pro Max Bionic with 32-core Neural Engine",
            "Display: 6.9-inch Borderless Super Retina XDR Always-On Micro-OLED",
            "Camera: Pro Triple 48MP Fusion System with 10x Optical Tetraprism Zoom & Spatial Video 8K",
            "Battery: Ultra-High Density Silicon-Carbon Battery offering up to 36 hours playback",
            "Build: Grade 5 Titanium Frame with Ceramic Shield Ultra"
        ],
        "stock": 0
    },
    {
        "id": "p_iphone18air",
        "name": "Apple iPhone 18 Air",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "launchStatus": "upcoming",
        "launchDate": "2026-09-18",
        "rating": 5.0,
        "reviewCount": 0,
        "images": [
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80",
            "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&q=80"
        ],
        "description": "Impossibly thin and light. 5.1mm ultra-slim titanium body featuring the A20 Bionic chip, edge-to-edge Super Retina XDR OLED, and all-day battery efficiency.",
        "specs": [
            "Processor: Apple A20 Bionic with 16-core Neural Engine",
            "Display: 6.6-inch Super Retina XDR OLED 120Hz ProMotion",
            "Design: 5.1mm Ultra-Slim Grade 5 Titanium Body",
            "Camera: 48MP Dual Fusion Camera System",
            "Battery: Slim-Cell Silicon Anode Battery with 30W Fast Charging"
        ],
        "stock": 0
    },
    {
        "id": "p_iphone18ultrafold",
        "name": "Apple iPhone 18 Ultra Fold",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "launchStatus": "upcoming",
        "launchDate": "2026-10-10",
        "rating": 5.0,
        "reviewCount": 0,
        "images": [
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80"
        ],
        "description": "Apple's first foldable masterpiece. Dual 8.1-inch Super Retina Flex OLED display with zero-crease titanium liquid-metal hinge and dual battery architecture.",
        "specs": [
            "Processor: Apple A20 Pro Ultra Bionic (Dual Die System)",
            "Display: 8.1-inch Inner Foldable Flex OLED + 6.3-inch Cover Display",
            "Hinge: Titanium Liquid-Metal Zero-Crease Architecture",
            "Camera: Pro Quad 48MP Studio Camera with LiDAR 2.0",
            "Battery: Dual Stacked Battery with 60W MagSafe Fast Charge"
        ],
        "stock": 0
    },
    {
        "id": "p_shoe1",
        "name": "Classic Oxford Formal Shoes",
        "category": "Footwear",
        "subcategory": "Formal Shoes",
        "brand": "Elegance",
        "price": 3499,
        "discountPrice": 2199,
        "rating": 4.6,
        "reviewCount": 310,
        "images": [
            "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&q=80",
            "https://images.unsplash.com/photo-1539185441755-769473a23570?w=500&q=80"
        ],
        "description": "Genuine leather oxford shoes for men. Perfect for formal and office wear.",
        "specs": [
            "Material: Genuine Leather",
            "Closure: Lace-up",
            "Sole: TPR Outsole",
            "Insole: Cushioned Footbed"
        ],
        "stock": 80,
        "badge": "topDeal"
    },
    {
        "id": "p_shoe2",
        "name": "Men's Casual Canvas Sneakers",
        "category": "Footwear",
        "subcategory": "Casual Shoes",
        "brand": "UrbanWalk",
        "price": 1599,
        "discountPrice": 999,
        "rating": 4.2,
        "reviewCount": 1560,
        "images": [
            "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&q=80",
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&q=80"
        ],
        "description": "Comfortable daily wear canvas sneakers with a durable rubber sole.",
        "specs": [
            "Material: Canvas Upper",
            "Sole: Rubber Sole",
            "Closure: Lace-up",
            "Weight: Lightweight"
        ],
        "stock": 200
    },
    {
        "id": "p_shoe3",
        "name": "Women's Comfort Loafers",
        "category": "Footwear",
        "subcategory": "Casual Shoes",
        "brand": "ComfortFit",
        "price": 1999,
        "discountPrice": 1299,
        "rating": 4.5,
        "reviewCount": 420,
        "images": [
            "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&q=80",
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&q=80"
        ],
        "description": "Slip-on casual loafers for women. Ideal for all-day comfort.",
        "specs": [
            "Material: Suede Finish",
            "Closure: Slip-on",
            "Insole: Memory Foam",
            "Heel: Flat Heel"
        ],
        "stock": 120
    },
    {
        "id": "p_shoe4",
        "name": "Premium Leather Boots",
        "category": "Footwear",
        "subcategory": "Formal Shoes",
        "brand": "Trekker",
        "price": 4999,
        "discountPrice": 3599,
        "rating": 4.7,
        "reviewCount": 280,
        "images": [
            "https://images.unsplash.com/photo-1605812860427-4024433a70fd?w=500&q=80",
            "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=500&q=80"
        ],
        "description": "Rugged yet stylish leather boots. Built to last through all seasons.",
        "specs": [
            "Material: Premium Leather",
            "Style: Ankle Height",
            "Sole: Durable Outsole",
            "Closure: Lace-up"
        ],
        "stock": 60
    },
    {
        "id": "p_shoe5",
        "name": "Classic Derby Formal Shoes",
        "category": "Footwear",
        "subcategory": "Formal Shoes",
        "brand": "Gentleman",
        "price": 3200,
        "discountPrice": 2499,
        "rating": 4.8,
        "reviewCount": 150,
        "images": [
            "https://images.unsplash.com/photo-1539185441755-769473a23570?w=500&q=80",
            "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&q=80"
        ],
        "description": "Premium black derby shoes suitable for black-tie events and formal office wear.",
        "specs": [
            "Material: Genuine Leather",
            "Closure: Lace-up",
            "Sole: TPR Outsole",
            "Style: Classic Derby"
        ],
        "stock": 55
    },
    {
        "id": "p_shoe6",
        "name": "Slip-on Office Formals",
        "category": "Footwear",
        "subcategory": "Formal Shoes",
        "brand": "Elegance",
        "price": 2899,
        "discountPrice": 1999,
        "rating": 4.3,
        "reviewCount": 410,
        "images": [
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&q=80",
            "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&q=80"
        ],
        "description": "Easy to wear slip-on formal shoes with a polished finish.",
        "specs": [
            "Material: Synthetic Leather",
            "Closure: Slip-on",
            "Insole: Cushioned Insole"
        ],
        "stock": 90
    },
    {
        "id": "p_shoe7",
        "name": "High-Top Canvas Casuals",
        "category": "Footwear",
        "subcategory": "Casual Shoes",
        "brand": "UrbanWalk",
        "price": 2499,
        "discountPrice": 1499,
        "rating": 4.6,
        "reviewCount": 880,
        "images": [
            "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=500&q=80",
            "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&q=80"
        ],
        "description": "Stylish high-top sneakers perfect for weekend outings and casual styling.",
        "specs": [
            "Material: Canvas Upper",
            "Style: High-Top",
            "Sole: Rubber Sole",
            "Closure: Lace-up"
        ],
        "stock": 150
    },
    {
        "id": "p_shoe8",
        "name": "Everyday Suede Sneakers",
        "category": "Footwear",
        "subcategory": "Casual Shoes",
        "brand": "ComfortFit",
        "price": 2199,
        "discountPrice": 1699,
        "rating": 4.4,
        "reviewCount": 325,
        "images": [
            "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=500&q=80",
            "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&q=80"
        ],
        "description": "Soft suede sneakers designed for comfortable all-day walking.",
        "specs": [
            "Material: Suede Upper",
            "Closure: Lace-up",
            "Insole: Memory Foam",
            "Weight: Lightweight"
        ],
        "stock": 45
    },
    {
        "id": "p_groc1",
        "name": "Fresh Full Cream Milk (1L)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "DairyPure",
        "price": 70,
        "discountPrice": 66,
        "rating": 4.8,
        "reviewCount": 320,
        "images": [
            "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&q=80",
            "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&q=80"
        ],
        "description": "Farm fresh full cream milk, homogenized and pasteurized for the best taste and nutrition.",
        "specs": [
            "Volume: 1L",
            "Fat: 6%",
            "Shelf Life: 2 Days",
            "Storage: Keep Refrigerated"
        ],
        "stock": 50
    },
    {
        "id": "p_groc2",
        "name": "Whole Wheat Bread Loaf (400g)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "BakeHouse",
        "price": 55,
        "discountPrice": 50,
        "rating": 4.6,
        "reviewCount": 415,
        "images": [
            "https://images.unsplash.com/photo-1598373182133-52452f7691ef?w=500&q=80",
            "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&q=80"
        ],
        "description": "Freshly baked 100% whole wheat bread loaf. Rich in fiber and perfect for healthy sandwiches.",
        "specs": [
            "Weight: 400g",
            "100% Whole Wheat",
            "Zero Maida",
            "Shelf Life: 5 Days"
        ],
        "stock": 120
    },
    {
        "id": "p_groc3",
        "name": "Fresh Red Onions (1kg)",
        "category": "Grocery",
        "subcategory": "Fresh Produce",
        "brand": "FarmFresh",
        "price": 45,
        "discountPrice": 35,
        "rating": 4.4,
        "reviewCount": 890,
        "images": [
            "https://images.unsplash.com/photo-1580201092675-a0a6a6cafbb1?w=500&q=80",
            "https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?w=500&q=80"
        ],
        "description": "Hand-picked fresh, dry, and clean red onions directly sourced from local farmers.",
        "specs": [
            "Weight: 1kg",
            "Type: Red Onion",
            "Origin: Nashik",
            "Category: Vegetables"
        ],
        "stock": 300
    },
    {
        "id": "p_groc4",
        "name": "Premium Red Apples (1kg)",
        "category": "Grocery",
        "subcategory": "Fresh Produce",
        "brand": "NatureFresh",
        "price": 220,
        "discountPrice": 180,
        "rating": 4.7,
        "reviewCount": 650,
        "images": [
            "https://images.unsplash.com/photo-1579613832125-5d34a13ffe2a?w=500&q=80",
            "https://images.unsplash.com/photo-1579613832125-5d34a13ffe2a?w=500&q=80"
        ],
        "description": "Crisp, sweet, and juicy red apples. Perfect for a healthy daily snack.",
        "specs": [
            "Weight: 1kg",
            "Type: Red Delicious",
            "Origin: Shimla",
            "Washed: Yes"
        ],
        "stock": 80
    },
    {
        "id": "p_groc5",
        "name": "Dark Chocolate Bar (100g)",
        "category": "Grocery",
        "subcategory": "Snacks & Dry Fruits",
        "brand": "CocoaRich",
        "price": 150,
        "discountPrice": 125,
        "rating": 4.9,
        "reviewCount": 1120,
        "images": [
            "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=500&q=80",
            "https://images.unsplash.com/photo-1614088685112-0a760b71a3c8?w=500&q=80"
        ],
        "description": "Intense 70% dark chocolate bar made from premium cocoa beans for a rich and smooth experience.",
        "specs": [
            "Weight: 100g",
            "Cocoa: 70%",
            "Vegetarian",
            "May contain nuts"
        ],
        "stock": 200
    },
    {
        "id": "p_groc6",
        "name": "Lay's Potato Chips (Classic Salted)",
        "category": "Grocery",
        "subcategory": "Snacks & Dry Fruits",
        "brand": "Lay's",
        "price": 20,
        "discountPrice": 20,
        "rating": 4.5,
        "reviewCount": 450,
        "images": [
            "../assets/groceries/lays_chips_1785475066333.webp",
            "../assets/groceries/generic_yellow_chips_bag_1785475666621.webp"
        ],
        "description": "Classic salted potato chips, perfectly crispy and delicious.",
        "specs": [
            "Weight: 50g",
            "Vegetarian",
            "Shelf Life: 4 Months"
        ],
        "stock": 300
    },
    {
        "id": "p_groc8",
        "name": "Pure Sunflower Cooking Oil (1L)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "SunPure",
        "price": 180,
        "discountPrice": 155,
        "rating": 4.6,
        "reviewCount": 890,
        "images": [
            "../assets/groceries/cooking_oil_1785475077047.webp",
            "../assets/groceries/generic_cooking_oil_1785475688824.webp"
        ],
        "description": "Light and healthy sunflower oil for all your cooking needs.",
        "specs": [
            "Volume: 1L",
            "Type: Sunflower",
            "Fortified with Vitamins"
        ],
        "stock": 200
    },
    {
        "id": "p_groc10",
        "name": "Pure Cow Ghee (500ml)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "Nandini",
        "price": 350,
        "discountPrice": 320,
        "rating": 4.9,
        "reviewCount": 1100,
        "images": [
            "../assets/groceries/ghee_jar_1785475096874.webp",
            "../assets/groceries/generic_ghee_jar_1785475709149.webp"
        ],
        "description": "Rich, aromatic cow ghee made from fresh cream. Enhances the flavor of any dish.",
        "specs": [
            "Volume: 500ml",
            "Type: Cow Ghee",
            "Shelf Life: 6 Months"
        ],
        "stock": 80
    },
    {
        "id": "p_groc7",
        "name": "Aavin Fresh Milk Pocket (500ml)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "Aavin",
        "price": 24,
        "discountPrice": 24,
        "rating": 4.8,
        "reviewCount": 520,
        "images": [
            "../assets/groceries/generic_milk_pouch_1785475678198.webp",
            "../assets/groceries/aavin_milk_pocket_1785475055043.webp"
        ],
        "description": "Fresh toned milk in a convenient 500ml pouch. Sourced locally.",
        "specs": [
            "Volume: 500ml",
            "Pasteurized",
            "Shelf Life: 2 Days",
            "Keep Refrigerated"
        ],
        "stock": 150
    },
    {
        "id": "p_groc9",
        "name": "Fresh Paneer Block (200g)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "DairyPure",
        "price": 90,
        "discountPrice": 80,
        "rating": 4.7,
        "reviewCount": 310,
        "images": [
            "../assets/groceries/generic_paneer_1785475698699.webp",
            "../assets/groceries/paneer_block_1785475087063.webp"
        ],
        "description": "Soft and fresh paneer block, perfect for rich curries and snacks.",
        "specs": [
            "Weight: 200g",
            "Vegetarian",
            "Keep Refrigerated"
        ],
        "stock": 120
    },
    {
        "id": "p_phone1",
        "name": "NovaPlus 12 (12GB RAM, 256GB)",
        "category": "Mobiles",
        "subcategory": "Smartphones",
        "brand": "NovaPlus",
        "price": 69999,
        "discountPrice": 64999,
        "rating": 4.8,
        "reviewCount": 2300,
        "images": [
            "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&q=80",
            "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&q=80"
        ],
        "description": "The latest flagship killer featuring SnapCore 8 Gen 3, advanced cameras, and ultra-fast charging.",
        "specs": [
            "Processor: SnapCore 8 Gen 3",
            "Memory: 12GB RAM | 256GB ROM",
            "Camera: 50MP+48MP+64MP Triple",
            "Battery: 5400mAh"
        ],
        "stock": 45
    },
    {
        "id": "p_phone2",
        "name": "Pear Phone 17 Pro (256GB, Titanium)",
        "category": "Mobiles",
        "subcategory": "Smartphones",
        "brand": "Pear",
        "price": 139900,
        "discountPrice": 134900,
        "rating": 4.9,
        "reviewCount": 5120,
        "images": [
            "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500&q=80",
            "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=500&q=80",
            "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=500&q=80"
        ],
        "description": "The ultimate Pear experience. Featuring a stunning titanium design, P18 Pro chip, and advanced AI photography.",
        "specs": [
            "Processor: P18 Pro Bionic Chip",
            "Memory: 8GB RAM | 256GB ROM",
            "Camera: 48MP Triple",
            "Display: Super Retina XDR OLED"
        ],
        "stock": 20
    },
    {
        "id": "p_phone3",
        "name": "Aura GT 6 (8GB RAM, 256GB)",
        "category": "Mobiles",
        "subcategory": "Smartphones",
        "brand": "Aura",
        "price": 35999,
        "discountPrice": 31999,
        "rating": 4.6,
        "reviewCount": 1450,
        "images": [
            "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&q=80",
            "https://images.unsplash.com/photo-1533228876829-65c94e7b5025?w=500&q=80"
        ],
        "description": "High-performance gaming phone with a 144Hz AMOLED display and SnapCore 8s Gen 3 processor.",
        "specs": [
            "Processor: SnapCore 8s Gen 3",
            "Memory: 8GB RAM | 256GB ROM",
            "Camera: 50MP Dual",
            "Battery: 5500mAh | 120W Charging"
        ],
        "stock": 65
    },
    {
        "id": "p_phone4",
        "name": "Void Phone (2) (12GB RAM, 256GB)",
        "category": "Mobiles",
        "subcategory": "Smartphones",
        "brand": "Void",
        "price": 49999,
        "discountPrice": 44999,
        "rating": 4.7,
        "reviewCount": 3100,
        "images": [
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80",
            "https://images.unsplash.com/photo-1678911820864-e2c567c655d7?w=500&q=80"
        ],
        "description": "Stand out with the iconic LED Interface, clean Void OS, and powerful SnapCore 8+ Gen 1 performance.",
        "specs": [
            "Processor: SnapCore 8+ Gen 1",
            "Memory: 12GB RAM | 256GB ROM",
            "Camera: 50MP+50MP Dual",
            "Battery: 4700mAh"
        ],
        "stock": 35
    },
    {
        "id": "p_phone5",
        "name": "Crimson Note 13 Pro (8GB RAM, 128GB)",
        "category": "Mobiles",
        "subcategory": "Smartphones",
        "brand": "Crimson",
        "price": 24999,
        "discountPrice": 21999,
        "rating": 4.5,
        "reviewCount": 8900,
        "images": [
            "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&q=80",
            "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=500&q=80"
        ],
        "description": "The mid-range king. Incredible 1.5K AMOLED display, 200MP camera, and sleek glass design.",
        "specs": [
            "Processor: SnapCore 7s Gen 2",
            "Memory: 8GB RAM | 128GB ROM",
            "Camera: 200MP Main",
            "Battery: 5100mAh"
        ],
        "stock": 120
    },
    {
        "id": "p_audio1",
        "name": "AudioVibe Liberty 4 NC Earbuds",
        "category": "Electronics",
        "subcategory": "Audio",
        "brand": "AudioVibe",
        "price": 7999,
        "discountPrice": 5999,
        "rating": 4.7,
        "reviewCount": 1540,
        "images": [
            "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80",
            "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80"
        ],
        "description": "Advanced active noise cancellation up to 98.5%. Crisp Hi-Res audio and 50H playtime.",
        "specs": [
            "ANC: Adaptive ANC 2.0",
            "Battery Life: Up to 50 Hours",
            "Audio: Hi-Res Wireless",
            "Connectivity: Bluetooth 5.3"
        ],
        "stock": 80
    },
    {
        "id": "p_audio2",
        "name": "Sonik WF-1000 True Wireless Earbuds",
        "category": "Electronics",
        "subcategory": "Audio",
        "brand": "Sonik",
        "price": 24990,
        "discountPrice": 22990,
        "rating": 4.8,
        "reviewCount": 2100,
        "images": [
            "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80",
            "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=500&q=80"
        ],
        "description": "The best noise-cancelling earbuds on the market. Astonishing sound quality and comfortable fit.",
        "specs": [
            "ANC: Industry Leading ANC",
            "Battery Life: Up to 24 Hours",
            "Driver: Dynamic Driver X",
            "Connectivity: Multipoint Support"
        ],
        "stock": 30
    },
    {
        "id": "p_audio3",
        "name": "SoundPro QuietComfort Headphones",
        "category": "Electronics",
        "subcategory": "Audio",
        "brand": "SoundPro",
        "price": 32900,
        "discountPrice": 29990,
        "rating": 4.9,
        "reviewCount": 950,
        "images": [
            "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500&q=80",
            "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&q=80"
        ],
        "description": "Legendary noise cancellation, premium comfort, and adjustable EQ for the ultimate listening experience.",
        "specs": [
            "ANC: Active Noise Cancellation",
            "Battery Life: Up to 24 Hours",
            "Features: Adjustable EQ",
            "Connectivity: Bluetooth 5.1"
        ],
        "stock": 15
    },
    {
        "id": "p_audio4",
        "name": "VibeAudio 141 Wireless Earbuds",
        "category": "Electronics",
        "subcategory": "Audio",
        "brand": "VibeAudio",
        "price": 2999,
        "discountPrice": 1299,
        "rating": 4.3,
        "reviewCount": 18500,
        "images": [
            "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80",
            "https://images.unsplash.com/photo-1605464315542-bda3e2f4e605?w=500&q=80"
        ],
        "description": "Budget friendly TWS earbuds featuring clear calls and low latency gaming mode.",
        "specs": [
            "Battery Life: Up to 42 Hours",
            "Driver: 8mm Dynamic",
            "IP Rating: IPX4 Water Resistant",
            "Features: Low Latency (Beast Mode)"
        ],
        "stock": 450
    },
    {
        "id": "p_audio5",
        "name": "NovaPlus Bullets Wireless Z2 Neckband",
        "category": "Electronics",
        "subcategory": "Audio",
        "brand": "NovaPlus",
        "price": 2299,
        "discountPrice": 1799,
        "rating": 4.5,
        "reviewCount": 12400,
        "images": [
            "https://images.unsplash.com/photo-1605464315542-bda3e2f4e605?w=500&q=80",
            "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&q=80"
        ],
        "description": "Sporty and reliable neckband earphones with bombastic bass and crazy fast charging (10 mins charge = 20 hrs playback).",
        "specs": [
            "Battery Life: Up to 30 Hours",
            "Driver: 12.4mm Bass",
            "Charging: USB Fast Charge",
            "IP Rating: IP55 Dust & Water Resistant"
        ],
        "stock": 250
    },
    {
        "id": "p3",
        "name": "Men's Premium Formal Suit",
        "category": "Fashion",
        "subcategory": "Men's Clothing",
        "brand": "UrbanStyle",
        "price": 5999,
        "discountPrice": 3499,
        "rating": 4.8,
        "reviewCount": 234,
        "images": [
            "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500&q=80",
            "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=500&q=80"
        ],
        "description": "Elegant 2-piece formal suit perfect for weddings, business meetings, and formal events.",
        "specs": [
            "Material: Poly-Viscose Blend",
            "Fit: Slim Fit",
            "Care: Dry Clean Only",
            "Style: Notch Lapel"
        ],
        "stock": 200
    },
    {
        "id": "p4",
        "name": "Women's Floral Summer Dress",
        "category": "Fashion",
        "subcategory": "Women's Clothing",
        "brand": "Elegance",
        "price": 1899,
        "discountPrice": 1199,
        "rating": 4.5,
        "reviewCount": 320,
        "images": [
            "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&q=80",
            "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500&q=80"
        ],
        "description": "Lightweight and flowy floral dress perfect for summer outings. Made with premium chiffon.",
        "specs": [
            "Material: Chiffon Fabric",
            "Fit: A-line Fit",
            "Length: Knee-length",
            "Care: Hand Wash Recommended"
        ],
        "stock": 60
    },
    {
        "id": "p6",
        "name": "Men's Running Sport Shoes",
        "category": "Footwear",
        "subcategory": "Sports Shoes",
        "brand": "Stride",
        "price": 2999,
        "discountPrice": 1499,
        "rating": 4.1,
        "reviewCount": 880,
        "images": [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80",
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&q=80"
        ],
        "description": "Lightweight and breathable running shoes with excellent shock absorption for long runs.",
        "specs": [
            "Material: Mesh Upper",
            "Midsole: EVA Midsole",
            "Outsole: Rubber Outsole",
            "Closure: Lace-up Fastening"
        ],
        "stock": 150
    },
    {
        "id": "p14",
        "name": "Automatic Espresso Coffee Machine",
        "category": "Home & Kitchen",
        "subcategory": "Home Decor",
        "brand": "BrewMaster",
        "price": 18000,
        "discountPrice": 14500,
        "rating": 4.8,
        "reviewCount": 120,
        "images": [
            "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500&q=80",
            "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500&q=80"
        ],
        "description": "Brew café-quality espresso at home with a 15-bar pump and built-in milk frother.",
        "specs": [
            "Pressure: 15-Bar",
            "Features: Built-in Milk Frother",
            "Capacity: 1.5L Water Tank",
            "Warranty: 1 Year"
        ],
        "stock": 15
    },
    {
        "id": "p_toys_1",
        "name": "RC Monster Truck",
        "category": "Toys",
        "subcategory": "Action Figures",
        "brand": "ToyMaster",
        "price": 2999,
        "discountPrice": 1999,
        "rating": 4.5,
        "reviewCount": 310,
        "images": [
            "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=500&q=80",
            "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=500&q=80"
        ],
        "description": "High-speed remote control monster truck with off-road tires.",
        "specs": [
            "Drive: 4WD (4-Wheel Drive)",
            "Power: Rechargeable Battery",
            "Control: 2.4GHz Remote Control"
        ],
        "stock": 45
    },
    {
        "id": "p_beauty_1",
        "name": "Vitamin C Face Serum",
        "category": "Beauty",
        "subcategory": "Skincare",
        "brand": "GlowCosmetics",
        "price": 999,
        "discountPrice": 799,
        "rating": 4.8,
        "reviewCount": 1520,
        "images": [
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80",
            "https://images.unsplash.com/photo-1617897903246-719242758050?w=500&q=80"
        ],
        "description": "Brightening vitamin C serum with hyaluronic acid.",
        "specs": [
            "Volume: 30ml",
            "Skin Type: All Skin Types",
            "Standard: Cruelty-free & Vegan"
        ],
        "stock": 150
    },
    {
        "id": "p_books_1",
        "name": "The Atomic Habits",
        "category": "Books",
        "subcategory": "Non-Fiction",
        "brand": "Penguin",
        "price": 599,
        "discountPrice": 450,
        "rating": 4.9,
        "reviewCount": 8900,
        "images": [
            "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=500&q=80",
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80"
        ],
        "description": "An easy and proven way to build good habits and break bad ones.",
        "specs": [
            "Format: Paperback",
            "Pages: 320 Pages",
            "Language: English"
        ],
        "stock": 500
    },
    {
        "id": "p_beverages_1",
        "name": "Premium Arabica Coffee Beans",
        "category": "Beverages",
        "subcategory": "Tea & Coffee",
        "brand": "BeanRoast",
        "price": 799,
        "discountPrice": 650,
        "rating": 4.7,
        "reviewCount": 850,
        "images": [
            "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=500&q=80",
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80"
        ],
        "description": "Freshly roasted whole coffee beans for the perfect morning brew.",
        "specs": [
            "Weight: 500g",
            "Roast Type: Medium Roast",
            "Type: 100% Arabica"
        ],
        "stock": 80
    },
    {
        "id": "p_pet_1",
        "name": "Adult Dry Dog Food",
        "category": "Pet Care",
        "subcategory": "Pet Food",
        "brand": "BarkFeast",
        "price": 1899,
        "discountPrice": 1599,
        "rating": 4.6,
        "reviewCount": 420,
        "images": [
            "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=500&q=80",
            "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=500&q=80"
        ],
        "description": "Nutritious dry dog food packed with proteins and vitamins.",
        "specs": [
            "Weight: 3kg Pack",
            "Flavor: Chicken Flavor",
            "Suitability: Adult Dogs"
        ],
        "stock": 25
    },
    {
        "id": "p_auto_1",
        "name": "High-Pressure Car Washer",
        "category": "Automotive",
        "subcategory": "Maintenance",
        "brand": "AutoClean",
        "price": 5999,
        "discountPrice": 4299,
        "rating": 4.3,
        "reviewCount": 150,
        "images": [
            "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=500&q=80",
            "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=500&q=80"
        ],
        "description": "1500W high-pressure washer for easy car cleaning at home.",
        "specs": [
            "Power: 1500W",
            "Pressure: 120 Bar Max Pressure",
            "Hose Length: 5m Hose"
        ],
        "stock": 12
    },
    {
        "id": "p_fash3",
        "name": "Women's Designer Handbag",
        "category": "Fashion",
        "subcategory": "Bags & Wallets",
        "brand": "Elegance",
        "price": 3999,
        "discountPrice": 2499,
        "rating": 4.6,
        "reviewCount": 180,
        "images": [
            "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=80",
            "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500&q=80"
        ],
        "description": "Genuine leather shoulder handbag for women. Stylish and spacious.",
        "specs": [
            "Material: Genuine Leather",
            "Pockets: Inner Zip Pocket",
            "Strap: Adjustable Strap"
        ],
        "stock": 35
    },
    {
        "id": "p_fash4",
        "name": "Men's Chronograph Wristwatch",
        "category": "Fashion",
        "subcategory": "Watches",
        "brand": "LuxuryTime",
        "price": 8999,
        "discountPrice": 5499,
        "rating": 4.7,
        "reviewCount": 95,
        "images": [
            "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&q=80",
            "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=500&q=80"
        ],
        "description": "Premium chronograph watch with a stainless steel strap and water resistance.",
        "specs": [
            "Movement: Quartz Movement",
            "Water Resistance: 50m (5 ATM)",
            "Material: Stainless Steel Case"
        ],
        "stock": 18
    },
    {
        "id": "p_home2",
        "name": "Premium Non-Stick Cookware Set (3pc)",
        "category": "Home & Kitchen",
        "subcategory": "Cookware",
        "brand": "ChefChoice",
        "price": 4500,
        "discountPrice": 2999,
        "rating": 4.5,
        "reviewCount": 210,
        "images": [
            "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=500&q=80",
            "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=500&q=80"
        ],
        "description": "Induction friendly non-stick fry pan, kadhai, and tawa set.",
        "specs": [
            "Compatibility: Induction Friendly",
            "Safety: PFOA Free Non-toxic",
            "Coating: 3-Layer Non-Stick"
        ],
        "stock": 40,
        "badge": "topDeal"
    },
    {
        "id": "p_home3",
        "name": "Ergonomic Office Chair",
        "category": "Home & Kitchen",
        "subcategory": "Furniture",
        "brand": "ComfortSeat",
        "price": 12000,
        "discountPrice": 7999,
        "rating": 4.6,
        "reviewCount": 145,
        "images": [
            "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=500&q=80",
            "https://images.unsplash.com/photo-1580481072645-022f9a6dbf27?w=500&q=80"
        ],
        "description": "Ergonomic high-back mesh chair with adjustable headrest and armrest.",
        "specs": [
            "Support: High Back Support",
            "Features: Adjustable Height",
            "Material: Breathable Mesh Fabric"
        ],
        "stock": 22
    },
    {
        "id": "p_toys_2",
        "name": "Classic Wooden Board Game",
        "category": "Toys",
        "subcategory": "Board Games",
        "brand": "FunTime",
        "price": 1299,
        "discountPrice": 899,
        "rating": 4.4,
        "reviewCount": 75,
        "images": [
            "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=500&q=80",
            "https://images.unsplash.com/photo-1611195974226-a6a9be9dd763?w=500&q=80"
        ],
        "description": "Eco-friendly wooden board game for family play.",
        "specs": [
            "Material: Eco-friendly Wood",
            "Players: 2-4 Players",
            "Age Group: Ages 6+"
        ],
        "stock": 110
    },
    {
        "id": "p_toys_3",
        "name": "Interactive Coding Robot",
        "category": "Toys",
        "subcategory": "Educational",
        "brand": "TechPlay",
        "price": 4999,
        "discountPrice": 3499,
        "rating": 4.8,
        "reviewCount": 130,
        "images": [
            "https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=500&q=80",
            "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=500&q=80"
        ],
        "description": "STEM educational coding robot for kids. Teaches basic programming concepts.",
        "specs": [
            "Educational: STEM Learning",
            "Control: App Controlled",
            "Power: Rechargeable Battery"
        ],
        "stock": 25
    },
    {
        "id": "p_beauty_2",
        "name": "Matte Liquid Lipstick Set",
        "category": "Beauty",
        "subcategory": "Makeup",
        "brand": "Glamour",
        "price": 1499,
        "discountPrice": 999,
        "rating": 4.5,
        "reviewCount": 480,
        "images": [
            "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&q=80",
            "https://images.unsplash.com/photo-1617897903246-719242758050?w=500&q=80"
        ],
        "description": "Matte liquid lipsticks, smudge-proof and long lasting.",
        "specs": [
            "Duration: Long-lasting 12h",
            "Finish: Smudge-proof Matte",
            "Quantity: Pack of 4 shades"
        ],
        "stock": 95
    },
    {
        "id": "p_beauty_3",
        "name": "Organic Lavender Fragrance (50ml)",
        "category": "Beauty",
        "subcategory": "Fragrance",
        "brand": "PureAroma",
        "price": 2499,
        "discountPrice": 1799,
        "rating": 4.3,
        "reviewCount": 90,
        "images": [
            "https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&q=80",
            "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=500&q=80"
        ],
        "description": "Natural lavender essential oil fragrance for all day freshness.",
        "specs": [
            "Ingredients: 100% Natural Oils",
            "Scent: Long-lasting Fragrance",
            "Size: Travel Friendly (50ml)"
        ],
        "stock": 50
    },
    {
        "id": "p_books_2",
        "name": "Thinking, Fast and Slow",
        "category": "Books",
        "subcategory": "Non-Fiction",
        "brand": "Penguin",
        "price": 499,
        "discountPrice": 399,
        "rating": 4.7,
        "reviewCount": 4100,
        "images": [
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80",
            "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=500&q=80"
        ],
        "description": "Explores the mind's two systems of thought by Nobel laureate Daniel Kahneman.",
        "specs": [
            "Format: Paperback",
            "Author: Daniel Kahneman",
            "Genre: Psychology / Economics"
        ],
        "stock": 350
    },
    {
        "id": "p_books_3",
        "name": "The Hobbit",
        "category": "Books",
        "subcategory": "Fiction",
        "brand": "HarperCollins",
        "price": 399,
        "discountPrice": 299,
        "rating": 4.9,
        "reviewCount": 6200,
        "images": [
            "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=500&q=80",
            "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?w=500&q=80"
        ],
        "description": "The classic fantasy adventure by J.R.R. Tolkien.",
        "specs": [
            "Format: Paperback",
            "Author: J.R.R. Tolkien",
            "Genre: Fantasy / Fiction"
        ],
        "stock": 180
    },
    {
        "id": "p_beverages_2",
        "name": "Premium Green Tea Bags (100 Bags)",
        "category": "Beverages",
        "subcategory": "Tea & Coffee",
        "brand": "HerbInfuse",
        "price": 450,
        "discountPrice": 399,
        "rating": 4.5,
        "reviewCount": 540,
        "images": [
            "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=500&q=80",
            "https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?w=500&q=80"
        ],
        "description": "Refreshing green tea bags rich in antioxidants.",
        "specs": [
            "Type: 100% Organic",
            "Benefits: Rich in Antioxidants",
            "Quantity: 100 Tea Bags"
        ],
        "stock": 150
    },
    {
        "id": "p_beverages_3",
        "name": "Sparkling Apple Juice (750ml)",
        "category": "Beverages",
        "subcategory": "Juices",
        "brand": "NatureFizz",
        "price": 299,
        "discountPrice": 249,
        "rating": 4.4,
        "reviewCount": 110,
        "images": [
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=500&q=80",
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=500&q=80"
        ],
        "description": "Carbonated apple juice made from 100% real apples.",
        "specs": [
            "Ingredients: 100% Apple Juice",
            "Sweetener: No Added Sugar",
            "Packaging: Glass Bottle (750ml)"
        ],
        "stock": 85
    },
    {
        "id": "p_pet_2",
        "name": "Interactive Cat Toy Laser",
        "category": "Pet Care",
        "subcategory": "Pet Toys",
        "brand": "Purrfect",
        "price": 599,
        "discountPrice": 399,
        "rating": 4.2,
        "reviewCount": 230,
        "images": [
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=500&q=80",
            "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=500&q=80"
        ],
        "description": "Automatic rotating red laser toy to keep cats active and engaged.",
        "specs": [
            "Features: Automatic Rotation",
            "Laser: Safe Red Laser Class 1",
            "Power: Battery Operated"
        ],
        "stock": 140
    },
    {
        "id": "p_pet_3",
        "name": "Premium Cat Grooming Brush",
        "category": "Pet Care",
        "subcategory": "Grooming",
        "brand": "GroomPro",
        "price": 899,
        "discountPrice": 599,
        "rating": 4.6,
        "reviewCount": 165,
        "images": [
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=500&q=80",
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=500&q=80"
        ],
        "description": "Self-cleaning slicker brush for cats and small dogs.",
        "specs": [
            "Features: Self-cleaning Brush",
            "Material: Soft Bristles",
            "Handle: Ergonomic Grip"
        ],
        "stock": 115
    },
    {
        "id": "p_auto_2",
        "name": "Portable Digital Tire Inflator",
        "category": "Automotive",
        "subcategory": "Maintenance",
        "brand": "AutoDrive",
        "price": 2499,
        "discountPrice": 1799,
        "rating": 4.5,
        "reviewCount": 310,
        "images": [
            "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=500&q=80",
            "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=500&q=80"
        ],
        "description": "Portable air pump with auto shutoff and led light.",
        "specs": [
            "Power: 12V DC Car Adapter",
            "Features: Automatic Shut-off",
            "Display: Digital LED Screen"
        ],
        "stock": 60
    },
    {
        "id": "p_auto_3",
        "name": "Premium Waterproof Car Cover",
        "category": "Automotive",
        "subcategory": "Car Accessories",
        "brand": "ShieldCar",
        "price": 1999,
        "discountPrice": 1299,
        "rating": 4.1,
        "reviewCount": 85,
        "images": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=500&q=80",
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=500&q=80"
        ],
        "description": "All weather outdoor car cover. Scratch and dust proof.",
        "specs": [
            "Material: Waterproof Fabric",
            "Features: UV Protection",
            "Style: Elastic Hem Fit"
        ],
        "stock": 45
    },
    {
        "id": "p_iphone13",
        "name": "Apple iPhone 13 (128GB) - Midnight",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "price": 59900,
        "discountPrice": 47999,
        "rating": 4.8,
        "reviewCount": 14200,
        "images": [
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80",
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&q=80"
        ],
        "description": "Apple iPhone 13 with Super Retina XDR display, A15 Bionic chip, cinematic mode in 1080p at 30 fps, and all-day battery life.",
        "specs": [
            "Display: 6.1-inch Super Retina XDR OLED",
            "Chipset: A15 Bionic with 4-core GPU",
            "Camera: Dual 12MP (Wide + Ultra Wide)",
            "Storage: 128GB NVMe",
            "Battery: Up to 19 hours video playback"
        ],
        "stock": 45
    },
    {
        "id": "p_iphone15",
        "name": "Apple iPhone 15 (128GB) - Pink",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "price": 79900,
        "discountPrice": 69999,
        "rating": 4.8,
        "reviewCount": 8950,
        "images": [
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&q=80",
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80"
        ],
        "description": "iPhone 15 brings you Dynamic Island, a 48MP Main camera with 2x Telephoto, color-infused glass design, and USB-C connectivity.",
        "specs": [
            "Display: 6.1-inch Super Retina XDR with Dynamic Island",
            "Chipset: A16 Bionic with 5-core GPU",
            "Camera: 48MP Main + 12MP Ultra Wide with 2x Telephoto",
            "Connector: USB-C Universal Port",
            "Durability: Ceramic Shield front, Aerospace aluminum"
        ],
        "stock": 60
    },
    {
        "id": "p_iphone15pro",
        "name": "Apple iPhone 15 Pro (256GB) - Natural Titanium",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "price": 134900,
        "discountPrice": 124999,
        "rating": 4.9,
        "reviewCount": 6320,
        "images": [
            "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&q=80",
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80"
        ],
        "description": "Forged in Grade 5 titanium with groundbreaking A17 Pro chip, customizable Action button, and pro camera system with 3x optical zoom.",
        "specs": [
            "Build: Aerospace-grade Natural Titanium",
            "Chipset: A17 Pro (3nm architecture, Hardware Ray Tracing)",
            "Display: 6.1-inch 120Hz ProMotion Super Retina XDR",
            "Camera: 48MP Pro System with 3x Telephoto",
            "Customization: Action Button"
        ],
        "stock": 35
    },
    {
        "id": "p_iphone16",
        "name": "Apple iPhone 16 (128GB) - Ultramarine Blue",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "price": 79900,
        "discountPrice": 75900,
        "rating": 4.9,
        "reviewCount": 3840,
        "images": [
            "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=500&q=80",
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80"
        ],
        "description": "All-new iPhone 16 featuring Camera Control button, Apple Intelligence ready A18 chip, 48MP Fusion camera with spatial photo and video capture.",
        "specs": [
            "Chipset: Apple A18 Chip with 16-core Neural Engine",
            "Camera Control: Dedicated tactile sensor button",
            "Camera: 48MP 2-in-1 Fusion Camera + Macro Photography",
            "Display: 6.1-inch Super Retina XDR 2000 nits peak brightness",
            "Intelligence: Built for Apple Intelligence AI"
        ],
        "stock": 50
    },
    {
        "id": "p_iphone16pro",
        "name": "Apple iPhone 16 Pro (256GB) - Desert Titanium",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "price": 119900,
        "discountPrice": 114900,
        "rating": 4.9,
        "reviewCount": 2910,
        "images": [
            "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&q=80",
            "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=500&q=80"
        ],
        "description": "iPhone 16 Pro with stunning Desert Titanium finish, 6.3-inch larger display, 5x Telephoto camera, 4K 120 fps Dolby Vision recording, and A18 Pro chip.",
        "specs": [
            "Display: 6.3-inch ProMotion 120Hz with ultra-thin borders",
            "Chipset: A18 Pro Chip with 6-core GPU",
            "Camera: 48MP Fusion + 48MP Ultra Wide + 5x Telephoto",
            "Video: 4K 120 fps ProRes Dolby Vision",
            "Microphones: Studio-quality 4-mic array with Audio Mix"
        ],
        "stock": 30
    },
    {
        "id": "p_iphone16promax",
        "name": "Apple iPhone 16 Pro Max (512GB) - Natural Titanium",
        "category": "Mobiles",
        "subcategory": "iPhones",
        "brand": "Apple",
        "price": 164900,
        "discountPrice": 156900,
        "rating": 5,
        "reviewCount": 4120,
        "images": [
            "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&q=80",
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80"
        ],
        "description": "The ultimate flagship: iPhone 16 Pro Max with enormous 6.9-inch display, best battery life in iPhone history (up to 33 hours), 5x optical zoom and Camera Control.",
        "specs": [
            "Display: 6.9-inch Super Retina XDR OLED ProMotion",
            "Battery: Up to 33 hours video playback",
            "Storage: 512GB High-speed NVMe",
            "Chipset: A18 Pro 3nm Flagship",
            "Camera: 48MP Triple Pro System with 120mm focal length"
        ],
        "stock": 25
    },
    {
        "id": "p_iphone17promax",
        "name": "Apple iPhone 17 Pro Max (1TB) - Titanium Quantum Blue",
        "category": "Mobiles",
        "subcategory": "Flagship Phones",
        "brand": "Apple",
        "price": 189900,
        "discountPrice": 179900,
        "rating": 5,
        "reviewCount": 980,
        "images": [
            "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&q=80",
            "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&q=80"
        ],
        "description": "Next-Generation Flagship Preview: iPhone 17 Pro Max with 2nm Quantum A19 Pro Bionic, 10x Periscope Optical Zoom, and edge-to-edge Ceramic Titanium Glass.",
        "specs": [
            "Display: 6.9-inch Ultra XDR Anti-Reflective OLED",
            "Chipset: A19 Pro Quantum Architecture",
            "Storage: 1TB Ultra NVMe",
            "Camera: Triple 48MP with 10x Periscope Telephoto",
            "Special: Holographic AR FaceTime & Under-Display FaceID"
        ],
        "stock": 15
    },
    {
        "id": "p_nothing2",
        "name": "Nothing Phone (2) 5G (256GB) - Dark Grey",
        "category": "Mobiles",
        "subcategory": "Nothing Phones",
        "brand": "Nothing",
        "price": 49999,
        "discountPrice": 36999,
        "rating": 4.6,
        "reviewCount": 5420,
        "images": [
            "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&q=80",
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80"
        ],
        "description": "Iconic Glyph Interface 2.0 with customizable LED lighting patterns, Snapdragon 8+ Gen 1, dual 50MP Sony camera, and pure Nothing OS 2.5.",
        "specs": [
            "Display: 6.7-inch Flexible LTPO OLED 1-120Hz",
            "Processor: Qualcomm Snapdragon 8+ Gen 1 (4nm)",
            "Lighting: 33 individually addressable Glyph LED zones",
            "Camera: 50MP Sony IMX890 OIS + 50MP Ultra Wide",
            "Charging: 45W Fast Charging + 15W Wireless"
        ],
        "stock": 40
    },
    {
        "id": "p_nothing2a",
        "name": "Nothing Phone (2a) 5G (128GB) - Milk White",
        "category": "Mobiles",
        "subcategory": "Nothing Phones",
        "brand": "Nothing",
        "price": 25999,
        "discountPrice": 21999,
        "rating": 4.7,
        "reviewCount": 9800,
        "images": [
            "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=500&q=80",
            "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&q=80"
        ],
        "description": "Designed for pure power and style. Custom MediaTek Dimensity 7200 Pro, iconic transparent design with eyes camera module and Glyph lights.",
        "specs": [
            "Processor: MediaTek Dimensity 7200 Pro 5G",
            "Display: 6.7-inch AMOLED 120Hz (1300 nits)",
            "Battery: 5000 mAh all-day endurance",
            "Camera: Dual 50MP Rear with OIS + EIS",
            "OS: Clean Nothing OS with 3 years Android updates"
        ],
        "stock": 70
    },
    {
        "id": "p_nothing_cmf1",
        "name": "Nothing CMF Phone 1 5G (128GB) - Vibrant Orange",
        "category": "Mobiles",
        "subcategory": "Nothing Phones",
        "brand": "Nothing",
        "price": 19999,
        "discountPrice": 15999,
        "rating": 4.5,
        "reviewCount": 4210,
        "images": [
            "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500&q=80",
            "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&q=80"
        ],
        "description": "Unique modular interchangeable back cases with accessory mount point, Dimensity 7300 5G processor, and 50MP Sony camera.",
        "specs": [
            "Processor: MediaTek Dimensity 7300 5G",
            "Design: Swappable back covers & accessory wheel",
            "Display: 6.67-inch Super AMOLED 120Hz",
            "Camera: 50MP Sony Ultra-Sensing sensor",
            "Battery: 5000 mAh with 33W Fast Charge"
        ],
        "stock": 55
    },
    {
        "id": "p_samsung_s24u",
        "name": "Samsung Galaxy S24 Ultra 5G (256GB) - Titanium Gray",
        "category": "Mobiles",
        "subcategory": "Samsung Galaxy",
        "brand": "Samsung",
        "price": 134999,
        "discountPrice": 119999,
        "rating": 4.9,
        "reviewCount": 7850,
        "images": [
            "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&q=80",
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80"
        ],
        "description": "Galaxy AI powerhouse with 200MP camera, built-in S-Pen, flat Titanium frame, and Gorilla Armor anti-reflective glass.",
        "specs": [
            "Display: 6.8-inch Dynamic AMOLED 2X QHD+ 2600 nits",
            "AI Features: Circle to Search, Live Call Translate, Note Assist",
            "Camera: 200MP Main + 50MP 5x Periscope + 10MP 3x + 12MP UW",
            "Processor: Snapdragon 8 Gen 3 for Galaxy",
            "Stylus: Integrated S-Pen with Air Actions"
        ],
        "stock": 35,
        "badge": "topDeal"
    },
    {
        "id": "p_samsung_zfold5",
        "name": "Samsung Galaxy Z Fold 5 5G (512GB) - Phantom Black",
        "category": "Mobiles",
        "subcategory": "Samsung Galaxy",
        "brand": "Samsung",
        "price": 164999,
        "discountPrice": 142999,
        "rating": 4.8,
        "reviewCount": 3120,
        "images": [
            "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500&q=80",
            "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&q=80"
        ],
        "description": "Massive 7.6-inch folding display that fits in your pocket. Flex Hinge design with zero gap, Snapdragon 8 Gen 2, and PC-like multitasking.",
        "specs": [
            "Main Screen: 7.6-inch QXGA+ Dynamic AMOLED 2X 120Hz",
            "Cover Screen: 6.2-inch HD+ Dynamic AMOLED 2X",
            "Durability: Armor Aluminum frame & IPX8 water resistance",
            "Multitasking: 3-App Split Screen + Taskbar",
            "Camera: 50MP Triple Pro camera system"
        ],
        "stock": 20
    },
    {
        "id": "p_samsung_a55",
        "name": "Samsung Galaxy A55 5G (128GB) - Awesome Navy",
        "category": "Mobiles",
        "subcategory": "Samsung Galaxy",
        "brand": "Samsung",
        "price": 42999,
        "discountPrice": 36999,
        "rating": 4.6,
        "reviewCount": 6120,
        "images": [
            "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=500&q=80",
            "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&q=80"
        ],
        "description": "Premium metal frame smartphone with 50MP Nightography camera, Samsung Knox Vault security, and IP67 dust & water resistance.",
        "specs": [
            "Display: 6.6-inch FHD+ Super AMOLED 120Hz (1000 nits)",
            "Processor: Exynos 1480 with AMD Xclipse 530 GPU",
            "Security: Samsung Knox Vault EAL5+ certified",
            "Battery: 5000 mAh with 25W Fast Charging",
            "Build: Gorilla Glass Victus+ Front and Back"
        ],
        "stock": 50
    },
    {
        "id": "p_elec_macbook_m3",
        "name": "Apple MacBook Pro 14\" M3 Pro (18GB / 512GB SSD) - Space Black",
        "category": "Electronics",
        "subcategory": "Laptops",
        "brand": "Apple",
        "price": 199900,
        "discountPrice": 184900,
        "rating": 4.9,
        "reviewCount": 3150,
        "images": [
            "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80",
            "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500&q=80"
        ],
        "description": "Powered by M3 Pro chip with 11-core CPU and 14-core GPU. Liquid Retina XDR display with 1600 nits peak brightness and up to 18 hours battery.",
        "specs": [
            "Chip: Apple M3 Pro 11-core CPU, 14-core GPU",
            "Memory: 18GB Unified Memory",
            "Storage: 512GB PCIe Gen4 SSD",
            "Display: 14.2-inch Liquid Retina XDR (3024x1964) 120Hz ProMotion",
            "Ports: 3x Thunderbolt 4, HDMI, SDXC, MagSafe 3"
        ],
        "stock": 25
    },
    {
        "id": "p_elec_sony_xm5",
        "name": "Sony WH-1000XM5 Wireless Noise-Cancelling Headphones - Silver",
        "category": "Electronics",
        "subcategory": "Audio",
        "brand": "Sony",
        "price": 34990,
        "discountPrice": 27990,
        "rating": 4.8,
        "reviewCount": 8940,
        "images": [
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80",
            "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500&q=80"
        ],
        "description": "Industry-leading noise cancellation with 8 microphones and Auto NC Optimizer. High-Resolution Audio wireless and 30-hour battery life with quick charge.",
        "specs": [
            "Noise Cancellation: 8-mic system with V1 & QN1 processors",
            "Drivers: 30mm carbon fiber composite precision drivers",
            "Battery: 30 hours with ANC on (3 min charge = 3 hours)",
            "Connectivity: Bluetooth 5.2 with LDAC, Multipoint pairing",
            "Features: Speak-to-Chat, Wearing detection, Touch controls"
        ],
        "stock": 40,
        "badge": "topDeal"
    },
    {
        "id": "p_elec_ipad_air_m2",
        "name": "Apple iPad Air 11\" M2 (128GB Wi-Fi) - Space Gray",
        "category": "Electronics",
        "subcategory": "Wearables",
        "brand": "Apple",
        "price": 59900,
        "discountPrice": 54900,
        "rating": 4.8,
        "reviewCount": 4210,
        "images": [
            "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&q=80",
            "https://images.unsplash.com/photo-1561154464-82e9adf32764?w=500&q=80"
        ],
        "description": "Redesigned iPad Air turbocharged by Apple M2 chip. Brilliant Liquid Retina display, landscape 12MP front camera with Center Stage, and Apple Pencil Pro support.",
        "specs": [
            "Processor: Apple M2 chip with 8-core CPU, 9-core GPU",
            "Display: 11-inch Liquid Retina with True Tone & P3 wide color",
            "Accessories: Compatible with Apple Pencil Pro & Magic Keyboard",
            "Camera: 12MP Landscape Center Stage Front + 12MP Wide Rear",
            "Wireless: Wi-Fi 6E ultra-fast speeds"
        ],
        "stock": 35
    },
    {
        "id": "p_elec_apple_watch9",
        "name": "Apple Watch Series 9 GPS (45mm) - Midnight Aluminum",
        "category": "Electronics",
        "subcategory": "Wearables",
        "brand": "Apple",
        "price": 44900,
        "discountPrice": 39900,
        "rating": 4.9,
        "reviewCount": 6120,
        "images": [
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80",
            "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&q=80"
        ],
        "description": "S9 SiP chip with revolutionary Double Tap gesture, 2000-nit Always-On Retina display, advanced health sensors for ECG, SpO2, and sleep tracking.",
        "specs": [
            "Case: 45mm Midnight Aluminum with Sport Band",
            "Processor: S9 SiP with 4-core Neural Engine",
            "Gesture: Double Tap pinch gesture control",
            "Display: Edge-to-Edge Always-On Retina 2000 nits",
            "Health: ECG app, Blood Oxygen sensor, Temperature sensing"
        ],
        "stock": 45
    },
    {
        "id": "p_elec_dell_xps15",
        "name": "Dell XPS 15 9530 (Core i7 13th Gen / 16GB / 1TB SSD / RTX 4050 / 3.5K OLED)",
        "category": "Electronics",
        "subcategory": "Laptops",
        "brand": "Dell",
        "price": 189990,
        "discountPrice": 169990,
        "rating": 4.7,
        "reviewCount": 1820,
        "images": [
            "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80",
            "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&q=80"
        ],
        "description": "Masterwork laptop with machined aluminum chassis, carbon fiber palm rest, vibrant 3.5K OLED InfinityEdge touch display, and dedicated NVIDIA GeForce RTX graphics.",
        "specs": [
            "Processor: Intel Core i7-13700H (14 Cores, up to 5.0 GHz)",
            "Graphics: NVIDIA GeForce RTX 4050 6GB GDDR6",
            "Display: 15.6-inch 3.5K (3456x2160) OLED Touchscreen 400 nits",
            "Memory & SSD: 16GB DDR5 4800MHz + 1TB PCIe NVMe SSD",
            "Audio: Quad-speaker design with Waves Nx 3D Audio"
        ],
        "stock": 18
    },
    {
        "id": "p_elec_ps5_slim",
        "name": "Sony PlayStation 5 Slim Console (1TB SSD Edition)",
        "category": "Electronics",
        "subcategory": "Gaming",
        "brand": "Sony",
        "price": 54990,
        "discountPrice": 49990,
        "rating": 4.9,
        "reviewCount": 12800,
        "images": [
            "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=500&q=80",
            "https://images.unsplash.com/photo-1486401899868-0e435ed85128?w=500&q=80"
        ],
        "description": "Experience lightning-fast loading with ultra-high speed 1TB SSD, deeper immersion with DualSense haptic feedback, adaptive triggers, and 3D Audio gaming up to 120fps at 4K.",
        "specs": [
            "Storage: 1TB Custom NVMe High-Speed SSD",
            "Performance: Up to 120fps with 4K 120Hz output, Ray Tracing",
            "Controller: DualSense Wireless Controller included with Haptics",
            "Audio: Tempest 3D AudioTech engine",
            "Design: 30% smaller volume with sleek matte/gloss split covers"
        ],
        "stock": 30,
        "badge": "topDeal"
    },
    {
        "id": "p_elec_jbl_charge5",
        "name": "JBL Charge 5 Portable Waterproof Bluetooth Speaker - Squad Black",
        "category": "Electronics",
        "subcategory": "Audio",
        "brand": "JBL",
        "price": 18999,
        "discountPrice": 14499,
        "rating": 4.7,
        "reviewCount": 15400,
        "images": [
            "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=500&q=80",
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80"
        ],
        "description": "JBL Original Pro Sound with optimized long excursion driver, separate tweeter, and dual pumping bass radiators. 20 hours playtime with built-in powerbank.",
        "specs": [
            "Output: 40W RMS (30W Woofer + 10W Tweeter)",
            "Battery: 20 hours playtime (7500 mAh built-in powerbank)",
            "Durability: IP67 Waterproof and Dustproof",
            "PartyBoost: Pair multiple JBL PartyBoost speakers",
            "Connectivity: Bluetooth 5.1 wireless streaming"
        ],
        "stock": 65
    },
    {
        "id": "p_elec_logitech_mx3s",
        "name": "Logitech MX Master 3S Wireless Performance Mouse - Graphite",
        "category": "Electronics",
        "subcategory": "Accessories",
        "brand": "Logitech",
        "price": 10995,
        "discountPrice": 8495,
        "rating": 4.9,
        "reviewCount": 9430,
        "images": [
            "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&q=80",
            "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&q=80"
        ],
        "description": "Ergonomic master mouse with Quiet Click switches (90% noise reduction), 8K DPI track-on-glass sensor, and MagSpeed electromagnetic scroll wheel (1000 lines/sec).",
        "specs": [
            "Sensor: 8,000 DPI Darkfield sensor tracks on any surface including glass",
            "Clicks: Quiet Click technology with tactile feel",
            "Scroll Wheel: MagSpeed Electromagnetic SmartShift scrolling",
            "Connectivity: Bluetooth Low Energy + Logi Bolt USB Receiver",
            "Battery: 70 days on full charge (1 min charge = 3 hours use)"
        ],
        "stock": 50
    },
    {
        "id": "p_elec_canon_r50",
        "name": "Canon EOS R50 Mirrorless Camera with RF-S 18-45mm IS STM Lens Kit",
        "category": "Electronics",
        "subcategory": "Cameras",
        "brand": "Canon",
        "price": 68990,
        "discountPrice": 59990,
        "rating": 4.8,
        "reviewCount": 2180,
        "images": [
            "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80",
            "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500&q=80"
        ],
        "description": "Compact, lightweight mirrorless camera built for content creators and photographers. 24.2 Megapixel APS-C CMOS sensor with 6K oversampled uncropped 4K 30p video.",
        "specs": [
            "Sensor: 24.2 MP APS-C CMOS Sensor with DIGIC X Processor",
            "Autofocus: Dual Pixel CMOS AF II with Subject Detection (People, Animals, Vehicles)",
            "Video: 4K 30p uncropped oversampled from 6K, Full HD 120p slow-motion",
            "Screen: 3.0-inch 1.62M dot Vari-angle Touchscreen LCD",
            "Connectivity: UVC/UAC webcam streaming via USB-C, Wi-Fi & Bluetooth"
        ],
        "stock": 20
    },
    {
        "id": "p_elec_samsung_watch6",
        "name": "Samsung Galaxy Watch 6 Classic (47mm Bluetooth) - Black",
        "category": "Electronics",
        "subcategory": "Wearables",
        "brand": "Samsung",
        "price": 36999,
        "discountPrice": 29999,
        "rating": 4.7,
        "reviewCount": 4620,
        "images": [
            "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&q=80",
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80"
        ],
        "description": "Timeless style with physical rotating bezel, sapphire crystal glass, advanced sleep coaching, body composition BIA sensor, and personalized HR zone tracking.",
        "specs": [
            "Bezel: Precision Stainless Steel Physical Rotating Bezel",
            "Display: 1.5-inch Super AMOLED (480x480) with Sapphire Crystal",
            "Sensors: Samsung BioActive (Optical HR + Electrical Heart + BIA)",
            "OS: Wear OS Powered by Samsung with One UI 5 Watch",
            "Durability: 5ATM + IP68 water resistance & MIL-STD-810H"
        ],
        "stock": 40
    },
    {
        "id": "p_cricket_puma",
        "name": "Puma Spike 19.2 High Performance Cricket Shoes",
        "category": "Footwear",
        "subcategory": "Cricket Shoes",
        "brand": "Puma",
        "price": 6999,
        "discountPrice": 4799,
        "rating": 4.7,
        "reviewCount": 1150,
        "images": [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80",
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&q=80"
        ],
        "description": "Engineered for professional batsmen and bowlers with lightweight synthetic upper, reinforced toe cap protection, and customizable steel spike traction.",
        "specs": [
            "Sole: Lightweight TPU outsole with 11 metal spike configurations",
            "Upper: Breathable mesh with supportive synthetic overlays",
            "Cushioning: EVA midsole for shock absorption on pitch",
            "Closure: Secure lace-up with padded ankle collar"
        ],
        "stock": 45
    },
    {
        "id": "p_cricket_asics",
        "name": "ASICS Gel-Peake Cricket Spikes All-Rounder Shoes",
        "category": "Footwear",
        "subcategory": "Cricket Shoes",
        "brand": "ASICS",
        "price": 7499,
        "discountPrice": 5299,
        "rating": 4.8,
        "reviewCount": 1840,
        "images": [
            "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&q=80",
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80"
        ],
        "description": "Designed for all-rounder cricketers with rearfoot GEL technology cushioning to reduce impact shock during quick sprints and sharp turns in the outfield.",
        "specs": [
            "Cushioning: Rearfoot GEL technology shock dampening",
            "Spikes: Dimpled rubber studs and spike layout for turf grip",
            "Support: Reinforced toe box and midfoot stability wrap",
            "Weight: Lightweight 340g per shoe"
        ],
        "stock": 50
    },
    {
        "id": "p_cricket_adidas",
        "name": "Adidas Adipower Vector 20 Bowling Cricket Shoes",
        "category": "Footwear",
        "subcategory": "Cricket Shoes",
        "brand": "Adidas",
        "price": 10999,
        "discountPrice": 7999,
        "rating": 4.9,
        "reviewCount": 920,
        "images": [
            "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=500&q=80",
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80"
        ],
        "description": "Top-tier fast bowling cricket spike shoe with mid-cut ankle strap for lockdown support, bevelled heel for smooth landings, and 10-spike plate.",
        "specs": [
            "Ankle Support: Mid-cut construction with Boa/Velcro lockdown strap",
            "Outsole: Traxion 10-spike plate with replaceable metal pins",
            "Midsole: Bounce cushioning for responsive energy return",
            "Durability: TPU toe guard for bowler drag protection"
        ],
        "stock": 30
    },
    {
        "id": "p_cricket_payntr",
        "name": "Payntr Bodyline 225 Cricket Spikes",
        "category": "Footwear",
        "subcategory": "Cricket Shoes",
        "brand": "Payntr",
        "price": 8499,
        "discountPrice": 5999,
        "rating": 4.6,
        "reviewCount": 630,
        "images": [
            "https://images.unsplash.com/photo-1539185441755-769473a23570?w=500&q=80",
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80"
        ],
        "description": "Modern lightweight cricket spikes built for explosive acceleration between wickets and aggressive fielding. Seamless microfiber upper with anti-torsion shank.",
        "specs": [
            "Weight: Ultra-lightweight 310g",
            "Sole: Dual-density TPU sole plate with steel spikes",
            "Insole: Ortholite high-rebound cushioning",
            "Protection: High-frequency welded toe cap"
        ],
        "stock": 35
    },
    {
        "id": "p_cricket_graynicolls",
        "name": "Gray-Nicolls Velocity 4.0 Rubber Stud Cricket Shoes",
        "category": "Footwear",
        "subcategory": "Cricket Shoes",
        "brand": "Gray-Nicolls",
        "price": 4999,
        "discountPrice": 3499,
        "rating": 4.5,
        "reviewCount": 1420,
        "images": [
            "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&q=80",
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80"
        ],
        "description": "Multi-surface cricket shoe with durable multi-directional rubber studs, ideal for synthetic astro turf pitches and hard ground practice nets.",
        "specs": [
            "Outsole: Multi-directional rubber stud matrix",
            "Upper: Breathable PU mesh with reinforced heel counter",
            "Midsole: Phylon shock-absorbing core",
            "Best For: Astro turf, matting, and indoor net practice"
        ],
        "stock": 60
    },
    {
        "id": "p_foot_nike_mercurial",
        "name": "Nike Mercurial Superfly 9 Academy FG Football Boots",
        "category": "Footwear",
        "subcategory": "Football Shoes",
        "brand": "Nike",
        "price": 8995,
        "discountPrice": 6495,
        "rating": 4.9,
        "reviewCount": 3810,
        "images": [
            "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=500&q=80",
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80"
        ],
        "description": "Flyknit Dynamic Fit collar with responsive Zoom Air unit loaded directly into the outsole. Tri-star chevron studs provide multidirectional traction for explosive cuts.",
        "specs": [
            "Collar: Dynamic Fit stretchy Flyknit ankle sleeve",
            "Cushioning: 3/4 length Zoom Air unit in outsole plate",
            "Upper: NikeSkin textured upper for high-speed ball control",
            "Ground: Firm Ground (FG) natural grass pitches"
        ],
        "stock": 40
    },
    {
        "id": "p_foot_adidas_predator",
        "name": "Adidas Predator Elite FG Football Boots - Core Black",
        "category": "Footwear",
        "subcategory": "Football Shoes",
        "brand": "Adidas",
        "price": 12999,
        "discountPrice": 9999,
        "rating": 4.9,
        "reviewCount": 2490,
        "images": [
            "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=500&q=80",
            "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=500&q=80"
        ],
        "description": "Precision shooting boot with Strikeskin rubber grip fins on the strike zone, HybridTouch 2.0 synthetic suede upper, and Controlframe 2.0 stability plate.",
        "specs": [
            "Strike Zone: Strikeskin 3D textured rubber fins for curve & spin",
            "Upper: HybridTouch 2.0 synthetic suede",
            "Soleplate: Controlframe 2.0 full-length tooling with external heel counter",
            "Fit: Foldover tongue with elasticated anchor strap"
        ],
        "stock": 30
    },
    {
        "id": "p_foot_puma_future",
        "name": "Puma Future 7 Ultimate FG/AG Football Boots",
        "category": "Footwear",
        "subcategory": "Football Shoes",
        "brand": "Puma",
        "price": 11999,
        "discountPrice": 8499,
        "rating": 4.8,
        "reviewCount": 1780,
        "images": [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80",
            "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=500&q=80"
        ],
        "description": "Playmaker boot re-engineered with FUZIONFIT360 dual-mesh upper and PWRTAPE targeted support for freedom of movement and laser-accurate dribbling.",
        "specs": [
            "Upper: FUZIONFIT360 adaptive stretch mesh with PWRTAPE",
            "Texturing: 3D texturing at key ball contact zones",
            "Soleplate: Dynamic Motion System dual-density outsole",
            "Versatility: Suitable for both Firm Ground (FG) and Artificial Grass (AG)"
        ],
        "stock": 35
    },
    {
        "id": "p_foot_nike_phantom",
        "name": "Nike Phantom GX 2 Elite FG Football Cleats",
        "category": "Footwear",
        "subcategory": "Football Shoes",
        "brand": "Nike",
        "price": 14995,
        "discountPrice": 11495,
        "rating": 4.8,
        "reviewCount": 1420,
        "images": [
            "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=500&q=80",
            "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&q=80"
        ],
        "description": "Built for deadlier playmakers with revolutionary Nike Gripknit sticky material covering the striking area of the boot for pristine touch in wet and dry conditions.",
        "specs": [
            "Material: Revolutionary Nike Gripknit all-weather touch zone",
            "Traction: Nike Cyclone 360 rotational agility plate",
            "Lacing: Asymmetric lacing system for expanded strike surface",
            "Weight: Ultra-responsive 205g match boot"
        ],
        "stock": 25
    },
    {
        "id": "p_foot_mizuno_morelia",
        "name": "Mizuno Morelia Neo IV Beta Made In Japan Football Boots",
        "category": "Footwear",
        "subcategory": "Football Shoes",
        "brand": "Mizuno",
        "price": 16999,
        "discountPrice": 13999,
        "rating": 5,
        "reviewCount": 870,
        "images": [
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&q=80",
            "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=500&q=80"
        ],
        "description": "Handcrafted in Japan with supreme Grade 1 Kangaroo Leather, ultralight woven knit collar, and graded nylon soleplate for the softest ball feel in football.",
        "specs": [
            "Craftsmanship: Handcrafted in Japan with 24-hour lasting process",
            "Leather: Finest Scotchguard K-Leather vamp",
            "Collar: Barefoot Knit mesh around the ankle",
            "Weight: Featherlight 190g per boot"
        ],
        "stock": 20
    },
    {
        "id": "p_toy_lego_shuttle",
        "name": "LEGO Icons NASA Space Shuttle Discovery (10283 Model Kit)",
        "category": "Toys",
        "subcategory": "Building Sets",
        "brand": "LEGO",
        "price": 19999,
        "discountPrice": 16999,
        "rating": 4.9,
        "reviewCount": 3410,
        "images": [
            "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=500&q=80",
            "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=500&q=80"
        ],
        "description": "Authentic 2,354-piece LEGO build of the iconic Space Shuttle Discovery and deployable Hubble Space Telescope with movable solar panels and aperture door.",
        "specs": [
            "Pieces: 2,354 building bricks",
            "Features: Opening payload bay, functional landing gear, elevons, robotic arm",
            "Includes: Hubble Space Telescope + 2 display stands with information plaques",
            "Dimensions: Over 21 cm high, 54 cm long, and 34 cm wide"
        ],
        "stock": 25
    },
    {
        "id": "p_toy_hotwheels_10pack",
        "name": "Hot Wheels 10-Car Diecast Collectors Gift Pack",
        "category": "Toys",
        "subcategory": "Blasters & Vehicles",
        "brand": "Hot Wheels",
        "price": 1499,
        "discountPrice": 1099,
        "rating": 4.8,
        "reviewCount": 11200,
        "images": [
            "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=500&q=80",
            "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=500&q=80"
        ],
        "description": "Set of 10 genuine 1:64 scale Hot Wheels die-cast sports cars, supercars, and muscle cars with authentic details and realistic decals.",
        "specs": [
            "Scale: 1:64 die-cast metal body vehicles",
            "Count: 10 assorted authentic racing and street vehicles",
            "Safety: Non-toxic child-safe paint and smooth roll wheels",
            "Compatibility: Works on all Hot Wheels track sets"
        ],
        "stock": 80
    },
    {
        "id": "p_toy_barbie_dreamhouse",
        "name": "Barbie Dreamhouse 3-Story 75+ Piece Doll Playset",
        "category": "Toys",
        "subcategory": "Dolls & Playsets",
        "brand": "Barbie",
        "price": 17999,
        "discountPrice": 13999,
        "rating": 4.8,
        "reviewCount": 4210,
        "images": [
            "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&q=80",
            "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=500&q=80"
        ],
        "description": "3.5-foot tall and 3-foot wide Dreamhouse featuring 10 indoor and outdoor play areas, customizable pool party slide, working elevator, and light/sound effects.",
        "specs": [
            "Areas: 10 play zones (Kitchen, Living Room, Bedroom, Balcony, Pool, Slide)",
            "Accessories: 75+ pieces including transforming furniture and puppy pet",
            "Interactive: Integrated sound effects (cooking, toilet flush, party music) and LED lights",
            "Size: 43 inches tall x 41 inches wide"
        ],
        "stock": 20
    },
    {
        "id": "p_toy_nerf_commander",
        "name": "Nerf Elite 2.0 Commander RD-6 Motorized Blaster",
        "category": "Toys",
        "subcategory": "Blasters & Vehicles",
        "brand": "Nerf",
        "price": 1999,
        "discountPrice": 1399,
        "rating": 4.7,
        "reviewCount": 8650,
        "images": [
            "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500&q=80",
            "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=500&q=80"
        ],
        "description": "Customizable blaster with 3 tactical rails, barrel attachment point, and stock attachment point. 6-dart rotating drum fires darts up to 90 feet (27 meters).",
        "specs": [
            "Drum: 6-dart rotating drum with slam-fire action",
            "Darts Included: 12 Official Nerf Elite foam darts",
            "Customization: 3 tactical rails + stock & barrel attachment points",
            "Range: Fires darts up to 90 feet (27m)"
        ],
        "stock": 60
    },
    {
        "id": "p_toy_playdoh_deluxe",
        "name": "Play-Doh Kitchen Creations Ultimate Chef Deluxe Set",
        "category": "Toys",
        "subcategory": "Educational",
        "brand": "Play-Doh",
        "price": 2499,
        "discountPrice": 1799,
        "rating": 4.6,
        "reviewCount": 5120,
        "images": [
            "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=500&q=80",
            "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=500&q=80"
        ],
        "description": "Inspire creative culinary fun with toy electronic stovetop that makes real sizzling sounds, 40+ cutter and stamper tools, and 10 colorful Play-Doh cans.",
        "specs": [
            "Cans: 10 cans of non-toxic Play-Doh modeling compound",
            "Electronic Stovetop: Plays realistic sizzling and bubbling sounds",
            "Tools: 40+ piece accessories including skillet, saucepan, waffle maker, cutters",
            "Age: Safe for kids 3 years and up"
        ],
        "stock": 50
    },
    {
        "id": "p_beauty_neutrogena_sunscreen",
        "name": "Neutrogena Ultra Sheer Dry-Touch Sunscreen SPF 50+ (88ml)",
        "category": "Beauty",
        "subcategory": "Sunscreens",
        "brand": "Neutrogena",
        "price": 675,
        "discountPrice": 540,
        "rating": 4.8,
        "reviewCount": 18900,
        "images": [
            "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80",
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80"
        ],
        "description": "Broad spectrum UVA/UVB protection powered by Helioplex technology. Ultra-light, non-shiny, oil-free matte finish that absorbs quickly without white cast.",
        "specs": [
            "SPF Rating: Broad Spectrum SPF 50+ PA++++",
            "Technology: Helioplex UVA/UVB defense",
            "Finish: Dry-Touch matte, non-greasy, non-comedogenic",
            "Water Resistance: Water and sweat resistant up to 80 minutes"
        ],
        "stock": 100,
        "badge": "topDeal"
    },
    {
        "id": "p_beauty_cerave_moisturizer",
        "name": "CeraVe Daily Moisturizing Lotion with Ceramides & Hyaluronic Acid (236ml)",
        "category": "Beauty",
        "subcategory": "Moisturizers",
        "brand": "CeraVe",
        "price": 1250,
        "discountPrice": 999,
        "rating": 4.9,
        "reviewCount": 22400,
        "images": [
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80",
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80"
        ],
        "description": "Dermatologist-developed lightweight oil-free moisturizer formulated with 3 essential ceramides (1, 3, 6-II) and MVE Delivery Technology for 24-hour hydration.",
        "specs": [
            "Key Ingredients: 3 Essential Ceramides + Hyaluronic Acid",
            "Hydration: MVE continuous release technology 24hr moisture",
            "Skin Types: Suitable for Normal to Dry, Sensitive skin",
            "Formula: Fragrance-free, hypoallergenic, non-comedogenic"
        ],
        "stock": 85
    },
    {
        "id": "p_beauty_cetaphil_facewash",
        "name": "Cetaphil Gentle Skin Cleanser & Daily Face Wash (250ml)",
        "category": "Beauty",
        "subcategory": "Face Wash & Cleansers",
        "brand": "Cetaphil",
        "price": 599,
        "discountPrice": 489,
        "rating": 4.8,
        "reviewCount": 26800,
        "images": [
            "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80",
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80"
        ],
        "description": "Creamy non-foaming hydrating cleanser infused with Niacinamide (Vitamin B3), Panthenol (Pro-Vitamin B5) and Hydrating Glycerin to preserve the skin barrier.",
        "specs": [
            "Key Actives: Niacinamide, Panthenol, Glycerin",
            "Texture: Soap-free creamy lotion texture",
            "Defense: Protects against 5 signs of skin sensitivity",
            "Usage: Can be used with or without water"
        ],
        "stock": 110
    },
    {
        "id": "p_beauty_minimalist_serum",
        "name": "Minimalist 10% Niacinamide Face Serum with Zinc & EUK 134 (30ml)",
        "category": "Beauty",
        "subcategory": "Serums & Treatments",
        "brand": "Minimalist",
        "price": 599,
        "discountPrice": 499,
        "rating": 4.7,
        "reviewCount": 16400,
        "images": [
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80",
            "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80"
        ],
        "description": "Nourishing daily serum to fade acne scars, control sebum production, reduce open pore appearance, and strengthen the epidermal skin barrier.",
        "specs": [
            "Active: 10% Pure Niacinamide (Vitamin B3) + 1% Zinc PCA",
            "Antioxidant: EUK-134 for free radical scavenging",
            "Benefits: Fades dark spots, balances excess oil, shrinks pores",
            "Clean Beauty: Fragrance-free, Silicone-free, Paraben-free"
        ],
        "stock": 90
    },
    {
        "id": "p_beauty_ordinary_ha",
        "name": "The Ordinary Hyaluronic Acid 2% + B5 Hydrating Serum (30ml)",
        "category": "Beauty",
        "subcategory": "Serums & Treatments",
        "brand": "The Ordinary",
        "price": 850,
        "discountPrice": 720,
        "rating": 4.8,
        "reviewCount": 19800,
        "images": [
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80",
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80"
        ],
        "description": "Multi-depth hydration formula combining low-, medium-, and high-molecular-weight Hyaluronic Acid molecules with Pro-Vitamin B5 for plump, supple skin.",
        "specs": [
            "Actives: Multi-Molecular Hyaluronic Acid 2% + Pro-Vitamin B5",
            "Benefit: Deep skin hydration, plumps fine dehydration lines",
            "Formula: Water-based, alcohol-free, oil-free, vegan",
            "How to use: Apply few drops to face morning and night before creams"
        ],
        "stock": 75
    },
    {
        "id": "p_book_atomic_habits",
        "name": "Atomic Habits: An Easy & Proven Way to Build Good Habits & Break Bad Ones",
        "category": "Books",
        "subcategory": "Self-Help & Productivity",
        "brand": "James Clear",
        "price": 799,
        "discountPrice": 499,
        "rating": 4.9,
        "reviewCount": 45200,
        "images": [
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&q=80"
        ],
        "description": "World #1 bestseller by James Clear. A revolutionary system to get 1 percent better every day through tiny habit changes and actionable behavioral frameworks.",
        "specs": [
            "Author: James Clear",
            "Format: Paperback | 320 Pages",
            "Publisher: Random House Business",
            "Language: English"
        ],
        "stock": 120,
        "badge": "topDeal"
    },
    {
        "id": "p_book_psychology_money",
        "name": "The Psychology of Money: Timeless Lessons on Wealth, Greed, and Happiness",
        "category": "Books",
        "subcategory": "Finance & Investing",
        "brand": "Morgan Housel",
        "price": 499,
        "discountPrice": 329,
        "rating": 4.8,
        "reviewCount": 38100,
        "images": [
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&q=80",
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80"
        ],
        "description": "19 short stories exploring the strange ways people think about money and teaching how to make better financial decisions based on behavioral psychology.",
        "specs": [
            "Author: Morgan Housel",
            "Format: Paperback | 256 Pages",
            "Publisher: Harriman House",
            "Language: English"
        ],
        "stock": 95
    },
    {
        "id": "p_book_ikigai",
        "name": "Ikigai: The Japanese Secret to a Long and Happy Life",
        "category": "Books",
        "subcategory": "Self-Help & Productivity",
        "brand": "Héctor García",
        "price": 550,
        "discountPrice": 349,
        "rating": 4.7,
        "reviewCount": 29400,
        "images": [
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&q=80"
        ],
        "description": "Discover the art of Ikigai from the residents of Okinawa, the Japanese island where people live the longest, healthiest, and most joyful lives on earth.",
        "specs": [
            "Authors: Héctor García & Francesc Miralles",
            "Format: Hardcover | 208 Pages",
            "Publisher: Hutchinson",
            "Language: English"
        ],
        "stock": 80
    },
    {
        "id": "p_book_sapiens",
        "name": "Sapiens: A Brief History of Humankind",
        "category": "Books",
        "subcategory": "History & Science",
        "brand": "Yuval Noah Harari",
        "price": 699,
        "discountPrice": 449,
        "rating": 4.9,
        "reviewCount": 32100,
        "images": [
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&q=80",
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80"
        ],
        "description": "Yuval Noah Harari traces human history from the Stone Age to the Silicon Age, exploring how biology and history have defined what it means to be human.",
        "specs": [
            "Author: Yuval Noah Harari",
            "Format: Paperback | 464 Pages",
            "Publisher: Vintage",
            "Genre: Global History & Anthropology"
        ],
        "stock": 70
    },
    {
        "id": "p_book_deep_work",
        "name": "Deep Work: Rules for Focused Success in a Distracted World",
        "category": "Books",
        "subcategory": "Self-Help & Productivity",
        "brand": "Cal Newport",
        "price": 599,
        "discountPrice": 399,
        "rating": 4.8,
        "reviewCount": 21800,
        "images": [
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&q=80",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&q=80"
        ],
        "description": "Professor Cal Newport makes the case for cultivating deep, distraction-free concentration to master complicated information and produce better results in less time.",
        "specs": [
            "Author: Cal Newport",
            "Format: Paperback | 304 Pages",
            "Publisher: Piatkus",
            "Language: English"
        ],
        "stock": 65
    },
    {
        "id": "p_fashion_girl_dress1",
        "name": "Girls Elegant Floral Flare Summer Party Dress - Pastel Pink",
        "category": "Fashion",
        "subcategory": "Girls Dresses",
        "brand": "LittlePrincess",
        "price": 2199,
        "discountPrice": 1299,
        "rating": 4.8,
        "reviewCount": 1820,
        "images": [
            "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=500&q=80",
            "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&q=80"
        ],
        "description": "Charming flared party dress for girls with delicate floral prints, soft satin waist ribbon bow, and multi-layer breathable tulle flare.",
        "specs": [
            "Fabric: 100% Pure Cotton Lining with Soft Net Tulle",
            "Closure: Concealed back zipper",
            "Occasion: Birthday parties, festive gatherings, weddings",
            "Care: Gentle machine wash or hand wash"
        ],
        "stock": 60
    },
    {
        "id": "p_fashion_girl_anarkali",
        "name": "Girls Embroidered Festive Anarkali Kurti & Trouser Set - Golden Yellow",
        "category": "Fashion",
        "subcategory": "Girls Dresses",
        "brand": "EthnicVibes",
        "price": 2799,
        "discountPrice": 1699,
        "rating": 4.9,
        "reviewCount": 1240,
        "images": [
            "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500&q=80",
            "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=500&q=80"
        ],
        "description": "Traditional festive wear set for young girls with zari embroidery around the neckline, matching elasticated straight trousers, and sheer net dupatta.",
        "specs": [
            "Material: Chanderi Silk blend with soft cotton inner lining",
            "Set Includes: 1 Anarkali Flared Kurti + 1 Pant + 1 Dupatta",
            "Embroidery: Zari & sequin detailing",
            "Occasion: Diwali, Eid, weddings, and cultural festivals"
        ],
        "stock": 45
    },
    {
        "id": "p_fashion_girl_sundress",
        "name": "Girls Tiered Butterfly Print Cotton Sundress with Hairband",
        "category": "Fashion",
        "subcategory": "Girls Dresses",
        "brand": "TinyTrends",
        "price": 1499,
        "discountPrice": 899,
        "rating": 4.7,
        "reviewCount": 2150,
        "images": [
            "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=500&q=80",
            "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&q=80"
        ],
        "description": "Comfy daily wear cotton sundress featuring playful butterfly prints, tiered ruffled skirt, and a matching bow hairband.",
        "specs": [
            "Material: 100% Breathable Organic Cotton",
            "Sleeve: Flutter cap sleeves",
            "Includes: 1 Dress + 1 Matching Fabric Hairband",
            "Fit: Relaxed regular fit"
        ],
        "stock": 70
    },
    {
        "id": "p_fashion_boy_suit",
        "name": "Boys 3-Piece Formal Suit: Waistcoat, Shirt & Trousers - Royal Navy",
        "category": "Fashion",
        "subcategory": "Boys Dresses",
        "brand": "JuniorGent",
        "price": 3499,
        "discountPrice": 2299,
        "rating": 4.8,
        "reviewCount": 1640,
        "images": [
            "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500&q=80",
            "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=500&q=80"
        ],
        "description": "Sharp 3-piece formal party suit set for boys including tailored navy waistcoat, crisp white dress shirt, slim-fit formal trousers, and detachable bowtie.",
        "specs": [
            "Set: Waistcoat + Formal White Shirt + Trousers + Bowtie",
            "Fabric: Premium poly-viscose blend with wrinkle resistance",
            "Waistband: Adjustable internal elastic button waistband",
            "Occasion: Weddings, formal school events, parties"
        ],
        "stock": 40
    },
    {
        "id": "p_fashion_boy_dungaree",
        "name": "Boys Classic Denim Dungaree & Striped Polo T-Shirt Set",
        "category": "Fashion",
        "subcategory": "Boys Dresses",
        "brand": "TinyTrends",
        "price": 1999,
        "discountPrice": 1299,
        "rating": 4.7,
        "reviewCount": 2890,
        "images": [
            "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=500&q=80",
            "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500&q=80"
        ],
        "description": "Vintage stone-washed denim dungarees paired with a soft knit striped polo tee. Features adjustable metal buckle suspenders and multi functional pockets.",
        "specs": [
            "Dungaree: Soft washed cotton denim with adjustable shoulder straps",
            "T-Shirt: 100% combed cotton jersey",
            "Pockets: Kangaroo chest pocket and twin side pockets",
            "Care: Machine washable"
        ],
        "stock": 55
    },
    {
        "id": "p_fashion_boy_hoodie_set",
        "name": "Boys Fleece Graphic Pullover Hoodie & Jogger Tracksuit Set",
        "category": "Fashion",
        "subcategory": "Boys Dresses",
        "brand": "UrbanJunior",
        "price": 2299,
        "discountPrice": 1499,
        "rating": 4.8,
        "reviewCount": 3120,
        "images": [
            "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=500&q=80",
            "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&q=80"
        ],
        "description": "Cozy winter tracksuit set for boys made of ultra-soft brushed fleece. Features ribbed cuffs, drawstring waistband, and stylish athletic typography print.",
        "specs": [
            "Fabric: Heavyweight cotton-poly blend fleece",
            "Set: 1 Pullover Hoodie with kangaroo pocket + 1 Ribbed Jogger",
            "Waist: Elastic waistband with functional drawcord",
            "Comfort: Brushed inner lining for extra warmth"
        ],
        "stock": 65
    },
    {
        "id": "p_fashion_men_oxford_shirt",
        "name": "Men's Classic Slim-Fit 100% Oxford Cotton Formal Shirt - Sky Blue",
        "category": "Fashion",
        "subcategory": "Shirts & Pants",
        "brand": "Elegance",
        "price": 2499,
        "discountPrice": 1499,
        "rating": 4.8,
        "reviewCount": 6840,
        "images": [
            "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80",
            "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500&q=80"
        ],
        "description": "Impeccably tailored men's formal shirt crafted from 100% pure two-ply Oxford cotton with button-down collar, curved hem, and easy-iron finish.",
        "specs": [
            "Material: 100% Pure Long-Staple Oxford Cotton",
            "Fit: Tailored Slim Fit",
            "Collar: Stiffened spread button-down collar",
            "Finish: Wrinkle-resistant easy-iron treatment"
        ],
        "stock": 90
    },
    {
        "id": "p_fashion_men_chino_pants",
        "name": "Men's Premium Stretch Chino Flat-Front Trousers - Khaki Beige",
        "category": "Fashion",
        "subcategory": "Shirts & Pants",
        "brand": "UrbanStyle",
        "price": 2999,
        "discountPrice": 1799,
        "rating": 4.7,
        "reviewCount": 5420,
        "images": [
            "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&q=80",
            "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500&q=80"
        ],
        "description": "Versatile all-day chinos engineered with 4-way stretch twill cotton, hidden flex waistband, and welt back pockets for office to weekend ease.",
        "specs": [
            "Fabric: 98% Cotton, 2% Elastane Stretch Twill",
            "Fit: Modern Slim-Straight leg",
            "Features: Stain-repellent coating and reinforced pocket seams",
            "Closure: Zip fly with anchor button closure"
        ],
        "stock": 80
    },
    {
        "id": "p_fashion_women_kurta_set",
        "name": "Women's Pure Cotton Handblock Printed Straight Kurta & Pant Set",
        "category": "Fashion",
        "subcategory": "Women's Clothing",
        "brand": "EthnicVibes",
        "price": 3299,
        "discountPrice": 1899,
        "rating": 4.8,
        "reviewCount": 4210,
        "images": [
            "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500&q=80",
            "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&q=80"
        ],
        "description": "Authentic Jaipur handblock printed straight kurta paired with matching cropped cigarette pants and lace-trimmed neckline in breathable cambric cotton.",
        "specs": [
            "Fabric: 100% Cambric Pure Cotton",
            "Neckline: Sweetheart neck with delicate gota patti lace",
            "Pants: Elasticated back waist with deep side pockets",
            "Length: Calf-length kurta with side slits"
        ],
        "stock": 70,
        "badge": "topDeal"
    },
    {
        "id": "p_fashion_men_cargo_pants",
        "name": "Men's Tactical Utility Relaxed-Fit Cargo Pants - Army Green",
        "category": "Fashion",
        "subcategory": "Shirts & Pants",
        "brand": "Trekker",
        "price": 2799,
        "discountPrice": 1699,
        "rating": 4.6,
        "reviewCount": 3890,
        "images": [
            "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500&q=80",
            "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&q=80"
        ],
        "description": "Durable ripstop cargo trousers equipped with 6 functional snap-button flap pockets, articulated knees, and drawcord ankle cuffs for an adjustable taper.",
        "specs": [
            "Material: 100% Heavy-Duty Cotton Ripstop Fabric",
            "Pockets: 2 Front slant pockets, 2 cargo side pockets, 2 back flap pockets",
            "Fit: Relaxed outdoor utility fit with adjustable hem drawstrings",
            "Durability: Reinforced seat and knee panels"
        ],
        "stock": 75
    },
{
    "id": "p_macbookair_m3",
    "name": "Apple MacBook Air M3 (15-inch, 16GB RAM, 512GB SSD)",
    "category": "Electronics",
    "subcategory": "Laptops",
    "brand": "Apple",
    "price": 139900,
    "discountPrice": 129900,
    "rating": 4.9,
    "reviewCount": 142,
    "images": [
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80",
        "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=600&q=80"
    ],
    "description": "Incredibly thin and fast MacBook Air powered by the M3 chip. Features a brilliant 15.3-inch Liquid Retina display and up to 18 hours of battery life.",
    "specs": [
        "Processor: Apple M3 8-core CPU / 10-core GPU",
        "Memory: 16GB Unified Memory",
        "Storage: 512GB High-Speed SSD",
        "Display: 15.3-inch Liquid Retina display with True Tone",
        "Battery: Up to 18 Hours Battery Life"
    ],
    "stock": 14
},
{
    "id": "p_canon_eos_r10",
    "name": "Canon EOS R10 Mirrorless Camera with RF-S 18-45mm Lens",
    "category": "Electronics",
    "subcategory": "Cameras",
    "brand": "Canon",
    "price": 92995,
    "discountPrice": 84990,
    "rating": 4.7,
    "reviewCount": 68,
    "images": [
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80",
        "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&q=80"
    ],
    "description": "Lightweight APS-C mirrorless camera featuring 24.2 MP sensor, Dual Pixel CMOS AF II, and 4K 60p video capabilities.",
    "specs": [
        "Sensor: 24.2 Megapixel APS-C CMOS Sensor",
        "Processor: DIGIC X Image Processor",
        "Video: 4K 60p (cropped) & 4K 30p (oversampled 6K)",
        "Autofocus: Dual Pixel CMOS AF II with Vehicle & Pet detection",
        "Lens: RF-S 18-45mm f/4.5-6.3 IS STM Lens"
    ],
    "stock": 8
},
{
    "id": "p_gopro_hero12",
    "name": "GoPro HERO12 Black Waterproof Action Camera",
    "category": "Electronics",
    "subcategory": "Cameras",
    "brand": "GoPro",
    "price": 45000,
    "discountPrice": 37990,
    "rating": 4.6,
    "reviewCount": 210,
    "images": [
        "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&q=80"
    ],
    "description": "Unbelievable image quality with 5.3K video, HDR video & HyperSmooth 6.0 video stabilization. Rugged and waterproof to 33ft.",
    "specs": [
        "Video: 5.3K60, 4K120, 2.7K240",
        "Photo: 27 Megapixel Still Images",
        "Stabilization: HyperSmooth 6.0 with AutoBoost",
        "Waterproof: Up to 10m (33ft) without housing",
        "Battery: Enduro Rechargeable Battery included"
    ],
    "stock": 19
},
{
    "id": "p_ps5_slim",
    "name": "Sony PlayStation 5 Console (Slim Disc Edition)",
    "category": "Electronics",
    "subcategory": "Gaming",
    "brand": "Sony",
    "price": 54990,
    "discountPrice": 49990,
    "rating": 4.9,
    "reviewCount": 380,
    "images": [
        "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&q=80"
    ],
    "description": "Experience lightning-fast loading with an ultra-high speed SSD, deeper immersion with haptic feedback, adaptive triggers, and 3D Audio.",
    "specs": [
        "Storage: 1TB Ultra-Fast Custom PCIe 4.0 NVMe SSD",
        "Graphics: Custom AMD RDNA 2 GPU with Ray Tracing",
        "Optical Drive: Ultra HD Blu-ray Disc Drive",
        "Audio: Tempest 3D AudioTech",
        "Controller: DualSense Wireless Controller Included"
    ],
    "stock": 12
},
{
    "id": "p_xbox_series_x",
    "name": "Microsoft Xbox Series X 1TB Gaming Console",
    "category": "Electronics",
    "subcategory": "Gaming",
    "brand": "Microsoft",
    "price": 55990,
    "discountPrice": 47990,
    "rating": 4.8,
    "reviewCount": 195,
    "images": [
        "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=600&q=80"
    ],
    "description": "The fastest, most powerful Xbox ever. Play thousands of titles from four generations of consoles with Quick Resume.",
    "specs": [
        "Performance: 12 Teraflops of Processing Power",
        "Storage: 1TB Custom NVMe SSD",
        "Resolution: True 4K Gaming up to 120 FPS",
        "Features: Xbox Velocity Architecture & Quick Resume"
    ],
    "stock": 9
},
{
    "id": "p_logitech_mx_master",
    "name": "Logitech MX Master 3S Performance Wireless Mouse",
    "category": "Electronics",
    "subcategory": "Accessories",
    "brand": "Logitech",
    "price": 10995,
    "discountPrice": 8995,
    "rating": 4.8,
    "reviewCount": 420,
    "images": [
        "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&q=80"
    ],
    "description": "An iconic precision mouse redesigned with Quiet Clicks and 8K DPI tracking for glass and any surface.",
    "specs": [
        "Sensor: 8000 DPI Darkfield High Precision Sensor",
        "Clicks: Quiet Clicks (90% Noise Reduction)",
        "Scroll Wheel: MagSpeed Electromagnetic Scrolling",
        "Connectivity: Bluetooth Low Energy & Logi Bolt Receiver",
        "Battery: Up to 70 days on a full charge"
    ],
    "stock": 25
},
{
    "id": "p_anker_powerbank",
    "name": "Anker 335 Power Bank (PowerCore 20K 20W Fast Charging)",
    "category": "Electronics",
    "subcategory": "Accessories",
    "brand": "Anker",
    "price": 4999,
    "discountPrice": 3499,
    "rating": 4.6,
    "reviewCount": 310,
    "images": [
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80"
    ],
    "description": "Massive 20,000mAh capacity provides over 4 full charges for iPhone and Samsung Galaxy with 20W PowerIQ fast charging.",
    "specs": [
        "Capacity: 20,000mAh Lithium-Polymer",
        "Output: 20W USB-C Power Delivery + 2x USB-A",
        "Protection: MultiProtect Safety System",
        "Weight: 430g Ultra-Portable Design"
    ],
    "stock": 40
},
{
    "id": "p_xiaomi14ultra",
    "name": "Xiaomi 14 Ultra 5G (16GB RAM, 512GB Storage, Leica Optics)",
    "category": "Mobiles",
    "subcategory": "Flagship Phones",
    "brand": "Xiaomi",
    "price": 119999,
    "discountPrice": 99999,
    "rating": 4.8,
    "reviewCount": 85,
    "images": [
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&q=80"
    ],
    "description": "Co-engineered with Leica. Quad 50MP camera system with stepless variable aperture, Snapdragon 8 Gen 3, and 90W HyperCharge.",
    "specs": [
        "Processor: Snapdragon 8 Gen 3 (4nm)",
        "Camera: Quad 50MP Leica Vario-Summilux Optics",
        "Display: 6.73-inch WQHD+ 120Hz LTPO AMOLED",
        "Battery: 5000mAh with 90W Wired / 80W Wireless Charging"
    ],
    "stock": 10
},
{
    "id": "p_pixel8pro",
    "name": "Google Pixel 8 Pro 5G (12GB RAM, 256GB Storage, Obsidian)",
    "category": "Mobiles",
    "subcategory": "Flagship Phones",
    "brand": "Google",
    "price": 106999,
    "discountPrice": 93999,
    "rating": 4.7,
    "reviewCount": 140,
    "images": [
        "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80"
    ],
    "description": "Google Tensor G3 chip with Google AI features, pro camera control, temperature sensor, and 7 years of OS updates.",
    "specs": [
        "Processor: Google Tensor G3 with Titan M2 Security",
        "Display: 6.7-inch Super Actua LTPO OLED 120Hz",
        "Camera: 50MP Main + 48MP Ultra-wide + 48MP 5x Telephoto",
        "Software: Android 14 with 7 Years OS Updates"
    ],
    "stock": 15
},
{
    "id": "p_spigen_iphone_case",
    "name": "Spigen Ultra Hybrid Back Cover Case for iPhone 15 Pro",
    "category": "Mobiles",
    "subcategory": "Cases & Covers",
    "brand": "Spigen",
    "price": 1999,
    "discountPrice": 1299,
    "rating": 4.7,
    "reviewCount": 510,
    "images": [
        "https://images.unsplash.com/photo-1605464315542-bda3e2f4e605?w=600&q=80"
    ],
    "description": "Crystal clear back panel with Air Cushion Technology for military-grade drop protection.",
    "specs": [
        "Material: Polycarbonate Back + TPU Bumper",
        "Protection: Certified Military-Grade Air Cushion Tech",
        "Compatibility: Designed for Apple iPhone 15 Pro"
    ],
    "stock": 50
},
{
    "id": "p_spigen_samsung_case",
    "name": "Spigen Rugged Armor Case for Samsung Galaxy S24 Ultra",
    "category": "Mobiles",
    "subcategory": "Cases & Covers",
    "brand": "Spigen",
    "price": 1799,
    "discountPrice": 1199,
    "rating": 4.8,
    "reviewCount": 390,
    "images": [
        "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&q=80"
    ],
    "description": "Matte black finish with carbon fiber accents and tactile buttons for solid grip and protection.",
    "specs": [
        "Material: Flexible TPU with Carbon Fiber texture",
        "Features: Raised lips to protect screen and camera lens",
        "Compatibility: Samsung Galaxy S24 Ultra"
    ],
    "stock": 45
},
{
    "id": "p_ringke_fusion_case",
    "name": "Ringke Fusion Matte Clear Case for Nothing Phone (2)",
    "category": "Mobiles",
    "subcategory": "Cases & Covers",
    "brand": "Ringke",
    "price": 1599,
    "discountPrice": 999,
    "rating": 4.6,
    "reviewCount": 240,
    "images": [
        "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=600&q=80"
    ],
    "description": "Anti-fingerprint matte polycarbonate back case showing off the Glyph Interface with strap holes.",
    "specs": [
        "Material: Anti-glare Matte PC + Flexible TPU",
        "Special: Built-in QuikCatch lanyard holes",
        "Compatibility: Nothing Phone (2)"
    ],
    "stock": 35
},
{
    "id": "p_levis_501_jeans",
    "name": "Levi's Men's 501 Original Fit Straight Leg Jeans",
    "category": "Fashion",
    "subcategory": "Men's Clothing",
    "brand": "Levi's",
    "price": 4999,
    "discountPrice": 3499,
    "rating": 4.6,
    "reviewCount": 290,
    "images": [
        "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&q=80"
    ],
    "description": "The blue jean since 1873. Signature straight fit with classic button fly styling in 100% cotton denim.",
    "specs": [
        "Fit: Regular Fit through thigh, Straight leg opening",
        "Material: 100% Premium Cotton Denim",
        "Closure: Iconic Button Fly"
    ],
    "stock": 28
},
{
    "id": "p_uspa_polo_shirt",
    "name": "U.S. Polo Assn. Men's Solid Cotton Pique Polo T-Shirt",
    "category": "Fashion",
    "subcategory": "Men's Clothing",
    "brand": "U.S. Polo Assn.",
    "price": 2299,
    "discountPrice": 1499,
    "rating": 4.5,
    "reviewCount": 180,
    "images": [
        "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=600&q=80"
    ],
    "description": "Classic ribbed collar short sleeve polo crafted from breathable cotton pique fabric with brand logo embroidery.",
    "specs": [
        "Fabric: 100% Combed Cotton Pique",
        "Fit: Custom Fit",
        "Neck: Ribbed Polo Collar with 2-Button Placket"
    ],
    "stock": 32
},
{
    "id": "p_biba_anarkali_suit",
    "name": "Biba Women Printed Cotton Anarkali Kurta Set with Dupatta",
    "category": "Fashion",
    "subcategory": "Women's Clothing",
    "brand": "Biba",
    "price": 5999,
    "discountPrice": 3599,
    "rating": 4.7,
    "reviewCount": 125,
    "images": [
        "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&q=80"
    ],
    "description": "Elegant floral print cotton flared Anarkali kurta accompanied by matching pants and printed dupatta.",
    "specs": [
        "Set Includes: Anarkali Kurta, Pants & Chiffon Dupatta",
        "Fabric: 100% Soft Cotton",
        "Occasion: Festive & Ethnic Wear"
    ],
    "stock": 18
},
{
    "id": "p_mothercare_kids_set",
    "name": "Mothercare Unisex Cotton T-Shirt & Shorts Summer Outfit",
    "category": "Fashion",
    "subcategory": "Kids Fashion",
    "brand": "Mothercare",
    "price": 1799,
    "discountPrice": 1199,
    "rating": 4.8,
    "reviewCount": 95,
    "images": [
        "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=600&q=80"
    ],
    "description": "Ultra-soft organic cotton clothing set designed for active kids. Breathable, hypoallergenic, and gentle on sensitive skin.",
    "specs": [
        "Material: 100% Organic Bio-Washed Cotton",
        "Age Group: 2 to 6 Years",
        "Care: Machine Wash Warm"
    ],
    "stock": 25
},
{
    "id": "p_hopscotch_party_dress",
    "name": "Hopscotch Girls Embellished Floral Party Flare Dress",
    "category": "Fashion",
    "subcategory": "Kids Fashion",
    "brand": "Hopscotch",
    "price": 2499,
    "discountPrice": 1699,
    "rating": 4.6,
    "reviewCount": 110,
    "images": [
        "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=600&q=80"
    ],
    "description": "Stunning birthday party dress featuring tulle layers, waist bow, and comfortable inner cotton lining.",
    "specs": [
        "Fabric: Net & Satin with Pure Cotton Lining",
        "Closure: Concealed Back Zipper",
        "Style: Sleeveless Knee-Length Party Gown"
    ],
    "stock": 20
},
{
    "id": "p_gini_jony_denim",
    "name": "Gini & Jony Boys Washed Denim Jacket",
    "category": "Fashion",
    "subcategory": "Kids Fashion",
    "brand": "Gini & Jony",
    "price": 2999,
    "discountPrice": 1899,
    "rating": 4.7,
    "reviewCount": 75,
    "images": [
        "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80"
    ],
    "description": "Stylish indigo denim jacket with chest flap pockets, metal buttons, and light distressing.",
    "specs": [
        "Fabric: Cotton Stretch Denim",
        "Age Group: 6 to 12 Years",
        "Style: Buttoned Front Casual Jacket"
    ],
    "stock": 15
},
{
    "id": "p_wildcraft_backpack",
    "name": "Wildcraft Turnaround 35L Water-Resistant Laptop Backpack",
    "category": "Fashion",
    "subcategory": "Bags & Wallets",
    "brand": "Wildcraft",
    "price": 2999,
    "discountPrice": 1799,
    "rating": 4.6,
    "reviewCount": 340,
    "images": [
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80"
    ],
    "description": "Spacious 3-compartment daily backpack with padded 15.6-inch laptop sleeve and rain cover.",
    "specs": [
        "Capacity: 35 Liters",
        "Material: Heavy-Duty Water-Resistant Polyester",
        "Laptop Compartment: Fits up to 15.6-inch Laptop"
    ],
    "stock": 35
},
{
    "id": "p_hidesign_leather_wallet",
    "name": "Hidesign Genuine Leather RFID Blocking Bifold Wallet",
    "category": "Fashion",
    "subcategory": "Bags & Wallets",
    "brand": "Hidesign",
    "price": 2595,
    "discountPrice": 1899,
    "rating": 4.8,
    "reviewCount": 160,
    "images": [
        "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80"
    ],
    "description": "Handcrafted vegetable-tanned real leather wallet featuring 8 card slots, coin pocket, and RFID protection.",
    "specs": [
        "Material: 100% Full-Grain Vegetable Tanned Leather",
        "Security: Built-in RFID Shielding",
        "Compartments: 2 Currency slots, 8 Card slots, 1 Coin pocket"
    ],
    "stock": 22
},
{
    "id": "p_titan_octane_watch",
    "name": "Titan Octane Chronograph Black Dial Stainless Steel Watch",
    "category": "Fashion",
    "subcategory": "Watches",
    "brand": "Titan",
    "price": 11995,
    "discountPrice": 8995,
    "rating": 4.8,
    "reviewCount": 210,
    "images": [
        "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80"
    ],
    "description": "Sporty chronograph watch with tachymeter bezel, mineral glass, and 100m water resistance.",
    "specs": [
        "Movement: High-Precision Quartz Chronograph",
        "Case Material: Solid Stainless Steel",
        "Water Resistance: 10 ATM (100 meters)",
        "Warranty: 2 Years Titan Domestic Warranty"
    ],
    "stock": 16
},
{
    "id": "p_casio_edifice_watch",
    "name": "Casio Edifice Solar Chronograph Watch (EFS-S550D)",
    "category": "Fashion",
    "subcategory": "Watches",
    "brand": "Casio",
    "price": 14995,
    "discountPrice": 11995,
    "rating": 4.9,
    "reviewCount": 175,
    "images": [
        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&q=80"
    ],
    "description": "Solar-powered motorsport chronograph with anti-reflective sapphire crystal glass and countdown bezel.",
    "specs": [
        "Power: Tough Solar Powered (No battery replacement needed)",
        "Glass: Scratch-Resistant Sapphire Crystal",
        "Water Resistance: 100 Meter Water Resistant"
    ],
    "stock": 12
},
{
    "id": "p_puma_velocity_nitro",
    "name": "Puma Velocity Nitro 3 Men's Running Shoes",
    "category": "Footwear",
    "subcategory": "Sports Shoes",
    "brand": "Puma",
    "price": 11999,
    "discountPrice": 8999,
    "rating": 4.7,
    "reviewCount": 165,
    "images": [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80"
    ],
    "description": "Lightweight, responsive daily trainer equipped with NITRO foam cushioning and PUMAGRIP high-traction rubber outsole.",
    "specs": [
        "Cushioning: Advanced NITRO Foam Technology",
        "Outsole: Durable PUMAGRIP Rubber Compound",
        "Upper: Engineered Mesh for Maximum Ventilation"
    ],
    "stock": 25
},
{
    "id": "p_nike_pegasus_40",
    "name": "Nike Air Zoom Pegasus 40 Road Running Shoes",
    "category": "Footwear",
    "subcategory": "Sports Shoes",
    "brand": "Nike",
    "price": 11895,
    "discountPrice": 9995,
    "rating": 4.8,
    "reviewCount": 290,
    "images": [
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80"
    ],
    "description": "Workhorse with wings. Dual Zoom Air units combined with Nike React foam deliver a springy, energized stride.",
    "specs": [
        "Midsole: Nike React Foam + Forefoot & Heel Zoom Air Units",
        "Weight: Approx. 288g (Men's Size 9)",
        "Surface: Road & Track Running"
    ],
    "stock": 20
},
{
    "id": "p_prestige_induction_cookware",
    "name": "Prestige Omega Deluxe Granite Cookware Set (3 Pieces)",
    "category": "Home & Kitchen",
    "subcategory": "Cookware",
    "brand": "Prestige",
    "price": 4350,
    "discountPrice": 2699,
    "rating": 4.6,
    "reviewCount": 380,
    "images": [
        "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600&q=80"
    ],
    "description": "German-engineered 5-layer non-stick granite coating. Includes Fry Pan, Omni Tawa, and Kadai with Glass Lid.",
    "specs": [
        "Base: Induction & Gas Stove Compatible",
        "Coating: 5-Layer PTFE Non-Stick Granite Finish",
        "Includes: 240mm Frypan, 240mm Kadai with Lid, 280mm Tawa"
    ],
    "stock": 30
},
{
    "id": "p_wonderchef_air_fryer",
    "name": "Wonderchef Crimson Touch Digital Air Fryer 4.5 Litres",
    "category": "Home & Kitchen",
    "subcategory": "Cookware",
    "brand": "Wonderchef",
    "price": 8999,
    "discountPrice": 4999,
    "rating": 4.7,
    "reviewCount": 210,
    "images": [
        "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&q=80"
    ],
    "description": "360-degree rapid air circulation technology. Fry, bake, grill, and roast with up to 85% less oil.",
    "specs": [
        "Capacity: 4.5 Liters Large Basket",
        "Power: 1400W Fast Heating Element",
        "Controls: Touchscreen Digital LED Display with Preset Menus"
    ],
    "stock": 18
},
{
    "id": "p_wakefit_ergonomic_chair",
    "name": "Wakefit High Back Ergonomic Mesh Office Chair with Headrest",
    "category": "Home & Kitchen",
    "subcategory": "Furniture",
    "brand": "Wakefit",
    "price": 12999,
    "discountPrice": 7499,
    "rating": 4.8,
    "reviewCount": 430,
    "images": [
        "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=600&q=80"
    ],
    "description": "Designed for all-day comfort. Features adjustable lumbar support, 2D armrests, synchro-tilt mechanism, and high-density foam seat.",
    "specs": [
        "Support: Adjustable Lumbar & 2D Headrest",
        "Base: Heavy Duty Nylon Base with 50mm Castors",
        "Warranty: 3 Years Manufacturer Warranty"
    ],
    "stock": 22
},
{
    "id": "p_nilkamal_plastic_chairs",
    "name": "Nilkamal Chr 2061 Premium Plastic Dining Chairs (Set of 4)",
    "category": "Home & Kitchen",
    "subcategory": "Furniture",
    "brand": "Nilkamal",
    "price": 5499,
    "discountPrice": 3999,
    "rating": 4.5,
    "reviewCount": 190,
    "images": [
        "https://images.unsplash.com/photo-1503602642458-232111445657?w=600&q=80"
    ],
    "description": "Durable, weather-resistant plastic armchairs suitable for dining, garden, or patio seating.",
    "specs": [
        "Material: 100% Virgin Polypropylene Plastic",
        "Set Size: 4 Stackable Chairs",
        "Load Capacity: Up to 125 kg per chair"
    ],
    "stock": 15
},
{
    "id": "p_ddecor_bedsheet_set",
    "name": "D'Decor Live Beautiful 100% Cotton King Bedsheet with 2 Pillow Covers",
    "category": "Home & Kitchen",
    "subcategory": "Home Decor",
    "brand": "D'Decor",
    "price": 3499,
    "discountPrice": 1999,
    "rating": 4.7,
    "reviewCount": 160,
    "images": [
        "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=80"
    ],
    "description": "Luxurious 210 Thread Count pure cotton king size sheet with matching zipped pillow covers.",
    "specs": [
        "Size: King Bedsheet (108 in x 108 in)",
        "Material: 100% Super Soft Cotton (210 TC)",
        "Pattern: Contemporary Floral Print"
    ],
    "stock": 28
},
{
    "id": "p_philips_smart_lamp",
    "name": "Philips Wi-Fi Smart LED Desk Lamp with Tunable White Light",
    "category": "Home & Kitchen",
    "subcategory": "Home Decor",
    "brand": "Philips",
    "price": 4999,
    "discountPrice": 2999,
    "rating": 4.6,
    "reviewCount": 145,
    "images": [
        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80"
    ],
    "description": "Control brightness and warm-to-cool daylight color temperatures via Wiz app, Alexa, or Google Assistant.",
    "specs": [
        "Wattage: 9W LED (Up to 650 Lumens)",
        "Control: Wiz Mobile App, Voice Control (Alexa/Google)",
        "Features: EyeComfort technology, flexible neck"
    ],
    "stock": 35
},
{
    "id": "p_fresh_alphonso_mangoes",
    "name": "Fresh Organic Ratnagiri Alphonso Mangoes (1 Dozen Box)",
    "category": "Grocery",
    "subcategory": "Fresh Produce",
    "brand": "SriMart Fresh",
    "price": 1499,
    "discountPrice": 1199,
    "rating": 4.9,
    "reviewCount": 310,
    "images": [
        "https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&q=80"
    ],
    "description": "GI-tagged authentic Ratnagiri Devgad Alphonso mangoes. Naturally ripened without chemicals.",
    "specs": [
        "Quantity: 12 Pieces (Approx 2.5kg - 3kg)",
        "Ripening: 100% Naturally Ripened in Hay",
        "Origin: Ratnagiri, Maharashtra"
    ],
    "stock": 40
},
{
    "id": "p_happilo_premium_cashews",
    "name": "Happilo Premium Whole Crunchy Cashews 500g Pack",
    "category": "Grocery",
    "subcategory": "Snacks & Dry Fruits",
    "brand": "Happilo",
    "price": 795,
    "discountPrice": 549,
    "rating": 4.8,
    "reviewCount": 520,
    "images": [
        "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=600&q=80"
    ],
    "description": "100% raw, unrefined, gluten-free, non-GMO premium W240 grade whole cashew nuts in zip-lock pouch.",
    "specs": [
        "Weight: 500 grams",
        "Grade: W240 Premium King Cashews",
        "Packaging: Nitrogen-flushed Resealable Pouch"
    ],
    "stock": 65
},
{
    "id": "p_marvel_avengers_figure",
    "name": "Hasbro Marvel Avengers Titan Hero Series Iron Man 12-Inch Figure",
    "category": "Toys",
    "subcategory": "Action Figures",
    "brand": "Hasbro",
    "price": 1499,
    "discountPrice": 999,
    "rating": 4.7,
    "reviewCount": 230,
    "images": [
        "https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?w=600&q=80"
    ],
    "description": "12-inch scale action figure inspired by the classic character design from the Marvel Comics.",
    "specs": [
        "Height: 12 Inches (30 cm)",
        "Articulation: 5-point basic articulation",
        "Age Group: 4 Years and Up"
    ],
    "stock": 30
},
{
    "id": "p_transformers_optimus",
    "name": "Transformers Legacy Evolution Commander Optimus Prime",
    "category": "Toys",
    "subcategory": "Action Figures",
    "brand": "Transformers",
    "price": 4999,
    "discountPrice": 3799,
    "rating": 4.9,
    "reviewCount": 140,
    "images": [
        "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80"
    ],
    "description": "Converts from robot to semi-truck mode in 35 steps. Includes Matrix of Leadership accessory.",
    "specs": [
        "Conversion: 35-step Robot to Truck transformation",
        "Includes: Ion Blaster & Matrix of Leadership",
        "Height: 7 Inches Commander Class"
    ],
    "stock": 16
},
{
    "id": "p_lego_city_police",
    "name": "LEGO City Police Station Building Toy Set (60316)",
    "category": "Toys",
    "subcategory": "Building Sets",
    "brand": "LEGO",
    "price": 6499,
    "discountPrice": 5199,
    "rating": 4.9,
    "reviewCount": 185,
    "images": [
        "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=600&q=80"
    ],
    "description": "3-level police station packed with details including a jail with breakout function, garbage truck, and 5 minifigures.",
    "specs": [
        "Pieces: 668 LEGO building pieces",
        "Minifigures: 5 minifigures including 3 LEGO City TV characters",
        "Age Group: 6 Years and Up"
    ],
    "stock": 14
},
{
    "id": "p_lego_technic_car",
    "name": "LEGO Technic Bugatti Bolide Race Car Building Kit (42151)",
    "category": "Toys",
    "subcategory": "Building Sets",
    "brand": "LEGO",
    "price": 4999,
    "discountPrice": 4199,
    "rating": 4.8,
    "reviewCount": 260,
    "images": [
        "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80"
    ],
    "description": "Features realistic movement and mechanisms including a working W16 engine, steering, and scissor doors.",
    "specs": [
        "Pieces: 905 Technic pieces",
        "Features: Moving W16 engine pistons & opening scissor doors",
        "Age Group: 9 Years and Up"
    ],
    "stock": 18
},
{
    "id": "p_barbie_dreamhouse",
    "name": "Barbie 3-Story Dreamhouse Playset with Pool & Slide",
    "category": "Toys",
    "subcategory": "Dolls & Playsets",
    "brand": "Barbie",
    "price": 19999,
    "discountPrice": 14999,
    "rating": 4.9,
    "reviewCount": 95,
    "images": [
        "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&q=80"
    ],
    "description": "Measuring 3+ feet tall and 4+ feet wide, this dreamhouse features 10 indoor and outdoor play areas, customizable lights and sounds.",
    "specs": [
        "Dimensions: 43 in x 41 in (Over 3ft tall)",
        "Includes: 75+ storytelling accessories, working elevator, slide",
        "Batteries: 3 AA required (not included)"
    ],
    "stock": 6
},
{
    "id": "p_frozen_elsa_doll",
    "name": "Disney Frozen Singing Elsa Feature Fashion Doll",
    "category": "Toys",
    "subcategory": "Dolls & Playsets",
    "brand": "Disney",
    "price": 2499,
    "discountPrice": 1899,
    "rating": 4.7,
    "reviewCount": 170,
    "images": [
        "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600&q=80"
    ],
    "description": "Press the button on Elsa's bodice to hear her sing 30-second clip of 'Let It Go' in her signature blue dress.",
    "specs": [
        "Features: Sings 'Let It Go' with glowing dress lights",
        "Batteries: 3 LR44 button cell batteries included",
        "Height: 11.5 Inches"
    ],
    "stock": 25
},
{
    "id": "p_hotwheels_trackset",
    "name": "Hot Wheels City Ultimate Garage Trackset with 2 Cars",
    "category": "Toys",
    "subcategory": "Blasters & Vehicles",
    "brand": "Hot Wheels",
    "price": 14999,
    "discountPrice": 10999,
    "rating": 4.8,
    "reviewCount": 130,
    "images": [
        "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=600&q=80"
    ],
    "description": "4-level garage holding 50+ 1:64 scale cars with a motorized elevator and a roaring Dragon obstacle!",
    "specs": [
        "Height: Over 3 Feet Tall",
        "Capacity: Parking spots for 50+ Hot Wheels vehicles",
        "Includes: 2 Hot Wheels 1:64 Scale Die-Cast Vehicles"
    ],
    "stock": 10
},
{
    "id": "p_hasbro_monopoly_india",
    "name": "Hasbro Gaming Monopoly Deluxe Edition Board Game",
    "category": "Toys",
    "subcategory": "Board Games",
    "brand": "Hasbro",
    "price": 1499,
    "discountPrice": 1099,
    "rating": 4.7,
    "reviewCount": 420,
    "images": [
        "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=600&q=80"
    ],
    "description": "The fast-dealing property trading board game! Buy, sell, dream, and scheme your way to riches.",
    "specs": [
        "Players: 2 to 6 Players",
        "Includes: Gameboard, 8 Tokens, Title Deed Cards, Chance & Community Chest Cards",
        "Age Group: 8 Years and Up"
    ],
    "stock": 45
},
{
    "id": "p_catan_strategy_game",
    "name": "Catan Board Game (Base Game - 5th Edition)",
    "category": "Toys",
    "subcategory": "Board Games",
    "brand": "Catan Studio",
    "price": 3999,
    "discountPrice": 3299,
    "rating": 4.9,
    "reviewCount": 210,
    "images": [
        "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=600&q=80"
    ],
    "description": "Picture yourself in the era of discovery: harvest resources, trade goods, build roads and settlements to rule the island of Catan.",
    "specs": [
        "Players: 3 to 4 Players (60 mins play time)",
        "Genre: Strategy, Resource Management & Trading",
        "Age Group: 10 Years and Up"
    ],
    "stock": 14
},
{
    "id": "p_smartivity_stem_kit",
    "name": "Smartivity Hydraulic Crane Wooden STEM DIY Building Toy",
    "category": "Toys",
    "subcategory": "Educational",
    "brand": "Smartivity",
    "price": 1499,
    "discountPrice": 999,
    "rating": 4.8,
    "reviewCount": 190,
    "images": [
        "https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=600&q=80"
    ],
    "description": "Build a fully functional hydraulic crane using wood sheets and syringes. Teaches Pascal's Law and hydraulic mechanics.",
    "specs": [
        "Material: Non-toxic Engineered Wood (No Glue Required)",
        "Concepts: Hydraulics, Pressure & Mechanical Advantage",
        "Age Group: 8 to 14 Years"
    ],
    "stock": 35
},
{
    "id": "p_cetaphil_cleanser",
    "name": "Cetaphil Gentle Skin Cleanser for Dry to Normal Sensitive Skin (250ml)",
    "category": "Beauty",
    "subcategory": "Skincare",
    "brand": "Cetaphil",
    "price": 630,
    "discountPrice": 535,
    "rating": 4.8,
    "reviewCount": 650,
    "images": [
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80"
    ],
    "description": "Hydrating soap-free face wash clinically tested to cleanse while preserving skin natural moisture barrier.",
    "specs": [
        "Volume: 250 ml",
        "Skin Type: Sensitive, Dry to Normal Skin",
        "Formula: Paraben-free, Sulfate-free, Fragrance-free"
    ],
    "stock": 70
},
{
    "id": "p_minimalist_salicylic",
    "name": "Minimalist 2% Salicylic Acid Face Serum for Acne & Blackheads (30ml)",
    "category": "Beauty",
    "subcategory": "Skincare",
    "brand": "Minimalist",
    "price": 599,
    "discountPrice": 499,
    "rating": 4.6,
    "reviewCount": 480,
    "images": [
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80"
    ],
    "description": "Exfoliating serum that penetrates deep into pores to reduce sebum production, acne breakouts, and blackheads.",
    "specs": [
        "Active Ingredient: 2% Salicylic Acid + Aloe Vera Extract",
        "Benefits: Unclogs Pores & Reduces Active Acne",
        "Volume: 30 ml Dropper Bottle"
    ],
    "stock": 55
},
{
    "id": "p_aqualogica_dewy_sunscreen",
    "name": "Aqualogica Radiance+ Dewy Sunscreen SPF 50 PA++++ (80g)",
    "category": "Beauty",
    "subcategory": "Sunscreens",
    "brand": "Aqualogica",
    "price": 599,
    "discountPrice": 449,
    "rating": 4.7,
    "reviewCount": 390,
    "images": [
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80"
    ],
    "description": "Ultra-lightweight water-burst texture enriched with Watermelon and Niacinamide for dewy, non-sticky sun protection.",
    "specs": [
        "Protection: SPF 50+ PA++++ Broad Spectrum",
        "Key Ingredients: Watermelon Extract, Niacinamide & Hyaluronic Acid",
        "Finish: Non-Greasy Dewy Glow"
    ],
    "stock": 60
},
{
    "id": "p_derma_co_hyaluronic_sunscreen",
    "name": "The Derma Co 1% Hyaluronic Sunscreen Aqua Gel SPF 50 PA++++ (50g)",
    "category": "Beauty",
    "subcategory": "Sunscreens",
    "brand": "The Derma Co",
    "price": 499,
    "discountPrice": 419,
    "rating": 4.8,
    "reviewCount": 510,
    "images": [
        "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&q=80"
    ],
    "description": "Dermatologist-formulated gel sunscreen offering blue light protection without leaving any white cast.",
    "specs": [
        "Formulation: 1% Hyaluronic Acid Aqua Gel",
        "Protection: UV & Blue Light Protection (SPF 50 PA++++)",
        "Texture: Zero White Cast, Quick Absorb"
    ],
    "stock": 65
},
{
    "id": "p_ponds_super_light_gel",
    "name": "Pond's Super Light Gel Oil-Free Moisturizer with Hyaluronic Acid 200g",
    "category": "Beauty",
    "subcategory": "Moisturizers",
    "brand": "Pond's",
    "price": 440,
    "discountPrice": 349,
    "rating": 4.7,
    "reviewCount": 820,
    "images": [
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80"
    ],
    "description": "24-hour hydration gel infused with Hyaluronic Acid and Vitamin E for radiant, non-sticky skin all day.",
    "specs": [
        "Volume: 200g Tub",
        "Formula: 100% Oil-Free Water Gel",
        "Key Ingredients: Hyaluronic Acid & Vitamin E"
    ],
    "stock": 80
},
{
    "id": "p_dotandkey_ceramide_cream",
    "name": "Dot & Key Rice Water & 5 Ceramides Barrier Repair Moisturizer (100m)",
    "category": "Beauty",
    "subcategory": "Moisturizers",
    "brand": "Dot & Key",
    "price": 595,
    "discountPrice": 475,
    "rating": 4.8,
    "reviewCount": 310,
    "images": [
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80"
    ],
    "description": "Intense barrier repair cream formulated with 5 essential ceramides, probiotics, and Japanese rice water.",
    "specs": [
        "Skin Benefit: Repairs Damaged Moisture Barrier",
        "Ingredients: 5 Essential Ceramides & Probiotics",
        "Volume: 100 ml Jar"
    ],
    "stock": 45
},
{
    "id": "p_himalaya_neem_facewash",
    "name": "Himalaya Purifying Neem Face Wash for Pimples (200ml)",
    "category": "Beauty",
    "subcategory": "Face Wash & Cleansers",
    "brand": "Himalaya",
    "price": 380,
    "discountPrice": 285,
    "rating": 4.6,
    "reviewCount": 940,
    "images": [
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80"
    ],
    "description": "Herbal soap-free face wash containing Neem and Turmeric to clear pimples and prevent future acne outbreaks.",
    "specs": [
        "Ingredients: Organic Neem Leaf & Turmeric Extracts",
        "Skin Type: All Skin Types (Acne Prone)",
        "Volume: 200 ml Tube"
    ],
    "stock": 90
},
{
    "id": "p_dotandkey_cica_facewash",
    "name": "Dot & Key Cica Calming Blemish Control Face Wash (100ml)",
    "category": "Beauty",
    "subcategory": "Face Wash & Cleansers",
    "brand": "Dot & Key",
    "price": 395,
    "discountPrice": 315,
    "rating": 4.7,
    "reviewCount": 240,
    "images": [
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80"
    ],
    "description": "Gentle sulfate-free cleanser with Cica, Green Tea, and Salicylic Acid to soothe inflamed skin and unclog pores.",
    "specs": [
        "Active Ingredients: Cica (Centella Asiatica) & Green Tea",
        "Benefits: Calms Redness & Controls Excess Sebum",
        "Volume: 100 ml Tube"
    ],
    "stock": 40
},
{
    "id": "p_plum_niacinamide_serum",
    "name": "Plum 10% Niacinamide Face Serum with Rice Water (30ml)",
    "category": "Beauty",
    "subcategory": "Serums & Treatments",
    "brand": "Plum",
    "price": 649,
    "discountPrice": 499,
    "rating": 4.7,
    "reviewCount": 280,
    "images": [
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80"
    ],
    "description": "100% vegan, quick-absorbing serum infused with 10% Vitamin B3 and Japanese rice water to fade blemishes and even out skin tone.",
    "specs": [
        "Active: 10% Niacinamide + 0.5% Squalane",
        "Benefits: Reduces Hyperpigmentation & Dark Spots",
        "Volume: 30 ml Dropper"
    ],
    "stock": 48
},
{
    "id": "p_maybelline_fitme_foundation",
    "name": "Maybelline New York Fit Me Matte + Poreless Liquid Foundation 30ml",
    "category": "Beauty",
    "subcategory": "Makeup",
    "brand": "Maybelline",
    "price": 649,
    "discountPrice": 499,
    "rating": 4.6,
    "reviewCount": 780,
    "images": [
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&q=80"
    ],
    "description": "Lightweight liquid foundation with micro-powders that control shine and blur pores for a seamless natural matte finish.",
    "specs": [
        "Shade Range: Available in 18 Indian skin tones",
        "Coverage: Medium buildable coverage",
        "Finish: Matte & Poreless"
    ],
    "stock": 50
},
{
    "id": "p_lakme_absolute_lipstick",
    "name": "Lakme Absolute Matte Melt Liquid Lip Color (6ml)",
    "category": "Beauty",
    "subcategory": "Makeup",
    "brand": "Lakme",
    "price": 800,
    "discountPrice": 560,
    "rating": 4.7,
    "reviewCount": 310,
    "images": [
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&q=80"
    ],
    "description": "Intense matte payoff that feels weightless on lips. Transfer-proof, non-drying formula lasts up to 16 hours.",
    "specs": [
        "Finish: Velvet Matte",
        "Longevity: 16-Hour Long Wear Transfer-proof Formula",
        "Volume: 6 ml"
    ],
    "stock": 42
},
{
    "id": "p_titan_skinn_raw_perfume",
    "name": "Titan Skinn Raw Eau De Parfum for Men (100ml)",
    "category": "Beauty",
    "subcategory": "Fragrance",
    "brand": "Titan",
    "price": 2795,
    "discountPrice": 2195,
    "rating": 4.8,
    "reviewCount": 260,
    "images": [
        "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80"
    ],
    "description": "Crafted in France by world-renowned perfumers. Crisp citrus top notes blended with warm woody base notes.",
    "specs": [
        "Fragrance Family: Citrus Woody",
        "Top Notes: Bergamot, Lemon, Watery Notes",
        "Base Notes: Patchouli, Gaiac Wood, Cashmeran",
        "Volume: 100 ml EDP"
    ],
    "stock": 20
},
{
    "id": "p_bellavita_luxury_perfume",
    "name": "Bella Vita Organic Luxury Unisex Perfume Trial Gift Set (4 x 20ml)",
    "category": "Beauty",
    "subcategory": "Fragrance",
    "brand": "Bella Vita",
    "price": 999,
    "discountPrice": 599,
    "rating": 4.5,
    "reviewCount": 410,
    "images": [
        "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80"
    ],
    "description": "Includes 4 iconic fragrances: CEO Man, White Oud, Honey Oud, and Skai Aquatic in travel-friendly spray bottles.",
    "specs": [
        "Set Includes: 4 Bottles of 20ml Each",
        "Concentration: Eau De Parfum (EDP)",
        "Ideal For: Gifting & Travel"
    ],
    "stock": 55
},
{
    "id": "p_intelligent_investor",
    "name": "The Intelligent Investor by Benjamin Graham (Paperback)",
    "category": "Books",
    "subcategory": "Finance & Investing",
    "brand": "HarperBusiness",
    "price": 799,
    "discountPrice": 499,
    "rating": 4.8,
    "reviewCount": 620,
    "images": [
        "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80"
    ],
    "description": "The definitive book on value investing. Warren Buffett calls it 'by far the best book on investing ever written.'",
    "specs": [
        "Author: Benjamin Graham (Commentary by Jason Zweig)",
        "Language: English",
        "Pages: 640 pages"
    ],
    "stock": 40
},
{
    "id": "p_psychology_of_money",
    "name": "The Psychology of Money by Morgan Housel (Paperback)",
    "category": "Books",
    "subcategory": "Finance & Investing",
    "brand": "Jaico Publishing",
    "price": 399,
    "discountPrice": 275,
    "rating": 4.9,
    "reviewCount": 980,
    "images": [
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80"
    ],
    "description": "Timeless lessons on wealth, greed, and happiness. 19 short stories exploring the strange ways people think about money.",
    "specs": [
        "Author: Morgan Housel",
        "Language: English",
        "Pages: 252 pages"
    ],
    "stock": 70
},
{
    "id": "p_sapiens_harari",
    "name": "Sapiens: A Brief History of Humankind by Yuval Noah Harari",
    "category": "Books",
    "subcategory": "History & Science",
    "brand": "Vintage",
    "price": 599,
    "discountPrice": 399,
    "rating": 4.9,
    "reviewCount": 850,
    "images": [
        "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80"
    ],
    "description": "Renowned historian Yuval Noah Harari spans the entire human history from the first humans to walk the earth to radical breakthroughs.",
    "specs": [
        "Author: Yuval Noah Harari",
        "Language: English",
        "Pages: 512 pages"
    ],
    "stock": 50
},
{
    "id": "p_brief_history_time",
    "name": "A Brief History of Time by Stephen Hawking",
    "category": "Books",
    "subcategory": "History & Science",
    "brand": "Bantam Books",
    "price": 499,
    "discountPrice": 349,
    "rating": 4.8,
    "reviewCount": 420,
    "images": [
        "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80"
    ],
    "description": "Stephen Hawking explores fundamental questions about the cosmos: How did the universe begin? What is time? Will it ever end?",
    "specs": [
        "Author: Stephen Hawking",
        "Language: English",
        "Pages: 256 pages"
    ],
    "stock": 30
},
{
    "id": "p_alchemist_coelho",
    "name": "The Alchemist by Paulo Coelho (International Bestseller)",
    "category": "Books",
    "subcategory": "Fiction",
    "brand": "HarperOne",
    "price": 399,
    "discountPrice": 249,
    "rating": 4.8,
    "reviewCount": 1100,
    "images": [
        "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&q=80"
    ],
    "description": "Enchanting story of Santiago, an Andalusian shepherd boy who yearns to travel in search of a worldly treasure.",
    "specs": [
        "Author: Paulo Coelho",
        "Language: English",
        "Pages: 208 pages"
    ],
    "stock": 85
},
{
    "id": "p_shantaram_roberts",
    "name": "Shantaram: A Novel by Gregory David Roberts",
    "category": "Books",
    "subcategory": "Fiction",
    "brand": "Abacus",
    "price": 699,
    "discountPrice": 499,
    "rating": 4.7,
    "reviewCount": 350,
    "images": [
        "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&q=80"
    ],
    "description": "An epic novel set in the underworld of contemporary Bombay. A gripping journey of love, fate, and redemption.",
    "specs": [
        "Author: Gregory David Roberts",
        "Language: English",
        "Pages: 944 pages"
    ],
    "stock": 25
},
{
    "id": "p_ikigai_book",
    "name": "Ikigai: The Japanese Secret to a Long and Happy Life",
    "category": "Books",
    "subcategory": "Non-Fiction",
    "brand": "Penguin Life",
    "price": 499,
    "discountPrice": 320,
    "rating": 4.8,
    "reviewCount": 890,
    "images": [
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80"
    ],
    "description": "Discover your ikigai (reason for being) and learn the secrets of the centenarians of Okinawa, Japan.",
    "specs": [
        "Authors: Héctor García and Francesc Miralles",
        "Language: English",
        "Pages: 208 pages"
    ],
    "stock": 60
},
{
    "id": "p_ncert_class10_science",
    "name": "NCERT Class 10 Science & Mathematics Textbook Combo (Latest Edition)",
    "category": "Books",
    "subcategory": "Academic",
    "brand": "NCERT",
    "price": 350,
    "discountPrice": 290,
    "rating": 4.9,
    "reviewCount": 410,
    "images": [
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80"
    ],
    "description": "Official NCERT curriculum books for CBSE Class 10 board exam preparation with solved examples and chapter exercises.",
    "specs": [
        "Publisher: National Council of Educational Research and Training",
        "Board: CBSE Class 10",
        "Language: English"
    ],
    "stock": 90
},
{
    "id": "p_rd_sharma_class11",
    "name": "Mathematics for Class 11 by R.D. Sharma (Vol 1 & 2 Set)",
    "category": "Books",
    "subcategory": "Academic",
    "brand": "Dhanpat Rai",
    "price": 1150,
    "discountPrice": 899,
    "rating": 4.8,
    "reviewCount": 290,
    "images": [
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80"
    ],
    "description": "Comprehensive reference guide for Class 11 CBSE and JEE Main competitive examination mathematics.",
    "specs": [
        "Author: Dr. R.D. Sharma",
        "Edition: 2026 Revised Edition",
        "Pages: 1450 pages"
    ],
    "stock": 45
},
{
    "id": "p_wren_martin_english",
    "name": "High School English Grammar & Composition by Wren & Martin",
    "category": "Books",
    "subcategory": "Academic",
    "brand": "S. Chand",
    "price": 599,
    "discountPrice": 425,
    "rating": 4.9,
    "reviewCount": 750,
    "images": [
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80"
    ],
    "description": "The landmark grammar textbook providing guidance on key areas of English grammar, composition, and usage.",
    "specs": [
        "Authors: P.C. Wren & H. Martin (Revised by N.D.V. Prasada Rao)",
        "Format: Paperback",
        "Pages: 512 pages"
    ],
    "stock": 70
},
{
    "id": "p_tata_tea_gold",
    "name": "Tata Tea Gold Premium Assam Black Tea 1kg Pack",
    "category": "Beverages",
    "subcategory": "Tea & Coffee",
    "brand": "Tata Tea",
    "price": 625,
    "discountPrice": 499,
    "rating": 4.8,
    "reviewCount": 680,
    "images": [
        "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=600&q=80"
    ],
    "description": "Exquisite blend of fine CTC tea leaves with 15% long-leaf tea for rich taste and irresistible aroma.",
    "specs": [
        "Weight: 1000 grams (1kg)",
        "Type: Black Tea Leaves with Long Leaf Blend",
        "Origin: Assam Valley Tea Gardens"
    ],
    "stock": 80
},
{
    "id": "p_real_mixed_fruit_juice",
    "name": "Real Fruit Power Mixed Fruit Juice 1 Litre (Pack of 2)",
    "category": "Beverages",
    "subcategory": "Juices",
    "brand": "Real",
    "price": 280,
    "discountPrice": 220,
    "rating": 4.7,
    "reviewCount": 450,
    "images": [
        "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80"
    ],
    "description": "Blend of 9 nutritious fruits (Mango, Passion Fruit, Banana, Pineapple, Guava, Orange, Apple, Apricot, Peach).",
    "specs": [
        "Volume: 2 Litres Total (2 x 1L Tetra Packs)",
        "Ingredients: No added preservatives or artificial colors",
        "Expiry: 6 Months from MFD"
    ],
    "stock": 50
},
{
    "id": "p_b_natural_mango_juice",
    "name": "B Natural Alphonso Mango Juice 1 Litre Pack of 2",
    "category": "Beverages",
    "subcategory": "Juices",
    "brand": "B Natural",
    "price": 260,
    "discountPrice": 199,
    "rating": 4.6,
    "reviewCount": 290,
    "images": [
        "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80"
    ],
    "description": "Made from 100% Indian fruit pulp, not from concentrate. Rich in Vitamin C and fiber.",
    "specs": [
        "Volume: 2 Litres Total (2 x 1L Packs)",
        "Pulp: Real Ratnagiri Alphonso Mango Pulp",
        "Packaging: 6-Layer Protective Tetra Pack"
    ],
    "stock": 45
},
{
    "id": "p_coca_cola_can_pack",
    "name": "Coca-Cola Original Taste Soft Drink 300ml Can (Pack of 6)",
    "category": "Beverages",
    "subcategory": "Soft Drinks",
    "brand": "Coca-Cola",
    "price": 240,
    "discountPrice": 210,
    "rating": 4.8,
    "reviewCount": 850,
    "images": [
        "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=600&q=80"
    ],
    "description": "Crisp, delicious taste of Coca-Cola in convenient 300ml sleek cans. Serve chilled for maximum refreshment.",
    "specs": [
        "Pack Size: 6 Cans x 300ml (1.8 Litres Total)",
        "Serve: Serve Chilled at 4 degrees C"
    ],
    "stock": 60
},
{
    "id": "p_thums_up_2l",
    "name": "Thums Up Charged Soft Drink 2.25L Bottle (Pack of 2)",
    "category": "Beverages",
    "subcategory": "Soft Drinks",
    "brand": "Thums Up",
    "price": 190,
    "discountPrice": 165,
    "rating": 4.9,
    "reviewCount": 730,
    "images": [
        "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=600&q=80"
    ],
    "description": "Taste the Thunder! Strong, spicy fizzy cola beverage loaded with extra carbonation and refreshing kick.",
    "specs": [
        "Pack Size: 2 Bottles x 2.25 Litres (4.5L Total)",
        "Flavor: Strong Fizzy Cola"
    ],
    "stock": 55
},
{
    "id": "p_sprite_lime_can",
    "name": "Sprite Clear Lemon-Lime Soft Drink 300ml Can (Pack of 6)",
    "category": "Beverages",
    "subcategory": "Soft Drinks",
    "brand": "Sprite",
    "price": 240,
    "discountPrice": 210,
    "rating": 4.8,
    "reviewCount": 540,
    "images": [
        "https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=600&q=80"
    ],
    "description": "Cut through heat with the clean, crisp lemon-lime taste of Sprite. 100% natural flavors.",
    "specs": [
        "Pack Size: 6 Cans x 300ml",
        "Flavor: Natural Lemon Lime Soda"
    ],
    "stock": 50
},
{
    "id": "p_drools_chicken_dog_food",
    "name": "Drools Adult Real Chicken & Rice Dry Dog Food (3kg Pack)",
    "category": "Pet Care",
    "subcategory": "Pet Food",
    "brand": "Drools",
    "price": 899,
    "discountPrice": 699,
    "rating": 4.7,
    "reviewCount": 420,
    "images": [
        "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80"
    ],
    "description": "High-protein dry food formula with real chicken to support muscle development, digestive health, and shiny coat.",
    "specs": [
        "Weight: 3 kg Bag",
        "Primary Ingredient: Real Chicken & Whole Grain Rice",
        "Nutrients: Omega 3 & 6 Fatty Acids, Glucosamine"
    ],
    "stock": 40
},
{
    "id": "p_whiskas_ocean_fish_cat",
    "name": "Whiskas Adult Dry Cat Food Ocean Fish Flavor (1.2kg Pack)",
    "category": "Pet Care",
    "subcategory": "Pet Food",
    "brand": "Whiskas",
    "price": 490,
    "discountPrice": 399,
    "rating": 4.8,
    "reviewCount": 380,
    "images": [
        "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80"
    ],
    "description": "100% complete and balanced nutrition for adult cats. Crunchy pocket kibble filled with real ocean fish taste.",
    "specs": [
        "Weight: 1.2 kg",
        "Target Pet: Adult Cats (1+ Years)",
        "Nutrients: Taurine & Vitamin A for healthy eyesight"
    ],
    "stock": 45
},
{
    "id": "p_kong_classic_dog_toy",
    "name": "KONG Classic Durable Natural Rubber Dog Chew & Treat Toy (Large)",
    "category": "Pet Care",
    "subcategory": "Pet Toys",
    "brand": "KONG",
    "price": 1299,
    "discountPrice": 999,
    "rating": 4.9,
    "reviewCount": 310,
    "images": [
        "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
    ],
    "description": "Unpredictable bounce for games of fetch. Can be stuffed with peanut butter or treats to keep dogs mentally stimulated.",
    "specs": [
        "Material: Non-toxic All-Natural Red Rubber",
        "Size: Large (For Dogs 13-30kg)",
        "Made in: USA"
    ],
    "stock": 30
},
{
    "id": "p_cat_scratch_tree_post",
    "name": "Petsport Sisal Rope Cat Scratching Post with Hanging Ball Toy",
    "category": "Pet Care",
    "subcategory": "Pet Toys",
    "brand": "Petsport",
    "price": 1499,
    "discountPrice": 999,
    "rating": 4.6,
    "reviewCount": 180,
    "images": [
        "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
    ],
    "description": "Natural sisal rope wrapped post satisfies your cat's natural urge to scratch, protecting your home furniture.",
    "specs": [
        "Height: 45 cm",
        "Material: Natural Fibrous Sisal & Soft Plush Base",
        "Includes: Attached Teaser Ball"
    ],
    "stock": 25
},
{
    "id": "p_himalaya_ersect_dog_shampoo",
    "name": "Himalaya Ersect Anti-Tick & Flea Dog Shampoo (200ml)",
    "category": "Pet Care",
    "subcategory": "Grooming",
    "brand": "Himalaya",
    "price": 270,
    "discountPrice": 215,
    "rating": 4.7,
    "reviewCount": 490,
    "images": [
        "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80"
    ],
    "description": "Formulated with Eucalyptus and Neem to prevent infestation of ticks, fleas, and lice while keeping coat soft.",
    "specs": [
        "Volume: 200 ml Bottle",
        "Key Botanicals: Eucalyptus Oil & Neem Extract",
        "Safe for: Dogs of all breeds (Above 8 weeks)"
    ],
    "stock": 50
},
{
    "id": "p_pet_dematting_comb_brush",
    "name": "Self-Cleaning Slicker Pet Grooming Brush for Dogs & Cats",
    "category": "Pet Care",
    "subcategory": "Grooming",
    "brand": "PetVibe",
    "price": 799,
    "discountPrice": 449,
    "rating": 4.8,
    "reviewCount": 260,
    "images": [
        "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80"
    ],
    "description": "One-click button releases trapped hair instantly. Fine bent wire bristles remove loose undercoat and tangles gently.",
    "specs": [
        "Feature: One-Button Self Cleaning Mechanism",
        "Bristles: Fine stainless steel wires with rubber protective tips",
        "Handle: Anti-slip ergonomic silicone grip"
    ],
    "stock": 35
},
{
    "id": "p_70mai_dash_cam",
    "name": "70mai Smart Dash Cam Pro Plus+ A500S Dual Channel GPS Camera",
    "category": "Automotive",
    "subcategory": "Car Accessories",
    "brand": "70mai",
    "price": 11999,
    "discountPrice": 9499,
    "rating": 4.8,
    "reviewCount": 310,
    "images": [
        "https://images.unsplash.com/photo-1507136566006-cfc505b114fc?w=600&q=80"
    ],
    "description": "2.7K QHD Front + 1080P Rear dual recording with built-in GPS, ADAS safety alerts, and Sony IMX335 Sensor Night Vision.",
    "specs": [
        "Resolution: 2592 x 1944P QHD Front + 1080P Rear",
        "Sensor: Sony IMX335 Image Sensor with WDR",
        "Features: Built-in GPS, ADAS, 24H Parking Surveillance"
    ],
    "stock": 18
},
{
    "id": "p_quik_car_vacuum_cleaner",
    "name": "Bergmann Typhoon Heavy Duty Metal Car Vacuum Cleaner 150W",
    "category": "Automotive",
    "subcategory": "Car Accessories",
    "brand": "Bergmann",
    "price": 2499,
    "discountPrice": 1699,
    "rating": 4.6,
    "reviewCount": 410,
    "images": [
        "https://images.unsplash.com/photo-1507136566006-cfc505b114fc?w=600&q=80"
    ],
    "description": "High-suction 100% copper motor car vacuum with washable HEPA filter and 3m long power cord.",
    "specs": [
        "Motor: 150W 100% Pure Copper Motor",
        "Filter: Stainless Steel HEPA Filter (Washable)",
        "Cable: 3m Long Cable for 12V Car Cigarette Lighter Socket"
    ],
    "stock": 30
},
{
    "id": "p_studds_ninja_helmet",
    "name": "Studds Ninja 3G Full Face Flip-Up Motorbike Helmet (Black, L)",
    "category": "Automotive",
    "subcategory": "Bike Accessories",
    "brand": "Studds",
    "price": 2350,
    "discountPrice": 1895,
    "rating": 4.7,
    "reviewCount": 580,
    "images": [
        "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&q=80"
    ],
    "description": "ISI-certified flip-up helmet with high-impact outer shell, quick-release chin strap, and anti-scratch visor.",
    "specs": [
        "Certification: ISI (IS 4151) Certified",
        "Shell Material: High Impact Grade Thermoplastic",
        "Size: Large (580mm)"
    ],
    "stock": 40
},
{
    "id": "p_solace_riding_gloves",
    "name": "Rynox Air GT Full Mesh Motorbike Riding Gloves",
    "category": "Automotive",
    "subcategory": "Bike Accessories",
    "brand": "Rynox",
    "price": 2850,
    "discountPrice": 2450,
    "rating": 4.8,
    "reviewCount": 230,
    "images": [
        "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&q=80"
    ],
    "description": "CE-certified summer riding gloves with Knox SPS palm sliders and touch-screen compatible fingertips.",
    "specs": [
        "Protection: CE Level 1 Knuckle Protectors & Knox SPS Palm Sliders",
        "Material: High-Flow Mesh with Leather Reinforced Palm",
        "Features: Touch Screen Sensitive Index Fingertips"
    ],
    "stock": 25
},
{
    "id": "p_motul_chain_lube_cleaner",
    "name": "Motul C2 Chain Lube (400ml) & C1 Chain Clean (400ml) Combo Pack",
    "category": "Automotive",
    "subcategory": "Bike Accessories",
    "brand": "Motul",
    "price": 1150,
    "discountPrice": 899,
    "rating": 4.9,
    "reviewCount": 720,
    "images": [
        "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600&q=80"
    ],
    "description": "Essential maintenance kit for O-ring, X-ring, Z-ring motorcycle chains. Keeps drive chains smooth and long-lasting.",
    "specs": [
        "Includes: 1x C1 Chain Clean (400ml) + 1x C2 Chain Lube (400ml)",
        "Compatibility: Suitable for all Road & Off-Road Motorcycles"
    ],
    "stock": 50
},
{
    "id": "p_formula1_car_wax",
    "name": "Formula 1 Carnauba Paste Car Wax 230g Tub with Applicator Pad",
    "category": "Automotive",
    "subcategory": "Maintenance",
    "brand": "Formula 1",
    "price": 750,
    "discountPrice": 549,
    "rating": 4.7,
    "reviewCount": 380,
    "images": [
        "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600&q=80"
    ],
    "description": "Pure Brazilian Carnauba Wax provides deep high-gloss shine and long-lasting water-beading protection against UV rays.",
    "specs": [
        "Weight: 230 grams",
        "Material: Pure Grade #1 Carnauba Wax",
        "Includes: Foam Applicator Sponge"
    ],
    "stock": 45
},
    {
        "id": "p_samsung_s24fe",
        "name": "Samsung Galaxy S24 FE 5G",
        "category": "Mobiles",
        "subcategory": "Samsung Galaxy",
        "brand": "Samsung",
        "price": 59999,
        "discountPrice": 49999,
        "rating": 4.7,
        "reviewCount": 320,
        "badge": "trending",
        "images": [
            "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80",
            "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&q=80"
        ],
        "description": "Experience premium Galaxy AI features, pro-grade 50MP triple camera system, and dynamic 120Hz AMOLED 2X display.",
        "specs": [
            "Display: 6.7-inch Dynamic AMOLED 2X 120Hz HDR10+",
            "Processor: Exynos 2400e (4nm Flagship Architecture)",
            "Camera: 50MP OIS Main + 12MP Ultra-Wide + 8MP 3x Telephoto",
            "Battery: 4700mAh with 25W Fast Charging and Wireless Charging",
            "Features: Galaxy AI, IP68 Water Resistance, Armor Aluminum"
        ],
        "stock": 50
    },
    {
        "id": "p_elec_dellxps15",
        "name": "Dell XPS 15 OLED InfinityEdge Laptop",
        "category": "Electronics",
        "subcategory": "Laptops",
        "brand": "Dell",
        "price": 189999,
        "discountPrice": 169999,
        "rating": 4.8,
        "reviewCount": 140,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&q=80",
            "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&q=80"
        ],
        "description": "Precision-engineered masterpiece featuring 3.5K OLED touchscreen, Intel Core i7 13th Gen, and dedicated NVIDIA GeForce RTX graphics.",
        "specs": [
            "Processor: 13th Gen Intel Core i7-13700H (14 Cores, 20 Threads)",
            "Display: 15.6-inch 3.5K (3456x2160) OLED InfinityEdge Touchscreen",
            "Graphics: NVIDIA GeForce RTX 4060 8GB GDDR6",
            "Memory & Storage: 32GB DDR5 RAM + 1TB NVMe PCIe Gen4 SSD",
            "Build: CNC Machined Aluminum with Carbon Fiber Palm Rest"
        ],
        "stock": 25
    },
    {
        "id": "p_elec_marshall_speaker",
        "name": "Marshall Emberton II Portable Bluetooth Speaker",
        "category": "Electronics",
        "subcategory": "Audio",
        "brand": "Marshall",
        "price": 17499,
        "discountPrice": 14999,
        "rating": 4.9,
        "reviewCount": 410,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&q=80",
            "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&q=80"
        ],
        "description": "Iconic rock 'n' roll aesthetic delivering 360-degree True Stereophonic multidirectional sound with 30+ hours of playtime.",
        "specs": [
            "Audio: 360° True Stereophonic Sound with dual 2-inch full range drivers",
            "Playtime: 30+ Hours on a single full charge",
            "Water Resistance: IP67 Dust and Water Resistant",
            "Connectivity: Bluetooth 5.1 with Stack Mode pairing",
            "Fast Charging: 20 minutes charge yields 4 hours playtime"
        ],
        "stock": 45
    },
    {
        "id": "p_elec_galaxy_watch_ultra",
        "name": "Samsung Galaxy Watch Ultra (LTE, 47mm)",
        "category": "Electronics",
        "subcategory": "Wearables",
        "brand": "Samsung",
        "price": 59999,
        "discountPrice": 52999,
        "rating": 4.7,
        "reviewCount": 220,
        "images": [
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
            "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&q=80"
        ],
        "description": "Built for extreme endurance with grade 4 titanium chassis, 100m water resistance, dual-frequency GPS, and advanced BioActive sensor.",
        "specs": [
            "Case: 47mm Grade 4 Aerospace Titanium with Sapphire Crystal",
            "Display: 1.5-inch Super AMOLED 3000 nits Peak Brightness",
            "Durability: 10 ATM + IP68 + MIL-STD-810H Military Standard",
            "Sensors: Samsung BioActive Sensor (ECG, Heart Rate, BIA, Sleep Apnea)",
            "Battery: 590mAh with up to 100 hours power-saving mode"
        ],
        "stock": 35
    },
    {
        "id": "p_elec_fuji_camera",
        "name": "Fujifilm X-T50 Mirrorless Digital Camera with 16-50mm Lens",
        "category": "Electronics",
        "subcategory": "Cameras",
        "brand": "Fujifilm",
        "price": 149999,
        "discountPrice": 139999,
        "rating": 4.8,
        "reviewCount": 95,
        "images": [
            "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80",
            "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&q=80"
        ],
        "description": "Compact creative powerhouse boasting a 40.2MP X-Trans CMOS 5 HR sensor, dedicated Film Simulation dial, and 7-stop in-body stabilization.",
        "specs": [
            "Sensor: 40.2MP X-Trans CMOS 5 HR with X-Processor 5",
            "Stabilization: 5-Axis In-Body Image Stabilization up to 7.0 stops",
            "Video: 6.2K/30p, 4K/60p, 1080/240p 10-bit internal recording",
            "Special: Dedicated Film Simulation Dial with 20 iconic modes",
            "Lens: Fujinon XC 16-50mm f/3.5-5.6 OIS II Kit Included"
        ],
        "stock": 18
    },
    {
        "id": "p_elec_ps5_dualsense",
        "name": "Sony PlayStation 5 DualSense Wireless Controller",
        "category": "Electronics",
        "subcategory": "Gaming",
        "brand": "Sony",
        "price": 6390,
        "discountPrice": 5499,
        "rating": 4.9,
        "reviewCount": 980,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&q=80",
            "https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=600&q=80"
        ],
        "description": "Discover a deeper gaming experience with groundbreaking haptic feedback, dynamic adaptive triggers, and built-in microphone.",
        "specs": [
            "Feedback: Dual Actuators Haptic Feedback with Adaptive Triggers",
            "Audio: Built-in microphone array, integrated speaker, 3.5mm jack",
            "Motion: Built-in accelerometer and gyroscope motion sensor",
            "Connectivity: Bluetooth 5.1 and USB Type-C wired mode",
            "Battery: Integrated rechargeable Lithium-Ion battery"
        ],
        "stock": 90
    },
    {
        "id": "p_elec_anker_powerbank",
        "name": "Anker 737 Power Bank (PowerCore 24K, 140W Fast Charging)",
        "category": "Electronics",
        "subcategory": "Accessories",
        "brand": "Anker",
        "price": 13999,
        "discountPrice": 11499,
        "rating": 4.8,
        "reviewCount": 560,
        "images": [
            "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=80",
            "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80"
        ],
        "description": "Ultra-powerful 140W high-speed two-way charging with smart digital display and 24,000mAh capacity to power laptops and phones.",
        "specs": [
            "Capacity: 24,000mAh (86.4Wh flight approved)",
            "Max Output: 140W Power Delivery 3.1 ultra-fast charging",
            "Ports: 2x USB-C (140W each) + 1x USB-A (18W)",
            "Display: Smart Digital Screen showing input/output wattage and battery health",
            "Compatibility: MacBook Pro, Dell XPS, iPhone, iPad, Galaxy, Steam Deck"
        ],
        "stock": 60
    },
    {
        "id": "p_fash_levis_jacket",
        "name": "Levi's Men's Original Trucker Denim Jacket",
        "category": "Fashion",
        "subcategory": "Men's Clothing",
        "brand": "Levi's",
        "price": 5499,
        "discountPrice": 3849,
        "rating": 4.7,
        "reviewCount": 420,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&q=80",
            "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80"
        ],
        "description": "The classic American silhouette created in 1967. Premium 100% heavyweight cotton denim with timeless point collar and shank button closures.",
        "specs": [
            "Material: 100% Non-Stretch Heavyweight Cotton Denim",
            "Fit: Regular fit hitting at the waist",
            "Pockets: Dual button-flap chest pockets and side welt pockets",
            "Finish: Stonewash vintage indigo dye",
            "Care: Machine wash cold inside out with like colors"
        ],
        "stock": 75
    },
    {
        "id": "p_fash_wool_coat",
        "name": "Vero Moda Women's Classic Double-Breasted Wool Trench Coat",
        "category": "Fashion",
        "subcategory": "Women's Clothing",
        "brand": "Vero Moda",
        "price": 7999,
        "discountPrice": 4999,
        "rating": 4.8,
        "reviewCount": 290,
        "badge": "trending",
        "images": [
            "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&q=80",
            "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80"
        ],
        "description": "Elevate your autumn and winter style with this tailored silhouette crafted from rich wool-blend fabric with matching waist tie belt.",
        "specs": [
            "Material: 60% Wool, 40% Polyester blend with smooth satin lining",
            "Closure: Double-breasted tortoise-shell buttons with waist belt",
            "Design: Notched lapel collar, storm flap, and deep slip pockets",
            "Length: Knee-length tailored fit",
            "Occasion: Formal, business casual, and winter outings"
        ],
        "stock": 45
    },
    {
        "id": "p_fash_fossil_watch",
        "name": "Fossil Men's Grant Chronograph Brown Leather Watch",
        "category": "Fashion",
        "subcategory": "Watches",
        "brand": "Fossil",
        "price": 11995,
        "discountPrice": 8395,
        "rating": 4.6,
        "reviewCount": 650,
        "images": [
            "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&q=80",
            "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&q=80"
        ],
        "description": "Inspired by vintage clocks, featuring Roman numeral indices, three chronograph subdials, and genuine supple leather strap.",
        "specs": [
            "Case Size: 44mm Stainless Steel in Rose Gold Tone",
            "Strap: 22mm Interchangeable Genuine Luggage Brown Leather",
            "Movement: Quartz Chronograph with 24-hour, minute, and second dials",
            "Water Resistance: 5 ATM (50 meters swim-proof)",
            "Glass: Scratch-Resistant Mineral Crystal"
        ],
        "stock": 60
    },
    {
        "id": "p_fash_kids_romper",
        "name": "Carter's Unisex Organic Cotton Hooded Romper Set",
        "category": "Fashion",
        "subcategory": "Kids Fashion",
        "brand": "Carter's",
        "price": 1999,
        "discountPrice": 1299,
        "rating": 4.9,
        "reviewCount": 310,
        "images": [
            "https://images.unsplash.com/photo-1522771930-78848d9293e8?w=600&q=80",
            "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=600&q=80"
        ],
        "description": "Ultra-soft 100% organic combed cotton hooded romper with two-way zipper for quick and easy diaper changes.",
        "specs": [
            "Fabric: 100% GOTS Certified Organic Combed Cotton",
            "Closure: Full-length two-way zipper with chin safety guard",
            "Design: Cute 3D bear ears on hood and ribbed cuffs",
            "Safety: Nickel-free snaps and hypoallergenic dyes",
            "Age Group: 0-24 Months"
        ],
        "stock": 80
    },
    {
        "id": "p_foot_sg_cricket",
        "name": "SG Savage Cricket Pro Spikes Shoes",
        "category": "Footwear",
        "subcategory": "Cricket Shoes",
        "brand": "SG",
        "price": 3999,
        "discountPrice": 2899,
        "rating": 4.7,
        "reviewCount": 180,
        "images": [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
            "https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=600&q=80"
        ],
        "description": "Pro-grade cricket shoes engineered with metal and rubber hybrid spike configuration for superior pitch grip and torque.",
        "specs": [
            "Upper: High-durability PU and breathable mesh with reinforced toe box",
            "Sole: Lightweight Phylon midsole with TPU shank for torsional stability",
            "Spikes: Interchangeable metal spikes with key included",
            "Cushioning: High-density EVA sockliner for shock absorption",
            "Usage: Turf, hard pitch, bowling and batting"
        ],
        "stock": 50
    },
    {
        "id": "p_foot_nike_cleats",
        "name": "Nike Phantom GX Pro FG Firm-Ground Football Cleats",
        "category": "Footwear",
        "subcategory": "Football Shoes",
        "brand": "Nike",
        "price": 13995,
        "discountPrice": 11495,
        "rating": 4.8,
        "reviewCount": 340,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=600&q=80",
            "https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=600&q=80"
        ],
        "description": "Engineered for lethal precision and playmaking with sticky NikeSkin touch zone and tri-star studs for agile cuts.",
        "specs": [
            "Upper: NikeSkin expanded contact zone for enhanced ball control",
            "Plate: Tri-star stud pattern for multi-directional traction",
            "Collar: Soft knit collar for snug ankle lockdown",
            "Insole: Cushioned insole for responsive match play",
            "Surface: Designed for short-grass firm ground pitches"
        ],
        "stock": 40
    },
    {
        "id": "p_foot_ua_phantom",
        "name": "Under Armour HOVR Phantom 3 Running Shoes",
        "category": "Footwear",
        "subcategory": "Sports Shoes",
        "brand": "Under Armour",
        "price": 13999,
        "discountPrice": 9999,
        "rating": 4.7,
        "reviewCount": 290,
        "images": [
            "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&q=80",
            "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&q=80"
        ],
        "description": "Zero gravity feel with UA HOVR cushioning that returns energy with every stride, wrapped in a compression flat-knit upper.",
        "specs": [
            "Cushioning: Responsive UA HOVR technology that reduces impact",
            "Upper: Engineered flat knit upper for zonal stretch and support",
            "Sockliner: Ultra-breathable SpeedForm 2.0 molded footbed",
            "Outsole: Full rubber outsole with unique knobbed traction pattern",
            "Offset: 9mm drop for natural running gait"
        ],
        "stock": 55
    },
    {
        "id": "p_foot_nb574",
        "name": "New Balance 574 Core Classic Suede Sneakers",
        "category": "Footwear",
        "subcategory": "Casual Shoes",
        "brand": "New Balance",
        "price": 7999,
        "discountPrice": 5999,
        "rating": 4.8,
        "reviewCount": 780,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1539185441755-769473a23570?w=600&q=80",
            "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80"
        ],
        "description": "The most iconic New Balance shoe ever made. Unpretentious, versatile, and comfortable with ENCAP midsole cushioning.",
        "specs": [
            "Material: Premium genuine suede and breathable mesh upper",
            "Midsole: ENCAP midsole combines lightweight foam with durable polyurethane rim",
            "Outsole: Solid rubber outsole with retro lugged tread",
            "Style: Timeless heritage 1980s retro aesthetic",
            "Comfort: Padded collar and tongue with textile lining"
        ],
        "stock": 95
    },
    {
        "id": "p_foot_clarks_brogues",
        "name": "Clarks Tilden Cap Leather Formal Brogues",
        "category": "Footwear",
        "subcategory": "Formal Shoes",
        "brand": "Clarks",
        "price": 6999,
        "discountPrice": 4899,
        "rating": 4.6,
        "reviewCount": 410,
        "images": [
            "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&q=80",
            "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&q=80"
        ],
        "description": "Handcrafted from rich full-grain leather with sophisticated cap-toe detailing and OrthoLite footbed for all-day office comfort.",
        "specs": [
            "Upper: 100% Full-grain polished cow leather",
            "Footbed: OrthoLite breathable foam footbed with arch support",
            "Outsole: Flexible lightweight TPR outsole with non-slip tread",
            "Closure: 5-eyelet blind lace-up with subtle elastic side gussets",
            "Occasion: Business formal, black-tie, and weddings"
        ],
        "stock": 65
    },
    {
        "id": "p_foot_converse_allstar",
        "name": "Converse Chuck Taylor All Star High Top Canvas",
        "category": "Footwear",
        "subcategory": "Casual Shoes",
        "brand": "Converse",
        "price": 4999,
        "discountPrice": 3799,
        "rating": 4.8,
        "reviewCount": 1100,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=600&q=80",
            "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&q=80"
        ],
        "description": "The undisputed original high-top silhouette with iconic ankle patch, vulcanized rubber outsole, and lightweight canvas upper.",
        "specs": [
            "Upper: Durable 12oz cotton canvas",
            "Sole: Vulcanized rubber sole with classic diamond tread pattern",
            "Details: Iconic Star ankle patch and dual medial eyelets for airflow",
            "Insole: SmartFOAM cushioned insole for all-day cushioning",
            "Closure: Lace-up high top with metal eyelets"
        ],
        "stock": 110
    },
    {
        "id": "p_foot_asics_kayano",
        "name": "Asics Gel-Kayano 30 Stability Running Shoes",
        "category": "Footwear",
        "subcategory": "Sports Shoes",
        "brand": "Asics",
        "price": 15999,
        "discountPrice": 12499,
        "rating": 4.9,
        "reviewCount": 320,
        "images": [
            "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80",
            "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&q=80"
        ],
        "description": "Revolutionary 4D Guidance System delivers adaptive stability and cloud-like PureGEL cushioning for marathon training.",
        "specs": [
            "Cushioning: PureGEL internal heel cushioning + FF BLAST PLUS ECO foam",
            "Stability: 4D GUIDANCE SYSTEM for customized stride correction",
            "Upper: Engineered stretch knit upper made with 100% recycled polyester",
            "Outsole: AHARPLUS high-abrasion rubber compound for extreme durability",
            "Weight: 303g with 10mm heel-to-toe drop"
        ],
        "stock": 45
    },
    {
        "id": "p_home_preethi_mixer",
        "name": "Preethi Zodiac MG-218 750W Mixer Grinder with Food Processor",
        "category": "Home & Kitchen",
        "subcategory": "Cookware",
        "brand": "Preethi",
        "price": 9999,
        "discountPrice": 7499,
        "rating": 4.7,
        "reviewCount": 840,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=600&q=80",
            "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&q=80"
        ],
        "description": "India's No. 1 mixer grinder featuring 750W Vega W5 motor, Master Chef food processor jar for kneading, chopping, and citrus juicing.",
        "specs": [
            "Motor: 750W Vega W5 Motor with 5-year warranty",
            "Jars: 5 Stainless Steel Jars including 2.1L Master Chef Processor Jar",
            "Functions: Kneading dough in 1 min, chopping in 2 pulses, pureeing, juicing",
            "Blades: Machine-ground 304 food-grade stainless steel blades",
            "Safety: Overload protection and triple safety interlock"
        ],
        "stock": 65
    },
    {
        "id": "p_home_hawkins_cooker",
        "name": "Hawkins Futura Hard Anodized 5 Litre Pressure Cooker",
        "category": "Home & Kitchen",
        "subcategory": "Cookware",
        "brand": "Hawkins",
        "price": 4350,
        "discountPrice": 3499,
        "rating": 4.8,
        "reviewCount": 1120,
        "images": [
            "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600&q=80",
            "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600&q=80"
        ],
        "description": "Futuristic inner lid design with 4.06mm thick induction compatible base and non-reactive hard anodized surface that cooks 46% faster.",
        "specs": [
            "Capacity: 5.0 Litres (Ideal for 5 to 7 persons)",
            "Base: 4.06 mm Extra Thick Heavy-Gauge Base",
            "Material: Hard Anodized Aluminium (Harder than steel, will not pit or tarnish)",
            "Safety: Pressure-locked safety lid and automatic directional pressure regulator",
            "Warranty: 5-Year Comprehensive Manufacturer Warranty"
        ],
        "stock": 90
    },
    {
        "id": "p_home_philips_airfryer",
        "name": "Philips Digital Air Fryer HD9252 (4.1L Capacity with Rapid Air)",
        "category": "Home & Kitchen",
        "subcategory": "Cookware",
        "brand": "Philips",
        "price": 11995,
        "discountPrice": 7999,
        "rating": 4.8,
        "reviewCount": 950,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&q=80",
            "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&q=80"
        ],
        "description": "Enjoy healthy food that is crispy on the outside and tender on the inside with up to 90% less fat using patented Rapid Air Technology.",
        "specs": [
            "Technology: Rapid Air Starfish design for uniform 360° air circulation",
            "Presets: 7 One-touch digital touchscreen cooking presets",
            "Capacity: 4.1 Litre basket (serves up to 4 portions)",
            "Power: 1400W energy efficient quick heat-up",
            "Maintenance: Dishwasher safe removable non-stick basket"
        ],
        "stock": 55
    },
    {
        "id": "p_home_pigeon_gasstove",
        "name": "Pigeon by Stovekraft 4-Burner Glass Top Gas Stove",
        "category": "Home & Kitchen",
        "subcategory": "Cookware",
        "brand": "Pigeon",
        "price": 6495,
        "discountPrice": 3799,
        "rating": 4.5,
        "reviewCount": 620,
        "images": [
            "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80",
            "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600&q=80"
        ],
        "description": "Modern kitchen cooktop featuring shatter-proof heat-resistant toughened glass, high-efficiency brass burners, and easy-grip ergonomic knobs.",
        "specs": [
            "Top: 6mm Thermal Toughened Scratch-Resistant Black Glass",
            "Burners: 4 High Fuel-Efficiency Brass Tri-Pin Burners",
            "Pan Supports: Heavy-duty powder-coated pan supports for stable cooking",
            "Ignition: Manual ignition with 360° revolving gas inlet nozzle",
            "Warranty: 2 Years manufacturer warranty"
        ],
        "stock": 70
    },
    {
        "id": "p_home_morphy_oven",
        "name": "Morphy Richards 30L Convection Microwave Oven",
        "category": "Home & Kitchen",
        "subcategory": "Cookware",
        "brand": "Morphy Richards",
        "price": 18999,
        "discountPrice": 13499,
        "rating": 4.6,
        "reviewCount": 380,
        "images": [
            "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&q=80",
            "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&q=80"
        ],
        "description": "All-in-one kitchen companion capable of baking, grilling, reheating, and defrosting with 200+ auto-cook Indian menu options.",
        "specs": [
            "Capacity: 30 Litres (Ideal for medium to large families)",
            "Modes: Convection, Grill, Microwave and Combination Cooking",
            "Cavity: Stainless Steel antibacterial interior cavity with mirror glass door",
            "Features: Child lock, deodorizer function, and motorized rotisserie",
            "Power: 900W Microwave / 1200W Grill / 2200W Convection"
        ],
        "stock": 35
    },
    {
        "id": "p_home_wonderchef_kadai",
        "name": "Wonderchef Royal Velvet Non-Stick Kadai with Glass Lid (24cm)",
        "category": "Home & Kitchen",
        "subcategory": "Cookware",
        "brand": "Wonderchef",
        "price": 2400,
        "discountPrice": 1499,
        "rating": 4.7,
        "reviewCount": 710,
        "images": [
            "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=600&q=80",
            "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600&q=80"
        ],
        "description": "Virgin grade 3.2mm thick aluminium kadai with 5-layer MetaTuff 100% PFOA-free non-stick coating for oil-free everyday cooking.",
        "specs": [
            "Diameter: 24cm (2.5L Capacity with steam-vent tempered glass lid)",
            "Coating: 5-Layer MetaTuff PFOA-free and heavy metal free coating",
            "Base: Compatible with both Induction cooktops and Gas stoves",
            "Handles: Ergonomic soft-touch heat-resistant bakelite handles",
            "Care: Scratch-resistant and easy to clean with mild sponge"
        ],
        "stock": 85
    },
    {
        "id": "p_home_cuisinart_knives",
        "name": "Cuisinart 12-Piece Ceramic Coated Kitchen Knife Set with Blade Guards",
        "category": "Home & Kitchen",
        "subcategory": "Cookware",
        "brand": "Cuisinart",
        "price": 4999,
        "discountPrice": 2999,
        "rating": 4.8,
        "reviewCount": 520,
        "images": [
            "https://images.unsplash.com/photo-1593618998160-e34014e67546?w=600&q=80",
            "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600&q=80"
        ],
        "description": "Professional high-carbon stainless steel chef blades with ceramic non-stick color-coded coating to avoid cross-contamination.",
        "specs": [
            "Includes: 8-inch Chef knife, 8-inch Slicing knife, 8-inch Bread knife, 7-inch Santoku, 5-inch Utility, 3.5-inch Paring knife",
            "Blade: High-grade stainless steel with non-stick ceramic coating",
            "Guards: Matching protective safety sheath covers for every blade",
            "Handles: Ergonomically sculpted slip-resistant comfortable grip handles",
            "Certification: NSF Food Contact Safe approved"
        ],
        "stock": 75
    },
    {
        "id": "p_home_greensoul_chair",
        "name": "Green Soul Monster Ultimate Ergonomic Gaming & Office Chair",
        "category": "Home & Kitchen",
        "subcategory": "Furniture",
        "brand": "Green Soul",
        "price": 24990,
        "discountPrice": 16990,
        "rating": 4.8,
        "reviewCount": 1350,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1580481072645-022f9a6dbf27?w=600&q=80",
            "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=600&q=80"
        ],
        "description": "Engineered for 12+ hours work or gaming sessions with internal metal frame, breathable cool-knit fabric, 4D armrests, and memory foam lumbar support.",
        "specs": [
            "Upholstery: Premium Breathable Spandex Cool-Knit Fabric with PU Leather accents",
            "Frame: 1.5mm Heavy-Duty Robotically Welded Steel Frame",
            "Adjustability: 90° to 180° Recline with multi-tilt locking mechanism",
            "Pillows: Detachable Magnetic Memory Foam Headrest & Lumbar Pillow",
            "Gas Lift: Class-4 Heavy-Duty Hydraulic Gas Piston (Supports up to 135 kg)"
        ],
        "stock": 40
    },
    {
        "id": "p_home_solimo_dining",
        "name": "Solimo Solid Sheesham Wood 4-Seater Dining Table Set",
        "category": "Home & Kitchen",
        "subcategory": "Furniture",
        "brand": "Solimo",
        "price": 22999,
        "discountPrice": 15499,
        "rating": 4.6,
        "reviewCount": 410,
        "images": [
            "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600&q=80",
            "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=600&q=80"
        ],
        "description": "Handcrafted from 100% genuine kiln-dried Sheesham Rosewood with rich honey teak lacquer finish and 4 sturdy cushioned chairs.",
        "specs": [
            "Wood: 100% Solid Seasoned Sheesham Wood with termite-resistant treatment",
            "Dimensions: Table: 115cm (L) x 75cm (W) x 76cm (H); Chair: 45cm x 45cm x 90cm",
            "Seating: Includes 4 Ergonomically Contoured Cushioned Dining Chairs",
            "Finish: Premium Natural Honey Teak gloss lacquer polish",
            "Load Capacity: Table: 150 kg; Each Chair: 120 kg"
        ],
        "stock": 20
    },
    {
        "id": "p_home_wakefit_mattress",
        "name": "Wakefit Orthopedic Memory Foam King Size Mattress (78x72x8 Inch)",
        "category": "Home & Kitchen",
        "subcategory": "Furniture",
        "brand": "Wakefit",
        "price": 21999,
        "discountPrice": 14299,
        "rating": 4.9,
        "reviewCount": 2200,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80",
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600&q=80"
        ],
        "description": "Doctor-recommended orthopedic support with Next-Gen memory foam layer that contours to your spine and relieves pressure points.",
        "specs": [
            "Dimensions: King Size: 78 x 72 x 8 Inches (198 x 182 x 20 cm)",
            "Layers: Breathable High Resilience Foam + Next-Gen Memory Foam + High Density Support Foam",
            "Cover: Removable and machine washable zippered breathable cotton cover",
            "Support: Targeted 7-zone body contouring for chronic back pain relief",
            "Warranty: 10-Year Manufacturer Warranty with 100-Night Risk-Free Trial"
        ],
        "stock": 35
    },
    {
        "id": "p_home_solimo_wardrobe",
        "name": "Solimo 3-Door Engineered Wood Wardrobe with Mirror",
        "category": "Home & Kitchen",
        "subcategory": "Furniture",
        "brand": "Solimo",
        "price": 19999,
        "discountPrice": 13999,
        "rating": 4.5,
        "reviewCount": 380,
        "images": [
            "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600&q=80",
            "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=600&q=80"
        ],
        "description": "Spacious contemporary bedroom wardrobe crafted from premium European standard particle board with walnut textured finish.",
        "specs": [
            "Material: Premium European Standard E1 Grade Engineered Particle Board",
            "Dimensions: 120cm (W) x 48cm (D) x 183cm (H)",
            "Storage: 5 internal storage shelves, 1 hanging rod, and lockable internal drawer",
            "Door Features: Full-length dressing mirror on central door and lockable outer doors",
            "Safety: Rigorously tested against humidity, tipping, and edge delamination"
        ],
        "stock": 25
    },
    {
        "id": "p_home_urban_coffeetable",
        "name": "Urban Ladder Solid Sheesham Wood Coffee Table with Shelf",
        "category": "Home & Kitchen",
        "subcategory": "Furniture",
        "brand": "Urban Ladder",
        "price": 11999,
        "discountPrice": 7999,
        "rating": 4.7,
        "reviewCount": 310,
        "images": [
            "https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=600&q=80",
            "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=600&q=80"
        ],
        "description": "Rustic minimalist center coffee table handcrafted with natural wood grains and spacious lower bottom shelf for magazines and decor.",
        "specs": [
            "Wood: 100% Solid Sheesham Wood in Teak Polish",
            "Dimensions: 90cm (L) x 60cm (W) x 45cm (H)",
            "Storage: Wide bottom open rack for books, board games, and remotes",
            "Joinery: Mortise and tenon solid wood joinery with seamless edges",
            "Weight: 22 kg sturdy construction with anti-scratch leg pads"
        ],
        "stock": 30
    },
    {
        "id": "p_home_recliner_sofa",
        "name": "Home Centre Fabric 3-Seater L-Shape Recliner Sectional Sofa",
        "category": "Home & Kitchen",
        "subcategory": "Furniture",
        "brand": "Home Centre",
        "price": 49999,
        "discountPrice": 34999,
        "rating": 4.8,
        "reviewCount": 260,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80",
            "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=600&q=80"
        ],
        "description": "Plush multi-density high-resilience foam sectional couch with smooth manual glider recliner mechanism and durable linen upholstery.",
        "specs": [
            "Configuration: 3-Seater Right-Aligned L-Shape Chaise Lounge + 1 Manual Recliner",
            "Fabric: Heavy-duty stain-resistant woven polyester linen fabric",
            "Cushioning: 32-Density super soft foam with pocket spring core",
            "Frame: Kiln-dried solid pine wood with anti-sag serpentine springs",
            "Dimensions: 220cm (L) x 150cm (Chaise Depth) x 95cm (H)"
        ],
        "stock": 15
    },
    {
        "id": "p_home_philips_hue",
        "name": "Philips Hue Smart LED Lightstrip Plus (2 Meter Base Pack)",
        "category": "Home & Kitchen",
        "subcategory": "Home Decor",
        "brand": "Philips",
        "price": 6999,
        "discountPrice": 5299,
        "rating": 4.7,
        "reviewCount": 450,
        "images": [
            "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80",
            "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80"
        ],
        "description": "Transform your living room ambiance with 16 million colors and tunable warm-to-cool white light controllable via Alexa and smartphone.",
        "specs": [
            "Length: 2 Meters (Cuttable and extendable up to 10 meters)",
            "Brightness: Up to 1800 lumens output with brilliant uniform diffusion",
            "Color Palette: 16 Million Colors + 2000K to 6500K Tunable White",
            "Smart Control: Works with Philips Hue App, Alexa, Google Assistant, Apple HomeKit",
            "Mounting: High-tack 3M self-adhesive backing tape included"
        ],
        "stock": 60
    },
    {
        "id": "p_home_blackout_curtains",
        "name": "Story@Home Luxury Velvet Thermal Blackout Window Curtains (Pack of 2)",
        "category": "Home & Kitchen",
        "subcategory": "Home Decor",
        "brand": "Story@Home",
        "price": 2999,
        "discountPrice": 1799,
        "rating": 4.8,
        "reviewCount": 880,
        "images": [
            "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&q=80",
            "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=600&q=80"
        ],
        "description": "Triple-weave heavy velvet blackout drapes that block 99% of sunlight and UV rays while insulating against noise and external heat.",
        "specs": [
            "Dimensions: Each Panel: 4 feet (W) x 7 feet (L) / 120cm x 215cm (Set of 2)",
            "Fabric: 280 GSM Super Soft Velvet with thermal insulated inner yarn",
            "Grommets: 8 Rust-proof stainless steel eyelets per panel (1.6-inch inner diameter)",
            "Benefits: 99% Blackout, thermal temperature regulation, 40% noise reduction",
            "Care: Machine washable on gentle cycle"
        ],
        "stock": 95
    },
    {
        "id": "p_home_bohemian_rug",
        "name": "Artisense Handwoven Bohemian Vintage Persian Area Rug (5x7 Feet)",
        "category": "Home & Kitchen",
        "subcategory": "Home Decor",
        "brand": "Artisense",
        "price": 7499,
        "discountPrice": 4299,
        "rating": 4.8,
        "reviewCount": 340,
        "images": [
            "https://images.unsplash.com/photo-1600121848594-d8644e57abab?w=600&q=80",
            "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=600&q=80"
        ],
        "description": "Intricately woven traditional Persian motifs with distressed vintage wash that adds elegance to living rooms and bedrooms.",
        "specs": [
            "Size: 5 x 7 Feet (152cm x 213cm)",
            "Material: Ultra-soft Chenille with non-slip TPR rubber backing",
            "Features: Spill-resistant, stain-resistant, and machine washable",
            "Thickness: 0.25-inch low pile profile that won't trap dirt or obstruct doorways",
            "Weaving: High-density power-loomed reinforced overcast edges"
        ],
        "stock": 50
    },
    {
        "id": "p_home_silent_wallclock",
        "name": "Solimo Modern Silent Non-Ticking Wooden Wall Clock (12-Inch)",
        "category": "Home & Kitchen",
        "subcategory": "Home Decor",
        "brand": "Solimo",
        "price": 1499,
        "discountPrice": 899,
        "rating": 4.6,
        "reviewCount": 1100,
        "images": [
            "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=600&q=80",
            "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80"
        ],
        "description": "Minimalist Scandinavian design with natural wood frame, large clear Arabic numerals, and whisper-quiet sweep quartz movement.",
        "specs": [
            "Diameter: 12 Inches (30 cm) with 1.8-inch depth",
            "Movement: Ultra-precise Taiwan Sun Silent Sweep Quartz Movement (Zero ticking noise)",
            "Frame: Eco-friendly solid natural beechwood frame with glass face cover",
            "Dial: High-contrast white face with 3D embossed black numbers",
            "Power: 1x AA Carbon Zinc Battery (not included)"
        ],
        "stock": 120
    },
    {
        "id": "p_home_nordic_vase",
        "name": "Ceramic Nordic Minimalist Donut Flower Vase (Set of 2, Beige & White)",
        "category": "Home & Kitchen",
        "subcategory": "Home Decor",
        "brand": "Artisense",
        "price": 2499,
        "discountPrice": 1499,
        "rating": 4.9,
        "reviewCount": 460,
        "badge": "trending",
        "images": [
            "https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?w=600&q=80",
            "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80"
        ],
        "description": "Handcrafted matte textured stoneware hollow circular donut vases perfect for pampas grass, dried bouquets, and modern shelf styling.",
        "specs": [
            "Material: 100% High-grade Kaolin Ceramic fired at 1300°C",
            "Finish: Unglazed matte sandy frosted tactile finish",
            "Dimensions: Large: 21cm (H) x 19cm (W); Medium: 17cm (H) x 15cm (W)",
            "Style: Japandi / Scandinavian boho hollow donut aesthetic",
            "Packaging: Multi-layer drop-proof foam packaging"
        ],
        "stock": 80
    },
    {
        "id": "p_home_brass_diya",
        "name": "Pure Brass Akhand Diya with Heat Resistant Glass Chimney",
        "category": "Home & Kitchen",
        "subcategory": "Home Decor",
        "brand": "Solimo",
        "price": 1299,
        "discountPrice": 799,
        "rating": 4.9,
        "reviewCount": 920,
        "images": [
            "https://images.unsplash.com/photo-1605371924599-2d0365da1ae0?w=600&q=80",
            "https://images.unsplash.com/photo-1605371924599-2d0365da1ae0?w=600&q=80"
        ],
        "description": "Traditional handmade solid brass oil lamp with borosilicate glass chimney that protects flame from wind and burns continuously for hours.",
        "specs": [
            "Material: Heavy Pure Virgin Brass with Golden Lacquer Coating",
            "Chimney: Thermal shock-resistant Borosilicate glass chimney",
            "Dimensions: 14cm (H) x 9.5cm (Base Diameter); Weight: 380 grams",
            "Burn Time: Burns continuously for 12+ hours on single oil fill",
            "Occasion: Daily pooja, Diwali, housewarming, and spiritual gifting"
        ],
        "stock": 140
    },
    {
        "id": "p_groc_alphonso_mango",
        "name": "Fresh Ratnagiri Alphonso Mangoes (1 Dozen Box, 12 Pcs)",
        "category": "Grocery",
        "subcategory": "Fresh Produce",
        "brand": "SriMart Fresh",
        "price": 1599,
        "discountPrice": 1299,
        "rating": 4.9,
        "reviewCount": 520,
        "badge": "trending",
        "images": [
            "https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&q=80",
            "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=600&q=80"
        ],
        "description": "Naturally ripened GI-tagged Ratnagiri Alphonso (Hapus) mangoes directly sourced from coastal Konkan orchards. Sweet, aromatic, and saffron-golden pulp.",
        "specs": [
            "Variety: 100% Authentic Ratnagiri Alphonso (GI Tagged)",
            "Quantity: 12 Selected Jumbo Mangoes (approx 250-280g each)",
            "Ripening: 100% Chemical-free natural grass ripening (No carbide)",
            "Taste: Rich creamy saffron pulp with unmatched natural aroma",
            "Packaging: Individual protective foam nets in cushioned gift crate"
        ],
        "stock": 60
    },
    {
        "id": "p_groc_hass_avocado",
        "name": "Fresh Hass Avocados (Pack of 3, 500g)",
        "category": "Grocery",
        "subcategory": "Fresh Produce",
        "brand": "SriMart Fresh",
        "price": 499,
        "discountPrice": 349,
        "rating": 4.7,
        "reviewCount": 380,
        "images": [
            "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=600&q=80",
            "https://images.unsplash.com/photo-1601039641847-7857b994d704?w=600&q=80"
        ],
        "description": "Premium buttery Haas avocados packed with heart-healthy monounsaturated fats and essential dietary fiber. Perfect for guacamole and avocado toast.",
        "specs": [
            "Variety: Premium Grade Hass Avocado",
            "Net Weight: 500g (Pack of 3 medium-large avocados)",
            "Nutrients: High in Oleic Acid, Potassium, Vitamin K and Folate",
            "Ripeness: Semi-ripe (Ready to eat in 1-2 days)",
            "Origin: Ethically grown organic certified orchards"
        ],
        "stock": 50
    },
    {
        "id": "p_groc_capsicum",
        "name": "Fresh Green Capsicum (Bell Pepper, 500g)",
        "category": "Grocery",
        "subcategory": "Fresh Produce",
        "brand": "SriMart Fresh",
        "price": 65,
        "discountPrice": 45,
        "rating": 4.8,
        "reviewCount": 650,
        "images": [
            "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600&q=80",
            "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&q=80"
        ],
        "description": "Farm-fresh crispy green bell peppers packed with Vitamin C and natural crunch. Ideal for stir-fries, pizza toppings, and stuffed curries.",
        "specs": [
            "Weight: 500 grams (approx 3-4 fresh pieces)",
            "Source: Directly harvested from local hydroponic polyhouses",
            "Quality: Crisp, firm skin with no pesticide residues",
            "Storage: Refrigerate in perforated vegetable bags for up to 7 days",
            "Vitamins: Loaded with Vitamin A, Vitamin C, and antioxidants"
        ],
        "stock": 120
    },
    {
        "id": "p_groc_cucumber",
        "name": "Hydroponic English Cucumbers (Pack of 2, 500g)",
        "category": "Grocery",
        "subcategory": "Fresh Produce",
        "brand": "SriMart Fresh",
        "price": 55,
        "discountPrice": 38,
        "rating": 4.8,
        "reviewCount": 410,
        "images": [
            "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=600&q=80",
            "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&q=80"
        ],
        "description": "Thin-skinned seedless English cucumbers grown hydroponically without harsh soil fertilizers. Ultra crisp, juicy, and never bitter.",
        "specs": [
            "Type: Seedless English Greenhouse Variety",
            "Net Weight: 500g (Pack of 2 individually shrink-wrapped)",
            "Skin: Thin tender skin that does not require peeling",
            "Water Content: 96% Natural hydration with low calories",
            "Best for: Salads, detox water, wraps, and raita"
        ],
        "stock": 90
    },
    {
        "id": "p_groc_broccoli",
        "name": "Fresh Green Farm Broccoli (Pack of 1, 500g)",
        "category": "Grocery",
        "subcategory": "Fresh Produce",
        "brand": "SriMart Fresh",
        "price": 90,
        "discountPrice": 65,
        "rating": 4.7,
        "reviewCount": 330,
        "images": [
            "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600&q=80",
            "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&q=80"
        ],
        "description": "Vibrant dark green broccoli florets harvested early morning to lock in freshness, dietary fiber, and sulforaphane antioxidants.",
        "specs": [
            "Net Weight: 500g Single Head",
            "Cultivation: Organic farming practices, non-GMO",
            "Nutrition: Rich in Sulforaphane, Vitamin K, and Folate",
            "Prep: Steaming, roasting, stir frying, or creamy soup",
            "Delivery: Chilled temperature-controlled express dispatch"
        ],
        "stock": 80
    },
    {
        "id": "p_groc_amul_ghee",
        "name": "Amul Pure Cow Ghee Tin (1 Litre)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "Amul",
        "price": 650,
        "discountPrice": 585,
        "rating": 4.9,
        "reviewCount": 1650,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&q=80",
            "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&q=80"
        ],
        "description": "Traditional golden granular cow ghee made from fresh grass-fed cow milk fat. Rich in aroma, natural fat-soluble vitamins, and authentic taste.",
        "specs": [
            "Volume: 1 Litre (Tightly sealed airtight tin)",
            "Texture: Natural golden danedaar (granular) texture",
            "Nutrients: Rich source of Vitamin A, D, E, K and natural CLA",
            "Shelf Life: 12 Months from manufacturing date",
            "Purity: 100% Pure Milk Fat with no preservatives or artificial colors"
        ],
        "stock": 150
    },
    {
        "id": "p_groc_epigamia_yogurt",
        "name": "Epigamia Greek Yogurt Natural & Wild Strawberry (Pack of 4, 100g each)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "Epigamia",
        "price": 240,
        "discountPrice": 199,
        "rating": 4.8,
        "reviewCount": 490,
        "images": [
            "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&q=80",
            "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&q=80"
        ],
        "description": "Thick, creamy Greek yogurt strained authentically to deliver twice the protein of regular curd with real fruit chunks and zero preservatives.",
        "specs": [
            "Pack Size: 4 x 100g cups (2 Wild Strawberry + 2 Natural Alphonso)",
            "Protein: 6g to 8g high-quality protein per 100g cup",
            "Live Cultures: Fortified with gut-friendly active probiotics",
            "Fat Content: Low fat, no added synthetic colors or gelatins",
            "Storage: Keep refrigerated at 4°C"
        ],
        "stock": 80
    },
    {
        "id": "p_groc_britannia_cheese",
        "name": "Britannia Processed Cheese Slices (Pack of 10 Slices, 200g)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "Britannia",
        "price": 165,
        "discountPrice": 135,
        "rating": 4.8,
        "reviewCount": 890,
        "images": [
            "https://images.unsplash.com/photo-1552767059-ce182ead6c1b?w=600&q=80",
            "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&q=80"
        ],
        "description": "Individually wrapped creamy cheddar-blend cheese slices that melt perfectly on burgers, grilled sandwiches, and homemade pizzas.",
        "specs": [
            "Quantity: 10 Individually wrapped slices (200g net weight)",
            "Calcium: 1 slice contains as much calcium as a full glass of cow milk",
            "Melting: Superior gooey meltability on hot pans and toasters",
            "Shelf Life: 9 Months under refrigeration",
            "Flavor: Mild, creamy savory cheddar taste"
        ],
        "stock": 130
    },
    {
        "id": "p_groc_wheat_bread",
        "name": "Nature's Own 100% Whole Wheat Artisan Bread (400g Loaf)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "Nature's Own",
        "price": 60,
        "discountPrice": 48,
        "rating": 4.7,
        "reviewCount": 740,
        "images": [
            "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80",
            "https://images.unsplash.com/photo-1589367920969-ab8e050bbb04?w=600&q=80"
        ],
        "description": "Daily baked artisanal brown bread prepared from 100% stoneground whole wheat flour with zero maida, zero trans fat, and zero palm oil.",
        "specs": [
            "Net Weight: 400g Pre-sliced loaf (approx 14-16 slices)",
            "Flour: 100% Whole Wheat Atta (Zero refined maida)",
            "Fiber: 4.5g natural dietary fiber per serving",
            "Oil: Cold-pressed sunflower oil, strictly no hydrogenated fats",
            "Freshness: Baked daily and delivered within 12 hours"
        ],
        "stock": 90
    },
    {
        "id": "p_groc_amul_butter",
        "name": "Amul Pasteurised Salted Butter (500g Brick)",
        "category": "Grocery",
        "subcategory": "Dairy & Bakery",
        "brand": "Amul",
        "price": 275,
        "discountPrice": 245,
        "rating": 4.9,
        "reviewCount": 2400,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&q=80",
            "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&q=80"
        ],
        "description": "The Taste of India. Iconic pasteurised butter made from fresh dairy milk fat and common salt. Irreplaceable on toasts, dosas, and parathas.",
        "specs": [
            "Net Weight: 500 grams in foil wrapped inner pack",
            "Ingredients: Milk Fat, Common Salt, Permitted Natural Color (Annatto)",
            "Milk Fat Content: Minimum 80% rich dairy fat",
            "Storage: Store refrigerated at 4°C or below",
            "Origin: Gujarat Cooperative Milk Marketing Federation (GCMMF)"
        ],
        "stock": 200
    },
    {
        "id": "p_groc_nutraj_almonds",
        "name": "Nutraj California Raw Premium Whole Almonds (500g Pouch)",
        "category": "Grocery",
        "subcategory": "Snacks & Dry Fruits",
        "brand": "Nutraj",
        "price": 549,
        "discountPrice": 399,
        "rating": 4.8,
        "reviewCount": 1100,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&q=80",
            "https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=600&q=80"
        ],
        "description": "100% natural, crisp, unpolished Nonpareil California badam packed with Vitamin E, plant protein, magnesium, and dietary fiber.",
        "specs": [
            "Grade: California Nonpareil Supreme 23/25 size",
            "Weight: 500g in reusable ziplock vacuum pouch",
            "Benefits: Enhances brain memory, supports heart health and glowing skin",
            "Purity: 100% Natural, zero artificial preservatives, non-GMO",
            "Shelf Life: 12 Months from packaging date"
        ],
        "stock": 120
    },
    {
        "id": "p_groc_farmley_cashews",
        "name": "Farmley Premium Jumbo Roasted Salted Cashews W240 (500g)",
        "category": "Grocery",
        "subcategory": "Snacks & Dry Fruits",
        "brand": "Farmley",
        "price": 699,
        "discountPrice": 499,
        "rating": 4.8,
        "reviewCount": 820,
        "images": [
            "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&q=80",
            "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&q=80"
        ],
        "description": "Direct-from-farm whole Jumbo W240 grade kaju slowly roasted in rock salt for maximum nutty crunch with zero cholesterol.",
        "specs": [
            "Grade: Premium Whole W240 Jumbo Cashew Kernels",
            "Processing: Slow dry-roasted with Himalayan pink rock salt",
            "Weight: 500g Airtight Pet Jar",
            "Oil: 100% Oil-free dry roasting",
            "Origin: Mangalore & Goa certified partner farms"
        ],
        "stock": 100
    },
    {
        "id": "p_groc_rolled_oats",
        "name": "True Elements 100% Whole Rolled Oats (1kg Pouch)",
        "category": "Grocery",
        "subcategory": "Snacks & Dry Fruits",
        "brand": "True Elements",
        "price": 360,
        "discountPrice": 249,
        "rating": 4.8,
        "reviewCount": 940,
        "images": [
            "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80",
            "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80"
        ],
        "description": "Certified gluten-free jumbo whole grain rolled oats loaded with soluble Beta-Glucan fiber for steady morning energy and weight management.",
        "specs": [
            "Net Weight: 1000g (1 kg)",
            "Grain: 100% Whole Grain Jumbo Steamed Rolled Oats",
            "Beta-Glucan: 4.2g Soluble heart-healthy fiber per 100g",
            "Sugar: 0% Added Sugars, zero artificial flavours or preservatives",
            "Prep: Ideal for overnight oatmeal, granola, protein porridge and smoothies"
        ],
        "stock": 110
    },
    {
        "id": "p_groc_coconut_water",
        "name": "Raw Pressery 100% Pure Organic Coconut Water (1 Litre Bottle)",
        "category": "Grocery",
        "subcategory": "Snacks & Dry Fruits",
        "brand": "Raw Pressery",
        "price": 220,
        "discountPrice": 175,
        "rating": 4.7,
        "reviewCount": 630,
        "images": [
            "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=600&q=80",
            "https://images.unsplash.com/photo-1556881286-fc6915169721?w=600&q=80"
        ],
        "description": "Naturally sweet and packed with five essential natural electrolytes (potassium, sodium, magnesium, calcium, and phosphorus) with zero added sugar.",
        "specs": [
            "Volume: 1000ml (1 Litre recyclable PET bottle)",
            "Ingredients: 100% Tender Coconut Water (No concentrates, No water added)",
            "Sugar: Naturally occurring fruit sugars only (Zero added sugar)",
            "Hydration: Natural isotonic electrolyte replenishment after workout",
            "Processing: High Pressure Processing (HPP) preserving raw enzymes"
        ],
        "stock": 95
    },
    {
        "id": "p_groc_happilo_raisins",
        "name": "Happilo Premium Afghan Green Seedless Raisins (500g)",
        "category": "Grocery",
        "subcategory": "Snacks & Dry Fruits",
        "brand": "Happilo",
        "price": 375,
        "discountPrice": 249,
        "rating": 4.8,
        "reviewCount": 710,
        "images": [
            "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&q=80",
            "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&q=80"
        ],
        "description": "Long, sweet, seedless Afghan kishmish naturally shade-dried to retain high iron content, dietary antioxidants, and natural juicy sweetness.",
        "specs": [
            "Origin: 100% Authentic Afghan Kandahar Long Green Kishmish",
            "Weight: 500g in stay-fresh resealable standing pouch",
            "Iron: Rich source of bio-available iron and dietary copper",
            "Glazing: 100% Chemical-free, no sulphur dioxide bleaching",
            "Usage: Snacking, festive puddings, biryani, and cereal toppings"
        ],
        "stock": 115
    },
    {
        "id": "p_groc_olive_oil",
        "name": "Borges Extra Virgin Olive Oil Cold Extracted Glass Bottle (1 Litre)",
        "category": "Grocery",
        "subcategory": "Snacks & Dry Fruits",
        "brand": "Borges",
        "price": 1650,
        "discountPrice": 1199,
        "rating": 4.9,
        "reviewCount": 1420,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80",
            "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&q=80"
        ],
        "description": "First cold-extracted extra virgin olive oil from Mediterranean Spanish olive groves. Delicate aroma, low acidity, and rich in natural polyphenols.",
        "specs": [
            "Volume: 1 Litre UV-protective dark green glass bottle",
            "Extraction: First Cold Pressing (under 27°C)",
            "Acidity: Maximum 0.5% Free Acidity (Premium EVOO Standard)",
            "Culinary Use: Drizzling over salads, pasta, sautéing, dips and dressings",
            "Origin: 100% Spanish Arbequina and Picual olive fruit blend"
        ],
        "stock": 75
    },
    {
        "id": "p_toys_ironman",
        "name": "Marvel Avengers Titan Hero Series Iron Man 12-inch Action Figure",
        "category": "Toys",
        "subcategory": "Action Figures",
        "brand": "Marvel",
        "price": 1499,
        "discountPrice": 999,
        "rating": 4.8,
        "reviewCount": 880,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&q=80",
            "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&q=80"
        ],
        "description": "Poseable 12-inch Iron Man armored superhero figure inspired by the Marvel Cinematic Universe with blast-gear port on back.",
        "specs": [
            "Height: 12 Inches (30 cm) with 5 points of articulation",
            "Design: Classic red and gold Mark 85 armor detailing",
            "Compatibility: Compatible with Titan Hero Blast Gear accessories (sold separately)",
            "Material: Non-toxic high-impact durable ABS plastic",
            "Age Group: 4 Years and above"
        ],
        "stock": 90
    },
    {
        "id": "p_toys_transformers",
        "name": "Transformers Cyberverse Bumblebee Converting Action Figure",
        "category": "Toys",
        "subcategory": "Action Figures",
        "brand": "Transformers",
        "price": 1999,
        "discountPrice": 1399,
        "rating": 4.7,
        "reviewCount": 420,
        "images": [
            "https://images.unsplash.com/photo-1563089145-599997674d42?w=600&q=80",
            "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&q=80"
        ],
        "description": "2-in-1 converting toy that effortlessly transforms from heroic Autobot Bumblebee robot into a sleek yellow sports car in 19 simple steps.",
        "specs": [
            "Transformation: Converts between robot and muscle car in 19 steps",
            "Height: 7.5 Inches (19 cm) in robot mode",
            "Action Attack: Signature Sting Shot attack move activated in vehicle mode",
            "Finish: High-gloss yellow and black metallic finish",
            "Age Recommendation: 6 Years and up"
        ],
        "stock": 65
    },
    {
        "id": "p_toys_lego_bugatti",
        "name": "LEGO Technic Bugatti Bolide Agile Blue Racing Car (905 Pieces)",
        "category": "Toys",
        "subcategory": "Building Sets",
        "brand": "LEGO",
        "price": 5499,
        "discountPrice": 4299,
        "rating": 4.9,
        "reviewCount": 650,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=600&q=80",
            "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&q=80"
        ],
        "description": "Authentic engineering replica featuring working W16 engine with moving pistons, functional steering, and scissor opening doors.",
        "specs": [
            "Piece Count: 905 Pieces of precision LEGO Technic elements",
            "Working Mechanisms: W16 Engine, functional steering wheel, scissor doors",
            "Colorway: Striking aerodynamic blue and black racing livery with authentic decals",
            "Dimensions: 8cm (H) x 31cm (L) x 13cm (W)",
            "App: 3D interactive building guides via LEGO Builder App"
        ],
        "stock": 45
    },
    {
        "id": "p_toys_magnatiles",
        "name": "Magna-Tiles 100-Piece Clear Colors Magnetic Building Blocks Set",
        "category": "Toys",
        "subcategory": "Building Sets",
        "brand": "Magna-Tiles",
        "price": 8999,
        "discountPrice": 6999,
        "rating": 4.9,
        "reviewCount": 780,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&q=80",
            "https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?w=600&q=80"
        ],
        "description": "The pioneer in 3D magnetic building. Translucent jewel-tone geometric tiles spark boundless architectural creativity and spatial reasoning.",
        "specs": [
            "Pieces: 100 Translucent Magnetic Tiles (Squares, equilateral, right, and isosceles triangles)",
            "Safety: Riveted sonic-welded food-grade non-toxic MABS plastic (BPA-free)",
            "Magnets: Ceramic high-strength neodymium magnets securely encapsulated inside",
            "STEM Certified: Endorsed for cognitive STEM and spatial development",
            "Age Group: 3 Years to 99 Years"
        ],
        "stock": 55
    },
    {
        "id": "p_toys_barbie_villa",
        "name": "Barbie Dreamhouse 3-Story Luxury 10-Room Townhouse Villa Playset",
        "category": "Toys",
        "subcategory": "Dolls & Playsets",
        "brand": "Barbie",
        "price": 16999,
        "discountPrice": 12999,
        "rating": 4.8,
        "reviewCount": 390,
        "images": [
            "https://images.unsplash.com/photo-1535572290543-960a8046f5af?w=600&q=80",
            "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&q=80"
        ],
        "description": "Over 3 feet tall with 10 indoor and outdoor living areas, customizable lights, 8 sound effects, elevator lift, and spiraling pool slide.",
        "specs": [
            "Dimensions: 43 Inches (109 cm) Tall and 41 Inches (104 cm) Wide",
            "Rooms: 10 Fully furnished play zones across 3 interactive levels",
            "Interactive: Integrated sound and LED light effects for day, night, party, and relax modes",
            "Accessories: Includes 75+ pieces of furniture, pet puppy, pool, and slide",
            "Power: Requires 3x AA batteries (not included)"
        ],
        "stock": 25
    },
    {
        "id": "p_toys_playdoh_set",
        "name": "Play-Doh Kitchen Creations Deluxe Cookie Maker Playset (with 5 Cans)",
        "category": "Toys",
        "subcategory": "Dolls & Playsets",
        "brand": "Play-Doh",
        "price": 999,
        "discountPrice": 699,
        "rating": 4.8,
        "reviewCount": 920,
        "images": [
            "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&q=80",
            "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&q=80"
        ],
        "description": "Little chefs can stamp, shape, and decorate wacky pretend cookies with cookie sheet, rolling pin, frosting extruder, and 5 colorful Play-Doh tubs.",
        "specs": [
            "Includes: 4 Cookie Cutters, Textured Rolling Pin, Frosting Extruder, Spatula, Plate",
            "Play-Doh: 5 Cans of non-toxic compound (approx 280g total)",
            "Safety: Non-toxic, conform to ASTM D-4236 (wheat based)",
            "Creative Play: Enhances fine motor skills and sensory exploration",
            "Age Group: 3 Years and up"
        ],
        "stock": 110
    },
    {
        "id": "p_toys_nerf_blaster",
        "name": "Nerf Elite 2.0 Commander RD-6 Rotating Drum Motorized Blaster",
        "category": "Toys",
        "subcategory": "Blasters & Vehicles",
        "brand": "Nerf",
        "price": 1499,
        "discountPrice": 999,
        "rating": 4.7,
        "reviewCount": 860,
        "images": [
            "https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=600&q=80",
            "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&q=80"
        ],
        "description": "Tactical blaster with 6-dart rotating cylinder, 3 tactical rails, barrel and stock attachment points, and fires darts up to 90 feet (27 meters).",
        "specs": [
            "Drum: 6-Dart Rotating Drum with slam-fire action",
            "Darts: Includes 12 Official Nerf Elite foam darts",
            "Range: Fires darts up to 90 feet (27 meters)",
            "Customization: 3 Tactical rails and barrel/stock attachment points",
            "Power: Manual spring powered (No batteries required)"
        ],
        "stock": 95
    },
    {
        "id": "p_toys_hotwheels_pack",
        "name": "Hot Wheels 20-Car Die-Cast Collector Gift Pack (1:64 Scale)",
        "category": "Toys",
        "subcategory": "Blasters & Vehicles",
        "brand": "Hot Wheels",
        "price": 2499,
        "discountPrice": 1799,
        "rating": 4.9,
        "reviewCount": 1540,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?w=600&q=80",
            "https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=600&q=80"
        ],
        "description": "Jumpstart an instant collection with 20 authentic 1:64 scale die-cast metal muscle cars, racecars, and fantasy cruisers in a display gift box.",
        "specs": [
            "Quantity: 20 Individual Die-Cast Cars in 1 Collector Box",
            "Scale: 1:64 Precision Scale die-cast metal body with rolling wheels",
            "Variety: Curated assortment of hot rods, exotic supercars, and track stars",
            "Track Compatible: Compatible with all Hot Wheels orange tracks and loops",
            "Age Group: 3 Years to adult collectors"
        ],
        "stock": 130
    },
    {
        "id": "p_toys_catan_game",
        "name": "Catan Board Game (5th Edition - The Island Strategy Game)",
        "category": "Toys",
        "subcategory": "Board Games",
        "brand": "Catan",
        "price": 3499,
        "discountPrice": 2699,
        "rating": 4.9,
        "reviewCount": 680,
        "images": [
            "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=600&q=80",
            "https://images.unsplash.com/photo-1611195974226-a6a9be9dd763?w=600&q=80"
        ],
        "description": "The multi-million selling world classic. Picture yourself in the era of discovery: harvest grain, trade wool and ore, and build settlements on the isle of Catan.",
        "specs": [
            "Players: 3 to 4 Players (Expandable to 6 with expansion)",
            "Playing Time: 60 to 90 Minutes of strategic trading and building",
            "Components: 19 Hexagonal terrain tiles, 95 Resource cards, 16 Cities, 24 Settlements",
            "Replayability: Modular variable hex board layout changes every single game",
            "Awards: Game of the Century, Origins Hall of Fame"
        ],
        "stock": 50
    },
    {
        "id": "p_toys_natgeo_microscope",
        "name": "National Geographic Dual LED Student Microscope Discovery STEM Kit",
        "category": "Toys",
        "subcategory": "Educational",
        "brand": "National Geographic",
        "price": 3999,
        "discountPrice": 2799,
        "rating": 4.8,
        "reviewCount": 440,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=600&q=80",
            "https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=600&q=80"
        ],
        "description": "Inspire the next generation of scientists with 20x and 50x optical glass magnification, top and bottom dual LED lights, and 50+ specimen accessories.",
        "specs": [
            "Magnification: 20x and 50x wide-field all-glass optical eyepieces",
            "Illumination: Dual LED lights for viewing both translucent and opaque 3D objects",
            "Accessories: 10 Prepared biological slides, 10 blank slides, pipette, tweezers, brine shrimp hatchery",
            "Guide: Full-color National Geographic microscope learning guide book",
            "Power: 2x AA Batteries (included)"
        ],
        "stock": 60
    },
    {
        "id": "p_beauty_dermaco_sunscreen",
        "name": "The Derma Co 1% Hyaluronic Sunscreen Aqua Gel SPF 50 PA++++ (50g)",
        "category": "Beauty",
        "subcategory": "Sunscreens",
        "brand": "The Derma Co",
        "price": 499,
        "discountPrice": 399,
        "rating": 4.8,
        "reviewCount": 1450,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
            "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&q=80"
        ],
        "description": "Feather-light hydrating aqua gel formula infused with Hyaluronic Acid and Vitamin E that absorbs like water with zero white cast.",
        "specs": [
            "Protection: Broad Spectrum SPF 50 with PA++++ rating",
            "Active Ingredients: 1% Pure Hyaluronic Acid, 1% Vitamin E, Titanium Dioxide",
            "Texture: Ultra-lightweight non-greasy aqua water gel",
            "Blue Light: Protects against both UV rays and blue light emitted by screens",
            "Skin Type: Suitable for All Skin Types including acne-prone and sensitive"
        ],
        "stock": 130
    },
    {
        "id": "p_beauty_hydro_boost",
        "name": "Neutrogena Hydro Boost Hyaluronic Acid Water Gel Moisturizer (50g)",
        "category": "Beauty",
        "subcategory": "Moisturizers",
        "brand": "Neutrogena",
        "price": 1150,
        "discountPrice": 849,
        "rating": 4.8,
        "reviewCount": 1820,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=600&q=80",
            "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80"
        ],
        "description": "Dermatologist-tested water gel moisturizer clinically proven to instantly deliver 6x more hydration that lasts for 72 hours.",
        "specs": [
            "Formulation: Oil-free, non-comedogenic water gel with Natural Moisturizing Factors (NMF)",
            "Hydration: Clinically proven 72-hour moisture lock",
            "Key Ingredients: Purified Hyaluronic Acid, Amino Acids, and Electrolytes",
            "Feel: Absorbs instantly without greasy sticky residue",
            "Packaging: 50g Glass Jar"
        ],
        "stock": 95
    },
    {
        "id": "p_beauty_cetaphil_cleanser",
        "name": "Cetaphil Gentle Skin Cleanser for Dry to Normal Sensitive Skin (250ml)",
        "category": "Beauty",
        "subcategory": "Face Wash & Cleansers",
        "brand": "Cetaphil",
        "price": 635,
        "discountPrice": 499,
        "rating": 4.9,
        "reviewCount": 2100,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80"
        ],
        "description": "#1 Dermatologist recommended cleanser. Soap-free, fragrance-free formula that cleanses while actively preserving skin's natural moisture barrier.",
        "specs": [
            "Volume: 250ml Pump Bottle",
            "Formula: Soap-Free, Paraben-Free, Fragrance-Free, Hypoallergenic",
            "Niacinamide: Fortified with Vitamin B3 (Niacinamide), Vitamin B5 (Panthenol), and Hydrating Glycerin",
            "Clinical: Defends against 5 signs of skin sensitivity (dryness, irritation, roughness, tightness, weakened barrier)",
            "Usage: Can be used with or without water"
        ],
        "stock": 140
    },
    {
        "id": "p_beauty_salicylic_serum",
        "name": "Minimalist 2% Salicylic Acid Face Serum with Oligopeptide (30ml)",
        "category": "Beauty",
        "subcategory": "Serums & Treatments",
        "brand": "Minimalist",
        "price": 549,
        "discountPrice": 449,
        "rating": 4.8,
        "reviewCount": 1420,
        "images": [
            "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80",
            "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80"
        ],
        "description": "Daily gentle exfoliating serum with 2% Salicylic Acid (BHA) that easily penetrates pore linings to eliminate blackheads, whiteheads, and prevent active acne.",
        "specs": [
            "Active Actives: 2% Pure Salicylic Acid (BHA) + Oligopeptide-10 + Aloe Vera",
            "Skin Concern: Blackheads, whiteheads, active acne, excess pore sebum",
            "Texture: Water-light fast-absorbing soothing serum",
            "Safety: Dermatologically tested, fragrance-free, non-comedogenic",
            "Volume: 30ml UV-protected amber glass dropper flacon"
        ],
        "stock": 100
    },
    {
        "id": "p_beauty_maybelline_mascara",
        "name": "Maybelline New York Colossal Waterproof Mascara (Glam Black, 10ml)",
        "category": "Beauty",
        "subcategory": "Makeup",
        "brand": "Maybelline",
        "price": 499,
        "discountPrice": 349,
        "rating": 4.8,
        "reviewCount": 1950,
        "images": [
            "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&q=80",
            "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80"
        ],
        "description": "Mega brush instantly loads lashes with 2x collagen-infused formula for up to 9x instant volume with zero clumps and all-day smudge-proof wear.",
        "specs": [
            "Volume: 10ml in Iconic Yellow Flacon",
            "Wear: 24-Hour Waterproof and Smudge-Proof",
            "Brush: Patented Mega Brush with double-curved bristles",
            "Ophthalmologist Tested: Safe for contact lens wearers",
            "Shade: Glam Deep Carbon Black"
        ],
        "stock": 125
    },
    {
        "id": "p_beauty_mac_foundation",
        "name": "M.A.C Studio Fix Fluid Foundation SPF 15 (30ml)",
        "category": "Beauty",
        "subcategory": "Makeup",
        "brand": "M.A.C",
        "price": 3600,
        "discountPrice": 2899,
        "rating": 4.9,
        "reviewCount": 920,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&q=80",
            "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&q=80"
        ],
        "description": "Modern matte liquid foundation with 24-hour buildable medium-to-full coverage that controls shine and smooths skin texture.",
        "specs": [
            "Finish: Natural Matte with pore-minimizing soft focus effect",
            "Coverage: Medium to full buildable coverage with 24-hour non-fading wear",
            "Sun Protection: Broad spectrum SPF 15",
            "Oil Control: Oil-free formulation controls shine for 8 hours",
            "Volume: 30ml Glass Bottle"
        ],
        "stock": 50
    },
    {
        "id": "p_beauty_versace_perfume",
        "name": "Versace Dylan Blue Pour Homme Eau De Toilette (100ml)",
        "category": "Beauty",
        "subcategory": "Fragrance",
        "brand": "Versace",
        "price": 8500,
        "discountPrice": 6299,
        "rating": 4.9,
        "reviewCount": 710,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80",
            "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80"
        ],
        "description": "A sensual, Mediterranean fougere fragrance featuring notes of Calabrian bergamot, aquatic accords, violet leaf, ambrox, and organic patchouli.",
        "specs": [
            "Type: Eau De Toilette (EDT) Spray for Men (100ml)",
            "Top Notes: Calabrian Bergamot, Grapefruit, Fig Leaves, Aquatic Notes",
            "Heart Notes: Violet Leaf, Papyrus Wood, Organic Patchouli, Black Pepper, Ambrox",
            "Base Notes: Mineral Musk, Tonka Bean, Saffron, Pyrogenic Incense",
            "Bottle: Deep Mediterranean blue glass flacon with golden Medusa emblem"
        ],
        "stock": 40
    },
    {
        "id": "p_books_deepwork",
        "name": "Deep Work: Rules for Focused Success in a Distracted World by Cal Newport",
        "category": "Books",
        "subcategory": "Self-Help & Productivity",
        "brand": "Grand Central Publishing",
        "price": 599,
        "discountPrice": 389,
        "rating": 4.9,
        "reviewCount": 1140,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80",
            "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80"
        ],
        "description": "Wall Street Journal Bestseller. A groundbreaking guide on how to cultivate intense focus in a world overflowing with digital noise and endless distraction.",
        "specs": [
            "Author: Cal Newport (Computer Science Professor at Georgetown University)",
            "Format: Paperback, 304 Pages",
            "Publisher: Grand Central Publishing / Piatkus",
            "Language: English",
            "ISBN: 978-0349411903"
        ],
        "stock": 90
    },
    {
        "id": "p_books_canthurtme",
        "name": "Can't Hurt Me: Master Your Mind and Defy the Odds by David Goggins",
        "category": "Books",
        "subcategory": "Self-Help & Productivity",
        "brand": "Lioncrest Publishing",
        "price": 799,
        "discountPrice": 549,
        "rating": 4.9,
        "reviewCount": 2100,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80"
        ],
        "description": "For David Goggins, childhood was a nightmare. Through self-discipline and mental toughness, he transformed himself into a Navy SEAL and ultra-endurance athlete.",
        "specs": [
            "Author: David Goggins",
            "Format: Paperback, 364 Pages with photographic plates",
            "Concept: The 40% Rule, Taking Souls, and Building Mental Calluses",
            "Language: English",
            "ISBN: 978-1544512280"
        ],
        "stock": 120
    },
    {
        "id": "p_books_intelligent_investor",
        "name": "The Intelligent Investor: The Definitive Book on Value Investing by Benjamin Graham",
        "category": "Books",
        "subcategory": "Finance & Investing",
        "brand": "HarperBusiness",
        "price": 899,
        "discountPrice": 599,
        "rating": 4.9,
        "reviewCount": 1850,
        "images": [
            "https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=600&q=80",
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80"
        ],
        "description": "Warren Buffett calls it 'by far the best book on investing ever written'. Master the principles of value investing and long-term financial security.",
        "specs": [
            "Author: Benjamin Graham (Updated with commentary by Jason Zweig)",
            "Format: Paperback, 640 Pages",
            "Publisher: HarperBusiness Essentials Edition",
            "Topic: Value Investing, Mr. Market, Margin of Safety, Stock Market Psychology",
            "ISBN: 978-0060555665"
        ],
        "stock": 85
    },
    {
        "id": "p_books_richdad",
        "name": "Rich Dad Poor Dad: What the Rich Teach Their Kids About Money by Robert Kiyosaki",
        "category": "Books",
        "subcategory": "Finance & Investing",
        "brand": "Plata Publishing",
        "price": 499,
        "discountPrice": 320,
        "rating": 4.8,
        "reviewCount": 3100,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=600&q=80",
            "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80"
        ],
        "description": "The #1 Personal Finance book of all time. Explodes the myth that you need to earn a high income to become rich and teaches financial literacy.",
        "specs": [
            "Author: Robert T. Kiyosaki",
            "Edition: 25th Anniversary Expanded Edition",
            "Format: Paperback, 336 Pages",
            "Key Themes: Assets vs Liabilities, Cash Flow, Passive Income, Tax Strategy",
            "ISBN: 978-1612681139"
        ],
        "stock": 160
    },
    {
        "id": "p_books_sapiens",
        "name": "Sapiens: A Brief History of Humankind by Yuval Noah Harari",
        "category": "Books",
        "subcategory": "History & Science",
        "brand": "Harper",
        "price": 699,
        "discountPrice": 479,
        "rating": 4.9,
        "reviewCount": 2600,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&q=80",
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80"
        ],
        "description": "From a renowned historian, an epic narrative that explores how Homo sapiens conquered the globe through cognitive, agricultural, and scientific revolutions.",
        "specs": [
            "Author: Yuval Noah Harari",
            "Format: Paperback, 498 Pages with diagrams and photographs",
            "Publisher: Vintage / Harper",
            "Subject: World History, Evolutionary Anthropology, Human Civilization",
            "ISBN: 978-0099590088"
        ],
        "stock": 110
    },
    {
        "id": "p_books_brief_history_time",
        "name": "A Brief History of Time by Stephen Hawking",
        "category": "Books",
        "subcategory": "History & Science",
        "brand": "Bantam Books",
        "price": 599,
        "discountPrice": 399,
        "rating": 4.8,
        "reviewCount": 1420,
        "images": [
            "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&q=80",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80"
        ],
        "description": "Stephen Hawking's international bestseller that explains black holes, quantum mechanics, the Big Bang, and the nature of time in lucid language.",
        "specs": [
            "Author: Stephen Hawking (Foreword by Carl Sagan)",
            "Format: Paperback, 256 Pages with illustrations",
            "Publisher: Bantam Classics",
            "Field: Theoretical Physics, Cosmology, Astrophysics",
            "ISBN: 978-0553380163"
        ],
        "stock": 75
    },
    {
        "id": "p_books_1984",
        "name": "1984 (Nineteen Eighty-Four) by George Orwell (Centennial Edition)",
        "category": "Books",
        "subcategory": "Fiction",
        "brand": "Signet Classics",
        "price": 399,
        "discountPrice": 249,
        "rating": 4.9,
        "reviewCount": 2800,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&q=80",
            "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?w=600&q=80"
        ],
        "description": "The definitive dystopian masterpiece. Follow Winston Smith as he wrestles with Big Brother, surveillance, doublethink, and totalitarian power.",
        "specs": [
            "Author: George Orwell",
            "Format: Paperback, 328 Pages",
            "Genre: Classic Dystopian Fiction, Political Satire",
            "Publisher: Signet Classics / Penguin Books",
            "ISBN: 978-0451524935"
        ],
        "stock": 140
    },
    {
        "id": "p_books_alchemist",
        "name": "The Alchemist: A Fable About Following Your Dream by Paulo Coelho",
        "category": "Books",
        "subcategory": "Fiction",
        "brand": "HarperOne",
        "price": 399,
        "discountPrice": 279,
        "rating": 4.8,
        "reviewCount": 3500,
        "images": [
            "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&q=80",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80"
        ],
        "description": "Over 65 million copies sold. The magical journey of Santiago, an Andalusian shepherd boy who yearns to travel in search of worldly treasure.",
        "specs": [
            "Author: Paulo Coelho (Translated by Alan R. Clarke)",
            "Format: Paperback, 208 Pages",
            "Themes: Destiny, Personal Legend, Love, Faith and Omens",
            "Publisher: HarperOne 25th Anniversary Edition",
            "ISBN: 978-0062315007"
        ],
        "stock": 180
    },
    {
        "id": "p_books_thinking_bets",
        "name": "Thinking in Bets: Making Smarter Decisions When You Don't Have All the Facts by Annie Duke",
        "category": "Books",
        "subcategory": "Non-Fiction",
        "brand": "Portfolio",
        "price": 699,
        "discountPrice": 489,
        "rating": 4.7,
        "reviewCount": 520,
        "images": [
            "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80",
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80"
        ],
        "description": "World Series of Poker champion turned business consultant Annie Duke teaches how to embrace uncertainty and make confident high-stakes decisions.",
        "specs": [
            "Author: Annie Duke (Cognitive Psychologist & Poker Champion)",
            "Format: Paperback, 288 Pages",
            "Publisher: Portfolio / Penguin Random House",
            "Topics: Probability Thinking, Overcoming Bias, Strategic Decision Making",
            "ISBN: 978-0735216358"
        ],
        "stock": 65
    },
    {
        "id": "p_books_clrs",
        "name": "Introduction to Algorithms (Fourth Edition) by Cormen, Leiserson, Rivest, Stein (CLRS)",
        "category": "Books",
        "subcategory": "Academic",
        "brand": "MIT Press",
        "price": 4999,
        "discountPrice": 3899,
        "rating": 4.9,
        "reviewCount": 890,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&q=80",
            "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80"
        ],
        "description": "The global gold-standard textbook on computer algorithms. Comprehensive and rigorous coverage with updated chapters on bipartite matching and online algorithms.",
        "specs": [
            "Authors: Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein",
            "Edition: Fourth Edition (MIT Press / PHI)",
            "Format: Hardcover, 1312 Pages",
            "Coverage: Data structures, dynamic programming, graph algorithms, NP-completeness",
            "ISBN: 978-0262046305"
        ],
        "stock": 40
    },
    {
        "id": "p_bev_bluetokai",
        "name": "Blue Tokai Vienna Roast Arabica Ground Coffee (250g Pouch)",
        "category": "Beverages",
        "subcategory": "Tea & Coffee",
        "brand": "Blue Tokai",
        "price": 490,
        "discountPrice": 420,
        "rating": 4.8,
        "reviewCount": 920,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=600&q=80",
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80"
        ],
        "description": "100% Specialty Arabica dark roast coffee with tasting notes of cocoa, toasted walnuts, and sweet caramel. Ground for French Press and South Indian Filter.",
        "specs": [
            "Origin: Estate grown single origin Chikmagalur, Karnataka",
            "Roast Level: Dark Vienna Roast with heavy body and low acidity",
            "Tasting Notes: Dark Chocolate, Oak Wood, and Toasted Almonds",
            "Grind Size: Medium-Coarse suitable for French Press & Filter",
            "Packaging: Degassing valve airtight resealable kraft pouch (250g)"
        ],
        "stock": 90
    },
    {
        "id": "p_bev_nespresso_pods",
        "name": "Nespresso Vertuo Master Origin Colombia Coffee Pods (Pack of 10)",
        "category": "Beverages",
        "subcategory": "Tea & Coffee",
        "brand": "Nespresso",
        "price": 1150,
        "discountPrice": 950,
        "rating": 4.9,
        "reviewCount": 460,
        "images": [
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80",
            "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=600&q=80"
        ],
        "description": "Late-harvest washed Arabica capsules delivering a velvety crema, winey red fruit notes, and vibrant candied berry aromas.",
        "specs": [
            "Intensity: 5/11 Smooth and aromatic profile",
            "Cup Size: Mug size (230ml serving per capsule)",
            "Compatibility: Designed exclusively for Nespresso Vertuo machines",
            "Material: 85% Recycled aluminium airtight capsules (Pack of 10)",
            "Origin: High-altitude Aguadas mountains of Colombia"
        ],
        "stock": 65
    },
    {
        "id": "p_bev_twinings_earlgrey",
        "name": "Twinings of London Earl Grey Loose Leaf Tea Tin (100g)",
        "category": "Beverages",
        "subcategory": "Tea & Coffee",
        "brand": "Twinings",
        "price": 499,
        "discountPrice": 389,
        "rating": 4.8,
        "reviewCount": 780,
        "images": [
            "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600&q=80",
            "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&q=80"
        ],
        "description": "The British royal favorite. Delicate black tea leaves blended masterfully with fragrant, zesty citrus oil of natural Italian bergamot oranges.",
        "specs": [
            "Net Weight: 100g in reusable collector's vintage metal tin",
            "Ingredients: Pure fine black tea leaves, natural bergamot flavoring (3%)",
            "Brewing: Steep 1 teaspoon in 95°C water for 3 to 4 minutes",
            "Origin: Blended in London since 1706",
            "Serving: Best enjoyed black with lemon or a light splash of milk"
        ],
        "stock": 80
    },
    {
        "id": "p_bev_vahdam_greentea",
        "name": "Vahdam Organic Himalayan Green Tea Leaves (100g Zipper Pouch)",
        "category": "Beverages",
        "subcategory": "Tea & Coffee",
        "brand": "Vahdam",
        "price": 399,
        "discountPrice": 299,
        "rating": 4.8,
        "reviewCount": 840,
        "images": [
            "https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?w=600&q=80",
            "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600&q=80"
        ],
        "description": "100% Pure, unblended whole-leaf green tea harvested from high-elevation Himalayan estates. Naturally rich in EGCG antioxidants and low caffeine.",
        "specs": [
            "Weight: 100g makes up to 50 cups",
            "Type: 100% USDA Certified Organic Whole Leaf Green Tea",
            "Antioxidants: Highest level of natural catechins and polyphenols",
            "Packaging: Nitrogen-flushed three-layer resealable moisture-proof pouch",
            "Climate Neutral: 100% Certified Plastic Neutral & Carbon Neutral brand"
        ],
        "stock": 95
    },
    {
        "id": "p_bev_nescafe_gold",
        "name": "Nescafe Gold Blend Premium Instant Soluble Coffee (100g Glass Jar)",
        "category": "Beverages",
        "subcategory": "Tea & Coffee",
        "brand": "Nescafe",
        "price": 599,
        "discountPrice": 469,
        "rating": 4.8,
        "reviewCount": 1650,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80",
            "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=600&q=80"
        ],
        "description": "Expertly crafted with mountain-grown Arabica and Robusta beans, golden roasted to release smooth, rounded flavors and unmistakable rich aroma.",
        "specs": [
            "Net Weight: 100g Premium Glass Jar with aroma-lock golden cap",
            "Blend: Mountain-grown Arabica beans ground 10 times finer",
            "Roast: Medium golden roast with creamy, velvety mouthfeel",
            "Preparation: Add 1 tsp to hot water or milk, stir and enjoy instantly",
            "Origin: Switzerland import blend"
        ],
        "stock": 130
    },
    {
        "id": "p_bev_sleepyowl_coldbrew",
        "name": "Sleepy Owl Cold Brew Coffee Brew Bags (Dark Roast, 5 Bags)",
        "category": "Beverages",
        "subcategory": "Tea & Coffee",
        "brand": "Sleepy Owl",
        "price": 450,
        "discountPrice": 350,
        "rating": 4.7,
        "reviewCount": 520,
        "images": [
            "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&q=80",
            "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=600&q=80"
        ],
        "description": "No equipment required. Simply drop a brew bag into cold water and steep in the fridge for 14-24 hours for naturally sweet, smooth, low-acid coffee.",
        "specs": [
            "Pack: 5 Giant Cold Brew Pitcher Filter Bags (Makes 1500ml cold brew)",
            "Beans: 100% Grade-A Arabica from Chikmagalur",
            "Acidity: 70% Less acidic than traditional hot brewed coffee",
            "Flavors: Naturally sweet dark chocolate and toasted caramel notes",
            "Shelf Life: 9 Months from date of packaging"
        ],
        "stock": 75
    },
    {
        "id": "p_bev_tetley_greentea",
        "name": "Tetley Pure Green Tea with Ginger, Mint & Lemon (100 Tea Bags)",
        "category": "Beverages",
        "subcategory": "Tea & Coffee",
        "brand": "Tetley",
        "price": 520,
        "discountPrice": 389,
        "rating": 4.7,
        "reviewCount": 960,
        "images": [
            "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600&q=80",
            "https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?w=600&q=80"
        ],
        "description": "Infused with 5x antioxidants and natural immune-boosting ginger root, fresh lemon citrus zest, and revitalizing garden spearmint.",
        "specs": [
            "Quantity: 100 Staple-free plastic-free unbleached tea bags",
            "Flavor: Ginger, Lemon, Mint herbal green tea blend",
            "Immunity: Enhanced with natural Vitamin C and polyphenols",
            "Detox: Zero calories without milk and sugar",
            "Brand: Tata Consumer Products Ltd"
        ],
        "stock": 110
    },
    {
        "id": "p_bev_tropicana_orange",
        "name": "Tropicana 100% Real Valencia Orange Juice (1 Litre Tetrapak)",
        "category": "Beverages",
        "subcategory": "Juices",
        "brand": "Tropicana",
        "price": 155,
        "discountPrice": 125,
        "rating": 4.8,
        "reviewCount": 1120,
        "images": [
            "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&q=80",
            "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&q=80"
        ],
        "description": "Bursting with the taste of sun-ripened Valencia oranges. Pure juice goodness with zero added sugar, artificial flavors, or chemical preservatives.",
        "specs": [
            "Volume: 1000ml (1 Litre 6-layer aseptic Tetrapak)",
            "Content: 100% Real Fruit Juice (Not from synthetic concentrate)",
            "Sugar: 0g Added Sugar (Only natural fruit fructose)",
            "Nutrients: 1 glass provides your full daily requirement of Vitamin C",
            "Serving: Best served chilled; shake well before pouring"
        ],
        "stock": 140
    },
    {
        "id": "p_bev_real_pomegranate",
        "name": "Real Activ 100% Pomegranate & Beetroot Juice (1 Litre)",
        "category": "Beverages",
        "subcategory": "Juices",
        "brand": "Real",
        "price": 170,
        "discountPrice": 139,
        "rating": 4.7,
        "reviewCount": 810,
        "images": [
            "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=600&q=80",
            "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&q=80"
        ],
        "description": "Power-packed blend of deep ruby pomegranates and vibrant farm beetroots that boost hemoglobin, blood circulation, and athletic endurance.",
        "specs": [
            "Volume: 1 Litre Tetrapak with easy-pour screw cap",
            "Ingredients: 100% Mixed Juice (Pomegranate and Beetroot blend)",
            "Attributes: No added sugar, no added preservatives, zero artificial color",
            "Cardiovascular: High in natural dietary nitrates and polyphenols",
            "Producer: Dabur India Ltd"
        ],
        "stock": 125
    },
    {
        "id": "p_bev_bnatural_mixed",
        "name": "B Natural Mixed Fruit Juice with Goodness of Fiber (1 Litre)",
        "category": "Beverages",
        "subcategory": "Juices",
        "brand": "B Natural",
        "price": 130,
        "discountPrice": 99,
        "rating": 4.8,
        "reviewCount": 750,
        "images": [
            "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&q=80",
            "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&q=80"
        ],
        "description": "Crafted from 100% Indian fruit pulps including mango, banana, pineapple, guava, and jamun, retaining all natural fruit dietary fibers.",
        "specs": [
            "Volume: 1 Litre Pack",
            "Fruit Sourcing: 100% sourced from local Indian farmers (Zero imported concentrates)",
            "Fiber: Retains rich dietary fruit pulp fiber",
            "Certification: ITC Quality Assured Clean Fruit Promise",
            "Taste: Thick, luscious natural fruit nectar"
        ],
        "stock": 135
    },
    {
        "id": "p_bev_paperboat_aamras",
        "name": "Paper Boat Aamras Alphonso Mango Drink (1 Litre Pack of 2)",
        "category": "Beverages",
        "subcategory": "Juices",
        "brand": "Paper Boat",
        "price": 240,
        "discountPrice": 189,
        "rating": 4.9,
        "reviewCount": 1320,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1546173159-315724a31696?w=600&q=80",
            "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&q=80"
        ],
        "description": "The timeless taste of grandmother's homemade aamras made with 45% rich, pulpy Alphonso mango puree and a touch of cardamom.",
        "specs": [
            "Pack: 2 x 1000ml Tetrapak Bottles",
            "Mango Pulp: Made with 45% real Alphonso mango puree",
            "Spices: Subtle hint of aromatic green cardamom",
            "Clean Label: No synthetic colors, zero artificial preservatives",
            "Brand: Hector Beverages"
        ],
        "stock": 160
    },
    {
        "id": "p_bev_ceres_grapefruit",
        "name": "Ceres 100% Ruby Red Grapefruit Juice (1 Litre Box)",
        "category": "Beverages",
        "subcategory": "Juices",
        "brand": "Ceres",
        "price": 320,
        "discountPrice": 259,
        "rating": 4.8,
        "reviewCount": 380,
        "images": [
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80",
            "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&q=80"
        ],
        "description": "Imported South African all-natural 100% ruby red grapefruit juice. Crisp, pleasantly tart, vitamin-rich, and free from added sugars.",
        "specs": [
            "Volume: 1000ml (1 Litre)",
            "Content: 100% Pure Fruit Juice Blend with Ruby Red Grapefruit",
            "Purity: No added sugar, no artificial colorings, gluten free, non-GMO",
            "Vitamins: Abundant in Vitamin C, potassium, and lycopene",
            "Origin: Western Cape, South Africa"
        ],
        "stock": 55
    },
    {
        "id": "p_bev_raw_apple",
        "name": "Raw Pressery Pure Cold Pressed Apple Juice (Pack of 4, 250ml each)",
        "category": "Beverages",
        "subcategory": "Juices",
        "brand": "Raw Pressery",
        "price": 360,
        "discountPrice": 289,
        "rating": 4.8,
        "reviewCount": 610,
        "images": [
            "https://images.unsplash.com/photo-1568644396922-5c3bfae12521?w=600&q=80",
            "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&q=80"
        ],
        "description": "Cold-pressed from crisp Himalayan Kinnaur apples under high pressure without heat pasteurization, preserving raw natural vitamins and enzyme activity.",
        "specs": [
            "Pack Size: 4 Bottles x 250ml",
            "Method: Cold-Pressed Hydraulically (No heat oxidation)",
            "Ingredients: 100% Fresh Apple Juice with drop of lemon",
            "Taste: Clean, crisp, sweet cider-like natural apple flavor",
            "Storage: Keep chilled at 2-4°C"
        ],
        "stock": 70
    },
    {
        "id": "p_bev_schweppes_tonic",
        "name": "Schweppes Crisp Indian Tonic Water Cans (Pack of 6, 250ml each)",
        "category": "Beverages",
        "subcategory": "Soft Drinks",
        "brand": "Schweppes",
        "price": 360,
        "discountPrice": 279,
        "rating": 4.8,
        "reviewCount": 890,
        "images": [
            "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&q=80",
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80"
        ],
        "description": "The classic mixer since 1783. Crafted with carbonated spring water, subtle natural quinine bitterness, and delicate effervescence.",
        "specs": [
            "Pack: 6 x 250ml Sleek Aluminum Cans",
            "Flavor: Crisp, bittersweet quinine note with refreshing carbonation",
            "Pairing: The definitive companion for mocktails and botanicals",
            "Bubbles: Long-lasting champagne-style micro-bubbles",
            "Serve: Chilled over ice with a wedge of fresh lime"
        ],
        "stock": 95
    },
    {
        "id": "p_bev_redbull_pack",
        "name": "Red Bull Energy Drink Sleek Cans (Pack of 4, 250ml each)",
        "category": "Beverages",
        "subcategory": "Soft Drinks",
        "brand": "Red Bull",
        "price": 500,
        "discountPrice": 425,
        "rating": 4.9,
        "reviewCount": 2200,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&q=80",
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80"
        ],
        "description": "Red Bull Gives You Wings. Vitalizes body and mind with high-quality caffeine, taurine, B-group vitamins, and alpine water.",
        "specs": [
            "Quantity: 4 x 250ml Sleek Recyclable Cans",
            "Key Ingredients: Caffeine (80mg), Taurine (1000mg), B-Vitamins (B3, B5, B6, B12)",
            "Water Source: Pure Alpine Spring Water from Austrian Alps",
            "Performance: Instant energy boost for workouts, study, and long road trips",
            "Best Consumed: Ice cold"
        ],
        "stock": 150
    },
    {
        "id": "p_bev_ocean_water",
        "name": "Ocean Fruit Water Crispy Peach Flavor (Pack of 6, 500ml each)",
        "category": "Beverages",
        "subcategory": "Soft Drinks",
        "brand": "Ocean",
        "price": 360,
        "discountPrice": 289,
        "rating": 4.7,
        "reviewCount": 410,
        "images": [
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80",
            "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&q=80"
        ],
        "description": "Smart hydration drink enriched with essential electrolytes, B-vitamins, and delicate peach fruit essence with low calories.",
        "specs": [
            "Pack Size: 6 x 500ml PET Bottles",
            "Flavor: Crispy White Peach fruit essence",
            "Enrichment: Vitamin B3, B5, B7, Zinc, and Electrolytes",
            "Calories: 40% Lower sugar than regular carbonated sodas",
            "Carbonation: Still flavored hydration water"
        ],
        "stock": 85
    },
    {
        "id": "p_bev_perrier_sparkling",
        "name": "Perrier Carbonated Natural Mineral Water Glass Bottle (750ml)",
        "category": "Beverages",
        "subcategory": "Soft Drinks",
        "brand": "Perrier",
        "price": 260,
        "discountPrice": 199,
        "rating": 4.9,
        "reviewCount": 570,
        "images": [
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80",
            "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&q=80"
        ],
        "description": "The ultimate sparkling refreshment bottled at the historic natural spring in Vergeze, Southern France. Zero calories, zero sweeteners.",
        "specs": [
            "Volume: 750ml Iconic Green Glass Bottle with crown twist cap",
            "Bubbles: Powerful, bursting natural carbonation",
            "Minerals: Naturally balanced calcium, bicarbonate, and magnesium content",
            "Calories: 0 Calories, 0 Sodium, 0 Sugar",
            "Origin: Vergeze, France"
        ],
        "stock": 70
    },
    {
        "id": "p_bev_fevertree_ginger",
        "name": "Fever-Tree Premium Spiced Ginger Beer Glass Bottles (Pack of 4, 200ml)",
        "category": "Beverages",
        "subcategory": "Soft Drinks",
        "brand": "Fever-Tree",
        "price": 520,
        "discountPrice": 420,
        "rating": 4.8,
        "reviewCount": 390,
        "images": [
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80",
            "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&q=80"
        ],
        "description": "Crafted by brewing a blend of three signature gingers from Nigeria, Cochin, and the Ivory Coast for an authentic spicy, warming kick.",
        "specs": [
            "Pack: 4 x 200ml Embossed Glass Bottles",
            "Ingredients: Natural botanical ginger root extracts, spring water, cane sugar",
            "Spiciness: Intense authentic fiery ginger warmth",
            "Non-Alcoholic: 100% Alcohol-free carbonated craft soda",
            "Awards: Ranked #1 Best Selling Mixer by Drinks International"
        ],
        "stock": 60
    },
    {
        "id": "p_bev_jadeforest_icedtea",
        "name": "Jade Forest Wild Berry Iced Green Tea (Pack of 6, 250ml Cans)",
        "category": "Beverages",
        "subcategory": "Soft Drinks",
        "brand": "Jade Forest",
        "price": 450,
        "discountPrice": 360,
        "rating": 4.7,
        "reviewCount": 320,
        "images": [
            "https://images.unsplash.com/photo-1556881286-fc6915169721?w=600&q=80",
            "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=600&q=80"
        ],
        "description": "Crisp brewed organic green tea infused with natural blackberries, raspberries, and botanicals with zero artificial sweeteners.",
        "specs": [
            "Pack: 6 x 250ml Matte Cans",
            "Base: Pure antioxidant-rich brewed whole leaf green tea",
            "Flavor: Tangy forest wild berries with subtle floral aftertaste",
            "Sweetener: Lightly sweetened with pure cane sugar and fruit extracts",
            "Calories: Only 35 calories per can"
        ],
        "stock": 75
    },
    {
        "id": "p_pet_royalcanin_dog",
        "name": "Royal Canin Maxi Adult Dry Dog Food (4kg Bag)",
        "category": "Pet Care",
        "subcategory": "Pet Food",
        "brand": "Royal Canin",
        "price": 3200,
        "discountPrice": 2699,
        "rating": 4.9,
        "reviewCount": 1450,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "Tailor-made nutrition for large breed adult dogs (26 to 44 kg). Fortified with EPA and DHA omega-3 fatty acids for bone and joint support.",
        "specs": [
            "Net Weight: 4.0 kg Airtight Stay-Fresh Bag",
            "Target: Adult dogs over 15 months weighing 26-44 kg (Labradors, German Shepherds, Golden Retrievers)",
            "Joint Support: Enriched with Glucosamine, Chondroitin, and Omega-3 (EPA/DHA)",
            "Digestibility: Highly digestible proteins (L.I.P.) and balanced dietary fibers",
            "Kibble Size: Adapted large kibble promoting thorough chewing"
        ],
        "stock": 80
    },
    {
        "id": "p_pet_whiskas_catfood",
        "name": "Whiskas Ocean Fish Adult Dry Cat Food (3kg Bag)",
        "category": "Pet Care",
        "subcategory": "Pet Food",
        "brand": "Whiskas",
        "price": 1199,
        "discountPrice": 949,
        "rating": 4.8,
        "reviewCount": 1890,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&q=80",
            "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80"
        ],
        "description": "Delicious crunchy pockets filled with real ocean fish center. Formulated with Omega 6 and Zinc for shiny coat and Taurine for healthy vision.",
        "specs": [
            "Net Weight: 3.0 kg",
            "Target: Adult Cats (1+ Years old)",
            "Vision & Heart: Enriched with Taurine and essential Vitamin A",
            "Urinary Health: Controlled urinary pH balance",
            "Texture: Crunchy outer shell with tender flavorful fish puree center"
        ],
        "stock": 120
    },
    {
        "id": "p_pet_drools_puppy",
        "name": "Drools Focus Super Premium Puppy Dry Food (4kg)",
        "category": "Pet Care",
        "subcategory": "Pet Food",
        "brand": "Drools",
        "price": 1999,
        "discountPrice": 1549,
        "rating": 4.7,
        "reviewCount": 920,
        "images": [
            "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "No wheat, corn, or soy. Real chicken is the #1 ingredient to provide superior muscle growth, optimal calcium-phosphorus ratio for puppy development.",
        "specs": [
            "Net Weight: 4.0 kg",
            "Primary Ingredient: 100% Real Deboned Chicken and Whole Dried Egg",
            "Grains: Zero Wheat, Zero Corn, Zero Soy",
            "Brain Development: Fortified with DHA from microalgae oil",
            "Age Group: Puppies from 3 weeks to 12 months"
        ],
        "stock": 95
    },
    {
        "id": "p_pet_sheba_wetcat",
        "name": "Sheba Deluxe Wet Cat Food Chicken with Tuna in Gravy (Pack of 12 Pouches)",
        "category": "Pet Care",
        "subcategory": "Pet Food",
        "brand": "Sheba",
        "price": 840,
        "discountPrice": 670,
        "rating": 4.9,
        "reviewCount": 680,
        "images": [
            "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&q=80",
            "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80"
        ],
        "description": "Gourmet culinary meal prepared with tender whole flaked chicken breast and wild tuna simmered in savoury succulent gravy.",
        "specs": [
            "Pack Size: 12 Individual Pouches x 70g each (840g net)",
            "Ingredients: Tender Chicken Breast, Flaked Tuna, Natural Gravy",
            "Hydration: Provides 85% natural moisture for feline urinary tract health",
            "Palatability: Loved even by the most finicky and selective cats",
            "Preservatives: No artificial flavors or synthetic colors"
        ],
        "stock": 110
    },
    {
        "id": "p_pet_pedigree_dentastix",
        "name": "Pedigree Dentastix Daily Oral Care Chews for Medium Dogs (7 Sticks, 180g)",
        "category": "Pet Care",
        "subcategory": "Pet Food",
        "brand": "Pedigree",
        "price": 220,
        "discountPrice": 175,
        "rating": 4.8,
        "reviewCount": 2300,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80",
            "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80"
        ],
        "description": "Clinically proven to reduce tartar build-up by up to 80% when fed daily. Unique X-shape design cleans right down to the gumline.",
        "specs": [
            "Net Weight: 180g (7 Dental Chews for 1 week supply)",
            "Suitability: Medium Breed Dogs (10kg to 25kg)",
            "Texture: Slightly abrasive chewy texture that scrubs teeth surfaces",
            "Active Actives: Zinc Sulphate and Sodium Tripolyphosphate to prevent plaque",
            "Veterinary: Recommended by veterinary oral health councils"
        ],
        "stock": 150
    },
    {
        "id": "p_pet_farmina_cat",
        "name": "Farmina N&D Grain-Free Pumpkin & Chicken Cat Dry Food (1.5kg)",
        "category": "Pet Care",
        "subcategory": "Pet Food",
        "brand": "Farmina",
        "price": 1990,
        "discountPrice": 1649,
        "rating": 4.9,
        "reviewCount": 340,
        "images": [
            "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&q=80",
            "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80"
        ],
        "description": "Italian holistic nutritional formula featuring 96% protein from animal origin, fresh free-range chicken, pumpkin, and pomegranate.",
        "specs": [
            "Net Weight: 1.5 kg",
            "Grain-Free: 100% Free of grains, potatoes, and legumes",
            "Pumpkin Benefit: Natural source of soluble fiber to prevent hairballs",
            "Glycemic Index: Low glycemic index for steady blood sugar control",
            "Origin: Formulated and manufactured in Italy"
        ],
        "stock": 45
    },
    {
        "id": "p_pet_milk_bones",
        "name": "Gnawlers Calcium Milk Bones Dog Treats (Pack of 30 Sticks, 270g)",
        "category": "Pet Care",
        "subcategory": "Pet Food",
        "brand": "Gnawlers",
        "price": 350,
        "discountPrice": 265,
        "rating": 4.7,
        "reviewCount": 880,
        "images": [
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80",
            "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80"
        ],
        "description": "Enriched with high quality calcium, milk protein, and dietary fiber. Strengthens canine teeth and jaw muscles while freshening breath.",
        "specs": [
            "Quantity: 30 Pieces per airtight canister (270g)",
            "Calcium: Fortified with bio-available milk calcium for strong bones",
            "Digestion: Highly digestible, safe alternative to rawhide bones",
            "Flavor: Delicious rich creamy milk flavor dogs love",
            "Suitability: All dog breeds and life stages over 3 months"
        ],
        "stock": 120
    },
    {
        "id": "p_pet_kong_classic",
        "name": "KONG Classic Durable Natural Rubber Dog Chew Toy (Large)",
        "category": "Pet Care",
        "subcategory": "Pet Toys",
        "brand": "KONG",
        "price": 1399,
        "discountPrice": 1099,
        "rating": 4.9,
        "reviewCount": 1650,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "The gold standard of dog toys for over 40 years. Ultra-durable red natural rubber with erratic bounce; stuff with peanut butter or kibble.",
        "specs": [
            "Size: Large (Recommended for dogs 13kg to 30kg)",
            "Material: KONG Classic proprietary all-natural puncture-resistant red rubber",
            "Mental Enrichment: Stuffable hollow interior prevents separation anxiety and boredom",
            "Bounce: Unpredictable erratic bounce for exciting games of fetch",
            "Made in: Golden, Colorado, USA"
        ],
        "stock": 85
    },
    {
        "id": "p_pet_catdancer_wand",
        "name": "Cat Dancer Interactive Wire & Fleece Teaser Wand Toy",
        "category": "Pet Care",
        "subcategory": "Pet Toys",
        "brand": "Cat Dancer",
        "price": 499,
        "discountPrice": 349,
        "rating": 4.8,
        "reviewCount": 940,
        "images": [
            "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=600&q=80",
            "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&q=80"
        ],
        "description": "Spring-steel wire with colorful fleece ribbons that dance and flutter erratically to awaken your indoor cat's natural hunting instincts.",
        "specs": [
            "Length: 36-inch flexible spring-steel wire wand",
            "Material: 100% Cat-safe rainbow fleece fabric strips",
            "Exercise: Encourages jumping, leaping, and aerobic exercise",
            "Safety: Smooth plastic protective safety handle",
            "Vet Approved: Endorsed by feline behavioral therapists worldwide"
        ],
        "stock": 130
    },
    {
        "id": "p_pet_chuckit_balls",
        "name": "Chuckit! Ultra Ball High-Bounce Natural Rubber Fetch Ball (Pack of 2, Medium)",
        "category": "Pet Care",
        "subcategory": "Pet Toys",
        "brand": "Chuckit!",
        "price": 1199,
        "discountPrice": 899,
        "rating": 4.9,
        "reviewCount": 1120,
        "images": [
            "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "Engineered for high bounce, high visibility, and exceptional buoyancy in water. Easy to clean rubber that won't wear down dog teeth.",
        "specs": [
            "Pack Size: 2 Balls (2.5 Inch / 6.5cm diameter each)",
            "Material: Extra-thick natural rubber core with durable textured exterior",
            "Buoyancy: Floats high on water for lake and pool retrieval",
            "Compatibility: Compatible with standard medium Chuckit! Ball Launchers",
            "Visibility: High-contrast bright orange and blue colors"
        ],
        "stock": 90
    },
    {
        "id": "p_pet_trixie_puzzle",
        "name": "Trixie Activity Poker Box Interactive Strategy Puzzle Toy for Dogs",
        "category": "Pet Care",
        "subcategory": "Pet Toys",
        "brand": "Trixie",
        "price": 2499,
        "discountPrice": 1799,
        "rating": 4.8,
        "reviewCount": 420,
        "images": [
            "https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=600&q=80",
            "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=600&q=80"
        ],
        "description": "Level 2 mental enrichment game featuring 4 distinct compartments that require your dog to slide, pull, flip, and press to uncover hidden treats.",
        "specs": [
            "Dimensions: 31cm x 31cm non-slip rubber base",
            "Mechanisms: 4 Modular boxes with flaps, sliders, drawers, and pull rope lids",
            "Mental Stimulation: Slows down fast eaters and exercises canine brain",
            "Cleaning: Dishwasher safe plastic components",
            "Instruction: Includes training manual with progressive difficulty tips"
        ],
        "stock": 40
    },
    {
        "id": "p_pet_gigwi_plush",
        "name": "GiGwi Squeaky Plush Duck Dog Toy with Chew Guard Technology",
        "category": "Pet Care",
        "subcategory": "Pet Toys",
        "brand": "GiGwi",
        "price": 799,
        "discountPrice": 549,
        "rating": 4.7,
        "reviewCount": 560,
        "images": [
            "https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "Ultra-soft plush mallard duck with internal puncture-proof squeaker that keeps squeaking even after multiple tooth punctures.",
        "specs": [
            "Length: 26 cm (Ideal for small to medium dogs)",
            "Lining: Reinforced double-stitched ripstop mesh internal lining",
            "Squeaker: TPR puncture-resistant internal squeaker mechanism",
            "Textures: Real-feel faux fur and crinkle wings for auditory stimulation",
            "Care: Machine washable on gentle cycle"
        ],
        "stock": 95
    },
    {
        "id": "p_pet_catnip_tumbler",
        "name": "Catnip Tumbler Feather Ball Cat Toy with Food Dispenser",
        "category": "Pet Care",
        "subcategory": "Pet Toys",
        "brand": "Petkit",
        "price": 899,
        "discountPrice": 599,
        "rating": 4.8,
        "reviewCount": 380,
        "images": [
            "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=600&q=80",
            "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&q=80"
        ],
        "description": "Self-balancing wobble tumbler with spinning feather teaser rod and adjustable treat dispensing dial that rewards active play.",
        "specs": [
            "Design: 360° Non-toppling weighted gravitational tumbler base",
            "Teaser: Natural rooster feather attachment rod on high-tension spring",
            "Treat Hole: Adjustable treat dispensing opening for slow feeding",
            "Material: BPA-free food grade high-impact ABS plastic",
            "Includes: Organic catnip ball inside transparent dome"
        ],
        "stock": 75
    },
    {
        "id": "p_pet_wahl_clipper",
        "name": "Wahl Professional Cordless Pet Grooming Clipper Kit",
        "category": "Pet Care",
        "subcategory": "Grooming",
        "brand": "Wahl",
        "price": 4999,
        "discountPrice": 3699,
        "rating": 4.8,
        "reviewCount": 650,
        "images": [
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "Whisper-quiet low-vibration precision pet hair clipper with self-sharpening high-carbon steel blades and 120-minute lithium-ion battery.",
        "specs": [
            "Motor: Whisper-quiet rotary motor (<50dB to prevent pet anxiety)",
            "Blades: Detachable high-carbon steel precision ground blades",
            "Battery: Lithium-Ion offering 120 minutes continuous cordless runtime",
            "Accessories: 4 Guide combs (3mm, 6mm, 10mm, 13mm), cleaning brush, blade oil, scissors",
            "Warranty: 2-Year Wahl Official Warranty"
        ],
        "stock": 50
    },
    {
        "id": "p_pet_oatmeal_shampoo",
        "name": "Bio-Groom Natural Oatmeal Soothing Anti-Itch Dog Shampoo (355ml)",
        "category": "Pet Care",
        "subcategory": "Grooming",
        "brand": "Bio-Groom",
        "price": 1150,
        "discountPrice": 899,
        "rating": 4.9,
        "reviewCount": 520,
        "images": [
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "Soap-free therapeutic shampoo enriched with 2% pure colloidal oatmeal to relieve dry, irritated, flaky, and sensitive canine skin.",
        "specs": [
            "Volume: 355ml (12 fl oz)",
            "Key Active: 2% Pure Colloidal Oatmeal USP and Aloe Vera",
            "Formula: 100% Biodegradable, soap-free, paraben-free, dye-free",
            "Compatibility: Safe to use alongside topical flea and tick treatments",
            "Fragrance: Natural fresh warm oatmeal scent"
        ],
        "stock": 85
    },
    {
        "id": "p_pet_slicker_brush",
        "name": "Petkit Self-Cleaning Slicker Brush for Shedding & Mats",
        "category": "Pet Care",
        "subcategory": "Grooming",
        "brand": "Petkit",
        "price": 899,
        "discountPrice": 599,
        "rating": 4.8,
        "reviewCount": 910,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "One-click push-button retracts fine bent wire bristles to eject all trapped fur instantly in one clean sheet without scratching pet skin.",
        "specs": [
            "Mechanism: Push-button bristle retraction for 1-second cleaning",
            "Pins: 140° Curved stainless steel fine wire bristles with skin-safe rounded resin tips",
            "Grip: Ergonomic anti-slip silicone handle",
            "Pet Compatibility: Ideal for long, medium, and short-haired cats and dogs",
            "Benefits: Removes 95% of loose undercoat shedding and dander"
        ],
        "stock": 120
    },
    {
        "id": "p_pet_burtsbees_lotion",
        "name": "Burt's Bees for Dogs Paw & Nose Soothing Natural Lotion (118ml)",
        "category": "Pet Care",
        "subcategory": "Grooming",
        "brand": "Burt's Bees",
        "price": 999,
        "discountPrice": 749,
        "rating": 4.7,
        "reviewCount": 410,
        "images": [
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "All-natural pH balanced soothing balm crafted with rosemary and beeswax to restore cracked, dry paw pads and dry noses.",
        "specs": [
            "Volume: 118ml Lotion Bottle",
            "Ingredients: 99.7% Natural origin (Honey, Beeswax, Olive Oil, Rosemary)",
            "Safety: Cruelty-free, sulfate-free, pH balanced specifically for canine skin",
            "Lick-Safe: Completely non-toxic if licked by pets",
            "Effect: Deep hydration and skin barrier restoration"
        ],
        "stock": 65
    },
    {
        "id": "p_pet_espree_conditioner",
        "name": "Espree Luxury Remoisturizer Deep Conditioner for Cats & Dogs (355ml)",
        "category": "Pet Care",
        "subcategory": "Grooming",
        "brand": "Espree",
        "price": 1250,
        "discountPrice": 999,
        "rating": 4.8,
        "reviewCount": 290,
        "images": [
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80",
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80"
        ],
        "description": "Professional salon conditioner with organic aloe vera and coconut oil that penetrates the hair shaft to restore softness and eliminate static flyaway.",
        "specs": [
            "Volume: 355ml (12 fl oz)",
            "Ingredients: 100% Organically Grown Aloe Vera, Jojoba Oil, Hydrolyzed Oat Protein",
            "Coat Benefit: Softens harsh coats, detangles stubborn knots, adds luminous shine",
            "Pet Safe: Safe for both cats, kittens, dogs, and puppies",
            "Dilution: Can be used concentrated or diluted 32:1"
        ],
        "stock": 55
    },
    {
        "id": "p_pet_furminator",
        "name": "FURminator Undercoat De-Shedding Tool for Medium Dogs (Long Hair)",
        "category": "Pet Care",
        "subcategory": "Grooming",
        "brand": "FURminator",
        "price": 2499,
        "discountPrice": 1899,
        "rating": 4.9,
        "reviewCount": 1540,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80",
            "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&q=80"
        ],
        "description": "Stainless steel deShedding edge reaches through topcoat to safely remove loose undercoat hair without damaging topcoat or cutting skin.",
        "specs": [
            "Size: Medium Dog (10kg to 23kg with hair longer than 2 inches)",
            "Edge: Curved stainless steel deShedding edge tailored to dog's natural shape",
            "FURejector Button: Cleanly releases collected hair with one press",
            "Skin Guard: Glides over skin without digging into skin corners",
            "Performance: Reduces shedding by up to 90% with regular weekly use"
        ],
        "stock": 70
    },
    {
        "id": "p_auto_70mai_dashcam",
        "name": "70mai A810 True 4K HDR Dual Dash Cam with Night Owl Vision",
        "category": "Automotive",
        "subcategory": "Car Accessories",
        "brand": "70mai",
        "price": 18999,
        "discountPrice": 14999,
        "rating": 4.9,
        "reviewCount": 680,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1508974239320-0a029497e820?w=600&q=80",
            "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=600&q=80"
        ],
        "description": "Powered by Sony Starvis 2 IMX678 sensor. Captures crystal clear 4K UHD front and 1080P rear video with built-in GPS and ADAS safety alerts.",
        "specs": [
            "Resolution: Front 4K UHD (3840x2160) @ 60FPS + Rear 1080P HDR",
            "Sensor: Sony Starvis 2 IMX678 with Night Owl Vision",
            "Features: Built-in Dual-Band GPS, 24-Hour AI Parking Surveillance, ADAS lane warnings",
            "Display: 3.0-inch IPS high-resolution screen with WiFi 5GHz phone app transfer",
            "Storage: Supports up to 256GB MicroSD U3 card"
        ],
        "stock": 45
    },
    {
        "id": "p_auto_qubo_tpms",
        "name": "Qubo Smart Wireless Solar Car Tyre Pressure Monitoring System (TPMS)",
        "category": "Automotive",
        "subcategory": "Car Accessories",
        "brand": "Qubo",
        "price": 4990,
        "discountPrice": 3499,
        "rating": 4.7,
        "reviewCount": 420,
        "images": [
            "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=600&q=80",
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&q=80"
        ],
        "description": "Real-time tire pressure and temperature monitoring on a solar-powered dashboard display with audio alerts for fast punctures and high temperatures.",
        "specs": [
            "Sensors: 4 External waterproof IP67 anti-theft sensors",
            "Power: High-efficiency solar charging panel + USB Type-C backup",
            "Display: Color LCD screen displaying real-time PSI/Bar and Celsius for all 4 tires",
            "Alerts: High pressure, low pressure, air leakage, high temperature, low battery",
            "Battery: Sensor battery life up to 2 years with CR1632 replaceable cells"
        ],
        "stock": 60
    },
    {
        "id": "p_auto_baseus_mount",
        "name": "Baseus Magnetic 15W Qi Fast Wireless Car Charger Mount",
        "category": "Automotive",
        "subcategory": "Car Accessories",
        "brand": "Baseus",
        "price": 2999,
        "discountPrice": 1999,
        "rating": 4.8,
        "reviewCount": 810,
        "images": [
            "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&q=80",
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&q=80"
        ],
        "description": "Ultra-strong 16-neodymium magnet array snaps firmly to iPhone MagSafe and Qi phones with 360° ball rotation on air vent clip.",
        "specs": [
            "Charging Output: 15W / 10W / 7.5W Qi Fast Charging",
            "Magnetic Hold: 16x N52 NdFeB high-strength magnets holds phone over rough bumps",
            "Mount: Upgraded steel-core hook latch air vent clip",
            "Safety: Built-in smart chip prevents overheating, overcurrent, and foreign object detection",
            "Compatibility: iPhone 12/13/14/15/16 and MagSafe cases"
        ],
        "stock": 90
    },
    {
        "id": "p_auto_seat_covers",
        "name": "Elegant Universal Luxury Corduroy Car Seat Covers (Full 5-Seat Set)",
        "category": "Automotive",
        "subcategory": "Car Accessories",
        "brand": "Elegant",
        "price": 7999,
        "discountPrice": 4999,
        "rating": 4.7,
        "reviewCount": 380,
        "images": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&q=80",
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&q=80"
        ],
        "description": "Breathable corduroy fabric seat covers with high-density foam padding that keep car seats cool in scorching summers and warm in winters.",
        "specs": [
            "Set: 2 Front bucket covers, 1 rear split bench cover, 5 headrest covers",
            "Fabric: Premium breathable heavy corduroy with 8mm composite memory foam",
            "Airbag: Certified side-airbag compatible seams",
            "Fit: Universal fit for hatchbacks, sedans, and compact SUVs (Creta, Seltos, Swift, Nexon)",
            "Care: Machine washable, anti-stain and spill-resistant coating"
        ],
        "stock": 40
    },
    {
        "id": "p_auto_bergmann_vacuum",
        "name": "Bergmann Typhoon Heavy Duty Car Vacuum Cleaner with Metal Fan",
        "category": "Automotive",
        "subcategory": "Car Accessories",
        "brand": "Bergmann",
        "price": 2499,
        "discountPrice": 1699,
        "rating": 4.6,
        "reviewCount": 1120,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=600&q=80",
            "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600&q=80"
        ],
        "description": "German-engineered 150W pure copper motor with aerospace-grade aluminum fan blades delivering relentless 5.5 kPa cyclonic suction power.",
        "specs": [
            "Motor: 150W High-torque 100% pure copper motor",
            "Fan: Non-breakable Aerospace Aluminum Fan (Not cheap plastic)",
            "Cord: 5-Meter heavy-duty power cord reaches boot of any SUV",
            "Filter: Stainless steel HEPA filtration system (Washable and reusable)",
            "Accessories: Flexible hose, crevice nozzle, wide brush, 12V cigarette lighter plug"
        ],
        "stock": 95
    },
    {
        "id": "p_auto_godrej_aer",
        "name": "Godrej Aer Twist Fresh Lush Green Car Air Freshener (45g)",
        "category": "Automotive",
        "subcategory": "Car Accessories",
        "brand": "Godrej",
        "price": 399,
        "discountPrice": 289,
        "rating": 4.7,
        "reviewCount": 2450,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=600&q=80",
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&q=80"
        ],
        "description": "Clever twist-to-turn on/off mechanism with built-in spill-proof aromatic gel technology that keeps car interiors smelling fresh for up to 60 days.",
        "specs": [
            "Weight: 45 grams gel in sleek cup holder design",
            "Fragrance: Fresh Lush Green nature meadow scent",
            "Technology: Spill-proof solid fragrance gel",
            "Duration: Lasts up to 60 days of consistent aroma release",
            "Control: Twist mechanism to adjust fragrance intensity"
        ],
        "stock": 200
    },
    {
        "id": "p_auto_solimo_mats",
        "name": "Solimo All-Weather 7D Custom Fit Car Floor Mats (Set of 5)",
        "category": "Automotive",
        "subcategory": "Car Accessories",
        "brand": "Solimo",
        "price": 5999,
        "discountPrice": 3899,
        "rating": 4.7,
        "reviewCount": 480,
        "images": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&q=80",
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&q=80"
        ],
        "description": "Edge-to-edge laser scanned 7D protection with detachable curly anti-skid grass mats, waterproof leatherette backing, and heel pad.",
        "specs": [
            "Material: 7-Layer Construction with Heavy-duty PU leather and curly noodle mat",
            "Coverage: Raised edges prevent mud, water, and dirt from touching factory carpet",
            "Safety: Anti-skid backing clips lock into vehicle floor anchors",
            "Cleaning: Top curly mat unclips in seconds for effortless water rinsing",
            "Durability: Wear-resistant reinforced driver's heel pad"
        ],
        "stock": 55
    },
    {
        "id": "p_auto_steelbird_helmet",
        "name": "Steelbird SBA-1 Cesar Full Face ISI Certified Helmet (Matte Black)",
        "category": "Automotive",
        "subcategory": "Bike Accessories",
        "brand": "Steelbird",
        "price": 2499,
        "discountPrice": 1799,
        "rating": 4.8,
        "reviewCount": 1650,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&q=80",
            "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80"
        ],
        "description": "High impact ABS shell certified with ISI standards. Features dynamic ventilation system, anti-scratch optical visor, and quick release buckle.",
        "specs": [
            "Certification: ISI (IS:4151) Certified for maximum road impact safety",
            "Shell: High-Impact Engineered ABS Shell with high-density EPS liner",
            "Visor: Anti-scratch coated polycarbonate clear visor with quick-release mechanism",
            "Ventilation: Upper air intake vents, chin vents, and rear exhaust spoiler",
            "Interior: Hypoallergenic breathable fabric padding, fully removable and washable"
        ],
        "stock": 85
    },
    {
        "id": "p_auto_bobo_phoneholder",
        "name": "Bobo Jaw-Grip Waterproof Bike Phone Mount with Fast USB Charger",
        "category": "Automotive",
        "subcategory": "Bike Accessories",
        "brand": "Bobo",
        "price": 1999,
        "discountPrice": 1399,
        "rating": 4.8,
        "reviewCount": 1250,
        "images": [
            "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&q=80",
            "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80"
        ],
        "description": "All-metal CNC aluminum jaw-grip phone holder with integrated QC 3.0 fast USB charging port directly wireable to motorcycle battery.",
        "specs": [
            "Construction: 100% CNC Anodized Aluminum Alloy body with stainless steel hardware",
            "Charging: Quick Charge 3.0 (18W) USB port with waterproof silicone cap",
            "Grip: Claw-grip with high-friction silicone pads locks phones up to 7-inch displays",
            "Mounting: Universal handlebar mount (22mm to 32mm) + rear view mirror mount",
            "Vibration: Dampens engine vibrations and holds tight on off-road terrain"
        ],
        "stock": 90
    },
    {
        "id": "p_auto_rynox_jacket",
        "name": "Rynox Tornado Pro 4 All-Weather Motorcycle Riding Jacket",
        "category": "Automotive",
        "subcategory": "Bike Accessories",
        "brand": "Rynox",
        "price": 8950,
        "discountPrice": 7499,
        "rating": 4.9,
        "reviewCount": 520,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&q=80",
            "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80"
        ],
        "description": "CE Level 2 certified protectors on shoulders, elbows, and back. Dual detachable liners for 100% monsoon waterproofing and winter warmth.",
        "specs": [
            "Armor: Knox Microlock CE Level 2 armor at shoulders, elbows, and Safe-Tech back protector",
            "Chassis: Heavy-duty 600D PU coated polyester with high-abrasion Cordura panels",
            "Liners: Independent external waterproof monsoon rain jacket + thermal winter liner",
            "Ventilation: 3D air-mesh panels for maximum airflow during hot tropical summers",
            "Reflectivity: 3M Scotchlite laminated reflective panels for night visibility"
        ],
        "stock": 35
    },
    {
        "id": "p_auto_leather_saddlebags",
        "name": "Royal Enfield Style Heavy Genuine Leather Bike Saddlebags (Pair)",
        "category": "Automotive",
        "subcategory": "Bike Accessories",
        "brand": "Royal Enfield",
        "price": 5499,
        "discountPrice": 3899,
        "rating": 4.7,
        "reviewCount": 310,
        "images": [
            "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&q=80",
            "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80"
        ],
        "description": "Handcrafted from water-resistant buff leather with brass hardware buckles and reinforced hard casing to maintain shape empty or loaded.",
        "specs": [
            "Capacity: 28 Litres combined storage (14L each side)",
            "Material: 100% Genuine vegetable-tanned oil-pullup buffalo leather",
            "Hardware: Heavy-gauge solid brass roller buckles and metal D-rings",
            "Fitment: Fits all Royal Enfield Classic, Bullet, Hunter, Meteor, and standard cruisers",
            "Includes: Heavy-duty rain covers included for monsoon highway touring"
        ],
        "stock": 40
    },
    {
        "id": "p_auto_motul_chain",
        "name": "Motul C1 Chain Clean + C2 Chain Lube Combo Pack (400ml each)",
        "category": "Automotive",
        "subcategory": "Bike Accessories",
        "brand": "Motul",
        "price": 1100,
        "discountPrice": 849,
        "rating": 4.9,
        "reviewCount": 1980,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600&q=80",
            "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=600&q=80"
        ],
        "description": "The #1 professional motorcycle chain maintenance kit. C1 degreaser melts away grease and road grit; C2 synthetic lubricant protects against friction.",
        "specs": [
            "Kit Contains: 1x Motul C1 Chain Clean (400ml) + 1x Motul C2 Chain Lube Road (400ml)",
            "Chain Types: Compatible with all Standard, O-Ring, X-Ring, and Z-Ring chains",
            "Protection: Water-resistant, anti-rust formula prevents high-speed fling-off",
            "Performance: Reduces drivetrain friction for smoother gear shifting and longer chain life",
            "Application: Free 3-sided chain cleaning brush included"
        ],
        "stock": 150
    },
    {
        "id": "p_auto_probiker_gloves",
        "name": "Pro-Biker Full Finger All-Weather Motorcycle Riding Gloves",
        "category": "Automotive",
        "subcategory": "Bike Accessories",
        "brand": "Pro-Biker",
        "price": 999,
        "discountPrice": 599,
        "rating": 4.6,
        "reviewCount": 1420,
        "images": [
            "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&q=80",
            "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80"
        ],
        "description": "Ergonomic molded alloy steel knuckle guards, anti-skid silicone palm dots, and touchscreen conductive fingertips for smartphone use.",
        "specs": [
            "Protection: Polycarbonate hard knuckle protector with finger joint air intake caps",
            "Palm: Non-slip wear-resistant microfiber palm with high-density foam padding",
            "Touchscreen: Conductive fabric on thumb and index finger for navigation screens",
            "Wrist: Adjustable velcro cuff strap for secure fit",
            "Breathability: 3D mesh fabric on back of hand keeps palms dry"
        ],
        "stock": 120
    },
    {
        "id": "p_auto_bosch_washer",
        "name": "Bosch EasyAquatak 120 High-Pressure Washer (1500W, 120 Bar)",
        "category": "Automotive",
        "subcategory": "Maintenance",
        "brand": "Bosch",
        "price": 11500,
        "discountPrice": 7999,
        "rating": 4.8,
        "reviewCount": 890,
        "badge": "topDeal",
        "images": [
            "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600&q=80",
            "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=600&q=80"
        ],
        "description": "Compact, portable, and powerful car washer delivering 120 bars of water pressure to blast away stubborn mud, wheel grime, and bugs effortlessly.",
        "specs": [
            "Motor Power: 1500 Watts all-metal pump",
            "Max Pressure: 120 Bar (350 Litres/hour flow rate)",
            "Self-Priming: Draws water from both taps and standing buckets/tanks",
            "Nozzles: Rotary pencil jet nozzle, fan jet nozzle, high-pressure 450ml detergent bottle",
            "Hose: 5-Meter high pressure steel-reinforced hose with quick-connect gun"
        ],
        "stock": 50
    },
    {
        "id": "p_auto_3m_carcare",
        "name": "3M Large Car Care Kit (Shampoo, Liquid Wax, Tyre Dresser & Glass Cleaner)",
        "category": "Automotive",
        "subcategory": "Maintenance",
        "brand": "3M",
        "price": 1899,
        "discountPrice": 1299,
        "rating": 4.8,
        "reviewCount": 1650,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=600&q=80",
            "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=600&q=80"
        ],
        "description": "Complete professional DIY detailing kit from 3M. Gives showroom shine, cleans bugs, removes road tar, and protects clear coat paint.",
        "specs": [
            "Kit Includes: 3M Car Wash Shampoo (500ml), Liquid Wax (200ml), Tyre Dresser (250ml), Glass Cleaner (250ml)",
            "Accessories: Includes 1 Microfiber cloth and 1 high-density foam applicator pad",
            "Paint Safe: 100% pH neutral car shampoo will not strip protective wax layers",
            "Tyre Shine: Non-greasy rich dark matte finish for rubber sidewalls",
            "Glass: Streak-free optical clarity formula"
        ],
        "stock": 110
    },
    {
        "id": "p_auto_michelin_inflator",
        "name": "Michelin 12266 Digital High-Power Rapid Tire Inflator (12V)",
        "category": "Automotive",
        "subcategory": "Maintenance",
        "brand": "Michelin",
        "price": 4999,
        "discountPrice": 3599,
        "rating": 4.8,
        "reviewCount": 920,
        "images": [
            "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=600&q=80",
            "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=600&q=80"
        ],
        "description": "Inflates a flat car tyre to 30 PSI in just 3 minutes. Digital gauge with auto-stop preset technology and ultra-bright white LED worklight.",
        "specs": [
            "Speed: Inflates a standard 13-inch tyre from 0 to 30 PSI in under 3 minutes",
            "Auto-Stop: Automatically cuts off when preset pressure is reached (PSI, Bar, kPa)",
            "Accuracy: Digital gauge accurate to +/- 1 PSI up to 50 PSI max pressure",
            "Power: 12V DC auxiliary socket with 3.0 meter heavy gauge cable",
            "Additional: Includes brass screw-on tyre valve connector and sports ball adapters"
        ],
        "stock": 75
    },
    {
        "id": "p_auto_meguiars_wax",
        "name": "Meguiar's Gold Class Carnauba Plus Premium Liquid Wax (473ml)",
        "category": "Automotive",
        "subcategory": "Maintenance",
        "brand": "Meguiar's",
        "price": 2199,
        "discountPrice": 1699,
        "rating": 4.9,
        "reviewCount": 1180,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=600&q=80",
            "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600&q=80"
        ],
        "description": "Pure Carnauba and protecting polymers create strong, long-lasting paint protection with deep brilliant reflections and water beading shine.",
        "specs": [
            "Volume: 473ml (16 fl oz) with foam hand applicator pad",
            "Blend: Premium Yellow Carnauba Wax and clear-coat safe synthetic polymers",
            "Depth: Delivers warm deep wet-look shine especially on dark and metallic paints",
            "Application: Easy on, easy off formula even in full sunlight",
            "Protection: Shields clear coat against acid rain, UV oxidation, and road pollutants"
        ],
        "stock": 65
    },
    {
        "id": "p_auto_wuerth_microfiber",
        "name": "Wuerth Ultra-Absorbent Edgeless Microfiber Detailing Cloths (Pack of 4)",
        "category": "Automotive",
        "subcategory": "Maintenance",
        "brand": "Wuerth",
        "price": 999,
        "discountPrice": 599,
        "rating": 4.8,
        "reviewCount": 1350,
        "images": [
            "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=600&q=80",
            "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=600&q=80"
        ],
        "description": "Ultra-thick 800 GSM plush microfiber towels that trap dirt, polish wax, and dry car body panels without swirls, scratches, or lint.",
        "specs": [
            "Density: 800 GSM (Grams per Square Meter) dual-sided plush pile",
            "Pack: 4 Towels (40cm x 40cm each, color coded)",
            "Border: Laser-cut edgeless design guarantees zero micro-scratches on paint",
            "Water Absorption: Absorbs up to 10 times its dry weight in water",
            "Durability: Machine washable up to 500 wash cycles without hardening"
        ],
        "stock": 160
    },
    {
        "id": "p_auto_castrol_oil",
        "name": "Castrol MAGNATEC 5W-30 Full Synthetic Engine Oil (3.5 Litres)",
        "category": "Automotive",
        "subcategory": "Maintenance",
        "brand": "Castrol",
        "price": 2699,
        "discountPrice": 1999,
        "rating": 4.9,
        "reviewCount": 1820,
        "badge": "bestSeller",
        "images": [
            "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600&q=80",
            "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=600&q=80"
        ],
        "description": "Intelligent Dualock Molecules cling like a magnet to critical engine components, dramatically reducing engine wear by 50% during warm-up.",
        "specs": [
            "Volume: 3.5 Litres Sealed Can",
            "Viscosity: SAE 5W-30 Full Synthetic Engine Oil",
            "Specification: API SP / ILSAC GF-6 Industry Standard",
            "Engine Compatibility: High-performance Petrol and Diesel engines",
            "Benefit: Unmatched engine protection in heavy stop-start urban Indian traffic"
        ],
        "stock": 90
    }
];

const baseProductIds = products.map(p => p && p.id).filter(Boolean);
let finalProducts = products;
try {
    const adminProducts = safeParse('srimart_admin_products', null);
    const deletedProducts = safeParse('srimart_deleted_products', []);
    const deletedSet = new Set(Array.isArray(deletedProducts) ? deletedProducts : []);

    if (adminProducts && Array.isArray(adminProducts)) {
        const adminMap = new Map(adminProducts.map(p => [p.id, p]));
        const merged = adminProducts.filter(p => p && !deletedSet.has(p.id));
        products.forEach(p => {
            if (!adminMap.has(p.id) && !deletedSet.has(p.id)) {
                merged.push(p);
            }
        });
        finalProducts = merged;
    } else if (deletedSet.size > 0) {
        finalProducts = products.filter(p => !deletedSet.has(p.id));
    }
} catch(e) {}

let finalCategories = categories;
try {
    const adminCategories = safeParse('srimart_admin_categories', null);
    if (Array.isArray(adminCategories) && adminCategories.length > 0) {
        finalCategories = adminCategories
            .filter(c => c && typeof c === 'object' && c.name)
            .map(c => ({
                ...c,
                subcategories: Array.isArray(c.subcategories) ? c.subcategories : []
            }));
        if (finalCategories.length === 0) finalCategories = categories;
    }
} catch(e) {}

// Coupon Code Definitions
const baseCoupons = {
    'WELCOME100': { type: 'flat', value: 100, minCart: 500, active: true },
    'SAVE20': { type: 'percent', value: 20, active: true },
    'FIRSTORDER': { type: 'first_order', value: 150, active: true },
    'FREESHIP': { type: 'freeship', value: 0, active: true }
};
let customCoupons = {};
let deletedCoupons = new Set();
try {
    customCoupons = safeParse('srimart_custom_coupons', {}) || {};
    const deletedList = safeParse('srimart_deleted_coupons', []) || [];
    if (Array.isArray(deletedList)) {
        deletedCoupons = new Set(deletedList);
    }
} catch(e) {}
const mergedCoupons = {};
Object.keys(baseCoupons).forEach(code => {
    if (!deletedCoupons.has(code)) mergedCoupons[code] = { ...baseCoupons[code] };
});
Object.keys(customCoupons).forEach(code => {
    if (!deletedCoupons.has(code) && customCoupons[code]) {
        mergedCoupons[code] = { ...mergedCoupons[code], ...customCoupons[code] };
    }
});
window.SriMartCoupons = mergedCoupons;
// Phones Promo Banner Slides Definition
const promoSlides = [
    {
        id: "promo_iphone_store",
        kicker: "Apple Ecosystem",
        title: "iPhone Store",
        text: "Explore the latest iPhones with pro-grade cameras and A-series chips.",
        buttonLabel: "Explore iPhones",
        buttonHref: "html/category.html?category=Mobiles&subcategory=iPhones",
        shopAllHref: "html/category.html?category=Mobiles&subcategory=iPhones",
        theme: "promo-theme-iphone",
        productIds: ["p_iphone17promax", "p_iphone16promax", "p_iphone16pro", "p_iphone16"]
    },
    {
        id: "promo_android_flagships",
        kicker: "Flagship Power",
        title: "Android Flagships",
        text: "Discover top-tier Android smartphones with stunning displays and AI power.",
        buttonLabel: "Shop Android",
        buttonHref: "html/category.html?category=Mobiles&subcategory=Smartphones,Samsung%20Galaxy,Nothing%20Phones,Flagship%20Phones",
        shopAllHref: "html/category.html?category=Mobiles&subcategory=Smartphones,Samsung%20Galaxy,Nothing%20Phones,Flagship%20Phones",
        theme: "promo-theme-android",
        productIds: ["p_samsung_s24u", "p_samsung_zfold5", "p_phone2", "p_phone1"]
    },
    {
        id: "promo_midrange_5g",
        kicker: "Value & Speed",
        title: "Mid-range 5G",
        text: "High performance meets budget friendliness with blazing 5G speed.",
        buttonLabel: "View 5G Phones",
        buttonHref: "html/category.html?category=Mobiles&subcategory=Smartphones",
        shopAllHref: "html/category.html?category=Mobiles&subcategory=Smartphones",
        theme: "promo-theme-midrange",
        productIds: ["p_phone4", "p_samsung_a55", "p_phone3", "p_phone5"]
    },
    {
        id: "promo_price_drops",
        kicker: "Huge Savings",
        title: "Biggest Price Drops",
        text: "Unbeatable discounts on top smartphone models. Limited time deals.",
        buttonLabel: "Grab Deals",
        buttonHref: "html/category.html?category=Mobiles&subcategory=Smartphones,iPhones,Samsung%20Galaxy,Nothing%20Phones,Flagship%20Phones",
        shopAllHref: "html/category.html?category=Mobiles&subcategory=Smartphones,iPhones,Samsung%20Galaxy,Nothing%20Phones,Flagship%20Phones",
        theme: "promo-theme-pricedrops",
        productIds: ["p_nothing2", "p_iphone13", "p_nothing_cmf1", "p_nothing2a"]
    }
];

// 3-Slide Spotlight Banner Definition
const spotlightSlides = [
    {
        id: "spotlight_fashion",
        kicker: "New Season Trends",
        title: "Urban Fashion Picks",
        text: "Refresh your wardrobe with polished everyday outfits and seasonal styles.",
        buttonLabel: "Shop Fashion",
        buttonHref: "html/category.html?category=Fashion",
        shopAllHref: "html/category.html?category=Fashion",
        theme: "spotlight-theme-fashion",
        productIds: ["p3", "p4", "p_levis_501_jeans"]
    },
    {
        id: "spotlight_audio",
        kicker: "Immersive Sound",
        title: "Audio & Tech Essentials",
        text: "Experience theater-grade spatial audio, noise cancellation, and high-fidelity sound.",
        buttonLabel: "Explore Audio",
        buttonHref: "html/category.html?category=Electronics&subcategory=Audio",
        shopAllHref: "html/category.html?category=Electronics&subcategory=Audio",
        theme: "spotlight-theme-audio",
        productIds: ["p_audio1", "p_audio2", "p_audio3"]
    },
    {
        id: "spotlight_sports",
        kicker: "Next-Gen Performance",
        title: "Sports & Active Gear",
        text: "Pro-grade cricket spikes, football cleats and running shoes for active play.",
        buttonLabel: "View Sports Gear",
        buttonHref: "html/category.html?category=Footwear&subcategory=Cricket%20Shoes,Football%20Shoes,Sports%20Shoes",
        shopAllHref: "html/category.html?category=Footwear&subcategory=Cricket%20Shoes,Football%20Shoes,Sports%20Shoes",
        theme: "spotlight-theme-sports",
        productIds: ["p_foot_sg_cricket", "p_foot_nike_cleats", "p_puma_velocity_nitro"]
    }
];

window.SriMartData = {
    categories: finalCategories,
    baseCategories: categories,
    baseProductIds,
    products: finalProducts,
    promoSlides,
    spotlightSlides
};
