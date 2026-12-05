


function getCurrency() {
    return 'INR';
}

function setCurrency(curr) {
    setItem('srimart_currency', 'INR');
    publish('currency', 'INR');
    return 'INR';
}

function toggleCurrency() {
    return 'INR';
}

function formatPrice(amountInINR) {
    // Default to INR
    const amount = Number.isFinite(Number(amountInINR)) ? Number(amountInINR) : 0;
    return `₹${amount.toLocaleString('en-IN')}`;
}

// Expose to window for backwards compatibility and easy access in static templates
if (typeof window !== 'undefined') {
    window.SriMartI18n = {
        getCurrency,
        setCurrency,
        toggleCurrency,
        formatPrice
    };
    window.formatPrice = formatPrice;
    window.getCurrency = getCurrency;
    window.setCurrency = setCurrency;
    window.toggleCurrency = toggleCurrency;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getCurrency,
        setCurrency,
        toggleCurrency,
        formatPrice
    };
}
