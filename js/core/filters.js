function matchesFilters(p, filters) {
    if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && 
            !p.category.toLowerCase().includes(q) && 
            !p.brand.toLowerCase().includes(q)) {
            return false;
        }
    }
    if (filters.categories && filters.categories.length > 0) {
        if (!filters.categories.includes(p.category)) return false;
    }
    if (filters.subcategories && filters.subcategories.length > 0) {
        if (!filters.subcategories.includes(p.subcategory)) return false;
    }
    if (filters.rating && filters.rating > 0 && p.rating < filters.rating) return false;
    if (filters.minPrice !== undefined && p.discountPrice < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && p.discountPrice > filters.maxPrice) return false;
    
    if (filters.availability && filters.availability.length > 0) {
        for (const filter of filters.availability) {
            if (filter === 'in-stock' && p.stock <= 0) return false;
            if (filter === 'out-of-stock' && p.stock > 0) return false;
            if (filter === 'fast-delivery' && p.stock <= 30) return false;
            if (filter === 'discounted' && p.price <= p.discountPrice) return false;
        }
    }
    
    if (filters.brands && filters.brands.length > 0) {
        if (!filters.brands.includes(p.brand)) return false;
    }
    
    return true;
}

// Expose to window for backwards compatibility
if (typeof window !== 'undefined') {
    window.matchesFilters = matchesFilters;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { matchesFilters };
}
