




document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.endsWith('orders.html')) {
        window.location.href = window.adjustUrl('profile.html#orders');
        return;
    }

    const user = getCurrentUser();
    
    // Auth guard for account pages
    if (!user) {
        window.location.href = window.adjustUrl('login.html');
        return;
    }

    // Common Account Info Rendering
    const userNameEls = document.querySelectorAll('.user-name-display');
    const userAvatarEl = document.getElementById('user-avatar-initial');
    
    userNameEls.forEach(el => el.textContent = user.name);
    if(userAvatarEl) {
        userAvatarEl.textContent = user.name.charAt(0).toUpperCase();
    }

    // Logout handling
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            Auth.logout();
        });
    }

    // --- Profile Page Specific ---
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        document.getElementById('profile-name').value = user.name;
        document.getElementById('profile-phone').value = user.phone;
        
        const currentAccent = localStorage.getItem('srimart_accent');
        if (currentAccent) {
            document.getElementById('theme-accent').value = currentAccent;
        }

        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newName = document.getElementById('profile-name').value.trim();
            const newColor = document.getElementById('theme-accent').value;
            if (newName) {
                user.name = newName;
                setCurrentUser(user);
                
                let usersList = getUsers();
                const dbUserIndex = usersList.findIndex(u => u.id === user.id);
                if (dbUserIndex > -1) {
                    usersList[dbUserIndex].name = newName;
                    setUsers(usersList);
                }
                
                localStorage.setItem('srimart_accent', newColor);
                document.documentElement.style.setProperty('--primary-color', newColor);

                if(window.showToast) window.showToast('Profile updated successfully!', 'success');
                setTimeout(() => window.location.reload(), 1000);
            }
        });

        // --- Address Book Logic ---
        const addressContainer = document.getElementById('address-book-container');
        const modal = document.getElementById('address-modal');
        const addBtn = document.getElementById('add-address-btn');
        const closeBtn = document.getElementById('close-address-modal');
        const addrForm = document.getElementById('address-form');

        function renderAddresses() {
            const container = document.getElementById('address-book-container');
            if (!container) return;
            const addresses = getItem('srimart_addresses', []);
            if (addresses.length === 0) {
                container.innerHTML = '<div style="grid-column: span 2; padding: 20px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">No saved addresses yet.</div>';
                return;
            }
            container.innerHTML = addresses.map((addr, idx) => `
                <div style="border: 1px solid var(--border-color); padding: 15px; border-radius: 8px; position: relative; background: var(--bg-card);">
                    <div style="font-weight: 600; margin-bottom: 5px; color: var(--text-primary);">${addr.label}</div>
                    <div style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 5px;">${addr.full}</div>
                    <div style="font-size: 0.85rem; font-weight: 500; color: var(--text-primary);">PIN: ${addr.pin}</div>
                    <button class="remove-addr-btn" data-index="${idx}" style="position: absolute; top: 10px; right: 10px; background: none; border: none; color: var(--error-color); cursor: pointer;"><i class="fas fa-trash"></i></button>
                </div>
            `).join('');
        }

        if (addressContainer) {
            renderAddresses();

            addBtn.addEventListener('click', () => {
                modal.classList.remove('hidden');
            });

            closeBtn.addEventListener('click', () => {
                modal.classList.add('hidden');
                addrForm.reset();
            });

            addrForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const label = document.getElementById('addr-label').value.trim();
                const full = document.getElementById('addr-full').value.trim();
                const pin = document.getElementById('addr-pin').value.trim();

                if (label && full && pin) {
                    const addresses = getItem('srimart_addresses', []);
                    addresses.push({ label, full, pin });
                    setItem('srimart_addresses', addresses);

                    renderAddresses();
                    modal.classList.add('hidden');
                    addrForm.reset();
                    if(window.showToast) window.showToast('Address saved successfully!', 'success');
                }
            });

            addressContainer.addEventListener('click', (e) => {
                const btn = e.target.closest('.remove-addr-btn');
                if (btn) {
                    const idx = parseInt(btn.dataset.index);
                    const addresses = getItem('srimart_addresses', []);
                    addresses.splice(idx, 1);
                    setItem('srimart_addresses', addresses);
                    renderAddresses();
                    if(window.showToast) window.showToast('Address removed');
                }
            });
        }
    }

    // --- Tab Switching ---
    const tabLinks = document.querySelectorAll('.account-nav-item');
    const sections = document.querySelectorAll('.tab-panel');

    function switchTab(targetId) {
        if (!targetId || targetId === '#') return;

        tabLinks.forEach(link => {
            if (link.getAttribute('href') === targetId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        const targetPanelId = 'panel-' + targetId.replace('#', '');
        sections.forEach(sec => {
            if (sec.id === targetPanelId) {
                sec.classList.remove('hidden');
                sec.classList.add('active');
                sec.style.display = 'block';
            } else {
                sec.classList.add('hidden');
                sec.classList.remove('active');
                sec.style.display = 'none';
            }
        });
    }

    tabLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#') && href !== '#') {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = href;
                switchTab(href);
            });
        }
    });

    // Hash router for deep links
    if (window.location.hash) {
        switchTab(window.location.hash);
    } else {
        switchTab('#dashboard');
    }

    window.addEventListener('hashchange', () => {
        if (window.location.hash) {
            switchTab(window.location.hash);
        } else {
            switchTab('#dashboard');
        }
    });

    // --- Dashboard Stats ---
    function updateDashboard() {
        const oCount = document.getElementById('dashboard-orders-count');
        const wCount = document.getElementById('dashboard-wishlist-count');
        const wBal = document.getElementById('dashboard-wallet-balance');
        
        if (oCount) oCount.textContent = getOrders().length;
        if (wCount) wCount.textContent = getWishlist().length;
        if (wBal) {
            const bal = localStorage.getItem('srimart_wallet') || '50000';
            wBal.textContent = formatPrice(parseInt(bal));
        }
    }

    function renderWishlist() {
        const container = document.getElementById('wishlist-list-container');
        if (!container) return;
        
        const wishlistIds = getWishlist();
        if (wishlistIds.length === 0) {
            container.innerHTML = '<div style="grid-column: span 3; padding: 25px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">Your wishlist is empty.</div>';
            return;
        }
        
        const productsData = window.SriMartData ? window.SriMartData.products : [];
        container.innerHTML = wishlistIds.map(id => {
            const p = productsData.find(prod => prod.id === id);
            if (!p) return '';
            return `
                <div style="border: 1px solid var(--border-color); padding: 15px; border-radius: 8px; text-align: center; background: var(--bg-card); display: flex; flex-direction: column; justify-content: space-between; height: 100%;">
                    <a href="product-details.html?id=${p.id}" style="text-decoration:none; color:inherit;">
                        <img src="${p.images[0]}" style="width: 100px; height: 100px; object-fit: contain; margin-bottom: 10px;" alt="${p.name}">
                        <h4 style="font-size: 0.9rem; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; overflow: hidden; margin-bottom: 5px; color: var(--text-primary);">${p.name}</h4>
                        <div style="font-weight: 700; color: var(--primary-color); margin-bottom: 10px;">${formatPrice(p.discountPrice)}</div>
                    </a>
                    <div style="display:flex; flex-direction:column; gap:5px;">
                        <button onclick="moveWishlistToCart('${p.id}')" class="btn-primary" style="padding: 6px; font-size: 0.8rem; border-radius: 4px; cursor:pointer; width:100%; border:none;">Move to Cart</button>
                        <button onclick="removeWishlistItem('${p.id}')" class="btn-secondary" style="padding: 6px; font-size: 0.8rem; border-radius: 4px; cursor:pointer; width:100%; border:1px solid var(--border-color);">Remove</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    window.removeWishlistItem = function(id) {
        let wishlist = getWishlist();
        wishlist = wishlist.filter(item => item !== id);
        setWishlist(wishlist);
        renderWishlist();
        updateDashboard();
        if(window.showToast) window.showToast('Removed from wishlist');
    };

    window.moveWishlistToCart = function(id) {
        let globalCart = getCart();
        const existing = globalCart.find(c => c.id === id);
        if (existing) {
            existing.quantity += 1;
        } else {
            globalCart.push({ id: id, quantity: 1 });
        }
        setCart(globalCart);

        window.removeWishlistItem(id);
        if(window.showToast) window.showToast('Moved to cart! <a href="cart.html" class="toast-cart-btn">View Cart</a>', 'success');
    };

    function renderSavedCards() {
        const container = document.getElementById('saved-cards-list');
        if (!container) return;
        
        const savedCard = localStorage.getItem('srimart_saved_card');
        if (!savedCard) {
            container.innerHTML = '<div style="grid-column: span 2; padding: 20px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">No saved cards. Select "Save this card" during checkout.</div>';
            return;
        }
        
        container.innerHTML = `
            <div style="border: 1px solid var(--border-color); padding: 20px; border-radius: 8px; background: linear-gradient(135deg, #172337, #0d141e); color: white; display: flex; flex-direction: column; justify-content: space-between; height: 150px; position:relative; box-shadow: var(--shadow-sm);">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                     <i class="fab fa-cc-visa" style="font-size: 2rem;"></i>
                     <span style="font-size: 0.75rem; font-weight: 600; opacity: 0.8; letter-spacing: 0.5px;">SECURE CARD</span>
                </div>
                <div style="font-size: 1.25rem; font-weight: 600; letter-spacing: 2px;">${savedCard}</div>
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.8rem;">
                     <span>SRIMART USER</span>
                     <span>EXP: 12/28</span>
                </div>
                <button onclick="removeSavedCard()" style="position:absolute; top: 10px; right: 10px; background:none; border:none; color:rgba(255,255,255,0.6); cursor:pointer;"><i class="fas fa-trash"></i></button>
            </div>
        `;
    }

    window.removeSavedCard = function() {
        localStorage.removeItem('srimart_saved_card');
        renderSavedCards();
        if(window.showToast) window.showToast('Saved card removed');
    };

    function renderCoupons() {
        const container = document.getElementById('coupons-list-container');
        if (!container) return;
        
        const couponList = [
            { code: 'WELCOME100', desc: 'Flat ₹100 Off on orders above ₹500', terms: 'Valid once per user on all products.' },
            { code: 'SAVE20', desc: 'Get 20% Off on your entire cart', terms: 'No minimum value. Unlimited use.' },
            { code: 'GROCERYFREE', desc: 'Free Store Pickup for grocery items', terms: 'Pickup at store locator locations only.' }
        ];

        container.innerHTML = couponList.map(c => `
            <div style="border: 1px solid var(--border-color); padding: 15px; border-radius: 8px; background: var(--bg-card); display:flex; flex-direction:column; justify-content:space-between;">
                <div>
                    <div style="font-size:1.1rem; font-weight:700; color:var(--primary-color); margin-bottom: 5px;">${c.code}</div>
                    <div style="font-weight:600; font-size:0.95rem; margin-bottom:5px; color: var(--text-primary);">${c.desc}</div>
                    <div style="font-size:0.8rem; color:var(--text-secondary);">${c.terms}</div>
                </div>
                <button onclick="navigator.clipboard.writeText('${c.code}'); if(window.showToast) showToast('Coupon copied to clipboard!', 'success');" class="btn-secondary" style="margin-top:15px; padding: 6px; font-size:0.8rem; border-radius:4px; cursor:pointer;">Copy Code</button>
            </div>
        `).join('');
    }

    // --- Order History rendering ---
    function renderOrders() {
        const container = document.getElementById('orders-list-container');
        if (!container) return;
        
        let userOrders = getOrders();
        
        if (userOrders.length === 0) {
            container.innerHTML = '<div style="padding: 30px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">No orders found.</div>';
            return;
        }

        userOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

        container.innerHTML = userOrders.map(order => {
            const dateStr = new Date(order.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
            
            const itemsHtml = order.items.map(item => `
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.9rem; padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                    <div style="color: var(--text-primary);">${item.name} <span style="color:var(--text-secondary); font-size:0.8rem;">x${item.quantity}</span></div>
                    <div style="font-weight:600; color: var(--text-primary);">${formatPrice(item.discountPrice * item.quantity)}</div>
                </div>
            `).join('');

            let trackingHtml = '';
            if (order.status !== 'Cancelled' && order.status !== 'Delivered') {
                trackingHtml = `<button onclick="trackOrder('${order.id}')" class="btn-secondary" style="padding: 6px 12px; font-size:0.8rem; border-radius:4px; cursor:pointer; margin-top:10px;"><i class="fas fa-map-marker-alt"></i> Track Courier Live</button>`;
            }

            return `
                <div style="border:1px solid var(--border-color); padding:20px; border-radius:8px; background:var(--bg-card); margin-bottom:20px; display:flex; flex-direction:column; gap:12px;">
                    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
                        <div>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">ORDER ID</div>
                            <div style="font-weight:700; color: var(--text-primary);">${order.id}</div>
                        </div>
                        <div>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">DATE PLACED</div>
                            <div style="font-weight:600; color: var(--text-primary);">${dateStr}</div>
                        </div>
                        <div>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">STATUS</div>
                            <span class="badge ${order.status === 'Delivered' ? 'status-delivered' : order.status === 'Cancelled' ? 'status-cancelled' : 'status-shipped'}">${order.status}</span>
                        </div>
                        <div>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">TOTAL</div>
                            <div style="font-weight:700; color:var(--primary-color);">${formatPrice(order.total)}</div>
                        </div>
                    </div>
                    <div>
                        <div style="font-weight:600; font-size:0.85rem; color:var(--text-secondary); text-transform:uppercase; margin-bottom:5px;">Items</div>
                        ${itemsHtml}
                    </div>
                    <div id="tracking-section-${order.id}">
                        ${trackingHtml}
                    </div>
                </div>
            `;
        }).join('');
    }

    window.trackOrder = function(orderId) {
        const target = document.getElementById(`tracking-section-${orderId}`);
        if (!target) return;

        const order = getOrders().find(o => o.id === orderId);
        if (!order) return;

        let mapHtml = '';
        if (order.status === 'Shipped' || order.status === 'Processing') {
            mapHtml = `
                <div class="order-map-container" style="margin-top: 20px;">
                    <div style="font-weight:600; font-size:0.9rem; margin-bottom:5px; color: var(--text-primary);"><i class="fas fa-truck-moving" style="color:var(--primary-color);"></i> Delivery Courier Tracking</div>
                    <div id="map-${order.id}" class="order-map" style="height: 200px; border-radius: 8px; border: 1px solid var(--border-color);"></div>
                    <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:5px; display:flex; align-items:center; gap:4px;">
                        <i class="fas fa-info-circle"></i> Map updates automatically in real-time. Delivery expected in 2 hours.
                    </div>
                </div>
            `;
        }

        target.innerHTML = `
            <div style="border-top:1px dashed var(--border-color); padding-top:15px; margin-top:10px;">
                <div style="font-weight:600; font-size:0.9rem; color: var(--text-primary);">Tracking Status</div>
                <div style="display:flex; justify-content:space-between; margin-top:10px; font-size:0.8rem; position:relative;">
                    <div style="text-align:center; flex:1; font-weight:bold; color:var(--success-color);">
                        <i class="fas fa-check-circle" style="font-size:1.2rem;"></i><br>Ordered
                    </div>
                    <div style="text-align:center; flex:1; font-weight:${order.status !== 'Processing' ? 'bold' : 'normal'}; color:${order.status !== 'Processing' ? 'var(--success-color)' : 'var(--text-secondary)'};">
                        <i class="fas ${order.status !== 'Processing' ? 'fa-check-circle' : 'fa-circle'}" style="font-size:1.2rem;"></i><br>Shipped
                    </div>
                    <div style="text-align:center; flex:1; color:var(--text-secondary);">
                        <i class="far fa-circle" style="font-size:1.2rem;"></i><br>Out for Delivery
                    </div>
                </div>
                ${mapHtml}
            </div>
        `;

        if (order.status === 'Shipped' || order.status === 'Processing') {
            setTimeout(() => {
                initLeafletMap(`map-${order.id}`);
            }, 100);
        }
    };

    function initLeafletMap(mapId) {
        if (typeof L === 'undefined') return;
        const container = L.DomUtil.get(mapId);
        if (container != null) {
            container._leaflet_id = null;
        }

        // Coordinates: Central Bangalore/India region for representation
        const lat = 12.9716;
        const lng = 77.5946;

        const map = L.map(mapId).setView([lat, lng], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap'
        }).addTo(map);

        const courierIcon = L.divIcon({
            html: '<i class="fas fa-truck-moving" style="font-size:1.8rem; color:var(--primary-color); filter:drop-shadow(0 2px 5px rgba(0,0,0,0.3));"></i>',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            className: 'custom-courier-marker'
        });

        const randomLat = lat + (Math.random() - 0.5) * 0.02;
        const randomLng = lng + (Math.random() - 0.5) * 0.02;

        L.marker([randomLat, randomLng], {icon: courierIcon}).addTo(map);
    }

    // Init renderings
    updateDashboard();
    renderWishlist();
    renderSavedCards();
    renderCoupons();
    renderOrders();

    // Subscribe to state updates for automatic rendering
    subscribe('cart', updateDashboard);
    subscribe('wishlist', () => {
        updateDashboard();
        renderWishlist();
    });
    subscribe('currency', () => {
        updateDashboard();
        renderWishlist();
        renderCoupons();
        renderOrders();
    });

    // --- Settings & Bulk Actions Logic ---
    window.bulkAddCategoryToCart = function(categoryName) {
        const products = window.SriMartData ? window.SriMartData.products : [];
        const catProducts = products.filter(p => p.category.toLowerCase() === categoryName.toLowerCase());
        if (catProducts.length === 0) {
            if (window.showToast) window.showToast(`No products found in category "${categoryName}"`, 'error');
            return;
        }
        
        let cart = getCart();
        let addedCount = 0;
        
        catProducts.forEach(product => {
            const existing = cart.find(item => item.id === product.id);
            if (existing) {
                if (existing.quantity < 10) {
                    existing.quantity += 1;
                    addedCount++;
                }
            } else {
                cart.push({ id: product.id, quantity: 1 });
                addedCount++;
            }
        });
        
        if (addedCount > 0) {
            setCart(cart);
            if (window.showToast) {
                window.showToast(`Added items from "${categoryName}" to your cart! <a href="cart.html" class="toast-cart-btn">View Cart</a>`, 'success');
            } else {
                alert(`Added ${catProducts.length} items from "${categoryName}" to your cart!`);
            }
        } else {
            if (window.showToast) {
                window.showToast('All items are already in your cart at maximum quantity.', 'error');
            } else {
                alert('All items are already in your cart at maximum quantity.');
            }
        }
    };

    window.clearSessionCache = function() {
        localStorage.clear();
        sessionStorage.clear();
        if (window.showToast) window.showToast('Session and cart data cleared! Reloading...', 'success');
        setTimeout(() => {
            window.location.hash = '#dashboard';
            window.location.reload();
        }, 1000);
    };
});

