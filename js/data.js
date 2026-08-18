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
            "Accessories"
        ]
    },
    {
        "name": "Mobiles",
        "icon": "fas fa-mobile-alt",
        "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100&h=100&fit=crop",
        "subcategories": [
            "Smartphones",
            "Feature Phones",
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
            "Bags & Wallets",
            "Watches"
        ]
    },
    {
        "name": "Footwear",
        "icon": "fas fa-shoe-prints",
        "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&h=100&fit=crop",
        "subcategories": [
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
            "Makeup",
            "Fragrance"
        ]
    },
    {
        "name": "Books",
        "icon": "fas fa-book",
        "image": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100&h=100&fit=crop",
        "subcategories": [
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
        "stock": 80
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
        "stock": 40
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
    }
];

let finalProducts = products;
try {
    const adminProducts = JSON.parse(localStorage.getItem('srimart_admin_products'));
    if (adminProducts && Array.isArray(adminProducts)) {
        finalProducts = adminProducts;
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
