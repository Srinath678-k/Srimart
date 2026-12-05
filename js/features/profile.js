document.addEventListener('DOMContentLoaded', () => {
    const normPath = ((window.location && window.location.pathname) || '').replace(/\\/g, '/');
    if (normPath.endsWith('orders.html')) {
        window.location.replace(window.adjustUrl ? window.adjustUrl('profile.html#orders') : 'profile.html#orders');
        return;
    }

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

    // Hydrate latest profile metadata from user record if available
    const allUsersInitial = typeof getUsers === 'function' ? getUsers() : [];
    const matchedDbUser = Array.isArray(allUsersInitial) ? allUsersInitial.find(u => u && u.id === user.id) : null;
    if (matchedDbUser) {
        user = {
            ...user,
            name: matchedDbUser.name || user.name,
            email: matchedDbUser.email || '',
            dob: matchedDbUser.dob || '',
            gender: matchedDbUser.gender || ''
        };
    }

    const adminLinkSidebar = document.getElementById('admin-link-sidebar');
    if (adminLinkSidebar) {
        if (user && (user.role === 'admin' || user.isAdmin)) {
            adminLinkSidebar.classList.remove('hidden');
        } else {
            adminLinkSidebar.classList.add('hidden');
        }
    }

    function refreshUserIdentityDisplay() {
        const displayName = user.name || 'User';
        const initialChar = displayName.trim().charAt(0).toUpperCase() || 'U';
        const phoneStr = user.phone || '';
        const emailStr = user.email || '';

        document.querySelectorAll('.user-name-display').forEach(el => {
            el.textContent = displayName;
        });
        document.querySelectorAll('.user-phone-display').forEach(el => {
            el.textContent = phoneStr;
        });

        const dashEmailEl = document.getElementById('dash-user-email');
        if (dashEmailEl) {
            dashEmailEl.textContent = emailStr;
        }

        const safeAvatar = (typeof getAvatar === 'function') ? getAvatar() : '';
        const avatarWraps = [
            { wrapId: 'user-avatar-wrap', initialId: 'user-avatar-initial', alt: displayName },
            { wrapId: 'hub-avatar-wrap', initialId: 'hub-avatar-initial', alt: displayName },
            { wrapId: 'dash-avatar-wrap', initialId: 'dash-avatar-initial', alt: displayName },
            { wrapId: 'edit-avatar-wrap', initialId: 'edit-avatar-initial', alt: displayName }
        ];

        avatarWraps.forEach(({ wrapId, initialId, alt }) => {
            const wrap = document.getElementById(wrapId);
            if (!wrap) return;
            if (safeAvatar) {
                wrap.innerHTML = `<img src="${safeAvatar}" alt="${escapeHtml(alt)}">`;
            } else {
                wrap.innerHTML = `<span id="${initialId}">${escapeHtml(initialChar)}</span>`;
            }
        });

        const removePhotoBtn = document.getElementById('remove-avatar-btn');
        if (removePhotoBtn) {
            removePhotoBtn.classList.toggle('hidden', !safeAvatar);
        }

        if (typeof window.refreshNavbarAvatar === 'function') {
            window.refreshNavbarAvatar();
        }
    }

    refreshUserIdentityDisplay();

    // --- Profile Photo Upload (JPG/PNG/WebP, max 3 MB, cropped 256x256 via canvas) ---
    const avatarInput = document.getElementById('avatar-file-input');
    const chooseAvatarBtn = document.getElementById('choose-avatar-btn');
    const removeAvatarBtn = document.getElementById('remove-avatar-btn');
    const avatarErrorEl = document.getElementById('avatar-error');

    const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
    const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp)$/i;
    const MAX_AVATAR_BYTES = 3 * 1024 * 1024; // 3 MB

    if (chooseAvatarBtn && avatarInput) {
        chooseAvatarBtn.addEventListener('click', () => {
            if (avatarErrorEl) avatarErrorEl.textContent = '';
            avatarInput.click();
        });
    }

    function cropAndResizeAvatar(dataUrl, size = 256) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = size;
                    canvas.height = size;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        reject(new Error('Canvas context unavailable'));
                        return;
                    }
                    const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
                    const sx = Math.max(0, Math.floor(((img.naturalWidth || img.width) - side) / 2));
                    const sy = Math.max(0, Math.floor(((img.naturalHeight || img.height) - side) / 2));
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, size, size);
                    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
                    const resizedUrl = canvas.toDataURL('image/jpeg', 0.85);
                    resolve(resizedUrl);
                } catch (err) {
                    reject(err);
                }
            };
            img.onerror = () => reject(new Error('Failed to load selected image'));
            img.src = dataUrl;
        });
    }

    if (avatarInput) {
        avatarInput.addEventListener('change', (e) => {
            if (avatarErrorEl) avatarErrorEl.textContent = '';
            const file = e.target.files && e.target.files[0];
            if (!file) return;

            const typeValid = file.type
                ? ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())
                : ALLOWED_IMAGE_EXT.test(file.name || '');
            if (!typeValid) {
                const msg = 'Please select a valid JPG, PNG, or WebP image.';
                if (avatarErrorEl) avatarErrorEl.textContent = msg;
                if (window.showToast) window.showToast(msg, 'error');
                avatarInput.value = '';
                return;
            }

            if (file.size > MAX_AVATAR_BYTES) {
                const msg = 'Image must be 3 MB or smaller.';
                if (avatarErrorEl) avatarErrorEl.textContent = msg;
                if (window.showToast) window.showToast(msg, 'error');
                avatarInput.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = async (ev) => {
                try {
                    const rawDataUrl = ev.target && ev.target.result;
                    if (!rawDataUrl) throw new Error('Empty image data');
                    const resizedDataUrl = await cropAndResizeAvatar(rawDataUrl, 256);
                    if (typeof setAvatar === 'function') setAvatar(resizedDataUrl);
                    else setItem('srimart_avatar', resizedDataUrl);
                    refreshUserIdentityDisplay();
                    if (window.showToast) window.showToast('Profile photo updated!', 'success');
                } catch (err) {
                    const msg = 'Could not save profile photo. Try a smaller image.';
                    if (avatarErrorEl) avatarErrorEl.textContent = msg;
                    if (window.showToast) window.showToast(msg, 'error');
                } finally {
                    avatarInput.value = '';
                }
            };
            reader.onerror = () => {
                const msg = 'Failed to read selected file.';
                if (avatarErrorEl) avatarErrorEl.textContent = msg;
                if (window.showToast) window.showToast(msg, 'error');
                avatarInput.value = '';
            };
            reader.readAsDataURL(file);
        });
    }

    if (removeAvatarBtn) {
        removeAvatarBtn.addEventListener('click', () => {
            if (avatarErrorEl) avatarErrorEl.textContent = '';
            if (typeof setAvatar === 'function') setAvatar('');
            else removeItem('srimart_avatar');
            if (avatarInput) avatarInput.value = '';
            refreshUserIdentityDisplay();
            if (window.showToast) window.showToast('Profile photo removed.', 'info');
        });
    }

    // --- Logout with Confirmation Modal (Desktop + Mobile) ---
    const logoutBtn = document.getElementById('logout-btn');
    const mobileLogoutBtn = document.getElementById('mobile-logout-btn');
    const logoutModal = document.getElementById('logout-confirm-modal');
    const cancelLogoutBtn = document.getElementById('cancel-logout-modal');
    const confirmLogoutBtn = document.getElementById('confirm-logout-btn');

    function openLogoutConfirm(e) {
        if (e) e.preventDefault();
        if (logoutModal) {
            logoutModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        } else if (window.confirm && window.confirm('Are you sure you want to log out?')) {
            Auth.logout();
        }
    }

    if (logoutBtn) logoutBtn.addEventListener('click', openLogoutConfirm);
    if (mobileLogoutBtn) mobileLogoutBtn.addEventListener('click', openLogoutConfirm);
    if (cancelLogoutBtn && logoutModal) {
        cancelLogoutBtn.addEventListener('click', () => {
            logoutModal.classList.add('hidden');
            document.body.style.overflow = '';
        });
    }
    if (confirmLogoutBtn) {
        confirmLogoutBtn.addEventListener('click', () => {
            logoutModal?.classList.add('hidden');
            document.body.style.overflow = '';
            Auth.logout();
        });
    }

    // --- Edit Profile Form (name required, email optional validated, DOB, gender, phone readonly) ---
    const profileForm = document.getElementById('profile-form');
    const profileFormErr = document.getElementById('profile-form-error');
    const nameInput = document.getElementById('profile-name');
    const emailInput = document.getElementById('profile-email');
    const dobInput = document.getElementById('profile-dob');
    const genderInput = document.getElementById('profile-gender');
    const phoneInput = document.getElementById('profile-phone');
    const themeAccentInput = document.getElementById('theme-accent');

    if (nameInput) nameInput.value = user.name || '';
    if (emailInput) emailInput.value = user.email || '';
    if (dobInput) {
        dobInput.value = user.dob || '';
        dobInput.max = new Date().toISOString().split('T')[0];
    }
    if (genderInput) genderInput.value = user.gender || '';
    if (phoneInput) phoneInput.value = user.phone || '';

    if (themeAccentInput) {
        const currentAccent = typeof getAccent === 'function' ? getAccent() : '';
        if (currentAccent) themeAccentInput.value = currentAccent;
        themeAccentInput.addEventListener('change', () => {
            const newColor = themeAccentInput.value;
            if (typeof setAccent === 'function') setAccent(newColor);
            else setItem('srimart_accent', newColor);
            document.documentElement.style.setProperty('--primary-color', newColor);
            if (window.showToast) window.showToast('Theme accent updated!', 'success');
        });
    }

    const hubDarkModeSwitch = document.getElementById('hub-dark-mode-switch');
    if (hubDarkModeSwitch) {
        if (typeof window.syncThemeSwitchUI === 'function') {
            window.syncThemeSwitchUI();
        }
        hubDarkModeSwitch.addEventListener('change', () => {
            if (typeof window.toggleTheme === 'function') {
                window.toggleTheme();
            }
        });
    }

    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (profileFormErr) profileFormErr.textContent = '';

            const newName = (nameInput?.value || '').trim();
            const newEmail = (emailInput?.value || '').trim();
            const newDob = (dobInput?.value || '').trim();
            const newGender = (genderInput?.value || '').trim();

            if (!newName) {
                const msg = 'Full name is required.';
                if (profileFormErr) profileFormErr.textContent = msg;
                if (window.showToast) window.showToast(msg, 'error');
                return;
            }

            if (newEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
                const msg = 'Please enter a valid email address.';
                if (profileFormErr) profileFormErr.textContent = msg;
                if (window.showToast) window.showToast(msg, 'error');
                return;
            }

            if (newDob) {
                const parsedDob = new Date(`${newDob}T00:00:00`);
                const today = new Date();
                if (isNaN(parsedDob.getTime()) || parsedDob > today) {
                    const msg = 'Date of birth cannot be in the future.';
                    if (profileFormErr) profileFormErr.textContent = msg;
                    if (window.showToast) window.showToast(msg, 'error');
                    return;
                }
            }

            const usersList = getUsers();
            const dbUserIndex = usersList.findIndex(u => u && u.id === user.id);
            if (dbUserIndex > -1) {
                usersList[dbUserIndex].name = newName;
                usersList[dbUserIndex].email = newEmail;
                usersList[dbUserIndex].dob = newDob;
                usersList[dbUserIndex].gender = newGender;
                setUsers(usersList);
            }

            user = {
                ...user,
                name: newName,
                email: newEmail,
                dob: newDob,
                gender: newGender
            };
            setCurrentUser(user);
            refreshUserIdentityDisplay();

            if (window.showToast) window.showToast('Profile updated successfully!', 'success');
        });
    }

    // --- Change Password Form (uses hashPassword + generateSalt from auth.js, keeps user logged in) ---
    const cpForm = document.getElementById('change-password-form');
    const cpErrorEl = document.getElementById('cp-error');

    if (cpForm) {
        cpForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (cpErrorEl) cpErrorEl.textContent = '';

            const currentPw = document.getElementById('cp-current-password')?.value || '';
            const newPw = document.getElementById('cp-new-password')?.value || '';
            const confirmPw = document.getElementById('cp-confirm-password')?.value || '';

            if (!currentPw) {
                if (cpErrorEl) cpErrorEl.textContent = 'Please enter your current password.';
                return;
            }

            if (newPw === currentPw) {
                if (cpErrorEl) cpErrorEl.textContent = 'New password must be different from your current password';
                if (window.showToast) window.showToast('New password must be different from your current password', 'error');
                return;
            }

            if (newPw.length < 8 || !/[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(newPw)) {
                if (cpErrorEl) cpErrorEl.textContent = 'New password must be at least 8 characters and include a number or special character.';
                return;
            }

            if (newPw !== confirmPw) {
                if (cpErrorEl) cpErrorEl.textContent = 'New password and confirmation do not match.';
                return;
            }

            const usersList = getUsers();
            const dbIndex = usersList.findIndex(u => u && u.id === user.id);
            if (dbIndex === -1) {
                if (cpErrorEl) cpErrorEl.textContent = 'Account record not found.';
                return;
            }

            const dbUser = usersList[dbIndex];
            let currentMatches = false;
            if (dbUser.passwordHash && dbUser.salt && typeof hashPassword === 'function') {
                const currentHash = await hashPassword(currentPw, dbUser.salt);
                currentMatches = currentHash === dbUser.passwordHash;
            } else if (dbUser.password !== undefined) {
                currentMatches = dbUser.password === currentPw;
            }

            if (!currentMatches) {
                if (cpErrorEl) cpErrorEl.textContent = 'Current password is incorrect.';
                return;
            }

            if (newPw === currentPw) {
                if (cpErrorEl) cpErrorEl.textContent = 'New password must be different from your current password';
                if (window.showToast) window.showToast('New password must be different from your current password', 'error');
                return;
            }

            const newSalt = typeof generateSalt === 'function' ? generateSalt() : String(Date.now());
            const newHash = await hashPassword(newPw, newSalt);
            dbUser.salt = newSalt;
            dbUser.passwordHash = newHash;
            if (dbUser.password !== undefined) delete dbUser.password;
            usersList[dbIndex] = dbUser;
            setUsers(usersList);

            cpForm.reset();
            if (window.showToast) window.showToast('Password updated! Your old password is no longer valid.', 'success');
        });
    }

    // --- Address Book Logic (Per-user via getItem/setItem, Add / Edit / Set as Default / Delete) ---
    const addressContainer = document.getElementById('address-book-container');
    const addrModal = document.getElementById('address-modal');
    const addrModalTitle = document.getElementById('address-modal-title');
    const addrEditIdxInput = document.getElementById('addr-edit-index');
    const addrDefaultCb = document.getElementById('addr-default');
    const addrFormError = document.getElementById('addr-form-error');
    const addAddrBtn = document.getElementById('add-address-btn');
    const closeAddrBtn = document.getElementById('close-address-modal');
    const addrForm = document.getElementById('address-form');

    function getNormalizedAddressesLocal() {
        if (typeof window.getNormalizedAddresses === 'function') {
            return window.getNormalizedAddresses();
        }
        const raw = getItem('srimart_addresses', []);
        const list = Array.isArray(raw) ? raw.filter(a => a && typeof a === 'object') : [];
        if (list.length > 0 && !list.some(a => a.isDefault === true)) {
            list[0].isDefault = true;
            setItem('srimart_addresses', list);
        }
        return list;
    }

    function openAddressModal(editIdx = null) {
        if (!addrModal || !addrForm) return;
        if (addrFormError) addrFormError.textContent = '';
        addrForm.reset();

        const labelEl = document.getElementById('addr-label');
        const nameEl = document.getElementById('addr-name');
        const phoneEl = document.getElementById('addr-phone');
        const fullEl = document.getElementById('addr-full');
        const localityEl = document.getElementById('addr-locality');
        const cityEl = document.getElementById('addr-city');
        const stateEl = document.getElementById('addr-state');
        const pinEl = document.getElementById('addr-pin');

        if (editIdx !== null && editIdx >= 0) {
            const addresses = getNormalizedAddressesLocal();
            const target = addresses[editIdx];
            if (!target) return;
            if (addrModalTitle) addrModalTitle.textContent = 'Edit Address';
            if (addrEditIdxInput) addrEditIdxInput.value = String(editIdx);
            if (labelEl) labelEl.value = target.label || '';
            if (nameEl) nameEl.value = target.name || '';
            if (phoneEl) phoneEl.value = target.phone || '';
            if (fullEl) fullEl.value = target.address !== undefined ? target.address : (target.full || '');
            if (localityEl) localityEl.value = target.locality || '';
            if (cityEl) cityEl.value = target.city || '';
            if (stateEl) stateEl.value = target.state || '';
            if (pinEl) pinEl.value = target.pincode !== undefined ? target.pincode : (target.pin || '');
            if (addrDefaultCb) addrDefaultCb.checked = !!target.isDefault;
        } else {
            if (addrModalTitle) addrModalTitle.textContent = 'Add New Address';
            if (addrEditIdxInput) addrEditIdxInput.value = '';
            if (nameEl) nameEl.value = user.name || '';
            if (phoneEl) phoneEl.value = user.phone || '';
            if (addrDefaultCb) addrDefaultCb.checked = getNormalizedAddressesLocal().length === 0;
        }
        addrModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function renderAddresses() {
        const container = document.getElementById('address-book-container');
        const badge = document.getElementById('hub-addresses-badge');
        const addresses = getNormalizedAddressesLocal();
        const count = addresses.length;

        if (badge) {
            badge.textContent = String(count);
            badge.classList.toggle('hidden', count === 0);
        }

        if (!container) return;
        if (count === 0) {
            container.innerHTML = '<div style="grid-column: 1 / -1; padding: 20px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">No saved addresses yet.</div>';
            return;
        }
        container.innerHTML = addresses.map((addr, index) => {
            const isDef = !!addr.isDefault;
            const streetText = addr.address !== undefined ? addr.address : (addr.full || '');
            const pinText = addr.pincode !== undefined ? addr.pincode : (addr.pin || '');
            const locParts = [addr.locality, addr.city, addr.state].filter(Boolean);
            const isIncomplete = !addr.locality || !addr.city || !addr.state;
            return `
                <div style="border: ${isDef ? '1.5px solid var(--primary-color)' : '1px solid var(--border-color)'}; padding: 16px; border-radius: 10px; background: var(--bg-card); position: relative; display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
                    <div>
                        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                <span style="background: var(--primary-color); color: white; font-size: 0.72rem; font-weight:700; padding: 3px 8px; border-radius: 4px; text-transform: uppercase;">${escapeHtml(addr.label)}</span>
                                ${isDef ? '<span class="address-default-badge" style="background: rgba(11,110,79,0.12); color: var(--primary-color); border: 1px solid var(--primary-color); font-size: 0.7rem; font-weight: 700; padding: 2px 7px; border-radius: 999px;">Default</span>' : ''}
                            </div>
                        </div>
                        ${(addr.name || addr.phone) ? `<p style="margin: 8px 0 3px; font-size: 0.9rem; font-weight: 700; color: var(--text-primary);">${escapeHtml(addr.name || '')}${addr.phone ? ` &bull; ${escapeHtml(addr.phone)}` : ''}</p>` : ''}
                        <p style="margin: 4px 0 4px; font-size: 0.9rem; font-weight: 500; color: var(--text-primary); word-break: break-word;">${escapeHtml(streetText)}</p>
                        ${locParts.length > 0 ? `<p style="margin: 2px 0; font-size: 0.85rem; color: var(--text-secondary);">${escapeHtml(locParts.join(', '))}</p>` : ''}
                        <p style="font-size: 0.85rem; color: var(--text-secondary);">Pincode: ${escapeHtml(pinText)}</p>
                        ${isIncomplete ? `<div style="margin-top:6px; font-size:0.76rem; color:var(--error-color); font-weight:600;"><i class="fas fa-exclamation-circle"></i> Missing city/state/locality — click Edit to complete</div>` : ''}
                    </div>
                    <div style="display:flex; flex-wrap:wrap; gap:8px; border-top: 1px solid var(--border-color); padding-top: 10px;">
                        <button type="button" class="btn-secondary edit-addr-btn" data-index="${index}" style="padding: 8px 12px; font-size: 0.8rem; min-height: 44px;"><i class="fas fa-pen"></i> Edit</button>
                        ${!isDef ? `<button type="button" class="btn-secondary set-default-addr-btn" data-index="${index}" style="padding: 8px 12px; font-size: 0.8rem; min-height: 44px; color: var(--primary-color); border-color: var(--primary-color);"><i class="fas fa-check-circle"></i> Set as Default</button>` : ''}
                        <button type="button" class="btn-secondary remove-addr-btn" data-index="${index}" aria-label="Delete address" style="padding: 8px 12px; font-size: 0.8rem; min-height: 44px; color: var(--error-color); border-color: var(--error-color); margin-left: auto;"><i class="fas fa-trash"></i> Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    if (addressContainer) {
        renderAddresses();

        if (addAddrBtn && addrModal) {
            addAddrBtn.addEventListener('click', () => openAddressModal(null));
        }
        if (closeAddrBtn && addrModal) {
            closeAddrBtn.addEventListener('click', () => {
                addrModal.classList.add('hidden');
                document.body.style.overflow = '';
                if (addrFormError) addrFormError.textContent = '';
                addrForm?.reset();
            });
        }
        if (addrForm) {
            addrForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (addrFormError) addrFormError.textContent = '';

                const formInput = {
                    label: document.getElementById('addr-label')?.value || '',
                    name: document.getElementById('addr-name')?.value || '',
                    phone: document.getElementById('addr-phone')?.value || '',
                    address: document.getElementById('addr-full')?.value || '',
                    locality: document.getElementById('addr-locality')?.value || '',
                    city: document.getElementById('addr-city')?.value || '',
                    state: document.getElementById('addr-state')?.value || '',
                    pincode: document.getElementById('addr-pin')?.value || ''
                };
                const makeDefault = !!(addrDefaultCb && addrDefaultCb.checked);
                const rawEditIdx = addrEditIdxInput ? addrEditIdxInput.value.trim() : '';
                const editIdx = rawEditIdx !== '' ? parseInt(rawEditIdx, 10) : -1;

                const check = typeof window.validateAddressFields === 'function'
                    ? window.validateAddressFields(formInput, { requireLabel: true })
                    : { valid: !!(formInput.label.trim() && formInput.address.trim() && /^[1-9][0-9]{5}$/.test(formInput.pincode.trim())), errors: { general: 'Please complete all required address fields.' }, sanitized: formInput };

                if (!check.valid) {
                    const firstErr = Object.values(check.errors)[0] || 'Please check address fields.';
                    if (addrFormError) addrFormError.textContent = firstErr;
                    if (window.showToast) window.showToast(firstErr, 'error');
                    return;
                }

                const cleanFields = check.sanitized;
                const addresses = getNormalizedAddressesLocal();

                if (editIdx >= 0 && editIdx < addresses.length) {
                    const nextDefault = makeDefault || addresses.length === 1;
                    if (nextDefault) {
                        addresses.forEach(a => { a.isDefault = false; });
                    }
                    addresses[editIdx] = {
                        id: addresses[editIdx].id || (typeof generateId === 'function' ? generateId('addr_') : `addr_${Date.now()}`),
                        label: cleanFields.label,
                        name: cleanFields.name,
                        phone: cleanFields.phone,
                        address: cleanFields.address,
                        locality: cleanFields.locality,
                        city: cleanFields.city,
                        state: cleanFields.state,
                        pincode: cleanFields.pincode,
                        isDefault: nextDefault || !!addresses[editIdx].isDefault
                    };
                    if (!addresses.some(a => a.isDefault)) addresses[0].isDefault = true;
                    setItem('srimart_addresses', addresses);
                    renderAddresses();
                    addrModal?.classList.add('hidden');
                    addrForm.reset();
                    if (window.showToast) window.showToast('Address updated!', 'success');
                } else {
                    const shouldDefault = makeDefault || addresses.length === 0;
                    if (shouldDefault) {
                        addresses.forEach(a => { a.isDefault = false; });
                    }
                    addresses.push({
                        id: typeof generateId === 'function' ? generateId('addr_') : `addr_${Date.now()}`,
                        label: cleanFields.label,
                        name: cleanFields.name,
                        phone: cleanFields.phone,
                        address: cleanFields.address,
                        locality: cleanFields.locality,
                        city: cleanFields.city,
                        state: cleanFields.state,
                        pincode: cleanFields.pincode,
                        isDefault: shouldDefault
                    });
                    setItem('srimart_addresses', addresses);
                    renderAddresses();
                    addrModal?.classList.add('hidden');
                    addrForm.reset();
                    if (window.showToast) window.showToast('Address added!', 'success');
                }
            });
        }

        addressContainer.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.edit-addr-btn');
            if (editBtn) {
                const idx = parseInt(editBtn.dataset.index, 10);
                if (!isNaN(idx)) openAddressModal(idx);
                return;
            }

            const defBtn = e.target.closest('.set-default-addr-btn');
            if (defBtn) {
                const idx = parseInt(defBtn.dataset.index, 10);
                const addresses = getNormalizedAddressesLocal();
                if (idx >= 0 && idx < addresses.length) {
                    addresses.forEach((a, i) => { a.isDefault = (i === idx); });
                    setItem('srimart_addresses', addresses);
                    renderAddresses();
                    if (window.showToast) window.showToast('Default delivery address updated!', 'success');
                }
                return;
            }

            const removeBtn = e.target.closest('.remove-addr-btn');
            if (removeBtn) {
                const idx = parseInt(removeBtn.dataset.index, 10);
                const addresses = getNormalizedAddressesLocal();
                if (idx >= 0 && idx < addresses.length) {
                    const wasDefault = !!addresses[idx].isDefault;
                    addresses.splice(idx, 1);
                    if (wasDefault && addresses.length > 0 && !addresses.some(a => a.isDefault)) {
                        addresses[0].isDefault = true;
                    }
                    setItem('srimart_addresses', addresses);
                    renderAddresses();
                    if (window.showToast) window.showToast('Address removed', 'info');
                }
            }
        });
    } else {
        renderAddresses();
    }

    // --- Address Modal Pincode Auto-Lookup ---
    const PIN_STATE_MAP = {
        '11': 'Delhi',
        '12': 'Haryana', '13': 'Haryana',
        '14': 'Punjab', '15': 'Punjab', '16': 'Punjab',
        '17': 'Himachal Pradesh',
        '18': 'Jammu & Kashmir', '19': 'Jammu & Kashmir',
        '20': 'Uttar Pradesh', '21': 'Uttar Pradesh', '22': 'Uttar Pradesh', '23': 'Uttar Pradesh', '24': 'Uttar Pradesh', '25': 'Uttar Pradesh', '26': 'Uttar Pradesh', '27': 'Uttar Pradesh', '28': 'Uttar Pradesh',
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

    function applyOfflineAddressPincodeFallback(pin) {
        if (!pin || pin.length < 2) return;
        const prefix2 = pin.slice(0, 2);
        const prefix3 = pin.slice(0, 3);
        const stateEl = document.getElementById('addr-state');
        const cityEl = document.getElementById('addr-city');

        let fallbackState = PIN_STATE_MAP[prefix2] || '';
        let fallbackCity = '';

        if (prefix3 === '600') { fallbackCity = 'Chennai'; fallbackState = 'Tamil Nadu'; }
        else if (prefix3 === '110') { fallbackCity = 'New Delhi'; fallbackState = 'Delhi'; }
        else if (prefix3 === '560') { fallbackCity = 'Bengaluru'; fallbackState = 'Karnataka'; }
        else if (prefix3 === '400') { fallbackCity = 'Mumbai'; fallbackState = 'Maharashtra'; }
        else if (prefix3 === '500') { fallbackCity = 'Hyderabad'; fallbackState = 'Telangana'; }
        else if (prefix3 === '700') { fallbackCity = 'Kolkata'; fallbackState = 'West Bengal'; }

        if (cityEl && (!cityEl.value || cityEl.value.trim() === '') && fallbackCity) {
            cityEl.value = fallbackCity;
        }
        if (stateEl && (!stateEl.value || stateEl.value.trim() === '') && fallbackState) {
            stateEl.value = fallbackState;
        }
    }

    let addrPincodeAbort = null;
    async function lookupAddressPincode(pin) {
        if (!/^[1-9][0-9]{5}$/.test(pin)) return;
        if (addrPincodeAbort) {
            try { addrPincodeAbort.abort(); } catch (e) {}
        }
        addrPincodeAbort = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        let timeoutId = null;
        if (addrPincodeAbort) {
            timeoutId = setTimeout(() => {
                try { addrPincodeAbort.abort(); } catch (e) {}
            }, 3000);
        }

        try {
            const fetchOpts = addrPincodeAbort ? { signal: addrPincodeAbort.signal } : {};
            const resp = await fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pin)}`, fetchOpts);
            if (timeoutId) clearTimeout(timeoutId);
            if (resp && resp.ok) {
                const data = await resp.json();
                if (Array.isArray(data) && data[0] && data[0].Status === 'Success' && Array.isArray(data[0].PostOffice) && data[0].PostOffice.length > 0) {
                    const po = data[0].PostOffice[0];
                    const cityVal = po.District || po.Division || po.Block || po.Circle || '';
                    const stateVal = po.State || '';

                    const cityEl = document.getElementById('addr-city');
                    const stateEl = document.getElementById('addr-state');

                    if (cityEl && cityVal) cityEl.value = cityVal;
                    if (stateEl && stateVal) stateEl.value = stateVal;
                    return;
                }
            }
            applyOfflineAddressPincodeFallback(pin);
        } catch (err) {
            applyOfflineAddressPincodeFallback(pin);
        } finally {
            addrPincodeAbort = null;
        }
    }

    const addrPinInput = document.getElementById('addr-pin');
    if (addrPinInput) {
        addrPinInput.addEventListener('input', (e) => {
            const val = e.target.value.replace(/\D/g, '').slice(0, 6);
            e.target.value = val;
            if (val.length === 6 && /^[1-9][0-9]{5}$/.test(val)) {
                lookupAddressPincode(val);
            }
        });
    }

    // --- Tab & Mobile Full-Screen Sub-view Navigation ---
    const TAB_TITLES = {
        dashboard: 'Account Dashboard',
        'edit-profile': 'Edit Profile',
        orders: 'My Orders',
        wishlist: 'My Wishlist',
        addresses: 'Saved Addresses',
        savedcards: 'Saved Payment Methods',
        giftcard: 'Gift Card',
        wallet: 'Demo Wallet',
        coupons: 'My Coupons',
        notifications: 'Notification Settings',
        'change-password': 'Change Password',
        'privacy-center': 'Privacy Center',
        'manage-devices': 'Manage Devices',
        settings: 'Delete My Account'
    };

    const SUBVIEW_TABS = new Set([
        'edit-profile',
        'orders',
        'wishlist',
        'addresses',
        'savedcards',
        'giftcard',
        'wallet',
        'coupons',
        'notifications',
        'change-password',
        'privacy-center',
        'manage-devices',
        'settings'
    ]);

    const tabLinks = document.querySelectorAll('.account-nav-item');
    const hubNavLinks = document.querySelectorAll('.hub-nav-link, .panel-jump-btn');
    const sections = document.querySelectorAll('.tab-panel');
    const mobileBackBtn = document.getElementById('mobile-subview-back');
    const mobileTitleEl = document.getElementById('mobile-subview-title');
    const accountMainEl = document.getElementById('account-main-container');
    let enteredSubviewFromHub = false;

    function isMobileViewport() {
        if (typeof window.matchMedia === 'function') {
            return window.matchMedia('(max-width: 768px)').matches;
        }
        return window.innerWidth <= 768;
    }

    function activateTabPanel(tabName) {
        const cleanTab = TAB_TITLES[tabName] ? tabName : 'dashboard';
        const targetHash = '#' + cleanTab;

        tabLinks.forEach(link => {
            if (link.getAttribute('href') === targetHash) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        const targetPanelId = 'panel-' + cleanTab;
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

    function syncAccountViewFromHash() {
        const rawTab = (window.location.hash || '').replace(/^#/, '').trim();
        const isMobile = isMobileViewport();

        if (isMobile) {
            if (rawTab && SUBVIEW_TABS.has(rawTab)) {
                activateTabPanel(rawTab);
                if (mobileTitleEl) mobileTitleEl.textContent = TAB_TITLES[rawTab] || 'Account';
                document.body.classList.add('mobile-subview-open');
                if (accountMainEl) accountMainEl.scrollTop = 0;
            } else {
                document.body.classList.remove('mobile-subview-open');
                activateTabPanel('dashboard');
            }
        } else {
            document.body.classList.remove('mobile-subview-open');
            const desktopTab = TAB_TITLES[rawTab] ? rawTab : 'dashboard';
            activateTabPanel(desktopTab);
        }
    }

    function setHashQuietly(hash) {
        const cleanHash = (hash && hash !== '#') ? (hash.startsWith('#') ? hash : '#' + hash) : '';
        const targetUrl = window.location.pathname + window.location.search + cleanHash;
        try {
            if (window.history && typeof window.history.pushState === 'function') {
                window.history.pushState(null, '', targetUrl);
            } else {
                window.location.hash = cleanHash;
            }
        } catch (e) {
            window.location.hash = cleanHash;
        }
        syncAccountViewFromHash();
    }

    tabLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#') && href !== '#') {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                setHashQuietly(href);
            });
        }
    });

    hubNavLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#') && href !== '#') {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                if (link.classList.contains('hub-nav-link')) {
                    enteredSubviewFromHub = true;
                }
                setHashQuietly(href);
            });
        }
    });

    if (mobileBackBtn) {
        mobileBackBtn.addEventListener('click', () => {
            if (enteredSubviewFromHub && window.history && typeof window.history.back === 'function' && window.history.length > 1) {
                enteredSubviewFromHub = false;
                window.history.back();
            } else {
                enteredSubviewFromHub = false;
                setHashQuietly('');
            }
        });
    }

    syncAccountViewFromHash();
    window.addEventListener('hashchange', syncAccountViewFromHash);
    window.addEventListener('resize', syncAccountViewFromHash);

    // --- Dashboard Stats, Hub Counts & Demo Wallet ---
    function updateDashboard() {
        const ordersCount = getOrders().length;
        const wishlistCount = getWishlist().length;
        const bal = typeof getWalletBalance === 'function' ? getWalletBalance() : 0;
        const balFormatted = formatPrice(bal);

        const oCount = document.getElementById('dashboard-orders-count');
        const wCount = document.getElementById('dashboard-wishlist-count');
        const hubO = document.getElementById('hub-orders-count');
        const hubW = document.getElementById('hub-wishlist-count');
        const hubWalletBadge = document.getElementById('hub-wallet-badge');

        if (oCount) oCount.textContent = String(ordersCount);
        if (wCount) wCount.textContent = String(wishlistCount);
        if (hubO) hubO.textContent = String(ordersCount);
        if (hubW) hubW.textContent = String(wishlistCount);
        if (hubWalletBadge) hubWalletBadge.textContent = balFormatted;

        document.querySelectorAll('.demo-wallet-balance-val').forEach(el => {
            el.textContent = balFormatted;
        });

        const txContainer = document.getElementById('wallet-transactions-list');
        if (txContainer) {
            const txList = typeof getWalletTransactions === 'function' ? getWalletTransactions() : [];
            if (!Array.isArray(txList) || txList.length === 0) {
                txContainer.innerHTML = '<div style="padding:14px; font-size:0.84rem; color:var(--text-secondary); border:1px dashed var(--border-color); border-radius:8px;">No wallet transactions yet.</div>';
            } else {
                txContainer.innerHTML = txList.slice(0, 10).map(tx => {
                    const isCredit = tx.type === 'credit';
                    const dStr = tx.date ? new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
                    return `
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; border:1px solid var(--border-color); border-radius:8px; background:var(--bg-card); margin-bottom:8px;">
                            <div>
                                <div style="font-weight:600; font-size:0.86rem; color:var(--text-primary);">${escapeHtml(tx.description || (isCredit ? 'Wallet Top-Up' : 'Order Payment'))}</div>
                                <div style="font-size:0.75rem; color:var(--text-secondary);">${escapeHtml(dStr)}${tx.orderId ? ` &bull; ${escapeHtml(tx.orderId)}` : ''}</div>
                            </div>
                            <div style="text-align:right;">
                                <div style="font-weight:700; color:${isCredit ? 'var(--success-color)' : 'var(--error-color)'};">${isCredit ? '+' : '-'}${formatPrice(tx.amount)}</div>
                                <div style="font-size:0.72rem; color:var(--text-secondary);">Bal: ${formatPrice(tx.balanceAfter)}</div>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }
    }

    const topupBtns = document.querySelectorAll('.demo-topup-btn');
    topupBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const amount = parseInt(btn.dataset.amount, 10) || 0;
            if (amount <= 0) return;
            const currentBal = typeof getWalletBalance === 'function' ? getWalletBalance() : 0;
            const nextBal = currentBal + amount;
            if (typeof setWalletBalance === 'function') setWalletBalance(nextBal);
            else setItem('srimart_wallet', nextBal);
            if (typeof addWalletTransaction === 'function') {
                addWalletTransaction({
                    type: 'credit',
                    amount,
                    description: 'Demo wallet top-up',
                    balanceAfter: nextBal
                });
            }
            updateDashboard();
            if (window.showToast) window.showToast(`Added ${formatPrice(amount)} to your Demo Wallet!`, 'success');
        });
    });

    // --- Wishlist ---
    function renderWishlist() {
        const container = document.getElementById('wishlist-list-container');
        if (!container) return;

        const wishlistIds = getWishlist();
        if (wishlistIds.length === 0) {
            container.innerHTML = '<div style="grid-column: 1 / -1; padding: 25px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">Your wishlist is empty.</div>';
            return;
        }

        const productsData = window.SriMartData ? window.SriMartData.products : [];
        container.innerHTML = wishlistIds.map(id => {
            const p = productsData.find(prod => prod.id === id);
            if (!p) return '';
            const thumb = (Array.isArray(p.images) && p.images[0]) ? p.images[0] : (typeof getPlaceholderImage === 'function' ? getPlaceholderImage(p.name || 'Image') : '');
            const isUp = typeof isProductUpcoming === 'function' ? isProductUpcoming(p) : (p.launchStatus === 'upcoming' || !p.price || p.price <= 0);
            return `
                <div style="border: 1px solid var(--border-color); padding: 15px; border-radius: 8px; text-align: center; background: var(--bg-card); display: flex; flex-direction: column; justify-content: space-between; height: 100%;">
                    <a href="product-details.html?id=${escapeHtml(p.id)}" style="text-decoration:none; color:inherit;">
                        <img src="${escapeHtml(thumb)}" style="width: 100px; height: 100px; object-fit: contain; margin: 0 auto 10px;" alt="${escapeHtml(p.name)}" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('${escapeHtml(p.name || 'SriMart')}');">
                        <h4 style="font-size: 0.9rem; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; overflow: hidden; margin-bottom: 5px; color: var(--text-primary);">${escapeHtml(p.name)}</h4>
                        ${isUp ? '<div style="font-weight: 700; color: var(--primary-color); margin-bottom: 10px;"><i class="fas fa-clock"></i> Coming Soon</div>' : `<div style="font-weight: 700; color: var(--primary-color); margin-bottom: 10px;">${formatPrice(p.discountPrice)}</div>`}
                    </a>
                    <div style="display:flex; flex-direction:column; gap:5px;">
                        ${isUp ? `<button type="button" onclick="if(window.notifyProduct)window.notifyProduct('${escapeHtml(p.id)}')" class="btn-primary" style="padding: 8px; font-size: 0.82rem; border-radius: 4px; cursor:pointer; width:100%; border:none;"><i class="fas fa-bell"></i> Notify Me</button>` : `<button type="button" onclick="moveWishlistToCart('${escapeHtml(p.id)}')" class="btn-primary" style="padding: 8px; font-size: 0.82rem; border-radius: 4px; cursor:pointer; width:100%; border:none;">Move to Cart</button>`}
                        <button type="button" onclick="removeWishlistItem('${escapeHtml(p.id)}')" class="btn-secondary" style="padding: 8px; font-size: 0.82rem; border-radius: 4px; cursor:pointer; width:100%; border:1px solid var(--border-color);">Remove</button>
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
        if (window.showToast) window.showToast('Removed from wishlist');
    };

    window.moveWishlistToCart = function(id) {
        const catalog = typeof getLiveCatalogProducts === 'function' ? getLiveCatalogProducts() : (window.SriMartData ? window.SriMartData.products : []);
        const prod = catalog.find(p => p && p.id === id);
        if (prod) {
            const isUp = typeof isProductUpcoming === 'function' ? isProductUpcoming(prod) : (prod.launchStatus === 'upcoming' || !prod.price);
            if (isUp) {
                if (window.showToast) window.showToast('Upcoming item cannot be added to cart yet.', 'error');
                return;
            }
            const avail = Math.max(0, Number(prod.stock) || 0);
            if (avail <= 0) {
                if (window.showToast) window.showToast(`${prod.name} is currently out of stock.`, 'error');
                return;
            }
        }
        const globalCart = getCart();
        const existing = globalCart.find(c => c.id === id);
        const maxAllowed = prod ? Math.min(10, Math.max(0, Number(prod.stock) || 0)) : 10;
        if (existing) {
            if (existing.quantity >= maxAllowed) {
                if (window.showToast) window.showToast(`Only ${maxAllowed} unit(s) can be added.`, 'error');
                return;
            }
            existing.quantity += 1;
        } else {
            globalCart.push({ id: id, quantity: 1 });
        }
        setCart(globalCart);

        window.removeWishlistItem(id);
        if (window.showToast) window.showToast('Moved to cart! <a href="cart.html" class="toast-cart-btn">View Cart</a>', 'success');
    };

    // --- Saved Cards & Saved UPI (Per-user, metadata only, NO full card number or CVV) ---
    function getCardBrandIcon(brand) {
        const b = String(brand || '').toLowerCase();
        if (b === 'visa') return 'fab fa-cc-visa';
        if (b === 'mastercard') return 'fab fa-cc-mastercard';
        if (b === 'amex') return 'fab fa-cc-amex';
        return 'fas fa-credit-card';
    }

    function renderSavedCards() {
        const container = document.getElementById('saved-cards-list');
        const hubCardsBadge = document.getElementById('hub-cards-badge');
        const savedCard = typeof getSavedCard === 'function' ? getSavedCard() : null;
        const savedUpi = typeof getSavedUpi === 'function' ? getSavedUpi() : '';

        if (hubCardsBadge) {
            if (savedCard) {
                hubCardsBadge.textContent = `•••• ${savedCard.last4}`;
                hubCardsBadge.classList.remove('hidden');
            } else if (savedUpi) {
                hubCardsBadge.textContent = 'UPI';
                hubCardsBadge.classList.remove('hidden');
            } else {
                hubCardsBadge.textContent = '';
                hubCardsBadge.classList.add('hidden');
            }
        }

        if (!container) return;

        if (!savedCard && !savedUpi) {
            container.innerHTML = '<div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">No saved payment methods yet. Add card details above or select "Save this card" during checkout.</div>';
            return;
        }

        let html = '';
        if (savedCard) {
            const expiryDisplay = savedCard.expiryMonth && savedCard.expiryYear
                ? `${escapeHtml(savedCard.expiryMonth)}/${escapeHtml(savedCard.expiryYear)}`
                : 'Not set';
            const holderDisplay = savedCard.holderName ? escapeHtml(savedCard.holderName) : escapeHtml(user.name || 'Cardholder');

            html += `
                <div style="border: 1px solid var(--border-color); padding: 20px; border-radius: 10px; background: linear-gradient(135deg, #172337, #0d141e); color: white; display: flex; flex-direction: column; justify-content: space-between; min-height: 155px; position:relative; box-shadow: var(--shadow-sm);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <i class="${getCardBrandIcon(savedCard.brand)}" style="font-size: 2rem;"></i>
                        <span style="font-size: 0.75rem; font-weight: 600; opacity: 0.85; letter-spacing: 0.5px;">${escapeHtml(savedCard.brand.toUpperCase())}</span>
                    </div>
                    <div style="font-size: 1.25rem; font-weight: 600; letter-spacing: 2px; margin: 14px 0;">•••• •••• •••• ${escapeHtml(savedCard.last4)}</div>
                    <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem; gap:10px;">
                        <span style="text-transform: uppercase; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${holderDisplay}</span>
                        <span style="white-space:nowrap;">EXP: ${expiryDisplay}</span>
                    </div>
                    <button type="button" onclick="removeUserSavedCard()" aria-label="Remove saved card" style="position:absolute; top: 10px; right: 10px; background:none; border:none; color:rgba(255,255,255,0.7); cursor:pointer; padding:6px;"><i class="fas fa-trash"></i></button>
                </div>
            `;
        }

        if (savedUpi) {
            html += `
                <div style="border: 1px solid var(--border-color); padding: 20px; border-radius: 10px; background: var(--bg-card); color: var(--text-primary); display: flex; flex-direction: column; justify-content: space-between; min-height: 155px; position:relative; box-shadow: var(--shadow-sm);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <i class="fas fa-mobile-alt" style="font-size: 1.75rem; color: var(--primary-color);"></i>
                        <span style="font-size: 0.75rem; font-weight: 600; color: var(--text-secondary);">SAVED UPI ID</span>
                    </div>
                    <div style="font-size: 1.05rem; font-weight: 700; margin: 14px 0; word-break: break-all;">${escapeHtml(savedUpi)}</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary);">Used at checkout</div>
                    <button type="button" onclick="removeUserSavedUpi()" aria-label="Remove saved UPI" style="position:absolute; top: 10px; right: 10px; background:none; border:none; color: var(--error-color); cursor:pointer; padding:6px;"><i class="fas fa-trash"></i></button>
                </div>
            `;
        }

        container.innerHTML = html;
    }

    window.removeUserSavedCard = function() {
        if (typeof removeSavedCard === 'function') removeSavedCard();
        else removeItem('srimart_saved_card');
        renderSavedCards();
        if (window.showToast) window.showToast('Saved card removed');
    };

    window.removeUserSavedUpi = function() {
        removeItem('srimart_saved_upi');
        renderSavedCards();
        if (window.showToast) window.showToast('Saved UPI ID removed');
    };

    // Modal for saving card metadata (Brand + Last 4 + Expiry + Holder Name only)
    const openSaveCardBtn = document.getElementById('open-save-card-modal-btn');
    const savedCardModal = document.getElementById('saved-card-modal');
    const closeSavedCardBtn = document.getElementById('close-saved-card-modal');
    const savedCardForm = document.getElementById('saved-card-form');

    if (openSaveCardBtn && savedCardModal) {
        openSaveCardBtn.addEventListener('click', () => {
            savedCardForm?.reset();
            savedCardModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        });
    }
    if (closeSavedCardBtn && savedCardModal) {
        closeSavedCardBtn.addEventListener('click', () => {
            savedCardModal.classList.add('hidden');
            document.body.style.overflow = '';
            savedCardForm?.reset();
        });
    }
    if (savedCardForm) {
        savedCardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const holderName = (document.getElementById('card-meta-holder')?.value || '').trim();
            const brand = document.getElementById('card-meta-brand')?.value || 'Visa';
            const last4 = (document.getElementById('card-meta-last4')?.value || '').replace(/\D/g, '').slice(-4);
            const expiryMonth = (document.getElementById('card-meta-month')?.value || '').trim();
            const expiryYear = (document.getElementById('card-meta-year')?.value || '').trim();

            if (!holderName || last4.length !== 4 || !/^(0[1-9]|1[0-2])$/.test(expiryMonth) || !/^[0-9]{2}$/.test(expiryYear)) {
                if (window.showToast) window.showToast('Please enter valid cardholder name, 4 digits, and MM/YY expiry.', 'error');
                return;
            }

            const metadata = { brand, last4, expiryMonth, expiryYear, holderName };
            if (typeof setSavedCard === 'function') setSavedCard(metadata);
            else setItem('srimart_saved_card', metadata);

            savedCardModal?.classList.add('hidden');
            savedCardForm.reset();
            renderSavedCards();
            if (window.showToast) window.showToast('Card metadata saved securely!', 'success');
        });
    }

    // Modal for saving UPI ID (validate name@bank)
    const openSaveUpiBtn = document.getElementById('open-save-upi-modal-btn');
    const savedUpiModal = document.getElementById('saved-upi-modal');
    const closeSavedUpiBtn = document.getElementById('close-saved-upi-modal');
    const savedUpiForm = document.getElementById('saved-upi-form');
    const upiErrorEl = document.getElementById('upi-form-error');

    if (openSaveUpiBtn && savedUpiModal) {
        openSaveUpiBtn.addEventListener('click', () => {
            savedUpiForm?.reset();
            if (upiErrorEl) upiErrorEl.textContent = '';
            const existingUpi = typeof getSavedUpi === 'function' ? getSavedUpi() : getItem('srimart_saved_upi', '');
            const input = document.getElementById('upi-id-input');
            if (input && existingUpi) input.value = existingUpi;
            savedUpiModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        });
    }
    if (closeSavedUpiBtn && savedUpiModal) {
        closeSavedUpiBtn.addEventListener('click', () => {
            savedUpiModal.classList.add('hidden');
            document.body.style.overflow = '';
            savedUpiForm?.reset();
            if (upiErrorEl) upiErrorEl.textContent = '';
        });
    }
    if (savedUpiForm) {
        savedUpiForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (upiErrorEl) upiErrorEl.textContent = '';
            const upiVal = (document.getElementById('upi-id-input')?.value || '').trim();
            if (!/^[\w.-]{2,64}@[a-zA-Z]{2,32}$/.test(upiVal)) {
                const msg = 'Please enter a valid UPI ID (e.g. username@okhdfcbank or mobile@upi). Format: name@bank.';
                if (upiErrorEl) upiErrorEl.textContent = msg;
                if (window.showToast) window.showToast(msg, 'error');
                return;
            }
            if (typeof setSavedUpi === 'function') setSavedUpi(upiVal);
            else setItem('srimart_saved_upi', upiVal);

            savedUpiModal?.classList.add('hidden');
            savedUpiForm.reset();
            renderSavedCards();
            if (window.showToast) window.showToast('UPI ID saved successfully!', 'success');
        });
    }

    // --- Gift Card Panel (Redeem demo codes, record redemptions, update wallet) ---
    function renderGiftCardHistory() {
        const container = document.getElementById('giftcard-history-list');
        if (!container) return;
        const list = typeof getGiftCardRedemptions === 'function' ? getGiftCardRedemptions() : getItem('srimart_gift_cards', []);
        if (!Array.isArray(list) || list.length === 0) {
            container.innerHTML = '<div style="padding:16px; font-size:0.85rem; color:var(--text-secondary); border:1px dashed var(--border-color); border-radius:8px; text-align:center;">No gift cards redeemed yet.</div>';
            return;
        }
        container.innerHTML = list.map(item => {
            const dateStr = item.redeemedAt ? new Date(item.redeemedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
            return `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; padding:12px 14px; border:1px solid var(--border-color); border-radius:8px; background:var(--bg-card); margin-bottom:8px;">
                    <div>
                        <div style="font-weight:700; font-size:0.9rem; color:var(--primary-color);"><i class="fas fa-gift" style="margin-right:6px;"></i> ${escapeHtml(item.code)}</div>
                        <div style="font-size:0.78rem; color:var(--text-secondary);">${escapeHtml(item.label || 'Demo Gift Card')} &bull; ${escapeHtml(dateStr)}</div>
                    </div>
                    <div style="text-align:right;">
                        <span style="font-weight:700; color:var(--success-color); font-size:1rem;">+${formatPrice(item.amount)}</span>
                        <div style="font-size:0.72rem; color:var(--text-secondary); text-transform:uppercase;">Redeemed</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    const giftForm = document.getElementById('giftcard-redeem-form');
    const giftInput = document.getElementById('giftcard-code-input');
    const giftMsg = document.getElementById('giftcard-feedback-msg');

    if (giftForm) {
        giftForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (giftMsg) giftMsg.textContent = '';
            const code = (giftInput?.value || '').trim();
            if (!code) {
                if (giftMsg) {
                    giftMsg.textContent = 'Please enter a demo gift card code.';
                    giftMsg.style.color = 'var(--error-color)';
                }
                return;
            }
            const res = typeof redeemGiftCard === 'function' ? redeemGiftCard(code) : { success: false, message: 'Gift card system unavailable' };
            if (res.success) {
                if (giftMsg) {
                    giftMsg.textContent = res.message;
                    giftMsg.style.color = 'var(--success-color)';
                }
                if (giftInput) giftInput.value = '';
                updateDashboard();
                renderGiftCardHistory();
                if (window.showToast) window.showToast(res.message, 'success');
            } else {
                if (giftMsg) {
                    giftMsg.textContent = res.message;
                    giftMsg.style.color = 'var(--error-color)';
                }
                if (window.showToast) window.showToast(res.message, 'error');
            }
        });
    }

    document.querySelectorAll('.demo-gift-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            if (giftInput) {
                giftInput.value = chip.dataset.code || '';
                giftInput.focus({ preventScroll: true });
            }
        });
    });

    // --- Privacy Center Handlers ---
    const btnDownloadData = document.getElementById('btn-download-user-data');
    if (btnDownloadData) {
        btnDownloadData.addEventListener('click', () => {
            const data = typeof exportUserData === 'function' ? exportUserData() : null;
            if (!data) {
                if (window.showToast) window.showToast('Could not compile user data.', 'error');
                return;
            }
            try {
                const jsonStr = JSON.stringify(data, null, 2);
                const blob = new Blob([jsonStr], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `srimart-data-${user.id || 'export'}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                if (window.showToast) window.showToast('Your personal data has been exported successfully!', 'success');
            } catch (err) {
                if (window.showToast) window.showToast('Failed to export data file.', 'error');
            }
        });
    }

    const btnClearSearch = document.getElementById('btn-clear-search-history');
    if (btnClearSearch) {
        btnClearSearch.addEventListener('click', () => {
            if (typeof setRecentSearches === 'function') setRecentSearches([]);
            else setItem('srimart_recent_searches', []);
            if (window.showToast) window.showToast('Search history cleared from this browser.', 'info');
        });
    }

    // --- Manage Devices Rendering ---
    function renderManageDevices() {
        const container = document.getElementById('devices-container');
        if (!container) return;
        const devices = typeof getDevices === 'function' ? getDevices() : getItem('srimart_devices', []);
        if (!Array.isArray(devices) || devices.length === 0) {
            container.innerHTML = '<div style="padding:16px; text-align:center; color:var(--text-secondary); border:1px dashed var(--border-color); border-radius:8px;">No recorded device sessions.</div>';
            return;
        }

        container.innerHTML = devices.map(dev => {
            const isMob = dev.type === 'Mobile' || /mobile|android|ios|iphone|ipad/i.test(dev.os || '');
            const iconClass = isMob ? 'fas fa-mobile-alt' : 'fas fa-laptop';
            const activeTime = dev.lastActive ? new Date(dev.lastActive).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Active now';
            return `
                <div style="border:1.5px solid var(--primary-color); border-radius:10px; padding:18px; background:var(--bg-card); display:flex; flex-direction:column; gap:12px;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
                        <div style="display:flex; align-items:center; gap:12px;">
                            <div style="width:44px; height:44px; border-radius:8px; background:rgba(11,110,79,0.1); color:var(--primary-color); display:flex; align-items:center; justify-content:center; font-size:1.4rem;">
                                <i class="${iconClass}"></i>
                            </div>
                            <div>
                                <div style="font-weight:700; font-size:1rem; color:var(--text-primary);">${escapeHtml(dev.browser || 'Current Browser')} &bull; ${escapeHtml(dev.os || 'Unknown OS')}</div>
                                <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:2px;">Last active: ${escapeHtml(activeTime)}</div>
                            </div>
                        </div>
                        <span style="background:rgba(11,110,79,0.12); color:var(--primary-color); border:1px solid var(--primary-color); font-size:0.75rem; font-weight:700; padding:3px 9px; border-radius:999px;">
                            This Device (Current Session)
                        </span>
                    </div>
                    <div style="font-size:0.76rem; color:var(--text-secondary); font-family:monospace; word-break:break-all; background:var(--bg-hover); padding:8px 10px; border-radius:6px; border:1px solid var(--border-color);">
                        ${escapeHtml(dev.userAgent || (typeof navigator !== 'undefined' ? navigator.userAgent : ''))}
                    </div>
                    <div style="display:flex; justify-content:flex-end; border-top:1px solid var(--border-color); padding-top:12px;">
                        <button type="button" id="btn-logout-device" class="btn-secondary" style="padding:8px 14px; font-size:0.84rem; min-height:44px; color:var(--error-color); border-color:var(--error-color); display:inline-flex; align-items:center; gap:6px;">
                            <i class="fas fa-power-off"></i> Log out of this device
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        const devLogoutBtn = document.getElementById('btn-logout-device');
        if (devLogoutBtn) {
            devLogoutBtn.addEventListener('click', () => {
                const logoutModal = document.getElementById('logout-confirm-modal');
                if (logoutModal) logoutModal.classList.remove('hidden');
                else if (typeof window.performLogout === 'function') window.performLogout();
            });
        }
    }

    // --- Coupons (read live active coupons from window.SriMartCoupons) ---
    function getActiveCouponsList() {
        const couponsMap = window.SriMartCoupons || {};
        const now = new Date();
        return Object.keys(couponsMap)
            .map(code => ({ code, ...couponsMap[code] }))
            .filter(c => {
                if (c.active === false) return false;
                if (c.expiry) {
                    const exp = /^\d{4}-\d{2}-\d{2}$/.test(String(c.expiry).trim())
                        ? new Date(`${c.expiry}T23:59:59`)
                        : new Date(c.expiry);
                    if (!isNaN(exp.getTime()) && exp < now) return false;
                }
                return true;
            });
    }

    function renderCoupons() {
        const container = document.getElementById('coupons-list-container');
        const hubCouponsEl = document.getElementById('hub-coupons-count');
        const couponList = getActiveCouponsList();
        if (hubCouponsEl) hubCouponsEl.textContent = String(couponList.length);
        if (!container) return;

        if (couponList.length === 0) {
            container.innerHTML = '<div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">No active coupons available right now.</div>';
            return;
        }

        container.innerHTML = couponList.map(c => {
            const desc = c.type === 'freeship'
                ? 'Free Delivery on your order'
                : c.type === 'percent'
                    ? `Get ${c.value}% Off on your cart`
                    : `Flat ${formatPrice(c.value)} Off`;
            const terms = [
                c.minCart > 0 ? `Min cart ${formatPrice(c.minCart)}` : 'No minimum cart value',
                c.type === 'first_order' ? 'First order only' : '',
                c.expiry ? `Expires ${c.expiry}` : ''
            ].filter(Boolean).join(' • ');

            return `
                <div style="border: 1px solid var(--border-color); padding: 15px; border-radius: 8px; background: var(--bg-card); display:flex; flex-direction:column; justify-content:space-between;">
                    <div>
                        <div style="font-size:1.1rem; font-weight:700; color:var(--primary-color); margin-bottom: 5px;">${escapeHtml(c.code)}</div>
                        <div style="font-weight:600; font-size:0.95rem; margin-bottom:5px; color: var(--text-primary);">${escapeHtml(desc)}</div>
                        <div style="font-size:0.8rem; color:var(--text-secondary);">${escapeHtml(terms)}</div>
                    </div>
                    <button type="button" onclick="if(window.copyToClipboard) window.copyToClipboard('${escapeHtml(c.code)}', 'Coupon copied to clipboard!');" class="btn-secondary" style="margin-top:15px; padding: 8px; font-size:0.82rem; border-radius:4px; cursor:pointer;">Copy Code</button>
                </div>
            `;
        }).join('');
    }

    // --- Notification Preferences & Real Notifications ---
    const prefOrdersCb = document.getElementById('pref-notif-orders');
    const prefPromosCb = document.getElementById('pref-notif-promos');

    function getActiveNotifPrefs() {
        if (typeof getNotificationPrefs === 'function') {
            return getNotificationPrefs();
        }
        return getItem('srimart_notification_prefs', { orders: true, promos: true });
    }

    if (prefOrdersCb && prefPromosCb) {
        const initPrefs = getActiveNotifPrefs();
        prefOrdersCb.checked = initPrefs.orders !== false;
        prefPromosCb.checked = initPrefs.promos !== false;

        const savePrefsHandler = () => {
            const nextPrefs = {
                orders: !!prefOrdersCb.checked,
                promos: !!prefPromosCb.checked
            };
            if (typeof setNotificationPrefs === 'function') setNotificationPrefs(nextPrefs);
            else setItem('srimart_notification_prefs', nextPrefs);
            renderNotifications();
            if (window.showToast) window.showToast('Notification settings saved.', 'success');
        };

        prefOrdersCb.addEventListener('change', savePrefsHandler);
        prefPromosCb.addEventListener('change', savePrefsHandler);
    }

    function buildUserNotifications() {
        const prefs = getActiveNotifPrefs();
        const orders = getOrders() || [];
        const items = [];

        if (prefs.orders !== false) {
            orders.forEach(order => {
                if (!order || !order.id) return;
                items.push({
                    id: `ord_placed_${order.id}`,
                    icon: 'fas fa-shopping-bag',
                    title: `Order ${order.id} Placed`,
                    body: `Total ${formatPrice(order.total)} • ${Array.isArray(order.items) ? order.items.length : 0} item(s).`,
                    date: order.date || new Date().toISOString()
                });

                if (Array.isArray(order.statusHistory) && order.statusHistory.length > 0) {
                    order.statusHistory.forEach((entry, idx) => {
                        items.push({
                            id: `ord_hist_${order.id}_${idx}_${entry.status}`,
                            icon: entry.status === 'Delivered' ? 'fas fa-check-circle' : 'fas fa-truck',
                            title: `Order ${order.id} is ${entry.status}`,
                            body: `Order status updated to ${entry.status}.`,
                            date: entry.updatedAt || order.date || new Date().toISOString()
                        });
                    });
                } else if (order.status && order.status !== 'Processing') {
                    items.push({
                        id: `ord_status_${order.id}_${order.status}`,
                        icon: order.status === 'Delivered' ? 'fas fa-check-circle' : 'fas fa-truck',
                        title: `Order ${order.id} is ${order.status}`,
                        body: `Your order status is currently ${order.status}.`,
                        date: order.date || new Date().toISOString()
                    });
                }
            });
        }

        if (prefs.promos !== false) {
            getActiveCouponsList().forEach(c => {
                const label = c.type === 'freeship'
                    ? 'Free Shipping'
                    : c.type === 'percent'
                        ? `${c.value}% Off`
                        : `${formatPrice(c.value)} Off`;
                items.push({
                    id: `coupon_${c.code}`,
                    icon: 'fas fa-ticket-alt',
                    title: `Coupon Available: ${c.code}`,
                    body: `${label}${c.minCart > 0 ? ` on orders above ${formatPrice(c.minCart)}` : ''}.`,
                    date: null
                });
            });
        }

        return items.sort((a, b) => {
            const ta = a.date ? new Date(a.date).getTime() : 0;
            const tb = b.date ? new Date(b.date).getTime() : 0;
            return tb - ta;
        });
    }

    function getReadNotificationIds() {
        const stored = getItem('srimart_user_notifications', { readIds: [] });
        return Array.isArray(stored && stored.readIds) ? stored.readIds : [];
    }

    function setReadNotificationIds(readIds) {
        setItem('srimart_user_notifications', { readIds: Array.from(new Set(readIds)) });
    }

    function renderNotifications() {
        const listEl = document.getElementById('notifications-list');
        const unreadTextEl = document.getElementById('notifications-unread-count');
        const navBadgeEl = document.getElementById('nav-unread-badge');
        const hubNotifBadge = document.getElementById('hub-notif-badge');
        if (!listEl) return;

        const notifications = buildUserNotifications();
        const readSet = new Set(getReadNotificationIds());
        const unreadCount = notifications.filter(n => !readSet.has(n.id)).length;

        if (unreadTextEl) {
            unreadTextEl.textContent = unreadCount > 0 ? `(${unreadCount} unread)` : '(All caught up)';
        }
        [navBadgeEl, hubNotifBadge].forEach(badgeEl => {
            if (!badgeEl) return;
            badgeEl.textContent = String(unreadCount);
            badgeEl.classList.toggle('hidden', unreadCount === 0);
        });

        if (notifications.length === 0) {
            listEl.innerHTML = '<div style="padding: 24px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">No notifications match your current settings.</div>';
            return;
        }

        listEl.innerHTML = notifications.map(n => {
            const isRead = readSet.has(n.id);
            const dateStr = n.date ? new Date(n.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Active Offer';
            return `
                <div style="padding: 15px; border-radius: 8px; border: 1px solid ${isRead ? 'var(--border-color)' : 'var(--primary-color)'}; background: ${isRead ? 'var(--bg-card)' : 'var(--bg-hover)'}; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">
                    <div style="display:flex; align-items:flex-start; gap:12px; flex:1; min-width:200px;">
                        <i class="${escapeHtml(n.icon)}" style="color: ${isRead ? 'var(--text-secondary)' : 'var(--primary-color)'}; font-size: 1.2rem; margin-top: 3px;"></i>
                        <div>
                            <strong style="display: block; font-size: 0.95rem; margin-bottom: 3px; color: var(--text-primary);">
                                ${!isRead ? '<span style="display:inline-block; width:8px; height:8px; background:var(--primary-color); border-radius:50%; margin-right:6px;"></span>' : ''}
                                ${escapeHtml(n.title)}
                            </strong>
                            <span style="display:block; font-size: 0.85rem; color: var(--text-secondary);">${escapeHtml(n.body)}</span>
                            <span style="display:block; font-size: 0.75rem; color: var(--text-secondary); margin-top:4px;">${escapeHtml(dateStr)}</span>
                        </div>
                    </div>
                    <button type="button" class="btn-secondary toggle-notif-read-btn" data-id="${escapeHtml(n.id)}" data-read="${isRead ? '1' : '0'}" style="padding: 6px 12px; font-size: 0.78rem; border-radius: 5px; cursor: pointer;">
                        ${isRead ? 'Mark Unread' : 'Mark Read'}
                    </button>
                </div>
            `;
        }).join('');
    }

    const notificationsListEl = document.getElementById('notifications-list');
    if (notificationsListEl) {
        notificationsListEl.addEventListener('click', (e) => {
            const btn = e.target.closest('.toggle-notif-read-btn');
            if (!btn) return;
            const id = btn.dataset.id;
            const currentlyRead = btn.dataset.read === '1';
            let readIds = getReadNotificationIds();
            if (currentlyRead) {
                readIds = readIds.filter(x => x !== id);
            } else {
                readIds.push(id);
            }
            setReadNotificationIds(readIds);
            renderNotifications();
        });
    }

    const markAllReadBtn = document.getElementById('mark-all-notifications-read');
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', () => {
            const allIds = buildUserNotifications().map(n => n.id);
            setReadNotificationIds(allIds);
            renderNotifications();
            if (window.showToast) window.showToast('All notifications marked as read.', 'success');
        });
    }

    // --- Order History rendering ---
    function renderOrders() {
        const container = document.getElementById('orders-list-container') || document.getElementById('orders-container');
        if (!container) return;

        const userOrders = getOrders();
        if (userOrders.length === 0) {
            container.innerHTML = '<div style="padding: 30px; text-align: center; color: var(--text-secondary); border: 1px dashed var(--border-color); border-radius: 8px;">No orders found.</div>';
            return;
        }

        userOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

        container.innerHTML = userOrders.map(order => {
            const dateStr = new Date(order.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
            const itemsHtml = (Array.isArray(order.items) ? order.items : []).map(item => {
                const qty = Number(item.quantity) || 1;
                const sell = Number(item.discountPrice) || 0;
                const orig = Number(item.originalPrice) || 0;
                return `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; font-size:0.9rem; padding: 8px 0; border-bottom: 1px solid var(--border-color);">
                    <div style="display:flex; align-items:center; gap:10px; min-width:0; color: var(--text-primary);">
                        ${item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" style="width:36px; height:36px; object-fit:contain; border-radius:4px; background:var(--surface-color); flex-shrink:0;" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('${escapeHtml(item.name || 'SriMart')}');">` : ''}
                        <div style="min-width:0; overflow-wrap:anywhere; word-break:break-word;">
                            <div>${escapeHtml(item.name)} <span style="color:var(--text-secondary); font-size:0.8rem; white-space:nowrap;">x${qty}</span></div>
                            ${orig > sell ? `<div style="font-size:0.75rem; color:var(--text-secondary); text-decoration:line-through;">${formatPrice(orig)}</div>` : ''}
                        </div>
                    </div>
                    <div style="font-weight:600; color: var(--text-primary); flex-shrink:0; white-space:nowrap;">${formatPrice(sell * qty)}</div>
                </div>
            `;
            }).join('');

            let trackingHtml = '';
            if (order.status !== 'Cancelled' && order.status !== 'Delivered' && order.status !== 'Returned') {
                trackingHtml = `<button type="button" onclick="trackOrder('${escapeHtml(order.id)}')" class="btn-secondary" style="padding: 8px 14px; font-size:0.82rem; border-radius:4px; cursor:pointer; margin-top:10px;"><i class="fas fa-map-marker-alt"></i> Track Courier Live</button>`;
            }

            const badgeClass = order.status === 'Delivered'
                ? 'status-delivered'
                : (order.status === 'Cancelled' || order.status === 'Returned')
                    ? 'status-cancelled'
                    : 'status-shipped';
            const payStatus = order.paymentStatus || (String(order.paymentMethod || '').toLowerCase() === 'cod' ? 'Pending COD' : 'Paid');
            const giftWrapVal = Number(order.giftWrapFee) || 0;

            return `
                <div style="border:1px solid var(--border-color); padding:20px; border-radius:8px; background:var(--bg-card); margin-bottom:20px; display:flex; flex-direction:column; gap:12px;">
                    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
                        <div>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">ORDER ID</div>
                            <div style="font-weight:700; color: var(--text-primary);">${escapeHtml(order.id)}</div>
                        </div>
                        <div>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">DATE PLACED</div>
                            <div style="font-weight:600; color: var(--text-primary);">${escapeHtml(dateStr)}</div>
                        </div>
                        <div>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">STATUS</div>
                            <span class="badge ${badgeClass}">${escapeHtml(order.status)}</span>
                        </div>
                        <div>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">PAYMENT</div>
                            <div style="font-size:0.82rem; font-weight:600; color:var(--text-primary);">${escapeHtml((order.paymentMethod || 'N/A').toUpperCase())} &bull; <span style="color:${payStatus === 'Paid' ? 'var(--success-color)' : 'var(--warning-color, #b45309)'};">${escapeHtml(payStatus)}</span></div>
                        </div>
                        <div>
                            <div style="font-size:0.8rem; color:var(--text-secondary);">TOTAL</div>
                            <div style="font-weight:700; color:var(--primary-color);">${formatPrice(order.total)}</div>
                        </div>
                    </div>
                    <div>
                        <div style="font-weight:600; font-size:0.85rem; color:var(--text-secondary); text-transform:uppercase; margin-bottom:5px;">Items</div>
                        ${itemsHtml}
                        ${giftWrapVal > 0 ? `<div style="font-size:0.82rem; color:var(--text-secondary); margin-top:6px;"><i class="fas fa-gift"></i> Includes Gift Wrap (${formatPrice(giftWrapVal)})</div>` : ''}
                    </div>
                    <div id="tracking-section-${escapeHtml(order.id)}">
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

        const steps = ['Processing', 'Packed', 'Shipped', 'Delivered'];
        const currentIdx = steps.indexOf(order.status);

        let mapHtml = '';
        if (order.status === 'Shipped' || order.status === 'Packed' || order.status === 'Processing') {
            mapHtml = `
                <div class="order-map-container" style="margin-top: 20px;">
                    <div style="font-weight:600; font-size:0.9rem; margin-bottom:5px; color: var(--text-primary);"><i class="fas fa-truck-moving" style="color:var(--primary-color);"></i> Delivery Courier Tracking</div>
                    <div id="map-${escapeHtml(order.id)}" class="order-map" style="height: 200px; border-radius: 8px; border: 1px solid var(--border-color);"></div>
                    <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:5px; display:flex; align-items:center; gap:4px;">
                        <i class="fas fa-info-circle"></i> Map updates automatically in real-time. Delivery expected in 2 hours.
                    </div>
                </div>
            `;
        }

        const stepHtml = steps.map((step, idx) => {
            const done = currentIdx >= idx;
            return `
                <div style="text-align:center; flex:1; font-weight:${done ? 'bold' : 'normal'}; color:${done ? 'var(--success-color)' : 'var(--text-secondary)'};">
                    <i class="${done ? 'fas fa-check-circle' : 'far fa-circle'}" style="font-size:1.2rem;"></i><br>${step}
                </div>
            `;
        }).join('');

        target.innerHTML = `
            <div style="border-top:1px dashed var(--border-color); padding-top:15px; margin-top:10px;">
                <div style="font-weight:600; font-size:0.9rem; color: var(--text-primary);">Tracking Status (${escapeHtml(order.status)})</div>
                <div style="display:flex; justify-content:space-between; margin-top:10px; font-size:0.8rem; position:relative;">
                    ${stepHtml}
                </div>
                ${mapHtml}
            </div>
        `;

        if (order.status === 'Shipped' || order.status === 'Packed' || order.status === 'Processing') {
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

        const lat = 12.9716;
        const lng = 77.5946;

        const map = L.map(mapId).setView([lat, lng], 13);
        if (typeof createTileLayer === 'function') {
            createTileLayer(L, map);
        } else if (typeof window.SriMartMapTiles?.createTileLayer === 'function') {
            window.SriMartMapTiles.createTileLayer(L, map);
        } else {
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors',
                referrerPolicy: 'strict-origin-when-cross-origin'
            }).addTo(map);
        }

        const courierIcon = L.divIcon({
            html: '<i class="fas fa-truck-moving" style="font-size:1.8rem; color:var(--primary-color); filter:drop-shadow(0 2px 5px rgba(0,0,0,0.3));"></i>',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            className: 'custom-courier-marker'
        });

        const randomLat = lat + (Math.random() - 0.5) * 0.02;
        const randomLng = lng + (Math.random() - 0.5) * 0.02;

        L.marker([randomLat, randomLng], { icon: courierIcon }).addTo(map);
    }

    // --- Delete My Account (with password confirmation, deletes ONLY this user's account & per-user keys) ---
    const openDeleteBtn = document.getElementById('open-delete-account-btn');
    const deleteModal = document.getElementById('delete-account-modal');
    const closeDeleteBtn = document.getElementById('close-delete-account-modal');
    const deleteForm = document.getElementById('delete-account-form');
    const deleteErrEl = document.getElementById('delete-account-error');

    if (openDeleteBtn && deleteModal) {
        openDeleteBtn.addEventListener('click', () => {
            deleteForm?.reset();
            if (deleteErrEl) deleteErrEl.textContent = '';
            deleteModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        });
    }
    if (closeDeleteBtn && deleteModal) {
        closeDeleteBtn.addEventListener('click', () => {
            deleteModal.classList.add('hidden');
            document.body.style.overflow = '';
            deleteForm?.reset();
            if (deleteErrEl) deleteErrEl.textContent = '';
        });
    }
    if (deleteForm) {
        deleteForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (deleteErrEl) deleteErrEl.textContent = '';
            const password = document.getElementById('delete-account-password')?.value || '';
            if (!password) {
                if (deleteErrEl) deleteErrEl.textContent = 'Please enter your password to confirm.';
                return;
            }

            const usersList = getUsers();
            const dbUser = usersList.find(u => u && u.id === user.id);
            if (!dbUser) {
                if (deleteErrEl) deleteErrEl.textContent = 'Account record not found.';
                return;
            }

            let passwordOk = false;
            if (dbUser.passwordHash && dbUser.salt && typeof hashPassword === 'function') {
                const computed = await hashPassword(password, dbUser.salt);
                passwordOk = computed === dbUser.passwordHash;
            } else if (dbUser.password !== undefined) {
                passwordOk = dbUser.password === password;
            }

            if (!passwordOk) {
                if (deleteErrEl) deleteErrEl.textContent = 'Incorrect password. Account was not deleted.';
                return;
            }

            const remainingUsers = usersList.filter(u => u && u.id !== user.id);
            setUsers(remainingUsers);
            if (window.AppStorage && typeof window.AppStorage.removeUserSpecificData === 'function') {
                window.AppStorage.removeUserSpecificData(user.id);
            }
            setCurrentUser(null);
            if (window.showToast) window.showToast('Your account and personal data have been deleted.', 'info');
            setTimeout(() => {
                window.location.href = window.adjustUrl('index.html');
            }, 800);
        });
    }

    // Close profile modals on backdrop click, Escape key, or navigation
    const allProfileModals = [logoutModal, addrModal, savedCardModal, savedUpiModal, deleteModal];
    const closeAllOpenProfileModals = () => {
        allProfileModals.forEach(m => {
            if (m && !m.classList.contains('hidden')) {
                m.classList.add('hidden');
            }
        });
        document.body.style.overflow = '';
    };

    allProfileModals.forEach(m => {
        if (m) {
            m.addEventListener('click', (e) => {
                if (e.target === m) {
                    closeAllOpenProfileModals();
                }
            });
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllOpenProfileModals();
        }
    });

    window.addEventListener('popstate', closeAllOpenProfileModals);
    window.addEventListener('hashchange', closeAllOpenProfileModals);

    // Init renderings
    updateDashboard();
    renderWishlist();
    renderSavedCards();
    renderCoupons();
    renderOrders();
    renderNotifications();
    renderGiftCardHistory();
    renderManageDevices();

    // Subscribe to state updates
    const safeExec = (fn) => {
        if (typeof window !== 'undefined' && typeof window.preserveScroll === 'function') {
            window.preserveScroll(fn);
        } else {
            fn();
        }
    };
    subscribe('cart', () => safeExec(updateDashboard));
    subscribe('wishlist', () => safeExec(() => {
        updateDashboard();
        renderWishlist();
    }));
    subscribe('orders', () => safeExec(() => {
        updateDashboard();
        renderOrders();
        renderNotifications();
    }));
    subscribe('currency', () => safeExec(() => {
        updateDashboard();
        renderWishlist();
        renderCoupons();
        renderOrders();
        renderNotifications();
        renderGiftCardHistory();
    }));
});
