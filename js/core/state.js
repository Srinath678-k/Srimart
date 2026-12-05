

const state = {
    cart: [],
    wishlist: [],
    currentUser: null,
    orders: []
};

let isInitialized = false;

function checkInit() {
    if (!isInitialized) {
        isInitialized = true;
        state.cart = getCart();
        state.wishlist = getWishlist();
        state.currentUser = getCurrentUser();
        state.orders = getOrders();
    }
}

const subscribers = {};

function subscribe(event, callback) {
    checkInit();
    if (!subscribers[event]) {
        subscribers[event] = [];
    }
    subscribers[event].push(callback);
    return () => {
        subscribers[event] = subscribers[event].filter(cb => cb !== callback);
    };
}

function publish(event, data) {
    checkInit();
    state[event] = data;
    if (subscribers[event]) {
        subscribers[event].forEach(cb => {
            try {
                cb(data);
            } catch (e) {
                console.error('Error in state subscriber callback:', e);
            }
        });
    }
}

function getState(key) {
    checkInit();
    return state[key];
}

if (typeof window !== 'undefined') {
    window.subscribe = subscribe;
    window.publish = publish;
    window.getState = getState;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { subscribe, publish, getState };
}
