

function getUserId() {
    try {
        const user = JSON.parse(localStorage.getItem('srimart_currentUser'));
        return user ? user.id : 'guest';
    } catch (e) {
        return 'guest';
    }
}

function getKey(baseKey) {
    const userSpecificKeys = [
        'srimart_cart',
        'srimart_wishlist',
        'srimart_orders',
        'srimart_delivery_loc',
        'srimart_cart_totals',
        'srimart_recent_searches'
    ];
    if (userSpecificKeys.includes(baseKey)) {
        return `${baseKey}_${getUserId()}`;
    }
    return baseKey;
}

function getItem(baseKey, defaultValue = null) {
    const val = localStorage.getItem(getKey(baseKey));
    return val ? JSON.parse(val) : defaultValue;
}

function setItem(baseKey, value) {
    localStorage.setItem(getKey(baseKey), JSON.stringify(value));
}

function removeItem(baseKey) {
    localStorage.removeItem(getKey(baseKey));
}

// Named operations that trigger state publications
function getCart() {
    return getItem('srimart_cart', []);
}

function setCart(cart) {
    setItem('srimart_cart', cart);
    publish('cart', cart);
}

function getWishlist() {
    return getItem('srimart_wishlist', []);
}

function setWishlist(wishlist) {
    setItem('srimart_wishlist', wishlist);
    publish('wishlist', wishlist);
}

function getCurrentUser() {
    return getItem('srimart_currentUser', null);
}

function setCurrentUser(user) {
    setItem('srimart_currentUser', user);
    publish('currentUser', user);
}

function getOrders() {
    return getItem('srimart_orders', []);
}

function setOrders(orders) {
    setItem('srimart_orders', orders);
    publish('orders', orders);
}

// General settings / collections
function getUsers() {
    return getItem('srimart_users', []);
}

function setUsers(users) {
    setItem('srimart_users', users);
}

function getTheme() {
    return localStorage.getItem('srimart_theme') || 'light';
}

function setTheme(theme) {
    localStorage.setItem('srimart_theme', theme);
}

function getAccent() {
    return localStorage.getItem('srimart_accent') || '';
}

function setAccent(accent) {
    localStorage.setItem('srimart_accent', accent);
}

function getWalletBalance() {
    return localStorage.getItem('srimart_wallet') || '50000';
}

function setWalletBalance(balance) {
    localStorage.setItem('srimart_wallet', balance);
}

function getSavedCard() {
    return localStorage.getItem('srimart_saved_card');
}

function setSavedCard(card) {
    localStorage.setItem('srimart_saved_card', card);
}

function removeSavedCard() {
    localStorage.removeItem('srimart_saved_card');
}

function getReviews() {
    return getItem('srimart_reviews', {});
}

function setReviews(reviews) {
    setItem('srimart_reviews', reviews);
}

function getCompareList() {
    return getItem('srimart_compare_list', []);
}

function setCompareList(list) {
    setItem('srimart_compare_list', list);
}

function removeCompareList() {
    removeItem('srimart_compare_list');
}

function getDeliveryLoc() {
    return getItem('srimart_delivery_loc', null);
}

function setDeliveryLoc(loc) {
    setItem('srimart_delivery_loc', loc);
}

function getRecentSearches() {
    return getItem('srimart_recent_searches', []);
}

function setRecentSearches(searches) {
    setItem('srimart_recent_searches', searches);
}

function getCartTotals() {
    return getItem('srimart_cart_totals', null);
}

function setCartTotals(totals) {
    setItem('srimart_cart_totals', totals);
}

// Backward compatibility layer
if (typeof window !== 'undefined') {
    window.AppStorage = {
        getUserId,
        getKey,
        getItem,
        setItem,
        removeItem
    };
}
