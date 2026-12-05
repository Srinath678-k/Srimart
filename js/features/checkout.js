document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Blocked & Auth Guards ---
    let user = null;
    if (typeof enforceActiveUserSession === 'function') {
        user = enforceActiveUserSession({ redirectToLogin: true });
        if (!user) return;
    } else {
        user = getCurrentUser();
        if (!user) {
            window.location.href = window.adjustUrl('login.html');
            return;
        }
    }

    function getProductsCatalog() {
        if (typeof getLiveCatalogProducts === 'function') {
            return getLiveCatalogProducts();
        }
        return window.SriMartData ? window.SriMartData.products : [];
    }

    function isUpcomingItem(prod) {
        if (typeof isProductUpcoming === 'function') return isProductUpcoming(prod);
        return !!(prod && (prod.launchStatus === 'upcoming' || !prod.price || prod.price <= 0));
    }

    const checkoutMode = (new URLSearchParams(window.location.search).get('mode') || '').toLowerCase();
    const isBuyNowMode = checkoutMode === 'buynow' || checkoutMode === 'buy_now';
    function getActiveSourceItems() {
        if (isBuyNowMode) {
            let buyNowItems = getItem('srimart_buy_now', []);
            if ((!Array.isArray(buyNowItems) || buyNowItems.length === 0) && typeof sessionStorage !== 'undefined') {
                try {
                    const pending = sessionStorage.getItem('srimart_pending_buy_now');
                    if (pending) {
                        buyNowItems = JSON.parse(pending);
                        sessionStorage.removeItem('srimart_pending_buy_now');
                        setItem('srimart_buy_now', buyNowItems);
                    }
                } catch (e) {}
            }
            return buyNowItems;
        }
        return getCart();
    }

    let cart = getActiveSourceItems();
    if (!Array.isArray(cart) || cart.length === 0) {
        const emptyMsg = 'Your cart is empty. Add items before checking out.';
        try { sessionStorage.setItem('srimart_cart_toast', emptyMsg); } catch (e) {}
        if (window.showToast) window.showToast(emptyMsg, 'error');
        window.location.href = window.adjustUrl('cart.html');
        return;
    }

    // Remove legacy untrusted totals cache if present
    try { sessionStorage.removeItem('srimart_last_totals'); } catch (e) {}

    // --- 2. Checkout Options (NO monetary values read from sessionStorage) ---
    function readCheckoutOptions() {
        let couponCode = '';
        let giftWrap = false;
        try {
            const raw = sessionStorage.getItem('srimart_checkout_options');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    couponCode = String(parsed.couponCode || '').trim().toUpperCase();
                    giftWrap = !!parsed.giftWrap;
                }
            }
        } catch (e) {}
        if (!couponCode) {
            couponCode = String(getItem('srimart_applied_coupon', '') || '').trim().toUpperCase();
        }
        return { couponCode, giftWrap };
    }

    function writeCheckoutOptions(couponCode, giftWrap) {
        try {
            sessionStorage.setItem('srimart_checkout_options', JSON.stringify({
                couponCode: String(couponCode || '').trim().toUpperCase(),
                giftWrap: !!giftWrap
            }));
        } catch (e) {}
    }

    const initialOpts = readCheckoutOptions();
    let activeCouponCode = initialOpts.couponCode;
    const hasGiftWrap = initialOpts.giftWrap;
    let couponDropNoticeShown = false;

    // --- 3. Step State Management (Strict, Cannot Skip) ---
    const steps = {
        delivery: { card: document.getElementById('step-delivery'), header: document.getElementById('header-step-delivery') },
        payment: { card: document.getElementById('step-payment'), header: document.getElementById('header-step-payment') },
        review: { card: document.getElementById('step-review'), header: document.getElementById('header-step-review') }
    };

    const stepperPills = {
        delivery: document.getElementById('stepper-step-1'),
        payment: document.getElementById('stepper-step-2'),
        review: document.getElementById('stepper-step-3')
    };

    const announcerEl = document.getElementById('checkout-aria-announcer');
    const mobileActionText = document.getElementById('mobile-bar-action-text');

    let stepDeliveryValid = false;
    let stepPaymentValid = false;
    let validatedDeliveryAddress = null;
    let selectedShippingSpeed = 'standard';
    let stockBlocked = false;

    // Duplicate-order protection state
    let pendingOrderToken = '';
    const consumedTokens = new Set();
    let orderInFlight = false;
    let orderPlaced = false;

    function updateStepperUi(activeStepName) {
        const stepOrder = ['delivery', 'payment', 'review'];
        const activeIdx = stepOrder.indexOf(activeStepName);

        stepOrder.forEach((name, idx) => {
            const pill = stepperPills[name];
            if (!pill) return;
            pill.classList.remove('active', 'completed');
            if (typeof pill.removeAttribute === 'function') pill.removeAttribute('aria-current');

            if (name === activeStepName) {
                pill.classList.add('active');
                if (typeof pill.setAttribute === 'function') pill.setAttribute('aria-current', 'step');
            } else if (idx < activeIdx) {
                pill.classList.add('completed');
            }
        });

        // Update mobile bottom action button text
        if (mobileActionText) {
            if (activeStepName === 'delivery') mobileActionText.textContent = 'Continue to Payment';
            else if (activeStepName === 'payment') mobileActionText.textContent = 'Continue to Review';
            else if (activeStepName === 'review') mobileActionText.textContent = 'Place Order';
        }

        // Announce to screen readers
        if (announcerEl) {
            const labelMap = {
                delivery: 'Step 1: Delivery Address',
                payment: 'Step 2: Payment Options',
                review: 'Step 3: Order Review & Confirmation'
            };
            announcerEl.textContent = labelMap[activeStepName] || activeStepName;
        }
    }

    function refreshStepLocks() {
        if (steps.payment.card) {
            steps.payment.card.classList.toggle('locked', !stepDeliveryValid);
            if (!stepDeliveryValid) steps.payment.card.classList.remove('completed');
        }
        if (steps.review.card) {
            steps.review.card.classList.toggle('locked', !(stepDeliveryValid && stepPaymentValid));
            if (!(stepDeliveryValid && stepPaymentValid)) steps.review.card.classList.remove('completed');
        }
    }

    function setActiveStep(stepName) {
        if (stepName === 'payment' && (!stepDeliveryValid || stockBlocked)) return;
        if (stepName === 'review' && (!stepDeliveryValid || !stepPaymentValid || stockBlocked)) return;

        Object.keys(steps).forEach(name => {
            const s = steps[name];
            if (s.card) {
                s.card.classList.remove('active');
            }
            if (s.header && typeof s.header.setAttribute === 'function') {
                s.header.setAttribute('aria-expanded', String(name === stepName));
            }
        });
        if (steps[stepName] && steps[stepName].card) {
            steps[stepName].card.classList.add('active');
        }
        updateStepperUi(stepName);
        refreshStepLocks();
    }

    function markCompleted(stepName) {
        if (steps[stepName] && steps[stepName].card) {
            steps[stepName].card.classList.add('completed');
        }
    }

    function invalidateReviewStep() {
        stepPaymentValid = false;
        pendingOrderToken = '';
        if (steps.payment.card) steps.payment.card.classList.remove('completed');
        if (steps.review.card) steps.review.card.classList.remove('active', 'completed');
        refreshStepLocks();
    }

    function invalidateDeliveryAndDownstream() {
        stepDeliveryValid = false;
        validatedDeliveryAddress = null;
        if (steps.delivery.card) steps.delivery.card.classList.remove('completed');
        invalidateReviewStep();
    }

    if (steps.delivery.header) {
        steps.delivery.header.addEventListener('click', () => {
            if (!orderPlaced) setActiveStep('delivery');
        });
        steps.delivery.header.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!orderPlaced) setActiveStep('delivery');
            }
        });
    }
    if (steps.payment.header) {
        steps.payment.header.addEventListener('click', () => {
            if (!orderPlaced && stepDeliveryValid && !stockBlocked) {
                setActiveStep('payment');
            } else if (!stepDeliveryValid && window.showToast) {
                window.showToast('Please complete Delivery Address first.', 'error');
            }
        });
        steps.payment.header.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!orderPlaced && stepDeliveryValid && !stockBlocked) {
                    setActiveStep('payment');
                }
            }
        });
    }
    if (steps.review.header) {
        steps.review.header.addEventListener('click', () => {
            if (!orderPlaced && stepDeliveryValid && stepPaymentValid && !stockBlocked) {
                setActiveStep('review');
            } else if (window.showToast) {
                window.showToast('Please complete delivery and payment steps first.', 'error');
            }
        });
        steps.review.header.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!orderPlaced && stepDeliveryValid && stepPaymentValid && !stockBlocked) {
                    setActiveStep('review');
                }
            }
        });
    }

    // Stepper pills click navigation
    if (stepperPills.delivery) {
        stepperPills.delivery.addEventListener('click', () => {
            if (!orderPlaced) setActiveStep('delivery');
        });
    }
    if (stepperPills.payment) {
        stepperPills.payment.addEventListener('click', () => {
            if (!orderPlaced && stepDeliveryValid && !stockBlocked) setActiveStep('payment');
        });
    }
    if (stepperPills.review) {
        stepperPills.review.addEventListener('click', () => {
            if (!orderPlaced && stepDeliveryValid && stepPaymentValid && !stockBlocked) setActiveStep('review');
        });
    }

    // --- 4. Live Stock & Catalog Verification ---
    const stockAlertEl = document.getElementById('checkout-stock-alert');
    function validateCheckoutStock(currentCart) {
        const productsData = getProductsCatalog();
        const issues = [];

        (currentCart || []).forEach(item => {
            const prod = productsData.find(p => p && p.id === item.id);
            if (!prod) {
                issues.push(`An item in your cart (${item.id}) is no longer available.`);
                return;
            }
            if (isUpcomingItem(prod)) {
                issues.push(`${prod.name} is an upcoming launch and cannot be ordered yet.`);
                return;
            }
            const avail = Math.max(0, Number(prod.stock) || 0);
            if (avail <= 0) {
                issues.push(`${prod.name} is currently out of stock.`);
            } else if (item.quantity > avail) {
                issues.push(`Only ${avail} unit(s) of ${prod.name} available in stock (requested ${item.quantity}).`);
            }
        });

        stockBlocked = issues.length > 0;
        const payBtn = document.getElementById('place-order-btn');
        if (payBtn && !orderInFlight && !orderPlaced) {
            payBtn.disabled = stockBlocked;
        }
        const deliverBtn = document.getElementById('deliver-here-btn');
        if (deliverBtn) deliverBtn.disabled = stockBlocked;

        if (stockAlertEl) {
            if (stockBlocked) {
                stockAlertEl.classList.remove('hidden');
                stockAlertEl.innerHTML = `
                    <div style="font-weight:700; margin-bottom:6px;"><i class="fas fa-exclamation-triangle"></i> Cannot proceed with checkout</div>
                    <ul style="margin:0 0 8px 18px; padding:0;">${issues.map(msg => `<li>${escapeHtml(msg)}</li>`).join('')}</ul>
                    <a href="cart.html" style="font-weight:700; color:var(--primary-color); text-decoration:underline;">Return to Cart to update items</a>
                `;
            } else {
                stockAlertEl.classList.add('hidden');
                stockAlertEl.innerHTML = '';
            }
        }
        return { valid: !stockBlocked, issues };
    }

    // --- 5. Saved Addresses & Real Address Validation ---
    const savedAddressesContainer = document.getElementById('saved-addresses-container');
    const savedAddressesList = document.getElementById('saved-addresses-list');
    const deliveryForm = document.getElementById('delivery-form');
    const saveAddressCheckbox = document.getElementById('save-address-checkbox');
    const saveAddressLabelInput = document.getElementById('save-address-label');

    let cityUserEdited = false;
    let stateUserEdited = false;

    const cityInputEl = document.getElementById('city');
    const stateInputEl = document.getElementById('state');
    if (cityInputEl) cityInputEl.addEventListener('input', () => { cityUserEdited = true; });
    if (stateInputEl) stateInputEl.addEventListener('input', () => { stateUserEdited = true; });

    // Address Type Chips
    document.querySelectorAll('.address-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.address-chip').forEach(c => {
                c.classList.remove('active');
                if (typeof c.setAttribute === 'function') c.setAttribute('aria-pressed', 'false');
            });
            chip.classList.add('active');
            if (typeof chip.setAttribute === 'function') chip.setAttribute('aria-pressed', 'true');
            const type = chip.dataset.type || 'Home';
            if (saveAddressLabelInput) {
                saveAddressLabelInput.value = type;
            }
        });
    });

    if (saveAddressCheckbox && saveAddressLabelInput) {
        saveAddressCheckbox.addEventListener('change', () => {
            saveAddressLabelInput.classList.toggle('hidden', !saveAddressCheckbox.checked);
        });
    }

    const PIN_STATE_MAP = {
        '11': 'Delhi', '12': 'Haryana', '13': 'Haryana',
        '14': 'Punjab', '15': 'Punjab', '16': 'Punjab',
        '17': 'Himachal Pradesh', '18': 'Jammu & Kashmir', '19': 'Jammu & Kashmir',
        '20': 'Uttar Pradesh', '21': 'Uttar Pradesh', '22': 'Uttar Pradesh', '23': 'Uttar Pradesh',
        '24': 'Uttar Pradesh', '25': 'Uttar Pradesh', '26': 'Uttar Pradesh', '27': 'Uttar Pradesh', '28': 'Uttar Pradesh',
        '30': 'Rajasthan', '31': 'Rajasthan', '32': 'Rajasthan', '33': 'Rajasthan', '34': 'Rajasthan',
        '36': 'Gujarat', '37': 'Gujarat', '38': 'Gujarat', '39': 'Gujarat',
        '40': 'Maharashtra', '41': 'Maharashtra', '42': 'Maharashtra', '43': 'Maharashtra', '44': 'Maharashtra',
        '45': 'Madhya Pradesh', '46': 'Madhya Pradesh', '47': 'Madhya Pradesh', '48': 'Madhya Pradesh',
        '49': 'Chhattisgarh',
        '50': 'Telangana', '51': 'Andhra Pradesh', '52': 'Andhra Pradesh', '53': 'Andhra Pradesh',
        '56': 'Karnataka', '57': 'Karnataka', '58': 'Karnataka', '59': 'Karnataka',
        '60': 'Tamil Nadu', '61': 'Tamil Nadu', '62': 'Tamil Nadu', '63': 'Tamil Nadu', '64': 'Tamil Nadu',
        '67': 'Kerala', '68': 'Kerala', '69': 'Kerala',
        '70': 'West Bengal', '71': 'West Bengal', '72': 'West Bengal', '73': 'West Bengal', '74': 'West Bengal',
        '75': 'Odisha', '76': 'Odisha', '77': 'Odisha',
        '78': 'Assam',
        '79': 'North East',
        '80': 'Bihar', '81': 'Bihar', '82': 'Bihar', '83': 'Jharkhand', '84': 'Bihar', '85': 'Bihar'
    };

    function applyOfflinePincodeFallback(pin) {
        if (!pin || pin.length < 2) return;
        const prefix2 = pin.slice(0, 2);
        const prefix3 = pin.slice(0, 3);
        const stateEl = document.getElementById('state');
        const cityEl = document.getElementById('city');

        let fallbackState = PIN_STATE_MAP[prefix2] || '';
        let fallbackCity = '';

        if (prefix3 === '600') { fallbackCity = 'Chennai'; fallbackState = 'Tamil Nadu'; }
        else if (prefix3 === '110') { fallbackCity = 'New Delhi'; fallbackState = 'Delhi'; }
        else if (prefix3 === '560') { fallbackCity = 'Bengaluru'; fallbackState = 'Karnataka'; }
        else if (prefix3 === '400') { fallbackCity = 'Mumbai'; fallbackState = 'Maharashtra'; }
        else if (prefix3 === '500') { fallbackCity = 'Hyderabad'; fallbackState = 'Telangana'; }
        else if (prefix3 === '700') { fallbackCity = 'Kolkata'; fallbackState = 'West Bengal'; }

        if (cityEl && !cityUserEdited && fallbackCity) {
            cityEl.value = fallbackCity;
            if (typeof FormValidation !== 'undefined') FormValidation.clearError(cityEl);
        }
        if (stateEl && !stateUserEdited && fallbackState) {
            stateEl.value = fallbackState;
            if (typeof FormValidation !== 'undefined') FormValidation.clearError(stateEl);
        }
    }

    let activePincodeAbort = null;
    async function lookupPincode(pin) {
        if (!/^[1-9][0-9]{5}$/.test(pin)) return;
        const spinner = document.getElementById('pincode-spinner');
        if (spinner) spinner.classList.remove('hidden');

        if (activePincodeAbort) {
            try { activePincodeAbort.abort(); } catch (e) {}
        }
        activePincodeAbort = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        let timeoutId = null;
        if (activePincodeAbort) {
            timeoutId = setTimeout(() => {
                try { activePincodeAbort.abort(); } catch (e) {}
            }, 3000);
        }

        try {
            const fetchOpts = activePincodeAbort ? { signal: activePincodeAbort.signal } : {};
            const resp = await fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pin)}`, fetchOpts);
            if (timeoutId) clearTimeout(timeoutId);
            if (resp && resp.ok) {
                const data = await resp.json();
                if (Array.isArray(data) && data[0] && data[0].Status === 'Success' && Array.isArray(data[0].PostOffice) && data[0].PostOffice.length > 0) {
                    const po = data[0].PostOffice[0];
                    const cityVal = po.District || po.Division || po.Block || po.Circle || '';
                    const stateVal = po.State || '';

                    const cityEl = document.getElementById('city');
                    const stateEl = document.getElementById('state');

                    if (cityEl && !cityUserEdited && cityVal) {
                        cityEl.value = cityVal;
                        if (typeof FormValidation !== 'undefined') FormValidation.clearError(cityEl);
                    }
                    if (stateEl && !stateUserEdited && stateVal) {
                        stateEl.value = stateVal;
                        if (typeof FormValidation !== 'undefined') FormValidation.clearError(stateEl);
                    }
                    return;
                }
            }
            applyOfflinePincodeFallback(pin);
        } catch (err) {
            applyOfflinePincodeFallback(pin);
        } finally {
            if (spinner) spinner.classList.add('hidden');
            activePincodeAbort = null;
        }
    }

    // "Use my current location" user-initiated action
    const btnUseLoc = document.getElementById('btn-use-location');
    const locStatusMsg = document.getElementById('location-status-msg');
    if (btnUseLoc) {
        btnUseLoc.addEventListener('click', () => {
            if (!navigator.geolocation) {
                if (locStatusMsg) locStatusMsg.textContent = 'Geolocation is not supported by your browser.';
                if (window.showToast) window.showToast('Geolocation is not supported by your browser.', 'info');
                return;
            }
            if (locStatusMsg) locStatusMsg.textContent = 'Detecting current location...';
            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    const lat = pos.coords.latitude;
                    const lng = pos.coords.longitude;
                    if (locStatusMsg) locStatusMsg.textContent = 'Location detected! Filling address...';
                    if (typeof setDeliveryLoc === 'function') setDeliveryLoc({ lat, lng });
                    else setItem('srimart_delivery_loc', { lat, lng });

                    await reverseGeocodePin(lat, lng);
                    if (locStatusMsg) locStatusMsg.textContent = 'Address fields updated from location.';
                    if (window.showToast) window.showToast('Location detected successfully!', 'success');
                },
                (err) => {
                    let msg = 'Location access denied or unavailable. You can enter your address manually.';
                    if (err.code === 1) msg = 'Location permission was denied. You can enter your address manually.';
                    else if (err.code === 2) msg = 'Location is unavailable. You can enter your address manually.';
                    else if (err.code === 3) msg = 'Location request timed out. You can enter your address manually.';
                    if (locStatusMsg) locStatusMsg.textContent = msg;
                    if (window.showToast) window.showToast(msg, 'info');
                },
                { timeout: 8000, enableHighAccuracy: true }
            );
        });
    }

    function getDeliveryFieldValues() {
        return {
            name: (document.getElementById('name')?.value || '').trim(),
            phone: (document.getElementById('phone')?.value || '').trim(),
            pincode: (document.getElementById('pincode')?.value || '').trim(),
            locality: (document.getElementById('locality')?.value || '').trim(),
            address: (document.getElementById('address')?.value || '').trim(),
            city: (document.getElementById('city')?.value || '').trim(),
            state: (document.getElementById('state')?.value || '').trim()
        };
    }

    function validateDeliveryInputs(showInline = true) {
        const values = getDeliveryFieldValues();
        const check = typeof window.validateAddressFields === 'function'
            ? window.validateAddressFields(values, { requireLabel: false })
            : { valid: false, errors: { address: 'Validation helper unavailable.' }, sanitized: values };

        if (showInline && deliveryForm && typeof FormValidation !== 'undefined') {
            FormValidation.clearAllErrors(deliveryForm);
            let firstInvalidEl = null;
            Object.keys(check.errors).forEach(fieldKey => {
                const inputEl = document.getElementById(fieldKey);
                if (inputEl) {
                    FormValidation.showError(inputEl, check.errors[fieldKey]);
                    if (!firstInvalidEl) firstInvalidEl = inputEl;
                }
            });
            if (!check.valid && firstInvalidEl) {
                firstInvalidEl.focus({ preventScroll: true });
            }
        }
        return check;
    }

    function fillDeliveryFormFromAddress(addr) {
        if (!addr) return;
        const setVal = (id, v) => {
            const el = document.getElementById(id);
            if (el) el.value = v || '';
        };
        setVal('name', addr.name || user.name || '');
        setVal('phone', addr.phone || user.phone || '');
        setVal('pincode', addr.pincode !== undefined ? addr.pincode : (addr.pin || ''));
        setVal('locality', addr.locality || '');
        setVal('address', addr.address !== undefined ? addr.address : (addr.full || ''));
        setVal('city', addr.city || '');
        setVal('state', addr.state || '');

        cityUserEdited = false;
        stateUserEdited = false;

        // Sync address chip if label matches
        const label = (addr.label || '').toLowerCase();
        document.querySelectorAll('.address-chip').forEach(chip => {
            const matches = (chip.dataset.type || '').toLowerCase() === label;
            chip.classList.toggle('active', matches);
            if (typeof chip.setAttribute === 'function') chip.setAttribute('aria-pressed', String(matches));
        });
        if (saveAddressLabelInput) saveAddressLabelInput.value = addr.label || 'Home';
    }

    function renderSavedAddresses() {
        const addresses = typeof window.getNormalizedAddresses === 'function'
            ? window.getNormalizedAddresses()
            : getItem('srimart_addresses', []);
        if (Array.isArray(addresses) && addresses.length > 0 && savedAddressesContainer && savedAddressesList) {
            savedAddressesContainer.classList.remove('hidden');
            savedAddressesList.innerHTML = addresses.map((addr, idx) => {
                const street = addr.address !== undefined ? addr.address : (addr.full || '');
                const pin = addr.pincode !== undefined ? addr.pincode : (addr.pin || '');
                const locParts = [addr.locality, addr.city, addr.state].filter(Boolean);
                const missingDetails = !addr.locality || !addr.city || !addr.state;
                return `
                    <div class="saved-address-card" data-index="${idx}" tabindex="0" role="radio" aria-checked="false">
                        <div class="saved-address-card-header">
                            <span class="saved-address-label-badge">${escapeHtml(addr.label)}</span>
                            ${addr.isDefault ? '<span class="saved-address-default-badge">Default</span>' : ''}
                        </div>
                        ${(addr.name || addr.phone) ? `<div class="saved-address-person">${escapeHtml(addr.name || '')}${addr.phone ? ` &bull; ${escapeHtml(addr.phone)}` : ''}</div>` : ''}
                        <div class="saved-address-body">${escapeHtml(street)}</div>
                        ${locParts.length > 0 ? `<div class="saved-address-body">${escapeHtml(locParts.join(', '))}</div>` : ''}
                        <div class="saved-address-pin">PIN: ${escapeHtml(pin)}</div>
                        ${missingDetails ? `<div style="font-size: 0.74rem; color: var(--error-color); margin-top: 4px; font-weight: 600;">Incomplete &mdash; select to fill city/state/locality</div>` : ''}
                    </div>
                `;
            }).join('');

            const selectSavedIndex = (idx, fromUserClick) => {
                const selectedAddr = addresses[idx];
                if (!selectedAddr) return;

                savedAddressesList.querySelectorAll('.saved-address-card').forEach(c => {
                    c.classList.remove('selected');
                    if (typeof c.setAttribute === 'function') c.setAttribute('aria-checked', 'false');
                });
                const activeCard = savedAddressesList.querySelector(`.saved-address-card[data-index="${idx}"]`);
                if (activeCard) {
                    activeCard.classList.add('selected');
                    if (typeof activeCard.setAttribute === 'function') activeCard.setAttribute('aria-checked', 'true');
                }

                fillDeliveryFormFromAddress(selectedAddr);
                invalidateDeliveryAndDownstream();

                if (fromUserClick) {
                    const missingCityState = !selectedAddr.city || !selectedAddr.state || !selectedAddr.locality;
                    if (missingCityState) {
                        if (window.showToast) window.showToast('Please complete city and state', 'error');
                        const firstEmpty = !selectedAddr.city ? document.getElementById('city') : (!selectedAddr.state ? document.getElementById('state') : document.getElementById('locality'));
                        if (firstEmpty) firstEmpty.focus({ preventScroll: true });
                    } else {
                        const check = validateDeliveryInputs(true);
                        if (!check.valid) {
                            if (window.showToast) window.showToast('Please complete the missing address fields below.', 'error');
                        } else if (window.showToast) {
                            window.showToast('Saved address loaded! Confirm shipping speed and click Continue to Payment.', 'success');
                        }
                    }
                }
            };

            savedAddressesList.querySelectorAll('.saved-address-card').forEach(card => {
                card.addEventListener('click', () => {
                    selectSavedIndex(Number(card.dataset.index), true);
                });
                card.addEventListener('keydown', (e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        selectSavedIndex(Number(card.dataset.index), true);
                    }
                });
            });

            // Prefer default address on load (without fabricating missing fields)
            const defIdx = addresses.findIndex(a => a && a.isDefault);
            selectSavedIndex(defIdx >= 0 ? defIdx : 0, false);
        } else {
            // Prefill user name/phone cleanly
            const nameEl = document.getElementById('name');
            const phoneEl = document.getElementById('phone');
            if (nameEl && !nameEl.value) nameEl.value = user.name || '';
            if (phoneEl && !phoneEl.value) phoneEl.value = user.phone || '';
        }
    }

    if (deliveryForm) {
        ['name', 'phone', 'pincode', 'locality', 'address', 'city', 'state'].forEach(fieldId => {
            const el = document.getElementById(fieldId);
            if (!el) return;
            el.addEventListener('input', () => {
                if (typeof FormValidation !== 'undefined') FormValidation.clearError(el);
                if (stepDeliveryValid) invalidateDeliveryAndDownstream();
                if (fieldId === 'pincode' && el.value.trim().length === 6) {
                    lookupPincode(el.value.trim());
                }
            });
            if (fieldId === 'pincode') {
                el.addEventListener('blur', () => {
                    const val = (el.value || '').trim();
                    if (!val) {
                        if (typeof FormValidation !== 'undefined') {
                            FormValidation.showError(el, 'Pincode is required.');
                        }
                    } else if (!/^[1-9][0-9]{5}$/.test(val)) {
                        const msg = val.startsWith('0')
                            ? 'Enter a valid 6-digit pincode (cannot start with 0).'
                            : 'Enter a valid 6-digit pincode.';
                        if (typeof FormValidation !== 'undefined') {
                            FormValidation.showError(el, msg);
                        }
                    } else {
                        if (typeof FormValidation !== 'undefined') {
                            FormValidation.clearError(el);
                        }
                    }
                });
            }
        });

        deliveryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!validateCheckoutStock(getActiveSourceItems()).valid) {
                if (window.showToast) window.showToast('Resolve cart stock issues before continuing.', 'error');
                return;
            }
            const check = validateDeliveryInputs(true);
            if (!check.valid) {
                const firstErr = Object.values(check.errors)[0] || 'Please fix the highlighted address fields.';
                if (window.showToast) window.showToast(firstErr, 'error');
                return;
            }
            validatedDeliveryAddress = { ...check.sanitized };
            stepDeliveryValid = true;
            markCompleted('delivery');
            setActiveStep('payment');
        });
    }

    // --- 6. Geolocation Map (Lazy-Loaded & Optional) ---
    const mapDetailsEl = document.getElementById('checkout-map-details');
    let mapInitialized = false;
    let leafletMap = null;
    let leafletMarker = null;
    let lastReverseGeocodeTime = 0;

    async function reverseGeocodePin(lat, lng) {
        const now = Date.now();
        if (now - lastReverseGeocodeTime < 1000) return;
        lastReverseGeocodeTime = now;

        const mapStatusMsg = document.getElementById('map-status-msg');
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
            if (!response.ok) throw new Error('Reverse geocode failed');
            const data = await response.json();
            if (data && data.address) {
                const addr = data.address;
                const addressField = document.getElementById('address');
                const localityField = document.getElementById('locality');
                const cityField = document.getElementById('city');
                const stateField = document.getElementById('state');
                const pinField = document.getElementById('pincode');

                const street = addr.road || addr.suburb || addr.neighbourhood || addr.building || '';
                const loc = addr.neighbourhood || addr.suburb || addr.residential || addr.commercial || '';
                const c = addr.city || addr.town || addr.village || addr.county || '';
                const st = addr.state || '';
                const pc = addr.postcode || '';

                if (addressField && !addressField.value.trim() && street) addressField.value = street;
                if (localityField && !localityField.value.trim() && loc) localityField.value = loc;
                if (cityField && !cityUserEdited && !cityField.value.trim() && c) cityField.value = c;
                if (stateField && !stateUserEdited && !stateField.value.trim() && st) stateField.value = st;
                if (pinField && !pinField.value.trim() && /^[1-9][0-9]{5}$/.test(pc)) {
                    pinField.value = pc;
                    lookupPincode(pc);
                }
                if (mapStatusMsg) mapStatusMsg.textContent = 'Location pinned! Empty address fields filled.';
            }
        } catch (err) {
            if (mapStatusMsg) mapStatusMsg.textContent = 'Could not lookup address for this pin. You can type your address directly.';
        }
    }

    function loadLeafletResources(callback) {
        if (typeof L !== 'undefined') {
            callback();
            return;
        }
        if (typeof document === 'undefined') return;
        if (!document.querySelector('link[href*="leaflet"]')) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(link);
        }
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => callback();
        script.onerror = () => {
            const mapEl = document.getElementById('checkout-map');
            if (mapEl) mapEl.innerHTML = '<div class="map-unavailable-notice"><p>Map unavailable - you can type your address instead</p></div>';
        };
        document.body.appendChild(script);
    }

    function initCheckoutMap() {
        if (mapInitialized) return;
        const checkoutMapEl = document.getElementById('checkout-map');
        if (!checkoutMapEl) return;

        function attachMap() {
            if (typeof L === 'undefined') return;
            mapInitialized = true;
            // Default center Chennai [13.0827, 80.2707] as specified in PART 3
            let center = [13.0827, 80.2707];
            const savedLoc = typeof getDeliveryLoc === 'function' ? getDeliveryLoc() : getItem('srimart_delivery_loc', null);
            if (savedLoc && Number.isFinite(Number(savedLoc.lat)) && Number.isFinite(Number(savedLoc.lng))) {
                center = [Number(savedLoc.lat), Number(savedLoc.lng)];
            }

            try {
                leafletMap = L.map('checkout-map').setView(center, 13);
                if (typeof createTileLayer === 'function') {
                    createTileLayer(L, leafletMap);
                } else if (typeof window.SriMartMapTiles?.createTileLayer === 'function') {
                    window.SriMartMapTiles.createTileLayer(L, leafletMap);
                } else {
                    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                        maxZoom: 19,
                        attribution: '© OpenStreetMap contributors',
                        referrerPolicy: 'strict-origin-when-cross-origin'
                    }).addTo(leafletMap);
                }

                leafletMarker = L.marker(center, { draggable: true }).addTo(leafletMap);
                leafletMarker.on('dragend', () => {
                    const pos = leafletMarker.getLatLng();
                    if (typeof setDeliveryLoc === 'function') setDeliveryLoc({ lat: pos.lat, lng: pos.lng });
                    else setItem('srimart_delivery_loc', { lat: pos.lat, lng: pos.lng });
                    reverseGeocodePin(pos.lat, pos.lng);
                });

                setTimeout(() => {
                    if (leafletMap && typeof leafletMap.invalidateSize === 'function') {
                        leafletMap.invalidateSize();
                    }
                }, 100);
            } catch (e) {
                console.warn('Map initialization skipped or failed', e);
            }
        }

        if (typeof L === 'undefined') {
            loadLeafletResources(attachMap);
        } else {
            attachMap();
        }
    }

    if (mapDetailsEl) {
        mapDetailsEl.addEventListener('toggle', () => {
            if (mapDetailsEl.open) {
                if (!mapInitialized) {
                    initCheckoutMap();
                } else if (leafletMap && typeof leafletMap.invalidateSize === 'function') {
                    setTimeout(() => leafletMap.invalidateSize(), 60);
                }
            }
        });
    }

    // --- 7. Money Calculations (Single Source of Truth: calculateCartTotals) ---
    let checkoutTotals = {
        subtotal: 0,
        originalSubtotal: 0,
        savings: 0,
        couponDiscount: 0,
        deliveryFee: 0,
        giftWrapFee: 0,
        tax: 0,
        total: 0
    };

    function computeDeliveryDates() {
        const now = new Date();
        const options = { weekday: 'short', day: 'numeric', month: 'short' };

        function addBusinessDays(date, days) {
            let res = new Date(date);
            let added = 0;
            while (added < days) {
                res.setDate(res.getDate() + 1);
                if (res.getDay() !== 0) added++; // Skip Sundays
            }
            return res;
        }

        const stdDate1 = addBusinessDays(now, 3);
        const stdDate2 = addBusinessDays(now, 5);
        const expDate = addBusinessDays(now, 1);

        const stdStr = `${stdDate1.toLocaleDateString('en-IN', options)} - ${stdDate2.toLocaleDateString('en-IN', options)}`;
        const expStr = `By ${expDate.toLocaleDateString('en-IN', options)}`;
        const sameStr = now.getHours() >= 18 ? 'Tomorrow by 9 PM' : 'Today by 9 PM';

        const stdEl = document.getElementById('shipping-std-est');
        if (stdEl) stdEl.textContent = `Estimated ${stdStr}`;

        const expEl = document.getElementById('shipping-exp-est');
        if (expEl) expEl.textContent = `Estimated ${expStr}`;

        const sameEl = document.getElementById('shipping-same-est');
        if (sameEl) sameEl.textContent = `${sameStr}`;

        return { stdStr, expStr, sameStr };
    }

    const couponNoticeEl = document.getElementById('checkout-coupon-notice');
    function recalculateTotals() {
        cart = getActiveSourceItems();
        const productsData = getProductsCatalog();
        const couponsMap = window.SriMartCoupons || {};
        const isFirstOrder = (getOrders() || []).length === 0;
        const usageCtx = {
            userUsageMap: typeof getUserCouponUsage === 'function' ? getUserCouponUsage() : {}
        };

        let result = calculateCartTotals(
            cart,
            activeCouponCode,
            isFirstOrder,
            hasGiftWrap,
            couponsMap,
            productsData,
            selectedShippingSpeed,
            usageCtx
        );

        // If coupon is invalid on re-validation, drop it cleanly with notice
        if (activeCouponCode && !result.couponValid) {
            const droppedMsg = `Coupon "${activeCouponCode}" was removed: ${result.couponMessage || 'No longer valid.'}`;
            activeCouponCode = '';
            removeItem('srimart_applied_coupon');
            writeCheckoutOptions('', hasGiftWrap);

            if (couponNoticeEl) {
                couponNoticeEl.classList.remove('hidden');
                couponNoticeEl.textContent = droppedMsg;
            }
            if (!couponDropNoticeShown && window.showToast) {
                couponDropNoticeShown = true;
                window.showToast(droppedMsg, 'error');
            }
            result = calculateCartTotals(
                cart,
                '',
                isFirstOrder,
                hasGiftWrap,
                couponsMap,
                productsData,
                selectedShippingSpeed,
                usageCtx
            );
        }

        checkoutTotals = result;

        // Update shipping std label price dynamically
        const stdPriceEl = document.getElementById('shipping-std-price');
        if (stdPriceEl) {
            const stdRes = calculateCartTotals(cart, activeCouponCode, isFirstOrder, hasGiftWrap, couponsMap, productsData, 'standard', usageCtx);
            if (stdRes.deliveryFee === 0) {
                stdPriceEl.textContent = 'Free';
                stdPriceEl.className = 'shipping-card-price free';
            } else {
                stdPriceEl.textContent = formatPrice(stdRes.deliveryFee);
                stdPriceEl.className = 'shipping-card-price';
            }
        }

        const setTxt = (id, v) => {
            const el = document.getElementById(id);
            if (el) el.textContent = v;
        };

        // Price (N items) counts total item quantity, not cart.length
        const totalQty = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
        setTxt('checkout-items-count', `Price (${totalQty} item${totalQty === 1 ? '' : 's'})`);
        setTxt('checkout-original', formatPrice(checkoutTotals.originalSubtotal));
        setTxt('checkout-product-discount', `-${formatPrice(checkoutTotals.savings)}`);
        setTxt('checkout-discount', checkoutTotals.couponDiscount > 0 ? `-${formatPrice(checkoutTotals.couponDiscount)}` : formatPrice(0));

        // Applied coupon chip with remove link
        const chipWrap = document.getElementById('checkout-coupon-chip-wrap');
        if (chipWrap) {
            if (activeCouponCode && checkoutTotals.couponDiscount > 0) {
                chipWrap.innerHTML = `
                    <span class="coupon-applied-chip">
                        ${escapeHtml(activeCouponCode)}
                        <button type="button" class="remove-coupon-btn" id="btn-remove-coupon" title="Remove coupon" aria-label="Remove coupon">&times;</button>
                    </span>
                `;
                const removeBtn = document.getElementById('btn-remove-coupon');
                if (removeBtn) {
                    removeBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        activeCouponCode = '';
                        removeItem('srimart_applied_coupon');
                        writeCheckoutOptions('', hasGiftWrap);
                        recalculateTotals();
                        if (stepPaymentValid) renderReviewStep();
                        if (window.showToast) window.showToast('Coupon removed.', 'info');
                    });
                }
            } else {
                chipWrap.innerHTML = '';
            }
        }

        // Green savings banner
        const savingsBanner = document.getElementById('checkout-savings-banner');
        const savingsText = document.getElementById('checkout-savings-text');
        const totalSavings = (Number(checkoutTotals.savings) || 0) + (Number(checkoutTotals.couponDiscount) || 0);
        if (savingsBanner && savingsText) {
            if (totalSavings > 0) {
                savingsBanner.classList.remove('hidden');
                savingsText.textContent = `You will save ${formatPrice(totalSavings)} on this order`;
            } else {
                savingsBanner.classList.add('hidden');
            }
        }

        const gwRow = document.getElementById('checkout-gift-wrap-row');
        if (gwRow) {
            gwRow.classList.toggle('hidden', !(checkoutTotals.giftWrapFee > 0));
            setTxt('checkout-gift-wrap', formatPrice(checkoutTotals.giftWrapFee));
        }

        const deliveryEl = document.getElementById('checkout-delivery');
        if (deliveryEl) {
            deliveryEl.innerHTML = checkoutTotals.deliveryFee === 0
                ? '<span style="color:var(--success-color); font-weight:600;">Free</span>'
                : formatPrice(checkoutTotals.deliveryFee);
        }

        setTxt('checkout-tax', formatPrice(checkoutTotals.tax));
        setTxt('checkout-total', formatPrice(checkoutTotals.total));

        // Sync with mobile bars
        setTxt('mobile-summary-total', formatPrice(checkoutTotals.total));
        setTxt('mobile-bar-total', formatPrice(checkoutTotals.total));

        // Delivery estimate in summary
        const summaryEst = document.getElementById('summary-est-delivery');
        if (summaryEst) {
            const estimates = computeDeliveryDates();
            if (selectedShippingSpeed === 'express') {
                summaryEst.textContent = `Estimated Delivery: Express (${estimates.expStr})`;
            } else if (selectedShippingSpeed === 'sameday') {
                summaryEst.textContent = `Estimated Delivery: Same Day (${estimates.sameStr})`;
            } else {
                summaryEst.textContent = `Estimated Delivery: Standard (${estimates.stdStr})`;
            }
        }

        const checkoutItemsList = document.getElementById('checkout-items-list');
        if (checkoutItemsList) {
            checkoutItemsList.innerHTML = cart.map(item => {
                const p = productsData.find(prod => prod && prod.id === item.id);
                if (!p) return '';
                const qty = Number(item.quantity) || 1;
                const imgSrc = (p.images && p.images[0]) ? p.images[0] : (p.image || '');
                return `
                    <div class="summary-item-preview-row">
                        <div style="display:flex; align-items:center; gap:8px; overflow:hidden;">
                            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" class="summary-item-thumb" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('${escapeHtml(p.name || 'SriMart')}');">
                            <div style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--text-primary); font-size:0.86rem;">
                                ${escapeHtml(p.name)} <span style="color:var(--text-secondary); font-size:0.78rem;">x${qty}</span>
                            </div>
                        </div>
                        <div style="font-weight:700; color:var(--text-primary); flex-shrink:0;">
                            ${formatPrice((Number(p.discountPrice) || 0) * qty)}
                        </div>
                    </div>
                `;
            }).join('');
        }

        renderEMIPlans(checkoutTotals.total);
        return checkoutTotals;
    }

    function renderReviewStep() {
        const productsData = getProductsCatalog();
        const addrBox = document.getElementById('review-address-summary');
        const selectedMethod = document.querySelector('input[name="payment_method"]:checked')?.value || '';
        const speedLabels = { standard: 'Standard (3-5 Days)', express: 'Express (1-2 Days)', sameday: 'Same Day (Today)' };
        const methodNames = {
            card: 'Credit / Debit Card',
            upi: 'UPI',
            netbanking: 'Net Banking',
            wallet: 'Demo Wallet',
            emi: 'Interest-Free EMI',
            cod: 'Cash on Delivery'
        };

        if (addrBox && validatedDeliveryAddress) {
            const a = validatedDeliveryAddress;
            addrBox.innerHTML = `
                <div class="review-box-header">
                    <h4 class="review-box-title"><i class="fas fa-map-marker-alt" style="color:var(--primary-color);"></i> Delivery Address</h4>
                    <button type="button" class="review-change-link" id="btn-change-delivery">Change</button>
                </div>
                <div style="font-size:0.9rem; line-height:1.5;">
                    <div style="font-weight:700; color:var(--text-primary);">${escapeHtml(a.name)} &bull; ${escapeHtml(a.phone)}</div>
                    <div style="color:var(--text-secondary);">${escapeHtml(a.address)}, ${escapeHtml(a.locality)}, ${escapeHtml(a.city)}, ${escapeHtml(a.state)} - <strong>${escapeHtml(a.pincode)}</strong></div>
                    <div style="margin-top:6px; font-size:0.85rem; color:var(--primary-color); font-weight:600;">
                        Speed: ${escapeHtml(speedLabels[selectedShippingSpeed] || 'Standard')}
                    </div>
                </div>
                <div style="margin-top:12px; padding-top:10px; border-top:1px dashed var(--border-color); display:flex; justify-content:space-between; align-items:center;">
                    <div style="font-size:0.88rem; color:var(--text-primary);">
                        Payment Method: <strong>${escapeHtml(methodNames[selectedMethod] || selectedMethod.toUpperCase())}</strong>
                    </div>
                    <button type="button" class="review-change-link" id="btn-change-payment">Change</button>
                </div>
            `;

            document.getElementById('btn-change-delivery')?.addEventListener('click', () => {
                setActiveStep('delivery');
            });
            document.getElementById('btn-change-payment')?.addEventListener('click', () => {
                setActiveStep('payment');
            });
        }

        const reviewContainer = document.getElementById('review-items');
        if (reviewContainer) {
            reviewContainer.innerHTML = cart.map(item => {
                const p = productsData.find(prod => prod && prod.id === item.id);
                if (!p) return '';
                const qty = Number(item.quantity) || 1;
                const imgSrc = (p.images && p.images[0]) ? p.images[0] : (p.image || '');
                return `
                    <div class="review-item-row">
                        <div class="review-item-info">
                            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" class="review-item-thumb" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('${escapeHtml(p.name || 'SriMart')}');">
                            <div>
                                <div class="review-item-name">${escapeHtml(p.name)}</div>
                                <div class="review-item-qty">Qty: ${qty} &bull; ${formatPrice(Number(p.discountPrice) || 0)} each</div>
                            </div>
                        </div>
                        <div class="review-item-price">${formatPrice((Number(p.discountPrice) || 0) * qty)}</div>
                    </div>
                `;
            }).join('');
        }

        const setTxt = (id, v) => {
            const el = document.getElementById(id);
            if (el) el.textContent = v;
        };
        setTxt('review-original', formatPrice(checkoutTotals.originalSubtotal));
        setTxt('review-subtotal', formatPrice(checkoutTotals.subtotal));
        setTxt('review-discount', checkoutTotals.couponDiscount > 0 ? `-${formatPrice(checkoutTotals.couponDiscount)}` : formatPrice(0));

        const rGwRow = document.getElementById('review-gift-wrap-row');
        if (rGwRow) {
            rGwRow.classList.toggle('hidden', !(checkoutTotals.giftWrapFee > 0));
            setTxt('review-gift-wrap', formatPrice(checkoutTotals.giftWrapFee));
        }

        setTxt('review-delivery', checkoutTotals.deliveryFee === 0 ? 'Free' : formatPrice(checkoutTotals.deliveryFee));
        setTxt('review-tax', `${formatPrice(checkoutTotals.tax)} (18% GST Incl.)`);
        setTxt('review-grand-total', formatPrice(checkoutTotals.total));
    }

    function renderEMIPlans(grandTotal) {
        const emiContainer = document.getElementById('emi-plans-container');
        if (!emiContainer) return;
        const tenures = [3, 6, 9, 12];
        emiContainer.innerHTML = tenures.map((months, idx) => {
            const monthly = Math.round(grandTotal / months);
            return `
                <label class="emi-plan-card ${idx === 0 ? 'active' : ''}">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <input type="radio" name="emi_plan" value="${months}" ${idx === 0 ? 'checked' : ''} style="accent-color: var(--primary-color);">
                        <span style="font-weight: 600; font-size: 0.85rem; color: var(--text-primary);">${months} Months Plan</span>
                    </div>
                    <span style="font-weight: 700; color: var(--primary-color); font-size: 0.85rem;">${formatPrice(monthly)}/mo</span>
                </label>
            `;
        }).join('');

        emiContainer.querySelectorAll('input[name="emi_plan"]').forEach(radio => {
            radio.addEventListener('change', () => {
                emiContainer.querySelectorAll('.emi-plan-card').forEach(card => card.classList.remove('active'));
                const card = radio.closest('.emi-plan-card');
                if (card) card.classList.add('active');
            });
        });
    }

    document.querySelectorAll('input[name="shipping_speed"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            document.querySelectorAll('.shipping-card').forEach(card => {
                card.classList.remove('active');
            });
            const selectedLabel = e.target.closest('.shipping-card');
            if (selectedLabel) {
                selectedLabel.classList.add('active');
            }
            selectedShippingSpeed = e.target.value;
            recalculateTotals();
            if (stepPaymentValid) renderReviewStep();
        });
    });

    document.querySelectorAll('.shipping-card').forEach(card => {
        card.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                const radio = card.querySelector('input[type="radio"]');
                if (radio && !radio.checked) {
                    radio.checked = true;
                    radio.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
        });
    });

    // Mobile Top Summary Toggle
    const mobSummaryToggle = document.getElementById('mobile-summary-toggle');
    const summaryPanel = document.getElementById('checkout-summary');
    if (mobSummaryToggle && summaryPanel) {
        mobSummaryToggle.addEventListener('click', () => {
            const isOpen = summaryPanel.classList.toggle('mobile-open');
            if (typeof mobSummaryToggle.setAttribute === 'function') {
                mobSummaryToggle.setAttribute('aria-expanded', String(isOpen));
            }
        });
    }

    // Mobile Bottom Bar Quick Action Button
    const mobileBarBtn = document.getElementById('mobile-bar-action-btn');
    if (mobileBarBtn) {
        mobileBarBtn.addEventListener('click', () => {
            if (steps.delivery.card?.classList.contains('active')) {
                const deliverBtn = document.getElementById('deliver-here-btn');
                if (deliverBtn) deliverBtn.click();
            } else if (steps.payment.card?.classList.contains('active')) {
                const payContBtn = document.getElementById('payment-continue-btn');
                if (payContBtn) payContBtn.click();
            } else if (steps.review.card?.classList.contains('active')) {
                const placeBtn = document.getElementById('place-order-btn');
                if (placeBtn) placeBtn.click();
            }
        });
    }

    // --- 8. Wallet Balance Display (Live read helper used at pay time too) ---
    function readLiveWalletBalance() {
        return typeof getWalletBalance === 'function' ? Number(getWalletBalance()) || 0 : (Number(getItem('srimart_wallet', 0)) || 0);
    }

    function refreshWalletBalanceUi() {
        const bal = readLiveWalletBalance();
        const walletDisplay = document.getElementById('wallet-balance-display');
        if (walletDisplay) walletDisplay.textContent = formatPrice(bal);
        const walletErr = document.getElementById('wallet-error');
        if (walletErr) walletErr.classList.toggle('hidden', bal >= checkoutTotals.total);
    }
    refreshWalletBalanceUi();

    document.querySelectorAll('input[name="payment_method"]').forEach(radio => {
        radio.addEventListener('change', () => {
            if (stepPaymentValid) invalidateReviewStep();
            if (radio.value === 'wallet') refreshWalletBalanceUi();
        });
    });

    // --- 9. Card Input Safety & Formatting & Fixed Luhn Check ---
    /*
     * Fixed Luhn self-test vectors:
     *   luhnCheck('4111111111111111') === true
     *   luhnCheck('4000000000000002') === true
     *   luhnCheck('4000000000009995') === true
     *   luhnCheck('4111111111111112') === false
     *   luhnCheck('123456')           === false
     */
    function luhnCheck(num) {
        const digits = String(num || '').replace(/\D/g, '');
        if (digits.length < 13 || digits.length > 19) return false;
        let sum = 0;
        let shouldDouble = false;
        for (let i = digits.length - 1; i >= 0; i--) {
            let d = parseInt(digits.charAt(i), 10);
            if (shouldDouble) {
                d *= 2;
                if (d > 9) d -= 9;
            }
            sum += d;
            shouldDouble = !shouldDouble;
        }
        return sum % 10 === 0;
    }

    function detectCardBrand(cardNo) {
        const digits = String(cardNo || '').replace(/\D/g, '');
        if (/^3[47]/.test(digits)) return 'Amex';
        if (/^4/.test(digits)) return 'Visa';
        if (/^(5[1-5]|2(2[2-9][1-9]|2[3-9]\d|[3-6]\d{2}|7[01]\d|720))/.test(digits)) return 'Mastercard';
        if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
        return 'Card';
    }

    const cardInput = document.getElementById('card-number');
    const cardExpiryInput = document.getElementById('card-expiry');
    const cardCvvInput = document.getElementById('card-cvv');
    const cardNameInput = document.getElementById('card-name');
    const cardErrorMsgEl = document.getElementById('card-error-msg');
    const cardBrandIconEl = document.getElementById('card-brand-icon');
    const cardBrandLabelEl = document.getElementById('card-brand-label');

    function updateCardBrandUi(rawDigits) {
        const brand = detectCardBrand(rawDigits);
        if (cardBrandLabelEl) cardBrandLabelEl.textContent = brand;
        if (cardBrandIconEl) {
            if (brand === 'Visa') cardBrandIconEl.className = 'fab fa-cc-visa';
            else if (brand === 'Mastercard') cardBrandIconEl.className = 'fab fa-cc-mastercard';
            else if (brand === 'Amex') cardBrandIconEl.className = 'fab fa-cc-amex';
            else cardBrandIconEl.className = 'fas fa-credit-card';
        }
        const expectedCvvLen = brand === 'Amex' ? 4 : 3;
        if (cardCvvInput) {
            cardCvvInput.maxLength = expectedCvvLen;
            cardCvvInput.placeholder = `CVV (${expectedCvvLen} digits)`;
        }
    }

    function clearSensitiveCardInputs() {
        if (cardInput) cardInput.value = '';
        if (cardExpiryInput) cardExpiryInput.value = '';
        if (cardCvvInput) cardCvvInput.value = '';
        if (cardNameInput) cardNameInput.value = '';
        updateCardBrandUi('');
    }

    if (cardInput) {
        cardInput.addEventListener('input', (e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 19);
            e.target.value = digits ? digits.match(/.{1,4}/g).join(' ') : '';
            updateCardBrandUi(digits);
            if (cardErrorMsgEl) cardErrorMsgEl.textContent = '';
        });
    }

    if (cardExpiryInput) {
        cardExpiryInput.addEventListener('input', (e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
            e.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
            if (cardErrorMsgEl) cardErrorMsgEl.textContent = '';
        });
    }

    if (cardCvvInput) {
        cardCvvInput.addEventListener('input', (e) => {
            const brand = detectCardBrand(cardInput ? cardInput.value : '');
            const maxLen = brand === 'Amex' ? 4 : 3;
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, maxLen);
            if (cardErrorMsgEl) cardErrorMsgEl.textContent = '';
        });
    }

    function validateExpiryFutureMonth(expiryStr) {
        const m = String(expiryStr || '').trim().match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/);
        if (!m) return { valid: false, message: 'Enter valid expiry in MM/YY format.' };
        const month = parseInt(m[1], 10);
        const year = 2000 + parseInt(m[2], 10);
        const now = new Date();
        const curYear = now.getFullYear();
        const curMonth = now.getMonth() + 1;
        if (year < curYear || (year === curYear && month < curMonth)) {
            return { valid: false, message: 'Card has expired. Use a valid future expiry month.' };
        }
        return { valid: true, month: m[1], year: m[2] };
    }

    function validateCardFormFields() {
        const rawNo = (cardInput?.value || '').replace(/\s+/g, '');
        const expiry = (cardExpiryInput?.value || '').trim();
        const cvv = (cardCvvInput?.value || '').trim();
        const holderName = (cardNameInput?.value || '').trim();
        const brand = detectCardBrand(rawNo);
        const requiredCvvLen = brand === 'Amex' ? 4 : 3;

        if (!luhnCheck(rawNo)) {
            return { valid: false, message: 'Invalid Card Number (Luhn check failed).' };
        }
        const expCheck = validateExpiryFutureMonth(expiry);
        if (!expCheck.valid) {
            return { valid: false, message: expCheck.message };
        }
        if (!new RegExp(`^[0-9]{${requiredCvvLen}}$`).test(cvv)) {
            return { valid: false, message: `${brand} requires a ${requiredCvvLen}-digit CVV.` };
        }
        if (holderName.length < 2) {
            return { valid: false, message: 'Name on card is required.' };
        }
        return { valid: true, cardNo: rawNo, brand, expiryMonth: expCheck.month, expiryYear: expCheck.year, holderName };
    }

    // Saved Card (metadata only) & Saved UPI explicit fill UI
    const savedCard = typeof getSavedCard === 'function' ? getSavedCard() : null;
    if (savedCard && savedCard.last4) {
        const savedContainer = document.getElementById('saved-card-container');
        if (savedContainer) {
            savedContainer.classList.remove('hidden');
            const expiryText = savedCard.expiryMonth && savedCard.expiryYear ? ` (Exp ${savedCard.expiryMonth}/${savedCard.expiryYear})` : '';
            const holderText = savedCard.holderName ? ` — ${savedCard.holderName}` : '';
            document.getElementById('saved-card-mask').textContent = `${savedCard.brand} •••• ${savedCard.last4}${holderText}${expiryText}`;
            document.getElementById('use-saved-card-btn')?.addEventListener('click', () => {
                if (savedCard.expiryMonth && savedCard.expiryYear && cardExpiryInput) {
                    cardExpiryInput.value = `${savedCard.expiryMonth}/${savedCard.expiryYear}`;
                }
                if (savedCard.holderName && cardNameInput) {
                    cardNameInput.value = savedCard.holderName;
                }
                if (cardInput) cardInput.focus({ preventScroll: true });
                if (window.showToast) window.showToast(`Saved ${savedCard.brand} ending in ${savedCard.last4} prefilled. Enter full card number & CVV.`, 'info');
            });
        }
    }

    const savedUpiVal = typeof getSavedUpi === 'function' ? getSavedUpi() : '';
    if (savedUpiVal) {
        const upiBox = document.getElementById('saved-upi-container');
        const upiDisp = document.getElementById('saved-upi-display');
        if (upiBox && upiDisp) {
            upiBox.classList.remove('hidden');
            upiDisp.textContent = savedUpiVal;
            document.getElementById('use-saved-upi-btn')?.addEventListener('click', () => {
                const upiInput = document.getElementById('upi-id');
                if (upiInput) upiInput.value = savedUpiVal;
            });
        }
    }

    // --- 10. Payment Step Submit & Deterministic Simulator ---
    let verifiedPaymentPayload = null;
    const paymentForm = document.getElementById('payment-form');

    function generateOrderToken() {
        let rand = '';
        try {
            const arr = new Uint32Array(2);
            crypto.getRandomValues(arr);
            rand = Array.from(arr, n => n.toString(36)).join('').toUpperCase();
        } catch (e) {
            rand = Math.random().toString(36).slice(2, 10).toUpperCase();
        }
        return `TOK-${Date.now()}-${rand}`;
    }

    if (paymentForm) {
        paymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!stepDeliveryValid) {
                if (window.showToast) window.showToast('Please complete Delivery Address first.', 'error');
                setActiveStep('delivery');
                return;
            }
            if (cardErrorMsgEl) cardErrorMsgEl.textContent = '';

            const selectedMethodRadio = document.querySelector('input[name="payment_method"]:checked');
            if (!selectedMethodRadio) {
                if (window.showToast) window.showToast('Please select a payment method.', 'error');
                return;
            }
            const method = selectedMethodRadio.value;
            const liveBal = readLiveWalletBalance();
            refreshWalletBalanceUi();

            try {
                if (method === 'card') {
                    const cardCheck = validateCardFormFields();
                    if (!cardCheck.valid) {
                        if (cardErrorMsgEl) cardErrorMsgEl.textContent = cardCheck.message;
                        throw new Error(cardCheck.message);
                    }
                    verifiedPaymentPayload = {
                        method: 'card',
                        cardNo: cardCheck.cardNo,
                        brand: cardCheck.brand,
                        expiryMonth: cardCheck.expiryMonth,
                        expiryYear: cardCheck.expiryYear,
                        holderName: cardCheck.holderName,
                        saveCard: !!(document.getElementById('save-card-checkbox')?.checked)
                    };
                } else if (method === 'upi') {
                    const upiId = (document.getElementById('upi-id')?.value || '').trim();
                    if (!/^[\w.-]+@[\w.-]+$/.test(upiId)) {
                        throw new Error('Invalid UPI ID format (e.g. name@bank).');
                    }
                    verifiedPaymentPayload = {
                        method: 'upi',
                        upiId,
                        saveUpi: !!(document.getElementById('save-upi-checkbox')?.checked)
                    };
                } else if (method === 'netbanking') {
                    const bank = document.getElementById('bank-select')?.value || '';
                    if (!bank) throw new Error('Please select a bank.');
                    verifiedPaymentPayload = { method: 'netbanking', bank };
                } else if (method === 'wallet') {
                    if (liveBal < checkoutTotals.total) {
                        throw new Error('Insufficient Demo Wallet balance.');
                    }
                    verifiedPaymentPayload = { method: 'wallet' };
                } else if (method === 'emi') {
                    const emiPlan = document.querySelector('input[name="emi_plan"]:checked');
                    if (!emiPlan) throw new Error('Please select an EMI plan.');
                    verifiedPaymentPayload = { method: 'emi', months: emiPlan.value };
                } else if (method === 'cod') {
                    verifiedPaymentPayload = { method: 'cod' };
                } else {
                    throw new Error('Unsupported payment method.');
                }

                stepPaymentValid = true;
                pendingOrderToken = generateOrderToken();
                recalculateTotals();
                renderReviewStep();
                markCompleted('payment');
                setActiveStep('review');
                if (window.showToast) window.showToast('Details verified! Review your order below.', 'success');
            } catch (err) {
                stepPaymentValid = false;
                pendingOrderToken = '';
                if (window.showToast) window.showToast(err.message || String(err), 'error');
            }
        });
    }

    function simulatePaymentExecution(payload, orderTotal) {
        return new Promise((resolve, reject) => {
            if (!payload || !payload.method) {
                reject('Please complete payment selection first.');
                return;
            }
            const delayMs = payload.method === 'cod' ? 50 : 250;

            if (payload.method === 'card') {
                const num = payload.cardNo;
                setTimeout(() => {
                    if (num === '4000000000000002') {
                        reject('Card declined by issuer (Demo test card 4000...0002). Please check your details and retry.');
                        return;
                    }
                    if (num === '4000000000009995') {
                        reject('Insufficient funds on card (Demo test card 4000...9995). Please try another card or method.');
                        return;
                    }
                    // Save metadata ONLY when explicitly checked (never full card or CVV)
                    if (payload.saveCard) {
                        const metadata = {
                            brand: payload.brand,
                            last4: num.slice(-4),
                            expiryMonth: payload.expiryMonth,
                            expiryYear: payload.expiryYear,
                            holderName: payload.holderName
                        };
                        if (typeof setSavedCard === 'function') setSavedCard(metadata);
                        else setItem('srimart_saved_card', metadata);
                    }
                    resolve({ paymentStatus: 'Paid' });
                }, delayMs);
                return;
            }

            if (payload.method === 'upi') {
                const spinner = document.getElementById('upi-spinner');
                if (spinner) spinner.classList.remove('hidden');
                setTimeout(() => {
                    if (spinner) spinner.classList.add('hidden');
                    if (payload.saveUpi) {
                        if (typeof setSavedUpi === 'function') setSavedUpi(payload.upiId);
                        else setItem('srimart_saved_upi', payload.upiId);
                    }
                    resolve({ paymentStatus: 'Paid' });
                }, delayMs);
                return;
            }

            if (payload.method === 'netbanking') {
                const msg = document.getElementById('bank-redirect-msg');
                if (msg) msg.classList.remove('hidden');
                setTimeout(() => {
                    if (msg) msg.classList.add('hidden');
                    resolve({ paymentStatus: 'Paid' });
                }, delayMs);
                return;
            }

            if (payload.method === 'wallet') {
                const liveBal = readLiveWalletBalance();
                if (liveBal < orderTotal) {
                    const walletErr = document.getElementById('wallet-error');
                    if (walletErr) walletErr.classList.remove('hidden');
                    reject('Insufficient Demo Wallet balance. Please top up or choose another method.');
                    return;
                }
                setTimeout(() => resolve({ paymentStatus: 'Paid', debitWalletAmount: orderTotal }), delayMs);
                return;
            }

            if (payload.method === 'emi' || payload.method === 'cod') {
                setTimeout(() => resolve({
                    paymentStatus: payload.method === 'cod' ? 'Pending COD' : 'Paid'
                }), delayMs);
                return;
            }

            reject('Unknown payment method.');
        });
    }

    // --- 11. Unique Order ID Generator across ALL user order stores ---
    function collectAllExistingOrderIds() {
        const ids = new Set();
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key || !key.startsWith('srimart_orders_')) continue;
                const raw = localStorage.getItem(key);
                if (!raw) continue;
                const list = typeof safeParse === 'function' ? safeParse(raw, []) : (function() { try { return JSON.parse(raw); } catch(e) { return []; } })();
                if (Array.isArray(list)) {
                    list.forEach(o => { if (o && o.id) ids.add(String(o.id)); });
                }
            }
        } catch (e) {}
        return ids;
    }

    function generateUniqueOrderId() {
        const existingIds = collectAllExistingOrderIds();
        const now = new Date();
        const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
        const chars = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
        for (let attempt = 0; attempt < 20; attempt++) {
            let randPart = '';
            for (let j = 0; j < 5; j++) {
                randPart += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            const candidate = `SM${datePart}${randPart}`;
            if (!existingIds.has(candidate)) return candidate;
        }
        const fallbackRand = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
            ? crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()
            : (Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase());
        return `SM${datePart}${fallbackRand}`;
    }

    // --- 12. Place Order Handler ---
    const payBtn = document.getElementById('place-order-btn');
    if (payBtn) {
        payBtn.addEventListener('click', async () => {
            if (orderInFlight || orderPlaced) return;
            if (!stepDeliveryValid || !stepPaymentValid || !pendingOrderToken || consumedTokens.has(pendingOrderToken)) {
                if (window.showToast) window.showToast('Complete delivery and payment details before placing your order.', 'error');
                return;
            }

            // Fresh blocked check
            if (typeof enforceActiveUserSession === 'function') {
                const liveUser = enforceActiveUserSession({ redirectToLogin: true });
                if (!liveUser) return;
            }

            // Re-validate full address at Place Order
            const addrCheck = validateDeliveryInputs(true);
            if (!addrCheck.valid) {
                stepDeliveryValid = false;
                invalidateReviewStep();
                setActiveStep('delivery');
                if (window.showToast) window.showToast('Please fix the delivery address fields.', 'error');
                return;
            }
            validatedDeliveryAddress = { ...addrCheck.sanitized };

            // Fresh cart & stock verification
            const currentCart = getActiveSourceItems();
            if (!Array.isArray(currentCart) || currentCart.length === 0) {
                if (window.showToast) window.showToast('Your cart is empty.', 'error');
                window.location.href = window.adjustUrl('cart.html');
                return;
            }
            if (!validateCheckoutStock(currentCart).valid) {
                if (window.showToast) window.showToast('Some items in your cart are out of stock.', 'error');
                return;
            }

            // Recompute fresh totals & revalidate coupon
            const latestTotals = recalculateTotals();
            const tokenForSubmission = pendingOrderToken;

            orderInFlight = true;
            payBtn.disabled = true;
            payBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Payment...';

            const payloadToRun = verifiedPaymentPayload;

            try {
                const payResult = await simulatePaymentExecution(payloadToRun, latestTotals.total);
                clearSensitiveCardInputs();

                // Build and save order FIRST (before debiting wallet)
                const orders = Array.isArray(getOrders()) ? [...getOrders()] : [];
                const productsData = getProductsCatalog();
                const orderId = generateUniqueOrderId();
                const nowIso = new Date().toISOString();

                const newOrder = {
                    id: orderId,
                    userId: user.id,
                    date: nowIso,
                    status: 'Processing',
                    statusHistory: [{ status: 'Processing', updatedAt: nowIso }],
                    customerName: validatedDeliveryAddress.name,
                    customerPhone: validatedDeliveryAddress.phone,
                    shippingAddress: { ...validatedDeliveryAddress },
                    shippingSpeed: selectedShippingSpeed,
                    paymentMethod: payloadToRun.method,
                    paymentStatus: payResult.paymentStatus,
                    subtotal: latestTotals.subtotal,
                    originalSubtotal: latestTotals.originalSubtotal,
                    discount: latestTotals.couponDiscount || 0,
                    deliveryFee: latestTotals.deliveryFee || 0,
                    giftWrapFee: latestTotals.giftWrapFee || 0,
                    tax: latestTotals.tax || 0,
                    couponCode: activeCouponCode || null,
                    total: latestTotals.total,
                    items: currentCart.map(item => {
                        const p = productsData.find(prod => prod && prod.id === item.id);
                        return {
                            id: item.id,
                            name: p ? p.name : 'Product',
                            image: (p && Array.isArray(p.images) && p.images[0]) ? p.images[0] : '',
                            originalPrice: p ? (Number(p.price) || 0) : 0,
                            discountPrice: p ? (Number(p.discountPrice) || 0) : 0,
                            quantity: item.quantity
                        };
                    })
                };

                orders.push(newOrder);
                setOrders(orders);

                // Wallet: debit ONLY AFTER order is saved (roll back order if debit fails)
                if (payloadToRun.method === 'wallet') {
                    const liveBalNow = readLiveWalletBalance();
                    if (liveBalNow < latestTotals.total) {
                        orders.pop();
                        setOrders(orders);
                        throw new Error('Insufficient Demo Wallet balance at payment confirmation. Order was rolled back.');
                    }
                    try {
                        const nextBal = liveBalNow - latestTotals.total;
                        if (typeof setWalletBalance === 'function') setWalletBalance(nextBal);
                        else setItem('srimart_wallet', nextBal);
                        if (typeof addWalletTransaction === 'function') {
                            addWalletTransaction({
                                type: 'debit',
                                amount: latestTotals.total,
                                description: `Order payment (${orderId})`,
                                orderId,
                                balanceAfter: nextBal
                            });
                        }
                    } catch (walletErr) {
                        orders.pop();
                        setOrders(orders);
                        throw new Error('Could not debit wallet. Order was rolled back.');
                    }
                }

                // Consume token permanently on order save success
                consumedTokens.add(tokenForSubmission);
                orderPlaced = true;
                orderInFlight = false;
                pendingOrderToken = '';

                // Deduct inventory stock via shared helper
                if (typeof adjustProductStockBatch === 'function') {
                    adjustProductStockBatch(currentCart.map(i => ({ id: i.id, delta: -(Number(i.quantity) || 1) })));
                }

                // Record per-user & global coupon usage
                if (activeCouponCode) {
                    if (typeof recordUserCouponUsage === 'function') {
                        recordUserCouponUsage(activeCouponCode);
                    }
                    try {
                        const usageMap = (typeof safeParse === 'function' ? safeParse('srimart_coupon_usage', {}) : JSON.parse(localStorage.getItem('srimart_coupon_usage') || '{}')) || {};
                        usageMap[activeCouponCode] = (Number(usageMap[activeCouponCode]) || 0) + 1;
                        localStorage.setItem('srimart_coupon_usage', JSON.stringify(usageMap));
                    } catch (e) {}
                    removeItem('srimart_applied_coupon');
                }
                writeCheckoutOptions('', false);

                // Save delivery address if requested
                if (saveAddressCheckbox && saveAddressCheckbox.checked) {
                    const labelVal = (saveAddressLabelInput?.value || 'Home').trim().slice(0, 40) || 'Home';
                    const existingAddrs = typeof window.getNormalizedAddresses === 'function'
                        ? window.getNormalizedAddresses()
                        : getItem('srimart_addresses', []);
                    const dup = existingAddrs.some(a =>
                        a &&
                        String(a.address || '').toLowerCase() === validatedDeliveryAddress.address.toLowerCase() &&
                        String(a.pincode || '') === validatedDeliveryAddress.pincode
                    );
                    if (!dup) {
                        const nextList = [...existingAddrs, {
                            id: typeof generateId === 'function' ? generateId('addr_') : ('addr_' + (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : (Date.now() + '_' + Math.random().toString(36).slice(2, 8)))),
                            label: labelVal,
                            ...validatedDeliveryAddress,
                            isDefault: existingAddrs.length === 0
                        }];
                        if (typeof window.saveNormalizedAddresses === 'function') {
                            window.saveNormalizedAddresses(nextList);
                        } else {
                            setItem('srimart_addresses', nextList);
                        }
                    }
                }

                // Clear checkout source BEFORE redirect
                if (isBuyNowMode) {
                    if (typeof removeItem === 'function') removeItem('srimart_buy_now');
                    try { localStorage.removeItem('srimart_buy_now'); } catch (e) {}
                    try { sessionStorage.removeItem('srimart_pending_buy_now'); } catch (e) {}
                } else {
                    setCart([]);
                }

                // Keep button disabled until redirect
                payBtn.disabled = true;
                payBtn.innerHTML = '<i class="fas fa-check"></i> Order Confirmed! Redirecting...';
                window.location.href = window.adjustUrl(`order-success.html?orderId=${encodeURIComponent(orderId)}`);
            } catch (err) {
                clearSensitiveCardInputs();
                orderInFlight = false;
                if (!orderPlaced) {
                    payBtn.disabled = false;
                    payBtn.innerHTML = 'Place Order';
                    // Keep cart intact & display retry error clearly
                    if (payloadToRun && payloadToRun.method === 'card' && cardErrorMsgEl) {
                        cardErrorMsgEl.textContent = typeof err === 'string' ? err : (err?.message || 'Payment failed. Please retry.');
                    }
                    const errText = typeof err === 'string' ? err : (err?.message || 'Payment failed. Your cart is safe — please check your details and retry.');
                    if (window.showToast) window.showToast(errText, 'error');
                }
            }
        });
    }

    // --- 13. Initializations ---
    computeDeliveryDates();
    validateCheckoutStock(cart);
    recalculateTotals();
    renderSavedAddresses();
    refreshStepLocks();
    updateStepperUi('delivery');
});
