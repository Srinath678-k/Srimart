// SriMart Dummy Data - Phase 2 with Subcategories

// Dynamic path resolver for SriMart (GitHub Pages compatibility)
(function() {
    window.adjustUrl = function(url) {
        if (!url) return url;
        if (url.startsWith('http') || url.startsWith('#') || url.startsWith('data:') || url.startsWith('javascript:')) {
            return url;
        }
        
        const isRoot = !window.location.pathname.includes('/html/');
        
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
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                const cleanBasename = basename.substring(0, basename.length - 5);
                return isRoot ? `html/${cleanBasename}${queryAndHash}` : `${cleanBasename}${queryAndHash}`;
            }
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

window.AppStorage = {
    // Get the current user ID, default to 'guest'
    getUserId: function() {
        try {
            const user = JSON.parse(localStorage.getItem('srimart_currentUser'));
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
        const val = localStorage.getItem(this.getKey(baseKey));
        return val ? JSON.parse(val) : defaultValue;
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
            "../assets/groceries/lays_chips_1785475066333.png",
            "../assets/groceries/generic_yellow_chips_bag_1785475666621.png"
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
            "../assets/groceries/cooking_oil_1785475077047.png",
            "../assets/groceries/generic_cooking_oil_1785475688824.png"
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
            "../assets/groceries/ghee_jar_1785475096874.png",
            "../assets/groceries/generic_ghee_jar_1785475709149.png"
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
            "../assets/groceries/generic_milk_pouch_1785475678198.png",
            "../assets/groceries/aavin_milk_pocket_1785475055043.png"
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
            "../assets/groceries/generic_paneer_1785475698699.png",
            "../assets/groceries/paneer_block_1785475087063.png"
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
            "https://images.unsplash.com/photo-1608248597359-009943f07a04?w=500&q=80",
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
            "https://images.unsplash.com/photo-1556228722-d0b5be04912d?w=500&q=80",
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
            "https://images.unsplash.com/photo-1608248597359-009943f07a04?w=500&q=80",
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
    }
];

let finalProducts = products;
try {
    const adminProducts = JSON.parse(localStorage.getItem('srimart_admin_products'));
    if (adminProducts && Array.isArray(adminProducts)) {
        const adminMap = new Map(adminProducts.map(p => [p.id, p]));
        const merged = [...adminProducts];
        products.forEach(p => {
            if (!adminMap.has(p.id)) {
                merged.push(p);
            }
        });
        finalProducts = merged;
    }
} catch(e) {}

// Coupon Code Definitions
const baseCoupons = {
    'WELCOME100': { type: 'flat', value: 100, minCart: 500 },
    'SAVE20': { type: 'percent', value: 20 },
    'FIRSTORDER': { type: 'first_order', value: 150 },
    'FREESHIP': { type: 'freeship', value: 0 }
};
let customCoupons = {};
try {
    customCoupons = JSON.parse(localStorage.getItem('srimart_custom_coupons')) || {};
} catch(e) {}
window.SriMartCoupons = { ...baseCoupons, ...customCoupons };

window.SriMartData = {
    categories,
    products: finalProducts
};
