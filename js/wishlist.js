document.addEventListener('DOMContentLoaded', () => {
    const wishlistGrid = document.getElementById('wishlist-grid');
    const emptyWishlist = document.getElementById('empty-wishlist');
    const wishlistTitle = document.getElementById('wishlist-title');

    let wishlist = window.AppStorage.getItem('srimart_wishlist', []);
    const productsData = window.SriMartData ? window.SriMartData.products : [];

    function renderWishlist() {
        if (wishlist.length === 0) {
            wishlistGrid.style.display = 'none';
            emptyWishlist.style.display = 'block';
            wishlistTitle.textContent = 'My Wishlist (0)';
            return;
        }

        wishlistGrid.style.display = 'grid';
        emptyWishlist.style.display = 'none';
        wishlistTitle.textContent = `My Wishlist (${wishlist.length})`;

        let html = '';
        wishlist.forEach(id => {
            const p = productsData.find(prod => prod.id === id);
            if (!p) return;

            html += `
                <div class="product-card" data-id="${p.id}">
                    <a href="product-details.html?id=${p.id}" class="product-img-wrapper">
                        <img src="${p.images[0]}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/500x500/eeeeee/878787?text=Image+Unavailable';">
                    </a>
                    <a href="product-details.html?id=${p.id}"><h3 class="product-title">${p.name}</h3></a>
                    <div class="product-pricing">
                        <div class="price-container">
                            <span class="current-price">₹${p.discountPrice.toLocaleString('en-IN')}</span>
                            <span class="original-price">₹${p.price.toLocaleString('en-IN')}</span>
                            <span class="discount-badge">${Math.round(((p.price - p.discountPrice) / p.price) * 100)}% off</span>
                        </div>
                    </div>
                    <button class="add-to-cart-btn btn-primary" onclick="moveToCart('${p.id}')" style="margin-top: 10px; width: 100%; border: none; border-radius: 4px; padding: 10px; font-weight: 600; cursor: pointer;">
                        Move to Cart
                    </button>
                    <button class="remove-wishlist-btn" onclick="removeFromWishlist('${p.id}')" style="margin-top: 8px; width: 100%; padding: 10px; border: 1px solid var(--border-color); background: transparent; color: var(--error-color); border-radius: 4px; cursor: pointer; font-weight: 600; transition: background-color var(--transition-fast);">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </div>
            `;
        });

        wishlistGrid.innerHTML = html;
    }

    window.removeFromWishlist = function(id) {
        const index = wishlist.indexOf(id);
        if (index > -1) {
            wishlist.splice(index, 1);
            window.AppStorage.setItem('srimart_wishlist', wishlist);
            if(window.showToast) showToast('Removed from wishlist');
            renderWishlist();
        }
    };

    window.moveToCart = function(id) {
        // Add to cart
        let cart = window.AppStorage.getItem('srimart_cart', []);
        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ id, quantity: 1 });
        }
        window.AppStorage.setItem('srimart_cart', cart);
        window.dispatchEvent(new Event('cartUpdated'));

        // Remove from wishlist
        window.removeFromWishlist(id);
        
        if(window.showToast) showToast('Item moved to cart! <a href="cart.html" class="toast-cart-btn">View Cart</a>', 'success');
    };

    renderWishlist();
});
