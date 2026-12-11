document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.endsWith('orders.html')) {
        window.location.href = window.adjustUrl('profile.html#orders');
        return;
    }

    const user = Auth.getCurrentUser();
    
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
                // Update session
                user.name = newName;
                localStorage.setItem('srimart_currentUser', JSON.stringify(user));
                
                // Update DB
                let users = Auth.getUsers();
                const dbUserIndex = users.findIndex(u => u.id === user.id);
                if (dbUserIndex > -1) {
                    users[dbUserIndex].name = newName;
                    localStorage.setItem('srimart_users', JSON.stringify(users));
                }
                
                // Update theme color
                localStorage.setItem('srimart_accent', newColor);
                document.documentElement.style.setProperty('--primary-color', newColor);

                if(window.showToast) showToast('Profile updated successfully!', 'success');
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
            const addresses = window.AppStorage.getItem('srimart_addresses', []);
            if (addresses.length === 0) {
                container.innerHTML = '<div style="grid-column: span 2; padding: 20px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">No saved addresses yet.</div>';
                return;
            }
            container.innerHTML = addresses.map((addr, idx) => `
                <div style="border: 1px solid var(--border-color); padding: 15px; border-radius: 8px; position: relative;">
                    <div style="font-weight: 600; margin-bottom: 5px;">${addr.label}</div>
                    <div style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 5px;">${addr.full}</div>
                    <div style="font-size: 0.85rem; font-weight: 500;">PIN: ${addr.pin}</div>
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
                const newAddr = {
                    label: document.getElementById('addr-label').value.trim(),
                    full: document.getElementById('addr-full').value.trim(),
                    pin: document.getElementById('addr-pin').value.trim()
                };
                let addresses = window.AppStorage.getItem('srimart_addresses', []);
                addresses.push(newAddr);
                window.AppStorage.setItem('srimart_addresses', addresses);
                modal.classList.add('hidden');
                addrForm.reset();
                if(window.showToast) showToast('Address saved!', 'success');
                renderAddresses();
            });

            addressContainer.addEventListener('click', (e) => {
                const rmBtn = e.target.closest('.remove-addr-btn');
                if (rmBtn) {
                    const idx = parseInt(rmBtn.dataset.index);
                    let addresses = window.AppStorage.getItem('srimart_addresses', []);
                    addresses.splice(idx, 1);
                    window.AppStorage.setItem('srimart_addresses', addresses);
                    if(window.showToast) showToast('Address removed', 'info');
                    renderAddresses();
                }
            });
        }
    }

    // --- Tab Switching Logic ---
    const navItems = document.querySelectorAll('#account-tabs-nav .account-nav-item');
    const panels = document.querySelectorAll('.tab-panel');

    function switchTab(tabName) {
        navItems.forEach(item => {
            if (item.dataset.tab === tabName) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        panels.forEach(panel => {
            if (panel.id === `panel-${tabName}`) {
                panel.style.display = 'block';
                panel.classList.remove('hidden');
            } else {
                panel.style.display = 'none';
                panel.classList.add('hidden');
            }
        });

        if (tabName === 'dashboard') {
            updateDashboardStats();
        } else if (tabName === 'orders') {
            renderOrders();
        } else if (tabName === 'wishlist') {
            renderWishlist();
        } else if (tabName === 'addresses') {
            renderAddresses();
        } else if (tabName === 'savedcards') {
            renderSavedCards();
        } else if (tabName === 'coupons') {
            renderCoupons();
        }
    }

    if (navItems.length > 0) {
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                if (item.id === 'logout-btn') return;
                e.preventDefault();
                const tabName = item.dataset.tab;
                if (tabName) {
                    switchTab(tabName);
                    window.location.hash = tabName;
                }
            });
        });

        const hash = window.location.hash.substring(1);
        if (hash && ['dashboard', 'orders', 'wishlist', 'addresses', 'savedcards', 'coupons', 'notifications'].includes(hash)) {
            switchTab(hash);
        } else {
            switchTab('dashboard');
        }

        window.addEventListener('hashchange', () => {
            const currentHash = window.location.hash.substring(1);
            if (currentHash && ['dashboard', 'orders', 'wishlist', 'addresses', 'savedcards', 'coupons', 'notifications'].includes(currentHash)) {
                switchTab(currentHash);
            } else {
                switchTab('dashboard');
            }
        });
    }

    function updateDashboardStats() {
        const oCount = document.getElementById('dashboard-orders-count');
        const wCount = document.getElementById('dashboard-wishlist-count');
        const wBal = document.getElementById('dashboard-wallet-balance');
        
        if (oCount) oCount.textContent = window.AppStorage.getItem('srimart_orders', []).length;
        if (wCount) wCount.textContent = window.AppStorage.getItem('srimart_wishlist', []).length;
        if (wBal) {
            const bal = localStorage.getItem('srimart_wallet') || '50000';
            wBal.textContent = '₹' + parseInt(bal).toLocaleString('en-IN');
        }
    }

    function renderWishlist() {
        const container = document.getElementById('wishlist-list-container');
        if (!container) return;
        
        const wishlistIds = window.AppStorage.getItem('srimart_wishlist', []);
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
                        <h4 style="font-size: 0.9rem; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; overflow: hidden; margin-bottom: 5px;">${p.name}</h4>
                        <div style="font-weight: 700; color: var(--primary-color); margin-bottom: 10px;">₹${p.discountPrice.toLocaleString('en-IN')}</div>
                    </a>
                    <div style="display:flex; flex-direction:column; gap:5px;">
                        <button onclick="moveWishlistToCart('${p.id}')" class="btn-primary" style="padding: 6px; font-size: 0.8rem; border-radius: 4px; cursor:pointer; width:100%;">Move to Cart</button>
                        <button onclick="removeWishlistItem('${p.id}')" class="btn-secondary" style="padding: 6px; font-size: 0.8rem; border-radius: 4px; cursor:pointer; width:100%; border:1px solid var(--border-color);">Remove</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    window.removeWishlistItem = function(id) {
        let wishlist = window.AppStorage.getItem('srimart_wishlist', []);
        wishlist = wishlist.filter(item => item !== id);
        window.AppStorage.setItem('srimart_wishlist', wishlist);
        renderWishlist();
        if(window.showToast) showToast('Removed from wishlist');
    };

    window.moveWishlistToCart = function(id) {
        let globalCart = window.AppStorage.getItem('srimart_cart', []);
        const existing = globalCart.find(c => c.id === id);
        if (existing) {
            existing.quantity += 1;
        } else {
            globalCart.push({ id: id, quantity: 1 });
        }
        window.AppStorage.setItem('srimart_cart', globalCart);
        window.dispatchEvent(new Event('cartUpdated'));

        window.removeWishlistItem(id);
        if(window.showToast) showToast('Moved to cart!', 'success');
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
        if(window.showToast) showToast('Saved card removed');
    };

    function renderCoupons() {
        const container = document.getElementById('coupons-list-container');
        if (!container) return;
        
        const couponList = [
            { code: 'WELCOME100', desc: 'Flat ₹100 Off on orders above ₹500', terms: 'Valid once per user on all products.' },
            { code: 'SAVE20', desc: 'Get 20% Off on your entire cart', terms: 'No minimum value. Unlimited use.' },
            { code: 'FIRSTORDER', desc: 'Flat ₹150 Off on your very first order', terms: 'Valid only if you have 0 previous orders.' },
            { code: 'FREESHIP', desc: 'Free Delivery Override on any cart value', terms: 'Waives delivery fees immediately.' }
        ];
        
        container.innerHTML = couponList.map(c => `
            <div style="border: 2px dashed var(--primary-color); padding: 20px; border-radius: 8px; background: var(--bg-hover); display: flex; flex-direction: column; justify-content: space-between; gap: 10px; position:relative;">
                <div style="background:var(--primary-color); color:white; font-weight:700; font-size:1.1rem; padding: 6px 12px; border-radius:4px; text-align:center; letter-spacing:0.5px; width: fit-content;">${c.code}</div>
                <div>
                    <strong style="display:block; font-size:0.9rem; margin-bottom:4px; color:var(--text-primary);">${c.desc}</strong>
                    <span style="font-size:0.75rem; color:var(--text-secondary);">${c.terms}</span>
                </div>
                <button onclick="copyCouponCode('${c.code}', this)" class="btn-secondary" style="padding: 6px; font-size: 0.8rem; border-radius: 4px; cursor:pointer; width:100%; border: 1px solid var(--border-color);"><i class="far fa-copy"></i> Copy Code</button>
            </div>
        `).join('');
    }

    window.copyCouponCode = function(code, btn) {
        navigator.clipboard.writeText(code).then(() => {
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            btn.style.borderColor = 'var(--success-color)';
            btn.style.color = 'var(--success-color)';
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.borderColor = '';
                btn.style.color = '';
            }, 1500);
        });
    };

    // --- Orders Logic ---
    const ordersContainer = document.getElementById('orders-list-container') || document.getElementById('orders-container');
    if (ordersContainer) {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('success') === 'true') {
            if(window.showToast) showToast('Order placed successfully!', 'success');
            window.history.replaceState({}, document.title, "profile.html#orders");
        }

        renderOrders();
        setInterval(renderOrders, 5000);
        
        ordersContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('cancel-order-btn')) {
                const orderId = e.target.dataset.id;
                cancelOrder(orderId);
            }
        });
    }

    function cancelOrder(orderId) {
        let allOrders = window.AppStorage.getItem('srimart_orders', []);
        const orderIndex = allOrders.findIndex(o => o.id === orderId);
        if (orderIndex > -1) {
            allOrders[orderIndex].status = 'Cancelled';
            window.AppStorage.setItem('srimart_orders', allOrders);
            if(window.showToast) showToast('Order cancelled', 'info');
            renderOrders();
            updateDashboardStats();
        }
    }

    function getSimulatedStatus(orderDateIso) {
        const orderTime = new Date(orderDateIso).getTime();
        const now = Date.now();
        const elapsedSec = (now - orderTime) / 1000;

        if (elapsedSec < 10) return 'Placed';
        if (elapsedSec < 30) return 'Confirmed';
        if (elapsedSec < 60) return 'Shipped';
        if (elapsedSec < 90) return 'Out for Delivery';
        return 'Delivered';
    }

    function renderOrders() {
        const container = document.getElementById('orders-list-container') || document.getElementById('orders-container');
        if (!container) return;

        let userOrders = window.AppStorage.getItem('srimart_orders', []);
        let updated = false;

        userOrders = userOrders.map(order => {
            if (order.status !== 'Cancelled') {
                const newStatus = getSimulatedStatus(order.date);
                if (newStatus !== order.status) {
                    order.status = newStatus;
                    updated = true;
                }
            }
            return order;
        });

        if (updated) {
            window.AppStorage.setItem('srimart_orders', userOrders);
        }

        if (userOrders.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 50px 0;">
                    <div style="font-size: 3rem; color: var(--text-secondary); margin-bottom: 20px;"><i class="fas fa-box-open"></i></div>
                    <h3>You haven't placed any orders yet.</h3>
                    <a href="products.html" class="btn-primary" style="display: inline-block; margin-top: 15px;">Start Shopping</a>
                </div>
            `;
            return;
        }

        const productsData = window.SriMartData ? window.SriMartData.products : [];
        let html = '';

        userOrders.forEach(order => {
            const date = new Date(order.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            
            let statusClass = 'status-processing';
            if (order.status === 'Delivered') statusClass = 'status-delivered';
            if (order.status === 'Cancelled') statusClass = 'status-cancelled';
            
            let itemsHtml = '';
            order.items.forEach(item => {
                const product = productsData.find(p => p.id === item.id);
                if (product) {
                    itemsHtml += `
                        <div class="order-item">
                            <img src="${product.images[0]}" alt="${product.name}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/500x500/eeeeee/878787?text=Image+Unavailable';">
                            <div class="order-item-details">
                                <div style="font-weight: 500;">
                                    <a href="product-details.html?id=${product.id}">${product.name}</a>
                                </div>
                                <div style="font-size: 0.85rem; color: var(--text-secondary);">Qty: ${item.quantity}</div>
                            </div>
                            <div style="font-weight: 600;">₹${(product.discountPrice * item.quantity).toLocaleString('en-IN')}</div>
                        </div>
                    `;
                }
            });

            const stages = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
            let currentStageIndex = stages.indexOf(order.status);
            if (order.status === 'Cancelled') currentStageIndex = -1;

            let timelineHtml = '<div class="order-timeline">';
            stages.forEach((stage, idx) => {
                let nodeClass = 'timeline-node';
                if (currentStageIndex >= idx) nodeClass += ' completed';
                if (order.status === 'Cancelled') nodeClass = 'timeline-node cancelled';
                
                timelineHtml += `
                    <div class="timeline-step">
                        <div class="${nodeClass}"></div>
                        <div class="timeline-label">${stage}</div>
                    </div>
                `;
            });
            timelineHtml += '</div>';

            let mapHtml = '';
            if (order.status === 'Out for Delivery') {
                mapHtml = `
                    <div class="order-map-container" style="margin-top: 20px;">
                        <h4 style="margin-bottom: 10px;">Live Courier Tracking (Simulated)</h4>
                        <div id="map-${order.id}" class="order-map" style="height: 200px; border-radius: 8px; border: 1px solid var(--border-color);"></div>
                    </div>
                `;
            }

            let actionBtnHtml = '';
            if (order.status === 'Placed' || order.status === 'Confirmed') {
                actionBtnHtml = `<button class="btn-secondary cancel-order-btn" data-id="${order.id}" style="margin-top: 15px;">Cancel Order</button>`;
            }

            html += `
                <div class="order-card" style="margin-bottom: 30px;">
                    <div class="order-header" style="border-bottom: 1px solid var(--border-color); padding-bottom: 15px; margin-bottom: 15px;">
                        <div>
                            <div class="order-id" style="font-weight: 600;">Order ID: ${order.id}</div>
                            <div class="order-date" style="font-size: 0.85rem; color: var(--text-secondary);">Placed on ${date}</div>
                        </div>
                        <div style="text-align: right;">
                            <div class="order-total" style="font-weight: 600; font-size: 1.1rem;">Total: ₹${order.total.toLocaleString('en-IN')}</div>
                            <div class="order-status ${statusClass}" style="font-weight: 500;">${order.status}</div>
                        </div>
                    </div>
                    
                    ${order.status !== 'Cancelled' ? timelineHtml : '<p style="color: red; margin-bottom: 15px;">This order has been cancelled.</p>'}
                    
                    <div class="order-items">
                        ${itemsHtml}
                    </div>
 
                    ${mapHtml}
                    ${actionBtnHtml}
                </div>
            `;
        });

        container.innerHTML = html;

        userOrders.forEach(order => {
            if (order.status === 'Out for Delivery') {
                initLeafletMap(`map-${order.id}`);
            }
        });
    }

    function initLeafletMap(mapId) {
        const container = L.DomUtil.get(mapId);
        if(container != null){
            container._leaflet_id = null;
        }

        const lat = 12.9716;
        const lng = 77.5946;
        
        const map = L.map(mapId).setView([lat, lng], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap'
        }).addTo(map);

        const courierIcon = L.divIcon({
            html: '<i class="fas fa-motorcycle" style="color: var(--primary-color); font-size: 24px;"></i>',
            className: 'courier-icon',
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        const randomLat = lat + (Math.random() - 0.5) * 0.02;
        const randomLng = lng + (Math.random() - 0.5) * 0.02;
        L.marker([randomLat, randomLng], {icon: courierIcon}).addTo(map)
            .bindPopup('Courier is nearby!')
            .openPopup();
    }
});
