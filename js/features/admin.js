document.addEventListener('DOMContentLoaded', async () => {
    const ORDER_STATUSES = ['Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled', 'Returned'];
    const DEFAULT_LOW_STOCK_THRESHOLD = 10;
    const PRODUCTS_PAGE_SIZE = 15;
    const MAX_IMAGE_BYTES = 300 * 1024; // 300 KB limit for base64 image uploads

    function notify(message, type = 'success') {
        if (typeof window.showToast === 'function') {
            window.showToast(message, type);
        }
    }

    function showApiError(res, fallback = 'Action could not be completed.') {
        notify((res && res.message) || fallback, 'error');
    }

    function isUpcomingProduct(p) {
        if (window.adminApi && typeof window.adminApi.isUpcomingProduct === 'function') {
            return window.adminApi.isUpcomingProduct(p);
        }
        return !!(p && (p.launchStatus === 'upcoming' || (p.launchDate && (Number(p.price) || 0) === 0 && (Number(p.stock) || 0) === 0)));
    }

    function isAddedByAdminProduct(p) {
        if (window.adminApi && typeof window.adminApi.isAddedByAdmin === 'function') {
            return window.adminApi.isAddedByAdmin(p);
        }
        return !!(p && p.addedByAdmin);
    }

    async function getLowStockThreshold() {
        try {
            const s = await window.adminApi.getSettings();
            const val = parseInt(s && s.lowStockThreshold, 10);
            return Number.isFinite(val) && val > 0 ? val : DEFAULT_LOW_STOCK_THRESHOLD;
        } catch (e) {
            return DEFAULT_LOW_STOCK_THRESHOLD;
        }
    }

    function formatMoney(amount) {
        if (typeof formatPrice === 'function') return formatPrice(amount);
        const num = Number.isFinite(Number(amount)) ? Number(amount) : 0;
        return `₹${num.toLocaleString('en-IN')}`;
    }

    function formatShortDate(iso) {
        const d = new Date(iso);
        return Number.isFinite(d.getTime()) ? d.toLocaleDateString('en-IN') : 'N/A';
    }

    function getStatusBadgeClass(status) {
        switch (status) {
            case 'Delivered': return 'status-delivered';
            case 'Cancelled': return 'status-cancelled';
            case 'Returned': return 'status-returned';
            case 'Packed': return 'status-packed';
            case 'Shipped': return 'status-shipped';
            case 'Processing': return 'status-processing';
            default: return 'status-general';
        }
    }

    // Ensure demo admin exists via Auth module (idempotent)
    if (window.Auth && typeof window.Auth.ensureDemoAdmin === 'function') {
        await window.Auth.ensureDemoAdmin();
    }

    // 1. Auth Guard
    const allUsers = window.adminApi ? await window.adminApi.getUsers() : [];
    const adminExists = Array.isArray(allUsers) && allUsers.some(u => u && (u.role === 'admin' || u.isAdmin));
    const currentUser = (window.Auth && typeof window.Auth.getCurrentUser === 'function')
        ? window.Auth.getCurrentUser()
        : (typeof getCurrentUser === 'function' ? getCurrentUser() : null);

    const adminSetupEl = document.getElementById('admin-setup');
    const accessDeniedEl = document.getElementById('access-denied');
    const adminPanelWrapper = document.getElementById('admin-panel-wrapper');

    // Case 1: No admin exists yet (if demo seed is removed) -> Show Setup Form
    if (!adminExists) {
        if (accessDeniedEl) accessDeniedEl.classList.add('hidden');
        if (adminPanelWrapper) adminPanelWrapper.style.display = 'none';
        if (adminSetupEl) adminSetupEl.classList.remove('hidden');

        const adminForm = document.getElementById('admin-setup-form');
        if (adminForm) {
            adminForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const name = (document.getElementById('admin-setup-name')?.value || '').trim();
                const phone = (document.getElementById('admin-setup-phone')?.value || '').trim();
                const password = document.getElementById('admin-setup-password')?.value || '';
                const errEl = document.getElementById('admin-setup-error');
                if (errEl) errEl.textContent = '';

                if (!name || !phone || !password) {
                    if (errEl) errEl.textContent = 'All fields are required.';
                    return;
                }
                if (!/^[0-9]{10}$/.test(phone)) {
                    if (errEl) errEl.textContent = 'Enter a valid 10-digit phone number.';
                    return;
                }
                if (password.length < 8 || !/[0-9!@#$%^&*]/.test(password)) {
                    if (errEl) errEl.textContent = 'Password must be at least 8 characters with numbers or special characters.';
                    return;
                }
                if (!window.Auth || typeof window.Auth.register !== 'function') {
                    if (errEl) errEl.textContent = 'Authentication module is unavailable.';
                    return;
                }

                // Initial bootstrap only: Auth.register verifies that no admin exists before granting 'admin'.
                // NOTE (Security): Production systems must perform privileged role creation on a secure backend.
                const res = await window.Auth.register(name, phone, password, 'admin');
                if (res && res.success) {
                    notify('Admin account created! Accessing Dashboard...', 'success');
                    setTimeout(() => window.location.reload(), 900);
                } else {
                    if (errEl) errEl.textContent = (res && res.message) || 'Registration failed.';
                }
            });
        }
        return;
    }

    // Case 2: Not logged in or not admin -> Role Guard
    if (!currentUser || (currentUser.role !== 'admin' && !currentUser.isAdmin)) {
        if (adminPanelWrapper) adminPanelWrapper.style.display = 'none';
        if (adminSetupEl) adminSetupEl.classList.add('hidden');
        if (accessDeniedEl) {
            accessDeniedEl.classList.remove('hidden');
        } else {
            window.location.href = typeof window.adjustUrl === 'function' ? window.adjustUrl('login.html') : 'login.html';
        }
        return;
    }

    // Case 3: Logged-in Admin -> Render Dashboard
    if (adminSetupEl) adminSetupEl.classList.add('hidden');
    if (accessDeniedEl) accessDeniedEl.classList.add('hidden');
    if (adminPanelWrapper) adminPanelWrapper.style.display = 'block';

    const displayName = (currentUser.name || 'Admin').trim() || 'Admin';
    const initial = displayName.charAt(0).toUpperCase();
    const userDisplayName = document.getElementById('user-display-name');
    const userAvatarText = document.getElementById('user-avatar-text');
    const headerAdminName = document.getElementById('header-admin-name');
    const headerAdminAvatar = document.getElementById('header-admin-avatar');

    if (userDisplayName) userDisplayName.textContent = displayName;
    if (userAvatarText) userAvatarText.textContent = initial;
    if (headerAdminName) headerAdminName.textContent = displayName;
    if (headerAdminAvatar) headerAdminAvatar.textContent = initial;

    // Header User Dropdown (Change Password, View Store, Logout)
    const userMenuBtn = document.getElementById('admin-user-menu-btn');
    const userMenuDropdown = document.getElementById('admin-user-dropdown');
    const userMenuWrap = document.getElementById('admin-user-menu-wrap');
    const headerLogoutBtn = document.getElementById('btn-admin-logout');
    const openCpBtn = document.getElementById('btn-admin-change-password');
    const cpModal = document.getElementById('change-password-modal');
    const cpForm = document.getElementById('change-password-form');
    const cancelCpBtn = document.getElementById('btn-cancel-cp');

    if (userMenuBtn && userMenuDropdown) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = userMenuDropdown.classList.toggle('open');
            userMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    document.addEventListener('click', (e) => {
        if (userMenuDropdown && userMenuWrap && !userMenuWrap.contains(e.target)) {
            userMenuDropdown.classList.remove('open');
            if (userMenuBtn) userMenuBtn.setAttribute('aria-expanded', 'false');
        }
    });

    if (headerLogoutBtn) {
        headerLogoutBtn.addEventListener('click', () => {
            if (window.Auth && typeof window.Auth.logout === 'function') {
                window.Auth.logout();
            }
        });
    }

    function openChangePasswordModal() {
        if (userMenuDropdown) userMenuDropdown.classList.remove('open');
        if (cpForm) cpForm.reset();
        const cpErr = document.getElementById('cp-error');
        if (cpErr) cpErr.textContent = '';
        if (cpModal) cpModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeChangePasswordModal() {
        if (cpModal) cpModal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    if (openCpBtn) openCpBtn.addEventListener('click', openChangePasswordModal);
    if (cancelCpBtn) cancelCpBtn.addEventListener('click', closeChangePasswordModal);
    if (cpModal) {
        cpModal.addEventListener('click', (e) => {
            if (e.target === cpModal) closeChangePasswordModal();
        });
    }

    if (cpForm) {
        cpForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const curPass = document.getElementById('cp-current')?.value || '';
            const newPass = document.getElementById('cp-new')?.value || '';
            const confirmPass = document.getElementById('cp-confirm')?.value || '';
            const cpErr = document.getElementById('cp-error');
            if (cpErr) cpErr.textContent = '';

            if (newPass === curPass) {
                if (cpErr) cpErr.textContent = 'New password must be different from your current password';
                return;
            }
            if (newPass.length < 8 || !/[0-9!@#$%^&*]/.test(newPass)) {
                if (cpErr) cpErr.textContent = 'New password must be at least 8 characters with a number or symbol.';
                return;
            }
            if (newPass !== confirmPass) {
                if (cpErr) cpErr.textContent = 'New passwords do not match.';
                return;
            }

            const res = await window.adminApi.changeAdminPassword(currentUser.id, curPass, newPass);
            if (res && res.success) {
                closeChangePasswordModal();
                notify('Admin password updated successfully!', 'success');
            } else {
                if (cpErr) cpErr.textContent = (res && res.message) || 'Could not update password.';
            }
        });
    }

    // Mobile Sidebar Drawer
    const adminSidebar = document.getElementById('admin-sidebar');
    const adminMobileToggle = document.getElementById('admin-mobile-toggle');
    const adminSidebarClose = document.getElementById('admin-sidebar-close');
    const adminSidebarBackdrop = document.getElementById('admin-sidebar-backdrop');

    function openAdminSidebar() {
        if (adminSidebar) adminSidebar.classList.add('mobile-open');
        if (adminSidebarBackdrop) adminSidebarBackdrop.classList.add('active');
        if (adminMobileToggle) adminMobileToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeAdminSidebar() {
        if (adminSidebar) adminSidebar.classList.remove('mobile-open');
        if (adminSidebarBackdrop) adminSidebarBackdrop.classList.remove('active');
        if (adminMobileToggle) adminMobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    if (adminMobileToggle) adminMobileToggle.addEventListener('click', openAdminSidebar);
    if (adminSidebarClose) adminSidebarClose.addEventListener('click', closeAdminSidebar);
    if (adminSidebarBackdrop) adminSidebarBackdrop.addEventListener('click', closeAdminSidebar);

    // Tab Navigation
    const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
    const panels = document.querySelectorAll('.tab-panel');
    const workspaceTitle = document.getElementById('admin-workspace-title');
    const actionsContainer = document.getElementById('panel-actions-container');

    async function switchTab(tabName) {
        let activeItem = null;
        menuItems.forEach(item => {
            const isTarget = item.dataset.tab === tabName;
            item.classList.toggle('active', isTarget);
            if (isTarget) activeItem = item;
        });
        panels.forEach(panel => {
            panel.classList.toggle('active', panel.id === `panel-${tabName}`);
        });

        closeAdminSidebar();

        if (workspaceTitle && activeItem) {
            const linkEl = activeItem.querySelector('.menu-link');
            if (linkEl) workspaceTitle.textContent = linkEl.textContent.trim();
        }

        if (actionsContainer) {
            actionsContainer.innerHTML = '';
            if (tabName === 'products') {
                actionsContainer.innerHTML = '<button type="button" class="btn-primary" id="btn-add-product-context"><i class="fas fa-plus"></i> Add Product</button>';
                document.getElementById('btn-add-product-context')?.addEventListener('click', openAddProductModal);
            } else if (tabName === 'orders') {
                actionsContainer.innerHTML = '<button type="button" class="btn-primary" id="btn-export-orders-csv"><i class="fas fa-file-csv"></i> Export CSV</button>';
                document.getElementById('btn-export-orders-csv')?.addEventListener('click', exportFilteredOrdersCsv);
            } else if (tabName === 'coupons') {
                actionsContainer.innerHTML = '<button type="button" class="btn-primary" id="btn-add-coupon-context"><i class="fas fa-plus"></i> Create Coupon</button>';
                document.getElementById('btn-add-coupon-context')?.addEventListener('click', () => {
                    resetCouponForm();
                    const codeInput = document.getElementById('coupon-code');
                    if (codeInput) {
                        codeInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        codeInput.focus({ preventScroll: true });
                    }
                });
            } else if (tabName === 'reports') {
                actionsContainer.innerHTML = '<button type="button" class="btn-primary" id="btn-export-report-csv"><i class="fas fa-file-csv"></i> Export CSV</button>';
                document.getElementById('btn-export-report-csv')?.addEventListener('click', exportReportCsv);
            } else if (tabName === 'activity') {
                actionsContainer.innerHTML = '<button type="button" class="btn-sm btn-delete" id="btn-clear-activity-log"><i class="fas fa-trash-alt"></i> Clear Log</button>';
                document.getElementById('btn-clear-activity-log')?.addEventListener('click', handleClearActivityLog);
            }
        }

        if (tabName === 'overview') await renderOverview();
        else if (tabName === 'products') await renderProducts();
        else if (tabName === 'inventory') await renderInventory();
        else if (tabName === 'orders') await renderOrders();
        else if (tabName === 'customers') await renderCustomers();
        else if (tabName === 'categories') await renderCategories();
        else if (tabName === 'coupons') await renderCoupons();
        else if (tabName === 'reviews') await renderReviews();
        else if (tabName === 'reports') await renderReports();
        else if (tabName === 'activity') await renderActivityLog();
    }

    menuItems.forEach(item => {
        item.addEventListener('click', () => switchTab(item.dataset.tab));
    });

    // =========================================================================
    // 1. OVERVIEW TAB
    // =========================================================================
    let revenueChartObj = null;
    let revenueRangeDays = 7;

    const revRange7Btn = document.getElementById('rev-range-7');
    const revRange30Btn = document.getElementById('rev-range-30');
    if (revRange7Btn && revRange30Btn) {
        [revRange7Btn, revRange30Btn].forEach(btn => {
            btn.addEventListener('click', async () => {
                revenueRangeDays = Number(btn.dataset.days) === 30 ? 30 : 7;
                revRange7Btn.classList.toggle('active', revenueRangeDays === 7);
                revRange30Btn.classList.toggle('active', revenueRangeDays === 30);
                await renderOverview();
            });
        });
    }

    function renderRevenueChart(orders, days) {
        if (typeof Chart === 'undefined') return;
        const canvas = document.getElementById('revenueChart');
        if (!canvas) return;
        if (revenueChartObj) revenueChartObj.destroy();

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const buckets = [];
        const bucketMap = {};

        for (let offset = days - 1; offset >= 0; offset--) {
            const d = new Date(today);
            d.setDate(today.getDate() - offset);
            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            buckets.push({ iso, label, revenue: 0 });
            bucketMap[iso] = buckets[buckets.length - 1];
        }

        orders.forEach(o => {
            if (!o || o.status === 'Cancelled' || o.status === 'Returned') return;
            const d = new Date(o.date);
            if (!Number.isFinite(d.getTime())) return;
            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            if (bucketMap[iso]) {
                bucketMap[iso].revenue += Number(o.total) || 0;
            }
        });

        revenueChartObj = new Chart(canvas, {
            type: 'line',
            data: {
                labels: buckets.map(b => b.label),
                datasets: [{
                    label: 'Revenue (₹)',
                    data: buckets.map(b => b.revenue),
                    borderColor: '#0B6E4F',
                    backgroundColor: 'rgba(11, 110, 79, 0.12)',
                    tension: 0.3,
                    fill: true,
                    pointRadius: days === 7 ? 4 : 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `Revenue: ₹${Number(ctx.raw || 0).toLocaleString('en-IN')}`
                        }
                    }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    async function renderOverview() {
        const [products, orders, customers, threshold] = await Promise.all([
            window.adminApi.getProducts(),
            window.adminApi.getOrders(),
            window.adminApi.getCustomers(),
            getLowStockThreshold()
        ]);

        const lowHeading = document.getElementById('overview-low-stock-heading');
        if (lowHeading) lowHeading.textContent = `Low-Stock Alert (≤ ${threshold})`;

        const now = new Date();
        const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

        let todaySales = 0;
        let totalSales = 0;
        let pendingOrders = 0;
        let deliveredOrders = 0;

        orders.forEach(o => {
            const total = Number(o.total) || 0;
            if (o.status !== 'Cancelled' && o.status !== 'Returned') {
                totalSales += total;
                const d = new Date(o.date);
                if (Number.isFinite(d.getTime())) {
                    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                    if (iso === todayIso) todaySales += total;
                }
            }
            if (o.status === 'Processing' || o.status === 'Packed') pendingOrders += 1;
            if (o.status === 'Delivered') deliveredOrders += 1;
        });

        const newCustomersCount = customers.filter(c => {
            if (!c.joinedDate) return false;
            const t = new Date(c.joinedDate).getTime();
            return Number.isFinite(t) && t >= sevenDaysAgo;
        }).length;

        const lowStockProducts = products
            .filter(p => !isUpcomingProduct(p) && (Number(p.stock) || 0) <= threshold)
            .sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0));
        const outOfStockCount = lowStockProducts.filter(p => (Number(p.stock) || 0) === 0).length;

        const setTxt = (id, txt) => {
            const el = document.getElementById(id);
            if (el) el.textContent = txt;
        };

        setTxt('stat-today-sales', formatMoney(todaySales));
        setTxt('stat-total-sales-sub', `Total: ${formatMoney(totalSales)}`);
        setTxt('stat-total-orders', String(orders.length));
        setTxt('stat-delivered-sub', `Delivered: ${deliveredOrders}`);
        setTxt('stat-pending-orders', String(pendingOrders));
        setTxt('stat-new-customers', String(newCustomersCount));
        setTxt('stat-total-customers-sub', `Total: ${customers.length} (7d new)`);
        setTxt('stat-low-stock', String(lowStockProducts.length));
        setTxt('stat-out-of-stock-sub', `Out of stock: ${outOfStockCount}`);

        renderRevenueChart(orders, revenueRangeDays);

        // Top 5 Selling Products
        const topEl = document.getElementById('overview-top-products');
        if (topEl) {
            const salesByProd = {};
            orders.forEach(o => {
                if (!o || o.status === 'Cancelled' || o.status === 'Returned' || !Array.isArray(o.items)) return;
                o.items.forEach(item => {
                    if (!item) return;
                    const key = item.id || item.name || 'unknown';
                    if (!salesByProd[key]) {
                        salesByProd[key] = { name: item.name || 'Product', qty: 0, rev: 0 };
                    }
                    const qty = Number(item.quantity) || 0;
                    const price = Number(item.discountPrice) || 0;
                    salesByProd[key].qty += qty;
                    salesByProd[key].rev += qty * price;
                });
            });
            const top5 = Object.values(salesByProd).sort((a, b) => b.qty - a.qty || b.rev - a.rev).slice(0, 5);
            topEl.innerHTML = top5.length === 0
                ? '<div style="color:var(--text-secondary); font-size:0.86rem;">No sales recorded yet.</div>'
                : top5.map(p => `
                    <div class="overview-mini-item">
                        <div style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600;">${escapeHtml(p.name)}</div>
                        <div style="white-space:nowrap; color:var(--admin-primary); font-weight:700;">${p.qty} sold (${formatMoney(p.rev)})</div>
                    </div>
                `).join('');
        }

        // Recent 5 Orders
        const recentEl = document.getElementById('overview-recent-orders');
        if (recentEl) {
            const recent5 = orders.slice(0, 5);
            recentEl.innerHTML = recent5.length === 0
                ? '<div style="color:var(--text-secondary); font-size:0.86rem;">No orders placed yet.</div>'
                : recent5.map(o => `
                    <div class="overview-mini-item clickable" data-order-id="${escapeHtml(o.id)}">
                        <div>
                            <div style="font-weight:700;">${escapeHtml(o.id)}</div>
                            <div style="font-size:0.78rem; color:var(--text-secondary);">${escapeHtml(o._customerName)} &bull; ${escapeHtml(formatShortDate(o.date))}</div>
                        </div>
                        <div style="text-align:right;">
                            <div style="font-weight:700;">${formatMoney(o.total)}</div>
                            <span class="badge ${getStatusBadgeClass(o.status)}">${escapeHtml(o.status || 'Processing')}</span>
                        </div>
                    </div>
                `).join('');

            recentEl.querySelectorAll('[data-order-id]').forEach(row => {
                row.addEventListener('click', () => {
                    const targetOrder = orders.find(o => String(o.id) === String(row.dataset.orderId));
                    if (targetOrder) openOrderDetailDrawer(targetOrder);
                });
            });
        }

        // Low-Stock List
        const lowEl = document.getElementById('overview-low-stock');
        if (lowEl) {
            const topLow = lowStockProducts.slice(0, 6);
            lowEl.innerHTML = topLow.length === 0
                ? '<div style="color:var(--text-secondary); font-size:0.86rem;">All products are well stocked.</div>'
                : topLow.map(p => `
                    <div class="overview-mini-item clickable" data-edit-prod-id="${escapeHtml(p.id)}">
                        <div style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600;">${escapeHtml(p.name)}</div>
                        <span class="badge ${Number(p.stock) === 0 ? 'status-cancelled' : 'status-processing'}">${Number(p.stock) === 0 ? 'Out of Stock' : `${Number(p.stock)} left`}</span>
                    </div>
                `).join('');

            lowEl.querySelectorAll('[data-edit-prod-id]').forEach(row => {
                row.addEventListener('click', () => openEditProductModal(row.dataset.editProdId));
            });
        }
    }

    // =========================================================================
    // 2. PRODUCTS TAB
    // =========================================================================
    const productsTbody = document.querySelector('#products-table tbody');
    const prodPaginationEl = document.getElementById('products-pagination');
    const prodSearchInput = document.getElementById('prod-search');
    const prodFilterCat = document.getElementById('prod-filter-category');
    const prodFilterStock = document.getElementById('prod-filter-stock');
    const prodFilterSource = document.getElementById('prod-filter-source');
    const productModal = document.getElementById('product-modal');
    const productForm = document.getElementById('product-form');
    const cancelProdBtn = document.getElementById('btn-cancel');
    const prodFileInput = document.getElementById('prod-image-file');
    const prodImageInput = document.getElementById('prod-image');
    const prodPreviewWrap = document.getElementById('prod-image-preview-wrap');
    const prodPreviewImg = document.getElementById('prod-image-preview');
    const prodClearImgBtn = document.getElementById('prod-clear-image');

    let currentProdPage = 1;
    let uploadedBase64Image = '';
    let highlightedProductId = '';

    async function populateCategorySelects() {
        const categories = await window.adminApi.getCategories();
        const modalCat = document.getElementById('prod-category');
        if (modalCat) {
            const prevModalCat = modalCat.value;
            modalCat.innerHTML = categories.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
            if (prevModalCat && categories.some(c => c.name === prevModalCat)) modalCat.value = prevModalCat;
        }
        [prodFilterCat, document.getElementById('inv-filter-category')].forEach(sel => {
            if (!sel) return;
            const currentVal = sel.value;
            sel.innerHTML = '<option value="">All Categories</option>' +
                categories.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
            sel.value = currentVal;
        });
    }

    function updateImagePreview(src) {
        if (!prodPreviewWrap || !prodPreviewImg) return;
        if (src) {
            prodPreviewImg.src = src;
            prodPreviewWrap.classList.remove('hidden');
            prodPreviewWrap.style.display = 'flex';
        } else {
            prodPreviewImg.src = '';
            prodPreviewWrap.classList.add('hidden');
            prodPreviewWrap.style.display = 'none';
        }
    }

    if (prodFileInput) {
        prodFileInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            if (file.size > MAX_IMAGE_BYTES) {
                notify('Image file exceeds 300 KB limit. Please choose a smaller image or paste a URL.', 'error');
                prodFileInput.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = (evt) => {
                uploadedBase64Image = String(evt.target?.result || '');
                if (prodImageInput) prodImageInput.value = uploadedBase64Image;
                updateImagePreview(uploadedBase64Image);
            };
            reader.readAsDataURL(file);
        });
    }

    if (prodImageInput) {
        prodImageInput.addEventListener('input', () => {
            uploadedBase64Image = '';
            updateImagePreview(prodImageInput.value.trim());
        });
    }

    if (prodClearImgBtn) {
        prodClearImgBtn.addEventListener('click', () => {
            uploadedBase64Image = '';
            if (prodFileInput) prodFileInput.value = '';
            if (prodImageInput) prodImageInput.value = '';
            updateImagePreview('');
        });
    }

    async function renderProducts() {
        await populateCategorySelects();
        const [allProducts, threshold] = await Promise.all([
            window.adminApi.getProducts(),
            getLowStockThreshold()
        ]);
        const q = (prodSearchInput?.value || '').trim().toLowerCase();
        const cat = prodFilterCat?.value || '';
        const stockFilter = prodFilterStock?.value || '';
        const sourceFilter = prodFilterSource?.value || '';

        const filtered = allProducts.filter(p => {
            if (!p) return false;
            if (q) {
                const hay = `${p.name || ''} ${p.brand || ''} ${p.category || ''} ${p.id || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            if (cat && p.category !== cat) return false;
            if (sourceFilter === 'admin' && !isAddedByAdminProduct(p)) return false;
            const upcoming = isUpcomingProduct(p);
            const stock = Number(p.stock) || 0;
            if (stockFilter === 'upcoming' && !upcoming) return false;
            if (stockFilter === 'in' && (upcoming || stock <= threshold)) return false;
            if (stockFilter === 'low' && (upcoming || stock === 0 || stock > threshold)) return false;
            if (stockFilter === 'out' && (upcoming || stock !== 0)) return false;
            return true;
        });

        const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PAGE_SIZE));
        if (currentProdPage > totalPages) currentProdPage = totalPages;
        const start = (currentProdPage - 1) * PRODUCTS_PAGE_SIZE;
        const pageItems = filtered.slice(start, start + PRODUCTS_PAGE_SIZE);

        if (productsTbody) {
            if (pageItems.length === 0) {
                productsTbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding: 30px; color: var(--text-secondary);">No products match your filters.</td></tr>';
            } else {
                productsTbody.innerHTML = pageItems.map(p => {
                    const thumb = (Array.isArray(p.images) && p.images[0]) ? p.images[0] : (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(p.name || 'Image') : '');
                    const upcoming = isUpcomingProduct(p);
                    const selling = Number.isFinite(Number(p.discountPrice)) && Number(p.discountPrice) > 0
                        ? Number(p.discountPrice)
                        : (Number(p.price) || 0);
                    const original = Number(p.price) || selling;
                    const stockVal = Number(p.stock) || 0;
                    const isHighlighted = highlightedProductId && p.id === highlightedProductId;
                    const flagsHtml = [
                        isAddedByAdminProduct(p) ? '<span class="badge status-general">Admin</span>' : '',
                        p.featured ? '<span class="badge status-delivered">Featured</span>' : '',
                        p.deal ? '<span class="badge status-processing">Deal</span>' : ''
                    ].filter(Boolean).join(' ') || '<span style="color:var(--text-secondary); font-size:0.78rem;">—</span>';

                    const priceCell = upcoming
                        ? `<span class="badge status-upcoming">Coming Soon</span>${p.launchDate ? `<div style="font-size:0.74rem; color:var(--text-secondary); margin-top:3px;">${escapeHtml(p.launchDate)}</div>` : ''}`
                        : `<strong>${formatMoney(selling)}</strong>`;

                    const originalCell = upcoming ? '—' : formatMoney(original);

                    const stockCell = upcoming
                        ? `<span class="badge status-upcoming">Coming Soon</span>`
                        : `<span class="badge ${stockVal === 0 ? 'status-cancelled' : stockVal <= threshold ? 'status-processing' : 'status-delivered'}">${stockVal === 0 ? 'Out of Stock' : stockVal}</span>`;

                    return `
                        <tr data-prod-row-id="${escapeHtml(p.id)}" class="${isHighlighted ? 'row-highlight' : ''}">
                            <td><img src="${escapeHtml(thumb)}" alt="${escapeHtml(p.name)}" class="product-img-cell" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('${escapeHtml(p.name || 'SriMart')}');"></td>
                            <td>
                                <div style="font-weight:600; color: var(--text-primary);">${escapeHtml(p.name)}</div>
                                <div style="font-size:0.78rem; color: var(--text-secondary);">${escapeHtml(p.brand || 'SriMart')} &bull; ${escapeHtml(p.id)}</div>
                            </td>
                            <td><span class="badge status-general">${escapeHtml(p.category || 'General')}</span></td>
                            <td>${priceCell}</td>
                            <td style="color:var(--text-secondary);">${originalCell}</td>
                            <td>${stockCell}</td>
                            <td>${flagsHtml}</td>
                            <td style="white-space: nowrap;">
                                <button type="button" class="btn-sm btn-edit" data-action="edit" data-id="${escapeHtml(p.id)}"><i class="fas fa-edit"></i> Edit</button>
                                ${(!upcoming && stockVal > 0) ? `<button type="button" class="btn-sm btn-warn" data-action="oos" data-id="${escapeHtml(p.id)}" title="Mark Out of Stock"><i class="fas fa-ban"></i> OOS</button>` : ''}
                                <button type="button" class="btn-sm btn-delete" data-action="delete" data-id="${escapeHtml(p.id)}"><i class="fas fa-trash-alt"></i> Delete</button>
                            </td>
                        </tr>
                    `;
                }).join('');

                if (highlightedProductId) {
                    const hlRow = productsTbody.querySelector(`tr[data-prod-row-id="${highlightedProductId}"]`);
                    if (hlRow && typeof hlRow.scrollIntoView === 'function') {
                        hlRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                    const clearId = highlightedProductId;
                    setTimeout(() => {
                        if (highlightedProductId === clearId) highlightedProductId = '';
                        hlRow?.classList.remove('row-highlight');
                    }, 3500);
                }
            }
        }

        if (prodPaginationEl) {
            prodPaginationEl.innerHTML = `
                <span>Showing ${filtered.length === 0 ? 0 : start + 1}–${Math.min(start + PRODUCTS_PAGE_SIZE, filtered.length)} of ${filtered.length} products</span>
                <div class="pagination-btns">
                    <button type="button" class="btn-sm" id="prod-prev-page" ${currentProdPage <= 1 ? 'disabled' : ''}>Prev</button>
                    <span>Page ${currentProdPage} of ${totalPages}</span>
                    <button type="button" class="btn-sm" id="prod-next-page" ${currentProdPage >= totalPages ? 'disabled' : ''}>Next</button>
                </div>
            `;
            document.getElementById('prod-prev-page')?.addEventListener('click', () => {
                if (currentProdPage > 1) {
                    currentProdPage--;
                    renderProducts();
                }
            });
            document.getElementById('prod-next-page')?.addEventListener('click', () => {
                if (currentProdPage < totalPages) {
                    currentProdPage++;
                    renderProducts();
                }
            });
        }
    }

    [prodSearchInput, prodFilterCat, prodFilterStock, prodFilterSource].forEach(el => {
        if (el) {
            const evt = el.tagName === 'INPUT' ? 'input' : 'change';
            el.addEventListener(evt, () => {
                currentProdPage = 1;
                renderProducts();
            });
        }
    });

    function openAddProductModal() {
        if (productForm) productForm.reset();
        uploadedBase64Image = '';
        if (prodFileInput) prodFileInput.value = '';
        updateImagePreview('');
        const titleEl = document.getElementById('modal-title');
        const idEl = document.getElementById('prod-id');
        const brandEl = document.getElementById('prod-brand');
        if (titleEl) titleEl.textContent = 'Add New Product';
        if (idEl) idEl.value = '';
        if (brandEl) brandEl.value = 'SriMart';
        if (productModal) productModal.classList.remove('hidden');
    }

    async function openEditProductModal(id) {
        const products = await window.adminApi.getProducts();
        const p = products.find(prod => prod.id === id);
        if (!p) return;

        await populateCategorySelects();
        if (productForm) productForm.reset();
        uploadedBase64Image = '';
        if (prodFileInput) prodFileInput.value = '';

        const setVal = (elId, val) => {
            const el = document.getElementById(elId);
            if (el) el.value = val;
        };

        const titleEl = document.getElementById('modal-title');
        if (titleEl) titleEl.textContent = 'Edit Product';
        setVal('prod-id', p.id);
        setVal('prod-name', p.name || '');
        setVal('prod-brand', p.brand || 'SriMart');

        const catEl = document.getElementById('prod-category');
        if (catEl) {
            const catVal = p.category || '';
            if (catVal && !Array.from(catEl.options).some(opt => opt.value === catVal)) {
                const extraOpt = document.createElement('option');
                extraOpt.value = catVal;
                extraOpt.textContent = catVal;
                catEl.appendChild(extraOpt);
            }
            catEl.value = catVal;
        }

        const selling = Number.isFinite(Number(p.discountPrice)) && Number(p.discountPrice) > 0
            ? Number(p.discountPrice)
            : (Number(p.price) || 0);
        setVal('prod-discount', selling);
        setVal('prod-price', p.price ?? selling);
        setVal('prod-stock', p.stock ?? 0);
        const primaryImg = (Array.isArray(p.images) && p.images[0]) ? p.images[0] : '';
        setVal('prod-image', primaryImg);
        updateImagePreview(primaryImg);
        setVal('prod-description', p.description || '');

        const featEl = document.getElementById('prod-featured');
        const dealEl = document.getElementById('prod-deal');
        if (featEl) featEl.checked = !!p.featured;
        if (dealEl) dealEl.checked = !!p.deal;

        if (productModal) productModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeProductModal() {
        if (productModal) productModal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    if (cancelProdBtn) cancelProdBtn.addEventListener('click', closeProductModal);
    if (productModal) {
        productModal.addEventListener('click', (e) => {
            if (e.target === productModal) closeProductModal();
        });
    }

    if (productForm) {
        productForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('prod-id')?.value || '';
            const name = (document.getElementById('prod-name')?.value || '').trim();
            const brand = (document.getElementById('prod-brand')?.value || '').trim() || 'SriMart';
            const category = document.getElementById('prod-category')?.value || 'Electronics';
            const sellingPrice = parseFloat(document.getElementById('prod-discount')?.value);
            const rawOriginal = parseFloat(document.getElementById('prod-price')?.value);
            const originalPrice = (Number.isFinite(rawOriginal) && rawOriginal > 0) ? rawOriginal : (Number.isFinite(sellingPrice) ? sellingPrice : 0);
            const parsedStock = parseInt(document.getElementById('prod-stock')?.value, 10);
            const stock = (Number.isFinite(parsedStock) && parsedStock >= 0) ? parsedStock : 0;
            const imageVal = uploadedBase64Image || (document.getElementById('prod-image')?.value || '').trim() || (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(name || 'Image') : '');
            const description = (document.getElementById('prod-description')?.value || '').trim();
            const featured = !!document.getElementById('prod-featured')?.checked;
            const deal = !!document.getElementById('prod-deal')?.checked;

            let editingExisting = null;
            if (id) {
                const prods = await window.adminApi.getProducts();
                editingExisting = prods.find(item => item && item.id === id) || null;
            }
            const allowZeroPrice = isUpcomingProduct(editingExisting);

            if (!name || !Number.isFinite(sellingPrice) || (allowZeroPrice ? sellingPrice < 0 : sellingPrice <= 0)) {
                notify('Please enter a valid product name and selling price.', 'error');
                return;
            }
            if (originalPrice < sellingPrice) {
                notify('Original price cannot be less than selling price.', 'error');
                return;
            }

            const res = await window.adminApi.saveProduct({
                id: id || undefined,
                name,
                brand,
                category,
                price: originalPrice,
                discountPrice: sellingPrice,
                stock,
                images: [imageVal],
                preserveExtraImages: !uploadedBase64Image,
                description,
                featured,
                deal
            });

            if (res && res.success === false) {
                showApiError(res, 'Failed to save product.');
                return;
            }

            closeProductModal();
            if (!id) {
                if (prodSearchInput) prodSearchInput.value = '';
                if (prodFilterCat) prodFilterCat.value = '';
                if (prodFilterStock) prodFilterStock.value = '';
                if (prodFilterSource && prodFilterSource.value !== 'admin') prodFilterSource.value = '';
                currentProdPage = 1;
                highlightedProductId = (res && res.product && res.product.id) || (res && res.id) || '';
            }
            await renderProducts();
            if (document.getElementById('panel-overview')?.classList.contains('active')) {
                await renderOverview();
            }
            notify(id ? 'Product updated!' : 'Product added to catalog!', 'success');
        });
    }

    if (productsTbody) {
        productsTbody.addEventListener('click', async (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const action = btn.dataset.action;
            const id = btn.dataset.id;

            if (action === 'edit') {
                await openEditProductModal(id);
            } else if (action === 'oos') {
                if (confirm('Mark this product as Out of Stock (stock = 0)?')) {
                    const res = await window.adminApi.updateProductStock(id, 0);
                    if (res && res.success === false) { showApiError(res); return; }
                    await renderProducts();
                    notify('Product marked out of stock.', 'success');
                }
            } else if (action === 'delete') {
                if (confirm('Are you sure you want to delete this product?')) {
                    const res = await window.adminApi.deleteProduct(id);
                    if (res && res.success === false) { showApiError(res); return; }
                    await renderProducts();
                    notify('Product deleted.');
                }
            }
        });
    }

    // =========================================================================
    // 3. ORDERS TAB + DETAIL DRAWER + PRINT INVOICE + CSV EXPORT
    // =========================================================================
    const ordersTbody = document.querySelector('#orders-table tbody');
    const orderSearchInput = document.getElementById('order-search');
    const orderFilterStatus = document.getElementById('order-filter-status');
    const orderDateFrom = document.getElementById('order-date-from');
    const orderDateTo = document.getElementById('order-date-to');
    const orderClearFiltersBtn = document.getElementById('order-clear-filters');

    const orderDrawer = document.getElementById('order-detail-drawer');
    const orderDrawerBackdrop = document.getElementById('order-drawer-backdrop');
    const orderDrawerBody = document.getElementById('order-drawer-body');
    const closeDrawerBtn = document.getElementById('btn-close-order-drawer');
    const closeDrawerFooterBtn = document.getElementById('btn-close-order-drawer-footer');
    const printInvoiceBtn = document.getElementById('btn-print-invoice');

    let lastFilteredOrders = [];
    let activeDrawerOrder = null;

    function getFilteredOrders(allOrders) {
        const q = (orderSearchInput?.value || '').trim().toLowerCase();
        const statusFilter = orderFilterStatus?.value || '';
        const fromStr = orderDateFrom?.value || '';
        const toStr = orderDateTo?.value || '';
        const fromTime = fromStr ? new Date(`${fromStr}T00:00:00`).getTime() : null;
        const toTime = toStr ? new Date(`${toStr}T23:59:59`).getTime() : null;

        return allOrders.filter(o => {
            if (q) {
                const hay = `${o.id || ''} ${o._customerName || ''} ${o._customerPhone || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            if (statusFilter && o.status !== statusFilter) return false;
            if (fromTime || toTime) {
                const t = new Date(o.date).getTime();
                if (!Number.isFinite(t)) return false;
                if (fromTime && t < fromTime) return false;
                if (toTime && t > toTime) return false;
            }
            return true;
        });
    }

    async function renderOrders() {
        const allOrders = await window.adminApi.getOrders();
        const filtered = getFilteredOrders(allOrders);
        lastFilteredOrders = filtered;

        if (!ordersTbody) return;
        if (filtered.length === 0) {
            ordersTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 30px; color: var(--text-secondary);">No orders match your filters.</td></tr>';
            return;
        }

        ordersTbody.innerHTML = filtered.map(o => {
            const status = o.status || 'Processing';
            const options = ORDER_STATUSES.includes(status) ? ORDER_STATUSES : [status, ...ORDER_STATUSES];
            const itemCount = Array.isArray(o.items)
                ? o.items.reduce((sum, it) => sum + (Number(it.quantity) || 1), 0)
                : 0;

            return `
                <tr>
                    <td style="font-weight:700;">${escapeHtml(o.id)}</td>
                    <td>${escapeHtml(formatShortDate(o.date))}</td>
                    <td>
                        <div style="font-weight:600;">${escapeHtml(o._customerName || 'Customer')}</div>
                        <div style="font-size:0.78rem; color:var(--text-secondary);">${escapeHtml(o._customerPhone || '-')}</div>
                    </td>
                    <td>${itemCount} item${itemCount === 1 ? '' : 's'}</td>
                    <td style="font-weight:700;">${formatMoney(o.total)}</td>
                    <td><span class="badge ${getStatusBadgeClass(status)}">${escapeHtml(status)}</span></td>
                    <td style="white-space:nowrap;">
                        <select class="order-status-select" data-id="${escapeHtml(o.id)}" data-key="${escapeHtml(o._storageKey || '')}" style="padding: 5px 8px; border-radius: 4px; border:1px solid var(--border-color); background: var(--surface-color); color: var(--text-primary); font-size:0.82rem;">
                            ${options.map(opt => `<option value="${escapeHtml(opt)}" ${status === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`).join('')}
                        </select>
                        <button type="button" class="btn-sm btn-view-order" data-id="${escapeHtml(o.id)}" data-key="${escapeHtml(o._storageKey || '')}"><i class="fas fa-eye"></i> View</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    [orderSearchInput, orderFilterStatus, orderDateFrom, orderDateTo].forEach(el => {
        if (el) {
            const evt = el.tagName === 'INPUT' && el.type === 'search' ? 'input' : 'change';
            el.addEventListener(evt, renderOrders);
        }
    });

    if (orderClearFiltersBtn) {
        orderClearFiltersBtn.addEventListener('click', () => {
            if (orderSearchInput) orderSearchInput.value = '';
            if (orderFilterStatus) orderFilterStatus.value = '';
            if (orderDateFrom) orderDateFrom.value = '';
            if (orderDateTo) orderDateTo.value = '';
            renderOrders();
        });
    }

    function openOrderDetailDrawer(order) {
        activeDrawerOrder = order;
        const titleEl = document.getElementById('drawer-order-title');
        if (titleEl) titleEl.textContent = `Order ${order.id}`;

        const addr = order.shippingAddress || {};
        const addrLine = [addr.address, addr.locality, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ');
        const items = Array.isArray(order.items) ? order.items : [];
        const itemsSubtotal = Number.isFinite(Number(order.subtotal))
            ? Number(order.subtotal)
            : items.reduce((s, it) => s + ((Number(it.discountPrice) || 0) * (Number(it.quantity) || 1)), 0);
        const discount = Number(order.discount) || 0;
        const delivery = Number(order.deliveryFee) || 0;
        const giftWrap = Number(order.giftWrapFee) || 0;
        const payStatus = order.paymentStatus || (String(order.paymentMethod || '').toLowerCase() === 'cod' ? 'Pending COD' : 'Paid');
        const speedLabel = order.shippingSpeed ? String(order.shippingSpeed).toUpperCase() : '';
        const historyList = Array.isArray(order.statusHistory) ? order.statusHistory : [];
        const status = order.status || 'Processing';
        const statusOpts = ORDER_STATUSES.includes(status) ? ORDER_STATUSES : [status, ...ORDER_STATUSES];

        if (orderDrawerBody) {
            orderDrawerBody.innerHTML = `
                <div class="detail-section">
                    <h4>Status &amp; Dispatch</h4>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                        <span class="badge ${getStatusBadgeClass(status)}" id="drawer-status-badge">${escapeHtml(status)}</span>
                        <select id="drawer-status-select" style="padding: 6px 10px; border-radius: 6px; border:1px solid var(--border-color); background: var(--surface-color); color: var(--text-primary);">
                            ${statusOpts.map(opt => `<option value="${escapeHtml(opt)}" ${status === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`).join('')}
                        </select>
                    </div>
                    <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:8px;">Placed: ${escapeHtml(new Date(order.date).toLocaleString('en-IN'))}${speedLabel ? ` &bull; Shipping: ${escapeHtml(speedLabel)}` : ''}</div>
                    ${historyList.length > 0 ? `
                        <div style="margin-top:8px; font-size:0.78rem; color:var(--text-secondary); border-top:1px dashed var(--border-color); padding-top:6px;">
                            ${historyList.map(h => `<div>• <strong>${escapeHtml(h.status)}</strong> (${escapeHtml(new Date(h.updatedAt || order.date).toLocaleString('en-IN'))})</div>`).join('')}
                        </div>
                    ` : ''}
                </div>
                <div class="detail-section">
                    <h4>Customer &amp; Delivery Address</h4>
                    <div style="font-weight:600;">${escapeHtml(order._customerName || 'Customer')}</div>
                    <div style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:6px;">Phone: ${escapeHtml(order._customerPhone || '-')}</div>
                    <div style="font-size:0.86rem; line-height:1.45;">${escapeHtml(addrLine || 'Address not captured for this legacy order.')}</div>
                </div>
                <div class="detail-section">
                    <h4>Payment</h4>
                    <div style="font-size:0.88rem; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <span>Method: <strong>${escapeHtml((order.paymentMethod || 'N/A').toUpperCase())}</strong></span>
                        <span class="badge ${payStatus === 'Paid' ? 'status-delivered' : 'status-processing'}">${escapeHtml(payStatus)}</span>
                    </div>
                    ${order.couponCode ? `<div style="font-size:0.84rem; color:var(--admin-primary); margin-top:4px;">Coupon Applied: <strong>${escapeHtml(order.couponCode)}</strong></div>` : ''}
                </div>
                <div class="detail-section">
                    <h4>Items (${items.length})</h4>
                    ${items.length === 0 ? '<div style="color:var(--text-secondary); font-size:0.85rem;">No items listed.</div>' : items.map(it => {
                        const qty = Number(it.quantity) || 1;
                        const sell = Number(it.discountPrice) || 0;
                        const orig = Number(it.originalPrice) || 0;
                        return `
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:6px 0; font-size:0.88rem; border-bottom:1px solid var(--border-color);">
                            <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                                ${it.image ? `<img src="${escapeHtml(it.image)}" alt="${escapeHtml(it.name || 'Product')}" style="width:32px; height:32px; object-fit:contain; border-radius:4px; background:var(--surface-color);" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('${escapeHtml(it.name || 'Product')}');">` : ''}
                                <div>
                                    ${escapeHtml(it.name || 'Product')} <span style="color:var(--text-secondary);">x${qty}</span>
                                    ${orig > sell ? `<div style="font-size:0.74rem; color:var(--text-secondary); text-decoration:line-through;">${formatMoney(orig)}</div>` : ''}
                                </div>
                            </div>
                            <strong>${formatMoney(sell * qty)}</strong>
                        </div>
                    `;
                    }).join('')}
                </div>
                <div>
                    <div style="display:flex; justify-content:space-between; font-size:0.86rem; margin-bottom:6px;">
                        <span>Subtotal</span><span>${formatMoney(itemsSubtotal)}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:0.86rem; margin-bottom:6px; color:var(--success-color);">
                        <span>Discount</span><span>-${formatMoney(discount)}</span>
                    </div>
                    ${giftWrap > 0 ? `
                    <div style="display:flex; justify-content:space-between; font-size:0.86rem; margin-bottom:6px;">
                        <span>Gift Wrap</span><span>${formatMoney(giftWrap)}</span>
                    </div>` : ''}
                    <div style="display:flex; justify-content:space-between; font-size:0.86rem; margin-bottom:8px;">
                        <span>Delivery Fee</span><span>${delivery === 0 ? 'Free' : formatMoney(delivery)}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:1.05rem; font-weight:700; border-top:1px solid var(--border-color); padding-top:8px;">
                        <span>Grand Total</span><span>${formatMoney(order.total)}</span>
                    </div>
                </div>
            `;

            const drawerSelect = document.getElementById('drawer-status-select');
            if (drawerSelect) {
                drawerSelect.addEventListener('change', async () => {
                    const prevStatus = order.status || 'Processing';
                    const newStatus = drawerSelect.value;
                    const res = await window.adminApi.updateOrderStatus(order.id, newStatus, order._storageKey);
                    if (res && res.success) {
                        order.status = newStatus;
                        const badge = document.getElementById('drawer-status-badge');
                        if (badge) {
                            badge.textContent = newStatus;
                            badge.className = `badge ${getStatusBadgeClass(newStatus)}`;
                        }
                        await renderOrders();
                        if (document.getElementById('panel-overview')?.classList.contains('active')) {
                            await renderOverview();
                        }
                        notify(`Order ${order.id} updated to ${newStatus}!`, 'success');
                    } else {
                        drawerSelect.value = prevStatus;
                        showApiError(res, 'Failed to update order status.');
                    }
                });
            }
        }

        if (orderDrawerBackdrop) orderDrawerBackdrop.classList.remove('hidden');
        if (orderDrawer) {
            orderDrawer.classList.add('open');
            orderDrawer.setAttribute('aria-hidden', 'false');
        }
        document.body.style.overflow = 'hidden';
    }

    function closeOrderDetailDrawer() {
        if (orderDrawerBackdrop) orderDrawerBackdrop.classList.add('hidden');
        if (orderDrawer) {
            orderDrawer.classList.remove('open');
            orderDrawer.setAttribute('aria-hidden', 'true');
        }
        activeDrawerOrder = null;
        document.body.style.overflow = '';
    }

    [closeDrawerBtn, closeDrawerFooterBtn, orderDrawerBackdrop].forEach(el => {
        if (el) el.addEventListener('click', closeOrderDetailDrawer);
    });

    if (printInvoiceBtn) {
        printInvoiceBtn.addEventListener('click', () => {
            if (!activeDrawerOrder) return;
            const o = activeDrawerOrder;
            const addr = o.shippingAddress || {};
            const addrStr = [addr.address, addr.locality, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ') || 'Not provided';
            const items = Array.isArray(o.items) ? o.items : [];
            const win = window.open('', '_blank', 'width=800,height=650');
            if (!win) {
                notify('Popup blocked. Allow popups to print the invoice.', 'error');
                return;
            }
            const rows = items.map(it => `
                <tr>
                    <td>${escapeHtml(it.name || 'Product')}</td>
                    <td>${Number(it.quantity) || 1}</td>
                    <td>${escapeHtml(formatMoney(it.discountPrice || 0))}</td>
                    <td>${escapeHtml(formatMoney((Number(it.discountPrice) || 0) * (Number(it.quantity) || 1)))}</td>
                </tr>
            `).join('');

            win.document.write(`
                <!DOCTYPE html>
                <html><head><title>Invoice - ${escapeHtml(o.id)}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 30px; color: #222; }
                    h1 { margin: 0 0 4px; color: #0B6E4F; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                    th { background: #f5f5f5; }
                    .totals { margin-top: 20px; text-align: right; }
                </style></head><body>
                <h1>SriMart Invoice</h1>
                <p><strong>Order ID:</strong> ${escapeHtml(o.id)} &nbsp;|&nbsp; <strong>Date:</strong> ${escapeHtml(new Date(o.date).toLocaleString('en-IN'))} &nbsp;|&nbsp; <strong>Status:</strong> ${escapeHtml(o.status)}</p>
                <p><strong>Customer:</strong> ${escapeHtml(o._customerName)} (${escapeHtml(o._customerPhone)})<br>
                <strong>Address:</strong> ${escapeHtml(addrStr)}<br>
                <strong>Payment:</strong> ${escapeHtml((o.paymentMethod || 'N/A').toUpperCase())}</p>
                <table>
                    <thead><tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
                <div class="totals">
                    <p>Discount: -${escapeHtml(formatMoney(o.discount || 0))}</p>
                    <p>Delivery: ${Number(o.deliveryFee) > 0 ? escapeHtml(formatMoney(o.deliveryFee)) : 'Free'}</p>
                    <h2>Grand Total: ${escapeHtml(formatMoney(o.total))}</h2>
                </div>
                <script>window.print();</script>
                </body></html>
            `);
            win.document.close();
        });
    }

    function exportFilteredOrdersCsv() {
        const rows = lastFilteredOrders || [];
        if (rows.length === 0) {
            notify('No orders to export.', 'error');
            return;
        }
        const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const header = ['Order ID', 'Date', 'Customer Name', 'Customer Phone', 'Status', 'Payment', 'Coupon', 'Grand Total (INR)'].map(csvCell).join(',');
        const lines = rows.map(o => [
            o.id,
            new Date(o.date).toISOString(),
            o._customerName,
            o._customerPhone,
            o.status,
            o.paymentMethod || '',
            o.couponCode || '',
            Number(o.total) || 0
        ].map(csvCell).join(','));
        const csv = [header, ...lines].join('\r\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `srimart-orders-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        notify(`Exported ${rows.length} order(s) to CSV.`, 'success');
    }

    if (ordersTbody) {
        ordersTbody.addEventListener('change', async (e) => {
            const select = e.target.closest('.order-status-select');
            if (!select) return;
            const res = await window.adminApi.updateOrderStatus(select.dataset.id, select.value, select.dataset.key);
            if (res && res.success) {
                await renderOrders();
                notify(`Order ${select.dataset.id} status updated to ${select.value}!`, 'success');
            } else {
                await renderOrders();
                showApiError(res, 'Failed to update order status.');
            }
        });

        ordersTbody.addEventListener('click', async (e) => {
            const viewBtn = e.target.closest('.btn-view-order');
            if (!viewBtn) return;
            const orders = await window.adminApi.getOrders();
            const match = orders.find(o => String(o.id) === String(viewBtn.dataset.id) && (!viewBtn.dataset.key || o._storageKey === viewBtn.dataset.key));
            if (match) openOrderDetailDrawer(match);
        });
    }

    // =========================================================================
    // 4. CUSTOMERS TAB
    // =========================================================================
    const customersTbody = document.querySelector('#customers-table tbody');
    const customerSearchInput = document.getElementById('customer-search');
    const custOrdersModal = document.getElementById('customer-orders-modal');
    const custOrdersModalTitle = document.getElementById('customer-orders-modal-title');
    const custOrdersModalBody = document.getElementById('customer-orders-modal-body');
    const closeCustOrdersBtn = document.getElementById('btn-close-customer-orders');

    async function renderCustomers() {
        const customers = await window.adminApi.getCustomers();
        const q = (customerSearchInput?.value || '').trim().toLowerCase();
        const filtered = customers.filter(c => {
            if (!q) return true;
            return `${c.name} ${c.phone}`.toLowerCase().includes(q);
        });

        if (!customersTbody) return;
        if (filtered.length === 0) {
            customersTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 30px; color: var(--text-secondary);">No registered customers found.</td></tr>';
            return;
        }

        customersTbody.innerHTML = filtered.map(c => `
            <tr>
                <td style="font-weight:600;">${escapeHtml(c.name)}</td>
                <td>${escapeHtml(c.phone)}</td>
                <td>${escapeHtml(c.joinedDate ? formatShortDate(c.joinedDate) : 'N/A')}</td>
                <td>${c.orderCount}</td>
                <td style="font-weight:600;">${formatMoney(c.totalSpent)}</td>
                <td><span class="badge ${c.blocked ? 'status-cancelled' : 'status-delivered'}">${c.blocked ? 'Blocked' : 'Active'}</span></td>
                <td style="white-space:nowrap;">
                    <button type="button" class="btn-sm btn-edit" data-action="orders" data-id="${escapeHtml(c.id)}" data-name="${escapeHtml(c.name)}"><i class="fas fa-receipt"></i> Orders</button>
                    <button type="button" class="btn-sm ${c.blocked ? 'btn-edit' : 'btn-delete'}" data-action="toggle-block" data-id="${escapeHtml(c.id)}" data-blocked="${c.blocked ? '1' : '0'}" data-name="${escapeHtml(c.name)}">
                        <i class="fas ${c.blocked ? 'fa-unlock' : 'fa-ban'}"></i> ${c.blocked ? 'Unblock' : 'Block'}
                    </button>
                </td>
            </tr>
        `).join('');
    }

    function closeCustOrdersModal() {
        if (custOrdersModal) custOrdersModal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    if (customerSearchInput) customerSearchInput.addEventListener('input', renderCustomers);
    if (closeCustOrdersBtn) closeCustOrdersBtn.addEventListener('click', closeCustOrdersModal);
    if (custOrdersModal) {
        custOrdersModal.addEventListener('click', (e) => {
            if (e.target === custOrdersModal) closeCustOrdersModal();
        });
    }

    if (customersTbody) {
        customersTbody.addEventListener('click', async (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const action = btn.dataset.action;
            const userId = btn.dataset.id;
            const name = btn.dataset.name || 'Customer';

            if (action === 'orders') {
                const orders = await window.adminApi.getOrdersByUser(userId);
                if (custOrdersModalTitle) custOrdersModalTitle.textContent = `Orders for ${name}`;
                if (custOrdersModalBody) {
                    custOrdersModalBody.innerHTML = orders.length === 0
                        ? '<p style="color:var(--text-secondary);">This customer has not placed any orders yet.</p>'
                        : orders.map(o => `
                            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border-color); gap:10px;">
                                <div>
                                    <strong>${escapeHtml(o.id)}</strong>
                                    <div style="font-size:0.8rem; color:var(--text-secondary);">${escapeHtml(formatShortDate(o.date))} &bull; ${Array.isArray(o.items) ? o.items.length : 0} item(s)</div>
                                </div>
                                <div style="text-align:right;">
                                    <div style="font-weight:700;">${formatMoney(o.total)}</div>
                                    <span class="badge ${getStatusBadgeClass(o.status)}">${escapeHtml(o.status || 'Processing')}</span>
                                </div>
                            </div>
                        `).join('');
                }
                if (custOrdersModal) {
                    custOrdersModal.classList.remove('hidden');
                    document.body.style.overflow = 'hidden';
                }
            } else if (action === 'toggle-block') {
                const nextBlocked = btn.dataset.blocked !== '1';
                if (confirm(`${nextBlocked ? 'Block' : 'Unblock'} ${name}? ${nextBlocked ? 'They will not be able to log in.' : ''}`)) {
                    const res = await window.adminApi.setUserBlocked(userId, nextBlocked);
                    if (res && res.success) {
                        await renderCustomers();
                        notify(`${name} ${nextBlocked ? 'blocked' : 'unblocked'}.`, 'success');
                    } else {
                        notify((res && res.message) || 'Action failed.', 'error');
                    }
                }
            }
        });
    }

    // =========================================================================
    // 5. COUPONS TAB
    // =========================================================================
    const couponsTbody = document.querySelector('#coupons-table tbody');
    const couponForm = document.getElementById('coupon-form');
    const couponFormTitle = document.getElementById('coupon-form-title');
    const couponOrigCodeInput = document.getElementById('coupon-edit-original-code');
    const couponTypeSelect = document.getElementById('coupon-type');
    const couponValGroup = document.getElementById('coupon-val-group');
    const couponValInput = document.getElementById('coupon-value');
    const couponCancelEditBtn = document.getElementById('coupon-cancel-edit');

    function syncCouponValueVisibility() {
        if (!couponTypeSelect || !couponValGroup || !couponValInput) return;
        const isFreeShip = couponTypeSelect.value === 'freeship';
        couponValGroup.classList.toggle('hidden', isFreeShip);
        couponValInput.required = !isFreeShip;
        if (isFreeShip) couponValInput.value = '0';
    }

    function resetCouponForm() {
        if (couponForm) couponForm.reset();
        if (couponOrigCodeInput) couponOrigCodeInput.value = '';
        if (couponFormTitle) couponFormTitle.textContent = 'Create New Coupon';
        if (couponCancelEditBtn) couponCancelEditBtn.classList.add('hidden');
        const activeEl = document.getElementById('coupon-active');
        if (activeEl) activeEl.checked = true;
        syncCouponValueVisibility();
    }

    if (couponTypeSelect) {
        couponTypeSelect.addEventListener('change', syncCouponValueVisibility);
        syncCouponValueVisibility();
    }
    if (couponCancelEditBtn) {
        couponCancelEditBtn.addEventListener('click', resetCouponForm);
    }

    function isCouponExpired(expiryStr) {
        if (!expiryStr) return false;
        const d = /^\d{4}-\d{2}-\d{2}$/.test(expiryStr) ? new Date(`${expiryStr}T23:59:59`) : new Date(expiryStr);
        return Number.isFinite(d.getTime()) && d < new Date();
    }

    async function renderCoupons() {
        const coupons = await window.adminApi.getCoupons();
        if (!couponsTbody) return;
        if (coupons.length === 0) {
            couponsTbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding: 30px; color: var(--text-secondary);">No coupons configured.</td></tr>';
            return;
        }

        couponsTbody.innerHTML = coupons.map(c => {
            const expired = isCouponExpired(c.expiry);
            const statusLabel = !c.active ? 'Inactive' : expired ? 'Expired' : 'Active';
            const statusBadge = !c.active || expired ? 'status-cancelled' : 'status-delivered';

            return `
                <tr>
                    <td style="font-weight:700;">${escapeHtml(c.code)}</td>
                    <td><span class="badge status-general">${escapeHtml(c.type.toUpperCase())}</span></td>
                    <td>${c.type === 'freeship' ? 'Free' : c.type === 'percent' ? `${c.value}%` : formatMoney(c.value)}</td>
                    <td>${c.minCart > 0 ? formatMoney(c.minCart) : '-'}</td>
                    <td>${escapeHtml(c.expiry || 'No expiry')}</td>
                    <td>${c.usageCount}</td>
                    <td><span class="badge ${statusBadge}">${statusLabel}</span></td>
                    <td style="white-space:nowrap;">
                        <button type="button" class="btn-sm btn-edit" data-action="edit" data-code="${escapeHtml(c.code)}"><i class="fas fa-edit"></i> Edit</button>
                        <button type="button" class="btn-sm" data-action="toggle" data-code="${escapeHtml(c.code)}" data-active="${c.active ? '1' : '0'}">${c.active ? 'Disable' : 'Enable'}</button>
                        <button type="button" class="btn-sm btn-delete" data-action="delete" data-code="${escapeHtml(c.code)}"><i class="fas fa-trash"></i> Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    if (couponForm) {
        couponForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const originalCode = couponOrigCodeInput?.value || '';
            const code = (document.getElementById('coupon-code')?.value || '').trim().toUpperCase();
            const type = document.getElementById('coupon-type')?.value || 'flat';
            const rawVal = parseFloat(document.getElementById('coupon-value')?.value);
            const value = type === 'freeship' ? 0 : (Number.isFinite(rawVal) ? rawVal : 0);
            const rawMinCart = parseFloat(document.getElementById('coupon-min-cart')?.value);
            const minCart = (Number.isFinite(rawMinCart) && rawMinCart >= 0) ? rawMinCart : 0;
            const expiry = document.getElementById('coupon-expiry')?.value || '';
            const active = !!document.getElementById('coupon-active')?.checked;

            if (!code) {
                notify('Please enter a coupon code.', 'error');
                return;
            }
            if (type === 'percent' && (value <= 0 || value > 100)) {
                notify('Percent discount must be between 1 and 100.', 'error');
                return;
            }
            if ((type === 'flat' || type === 'first_order') && value <= 0) {
                notify('Discount value must be greater than 0.', 'error');
                return;
            }

            const res = await window.adminApi.saveCoupon({ code, type, value, minCart, expiry, active }, originalCode);
            if (res && res.success === false) {
                showApiError(res, 'Could not save coupon.');
                return;
            }
            resetCouponForm();
            await renderCoupons();
            notify(`Coupon '${code}' saved!`, 'success');
        });
    }

    if (couponsTbody) {
        couponsTbody.addEventListener('click', async (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const action = btn.dataset.action;
            const code = btn.dataset.code;

            if (action === 'edit') {
                const coupons = await window.adminApi.getCoupons();
                const c = coupons.find(item => item.code === code);
                if (!c) return;
                if (couponOrigCodeInput) couponOrigCodeInput.value = c.code;
                if (couponFormTitle) couponFormTitle.textContent = `Edit Coupon (${c.code})`;
                if (couponCancelEditBtn) couponCancelEditBtn.classList.remove('hidden');
                const setVal = (id, v) => {
                    const el = document.getElementById(id);
                    if (el) el.value = v;
                };
                setVal('coupon-code', c.code);
                setVal('coupon-type', c.type);
                syncCouponValueVisibility();
                setVal('coupon-value', c.value);
                setVal('coupon-min-cart', c.minCart || 0);
                setVal('coupon-expiry', c.expiry || '');
                const activeEl = document.getElementById('coupon-active');
                if (activeEl) activeEl.checked = c.active !== false;
                document.getElementById('coupon-code')?.focus({ preventScroll: true });
            } else if (action === 'toggle') {
                const nextActive = btn.dataset.active !== '1';
                const res = await window.adminApi.toggleCouponActive(code, nextActive);
                if (res && res.success === false) { showApiError(res); return; }
                await renderCoupons();
                notify(`Coupon '${code}' ${nextActive ? 'enabled' : 'disabled'}.`, 'success');
            } else if (action === 'delete') {
                if (confirm(`Delete coupon '${code}'?`)) {
                    const res = await window.adminApi.deleteCoupon(code);
                    if (res && res.success === false) { showApiError(res); return; }
                    if (couponOrigCodeInput && couponOrigCodeInput.value === code) resetCouponForm();
                    await renderCoupons();
                    notify(`Coupon '${code}' deleted.`);
                }
            }
        });
    }

    // =========================================================================
    // 6. REVIEWS TAB
    // =========================================================================
    const reviewsListEl = document.getElementById('reviews-moderation-list');
    const revFilterProd = document.getElementById('review-filter-product');
    const revFilterRating = document.getElementById('review-filter-rating');
    const revFilterVis = document.getElementById('review-filter-visibility');

    async function renderReviews() {
        const reviews = await window.adminApi.getReviews();

        if (revFilterProd) {
            const currentProd = revFilterProd.value;
            const seen = new Map();
            reviews.forEach(r => {
                if (!seen.has(r.productId)) seen.set(r.productId, r.productName);
            });
            revFilterProd.innerHTML = '<option value="">All Products</option>' +
                Array.from(seen.entries()).map(([id, name]) => `<option value="${escapeHtml(id)}">${escapeHtml(name)}</option>`).join('');
            revFilterProd.value = currentProd;
        }

        const prodFilter = revFilterProd?.value || '';
        const ratingFilter = revFilterRating?.value || '';
        const visFilter = revFilterVis?.value || '';

        const filtered = reviews.filter(r => {
            if (prodFilter && r.productId !== prodFilter) return false;
            if (ratingFilter && String(r.rating) !== String(ratingFilter)) return false;
            if (visFilter === 'visible' && r.hidden) return false;
            if (visFilter === 'hidden' && !r.hidden) return false;
            return true;
        });

        if (!reviewsListEl) return;
        if (filtered.length === 0) {
            reviewsListEl.innerHTML = '<div class="visual-card" style="text-align:center; padding:30px; color:var(--text-secondary);">No reviews match the selected filters.</div>';
            return;
        }

        reviewsListEl.innerHTML = filtered.map(r => {
            const rating = Math.max(0, Math.min(5, parseInt(r.rating, 10) || 0));
            return `
                <div class="review-moderation-item ${r.hidden ? 'is-hidden-review' : ''}">
                    <div class="review-content-detail" style="flex:1; min-width:0;">
                        <div class="review-product-info">
                            <span class="badge status-general">${escapeHtml(r.productName)}</span>
                            <span class="review-rating-stars" aria-label="${rating} out of 5 stars">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</span>
                            <span class="badge ${r.hidden ? 'status-cancelled' : 'status-delivered'}">${r.hidden ? 'Hidden' : 'Visible'}</span>
                        </div>
                        <h4>${escapeHtml(r.title || 'Customer Review')}</h4>
                        <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:4px;">By ${escapeHtml(r.userName || 'Anonymous')} on ${escapeHtml(formatShortDate(r.date))}</div>
                        <p class="review-text-body">${escapeHtml(r.text || '')}</p>
                    </div>
                    <div class="review-actions-col">
                        <button type="button" class="btn-sm btn-warn" data-action="toggle-hide" data-prod="${escapeHtml(r.productId)}" data-id="${escapeHtml(r.id)}" data-hidden="${r.hidden ? '1' : '0'}">
                            <i class="fas ${r.hidden ? 'fa-eye' : 'fa-eye-slash'}"></i> ${r.hidden ? 'Show' : 'Hide'}
                        </button>
                        <button type="button" class="btn-sm btn-delete" data-action="delete" data-prod="${escapeHtml(r.productId)}" data-id="${escapeHtml(r.id)}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    [revFilterProd, revFilterRating, revFilterVis].forEach(el => {
        if (el) el.addEventListener('change', renderReviews);
    });

    if (reviewsListEl) {
        reviewsListEl.addEventListener('click', async (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const action = btn.dataset.action;
            const prodId = btn.dataset.prod;
            const revId = btn.dataset.id;

            if (action === 'toggle-hide') {
                const nextHidden = btn.dataset.hidden !== '1';
                const res = await window.adminApi.toggleReviewHidden(prodId, revId, nextHidden);
                if (res && res.success === false) { showApiError(res); return; }
                await renderReviews();
                notify(nextHidden ? 'Review hidden from storefront.' : 'Review visible on storefront.', 'success');
            } else if (action === 'delete') {
                if (confirm('Delete this review permanently?')) {
                    const res = await window.adminApi.deleteReview(prodId, revId);
                    if (res && res.success === false) { showApiError(res); return; }
                    await renderReviews();
                    notify('Review deleted.');
                }
            }
        });
    }

    // =========================================================================
    // 7. INVENTORY TAB
    // =========================================================================
    const invTbody = document.querySelector('#inventory-table tbody');
    const invThresholdInput = document.getElementById('inv-threshold-input');
    const invThresholdSaveBtn = document.getElementById('inv-threshold-save');
    const invSearchInput = document.getElementById('inv-search');
    const invFilterCat = document.getElementById('inv-filter-category');
    const invLowOnlyCb = document.getElementById('inv-low-only');

    async function renderInventory() {
        await populateCategorySelects();
        const [products, threshold] = await Promise.all([
            window.adminApi.getProducts(),
            getLowStockThreshold()
        ]);

        if (invThresholdInput) invThresholdInput.value = String(threshold);

        const q = (invSearchInput?.value || '').trim().toLowerCase();
        const cat = invFilterCat?.value || '';
        const lowOnly = !!(invLowOnlyCb && invLowOnlyCb.checked);

        const filtered = products.filter(p => {
            if (!p) return false;
            if (q) {
                const hay = `${p.name || ''} ${p.brand || ''} ${p.category || ''} ${p.id || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            if (cat && p.category !== cat) return false;
            const upcoming = isUpcomingProduct(p);
            const stock = Number(p.stock) || 0;
            if (lowOnly && (upcoming || stock > threshold)) return false;
            return true;
        });

        // Order low/out-of-stock active items first when viewing all
        filtered.sort((a, b) => {
            const upA = isUpcomingProduct(a) ? 1 : 0;
            const upB = isUpcomingProduct(b) ? 1 : 0;
            if (upA !== upB) return upA - upB;
            return (Number(a.stock) || 0) - (Number(b.stock) || 0);
        });

        if (!invTbody) return;
        if (filtered.length === 0) {
            invTbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 30px; color: var(--text-secondary);">No inventory items match the selected filters.</td></tr>';
            return;
        }

        invTbody.innerHTML = filtered.map(p => {
            const upcoming = isUpcomingProduct(p);
            const stockVal = Number(p.stock) || 0;
            const statusHtml = upcoming
                ? '<span class="badge status-upcoming">Coming Soon</span>'
                : stockVal === 0
                    ? '<span class="badge status-cancelled">Out of Stock</span>'
                    : stockVal <= threshold
                        ? '<span class="badge status-processing">Low Stock</span>'
                        : '<span class="badge status-delivered">In Stock</span>';

            return `
                <tr class="${(!upcoming && stockVal <= threshold) ? 'is-low-stock-row' : ''}">
                    <td>
                        <div style="font-weight:600;">${escapeHtml(p.name)}</div>
                        <div style="font-size:0.78rem; color:var(--text-secondary);">${escapeHtml(p.brand || 'SriMart')} &bull; ${escapeHtml(p.id)}</div>
                    </td>
                    <td><span class="badge status-general">${escapeHtml(p.category || 'General')}</span></td>
                    <td>${statusHtml}</td>
                    <td>
                        ${upcoming
                            ? '<span style="color:var(--text-secondary); font-size:0.84rem;">—</span>'
                            : `<input type="number" class="inv-stock-input" data-id="${escapeHtml(p.id)}" min="0" value="${stockVal}" style="width:88px; padding:6px 8px; border:1px solid var(--border-color); border-radius:6px; background:var(--surface-color); color:var(--text-primary); font-weight:600;">`
                        }
                    </td>
                    <td>
                        ${upcoming
                            ? '<span style="color:var(--text-secondary); font-size:0.8rem;">Upcoming launch</span>'
                            : `<button type="button" class="btn-sm btn-primary btn-save-inv-stock" data-id="${escapeHtml(p.id)}"><i class="fas fa-save"></i> Save</button>`
                        }
                    </td>
                </tr>
            `;
        }).join('');
    }

    if (invThresholdSaveBtn && invThresholdInput) {
        invThresholdSaveBtn.addEventListener('click', async () => {
            const val = parseInt(invThresholdInput.value, 10);
            if (!Number.isFinite(val) || val < 1 || val > 999) {
                notify('Threshold must be a number between 1 and 999.', 'error');
                return;
            }
            const res = await window.adminApi.saveSettings(
                { lowStockThreshold: val },
                'Updated Low-Stock Threshold',
                `Threshold set to ${val}`
            );
            if (res && res.success === false) { showApiError(res); return; }
            await renderInventory();
            await renderOverview();
            notify(`Low-stock threshold updated to ${val}.`, 'success');
        });
    }

    [invSearchInput, invFilterCat, invLowOnlyCb].forEach(el => {
        if (el) {
            const evt = el.tagName === 'INPUT' && el.type === 'search' ? 'input' : 'change';
            el.addEventListener(evt, renderInventory);
        }
    });

    if (invTbody) {
        async function commitInventoryRowStock(prodId) {
            const input = invTbody.querySelector(`.inv-stock-input[data-id="${prodId}"]`);
            if (!input) return;
            const val = parseInt(input.value, 10);
            if (!Number.isFinite(val) || val < 0) {
                notify('Stock quantity must be 0 or higher.', 'error');
                return;
            }
            const res = await window.adminApi.updateProductStock(prodId, val);
            if (res && res.success === false) { showApiError(res); return; }
            await renderInventory();
            await renderOverview();
            notify('Stock updated.', 'success');
        }

        invTbody.addEventListener('click', async (e) => {
            const btn = e.target.closest('.btn-save-inv-stock');
            if (!btn) return;
            await commitInventoryRowStock(btn.dataset.id);
        });

        invTbody.addEventListener('keydown', async (e) => {
            if (e.key === 'Enter' && e.target.classList.contains('inv-stock-input')) {
                e.preventDefault();
                await commitInventoryRowStock(e.target.dataset.id);
            }
        });
    }

    // =========================================================================
    // 8. CATEGORIES TAB
    // =========================================================================
    const categoriesTbody = document.querySelector('#categories-table tbody');
    const catForm = document.getElementById('category-form');
    const catFormTitle = document.getElementById('cat-form-title');
    const catEditIdxInput = document.getElementById('cat-edit-index');
    const catCancelEditBtn = document.getElementById('cat-cancel-edit');

    function resetCategoryForm() {
        if (catForm) catForm.reset();
        if (catEditIdxInput) catEditIdxInput.value = '';
        if (catFormTitle) catFormTitle.textContent = 'Add Category';
        if (catCancelEditBtn) catCancelEditBtn.classList.add('hidden');
        const iconEl = document.getElementById('cat-icon');
        if (iconEl) iconEl.value = 'fas fa-tag';
    }

    if (catCancelEditBtn) {
        catCancelEditBtn.addEventListener('click', resetCategoryForm);
    }

    async function renderCategories() {
        const [categories, products] = await Promise.all([
            window.adminApi.getCategories(),
            window.adminApi.getProducts()
        ]);

        const countsMap = {};
        products.forEach(p => {
            if (!p || !p.category) return;
            const k = String(p.category).toLowerCase();
            countsMap[k] = (countsMap[k] || 0) + 1;
        });

        if (!categoriesTbody) return;
        if (categories.length === 0) {
            categoriesTbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:30px; color:var(--text-secondary);">No categories found.</td></tr>';
            return;
        }

        categoriesTbody.innerHTML = categories.map((c, idx) => {
            const subs = Array.isArray(c.subcategories) ? c.subcategories : [];
            const prodCount = countsMap[String(c.name || '').toLowerCase()] || 0;
            return `
                <tr>
                    <td style="white-space:nowrap;">
                        <button type="button" class="btn-sm" data-action="up" data-index="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move Up" aria-label="Move category up"><i class="fas fa-arrow-up"></i></button>
                        <button type="button" class="btn-sm" data-action="down" data-index="${idx}" ${idx === categories.length - 1 ? 'disabled' : ''} title="Move Down" aria-label="Move category down"><i class="fas fa-arrow-down"></i></button>
                    </td>
                    <td>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <i class="${escapeHtml(c.icon || 'fas fa-tag')}" style="color:var(--admin-primary);"></i>
                            <div>
                                <div style="font-weight:700;">${escapeHtml(c.name)}</div>
                                ${c.tagline ? `<div style="font-size:0.76rem; color:var(--text-secondary); max-width:220px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(c.tagline)}</div>` : ''}
                            </div>
                        </div>
                    </td>
                    <td><span style="font-size:0.82rem; color:var(--text-secondary);">${subs.length > 0 ? escapeHtml(subs.join(', ')) : '—'}</span></td>
                    <td><span class="badge ${prodCount > 0 ? 'status-general' : 'status-delivered'}">${prodCount}</span></td>
                    <td style="white-space:nowrap;">
                        <button type="button" class="btn-sm btn-edit" data-action="edit" data-index="${idx}"><i class="fas fa-edit"></i> Edit</button>
                        <button type="button" class="btn-sm btn-delete" data-action="delete" data-index="${idx}" data-name="${escapeHtml(c.name)}" data-count="${prodCount}"><i class="fas fa-trash"></i> Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    if (catForm) {
        catForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const rawIdx = catEditIdxInput ? catEditIdxInput.value.trim() : '';
            const editIdx = rawIdx !== '' ? parseInt(rawIdx, 10) : -1;
            const name = (document.getElementById('cat-name')?.value || '').trim();
            const icon = (document.getElementById('cat-icon')?.value || '').trim() || 'fas fa-tag';
            const image = (document.getElementById('cat-image')?.value || '').trim() || (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(name || 'Category') : '');
            const tagline = (document.getElementById('cat-tagline')?.value || '').trim();
            const subsRaw = (document.getElementById('cat-subcategories')?.value || '').trim();
            const subcategories = subsRaw
                ? subsRaw.split(',').map(s => s.trim()).filter(Boolean)
                : [];

            if (!name) {
                notify('Category name is required.', 'error');
                return;
            }

            const categories = await window.adminApi.getCategories();
            const duplicateIdx = categories.findIndex((c, i) => i !== editIdx && String(c.name || '').toLowerCase() === name.toLowerCase());
            if (duplicateIdx > -1) {
                notify(`A category named "${name}" already exists.`, 'error');
                return;
            }

            let renameInfo = null;
            let actAction = 'Added Category';
            if (editIdx >= 0 && editIdx < categories.length) {
                const prev = categories[editIdx];
                if (prev.name !== name) {
                    renameInfo = { oldName: prev.name, newName: name };
                }
                categories[editIdx] = {
                    ...prev,
                    name,
                    icon,
                    image,
                    tagline,
                    subcategories
                };
                actAction = 'Updated Category';
            } else {
                categories.push({
                    name,
                    icon,
                    image,
                    heroImage: image,
                    tagline,
                    accentColor: '#0B6E4F',
                    subcategories
                });
            }

            const res = await window.adminApi.saveCategories(categories, renameInfo, actAction, name);
            if (res && res.success === false) { showApiError(res); return; }

            resetCategoryForm();
            await renderCategories();
            await populateCategorySelects();
            notify(editIdx >= 0 ? `Category "${name}" updated!` : `Category "${name}" added!`, 'success');
        });
    }

    if (categoriesTbody) {
        categoriesTbody.addEventListener('click', async (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const action = btn.dataset.action;
            const idx = parseInt(btn.dataset.index, 10);
            const categories = await window.adminApi.getCategories();
            if (idx < 0 || idx >= categories.length) return;

            if (action === 'up' && idx > 0) {
                const tmp = categories[idx - 1];
                categories[idx - 1] = categories[idx];
                categories[idx] = tmp;
                const res = await window.adminApi.saveCategories(categories, null, 'Reordered Categories', categories.map(c => c.name).join(' > '));
                if (res && res.success === false) { showApiError(res); return; }
                await renderCategories();
                await populateCategorySelects();
            } else if (action === 'down' && idx < categories.length - 1) {
                const tmp = categories[idx + 1];
                categories[idx + 1] = categories[idx];
                categories[idx] = tmp;
                const res = await window.adminApi.saveCategories(categories, null, 'Reordered Categories', categories.map(c => c.name).join(' > '));
                if (res && res.success === false) { showApiError(res); return; }
                await renderCategories();
                await populateCategorySelects();
            } else if (action === 'edit') {
                const c = categories[idx];
                if (catEditIdxInput) catEditIdxInput.value = String(idx);
                if (catFormTitle) catFormTitle.textContent = `Edit Category (${c.name})`;
                if (catCancelEditBtn) catCancelEditBtn.classList.remove('hidden');
                const setVal = (elId, v) => { const el = document.getElementById(elId); if (el) el.value = v; };
                setVal('cat-name', c.name || '');
                setVal('cat-icon', c.icon || 'fas fa-tag');
                setVal('cat-image', c.image || '');
                setVal('cat-tagline', c.tagline || '');
                setVal('cat-subcategories', Array.isArray(c.subcategories) ? c.subcategories.join(', ') : '');
                document.getElementById('cat-name')?.focus({ preventScroll: true });
            } else if (action === 'delete') {
                const catName = categories[idx].name;
                const prodCount = parseInt(btn.dataset.count, 10) || 0;
                if (prodCount > 0) {
                    notify(`Cannot delete "${catName}" — ${prodCount} product${prodCount === 1 ? ' still uses' : 's still use'} this category.`, 'error');
                    return;
                }
                if (confirm(`Delete category "${catName}"?`)) {
                    const res = await window.adminApi.deleteCategory(catName);
                    if (res && res.success === false) {
                        showApiError(res);
                        return;
                    }
                    resetCategoryForm();
                    await renderCategories();
                    await populateCategorySelects();
                    notify(`Category "${catName}" deleted.`);
                }
            }
        });
    }

    // =========================================================================
    // 9. REPORTS TAB (Date-range Sales Report + Line Chart + CSV Export)
    // =========================================================================
    const repDateFrom = document.getElementById('report-date-from');
    const repDateTo = document.getElementById('report-date-to');
    const repApplyBtn = document.getElementById('report-apply-btn');
    const repPreset7 = document.getElementById('report-preset-7');
    const repPreset30 = document.getElementById('report-preset-30');
    const repPresetAll = document.getElementById('report-preset-all');
    let reportsChartObj = null;
    let lastReportOrders = [];
    let reportInitialized = false;

    function formatIsoLocal(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function setReportPresetDays(days) {
        if (!repDateFrom || !repDateTo) return;
        if (days === null) {
            repDateFrom.value = '';
            repDateTo.value = '';
        } else {
            const end = new Date();
            const start = new Date();
            start.setDate(end.getDate() - (days - 1));
            repDateFrom.value = formatIsoLocal(start);
            repDateTo.value = formatIsoLocal(end);
        }
    }

    function renderReportChart(filteredOrders, fromStr, toStr) {
        if (typeof Chart === 'undefined') return;
        const canvas = document.getElementById('reportsChart');
        if (!canvas) return;
        if (reportsChartObj) reportsChartObj.destroy();

        const revenueByDay = {};
        filteredOrders.forEach(o => {
            if (!o || o.status === 'Cancelled' || o.status === 'Returned') return;
            const d = new Date(o.date);
            if (!Number.isFinite(d.getTime())) return;
            const iso = formatIsoLocal(d);
            revenueByDay[iso] = (revenueByDay[iso] || 0) + (Number(o.total) || 0);
        });

        let labels = [];
        let values = [];

        if (fromStr && toStr) {
            const start = new Date(`${fromStr}T00:00:00`);
            const end = new Date(`${toStr}T00:00:00`);
            const diffDays = Math.min(90, Math.max(0, Math.round((end - start) / 86400000)));
            if (Number.isFinite(start.getTime()) && end >= start && diffDays <= 90) {
                for (let i = 0; i <= diffDays; i++) {
                    const d = new Date(start);
                    d.setDate(start.getDate() + i);
                    const iso = formatIsoLocal(d);
                    labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                    values.push(revenueByDay[iso] || 0);
                }
            }
        }

        if (labels.length === 0) {
            const sortedDays = Object.keys(revenueByDay).sort();
            if (sortedDays.length === 0) {
                labels = ['No Data'];
                values = [0];
            } else {
                labels = sortedDays.map(iso => new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                values = sortedDays.map(iso => revenueByDay[iso]);
            }
        }

        reportsChartObj = new Chart(canvas, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Revenue (₹)',
                    data: values,
                    borderColor: '#0B6E4F',
                    backgroundColor: 'rgba(11, 110, 79, 0.14)',
                    tension: 0.3,
                    fill: true,
                    pointRadius: labels.length > 20 ? 2 : 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `Revenue: ₹${Number(ctx.raw || 0).toLocaleString('en-IN')}`
                        }
                    }
                },
                scales: { y: { beginAtZero: true } }
            }
        });
    }

    async function renderReports() {
        if (!reportInitialized) {
            reportInitialized = true;
            setReportPresetDays(30);
        }

        const fromStr = repDateFrom?.value || '';
        const toStr = repDateTo?.value || '';
        if (fromStr && toStr && fromStr > toStr) {
            notify('Start date cannot be after end date.', 'error');
            return;
        }

        const fromTime = fromStr ? new Date(`${fromStr}T00:00:00`).getTime() : null;
        const toTime = toStr ? new Date(`${toStr}T23:59:59`).getTime() : null;

        const allOrders = await window.adminApi.getOrders();
        const filtered = allOrders.filter(o => {
            if (!o) return false;
            if (!fromTime && !toTime) return true;
            const t = new Date(o.date).getTime();
            if (!Number.isFinite(t)) return false;
            if (fromTime && t < fromTime) return false;
            if (toTime && t > toTime) return false;
            return true;
        });

        lastReportOrders = filtered;

        let netRevenue = 0;
        let revenueOrdersCount = 0;
        let deliveredCount = 0;
        const statusSummary = {};
        ORDER_STATUSES.forEach(st => { statusSummary[st] = { count: 0, total: 0 }; });
        const prodSales = {};

        filtered.forEach(o => {
            const st = o.status || 'Processing';
            const total = Number(o.total) || 0;
            if (!statusSummary[st]) statusSummary[st] = { count: 0, total: 0 };
            statusSummary[st].count += 1;
            statusSummary[st].total += total;
            if (st === 'Delivered') deliveredCount += 1;

            if (st !== 'Cancelled' && st !== 'Returned') {
                netRevenue += total;
                revenueOrdersCount += 1;
                if (Array.isArray(o.items)) {
                    o.items.forEach(item => {
                        if (!item) return;
                        const k = item.id || item.name || 'item';
                        if (!prodSales[k]) prodSales[k] = { name: item.name || 'Product', qty: 0, revenue: 0 };
                        const qty = Number(item.quantity) || 1;
                        const price = Number(item.discountPrice) || 0;
                        prodSales[k].qty += qty;
                        prodSales[k].revenue += qty * price;
                    });
                }
            }
        });

        const aov = revenueOrdersCount > 0 ? Math.round(netRevenue / revenueOrdersCount) : 0;

        const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setTxt('rep-total-orders', String(filtered.length));
        setTxt('rep-total-revenue', formatMoney(netRevenue));
        setTxt('rep-aov', formatMoney(aov));
        setTxt('rep-delivered-count', String(deliveredCount));

        const emptyNotice = document.getElementById('report-empty-notice');
        if (emptyNotice) emptyNotice.classList.toggle('hidden', filtered.length > 0);

        renderReportChart(filtered, fromStr, toStr);

        const statusTbody = document.querySelector('#report-status-table tbody');
        if (statusTbody) {
            if (filtered.length === 0) {
                statusTbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding:24px; color:var(--text-secondary);">No orders in selected range.</td></tr>';
            } else {
                statusTbody.innerHTML = Object.keys(statusSummary).map(st => `
                    <tr>
                        <td><span class="badge ${getStatusBadgeClass(st)}">${escapeHtml(st)}</span></td>
                        <td>${statusSummary[st].count}</td>
                        <td style="font-weight:600;">${formatMoney(statusSummary[st].total)}</td>
                    </tr>
                `).join('');
            }
        }

        const topProdTbody = document.querySelector('#report-top-products-table tbody');
        if (topProdTbody) {
            const topList = Object.values(prodSales).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue).slice(0, 10);
            if (topList.length === 0) {
                topProdTbody.innerHTML = '<tr><td colspan="3" style="text-align:center; padding:24px; color:var(--text-secondary);">No product sales in selected range.</td></tr>';
            } else {
                topProdTbody.innerHTML = topList.map(p => `
                    <tr>
                        <td style="font-weight:600;">${escapeHtml(p.name)}</td>
                        <td>${p.qty}</td>
                        <td style="font-weight:600; color:var(--admin-primary);">${formatMoney(p.revenue)}</td>
                    </tr>
                `).join('');
            }
        }
    }

    if (repApplyBtn) repApplyBtn.addEventListener('click', renderReports);
    if (repPreset7) repPreset7.addEventListener('click', () => { setReportPresetDays(7); renderReports(); });
    if (repPreset30) repPreset30.addEventListener('click', () => { setReportPresetDays(30); renderReports(); });
    if (repPresetAll) repPresetAll.addEventListener('click', () => { setReportPresetDays(null); renderReports(); });

    function exportReportCsv() {
        const rows = lastReportOrders || [];
        if (rows.length === 0) {
            notify('No report orders in this date range to export.', 'error');
            return;
        }
        const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const header = ['Order ID', 'Date', 'Customer', 'Phone', 'Status', 'Payment', 'Total (INR)'].map(csvCell).join(',');
        const lines = rows.map(o => [
            o.id,
            new Date(o.date).toISOString(),
            o._customerName,
            o._customerPhone,
            o.status,
            o.paymentMethod || '',
            Number(o.total) || 0
        ].map(csvCell).join(','));
        const csv = [header, ...lines].join('\r\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `srimart-sales-report-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        notify(`Exported sales report (${rows.length} order(s)).`, 'success');
    }

    // =========================================================================
    // 10. ACTIVITY LOG TAB
    // =========================================================================
    const activityTbody = document.querySelector('#activity-log-table tbody');

    async function renderActivityLog() {
        const logs = await window.adminApi.getActivityLog();
        if (!activityTbody) return;
        if (!Array.isArray(logs) || logs.length === 0) {
            activityTbody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:30px; color:var(--text-secondary);">No admin activity recorded yet.</td></tr>';
            return;
        }

        activityTbody.innerHTML = logs.map(entry => {
            const d = new Date(entry.timestamp);
            const whenStr = Number.isFinite(d.getTime()) ? d.toLocaleString('en-IN') : 'N/A';
            return `
                <tr>
                    <td style="white-space:nowrap; font-size:0.84rem; color:var(--text-secondary);">${escapeHtml(whenStr)}</td>
                    <td style="font-weight:600;">${escapeHtml(entry.actor || 'Admin')}</td>
                    <td><span class="badge status-general">${escapeHtml(entry.action || '')}</span></td>
                    <td style="color:var(--text-secondary);">${escapeHtml(entry.details || '—')}</td>
                </tr>
            `;
        }).join('');
    }

    async function handleClearActivityLog() {
        if (!confirm('Clear all recorded admin activity logs? This cannot be undone.')) return;
        const res = await window.adminApi.clearActivityLog();
        if (res && res.success === false) { showApiError(res); return; }
        await renderActivityLog();
        notify('Activity log cleared.', 'info');
    }

    // Global Escape closing
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAdminSidebar();
            closeProductModal();
            closeOrderDetailDrawer();
            closeChangePasswordModal();
            closeCustOrdersModal();
            if (userMenuDropdown) userMenuDropdown.classList.remove('open');
            document.body.style.overflow = '';
        }
    });

    // Handle desktop breakpoint resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 900) {
            closeAdminSidebar();
        }
    });

    // Initial tab load
    await switchTab('overview');
});
