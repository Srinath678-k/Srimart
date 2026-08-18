function getRecommendations(baseProduct, context = {}, count = 4) {
    const data = typeof window !== 'undefined' ? window.SriMartData : (global.SriMartData || {});
    if (!data || !data.products) return [];

    const products = data.products;
    const cart = context.cart || [];
    const history = context.history || [];
    const category = context.category;
    const subcategory = context.subcategory;

    const cartIds = cart.map(item => typeof item === 'object' ? item.id : item);
    const historyIds = history.map(item => typeof item === 'object' ? item.id : item);

    const scored = products
        .filter(p => {
            // Filter out base product
            if (baseProduct && p.id === baseProduct.id) return false;
            // Filter out items already in the cart
            if (cartIds.includes(p.id)) return false;
            return true;
        })
        .map(p => {
            let score = 0;

            // 1. Base Product Similarity
            if (baseProduct) {
                if (p.subcategory === baseProduct.subcategory) {
                    score += 12; // Highest weight
                }
                if (p.brand === baseProduct.brand) {
                    score += 6;
                }
                if (p.category === baseProduct.category) {
                    score += 4;
                }
                // Price proximity (within 20%)
                const priceDiff = Math.abs(p.discountPrice - baseProduct.discountPrice);
                if (priceDiff <= 0.20 * baseProduct.discountPrice) {
                    score += 5;
                }
            }

            // 2. Category / Subcategory context
            if (category && p.category === category) {
                score += 5;
            }
            if (subcategory && p.subcategory === subcategory) {
                score += 8;
            }

            // 3. Cart Similarity (frequently bought together)
            if (cartIds.length > 0) {
                cartIds.forEach(cartId => {
                    const cartProd = products.find(prod => prod.id === cartId);
                    if (cartProd) {
                        if (p.subcategory === cartProd.subcategory) score += 4;
                        if (p.category === cartProd.category) score += 2;
                        if (p.brand === cartProd.brand) score += 1;
                    }
                });
            }

            // 4. Browsing History Similarity
            if (historyIds.length > 0) {
                historyIds.forEach(histId => {
                    const histProd = products.find(prod => prod.id === histId);
                    if (histProd) {
                        if (p.subcategory === histProd.subcategory) score += 3;
                        if (p.category === histProd.category) score += 1.5;
                    }
                });
            }

            // 5. Rating Boost (up to 5 points)
            score += p.rating;

            return { product: p, score };
        });

    // Sort by score descending
    scored.sort((a, b) => b.score - a.score);

    // Return the product objects
    return scored.slice(0, count).map(s => s.product);
}

// Expose to window for backwards compatibility
if (typeof window !== 'undefined') {
    window.getRecommendations = getRecommendations;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { getRecommendations };
}
