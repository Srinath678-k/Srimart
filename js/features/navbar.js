




// Accessibility Announcer Function
function announce(message) {
    let announcer = document.getElementById('accessibility-announcer');
    if (!announcer) {
        announcer = document.createElement('div');
        announcer.id = 'accessibility-announcer';
        announcer.className = 'sr-only';
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        document.body.appendChild(announcer);
    }
    announcer.textContent = '';
    // Small delay to trigger screen reader announcement
    setTimeout(() => {
        announcer.textContent = message;
    }, 100);
}

// Expose to window for backwards compatibility with legacy pages
if (typeof window !== 'undefined') {
    window.announce = announce;
}

function initNavbar() {
    const header = document.getElementById('header');
    
    // Hide global loader if exists
    const loader = document.getElementById('global-loader');
    if (loader) {
        setTimeout(() => { loader.classList.add('hidden'); }, 300);
    }

    const navLinks = document.getElementById('nav-links');
    const searchInput = document.getElementById('search-input');
    const searchForm = document.getElementById('search-form');
    const searchSuggestions = document.getElementById('search-suggestions');
    const cartBadge = document.getElementById('cart-badge');

    // Remove legacy backdrop or close-menu if present
    const existingBackdrop = document.querySelector('.menu-backdrop');
    if (existingBackdrop) existingBackdrop.remove();
    const legacyClose = document.getElementById('close-menu');
    if (legacyClose) legacyClose.remove();

    // --- Dynamic Mobile UI Enhancements ---
    
    // 1. Mobile Top Header Actions (Account only; NO hamburger, NO wishlist, NO theme; only on full-nav pages)
    const headerContainer = document.querySelector('.header-container');
    if (headerContainer && navLinks && !document.getElementById('mobile-header-actions')) {
        const actionsWrap = document.createElement('div');
        actionsWrap.id = 'mobile-header-actions';
        actionsWrap.className = 'mobile-header-actions mobile-only';

        const initLoginHref = window.adjustUrl ? window.adjustUrl('login.html') : 'login.html';

        actionsWrap.innerHTML = `
            <a href="${initLoginHref}" class="mobile-header-account-btn" id="mobile-header-account" aria-label="Account">
                <i class="fas fa-user"></i>
                <span>Account</span>
            </a>
        `;

        const logoContainer = headerContainer.querySelector('.logo-container');
        if (logoContainer && logoContainer.parentNode) {
            logoContainer.parentNode.insertBefore(actionsWrap, logoContainer.nextSibling);
        } else {
            headerContainer.appendChild(actionsWrap);
        }
    }

    // 2. Mobile Top-Left Back Button for Inner Pages (Home page shows logo only)
    const currentPath = (window.location.pathname || '').toLowerCase();
    const isHomePage = currentPath.endsWith('index.html') || currentPath.endsWith('/') || currentPath === '' || currentPath.endsWith('\\index.html');
    if (header) {
        if (!isHomePage) header.classList.add('is-inner-page');
        else header.classList.remove('is-inner-page');
    }
    if (document.body) {
        if (!isHomePage) document.body.classList.add('is-inner-page');
        else document.body.classList.remove('is-inner-page');
    }

    const logoContainer = headerContainer ? headerContainer.querySelector('.logo-container') : null;
    if (logoContainer) {
        const existingBackBtn = document.getElementById('mobile-header-back-btn');
        if (!isHomePage && !existingBackBtn) {
            const backBtn = document.createElement('button');
            backBtn.type = 'button';
            backBtn.className = 'mobile-header-back-btn mobile-only';
            backBtn.id = 'mobile-header-back-btn';
            backBtn.setAttribute('aria-label', 'Go back');
            backBtn.innerHTML = '<i class="fas fa-arrow-left"></i>';
            backBtn.addEventListener('click', (e) => {
                e.preventDefault();
                let fallbackUrl = 'index.html';
                if (currentPath.includes('category.html') || currentPath.includes('/category')) {
                    fallbackUrl = 'categories.html';
                } else if (currentPath.includes('checkout.html')) {
                    fallbackUrl = 'cart.html';
                } else if (currentPath.includes('product-details.html')) {
                    fallbackUrl = 'products.html';
                }
                const targetUrl = window.adjustUrl ? window.adjustUrl(fallbackUrl) : (currentPath.includes('/html/') ? (fallbackUrl === 'index.html' ? '../index.html' : fallbackUrl) : (fallbackUrl === 'index.html' ? 'index.html' : 'html/' + fallbackUrl));
                if (window.history.length > 1 && document.referrer && (document.referrer.includes(window.location.host) || document.referrer.startsWith('file:///'))) {
                    window.history.back();
                } else if (window.history.length > 1 && !document.referrer) {
                    window.history.back();
                } else {
                    window.location.href = targetUrl;
                }
            });
            logoContainer.insertBefore(backBtn, logoContainer.firstChild);
        } else if (isHomePage && existingBackBtn) {
            existingBackBtn.remove();
        }
    }

    // Badge Update Helpers (Never show "0", hide for admin sessions, toggle .has-count)
    const updateHeaderCartBadge = (cartData) => {
        const activeUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
        const isAdmin = !!(activeUser && (activeUser.role === 'admin' || activeUser.isAdmin));
        const cart = cartData || (typeof getCart === 'function' ? getCart() : []);
        const rawCount = Array.isArray(cart) ? cart.reduce((sum, item) => sum + (item.quantity || 0), 0) : 0;
        const count = isAdmin ? 0 : rawCount;

        const badges = [
            document.getElementById('cart-badge'),
            document.getElementById('bottom-cart-badge'),
            document.getElementById('mobile-header-cart-badge')
        ];

        badges.forEach(b => {
            if (!b) return;
            if (count > 0) {
                b.textContent = String(count);
                b.classList.add('has-count');
                b.style.display = '';
            } else {
                b.textContent = '';
                b.classList.remove('has-count');
                b.style.display = 'none';
            }
        });
    };

    const updateNavWishlistBadges = (wishlistData) => {
        const activeUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
        const isCustomer = !!(activeUser && activeUser.role !== 'admin' && !activeUser.isAdmin);
        const wishlist = isCustomer
            ? (wishlistData || (typeof getWishlist === 'function' ? getWishlist() : []))
            : [];
        const count = Array.isArray(wishlist) ? wishlist.length : 0;
        const ddBadge = document.getElementById('nav-dropdown-wishlist-badge');
        if (ddBadge) {
            ddBadge.textContent = String(count);
        }
    };

    updateHeaderCartBadge();
    updateNavWishlistBadges();

    if (typeof subscribe === 'function') {
        subscribe('cart', updateHeaderCartBadge);
        subscribe('wishlist', updateNavWishlistBadges);
    }

    const isAdminUser = (u) => !!(u && (u.role === 'admin' || u.isAdmin));
    const escapeNavHtml = (val) => String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    const getSafeNavAvatarUrl = (userObj) => {
        if (!userObj || isAdminUser(userObj)) return '';
        let raw = '';
        if (typeof getAvatar === 'function') {
            raw = getAvatar();
        } else if (window.AppStorage && typeof window.AppStorage.getItem === 'function') {
            raw = window.AppStorage.getItem('srimart_avatar', '');
        }
        return typeof raw === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(raw)
            ? raw
            : '';
    };
    const buildUserAvatarHtml = (userObj, variant) => {
        const initial = escapeNavHtml(((userObj && userObj.name) ? userObj.name : 'U').trim().charAt(0).toUpperCase() || 'U');
        const avatarUrl = getSafeNavAvatarUrl(userObj);
        if (variant === 'drawer') {
            if (isAdminUser(userObj)) {
                return '<i class="fas fa-user-shield drawer-avatar"></i>';
            }
            if (!userObj) {
                return '<i class="fas fa-user-circle drawer-avatar"></i>';
            }
            return avatarUrl
                ? `<img src="${avatarUrl}" alt="${escapeNavHtml(userObj.name || 'User')}" class="drawer-avatar-img">`
                : `<span class="drawer-avatar-initial">${initial}</span>`;
        }
        if (variant === 'bottom') {
            if (isAdminUser(userObj)) return '<i class="fas fa-user-shield"></i>';
            if (!userObj) return '<i class="fas fa-user"></i>';
            return avatarUrl
                ? `<img src="${avatarUrl}" alt="" class="bottom-avatar-img">`
                : '<i class="fas fa-user"></i>';
        }
        if (!userObj) return '<i class="fas fa-user"></i>';
        return avatarUrl
            ? `<img src="${avatarUrl}" alt="${escapeNavHtml(userObj.name || 'User')}" class="nav-user-avatar-img">`
            : `<span class="nav-user-avatar-initial">${initial}</span>`;
    };
    const performLogout = () => {
        if (window.Auth && typeof window.Auth.logout === 'function') {
            window.Auth.logout();
            return;
        }
        if (typeof setCurrentUser === 'function') {
            setCurrentUser(null);
        } else {
            localStorage.removeItem('srimart_currentUser');
        }
        window.location.href = window.adjustUrl ? window.adjustUrl('index.html') : 'index.html';
    };

    const notifyUser = (message, type = 'info') => {
        if (typeof window.showToast === 'function') {
            window.showToast(message, type);
            return;
        }
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            container.style.cssText = 'position:fixed;bottom:75px;left:50%;transform:translateX(-50%);z-index:100060;display:flex;flex-direction:column;gap:8px;max-width:380px;width:calc(100% - 24px);pointer-events:none;';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.style.cssText = 'background:var(--surface-color,#fff);color:var(--text-primary,#212121);border:1px solid var(--border-color,#ddd);padding:12px 16px;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,0.18);display:flex;align-items:center;gap:8px;font-weight:500;';
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    };

    const requestConfirmedLogout = () => {
        const profileLogoutModal = document.getElementById('logout-confirm-modal');
        if (profileLogoutModal) {
            profileLogoutModal.classList.remove('hidden');
            return;
        }
        let navModal = document.getElementById('nav-logout-confirm-modal');
        if (!navModal) {
            navModal = document.createElement('div');
            navModal.id = 'nav-logout-confirm-modal';
            navModal.className = 'modal-overlay hidden';
            navModal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:10050;display:flex;justify-content:center;align-items:center;';
            navModal.innerHTML = `
                <div class="modal-content" style="background:var(--bg-card, var(--surface-color, #fff));color:var(--text-primary,#212121);padding:24px;border-radius:10px;width:90%;max-width:380px;border:1px solid var(--border-color,#e0e0e0);box-shadow:0 12px 32px rgba(0,0,0,0.25);">
                    <h3 style="margin-bottom:8px;"><i class="fas fa-power-off" style="color:var(--error-color,#dc3545);margin-right:6px;"></i> Log Out?</h3>
                    <p style="font-size:0.9rem;color:var(--text-secondary,#666);margin-bottom:20px;">Are you sure you want to log out of your SriMart account?</p>
                    <div style="display:flex;justify-content:flex-end;gap:10px;">
                        <button type="button" id="nav-cancel-logout" class="btn-secondary" style="padding:8px 16px;border-radius:6px;cursor:pointer;">Cancel</button>
                        <button type="button" id="nav-confirm-logout" class="btn-primary" style="padding:8px 16px;border-radius:6px;cursor:pointer;background:var(--error-color,#dc3545);color:#fff;border:none;">Logout</button>
                    </div>
                </div>
            `;
            document.body.appendChild(navModal);
            document.getElementById('nav-cancel-logout')?.addEventListener('click', () => navModal.classList.add('hidden'));
            document.getElementById('nav-confirm-logout')?.addEventListener('click', () => {
                navModal.classList.add('hidden');
                performLogout();
            });
            navModal.addEventListener('click', (e) => {
                if (e.target === navModal) navModal.classList.add('hidden');
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && !navModal.classList.contains('hidden')) {
                    navModal.classList.add('hidden');
                }
            });
        }
        navModal.classList.remove('hidden');
    };

    const getCurrentPageRedirectTarget = () => {
        const pathname = (window.location.pathname || '').replace(/\\/g, '/');
        const search = window.location.search || '';
        const hash = window.location.hash || '';
        const htmlIdx = pathname.toLowerCase().lastIndexOf('/html/');
        if (htmlIdx !== -1) {
            const rel = pathname.slice(htmlIdx + 6) || 'index.html';
            return `${rel}${search}${hash}`;
        }
        return `../index.html${search}${hash}`;
    };

    // 2. Fixed Mobile Bottom Navigation Bar (Home, Categories, Account, Cart)
    let bottomNav = document.getElementById('mobile-bottom-navbar');
    const homeUrl = window.adjustUrl ? window.adjustUrl('index.html') : 'index.html';
    const categoriesUrl = window.adjustUrl ? window.adjustUrl('categories.html') : 'categories.html';
    const cartUrl = window.adjustUrl ? window.adjustUrl('cart.html') : 'cart.html';
    const adminUrl = window.adjustUrl ? window.adjustUrl('admin.html') : 'admin.html';
    const currentUser = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    const adminLoggedIn = isAdminUser(currentUser);
    const profileUrl = window.adjustUrl
        ? window.adjustUrl(adminLoggedIn ? 'admin.html' : (currentUser ? 'profile.html' : 'login.html'))
        : (adminLoggedIn ? 'admin.html' : (currentUser ? 'profile.html' : 'login.html'));
    const userLabel = adminLoggedIn
        ? 'Admin'
        : (currentUser ? (currentUser.name ? currentUser.name.split(' ')[0] : 'Profile') : 'Account');

    if (!bottomNav) {
        bottomNav = document.createElement('nav');
        bottomNav.id = 'mobile-bottom-navbar';
        bottomNav.className = 'mobile-bottom-nav mobile-only';
        bottomNav.setAttribute('aria-label', 'Mobile Bottom Navigation');
        
        bottomNav.innerHTML = `
            <a href="${homeUrl}" class="mobile-bottom-item" id="btn-bottom-home">
                <div class="bottom-icon-wrap">
                    <i class="fas fa-home"></i>
                </div>
                <span>Home</span>
            </a>
            <a href="${categoriesUrl}" class="mobile-bottom-item" id="btn-bottom-categories">
                <div class="bottom-icon-wrap">
                    <i class="fas fa-th-large"></i>
                </div>
                <span>Categories</span>
            </a>
            <a href="${profileUrl}" class="mobile-bottom-item" id="btn-bottom-profile">
                <div class="bottom-icon-wrap">
                    <i class="fas ${adminLoggedIn ? 'fa-user-shield' : 'fa-user'}"></i>
                </div>
                <span>${escapeNavHtml(userLabel)}</span>
            </a>
            <a href="${cartUrl}" class="mobile-bottom-item" id="btn-bottom-cart">
                <div class="bottom-icon-wrap">
                    <i class="fas fa-shopping-cart"></i>
                    <span class="bottom-badge" id="bottom-cart-badge" style="display: none;">0</span>
                </div>
                <span>Cart</span>
            </a>
        `;
        document.body.appendChild(bottomNav);
    } else {
        // Update links in existing static bottom navbar
        const btnHome = document.getElementById('btn-bottom-home');
        const btnCategories = document.getElementById('btn-bottom-categories');
        const btnProfile = document.getElementById('btn-bottom-profile');
        const btnCart = document.getElementById('btn-bottom-cart');
        
        if (btnHome) btnHome.href = homeUrl;
        if (btnCategories) btnCategories.href = categoriesUrl;
        if (btnProfile) {
            btnProfile.href = profileUrl;
            const icon = btnProfile.querySelector('.bottom-icon-wrap i');
            if (icon) icon.className = `fas ${adminLoggedIn ? 'fa-user-shield' : 'fa-user'}`;
            const span = btnProfile.querySelector('span');
            if (span) span.textContent = userLabel;
        }
        if (btnCart) btnCart.href = cartUrl;
    }

    // Mobile Bottom Nav Admin Popover (only when logged in as admin)
    let mobileAdminPopover = document.getElementById('mobile-admin-popover');
    function syncMobileBottomAdminMenu(userObj) {
        const isAdm = isAdminUser(userObj);
        const btnProfile = document.getElementById('btn-bottom-profile');
        if (!btnProfile) return;

        const icon = btnProfile.querySelector('.bottom-icon-wrap i');
        const span = btnProfile.querySelector('span');

        if (isAdm) {
            btnProfile.href = '#admin-menu';
            if (icon) icon.className = 'fas fa-user-shield';
            if (span) span.textContent = 'Admin';

            if (!mobileAdminPopover) {
                mobileAdminPopover = document.createElement('div');
                mobileAdminPopover.id = 'mobile-admin-popover';
                mobileAdminPopover.className = 'mobile-admin-popover mobile-only';
                mobileAdminPopover.setAttribute('role', 'menu');
                mobileAdminPopover.innerHTML = `
                    <a href="${adminUrl}" class="admin-dropdown-item" role="menuitem"><i class="fas fa-tachometer-alt"></i> Admin Dashboard</a>
                    <a href="${homeUrl}" class="admin-dropdown-item" role="menuitem"><i class="fas fa-store"></i> View Store</a>
                    <button type="button" class="admin-dropdown-item admin-dropdown-logout" id="mobile-admin-logout" role="menuitem"><i class="fas fa-power-off"></i> Logout</button>
                `;
                document.body.appendChild(mobileAdminPopover);

                const mobileLogoutBtn = document.getElementById('mobile-admin-logout');
                if (mobileLogoutBtn) {
                    mobileLogoutBtn.addEventListener('click', performLogout);
                }
            }
        } else {
            if (mobileAdminPopover) {
                mobileAdminPopover.remove();
                mobileAdminPopover = null;
            }
            const target = window.adjustUrl ? window.adjustUrl(userObj ? 'profile.html' : 'login.html') : (userObj ? 'profile.html' : 'login.html');
            btnProfile.href = target;
            const iconWrap = btnProfile.querySelector('.bottom-icon-wrap');
            if (iconWrap) iconWrap.innerHTML = buildUserAvatarHtml(userObj, 'bottom');
            if (span) span.textContent = userObj ? (userObj.name ? userObj.name.split(' ')[0] : 'Profile') : 'Account';
        }
    }

    const bottomProfileBtn = document.getElementById('btn-bottom-profile');
    if (bottomProfileBtn) {
        bottomProfileBtn.addEventListener('click', (e) => {
            const activeUser = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
            if (isAdminUser(activeUser) && mobileAdminPopover) {
                e.preventDefault();
                e.stopPropagation();
                mobileAdminPopover.classList.toggle('open');
            }
        });
    }
    syncMobileBottomAdminMenu(currentUser);

    function syncMobileHeaderAccount(userObj) {
        const mobileAcctBtn = document.getElementById('mobile-header-account');
        if (!mobileAcctBtn) return;

        if (isAdminUser(userObj)) {
            mobileAcctBtn.href = adminUrl;
            mobileAcctBtn.setAttribute('aria-label', 'Admin Dashboard');
            mobileAcctBtn.innerHTML = `<i class="fas fa-user-shield"></i><span>Admin</span>`;
        } else if (userObj) {
            const firstName = escapeNavHtml((userObj.name || 'Account').trim().split(' ')[0] || 'Account');
            mobileAcctBtn.href = window.adjustUrl ? window.adjustUrl('profile.html') : 'profile.html';
            mobileAcctBtn.setAttribute('aria-label', `Account: ${firstName}`);
            mobileAcctBtn.innerHTML = `${buildUserAvatarHtml(userObj, 'desktop')}<span>${firstName}</span>`;
        } else {
            mobileAcctBtn.href = window.adjustUrl ? window.adjustUrl('login.html') : 'login.html';
            mobileAcctBtn.setAttribute('aria-label', 'Account');
            mobileAcctBtn.innerHTML = `<i class="fas fa-user"></i><span>Account</span>`;
        }
    }

    function getAccountMenuAnchor() {
        return document.getElementById('nav-admin-menu-wrap')
            || document.getElementById('nav-account-wrap')
            || document.getElementById('nav-login')
            || (navLinks ? Array.from(navLinks.querySelectorAll('a.nav-item')).find(a => {
                const href = (a.getAttribute('href') || '').toLowerCase();
                return href.includes('login.html') || href.includes('profile.html');
            }) : null);
    }

    // Desktop Navbar Top-Right Account Area (Single Source of Truth across all public pages)
    function syncDesktopNavUserMenu(userObj) {
        if (!navLinks) return;

        // Defensively strip any leftover static wishlist / theme-toggle controls from navbar
        navLinks.querySelectorAll('#theme-toggle, a[href$="wishlist.html"]').forEach(el => {
            if (!el.closest('#nav-account-dropdown') && !el.closest('.drawer-menu-items')) {
                el.remove();
            }
        });

        const anchor = getAccountMenuAnchor();
        if (!anchor || !anchor.parentNode) return;

        if (isAdminUser(userObj)) {
            const firstName = escapeNavHtml((userObj.name || 'Admin').split(' ')[0]);
            if (anchor.id === 'nav-admin-menu-wrap') {
                const nameSpan = anchor.querySelector('.admin-trigger-name');
                if (nameSpan) nameSpan.textContent = firstName;
                return;
            }

            const wrap = document.createElement('div');
            wrap.id = 'nav-admin-menu-wrap';
            wrap.className = 'admin-nav-menu-wrap';
            wrap.innerHTML = `
                <button type="button" class="admin-nav-trigger" id="nav-admin-trigger" aria-haspopup="true" aria-expanded="false">
                    <i class="fas fa-user-shield"></i>
                    <span class="admin-trigger-name">${firstName}</span>
                    <i class="fas fa-chevron-down" style="font-size: 0.7rem;"></i>
                </button>
                <div class="admin-nav-dropdown-menu" id="nav-admin-dropdown" role="menu">
                    <a href="${adminUrl}" class="admin-dropdown-item" role="menuitem"><i class="fas fa-tachometer-alt"></i> Admin Dashboard</a>
                    <a href="${homeUrl}" class="admin-dropdown-item" role="menuitem"><i class="fas fa-store"></i> View Store</a>
                    <button type="button" class="admin-dropdown-item admin-dropdown-logout" id="nav-admin-logout" role="menuitem"><i class="fas fa-power-off"></i> Logout</button>
                </div>
            `;
            if (typeof anchor.replaceWith === 'function') {
                if (typeof anchor.replaceWith === 'function') {
            anchor.replaceWith(wrap);
        } else if (anchor.parentNode) {
            anchor.parentNode.replaceChild(wrap, anchor);
        }
            } else if (anchor.parentNode) {
                anchor.parentNode.replaceChild(wrap, anchor);
            }

            const trigger = document.getElementById('nav-admin-trigger');
            const dropdown = document.getElementById('nav-admin-dropdown');
            const logoutBtn = document.getElementById('nav-admin-logout');

            if (trigger && dropdown) {
                trigger.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const isOpen = dropdown.classList.toggle('open');
                    trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                });
            }
            if (logoutBtn) {
                logoutBtn.addEventListener('click', performLogout);
            }
            return;
        }

        // Guest or Logged-in Customer -> Unified #nav-account-wrap dropdown
        const loginHref = window.adjustUrl ? window.adjustUrl('login.html') : 'login.html';
        const registerHref = window.adjustUrl ? window.adjustUrl('register.html') : 'register.html';
        const profHref = window.adjustUrl ? window.adjustUrl('profile.html') : 'profile.html';
        const ordersHref = window.adjustUrl ? window.adjustUrl('profile.html#orders') : 'profile.html#orders';
        const wishlistHref = window.adjustUrl ? window.adjustUrl('wishlist.html') : 'wishlist.html';

        const wrap = document.createElement('div');
        wrap.id = 'nav-account-wrap';
        wrap.className = 'nav-account-wrap';

        if (userObj) {
            const firstName = escapeNavHtml((userObj.name || 'Account').trim().split(' ')[0] || 'Account');
            const wlCount = (typeof getWishlist === 'function' ? getWishlist() : []).length;
            const isDark = (typeof getThemeMode === 'function' ? getThemeMode() : document.documentElement.getAttribute('data-theme')) === 'dark';

            wrap.innerHTML = `
                <button type="button" class="nav-account-trigger" id="nav-account-trigger" aria-haspopup="true" aria-expanded="false">
                    ${buildUserAvatarHtml(userObj, 'desktop')}
                    <span>${firstName}</span>
                    <i class="fas fa-chevron-down nav-account-caret"></i>
                </button>
                <div class="nav-account-dropdown" id="nav-account-dropdown" role="menu">
                    <a href="${profHref}" class="nav-account-item" role="menuitem"><i class="fas fa-user-circle"></i><span>My Account</span></a>
                    <a href="${ordersHref}" class="nav-account-item" role="menuitem"><i class="fas fa-box-open"></i><span>My Orders</span></a>
                    <a href="${wishlistHref}" class="nav-account-item" role="menuitem"><i class="fas fa-heart"></i><span>Wishlist</span><span class="nav-dropdown-badge" id="nav-dropdown-wishlist-badge">${wlCount}</span></a>
                    <div class="nav-account-item nav-theme-switch-row">
                        <span class="nav-theme-switch-label"><i class="fas fa-moon"></i><span>Dark mode</span></span>
                        <label class="sr-toggle-switch" for="nav-dropdown-theme-switch">
                            <input type="checkbox" id="nav-dropdown-theme-switch" data-theme-switch="true" role="switch" aria-label="Toggle Dark Mode" aria-checked="${isDark ? 'true' : 'false'}" ${isDark ? 'checked' : ''}>
                            <span class="sr-toggle-slider"></span>
                        </label>
                    </div>
                    <button type="button" class="nav-account-item nav-account-logout" id="nav-dropdown-logout" role="menuitem"><i class="fas fa-power-off"></i><span>Logout</span></button>
                </div>
            `;
        } else {
            wrap.innerHTML = `
                <button type="button" class="nav-account-trigger" id="nav-account-trigger" aria-haspopup="true" aria-expanded="false">
                    <i class="fas fa-user"></i>
                    <span>Account</span>
                    <i class="fas fa-chevron-down nav-account-caret"></i>
                </button>
                <div class="nav-account-dropdown" id="nav-account-dropdown" role="menu">
                    <a href="${loginHref}" class="nav-account-item" role="menuitem"><i class="fas fa-sign-in-alt"></i><span>Login</span></a>
                    <a href="${registerHref}" class="nav-account-item" role="menuitem"><i class="fas fa-user-plus"></i><span>Register</span></a>
                </div>
            `;
        }

        if (typeof anchor.replaceWith === 'function') {
            anchor.replaceWith(wrap);
        } else if (anchor.parentNode) {
            anchor.parentNode.replaceChild(wrap, anchor);
        }

        const trigger = document.getElementById('nav-account-trigger');
        const dropdown = document.getElementById('nav-account-dropdown');
        const themeSwitch = document.getElementById('nav-dropdown-theme-switch');
        const ddLogoutBtn = document.getElementById('nav-dropdown-logout');

        if (trigger && dropdown) {
            trigger.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = dropdown.classList.toggle('open');
                trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            });
            dropdown.addEventListener('click', (e) => {
                // Keep dropdown open while toggling theme switch; close on nav link click
                if (e.target.closest('a.nav-account-item')) {
                    dropdown.classList.remove('open');
                    trigger.setAttribute('aria-expanded', 'false');
                }
            });
        }

        if (themeSwitch) {
            themeSwitch.addEventListener('change', () => {
                if (typeof window.toggleTheme === 'function') {
                    window.toggleTheme();
                } else {
                    const isDarkNow = document.documentElement.getAttribute('data-theme') === 'dark';
                    if (isDarkNow) {
                        document.documentElement.removeAttribute('data-theme');
                        if (typeof setTheme === 'function') setTheme('light');
                    } else {
                        document.documentElement.setAttribute('data-theme', 'dark');
                        if (typeof setTheme === 'function') setTheme('dark');
                    }
                }
            });
        }

        if (ddLogoutBtn) {
            ddLogoutBtn.addEventListener('click', () => {
                if (dropdown && trigger) {
                    dropdown.classList.remove('open');
                    trigger.setAttribute('aria-expanded', 'false');
                }
                requestConfirmedLogout();
            });
        }

        if (typeof window.syncThemeSwitchUI === 'function') {
            window.syncThemeSwitchUI();
        }
    }

    syncDesktopNavUserMenu(currentUser);
    syncMobileHeaderAccount(currentUser);

    function closeOpenNavDropdowns(returnFocus = false) {
        const acctDropdown = document.getElementById('nav-account-dropdown');
        const acctTrigger = document.getElementById('nav-account-trigger');
        if (acctDropdown && acctDropdown.classList.contains('open')) {
            const focusInside = acctDropdown.contains(document.activeElement);
            acctDropdown.classList.remove('open');
            if (acctTrigger) {
                acctTrigger.setAttribute('aria-expanded', 'false');
                if (returnFocus && focusInside) acctTrigger.focus({ preventScroll: true });
            }
        }

        const admDropdown = document.getElementById('nav-admin-dropdown');
        const admTrigger = document.getElementById('nav-admin-trigger');
        if (admDropdown && admDropdown.classList.contains('open')) {
            const focusInside = admDropdown.contains(document.activeElement);
            admDropdown.classList.remove('open');
            if (admTrigger) {
                admTrigger.setAttribute('aria-expanded', 'false');
                if (returnFocus && focusInside) admTrigger.focus({ preventScroll: true });
            }
        }

        if (mobileAdminPopover && mobileAdminPopover.classList.contains('open')) {
            mobileAdminPopover.classList.remove('open');
        }
    }

    document.addEventListener('click', (e) => {
        const acctWrap = document.getElementById('nav-account-wrap');
        if (acctWrap && !acctWrap.contains(e.target)) {
            const acctDropdown = document.getElementById('nav-account-dropdown');
            const acctTrigger = document.getElementById('nav-account-trigger');
            if (acctDropdown) acctDropdown.classList.remove('open');
            if (acctTrigger) acctTrigger.setAttribute('aria-expanded', 'false');
        }
        const admWrap = document.getElementById('nav-admin-menu-wrap');
        if (admWrap && !admWrap.contains(e.target)) {
            const admDropdown = document.getElementById('nav-admin-dropdown');
            const admTrigger = document.getElementById('nav-admin-trigger');
            if (admDropdown) admDropdown.classList.remove('open');
            if (admTrigger) admTrigger.setAttribute('aria-expanded', 'false');
        }
        if (mobileAdminPopover && !mobileAdminPopover.contains(e.target) && (!bottomProfileBtn || !bottomProfileBtn.contains(e.target))) {
            mobileAdminPopover.classList.remove('open');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeOpenNavDropdowns(true);
        }
    });

    const updateActiveBottomNav = () => {
        const pathname = window.location.pathname.toLowerCase();
        
        const isHome = pathname.endsWith('index.html') || pathname.endsWith('/') || pathname === '' || pathname.endsWith('e%20commerce/') || pathname.endsWith('e commerce/');
        const isCategories = pathname.includes('categories.html') || pathname.includes('category.html');
        const isCart = pathname.includes('cart.html') || pathname.includes('checkout.html');
        const isProfile = !isHome && !isCategories && !isCart && (pathname.includes('profile.html') || pathname.includes('login.html') || pathname.includes('register.html') || pathname.includes('orders.html'));
        
        const btnHome = document.getElementById('btn-bottom-home');
        const btnCategories = document.getElementById('btn-bottom-categories');
        const btnProfile = document.getElementById('btn-bottom-profile');
        const btnCart = document.getElementById('btn-bottom-cart');
        
        if (btnHome) btnHome.classList.toggle('active', isHome);
        if (btnCategories) btnCategories.classList.toggle('active', isCategories);
        if (btnProfile) btnProfile.classList.toggle('active', isProfile);
        if (btnCart) btnCart.classList.toggle('active', isCart);
    };

    updateActiveBottomNav();
    updateHeaderCartBadge();
    updateNavWishlistBadges();
    window.addEventListener('hashchange', updateActiveBottomNav);

    function refreshAllNavUserViews(userObj) {
        const u = userObj !== undefined ? userObj : ((typeof getCurrentUser === 'function') ? getCurrentUser() : null);
        syncMobileBottomAdminMenu(u);
        syncMobileHeaderAccount(u);
        syncDesktopNavUserMenu(u);
        updateNavWishlistBadges();
        const currentCart = typeof getCart === 'function' ? getCart() : [];
        updateHeaderCartBadge(currentCart);
        if (cartBadge) {
            const totalItems = Array.isArray(currentCart) ? currentCart.reduce((sum, item) => sum + (item.quantity || 0), 0) : 0;
            cartBadge.textContent = totalItems;
            cartBadge.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
    }

    if (typeof window !== 'undefined') {
        window.refreshNavbarAvatar = () => refreshAllNavUserViews();
    }

    // Update profile/admin menus cleanly on auth/avatar change
    if (typeof subscribe === 'function') {
        subscribe('currentUser', (user) => {
            refreshAllNavUserViews(user);
        });
        subscribe('avatar', () => {
            refreshAllNavUserViews();
        });
    }

    // Ensure only ONE single "Categories" link exists in desktop navbar
    if (navLinks) {
        const pathname = (window.location.pathname || '').toLowerCase();
        const isCategories = pathname.includes('categories.html') || pathname.includes('/categories') || pathname.includes('category.html') || pathname.includes('/category');
        const existingCat = document.getElementById('nav-categories') || 
                            document.getElementById('mega-menu-trigger') || 
                            document.getElementById('nav-desktop-categories');
        if (!existingCat && navLinks) {
            const deskCat = document.createElement('a');
            deskCat.id = 'nav-desktop-categories';
            deskCat.href = window.adjustUrl ? window.adjustUrl('categories.html') : 'categories.html';
            deskCat.className = `nav-item ${isCategories ? 'active' : ''}`;
            deskCat.innerHTML = `<i class="fas fa-layer-group"></i><span>Categories</span>`;

            const accountAnchor = getAccountMenuAnchor();
            if (accountAnchor && accountAnchor.parentNode === navLinks) {
                navLinks.insertBefore(deskCat, accountAnchor);
            } else {
                navLinks.insertBefore(deskCat, navLinks.firstChild);
            }
        }
    }

    // Relocate Mobile Filters Button next to sort control on mobile
    const relocateMobileFilters = () => {
        const mobileFilterBtn = document.getElementById('mobile-filter-btn');
        const sortControls = document.querySelector('.sort-view-controls');
        if (mobileFilterBtn && sortControls) {
            if (window.innerWidth <= 768) {
                if (mobileFilterBtn.parentNode !== sortControls) {
                    const viewToggle = sortControls.querySelector('.view-toggle');
                    if (viewToggle) {
                        sortControls.insertBefore(mobileFilterBtn, viewToggle);
                    } else {
                        sortControls.appendChild(mobileFilterBtn);
                    }
                }
            } else {
                const topBar = document.querySelector('.products-top-bar');
                if (topBar && mobileFilterBtn.parentNode === sortControls) {
                    const sc = topBar.querySelector('.sort-view-controls');
                    if (sc) {
                        topBar.insertBefore(mobileFilterBtn, sc);
                    } else {
                        topBar.appendChild(mobileFilterBtn);
                    }
                }
            }
        }
    };
    relocateMobileFilters();
    window.addEventListener('resize', relocateMobileFilters);
    setTimeout(relocateMobileFilters, 100);
    setTimeout(relocateMobileFilters, 500);

    // Clean up any legacy close button or drawer back button in static HTML
    const deadClose = document.getElementById('close-menu');
    if (deadClose) deadClose.remove();
    document.querySelectorAll('.top-left-back-btn, .mobile-back-btn').forEach(btn => btn.remove());

    // 3. Update Cart Badge (Subscribes to State)
    const updateCartBadge = (cart) => {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartBadge) {
            cartBadge.textContent = totalItems;
            cartBadge.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
        
        const headerCartBadgeEl = document.getElementById('mobile-header-cart-badge');
        if (headerCartBadgeEl) {
            headerCartBadgeEl.textContent = totalItems;
            headerCartBadgeEl.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    };
    
    // Subscribe to cart changes
    if (typeof subscribe === 'function') {
        subscribe('cart', updateCartBadge);
    }
    // Trigger initial run
    updateCartBadge(getCart());



    // --- Phase 2: Mega Menu & Secondary Nav Population ---
    const megaMenuContainer = document.getElementById('mega-menu');
    const secondaryNavContainer = document.getElementById('secondary-category-list');
    const megaMenuTrigger = document.getElementById('mega-menu-trigger');

    if (megaMenuContainer && window.SriMartData && window.SriMartData.categories) {
        const categories = window.SriMartData.categories;

        // Function to render the rich right pane for a given category
        function renderMegaRightPane(cat) {
            const stats = typeof window.getCategoryStats === 'function' ? window.getCategoryStats(cat.name) : null;
            const catUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}`) : `category.html?category=${encodeURIComponent(cat.name)}`;
            const catImg = (typeof window.getCategoryImage === 'function' ? window.getCategoryImage(cat.name) : '') || cat.image;
            const catIcon = (typeof window.getCategoryIcon === 'function' ? window.getCategoryIcon(cat.name) : '') || cat.icon || 'fas fa-tag';
            const maxDisc = stats ? stats.maxDiscount : 0;
            const prodCount = stats ? stats.productCount : (window.SriMartData.products || []).filter(p => p.category === cat.name).length;

            // 1. Banner strip
            let bannerHtml = `
                <div class="mega-banner-strip">
                    <div class="mega-banner-info">
                        <div class="mega-banner-icon-wrap">
                            <img src="${catImg}" alt="${cat.name}" width="44" height="44" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${catIcon}') : (this.style.display='none')">
                        </div>
                        <div class="mega-banner-text">
                            <h3 class="mega-banner-title">${cat.name}</h3>
                            <div class="mega-banner-meta">
                                <span class="mega-meta-count">${stats && stats.productCountLabel ? stats.productCountLabel : `${prodCount} Products`}</span>
                                ${maxDisc > 0 ? `<span class="mega-meta-badge"><i class="fas fa-fire"></i> Up to ${maxDisc}% OFF</span>` : ''}
                            </div>
                        </div>
                    </div>
                    <a href="${catUrl}" class="mega-banner-shop-btn">
                        Shop All <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            `;

            // 2. Subcategories circular tiles
            const subcategories = cat.subcategories || [];
            let subsHtml = '';
            if (subcategories.length > 0) {
                subsHtml = `
                    <div class="mega-section-block">
                        <div class="mega-section-label">Subcategories</div>
                        <div class="mega-sub-tiles-grid">
                            ${subcategories.map(sub => {
                                const subUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`) : `category.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`;
                                const subImg = (typeof window.getSubcategoryImage === 'function' ? window.getSubcategoryImage(sub) : '') || '';
                                const subIcon = (typeof window.getSubcategoryIcon === 'function' ? window.getSubcategoryIcon(sub, cat.name) : '') || catIcon;
                                let imgHtml = subImg 
                                    ? `<img src="${subImg}" alt="${sub}" width="40" height="40" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${subIcon}') : (this.style.display='none')">`
                                    : `<div class="cat-icon-fallback-tile" style="width:40px;height:40px;"><i class="${subIcon}"></i></div>`;
                                return `
                                    <a href="${subUrl}" class="mega-sub-tile">
                                        <div class="mega-sub-tile-img">${imgHtml}</div>
                                        <span class="mega-sub-tile-label">${sub}</span>
                                    </a>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `;
            }

            // 3. Top Brands chips
            let brandsHtml = '';
            const topBrands = stats ? stats.topBrands : [];
            if (topBrands && topBrands.length > 0) {
                brandsHtml = `
                    <div class="mega-section-block">
                        <div class="mega-section-label">Top Brands</div>
                        <div class="mega-brands-row">
                            ${topBrands.slice(0, 6).map(b => {
                                return `<a href="${catUrl}" class="mega-brand-chip">${b.name} <span class="mega-brand-cnt">${b.count}</span></a>`;
                            }).join('')}
                        </div>
                    </div>
                `;
            }

            // 4. Featured products (up to 3 mini-cards)
            let featuredHtml = '';
            const featured = stats ? stats.featuredProducts : [];
            if (featured && featured.length > 0) {
                featuredHtml = `
                    <div class="mega-section-block">
                        <div class="mega-section-label">Featured Deals</div>
                        <div class="mega-featured-grid">
                            ${featured.slice(0, 3).map(p => {
                                const prodUrl = window.adjustUrl ? window.adjustUrl(`product-details.html?id=${encodeURIComponent(p.id)}`) : `product-details.html?id=${encodeURIComponent(p.id)}`;
                                const pImg = (p.images && p.images[0]) || p.image || '';
                                const isUp = typeof isProductUpcoming === 'function' ? isProductUpcoming(p) : (p.launchStatus === 'upcoming' || !p.price || p.price <= 0);
                                const pr = p.discountPrice || p.price;
                                const formattedPrice = isUp ? '<span style="color:var(--primary-color); font-size:0.8rem; font-weight:700;"><i class="fas fa-clock"></i> Coming Soon</span>' : (window.SriMartI18n ? window.SriMartI18n.formatPrice(pr) : `₹${pr}`);
                                return `
                                    <a href="${prodUrl}" class="mega-product-mini">
                                        <div class="mega-product-mini-thumb">
                                            <img src="${pImg}" alt="${p.name}" width="44" height="44" loading="lazy" onerror="window.handleCategoryImgError ? window.handleCategoryImgError(this, '${catIcon}') : (this.style.display='none')">
                                        </div>
                                        <div class="mega-product-mini-details">
                                            <div class="mega-product-mini-name">${p.name}</div>
                                            <div class="mega-product-mini-price">${formattedPrice}</div>
                                            <div class="mega-product-mini-rating"><i class="fas fa-star"></i> ${p.rating || '4.5'}</div>
                                        </div>
                                    </a>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `;
            }

            // 5. Shop by price chips
            let priceHtml = '';
            const buckets = stats ? stats.priceBuckets : [];
            if (buckets && buckets.length > 0) {
                priceHtml = `
                    <div class="mega-section-block">
                        <div class="mega-section-label">Shop by Price</div>
                        <div class="mega-price-row">
                            ${buckets.map(b => {
                                return `<a href="${catUrl}" class="mega-price-chip">${b.label} <span class="mega-price-cnt">(${b.count})</span></a>`;
                            }).join('')}
                        </div>
                    </div>
                `;
            }

            return `
                ${bannerHtml}
                ${subsHtml}
                ${brandsHtml}
                ${featuredHtml}
                ${priceHtml}
            `;
        }

        // Render Desktop Left pane (all 12 categories)
        let desktopLeftHtml = '';
        categories.forEach((cat, idx) => {
            const isActive = idx === 0;
            const catIcon = (typeof window.getCategoryIcon === 'function' ? window.getCategoryIcon(cat.name) : '') || cat.icon || 'fas fa-tag';
            desktopLeftHtml += `
                <button type="button" class="mega-cat-item ${isActive ? 'active' : ''}" data-cat-name="${cat.name}" role="tab" aria-selected="${isActive ? 'true' : 'false'}" id="mega-cat-item-${idx}">
                    <span class="mega-cat-item-left">
                        <i class="${catIcon}" aria-hidden="true"></i>
                        <span class="mega-cat-name">${cat.name}</span>
                    </span>
                    <i class="fas fa-chevron-right mega-cat-chevron" aria-hidden="true"></i>
                </button>
            `;
        });

        // Set Mega Menu HTML (Desktop 2-pane layout with pinned footer)
        const categoriesHubUrl = window.adjustUrl ? window.adjustUrl('categories.html') : 'categories.html';
        const viewAllFooterHtml = `
            <div class="mega-left-footer">
                <a href="${categoriesHubUrl}" class="mega-view-all-link">
                    <span><i class="fas fa-th-large" style="margin-right: 6px;"></i> View all categories</span>
                    <i class="fas fa-arrow-right" style="font-size: 0.75rem;"></i>
                </a>
            </div>
        `;

        megaMenuContainer.setAttribute('role', 'menu');
        megaMenuContainer.innerHTML = `
            <div class="mega-menu-desktop-layout">
                <div class="mega-menu-left-pane" role="tablist" aria-orientation="vertical" aria-label="Categories">
                    <div class="mega-cat-list">
                        ${desktopLeftHtml}
                    </div>
                    ${viewAllFooterHtml}
                </div>
                <div class="mega-menu-right-pane" id="mega-menu-right-pane" role="tabpanel" aria-label="Category Preview">
                    ${renderMegaRightPane(categories[0])}
                </div>
            </div>
        `;

        // Populate Secondary Nav
        if (secondaryNavContainer) {
            let secNavHtml = '';
            categories.forEach(cat => {
                const catUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}`) : `category.html?category=${encodeURIComponent(cat.name)}`;
                const catIcon = (typeof window.getCategoryIcon === 'function' ? window.getCategoryIcon(cat.name) : '') || cat.icon || 'fas fa-tag';
                secNavHtml += `
                    <a href="${catUrl}" class="secondary-nav-item">
                        <i class="${catIcon}" style="margin-right: 5px;"></i>${cat.name}
                    </a>
                `;
            });
            secondaryNavContainer.innerHTML = secNavHtml;
        }

        // Clamp mega menu position so it never overflows viewport horizontally
        function clampMegaMenuPosition() {
            if (!megaMenuContainer || window.innerWidth <= 992) {
                if (megaMenuContainer) {
                    megaMenuContainer.style.transform = '';
                }
                return;
            }
            megaMenuContainer.style.left = '50%';
            megaMenuContainer.style.transform = 'translateX(-50%)';
            const rect = megaMenuContainer.getBoundingClientRect();
            const margin = 16;
            if (rect.right > window.innerWidth - margin) {
                const excess = rect.right - (window.innerWidth - margin);
                megaMenuContainer.style.transform = `translateX(calc(-50% - ${excess}px))`;
            } else if (rect.left < margin) {
                const shortfall = margin - rect.left;
                megaMenuContainer.style.transform = `translateX(calc(-50% + ${shortfall}px))`;
            }
        }

        // Hover intent (~120ms delay) and click/keyboard support on desktop
        let hoverTimeout = null;
        let megaCloseTimeout = null;
        const rightPane = document.getElementById('mega-menu-right-pane');
        const catButtons = Array.from(megaMenuContainer.querySelectorAll('.mega-cat-item'));

        function switchCategory(catName, btn) {
            catButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            const targetCat = categories.find(c => c.name.toLowerCase() === catName.toLowerCase());
            if (targetCat && rightPane) {
                rightPane.innerHTML = renderMegaRightPane(targetCat);
            }
        }

        catButtons.forEach((btn, index) => {
            btn.addEventListener('mouseenter', () => {
                if (window.innerWidth <= 992) return;
                clearTimeout(hoverTimeout);
                const catName = btn.dataset.catName;
                hoverTimeout = setTimeout(() => {
                    switchCategory(catName, btn);
                }, 120);
            });

            btn.addEventListener('click', (e) => {
                if (window.innerWidth > 992) {
                    clearTimeout(hoverTimeout);
                    switchCategory(btn.dataset.catName, btn);
                }
            });

            btn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    switchCategory(btn.dataset.catName, btn);
                } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    const next = catButtons[(index + 1) % catButtons.length];
                    if (next) {
                        next.focus({ preventScroll: true });
                        switchCategory(next.dataset.catName, next);
                    }
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    const prev = catButtons[(index - 1 + catButtons.length) % catButtons.length];
                    if (prev) {
                        prev.focus({ preventScroll: true });
                        switchCategory(prev.dataset.catName, prev);
                    }
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const firstLink = rightPane ? rightPane.querySelector('a, button') : null;
                    if (firstLink) firstLink.focus({ preventScroll: true });
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    closeMegaMenu({ restoreFocus: true });
                }
            });
        });

        if (rightPane) {
            rightPane.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowLeft') {
                    const activeBtn = megaMenuContainer.querySelector('.mega-cat-item.active') || catButtons[0];
                    if (activeBtn) activeBtn.focus({ preventScroll: true });
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    closeMegaMenu({ restoreFocus: true });
                }
            });
        }

        window.addEventListener('resize', () => {
            if (megaMenuContainer && megaMenuContainer.classList.contains('desktop-open')) {
                clampMegaMenuPosition();
            }
        });
    }

    // --- Mega Menu Open / Close Interactions (Unified State, Pinning & Safety Nets) ---
    let isMegaMenuPinned = false;
    let isKeyboardPinned = false;
    let megaOpenTimeout = null;
    let megaCloseTimeout = null;
    let pointerAwayTimeout = null;
    let megaMenuOpenScrollY = 0;

    function isMegaMenuOpen() {
        return !!(megaMenuContainer && (megaMenuContainer.classList.contains('desktop-open') || megaMenuContainer.classList.contains('mobile-open')));
    }

    function closeMegaMenu(options = {}) {
        const { restoreFocus = false } = options;
        clearTimeout(megaOpenTimeout);
        clearTimeout(megaCloseTimeout);
        clearTimeout(pointerAwayTimeout);
        pointerAwayTimeout = null;
        isMegaMenuPinned = false;
        isKeyboardPinned = false;

        if (!megaMenuContainer) return;
        const wasOpen = isMegaMenuOpen();
        megaMenuContainer.classList.remove('desktop-open');
        megaMenuContainer.classList.remove('mobile-open');
        megaMenuContainer.style.transform = '';

        if (megaMenuTrigger) {
            megaMenuTrigger.setAttribute('aria-expanded', 'false');
            if (restoreFocus && wasOpen) {
                megaMenuTrigger.focus({ preventScroll: true });
            }
        }
    }

    if (megaMenuTrigger && megaMenuContainer) {
        megaMenuTrigger.setAttribute('aria-haspopup', 'true');
        megaMenuTrigger.setAttribute('aria-expanded', 'false');

        function openMegaMenuDesktop() {
            clearTimeout(megaCloseTimeout);
            clearTimeout(pointerAwayTimeout);
            pointerAwayTimeout = null;
            if (window.innerWidth <= 992) return;

            megaMenuOpenScrollY = window.scrollY || window.pageYOffset || 0;
            megaMenuContainer.classList.add('desktop-open');
            megaMenuTrigger.setAttribute('aria-expanded', 'true');
            clampMegaMenuPosition();
        }

        // Hover intent: open ~80ms, close ~180ms
        const onZoneMouseEnter = () => {
            if (window.innerWidth <= 992) return;
            clearTimeout(megaCloseTimeout);
            clearTimeout(pointerAwayTimeout);
            pointerAwayTimeout = null;
            if (!isMegaMenuOpen()) {
                clearTimeout(megaOpenTimeout);
                megaOpenTimeout = setTimeout(() => {
                    openMegaMenuDesktop();
                    isMegaMenuPinned = false;
                    isKeyboardPinned = false;
                }, 80);
            }
        };

        const onZoneMouseLeave = () => {
            if (window.innerWidth <= 992) return;
            clearTimeout(megaOpenTimeout);
            if (isKeyboardPinned) return; // Only keyboard pinning holds against mouseleave
            isMegaMenuPinned = false;
            clearTimeout(megaCloseTimeout);
            megaCloseTimeout = setTimeout(() => {
                closeMegaMenu({ restoreFocus: false });
            }, 180);
        };

        megaMenuTrigger.addEventListener('mouseenter', onZoneMouseEnter);
        megaMenuTrigger.addEventListener('mouseleave', onZoneMouseLeave);

        // Click interaction: mouse click on Categories navigates to categories.html and closes the menu (never pins open)
        megaMenuTrigger.addEventListener('click', (e) => {
            if (window.innerWidth <= 992) {
                if (e.target.tagName === 'A') return;
                e.preventDefault();
                megaMenuContainer.classList.toggle('mobile-open');
                const isOpen = megaMenuContainer.classList.contains('mobile-open');
                megaMenuTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            } else {
                if (e.target.closest('.mega-menu')) return;
                // Desktop mouse click: close menu and navigate to categories page
                closeMegaMenu({ restoreFocus: false });
                const catUrl = typeof window.adjustUrl === 'function' 
                    ? window.adjustUrl('categories.html') 
                    : (window.location.pathname.includes('/html/') ? 'categories.html' : 'html/categories.html');
                window.location.href = catUrl;
            }
        });

        // Keyboard interaction: pin only on Enter / Space / ArrowDown, close on Escape
        megaMenuTrigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                if (e.target === megaMenuTrigger) {
                    e.preventDefault();
                    if (window.innerWidth > 992) {
                        const isCurrentlyOpen = megaMenuContainer.classList.contains('desktop-open');
                        if (isCurrentlyOpen && isKeyboardPinned && e.key !== 'ArrowDown') {
                            closeMegaMenu({ restoreFocus: false });
                        } else {
                            openMegaMenuDesktop();
                            isMegaMenuPinned = true;
                            isKeyboardPinned = true;
                            const activeBtn = megaMenuContainer.querySelector('.mega-cat-item.active') || megaMenuContainer.querySelector('.mega-cat-item');
                            if (activeBtn) activeBtn.focus({ preventScroll: true });
                        }
                    } else {
                        megaMenuContainer.classList.toggle('mobile-open');
                        const isOpen = megaMenuContainer.classList.contains('mobile-open');
                        megaMenuTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                    }
                }
            } else if (e.key === 'Escape') {
                if (isMegaMenuOpen()) {
                    e.preventDefault();
                    const isFocusInsideMenu = megaMenuTrigger.contains(document.activeElement);
                    closeMegaMenu({ restoreFocus: isFocusInsideMenu });
                }
            }
        });

        // Tab out detection: close menu when focus moves outside megaMenuTrigger
        megaMenuTrigger.addEventListener('focusout', (e) => {
            if (!isMegaMenuOpen() || window.innerWidth <= 992) return;
            const nextTarget = e.relatedTarget;
            if (!nextTarget || !megaMenuTrigger.contains(nextTarget)) {
                closeMegaMenu({ restoreFocus: false });
            }
        });

        // Document click: do nothing if closed; when open, click outside closes without moving focus
        document.addEventListener('click', (e) => {
            if (!isMegaMenuOpen()) return;
            if (!megaMenuTrigger.contains(e.target)) {
                closeMegaMenu({ restoreFocus: false });
            }
        });

        // Safety nets: close on document mouseleave, blur, scroll > 80px, resize, and 300ms pointer away
        document.addEventListener('mouseleave', () => {
            if (!isKeyboardPinned && isMegaMenuOpen()) {
                closeMegaMenu({ restoreFocus: false });
            }
        });

        window.addEventListener('blur', () => {
            if (isMegaMenuOpen()) {
                closeMegaMenu({ restoreFocus: false });
            }
        });

        window.addEventListener('scroll', () => {
            if (isMegaMenuOpen() && window.innerWidth > 992) {
                const currentY = window.scrollY || window.pageYOffset || 0;
                if (Math.abs(currentY - megaMenuOpenScrollY) > 80) {
                    closeMegaMenu({ restoreFocus: false });
                }
            }
        }, { passive: true });

        window.addEventListener('resize', () => {
            if (window.innerWidth <= 992 && megaMenuContainer.classList.contains('desktop-open')) {
                closeMegaMenu({ restoreFocus: false });
            }
        });

        window.addEventListener('popstate', () => closeMegaMenu({ restoreFocus: false }));
        window.addEventListener('hashchange', () => closeMegaMenu({ restoreFocus: false }));

        document.addEventListener('mousemove', (e) => {
            if (!isMegaMenuOpen() || window.innerWidth <= 992 || isKeyboardPinned) {
                if (pointerAwayTimeout) {
                    clearTimeout(pointerAwayTimeout);
                    pointerAwayTimeout = null;
                }
                return;
            }

            const trigRect = megaMenuTrigger.getBoundingClientRect();
            const menuRect = megaMenuContainer.getBoundingClientRect();
            const inTrigger = (e.clientX >= trigRect.left && e.clientX <= trigRect.right && e.clientY >= trigRect.top && e.clientY <= trigRect.bottom);
            const inMenu = (e.clientX >= menuRect.left && e.clientX <= menuRect.right && e.clientY >= menuRect.top && e.clientY <= menuRect.bottom);

            if (!inTrigger && !inMenu) {
                if (!pointerAwayTimeout) {
                    pointerAwayTimeout = setTimeout(() => {
                        if (isMegaMenuOpen() && !isKeyboardPinned) {
                            closeMegaMenu({ restoreFocus: false });
                        }
                    }, 300);
                }
            } else {
                if (pointerAwayTimeout) {
                    clearTimeout(pointerAwayTimeout);
                    pointerAwayTimeout = null;
                }
            }
        });
    }

    // 4. Smarter Search (Fuzzy Matching, Recent, Trending)
    if (window.SriMartData && window.SriMartData.products && searchInput && searchForm && searchSuggestions) {
        
        function getEditDistance(a, b) {
            if (a.length === 0) return b.length;
            if (b.length === 0) return a.length;
            const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
            for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
            for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
            for (let i = 1; i <= a.length; i++) {
                for (let j = 1; j <= b.length; j++) {
                    const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j - 1] + cost
                    );
                }
            }
            return matrix[a.length][b.length];
        }

        function fuzzyMatch(text, query) {
            text = text.toLowerCase();
            query = query.toLowerCase();
            if (text.includes(query)) return true;
            
            const textWords = text.split(/\s+/);
            const queryWords = query.split(/\s+/);
            
            for (let qw of queryWords) {
                if (qw.length < 3) continue;
                for (let tw of textWords) {
                    if (getEditDistance(qw, tw) <= 1) return true;
                }
            }
            return false;
        }

        function saveRecentSearch(query) {
            let recents = window.AppStorage.getItem('srimart_recent_searches', []);
            recents = recents.filter(q => q.toLowerCase() !== query.toLowerCase());
            recents.unshift(query);
            if(recents.length > 5) recents.pop();
            window.AppStorage.setItem('srimart_recent_searches', recents);
        }

        function renderRecentAndTrending() {
            const recents = window.AppStorage.getItem('srimart_recent_searches', []);
            const trending = ["iPhone", "Sony Headphones", "Nike Shoes", "Smart TV"];
            
            let html = '';
            if (recents.length > 0) {
                html += `<div style="padding: 10px 15px;">
                            <div style="font-size:0.8rem; font-weight:600; color:var(--text-secondary); margin-bottom:10px; text-transform:uppercase;">Recent Searches</div>
                            <div style="display:flex; flex-wrap:wrap; gap:8px;">
                                ${recents.map(r => `<div class="search-chip" data-query="${escapeNavHtml(r)}"><i class="fas fa-history" style="margin-right:5px; font-size:0.8rem;"></i>${escapeNavHtml(r)}</div>`).join('')}
                            </div>
                         </div>`;
            }

            html += `<div style="padding: 10px 15px;">
                        <div style="font-size:0.8rem; font-weight:600; color:var(--text-secondary); margin-bottom:10px; text-transform:uppercase;">Trending Now</div>
                        <div style="display:flex; flex-wrap:wrap; gap:8px;">
                            ${trending.map(t => `<div class="search-chip" data-query="${t}"><i class="fas fa-chart-line" style="margin-right:5px; font-size:0.8rem;"></i>${t}</div>`).join('')}
                        </div>
                     </div>`;
                     
            searchSuggestions.innerHTML = html;
            searchSuggestions.style.display = 'block';
            closeOpenNavDropdowns(false);

            // Bind click to search chips
            searchSuggestions.querySelectorAll('.search-chip').forEach(chip => {
                chip.addEventListener('click', () => {
                    const q = chip.dataset.query;
                    searchInput.value = q;
                    searchInput.dispatchEvent(new Event('input'));
                });
            });
        }

        function renderSuggestions(matches, query) {
            if (matches.length === 0) {
                searchSuggestions.innerHTML = `<div class="suggestion-item">No products found for "${escapeNavHtml(query)}"</div>`;
            } else {
                const grouped = {};
                matches.forEach(p => {
                    if(!grouped[p.category]) grouped[p.category] = [];
                    grouped[p.category].push(p);
                });

                let html = '';
                const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                const regex = new RegExp(`(${escapedQuery})`, 'gi');

                for (const cat in grouped) {
                    html += `<div style="padding: 5px 15px; font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); background: var(--bg-hover, #f9f9f9); text-transform: uppercase;">In ${cat}</div>`;
                    html += grouped[cat].map(p => {
                        const highlightedName = p.name.replace(regex, '<strong style="color:var(--primary-color); font-weight:700;">$1</strong>');
                        return `
                            <div class="suggestion-item" data-id="${p.id}">
                                <img src="${(Array.isArray(p.images) && p.images[0]) ? p.images[0] : (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(p.name) : '')}" alt="${p.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('Image Unavailable');">
                                <div style="flex: 1;">
                                    <div style="font-size: 0.9rem; font-weight: 500; color: var(--text-primary);">${highlightedName}</div>
                                </div>
                                <div style="font-weight: 600; color: var(--text-primary);">${p.launchStatus === 'upcoming' || !p.price || p.price <= 0 ? '<span style="color:var(--primary-color); font-size:0.8rem;">Coming Soon</span>' : formatPrice(p.discountPrice)}</div>
                            </div>
                        `;
                    }).join('');
                }
                searchSuggestions.innerHTML = html;

                searchSuggestions.querySelectorAll('.suggestion-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const pid = item.dataset.id;
                        saveRecentSearch(query);
                        window.location.href = window.adjustUrl(`product-details.html?id=${pid}`);
                    });
                });
            }
        }

        searchInput.addEventListener('focus', (e) => {
            const query = e.target.value.trim();
            if (query.length === 0) {
                renderRecentAndTrending();
            }
        });

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            if (query.length > 0) {
                let matches = window.SriMartData.products.filter(p => 
                    fuzzyMatch(p.name, query) || 
                    fuzzyMatch(p.category, query) ||
                    fuzzyMatch(p.brand, query)
                );
                
                matches.sort((a, b) => {
                    const aExact = a.name.toLowerCase().includes(query.toLowerCase());
                    const bExact = b.name.toLowerCase().includes(query.toLowerCase());
                    return aExact === bExact ? 0 : aExact ? -1 : 1;
                });
                
                matches = matches.slice(0, 6);
                renderSuggestions(matches, query);
                searchSuggestions.style.display = 'block';
            } else {
                renderRecentAndTrending();
            }
        });

        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = searchInput.value.trim();
            if (query) {
                saveRecentSearch(query);
                window.location.href = window.adjustUrl(`products.html?search=${encodeURIComponent(query)}`);
            }
        });

        document.addEventListener('click', (e) => {
            if (!searchForm.contains(e.target) && !searchSuggestions.contains(e.target)) {
                searchSuggestions.style.display = 'none';
            }
        });

        // Voice Search implementation
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const voiceBtn = document.createElement('button');
            voiceBtn.type = 'button';
            voiceBtn.className = 'voice-search-btn';
            voiceBtn.id = 'voice-search-btn';
            voiceBtn.setAttribute('aria-label', 'Search by voice');
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            
            const submitBtn = searchForm.querySelector('.search-btn');
            if (submitBtn) {
                searchForm.insertBefore(voiceBtn, submitBtn);
            } else {
                searchForm.appendChild(voiceBtn);
            }

            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            voiceBtn.addEventListener('click', () => {
                if (voiceBtn.classList.contains('listening')) {
                    recognition.stop();
                } else {
                    recognition.start();
                }
            });

            recognition.onstart = () => {
                voiceBtn.classList.add('listening');
                searchInput.placeholder = 'Listening... Speak now';
                if (window.showToast) window.showToast('Voice listening active...', 'info');
            };

            recognition.onerror = (event) => {
                console.error('Speech recognition error', event);
                voiceBtn.classList.remove('listening');
                searchInput.placeholder = 'Search for products, brands and more';
                if (window.showToast) window.showToast('Voice recognition failed or no permission', 'error');
            };

            recognition.onend = () => {
                voiceBtn.classList.remove('listening');
                searchInput.placeholder = 'Search for products, brands and more';
            };

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                searchInput.value = transcript;
                saveRecentSearch(transcript);
                window.location.href = window.adjustUrl(`products.html?search=${encodeURIComponent(transcript)}`);
            };
        }
    }

    // --- Newsletter Signup ---
    if (searchForm) {
        const newsletterForm = document.getElementById('newsletter-form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const emailInput = document.getElementById('newsletter-email');
                const email = emailInput.value.trim();
                
                if (email) {
                    let subs = window.AppStorage.getItem('srimart_newsletter_subs', []);
                    if (!subs.includes(email)) {
                        subs.push(email);
                        window.AppStorage.setItem('srimart_newsletter_subs', subs);
                    }
                    
                    emailInput.value = '';
                    if (window.showToast) {
                        window.showToast('Thanks for subscribing!', 'success');
                    } else {
                        alert('Thanks for subscribing!');
                    }
                }
            });
        }
    }

    // Currency Toggle Injection removed to support INR exclusively

    // --- Voice Search ---
    const searchFormEl = document.getElementById('search-form');
    const searchInputEl = document.getElementById('search-input');
    if (searchFormEl && searchInputEl) {
        if (!document.getElementById('voice-search-btn')) {
            const micBtn = document.createElement('button');
            micBtn.type = 'button';
            micBtn.id = 'voice-search-btn';
            micBtn.className = 'voice-search-btn';
            micBtn.setAttribute('aria-label', 'Search by voice');
            micBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            
            const submitBtn = searchFormEl.querySelector('.search-btn');
            if (submitBtn) {
                searchFormEl.insertBefore(micBtn, submitBtn);
            } else {
                searchFormEl.appendChild(micBtn);
            }

            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                micBtn.addEventListener('click', () => {
                    if (window.showToast) {
                        window.showToast('Voice search is not supported in this browser.', 'error');
                    } else {
                        alert('Voice search is not supported in this browser.');
                    }
                });
            } else {
                const recognition = new SpeechRecognition();
                recognition.continuous = false;
                recognition.lang = 'en-IN';
                recognition.interimResults = false;
                
                let isListening = false;

                recognition.onstart = () => {
                    isListening = true;
                    micBtn.classList.add('listening');
                    micBtn.querySelector('i').className = 'fas fa-microphone-alt text-danger';
                    if (window.showToast) showToast('Listening... Speak now.', 'info');
                };

                recognition.onend = () => {
                    isListening = false;
                    micBtn.classList.remove('listening');
                    micBtn.querySelector('i').className = 'fas fa-microphone';
                };

                recognition.onerror = (event) => {
                    console.error('Speech recognition error', event.error);
                    if (window.showToast) {
                        if (event.error === 'not-allowed') {
                            window.showToast('Microphone access denied. Please enable permission.', 'error');
                        } else {
                            window.showToast('Speech recognition error: ' + event.error, 'error');
                        }
                    }
                };

                recognition.onresult = (event) => {
                    const transcript = event.results[0][0].transcript;
                    searchInputEl.value = transcript;
                    searchInputEl.dispatchEvent(new Event('input'));
                    if (window.showToast) window.showToast(`Searching for "${transcript}"`, 'success');
                    setTimeout(() => {
                        searchFormEl.dispatchEvent(new Event('submit'));
                    }, 800);
                };

                micBtn.addEventListener('click', () => {
                    if (isListening) {
                        recognition.stop();
                    } else {
                        recognition.start();
                    }
                });
            }
        }
    }

    // --- Offline Detection Banner ---
    function updateOnlineStatus() {
        const offlineBannerId = 'offline-banner';
        let banner = document.getElementById(offlineBannerId);
        
        if (!navigator.onLine) {
            if (!banner) {
                banner = document.createElement('div');
                banner.id = offlineBannerId;
                banner.className = 'offline-banner';
                banner.innerHTML = '<i class="fas fa-triangle-exclamation"></i> You are offline — showing cached content';
                document.body.insertBefore(banner, document.body.firstChild);
            }
        } else {
            if (banner) {
                banner.remove();
            }
        }
    }
    
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();

    // --- Global Shared Store Functions ---
    window.notifyProduct = function(id) {
        let notifications = getItem('srimart_notifications', []);
        if (!notifications.includes(id)) {
            notifications.push(id);
            setItem('srimart_notifications', notifications);
        }
        const prod = window.SriMartData && window.SriMartData.products ? window.SriMartData.products.find(p => p.id === id) : null;
        const name = prod ? prod.name : 'product';
        if (window.showToast) {
            window.showToast(`We'll notify you when ${name} launches!`, 'info');
        } else {
            alert(`We'll notify you when ${name} launches!`);
        }
    };

    window.addToCart = function(id) {
        const catalogList = (typeof getLiveCatalogProducts === 'function')
            ? getLiveCatalogProducts()
            : (window.SriMartData && window.SriMartData.products ? window.SriMartData.products : []);
        const prod = catalogList.find(p => p && p.id === id) || null;
        if (!prod) {
            if (window.showToast) showToast('Product is unavailable.', 'error');
            return;
        }
        const isUp = (typeof isProductUpcoming === 'function')
            ? isProductUpcoming(prod)
            : (prod.launchStatus === 'upcoming' || !prod.price || prod.price <= 0);
        if (isUp) {
            window.notifyProduct(id);
            return;
        }

        const availableStock = Math.max(0, Number(prod.stock) || 0);
        if (availableStock <= 0) {
            if (window.showToast) showToast(`${prod.name} is currently out of stock.`, 'error');
            return;
        }

        let cart = getCart();
        const existing = cart.find(item => item.id === id);
        
        let el = window.event ? (window.event.currentTarget || window.event.target) : null;
        let btn = el && el.closest ? el.closest('button') : el;
        const maxAllowed = Math.min(10, availableStock);

        if (existing) {
            if (existing.quantity >= maxAllowed) {
                const limitMsg = existing.quantity >= availableStock
                    ? `Only ${availableStock} left in stock for ${prod.name}.`
                    : 'Maximum quantity reached';
                if (window.showToast) showToast(limitMsg, 'error');
                if (btn) {
                    btn.classList.remove('shake');
                    void btn.offsetWidth;
                    btn.classList.add('shake');
                }
                return;
            }
            existing.quantity += 1;
        } else {
            cart.push({ id, quantity: 1 });
        }
        setCart(cart);
        const toastCartHref = window.adjustUrl ? window.adjustUrl('cart.html') : 'cart.html';
        if (window.showToast) showToast(`Added to cart! <a href="${toastCartHref}" class="toast-cart-btn">View Cart</a>`);
        else alert('Added to cart');
        
        // Announce
        if (prod) {
            announce(`Added ${prod.name} to cart. Cart now has ${cart.reduce((sum, item) => sum + item.quantity, 0)} items.`);
        }

        // Trigger tactile badge pop animation across all responsive viewports
        const badges = document.querySelectorAll('.cart-badge, .bottom-cart-badge, .mini-cart-badge, #mobile-header-cart-badge');
        badges.forEach(b => {
            b.classList.remove('badge-pop');
            void b.offsetWidth;
            b.classList.add('badge-pop');
        });
    };

    window.toggleWishlist = function(id, btn) {
        const activeUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
        if (!activeUser) {
            notifyUser('Please log in to save items', 'info');
            const redir = encodeURIComponent(getCurrentPageRedirectTarget());
            const msg = encodeURIComponent('Please log in to save items');
            const loginTarget = window.adjustUrl
                ? window.adjustUrl(`login.html?redirect=${redir}&msg=${msg}`)
                : `login.html?redirect=${redir}&msg=${msg}`;
            setTimeout(() => {
                window.location.href = loginTarget;
            }, 450);
            return false;
        }

        if (isAdminUser(activeUser)) {
            notifyUser('Wishlist is only available for customer accounts.', 'info');
            return false;
        }

        if (btn) {
            btn.classList.toggle('active');
            btn.classList.remove('heart-pulse');
            void btn.offsetWidth;
            btn.classList.add('heart-pulse');
            
            const icon = btn.querySelector('i');
            if (icon) {
                if (btn.classList.contains('active')) {
                    icon.className = 'fas fa-heart';
                    icon.style.color = '#e91e63';
                } else {
                    icon.className = 'far fa-heart';
                    icon.style.color = '';
                }
            }
        }
        
        if (typeof getWishlist !== 'function' || typeof setWishlist !== 'function') return;
        let wishlist = getWishlist();
        const index = wishlist.indexOf(id);
        if (index > -1) {
            wishlist.splice(index, 1);
            notifyUser('Removed from wishlist', 'info');
            const prod = window.SriMartData && window.SriMartData.products
                ? window.SriMartData.products.find(p => p.id === id)
                : null;
            if (prod) announce(`Removed ${prod.name} from wishlist.`);
        } else {
            wishlist.push(id);
            notifyUser('Added to wishlist!', 'success');
            const prod = window.SriMartData && window.SriMartData.products
                ? window.SriMartData.products.find(p => p.id === id)
                : null;
            if (prod) announce(`Added ${prod.name} to wishlist.`);
        }
        setWishlist(wishlist);
        return true;
    };

    // Single authoritative delegation so .wishlist-btn on all pages route through toggleWishlist
    document.addEventListener('click', (e) => {
        const wBtn = e.target.closest ? e.target.closest('.wishlist-btn') : null;
        if (!wBtn) return;
        if (e.__wishlistHandled) return;
        e.__wishlistHandled = true;
        const card = wBtn.closest('.product-card');
        const pid = card ? card.dataset.id : (wBtn.dataset ? wBtn.dataset.id : '');
        if (!pid) return;
        e.preventDefault();
        e.stopPropagation();
        window.toggleWishlist(pid, wBtn);
    });

    // Display redirect message toast if present in URL
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const urlMsg = urlParams.get('msg');
        if (urlMsg) {
            setTimeout(() => {
                notifyUser(urlMsg, 'info');
            }, 300);
        }
    } catch (e) {}

    // Initialize Chat Widget
    if (typeof initChatWidget === 'function') {
        initChatWidget();
    }
}

// Ensure navbar and mobile bottom nav initialize reliably across all pages
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavbar);
} else {
    initNavbar();
}
