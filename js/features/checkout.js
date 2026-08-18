document.addEventListener('DOMContentLoaded', () => {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = window.adjustUrl('login.html');
        return;
    }

    let isBuyNowMode = new URLSearchParams(window.location.search).get('mode') === 'buynow';
    let cart = [];
    if (isBuyNowMode) {
        cart = getItem('srimart_buy_now', []);
    } else {
        cart = getCart();
    }
    if (cart.length === 0) {
        window.location.href = window.adjustUrl('cart.html');
        return;
    }

    const productsData = window.SriMartData ? window.SriMartData.products : [];

    // --- Step Management ---
    const steps = {
        delivery: { card: document.getElementById('step-delivery'), content: document.getElementById('content-delivery') },
        payment: { card: document.getElementById('step-payment'), content: document.getElementById('content-payment') },
        review: { card: document.getElementById('step-review'), content: document.getElementById('content-review') }
    };

    function setActiveStep(stepName) {
        Object.values(steps).forEach(s => {
            if (s.card) s.card.classList.remove('active');
        });
        if (steps[stepName] && steps[stepName].card) {
            steps[stepName].card.classList.add('active');
        }
    }

    function markCompleted(stepName) {
        if (steps[stepName] && steps[stepName].card) {
            steps[stepName].card.classList.add('completed');
        }
    }

    // --- Saved Addresses ---
    const savedAddressesContainer = document.getElementById('saved-addresses-container');
    const savedAddressesList = document.getElementById('saved-addresses-list');
    
    function renderSavedAddresses() {
        const addresses = getItem('srimart_addresses', []);
        if (addresses.length > 0 && savedAddressesContainer && savedAddressesList) {
            savedAddressesContainer.classList.remove('hidden');
            savedAddressesList.innerHTML = addresses.map((addr, idx) => `
                <div class="saved-address-card" data-index="${idx}" style="border: 1px solid var(--border-color); padding: 15px; border-radius: 8px; cursor: pointer; background: var(--bg-card); transition: transform 0.2s;">
                    <div style="font-weight: 600; margin-bottom: 5px; color: var(--text-primary);">${addr.label}</div>
                    <div style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 5px;">${addr.full}</div>
                    <div style="font-size: 0.85rem; font-weight: 500; color: var(--text-primary);">PIN: ${addr.pin}</div>
                </div>
            `).join('');
            
            savedAddressesList.querySelectorAll('.saved-address-card').forEach(card => {
                card.addEventListener('click', () => {
                    const idx = card.dataset.index;
                    const selectedAddr = addresses[idx];
                    
                    document.getElementById('name').value = user.name;
                    document.getElementById('phone').value = user.phone;
                    document.getElementById('pincode').value = selectedAddr.pin;
                    document.getElementById('address').value = selectedAddr.full;
                    document.getElementById('locality').value = 'Saved Locality';
                    document.getElementById('city').value = 'Saved City';
                    document.getElementById('state').value = 'Saved State';
                    
                    if (window.showToast) window.showToast('Address selected!', 'success');
                    
                    markCompleted('delivery');
                    setActiveStep('payment');
                });
            });
        }
    }

    // --- Delivery Form ---
    const deliveryForm = document.getElementById('delivery-form');
    if (deliveryForm) {
        deliveryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            FormValidation.clearAllErrors(deliveryForm);

            let isValid = true;
            const requiredFields = ['name', 'phone', 'pincode', 'address', 'city', 'state'];
            
            requiredFields.forEach(fieldId => {
                const el = document.getElementById(fieldId);
                if (el && !el.value.trim()) {
                    FormValidation.showError(el, 'This field is required');
                    isValid = false;
                }
            });

            if (isValid) {
                markCompleted('delivery');
                setActiveStep('payment');
            }
        });
    }

    // --- Geolocation Map ---
    const checkoutMapEl = document.getElementById('checkout-map');
    if (checkoutMapEl && typeof L !== 'undefined') {
        let center = [12.9716, 77.5946]; // Default center (Bangalore)
        
        const savedLoc = JSON.parse(localStorage.getItem('srimart_delivery_loc'));
        if (savedLoc) {
            center = [savedLoc.lat, savedLoc.lng];
        }

        const map = L.map('checkout-map').setView(center, 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        const marker = L.marker(center, {
            draggable: true
        }).addTo(map);

        async function reverseGeocode(lat, lng) {
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
                const data = await response.json();
                
                if (data && data.address) {
                    const addr = data.address;
                    const addressField = document.getElementById('address');
                    const cityField = document.getElementById('city');
                    const stateField = document.getElementById('state');
                    
                    if (addressField) {
                        const street = addr.road || addr.suburb || addr.neighbourhood || '';
                        addressField.value = street;
                    }
                    if (cityField) {
                        const city = addr.city || addr.town || addr.village || addr.county || '';
                        cityField.value = city;
                    }
                    if (stateField) {
                        stateField.value = addr.state || '';
                    }
                }
            } catch (err) {
                console.error("Reverse geocoding failed", err);
            }
        }

        marker.on('dragend', function () {
            const pos = marker.getLatLng();
            localStorage.setItem('srimart_delivery_loc', JSON.stringify({lat: pos.lat, lng: pos.lng}));
            reverseGeocode(pos.lat, pos.lng);
        });

        if (!savedLoc && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                const pos = [position.coords.latitude, position.coords.longitude];
                map.setView(pos, 15);
                marker.setLatLng(pos);
                localStorage.setItem('srimart_delivery_loc', JSON.stringify({lat: pos[0], lng: pos[1]}));
                reverseGeocode(pos[0], pos[1]);
            });
        }
    }

    // --- Order Summary ---
    const checkoutItemsList = document.getElementById('checkout-items-list');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const discountEl = document.getElementById('checkout-discount');
    const deliveryEl = document.getElementById('checkout-delivery');
    const totalEl = document.getElementById('checkout-total');

    // Retrieve totals from sessionStorage
    const lastTotals = JSON.parse(sessionStorage.getItem('srimart_last_totals')) || {
        subtotal: 0,
        originalSubtotal: 0,
        couponDiscount: 0,
        deliveryFee: 0,
        giftWrapFee: 0,
        tax: 0,
        total: 0
    };

    let checkoutTotals = { ...lastTotals };
    let selectedShippingSpeed = 'standard';

    function recalculateTotals() {
        let sub = 0;
        let orig = 0;
        cart.forEach(item => {
            const p = productsData.find(prod => prod.id === item.id);
            if (p) {
                sub += p.discountPrice * item.quantity;
                orig += p.price * item.quantity;
            }
        });

        let delivery = 0;
        if (selectedShippingSpeed === 'standard') {
            delivery = sub > 500 ? 0 : 50;
        } else if (selectedShippingSpeed === 'express') {
            delivery = 99;
        } else if (selectedShippingSpeed === 'sameday') {
            delivery = 199;
        }

        const couponDiscount = lastTotals.couponDiscount || 0;
        const total = sub - couponDiscount + delivery;
        const gstAmount = Math.round(total * 0.18 / 1.18); // GST inclusive total calculations

        checkoutTotals = {
            subtotal: sub,
            originalSubtotal: orig,
            couponDiscount: couponDiscount,
            deliveryFee: delivery,
            tax: gstAmount,
            total: total
        };

        if (subtotalEl) subtotalEl.textContent = formatPrice(orig);
        if (discountEl) {
            const discText = couponDiscount > 0 ? `-${formatPrice(couponDiscount)}` : formatPrice(0);
            discountEl.textContent = discText;
        }
        if (deliveryEl) {
            deliveryEl.innerHTML = delivery === 0 
                ? '<span style="color:var(--success-color); font-weight:600;">Free</span>' 
                : formatPrice(delivery);
        }
        if (totalEl) totalEl.textContent = formatPrice(total);

        // Update items count
        const countEl = document.getElementById('checkout-items-count');
        if (countEl) countEl.textContent = `Price (${cart.length} items)`;

        // Render EMI plans
        renderEMIPlans(total);
    }

    function renderReviewItems() {
        const reviewContainer = document.getElementById('review-items');
        if (!reviewContainer) return;

        reviewContainer.innerHTML = cart.map(item => {
            const p = productsData.find(prod => prod.id === item.id);
            if (!p) return '';
            return `
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.9rem; padding: 10px 0; border-bottom:1px solid var(--border-color);">
                    <div style="color:var(--text-primary); font-weight: 500;">${p.name} <span style="color:var(--text-secondary); font-size:0.8rem;">x${item.quantity}</span></div>
                    <div style="font-weight:700; color:var(--text-primary);">${formatPrice(p.discountPrice * item.quantity)}</div>
                </div>
            `;
        }).join('');

        const rSub = document.getElementById('review-subtotal');
        const rDisc = document.getElementById('review-discount');
        const rDel = document.getElementById('review-delivery');
        const rTax = document.getElementById('review-tax');
        const rGrand = document.getElementById('review-grand-total');

        if (rSub) rSub.textContent = formatPrice(checkoutTotals.originalSubtotal);
        if (rDisc) rDisc.textContent = checkoutTotals.couponDiscount > 0 ? `-${formatPrice(checkoutTotals.couponDiscount)}` : formatPrice(0);
        if (rDel) rDel.textContent = checkoutTotals.deliveryFee === 0 ? 'Free' : formatPrice(checkoutTotals.deliveryFee);
        if (rTax) rTax.textContent = `${formatPrice(checkoutTotals.tax)} (18% GST Incl.)`;
        if (rGrand) rGrand.textContent = formatPrice(checkoutTotals.total);
    }

    function renderEMIPlans(grandTotal) {
        const emiContainer = document.getElementById('emi-plans-container');
        if (!emiContainer) return;

        const tenures = [3, 6, 9, 12];
        emiContainer.innerHTML = tenures.map((months, idx) => {
            const monthly = Math.round(grandTotal / months);
            return `
                <label style="border: 1px solid var(--border-color); border-radius: 6px; padding: 10px 15px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; background: var(--bg-card); margin-bottom: 5px; box-shadow: var(--shadow-sm);">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <input type="radio" name="emi_plan" value="${months}" ${idx === 0 ? 'checked' : ''} style="accent-color: var(--primary-color);">
                        <span style="font-weight: 600; font-size: 0.85rem; color: var(--text-primary);">${months} Months Plan</span>
                    </div>
                    <span style="font-weight: 700; color: var(--primary-color); font-size: 0.85rem;">${formatPrice(monthly)}/mo</span>
                </label>
            `;
        }).join('');
    }

    // Listen for shipping speed changes
    document.querySelectorAll('input[name="shipping_speed"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            document.querySelectorAll('.shipping-card').forEach(card => {
                card.classList.remove('active');
                card.style.border = '1px solid var(--border-color)';
                card.style.background = 'transparent';
            });
            
            const selectedLabel = e.target.closest('.shipping-card');
            if (selectedLabel) {
                selectedLabel.classList.add('active');
                selectedLabel.style.border = '2px solid var(--primary-color)';
                selectedLabel.style.background = 'rgba(0,0,0,0.01)';
            }
            selectedShippingSpeed = e.target.value;
            recalculateTotals();
        });
    });

    // --- Payment Switch logic ---
    const methodRadios = document.querySelectorAll('input[name="payment_method"]');
    const paymentForms = document.querySelectorAll('.payment-form-wrapper');

    methodRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            paymentForms.forEach(form => form.classList.add('hidden'));
            const targetForm = document.getElementById(`${radio.value}-form-wrapper`);
            if (targetForm) targetForm.classList.remove('hidden');
        });
    });

    // --- Wallet Balance init ---
    if (!localStorage.getItem('srimart_wallet')) {
        localStorage.setItem('srimart_wallet', '50000');
    }
    const walletBalance = parseInt(localStorage.getItem('srimart_wallet'), 10);
    const walletDisplay = document.getElementById('wallet-balance-display');
    if (walletDisplay) {
        walletDisplay.textContent = formatPrice(walletBalance);
    }

    // Card Input Formatting
    const cardInput = document.getElementById('card-number');
    if (cardInput) {
        cardInput.addEventListener('input', function(e) {
            let val = e.target.value.replace(/\D/g, '');
            if (val.length > 0) {
                val = val.match(/.{1,4}/g).join(' ');
            }
            e.target.value = val;
        });
    }

    const savedCard = localStorage.getItem('srimart_saved_card');
    if (savedCard) {
        const savedContainer = document.getElementById('saved-card-container');
        if (savedContainer) {
            savedContainer.classList.remove('hidden');
            document.getElementById('saved-card-mask').textContent = savedCard;
            document.getElementById('use-saved-card-btn').addEventListener('click', () => {
                document.getElementById('card-number').value = '4111 1111 1111 ' + savedCard.slice(-4);
                document.getElementById('card-expiry').value = '12/28';
                document.getElementById('card-cvv').value = '123';
                document.getElementById('card-name').value = 'SriMart User';
                if(window.showToast) window.showToast('Card details auto-filled', 'success');
            });
        }
    }

    // Luhn Algorithm validation
    function luhnCheck(num) {
        let arr = (num + '').split('').reverse().map(x => parseInt(x, 10));
        let lastDigit = arr.splice(0, 1)[0];
        let sum = arr.reduce((acc, val, i) => (i % 2 !== 0 ? acc + val : acc + ((val * 2) % 9) || 9), 0);
        sum += lastDigit;
        return sum % 10 === 0;
    }

    async function processPayment(paymentMethod, orderTotal) {
        return new Promise((resolve, reject) => {
            if (!paymentMethod) {
                reject("Please select a payment method.");
                return;
            }

            if (paymentMethod !== 'cod' && Math.random() < 0.1) {
                setTimeout(() => reject("Payment Gateway Error: Simulation Failed. Please retry."), 1000);
                return;
            }

            switch(paymentMethod) {
                case 'card':
                    const cardNo = document.getElementById('card-number').value.replace(/\s/g, '');
                    const expiry = document.getElementById('card-expiry').value;
                    const cvv = document.getElementById('card-cvv').value;
                    const name = document.getElementById('card-name').value;
                    
                    if (cardNo.length < 13 || !luhnCheck(cardNo)) {
                        reject("Invalid Card Number.");
                        return;
                    }
                    if (!expiry.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/)) {
                        reject("Invalid Expiry (MM/YY).");
                        return;
                    }
                    if (!cvv.match(/^[0-9]{3,4}$/)) {
                        reject("Invalid CVV.");
                        return;
                    }
                    if (!name.trim()) {
                        reject("Name on card required.");
                        return;
                    }
                    
                    const saveCardCb = document.getElementById('save-card-checkbox');
                    if (saveCardCb && saveCardCb.checked) {
                        localStorage.setItem('srimart_saved_card', '•••• ' + cardNo.slice(-4));
                    }
                    setTimeout(() => resolve(true), 1500);
                    break;
                    
                case 'upi':
                    const upiId = document.getElementById('upi-id').value;
                    if (!upiId.match(/^[\w.-]+@[\w.-]+$/)) {
                        reject("Invalid UPI ID format (e.g. name@bank).");
                        return;
                    }
                    const spinner = document.getElementById('upi-spinner');
                    if (spinner) spinner.classList.remove('hidden');
                    setTimeout(() => {
                        if (spinner) spinner.classList.add('hidden');
                        resolve(true);
                    }, 2000);
                    break;
                    
                case 'netbanking':
                    const bank = document.getElementById('bank-select').value;
                    if (!bank) {
                        reject("Please select a bank.");
                        return;
                    }
                    const msg = document.getElementById('bank-redirect-msg');
                    if (msg) msg.classList.remove('hidden');
                    setTimeout(() => {
                        if (msg) msg.classList.add('hidden');
                        resolve(true);
                    }, 2000);
                    break;
                    
                case 'wallet':
                    if (walletBalance < orderTotal) {
                        const walletErr = document.getElementById('wallet-error');
                        if (walletErr) walletErr.classList.remove('hidden');
                        reject("Insufficient wallet balance.");
                        return;
                    }
                    localStorage.setItem('srimart_wallet', (walletBalance - orderTotal).toString());
                    setTimeout(() => resolve(true), 1000);
                    break;
                    
                case 'emi':
                    const emiPlan = document.querySelector('input[name="emi_plan"]:checked');
                    if (!emiPlan) {
                        reject("Please select an EMI plan.");
                        return;
                    }
                    setTimeout(() => resolve(true), 1500);
                    break;

                case 'cod':
                    resolve(true);
                    break;
                    
                default:
                    reject("Unknown payment method.");
            }
        });
    }

    // --- Payment Form Submit (Transition to Step 3: Review) ---
    const paymentForm = document.getElementById('payment-form');
    if (paymentForm) {
        paymentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const selectedMethodRadio = document.querySelector('input[name="payment_method"]:checked');
            if (!selectedMethodRadio) {
                if (window.showToast) showToast('Please select a payment method', 'error');
                else alert('Please select a payment method');
                return;
            }
            
            const method = selectedMethodRadio.value;
            try {
                // Dry-run input validations before moving forward
                if (method === 'card') {
                    const cardNo = document.getElementById('card-number').value.replace(/\s/g, '');
                    const expiry = document.getElementById('card-expiry').value;
                    const cvv = document.getElementById('card-cvv').value;
                    const name = document.getElementById('card-name').value;
                    if (cardNo.length < 13 || !luhnCheck(cardNo)) {
                        throw new Error("Invalid Card Number.");
                    }
                    if (!expiry.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/)) {
                        throw new Error("Invalid Expiry (MM/YY).");
                    }
                    if (!cvv.match(/^[0-9]{3,4}$/)) {
                        throw new Error("Invalid CVV.");
                    }
                    if (!name.trim()) {
                        throw new Error("Name on card required.");
                    }
                } else if (method === 'upi') {
                    const upiId = document.getElementById('upi-id').value;
                    if (!upiId.match(/^[\w.-]+@[\w.-]+$/)) {
                        throw new Error("Invalid UPI ID format (e.g. name@bank).");
                    }
                } else if (method === 'netbanking') {
                    const bank = document.getElementById('bank-select').value;
                    if (!bank) {
                        throw new Error("Please select a bank.");
                    }
                } else if (method === 'wallet') {
                    if (walletBalance < checkoutTotals.total) {
                        throw new Error("Insufficient wallet balance.");
                    }
                } else if (method === 'emi') {
                    const emiPlan = document.querySelector('input[name="emi_plan"]:checked');
                    if (!emiPlan) {
                        throw new Error("Please select an EMI plan.");
                    }
                }

                // If validations pass, populate review summary and progress to next step
                renderReviewItems();
                markCompleted('payment');
                setActiveStep('review');
                
                if (window.showToast) window.showToast('Payment details verified!', 'success');
            } catch (err) {
                if (window.showToast) showToast(err.message, 'error');
                else alert(err.message);
            }
        });
    }

    // --- Order Booking ---
    const payBtn = document.getElementById('place-order-btn');
    if (payBtn) {
        payBtn.addEventListener('click', async () => {
            const selectedMethodRadio = document.querySelector('input[name="payment_method"]:checked');
            if (!selectedMethodRadio) {
                if (window.showToast) showToast('Please select a payment method', 'error');
                return;
            }
            const paymentMethod = selectedMethodRadio.value;

            payBtn.disabled = true;
            payBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Payment...';

            try {
                await processPayment(paymentMethod, checkoutTotals.total);
                
                // Payment success: Book Order
                const orders = getOrders();
                const newOrder = {
                    id: 'SM' + Math.floor(Math.random() * 900000 + 100000),
                    date: new Date().toISOString(),
                    status: 'Processing',
                    total: checkoutTotals.total,
                    items: cart.map(item => {
                        const p = productsData.find(prod => prod.id === item.id);
                        return {
                            id: item.id,
                            name: p ? p.name : 'Unknown Product',
                            quantity: item.quantity,
                            discountPrice: p ? p.discountPrice : 0
                        };
                    })
                };
                orders.push(newOrder);
                setOrders(orders);

                // Empty checkout source
                if (isBuyNowMode) {
                    localStorage.removeItem('srimart_buy_now');
                } else {
                    setCart([]);
                }

                // Show success container
                const orderSuccessOverlay = document.getElementById('order-success-overlay');
                if (orderSuccessOverlay) {
                    document.getElementById('success-order-id').textContent = '#' + newOrder.id;
                    
                    let delDate = new Date();
                    if (selectedShippingSpeed === 'sameday') {
                        document.getElementById('success-delivery-date').textContent = 'Today';
                    } else if (selectedShippingSpeed === 'express') {
                        delDate.setDate(delDate.getDate() + 1);
                        document.getElementById('success-delivery-date').textContent = delDate.toDateString() + ' (Express)';
                    } else {
                        delDate.setDate(delDate.getDate() + 3);
                        document.getElementById('success-delivery-date').textContent = delDate.toDateString() + ' (Standard)';
                    }

                    // Hide checkout wizard
                    const wiz = document.getElementById('checkout-wizard');
                    if (wiz) wiz.classList.add('hidden');
                    orderSuccessOverlay.classList.remove('hidden');
                    
                    if (window.showToast) showToast('Order placed successfully!', 'success');
                } else {
                    alert(`Order ${newOrder.id} placed successfully!`);
                    window.location.href = window.adjustUrl('profile.html#orders');
                }

            } catch (err) {
                if (window.showToast) showToast(err, 'error');
                else alert(err);
            } finally {
                payBtn.disabled = false;
                payBtn.innerHTML = 'Place Order';
            }
        });
    }

    // Initializations
    recalculateTotals();
    renderSavedAddresses();
    if (checkoutItemsList) {
        checkoutItemsList.innerHTML = cart.map(item => {
            const p = productsData.find(prod => prod.id === item.id);
            if (!p) return '';
            return `
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.9rem; padding: 6px 0; border-bottom:1px solid var(--border-color);">
                    <div style="color:var(--text-primary);">${p.name} <span style="color:var(--text-secondary); font-size:0.8rem;">x${item.quantity}</span></div>
                    <div style="font-weight:600; color:var(--text-primary);">${formatPrice(p.discountPrice * item.quantity)}</div>
                </div>
            `;
        }).join('');
    }
});
