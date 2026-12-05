document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname.toLowerCase();
    const isListingPage = /(?:category|products)(?:\.html|\/?)$/.test(path);
    const isExcludedPage = /(?:cart|checkout|login|register|profile|admin)(?:\.html|\/?)$/.test(path);
    if (!isListingPage || isExcludedPage) return;

    const root = document.createElement('div');
    root.className = 'listing-cart-controls';
    root.innerHTML = `
        <a class="listing-cart-widget hidden" id="listing-cart-desktop" href="cart.html">
            <span class="listing-cart-icon"><i class="fas fa-shopping-cart"></i></span>
            <span class="listing-cart-widget-copy">
                <span class="listing-cart-widget-total"></span>
                <span class="listing-cart-widget-action">View Cart <i class="fas fa-arrow-right"></i></span>
            </span>
        </a>
        <a class="listing-cart-bar hidden" id="listing-cart-mobile" href="cart.html">
            <span class="listing-cart-bar-copy"></span>
            <span class="listing-cart-bar-action">View Cart</span>
        </a>
    `;
    document.body.appendChild(root);

    const desktopLink = root.querySelector('#listing-cart-desktop');
    const mobileLink = root.querySelector('#listing-cart-mobile');
    const desktopTotal = root.querySelector('.listing-cart-widget-total');
    const mobileCopy = root.querySelector('.listing-cart-bar-copy');
    const productCatalog = () => window.SriMartData && Array.isArray(window.SriMartData.products)
        ? window.SriMartData.products
        : [];

    function renderListingCart() {
        const cart = typeof getCart === 'function' ? getCart() : [];
        const items = Array.isArray(cart) ? cart : [];
        const count = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
        const products = productCatalog();
        const total = items.reduce((sum, item) => {
            const product = products.find(entry => entry && entry.id === item.id);
            return sum + (product ? (Number(product.discountPrice) || 0) * (Number(item.quantity) || 0) : 0);
        }, 0);
        const price = `Rs ${Math.round(total).toLocaleString('en-IN')}`;
        const totalLabel = `total ${price}`;
        const accessibleName = `View cart, ${count} items, ${totalLabel}`;

        [desktopLink, mobileLink].forEach(link => {
            link.classList.toggle('hidden', count === 0);
            link.setAttribute('aria-label', accessibleName);
        });
        desktopTotal.textContent = `${count} items - ${price}`;
        mobileCopy.textContent = `${count} items - ${price}`;
        document.body.classList.toggle('has-listing-cart', count > 0 && window.innerWidth <= 768);
    }

    renderListingCart();
    if (typeof subscribe === 'function') {
        subscribe('cart', renderListingCart);
        subscribe('currency', renderListingCart);
    }
    window.addEventListener('storage', event => {
        if (event.key === 'srimart_cart' || (event.key && event.key.startsWith('srimart_cart_'))) {
            renderListingCart();
        }
    });
    window.addEventListener('resize', renderListingCart, { passive: true });
});
