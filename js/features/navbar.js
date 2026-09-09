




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

document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    
    // Hide global loader if exists
    const loader = document.getElementById('global-loader');
    if (loader) {
        setTimeout(() => { loader.classList.add('hidden'); }, 300);
    }

    const hamburger = document.getElementById('hamburger-menu');
    const closeMenu = document.getElementById('close-menu');
    const navLinks = document.getElementById('nav-links');
    const searchInput = document.getElementById('search-input');
    const searchForm = document.getElementById('search-form');
    const searchSuggestions = document.getElementById('search-suggestions');
    const cartBadge = document.getElementById('cart-badge');

    // Create backdrop element dynamically for mobile menu overlay
    const menuBackdrop = document.createElement('div');
    menuBackdrop.className = 'menu-backdrop';
    document.body.appendChild(menuBackdrop);

    // --- Dynamic Mobile UI Enhancements ---
    
    // 1. Top Mobile Profile & Cart Icon
    const headerContainer = document.querySelector('.header-container');
    if (headerContainer && !document.getElementById('mobile-profile-wrap')) {
        const profileWrap = document.createElement('div');
        profileWrap.id = 'mobile-profile-wrap';
        profileWrap.className = 'mobile-profile-container mobile-only';
        
        const currentUser = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
        const targetPage = window.adjustUrl ? window.adjustUrl(currentUser ? 'profile.html' : 'login.html') : (currentUser ? 'profile.html' : 'login.html');
        
        profileWrap.innerHTML = `
            <a href="${targetPage}" class="mobile-profile-btn" aria-label="Profile">
                <i class="fas fa-user-circle"></i>
            </a>
        `;
        
        const logoContainer = headerContainer.querySelector('.logo-container');
        if (logoContainer) {
            logoContainer.parentNode.insertBefore(profileWrap, logoContainer.nextSibling);
        } else {
            headerContainer.appendChild(profileWrap);
        }
    }

    // 2. Fixed Mobile Bottom Navigation Bar
    if (!document.getElementById('mobile-bottom-navbar')) {
        const bottomNav = document.createElement('div');
        bottomNav.id = 'mobile-bottom-navbar';
        bottomNav.className = 'mobile-bottom-nav mobile-only';
        
        const pathname = window.location.pathname.toLowerCase();
        const isHome = pathname.endsWith('index.html') || pathname.endsWith('/') || pathname === '';
        const isCategories = pathname.includes('categories.html') || pathname.includes('/categories') || pathname.includes('category.html') || pathname.includes('/category');
        const isCart = pathname.includes('cart.html') || pathname.includes('/cart');
        const isWishlist = pathname.includes('wishlist.html') || pathname.includes('/wishlist');
        const isProfile = pathname.includes('profile.html') || pathname.includes('/profile');
        
        const homeUrl = window.adjustUrl ? window.adjustUrl('index.html') : 'index.html';
        const categoriesUrl = window.adjustUrl ? window.adjustUrl('categories.html') : 'categories.html';
        const cartUrl = window.adjustUrl ? window.adjustUrl('cart.html') : 'cart.html';
        const wishlistUrl = window.adjustUrl ? window.adjustUrl('wishlist.html') : 'wishlist.html';
        
        bottomNav.innerHTML = `
            <a href="${homeUrl}" class="mobile-bottom-item ${isHome ? 'active' : ''}" id="btn-bottom-home">
                <i class="fas fa-home"></i>
                <span>Home</span>
            </a>
            <a href="${categoriesUrl}" class="mobile-bottom-item ${isCategories ? 'active' : ''}" id="btn-bottom-categories">
                <i class="fas fa-layer-group"></i>
                <span>Categories</span>
            </a>
            <a href="${cartUrl}" class="mobile-bottom-item ${isCart ? 'active' : ''}" id="btn-bottom-cart">
                <div style="position: relative;">
                    <i class="fas fa-shopping-cart"></i>
                    <span class="cart-badge bottom-cart-badge" id="bottom-cart-badge">0</span>
                </div>
                <span>Cart</span>
            </a>
            <a href="${wishlistUrl}" class="mobile-bottom-item ${isWishlist ? 'active' : ''}" id="btn-bottom-wishlist">
                <i class="fas fa-heart"></i>
                <span>Wishlist</span>
            </a>
        `;
        document.body.appendChild(bottomNav);
        
        const updateBottomCartBadge = () => {
            const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
            
            const cartBadgeEl = document.getElementById('bottom-cart-badge');
            if (cartBadgeEl) {
                cartBadgeEl.textContent = count;
            }
            
            const headerCartBadgeEl = document.getElementById('mobile-header-cart-badge');
            if (headerCartBadgeEl) {
                headerCartBadgeEl.textContent = count;
                headerCartBadgeEl.style.display = count > 0 ? 'flex' : 'none';
            }
        };
        
        updateBottomCartBadge();
        
        if (typeof subscribe === 'function') {
            subscribe('cart', (newCart) => {
                const count = newCart.reduce((sum, item) => sum + item.quantity, 0);
                
                const cartBadgeEl = document.getElementById('bottom-cart-badge');
                if (cartBadgeEl) {
                    cartBadgeEl.textContent = count;
                }
                
                const headerCartBadgeEl = document.getElementById('mobile-header-cart-badge');
                if (headerCartBadgeEl) {
                    headerCartBadgeEl.textContent = count;
                    headerCartBadgeEl.style.display = count > 0 ? 'flex' : 'none';
                }
            });
        }
    }

    // 3. Customized Sidebar Options Drawer
    if (navLinks && !document.getElementById('drawer-profile-header')) {
        const drawerHeader = document.createElement('div');
        drawerHeader.id = 'drawer-profile-header';
        drawerHeader.className = 'drawer-header mobile-only';
        
        const currentUser = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
        const welcomeName = currentUser ? currentUser.name : 'Sign In / Register';
        const welcomeLink = window.adjustUrl ? window.adjustUrl(currentUser ? 'profile.html' : 'login.html') : (currentUser ? 'profile.html' : 'login.html');
        
        drawerHeader.innerHTML = `
            <div class="drawer-user-info">
                <i class="fas fa-user-circle drawer-avatar"></i>
                <div>
                    <span class="drawer-welcome">Welcome!</span>
                    <a href="${welcomeLink}" class="drawer-username">${welcomeName}</a>
                </div>
            </div>
        `;
        
        navLinks.insertBefore(drawerHeader, navLinks.firstChild);
        
        const menuItemsWrap = document.createElement('div');
        menuItemsWrap.className = 'drawer-menu-items mobile-only';
        
        const links = [
            { name: 'Home', icon: 'fas fa-home', href: 'index.html' },
            { name: 'All Categories', icon: 'fas fa-layer-group', href: 'categories.html' },
            { name: 'Cart', icon: 'fas fa-shopping-cart', href: 'cart.html' },
            { name: 'Wishlist', icon: 'fas fa-heart', href: 'wishlist.html' },
            { name: 'Profile', icon: 'fas fa-user', href: 'profile.html' }
        ];
        
        const pathname = window.location.pathname.toLowerCase();
        links.forEach(l => {
            const pageName = l.href.replace('.html', '');
            const isActive = pathname.includes(l.href) || pathname.includes(`/${pageName}`);
            const a = document.createElement('a');
            a.href = window.adjustUrl ? window.adjustUrl(l.href) : l.href;
            a.className = `nav-item ${isActive ? 'active' : ''}`;
            a.innerHTML = `<i class="${l.icon}"></i><span>${l.name}</span>`;
            menuItemsWrap.appendChild(a);
        });
        
        const themeSwitchItem = document.createElement('div');
        themeSwitchItem.className = 'nav-item';
        themeSwitchItem.style.cursor = 'pointer';
        themeSwitchItem.innerHTML = `<i class="fas fa-adjust"></i><span>Toggle Theme</span>`;
        themeSwitchItem.addEventListener('click', () => {
            const mainToggle = document.getElementById('theme-toggle');
            if (mainToggle) mainToggle.click();
        });
        menuItemsWrap.appendChild(themeSwitchItem);
        
        navLinks.appendChild(menuItemsWrap);

        // Ensure only ONE single "Categories" link exists in desktop navbar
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
            
            const navLogin = document.getElementById('nav-login');
            if (navLogin && navLogin.parentNode === navLinks) {
                navLinks.insertBefore(deskCat, navLogin);
            } else {
                navLinks.insertBefore(deskCat, navLinks.firstChild);
            }
        }
    }

    // 1. Sticky Header Shrink
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('shrink');
        } else {
            header.classList.remove('shrink');
        }
    });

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

    // 2. Mobile Menu Toggle
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.add('active');
            menuBackdrop.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    const closeNavMenu = () => {
        if (navLinks) navLinks.classList.remove('active');
        menuBackdrop.classList.remove('active');
        document.body.style.overflow = '';
    };

    if (closeMenu) {
        closeMenu.addEventListener('click', closeNavMenu);
    }
    menuBackdrop.addEventListener('click', closeNavMenu);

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
    subscribe('cart', updateCartBadge);
    // Trigger initial run
    updateCartBadge(getCart());



    // --- Phase 2: Mega Menu & Secondary Nav Population ---
    const megaMenuContainer = document.getElementById('mega-menu');
    const secondaryNavContainer = document.getElementById('secondary-category-list');

    if (window.SriMartData && window.SriMartData.categories) {
        let megaMenuHtml = '';
        let secNavHtml = '';

        window.SriMartData.categories.forEach(cat => {
            const catUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}`) : `category.html?category=${encodeURIComponent(cat.name)}`;
            // Mega menu group
            let subLinksHtml = cat.subcategories.map(sub => {
                const subUrl = window.adjustUrl ? window.adjustUrl(`category.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`) : `category.html?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`;
                return `<a href="${subUrl}" class="mega-menu-link">${sub}</a>`;
            }).join('');
            
            megaMenuHtml += `
                <div class="mega-menu-group">
                    <h4><i class="${cat.icon}"></i> <a href="${catUrl}" style="color: inherit;">${cat.name}</a></h4>
                    ${subLinksHtml}
                </div>
            `;

            // Secondary nav link
            secNavHtml += `
                <a href="${catUrl}" class="secondary-nav-item">
                    <i class="${cat.icon}" style="margin-right: 5px;"></i>${cat.name}
                </a>
            `;
        });

        if (megaMenuContainer) megaMenuContainer.innerHTML = megaMenuHtml;
        if (secondaryNavContainer) secondaryNavContainer.innerHTML = secNavHtml;
    }

    // --- Phase 2: Mega Menu Mobile/Keyboard Interactions ---
    const megaMenuTrigger = document.getElementById('mega-menu-trigger');

    if (megaMenuTrigger) {
        megaMenuTrigger.addEventListener('click', (e) => {
            if (window.innerWidth <= 992) {
                if (e.target.tagName === 'A') return;
                
                megaMenuContainer.classList.toggle('mobile-open');
                e.preventDefault();
            }
        });

        megaMenuTrigger.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                megaMenuTrigger.blur();
                megaMenuContainer.classList.remove('mobile-open');
            }
        });
    }

    document.addEventListener('click', (e) => {
        if (megaMenuTrigger && !megaMenuTrigger.contains(e.target) && window.innerWidth <= 992) {
            megaMenuContainer.classList.remove('mobile-open');
        }
    });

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
                                ${recents.map(r => `<div class="search-chip" data-query="${r}"><i class="fas fa-history" style="margin-right:5px; font-size:0.8rem;"></i>${r}</div>`).join('')}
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
                searchSuggestions.innerHTML = `<div class="suggestion-item">No products found for "${query}"</div>`;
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
                                <img src="${p.images[0]}" alt="${p.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/500x500/eeeeee/878787?text=Image+Unavailable';">
                                <div style="flex: 1;">
                                    <div style="font-size: 0.9rem; font-weight: 500; color: var(--text-primary);">${highlightedName}</div>
                                </div>
                                <div style="font-weight: 600; color: var(--text-primary);">${formatPrice(p.discountPrice)}</div>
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

    // --- Phase 3: Back Navigation Injection ---
    function injectBackButton() {
        const path = window.location.pathname;
        const page = path.split('/').pop();
        const innerPages = ['product-details.html', 'cart.html', 'checkout.html', 'wishlist.html', 'orders.html', 'profile.html', 'products.html'];
        
        if (innerPages.some(p => page.includes(p))) {
            let fallbackUrl = 'index.html';
            if (page.includes('product-details.html')) fallbackUrl = 'products.html';
            else if (page.includes('checkout.html')) fallbackUrl = 'cart.html';
            
            setTimeout(() => {
                const logoContainer = document.querySelector('.logo-container');
                if (logoContainer && !document.querySelector('.top-left-back-btn')) {
                    const backBtn = document.createElement('button');
                    backBtn.className = 'top-left-back-btn';
                    backBtn.innerHTML = '<i class="fas fa-arrow-left"></i>';
                    backBtn.style.cssText = 'background:none; border:none; color:var(--text-light); font-size:1.2rem; cursor:pointer; margin-right:10px; display:flex; align-items:center;';
                    backBtn.onclick = () => {
                        if(window.history.length > 1 && document.referrer.includes(window.location.host)) {
                            history.back();
                        } else {
                            window.location.href = window.adjustUrl(fallbackUrl);
                        }
                    };
                    logoContainer.insertBefore(backBtn, logoContainer.firstChild);
                }
                const oldBack = document.querySelector('.back-nav-container');
                if (oldBack) oldBack.remove();
            }, 100);
        }
    }
    injectBackButton();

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
                banner.innerHTML = '<i class="fas fa-wifi-slash"></i> You are offline — showing cached content';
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
    window.addToCart = function(id) {
        let cart = getCart();
        const existing = cart.find(item => item.id === id);
        
        let el = window.event ? (window.event.currentTarget || window.event.target) : null;
        let btn = el && el.closest ? el.closest('button') : el;

        if (existing) {
            if (existing.quantity >= 10) {
                if(window.showToast) showToast('Maximum quantity reached', 'error');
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
        if(window.showToast) showToast('Added to cart! <a href="cart.html" class="toast-cart-btn">View Cart</a>');
        else alert('Added to cart');
        
        // Announce
        const prod = window.SriMartData.products.find(p => p.id === id);
        if (prod) {
            announce(`Added ${prod.name} to cart. Cart now has ${cart.reduce((sum, item) => sum + item.quantity, 0)} items.`);
        }

        // Trigger tactile badge pop animation across all responsive viewports
        const badges = document.querySelectorAll('.cart-badge, .bottom-cart-badge, .mini-cart-badge');
        badges.forEach(b => {
            b.classList.remove('badge-pop');
            void b.offsetWidth;
            b.classList.add('badge-pop');
        });
    };

    window.toggleWishlist = function(id, btn) {
        if(btn) {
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
        
        let wishlist = getWishlist();
        const index = wishlist.indexOf(id);
        if(index > -1) {
            wishlist.splice(index, 1);
            if(window.showToast) showToast('Removed from wishlist');
            const prod = window.SriMartData.products.find(p => p.id === id);
            if (prod) announce(`Removed ${prod.name} from wishlist.`);
        } else {
            wishlist.push(id);
            if(window.showToast) showToast('Added to wishlist!');
            const prod = window.SriMartData.products.find(p => p.id === id);
            if (prod) announce(`Added ${prod.name} to wishlist.`);
        }
        setWishlist(wishlist);
    };

    // Initialize Chat Widget
    initChatWidget();
});
