

document.addEventListener('DOMContentLoaded', () => {
    // 1. Auth Guard (Verify if user is logged in and is admin)
    const currentUser = getCurrentUser();
    const accessDeniedEl = document.getElementById('access-denied');
    const adminPanelWrapper = document.getElementById('admin-panel-wrapper');

    if (!currentUser || !currentUser.isAdmin) {
        if (accessDeniedEl) {
            accessDeniedEl.classList.remove('hidden');
        } else {
            alert('Access Denied: Admin privileges required.');
            window.location.href = window.adjustUrl('login.html');
        }
        return;
    }

    // Display Admin Info
    if (adminPanelWrapper) {
        adminPanelWrapper.style.display = 'block';
    }
    const userDisplayName = document.getElementById('user-display-name');
    const userAvatarText = document.getElementById('user-avatar-text');
    if (userDisplayName) userDisplayName.textContent = currentUser.name;
    if (userAvatarText) userAvatarText.textContent = currentUser.name.charAt(0).toUpperCase();

    // Mobile Sidebar Drawer Toggle
    const adminSidebar = document.getElementById('admin-sidebar');
    const adminMobileToggle = document.getElementById('admin-mobile-toggle');
    const adminSidebarClose = document.getElementById('admin-sidebar-close');
    const adminSidebarBackdrop = document.getElementById('admin-sidebar-backdrop');

    function openAdminSidebar() {
        if (adminSidebar) adminSidebar.classList.add('mobile-open');
        if (adminSidebarBackdrop) adminSidebarBackdrop.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeAdminSidebar() {
        if (adminSidebar) adminSidebar.classList.remove('mobile-open');
        if (adminSidebarBackdrop) adminSidebarBackdrop.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (adminMobileToggle) adminMobileToggle.addEventListener('click', openAdminSidebar);
    if (adminSidebarClose) adminSidebarClose.addEventListener('click', closeAdminSidebar);
    if (adminSidebarBackdrop) adminSidebarBackdrop.addEventListener('click', closeAdminSidebar);

    // 2. Tab Navigation Logic
    const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
    const panels = document.querySelectorAll('.tab-panel');
    const workspaceTitle = document.getElementById('admin-workspace-title');
    const actionsContainer = document.getElementById('panel-actions-container');

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            menuItems.forEach(i => i.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));

            item.classList.add('active');
            closeAdminSidebar(); // auto-close drawer on mobile when tab is selected
            const tabName = item.dataset.tab;
            const targetPanel = document.getElementById(`panel-${tabName}`);
            if (targetPanel) targetPanel.classList.add('active');

            if (workspaceTitle) {
                workspaceTitle.textContent = item.querySelector('.menu-link').textContent.trim();
            }

            if (actionsContainer) {
                actionsContainer.innerHTML = '';
                if (tabName === 'products') {
                    actionsContainer.innerHTML = `<button class="btn-primary" id="btn-add-product-context"><i class="fas fa-plus"></i> Add Product</button>`;
                    document.getElementById('btn-add-product-context').addEventListener('click', openAddProductModal);
                } else if (tabName === 'coupons') {
                    actionsContainer.innerHTML = `<button class="btn-primary" id="btn-add-coupon-context"><i class="fas fa-plus"></i> Create Coupon</button>`;
                    document.getElementById('btn-add-coupon-context').addEventListener('click', openAddCouponModal);
                }
            }

            // Refresh tab contents
            if (tabName === 'analytics') {
                refreshAnalytics();
            } else if (tabName === 'products') {
                renderProductsTable();
            } else if (tabName === 'orders') {
                renderOrdersTable();
            } else if (tabName === 'reviews') {
                renderReviewsList();
            } else if (tabName === 'coupons') {
                renderCouponsList();
            }
        });
    });

    // 3. Load Datasets
    let adminProducts = [];
    try {
        const stored = JSON.parse(localStorage.getItem('srimart_admin_products'));
        adminProducts = (stored && Array.isArray(stored)) ? stored : [...window.SriMartData.products];
    } catch(e) {
        adminProducts = [...window.SriMartData.products];
    }

    // Populate Category dropdowns
    const categorySelect = document.getElementById('prod-category');
    if (categorySelect && window.SriMartData.categories) {
        categorySelect.innerHTML = '';
        window.SriMartData.categories.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.name;
            opt.textContent = c.name;
            categorySelect.appendChild(opt);
        });
    }

    // Helper: Find all user orders across localStorage keys
    function getAllOrders() {
        let list = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('srimart_orders_')) {
                try {
                    const ords = JSON.parse(localStorage.getItem(key)) || [];
                    list = [...list, ...ords];
                } catch(e) {}
            }
        }
        // Fallback for demo orders
        if (list.length === 0) {
            list = [
                { id: 'SM108291', date: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(), status: 'Delivered', total: 1200, items: [{ id: '1', name: 'Fresh Apples', quantity: 2, discountPrice: 150 }] },
                { id: 'SM108292', date: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(), status: 'Shipped', total: 2500, items: [{ id: '8', name: 'Wireless Headphones', quantity: 1, discountPrice: 2500 }] },
                { id: 'SM108293', date: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(), status: 'Processing', total: 499, items: [{ id: '3', name: 'Organic Honey', quantity: 1, discountPrice: 499 }] }
            ];
        }
        return list;
    }

    function getAllReviews() {
        let list = [];
        let allReviewsObj = {};
        try {
            allReviewsObj = JSON.parse(localStorage.getItem('srimart_reviews')) || {};
        } catch(e) {}

        Object.keys(allReviewsObj).forEach(prodId => {
            allReviewsObj[prodId].forEach(rev => {
                list.push({ ...rev, productId: prodId });
            });
        });
        return list.sort((a,b) => new Date(b.date) - new Date(a.date));
    }

    // Chart.js Object References
    let ordersChartObj = null;
    let salesChartObj = null;

    function renderCharts(orders) {
        // 1. Orders Over Time Chart
        const ctx1 = document.getElementById('ordersChart');
        if (ctx1) {
            if (ordersChartObj) ordersChartObj.destroy();
            
            const ordersByDate = {};
            orders.forEach(o => {
                const date = new Date(o.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                ordersByDate[date] = (ordersByDate[date] || 0) + 1;
            });
            const dates = Object.keys(ordersByDate).sort((a,b) => new Date(a) - new Date(b));
            const counts = dates.map(d => ordersByDate[d]);

            ordersChartObj = new Chart(ctx1, {
                type: 'line',
                data: {
                    labels: dates.length > 0 ? dates : ['No Data'],
                    datasets: [{
                        label: 'Number of Orders',
                        data: counts.length > 0 ? counts : [0],
                        borderColor: '#2196F3',
                        backgroundColor: 'rgba(33, 150, 243, 0.1)',
                        tension: 0.3,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: { beginAtZero: true, ticks: { stepSize: 1 } }
                    }
                }
            });
        }

        // 2. Sales by Category Chart (Pie)
        const ctx2 = document.getElementById('salesCategoryChart');
        if (ctx2) {
            if (salesChartObj) salesChartObj.destroy();

            const salesByCategory = {};
            orders.forEach(o => {
                if (o.status === 'Cancelled') return;
                o.items.forEach(item => {
                    const p = adminProducts.find(prod => prod.id === item.id);
                    const cat = p ? p.category : 'General';
                    salesByCategory[cat] = (salesByCategory[cat] || 0) + (item.discountPrice * item.quantity);
                });
            });
            const categories = Object.keys(salesByCategory);
            const salesValues = Object.values(salesByCategory);

            salesChartObj = new Chart(ctx2, {
                type: 'pie',
                data: {
                    labels: categories.length > 0 ? categories : ['No Sales'],
                    datasets: [{
                        data: salesValues.length > 0 ? salesValues : [1],
                        backgroundColor: [
                            '#2196F3', '#4CAF50', '#FF9800', '#E91E63', '#9C27B0', '#00BCD4', '#FFEB3B'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 9 } } }
                    }
                }
            });
        }
    }

    // 4. Analytics Panel Handler
    function refreshAnalytics() {
        const orders = getAllOrders();
        const reviews = getAllReviews();
        const customCoupons = JSON.parse(localStorage.getItem('srimart_custom_coupons')) || {};
        const totalCouponsCount = 4 + Object.keys(customCoupons).length;

        const revenue = orders
            .filter(o => o.status !== 'Cancelled')
            .reduce((sum, o) => sum + o.total, 0);

        document.getElementById('stat-sales').textContent = `₹${revenue.toLocaleString('en-IN')}`;
        document.getElementById('stat-orders').textContent = orders.length;
        document.getElementById('stat-reviews').textContent = reviews.length;
        document.getElementById('stat-coupons').textContent = totalCouponsCount;

        const registeredUsers = JSON.parse(localStorage.getItem('srimart_users')) || [];
        document.getElementById('quick-users-count').textContent = registeredUsers.length;
        document.getElementById('quick-catalog-count').textContent = adminProducts.length;

        // Render dynamic Chart.js charts
        renderCharts(orders);
    }

    // 5. Products Panel Handler
    const tableBody = document.querySelector('#products-table tbody');
    const modal = document.getElementById('product-modal');
    const cancelBtn = document.getElementById('btn-cancel');
    const form = document.getElementById('product-form');

    function renderProductsTable() {
        if (!tableBody) return;
        tableBody.innerHTML = adminProducts.map(p => `
            <tr>
                <td><img src="${p.images[0]}" alt="${p.name}" class="product-img-cell" onerror="this.src='https://placehold.co/100x100/eeeeee/878787?text=Image';"></td>
                <td style="font-weight:600; color: var(--text-primary);">${p.name}</td>
                <td><span class="badge status-general">${p.category}</span></td>
                <td><strong style="color: var(--text-primary);">₹${(p.discountPrice || p.price).toLocaleString('en-IN')}</strong></td>
                <td style="color: var(--text-primary);">${p.stock || 0}</td>
                <td>
                    <button class="btn-sm btn-edit" data-id="${p.id}"><i class="fas fa-edit"></i> Edit</button>
                    <button class="btn-sm btn-delete" data-id="${p.id}"><i class="fas fa-trash-alt"></i> Delete</button>
                </td>
            </tr>
        `).join('');
    }

    function saveProducts() {
        localStorage.setItem('srimart_admin_products', JSON.stringify(adminProducts));
        window.SriMartData.products = adminProducts;
        renderProductsTable();
    }

    function openAddProductModal() {
        if (form) form.reset();
        document.getElementById('modal-title').textContent = 'Add New Product';
        document.getElementById('prod-id').value = '';
        if (modal) modal.classList.remove('hidden');
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            if (modal) modal.classList.add('hidden');
        });
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('prod-id').value;
            const name = document.getElementById('prod-name').value.trim();
            const category = document.getElementById('prod-category').value;
            const price = parseFloat(document.getElementById('prod-price').value);
            const discountPrice = parseFloat(document.getElementById('prod-discount').value);
            const stock = parseInt(document.getElementById('prod-stock').value, 10);
            const image = document.getElementById('prod-image').value.trim() || 'https://placehold.co/500x500/eeeeee/878787?text=Image';

            if (id) {
                // Update
                const idx = adminProducts.findIndex(p => p.id === id);
                if (idx > -1) {
                    adminProducts[idx] = { 
                        ...adminProducts[idx], 
                        name, category, price, discountPrice, stock, images: [image] 
                    };
                }
            } else {
                // Insert
                const newProduct = {
                    id: 'p_' + Date.now(),
                    name,
                    category,
                    subcategory: category + ' Item',
                    brand: 'SriMart',
                    price,
                    discountPrice,
                    stock,
                    images: [image],
                    rating: 4.5,
                    reviewCount: 1,
                    specs: ['General: Authentic Product'],
                    description: 'Imported high-quality product curated by SriMart administrators.'
                };
                adminProducts.push(newProduct);
            }
            saveProducts();
            if (modal) modal.classList.add('hidden');
            if(window.showToast) showToast('Product catalog updated!', 'success');
        });
    }

    if (tableBody) {
        tableBody.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.btn-edit');
            if (editBtn) {
                const id = editBtn.dataset.id;
                const p = adminProducts.find(prod => prod.id === id);
                if (p) {
                    document.getElementById('modal-title').textContent = 'Edit Product';
                    document.getElementById('prod-id').value = p.id;
                    document.getElementById('prod-name').value = p.name;
                    document.getElementById('prod-category').value = p.category;
                    document.getElementById('prod-price').value = p.price;
                    document.getElementById('prod-discount').value = p.discountPrice;
                    document.getElementById('prod-stock').value = p.stock;
                    document.getElementById('prod-image').value = p.images[0];
                    if (modal) modal.classList.remove('hidden');
                }
                return;
            }

            const deleteBtn = e.target.closest('.btn-delete');
            if (deleteBtn) {
                const id = deleteBtn.dataset.id;
                if (confirm('Are you sure you want to delete this product?')) {
                    adminProducts = adminProducts.filter(prod => prod.id !== id);
                    saveProducts();
                    if(window.showToast) showToast('Product deleted');
                }
            }
        });
    }

    // --- Orders Panel Handler ---
    const ordersTableBody = document.querySelector('#orders-table tbody');
    function renderOrdersTable() {
        if (!ordersTableBody) return;
        const orders = getAllOrders();
        ordersTableBody.innerHTML = orders.map(o => `
            <tr>
                <td style="font-weight:600; color: var(--text-primary);">${o.id}</td>
                <td style="color: var(--text-primary);">${new Date(o.date).toLocaleDateString()}</td>
                <td>
                    <select class="order-status-select" data-id="${o.id}" style="padding: 5px; border-radius: 4px; border:1px solid var(--border-color); background: var(--surface-color); color: var(--text-primary);">
                        <option value="Processing" ${o.status === 'Processing' ? 'selected' : ''}>Processing</option>
                        <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                        <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                        <option value="Cancelled" ${o.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </td>
                <td style="font-weight:600; color: var(--text-primary);">${formatPrice(o.total)}</td>
            </tr>
        `).join('');
    }

    if (ordersTableBody) {
        ordersTableBody.addEventListener('change', (e) => {
            const select = e.target.closest('.order-status-select');
            if (select) {
                const orderId = select.dataset.id;
                const newStatus = select.value;
                
                // Find order key in localStorage
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith('srimart_orders_')) {
                        try {
                            let ords = JSON.parse(localStorage.getItem(key)) || [];
                            const idx = ords.findIndex(o => o.id === orderId);
                            if (idx > -1) {
                                ords[idx].status = newStatus;
                                localStorage.setItem(key, JSON.stringify(ords));
                                if(window.showToast) showToast(`Order ${orderId} status updated to ${newStatus}!`, 'success');
                                break;
                            }
                        } catch(err) {}
                    }
                }
            }
        });
    }

    // --- Reviews Panel Handler ---
    const reviewsList = document.getElementById('admin-reviews-list');
    function renderReviewsList() {
        if (!reviewsList) return;
        const reviews = getAllReviews();
        if (reviews.length === 0) {
            reviewsList.innerHTML = '<div style="text-align:center; padding:30px; color:var(--text-secondary);">No product reviews catalogued yet.</div>';
            return;
        }

        reviewsList.innerHTML = reviews.map(r => `
            <div style="border: 1px solid var(--border-color); padding: 15px; border-radius: 8px; margin-bottom: 15px; background: var(--bg-card); position:relative;">
                <div style="display:flex; justify-content:space-between; margin-bottom: 5px;">
                    <div style="font-weight:600; color: var(--text-primary);">${r.title}</div>
                    <div style="color: #FF9800; font-size:0.85rem;">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div>
                </div>
                <div style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:8px;">By ${r.userName} on ${new Date(r.date).toLocaleDateString()}</div>
                <p style="font-size:0.9rem; margin:0; color: var(--text-primary);">${r.text}</p>
                <button class="btn-sm btn-delete-review" data-prod="${r.productId}" data-id="${r.id}" style="position:absolute; bottom:15px; right:15px; background:none; border:none; color:var(--error-color); cursor:pointer;"><i class="fas fa-trash"></i> Delete Review</button>
            </div>
        `).join('');
    }

    if (reviewsList) {
        reviewsList.addEventListener('click', (e) => {
            const delBtn = e.target.closest('.btn-delete-review');
            if (delBtn) {
                const prodId = delBtn.dataset.prod;
                const revId = delBtn.dataset.id;
                
                try {
                    let allReviewsObj = JSON.parse(localStorage.getItem('srimart_reviews')) || {};
                    if (allReviewsObj[prodId]) {
                        allReviewsObj[prodId] = allReviewsObj[prodId].filter(r => r.id !== revId);
                        if (allReviewsObj[prodId].length === 0) {
                            delete allReviewsObj[prodId];
                        }
                        localStorage.setItem('srimart_reviews', JSON.stringify(allReviewsObj));
                        renderReviewsList();
                        if(window.showToast) showToast('Review deleted');
                    }
                } catch(err) {}
            }
        });
    }

    // --- Coupons Panel Handler ---
    const couponsTableBody = document.querySelector('#coupons-table tbody');
    const couponModal = document.getElementById('coupon-modal');
    const couponCancelBtn = document.getElementById('coupon-btn-cancel');
    const couponForm = document.getElementById('coupon-form');

    function renderCouponsList() {
        if (!couponsTableBody) return;
        
        const baseCoupons = {
            'WELCOME100': { type: 'flat', value: 100, minCart: 500 },
            'SAVE20': { type: 'percent', value: 20 },
            'FIRSTORDER': { type: 'first_order', value: 150 },
            'FREESHIP': { type: 'freeship', value: 0 }
        };

        const customCoupons = JSON.parse(localStorage.getItem('srimart_custom_coupons')) || {};
        const allCoupons = { ...baseCoupons, ...customCoupons };

        couponsTableBody.innerHTML = Object.keys(allCoupons).map(code => {
            const c = allCoupons[code];
            const isCustom = code in customCoupons;
            
            return `
                <tr>
                    <td style="font-weight:600; color: var(--text-primary);">${code}</td>
                    <td><span class="badge status-general">${c.type.toUpperCase()}</span></td>
                    <td style="color: var(--text-primary);">${c.type === 'freeship' ? 'Free' : c.type === 'percent' ? c.value + '%' : '₹' + c.value}</td>
                    <td style="color: var(--text-primary);">${c.minCart ? '₹' + c.minCart : '-'}</td>
                    <td>
                        ${isCustom 
                            ? `<button class="btn-sm btn-delete-coupon" data-code="${code}" style="background:none; border:none; color:var(--error-color); cursor:pointer;"><i class="fas fa-trash"></i> Delete</button>`
                            : `<span style="font-size:0.8rem; color:var(--text-secondary); font-style:italic;">System Default</span>`
                        }
                    </td>
                </tr>
            `;
        }).join('');
    }

    function openAddCouponModal() {
        if (couponForm) couponForm.reset();
        if (couponModal) couponModal.classList.remove('hidden');
    }

    if (couponCancelBtn) {
        couponCancelBtn.addEventListener('click', () => {
            if (couponModal) couponModal.classList.add('hidden');
        });
    }

    if (couponForm) {
        couponForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const code = document.getElementById('coupon-code').value.trim().toUpperCase();
            const type = document.getElementById('coupon-type').value;
            const value = parseFloat(document.getElementById('coupon-value').value) || 0;
            const minCart = parseFloat(document.getElementById('coupon-mincart').value) || 0;

            if (code) {
                const customCoupons = JSON.parse(localStorage.getItem('srimart_custom_coupons')) || {};
                customCoupons[code] = { type, value, minCart };
                localStorage.setItem('srimart_custom_coupons', JSON.stringify(customCoupons));
                
                // Update global reference
                window.SriMartCoupons = { ...window.SriMartCoupons, ...customCoupons };

                renderCouponsList();
                if (couponModal) couponModal.classList.add('hidden');
                if(window.showToast) showToast(`Coupon '${code}' created!`, 'success');
            }
        });
    }

    if (couponsTableBody) {
        couponsTableBody.addEventListener('click', (e) => {
            const delBtn = e.target.closest('.btn-delete-coupon');
            if (delBtn) {
                const code = delBtn.dataset.code;
                if (confirm(`Delete custom coupon '${code}'?`)) {
                    const customCoupons = JSON.parse(localStorage.getItem('srimart_custom_coupons')) || {};
                    delete customCoupons[code];
                    localStorage.setItem('srimart_custom_coupons', JSON.stringify(customCoupons));
                    
                    renderCouponsList();
                    if(window.showToast) showToast('Coupon deleted');
                }
            }
        });
    }

    // Start panel
    refreshAnalytics();
});
