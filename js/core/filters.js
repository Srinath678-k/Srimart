function isUpcomingProductHelper(p) {
    if (!p || typeof p !== 'object') return false;
    if (typeof isProductUpcoming === 'function') return isProductUpcoming(p);
    if (typeof window !== 'undefined' && typeof window.isProductUpcoming === 'function') return window.isProductUpcoming(p);
    if (p.launchStatus === 'upcoming') return true;
    const price = Number(p.discountPrice) || Number(p.price) || 0;
    if (price <= 0) return true;
    if (p.launchDate) {
        const dt = new Date(p.launchDate);
        if (Number.isFinite(dt.getTime()) && dt.getTime() > Date.now() && (Number(p.stock) || 0) <= 0) {
            return true;
        }
    }
    return false;
}

function matchesFilters(p, filters) {
    if (!p) return false;
    const isUpcoming = isUpcomingProductHelper(p);

    if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!p.name?.toLowerCase().includes(q) && 
            !p.category?.toLowerCase().includes(q) && 
            !p.brand?.toLowerCase().includes(q)) {
            return false;
        }
    }
    if (filters.categories && filters.categories.length > 0) {
        const catName = (p.category || '').toLowerCase();
        if (!filters.categories.some(c => c.toLowerCase() === catName)) return false;
    }
    if (filters.subcategories && filters.subcategories.length > 0) {
        const subName = (p.subcategory || '').toLowerCase();
        if (!filters.subcategories.some(s => s.toLowerCase() === subName)) return false;
    }

    const hasMin = filters.minPrice !== undefined && filters.minPrice !== null && filters.minPrice > 0;
    const hasMax = filters.maxPrice !== undefined && filters.maxPrice !== null && filters.maxPrice < Infinity;
    const hasPriceFilter = hasMin || hasMax;

    if (hasPriceFilter) {
        if (isUpcoming) return false;
        const price = Number(p.discountPrice) || Number(p.price) || 0;
        if (price <= 0) return false;
        if (hasMin && price < filters.minPrice) return false;
        if (hasMax && price > filters.maxPrice) return false;
    }

    if (filters.rating && filters.rating > 0) {
        if (isUpcoming) return false;
        if ((Number(p.rating) || 0) < filters.rating) return false;
    }
    
    if (filters.availability && filters.availability.length > 0) {
        for (const filter of filters.availability) {
            if (filter === 'in-stock' && (isUpcoming || (Number(p.stock) || 0) <= 0)) return false;
            if (filter === 'out-of-stock' && (isUpcoming || (Number(p.stock) || 0) > 0)) return false;
            if (filter === 'fast-delivery' && (isUpcoming || (Number(p.stock) || 0) <= 30)) return false;
            if (filter === 'discounted' && (isUpcoming || (Number(p.price) || 0) <= (Number(p.discountPrice) || 0))) return false;
        }
    }
    
    if (filters.brands && filters.brands.length > 0) {
        const brand = (p.brand || '').toLowerCase();
        if (!filters.brands.some(b => b.toLowerCase() === brand)) return false;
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
