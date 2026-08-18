// Quick View Logic
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('quick-view-modal');
    const closeBtn = document.getElementById('close-quick-view');
    const modalBody = document.getElementById('quick-view-body');

    if (!modal || !closeBtn || !modalBody) return;

    window.openQuickView = function(productId) {
        if (!window.SriMartData) return;
        const product = window.SriMartData.products.find(p => p.id === productId);
        if (!product) return;

        let badges = '';
        if (product.stock === 0) {
            badges = `<span style="display:inline-block; padding: 4px 10px; background:var(--error-color); color:#fff; border-radius:20px; font-size:0.8rem; font-weight:bold; margin-bottom:10px;">Out of Stock</span>`;
        } else if (product.stock < 10) {
            badges = `<span style="display:inline-block; padding: 4px 10px; background:var(--secondary-color); color:#000; border-radius:20px; font-size:0.8rem; font-weight:bold; margin-bottom:10px;">Only ${product.stock} left</span>`;
        }

        modalBody.innerHTML = `
            <div class="quick-view-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div class="quick-view-image">
                    <img src="${product.images[0]}" alt="${product.name}" style="width: 100%; border-radius: 8px;" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/500x500/eeeeee/878787?text=Image+Unavailable';">
                </div>
                <div class="quick-view-details">
                    ${badges}
                    <h2 style="margin-bottom: 10px;">${product.name}</h2>
                    <div style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 10px;">${product.brand}</div>
                    <div style="color: var(--primary-color); font-size: 1.5rem; font-weight: bold; margin-bottom: 10px;">
                        ₹${product.discountPrice.toLocaleString('en-IN')} 
                        <span style="font-size: 1rem; color: var(--text-light); text-decoration: line-through;">₹${product.price.toLocaleString('en-IN')}</span>
                    </div>
                    <p style="margin-bottom: 15px; color: var(--text-secondary);">${product.description}</p>
                    <ul style="margin-bottom: 20px; color: var(--text-secondary); list-style: inside;">
                        ${product.specs.map(spec => `<li>${spec}</li>`).join('')}
                    </ul>
                    <div style="display: flex; gap: 10px; margin-top: 20px;" class="card-actions">
                        <button class="add-to-cart-btn btn-primary" onclick="if(typeof addToCart==='function') addToCart('${product.id}');" style="flex: 1;" ${product.stock === 0 ? 'disabled style="background:var(--border-color); color:var(--text-secondary);"' : ''}>Add to Cart</button>
                    </div>
                    <a href="product-details.html?id=${product.id}" style="display:block; text-align:center; color:var(--primary-color); text-decoration:underline;">View Full Details</a>
                </div>
            </div>
        `;

        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
        closeBtn.focus();
    };

    closeBtn.addEventListener('click', () => {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
            modal.setAttribute('aria-hidden', 'true');
        }
    });

    // Escape key to close modal
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('show')) {
            modal.classList.remove('show');
            modal.setAttribute('aria-hidden', 'true');
        }
    });
});
