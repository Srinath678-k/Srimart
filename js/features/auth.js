// SriMart Authentication Module (Phase 2 Hardened Auth)

// Pure JS SHA-256 implementation fallback for non-secure contexts (e.g. file:// scheme)
function sha256Pure(ascii) {
    function rightRotate(value, amount) {
        return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let i, j;
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;
    
    let hash = [];
    let k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
        if (!isComposite[candidate]) {
            for (i = candidate * candidate; i < 312; i += candidate) {
                isComposite[i] = true;
            }
            if (primeCounter < 8) {
                hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
            }
            k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
            primeCounter++;
        }
    }
    
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) {
        j = ascii.charCodeAt(i);
        words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = (asciiBitLength | 0);
    
    for (j = 0; j < words.length;) {
        const w = words.slice(j, j += 16);
        const oldHash = hash;
        hash = hash.slice(0, 8);
        
        for (i = 0; i < 64; i++) {
            const w15 = w[i - 15], w2 = w[i - 2];
            const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
            const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
            const ch = (hash[4] & hash[5]) ^ (~hash[4] & hash[6]);
            const maj = (hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]);
            const s1h = rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25);
            const s0h = rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22);
            const word = i < 16 ? w[i] : (w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0);
            const temp1 = hash[7] + s1h + ch + k[i] + word;
            const temp2 = s0h + maj;
            
            hash = [(temp1 + temp2) | 0].concat(hash);
            hash[4] = (hash[4] + temp1) | 0;
            hash.pop();
        }
        
        for (i = 0; i < 8; i++) {
            hash[i] = (hash[i] + oldHash[i]) | 0;
        }
    }
    
    for (i = 0; i < 8; i++) {
        for (j = 3; j >= 0; j--) {
            const b = (hash[i] >> (8 * j)) & 255;
            result += (b < 16 ? '0' : '') + b.toString(16);
        }
    }
    return result;
}

async function hashPassword(password, salt) {
    const combined = password + salt;
    if (typeof crypto !== 'undefined' && crypto && crypto.subtle && typeof crypto.subtle.digest === 'function') {
        try {
            const encoder = new TextEncoder();
            const data = encoder.encode(combined);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        } catch (e) {}
    }
    return sha256Pure(combined);
}

function generateSalt() {
    if (typeof crypto !== 'undefined' && crypto && typeof crypto.getRandomValues === 'function') {
        try {
            const array = new Uint8Array(16);
            crypto.getRandomValues(array);
            return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
        } catch (e) {}
    }
    let salt = '';
    for (let i = 0; i < 32; i++) {
        salt += Math.floor(Math.random() * 16).toString(16);
    }
    return salt;
}

// Client-side lockout helper
function getLockoutState() {
    try {
        const data = JSON.parse(localStorage.getItem('srimart_login_attempts') || '{}');
        if (data.lockoutUntil && Date.now() < data.lockoutUntil) {
            const remaining = Math.ceil((data.lockoutUntil - Date.now()) / 1000);
            return { locked: true, remaining };
        }
        return { locked: false, attempts: data.attempts || 0 };
    } catch (e) {
        return { locked: false, attempts: 0 };
    }
}

function recordFailedAttempt() {
    let data = {};
    try {
        data = JSON.parse(localStorage.getItem('srimart_login_attempts') || '{}') || {};
    } catch (e) {
        data = {};
    }
    const attempts = (data.attempts || 0) + 1;
    let lockoutUntil = 0;
    if (attempts >= 5) {
        lockoutUntil = Date.now() + 60000; // 60s cooldown
    }
    localStorage.setItem('srimart_login_attempts', JSON.stringify({ attempts, lockoutUntil }));
    return { attempts, lockoutUntil };
}

function clearLockout() {
    localStorage.removeItem('srimart_login_attempts');
}

const DEMO_ADMIN_PHONE = '9999999999';
const DEMO_ADMIN_PASS = 'admin123';
let demoAdminSeedPromise = null;

async function ensureDemoAdminSeeded() {
    if (demoAdminSeedPromise) return demoAdminSeedPromise;
    demoAdminSeedPromise = (async () => {
        await Promise.resolve();
        try {
            let users = typeof getUsers === 'function' ? getUsers() : [];
            if (!Array.isArray(users)) users = [];
            const hasAdmin = users.some(u => u && (u.role === 'admin' || u.isAdmin));
            const phoneTaken = users.some(u => u && u.phone === DEMO_ADMIN_PHONE);

            if (!hasAdmin && !phoneTaken) {
                const salt = generateSalt();
                const passwordHash = await hashPassword(DEMO_ADMIN_PASS, salt);
                users.push({
                    id: 'user_admin_demo',
                    name: 'SriMart Admin',
                    phone: DEMO_ADMIN_PHONE,
                    passwordHash,
                    salt,
                    role: 'admin',
                    isAdmin: true,
                    createdAt: new Date().toISOString()
                });
                if (typeof setUsers === 'function') {
                    setUsers(users);
                } else {
                    localStorage.setItem('srimart_users', JSON.stringify(users));
                }
            }
        } catch (err) {
            console.error('Demo admin seed failed:', err);
        } finally {
            demoAdminSeedPromise = null;
        }
    })();
    return demoAdminSeedPromise;
}

const Auth = {
    // Ensure demo admin exists (idempotent)
    ensureDemoAdmin: ensureDemoAdminSeeded,

    // Get current logged-in user
    getCurrentUser,

    // Check if user is logged in
    isLoggedIn: () => {
        return !!getCurrentUser();
    },

    // Logout
    logout: () => {
        setCurrentUser(null);
        window.location.href = typeof window.adjustUrl === 'function' ? window.adjustUrl('index.html') : 'index.html';
    },

    // Get all registered users
    getUsers: () => {
        let users = getUsers();
        if (!users || !Array.isArray(users)) {
            users = [];
            setUsers(users);
        }
        return users;
    },

    // Register a new user (async)
    // NOTE (Security): In a frontend-only localStorage application, client-side role assignment
    // is simulated for demo purposes. Production applications require a secure server backend
    // to authenticate credentials and authorize privileged role assignments.
    register: async (name, phone, password, role = 'user') => {
        const users = Auth.getUsers();
        if (users.find(u => u.phone === phone)) {
            return { success: false, message: 'Invalid registration details or phone already registered.' };
        }

        // Privilege escalation guard: creating an admin is only permitted
        // during initial setup when no admin account currently exists.
        const hasAdmin = users.some(u => u && (u.role === 'admin' || u.isAdmin));
        const assignedRole = (role === 'admin' && !hasAdmin) ? 'admin' : 'user';
        
        const salt = generateSalt();
        const passwordHash = await hashPassword(password, salt);
        
        const newUser = {
            id: typeof generateId === 'function' ? generateId('user_') : ((typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') ? ('user_' + crypto.randomUUID()) : ('user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8))),
            name,
            phone,
            passwordHash,
            salt,
            role: assignedRole,
            isAdmin: assignedRole === 'admin',
            blocked: false,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        setUsers(users);
        clearLockout();
        
        // Auto login after register
        const sessionUser = { id: newUser.id, name: newUser.name, phone: newUser.phone, role: newUser.role, isAdmin: !!newUser.isAdmin };
        setCurrentUser(sessionUser);
        if (typeof recordCurrentDevice === 'function') recordCurrentDevice();
        return { success: true };
    },

    // Login user (async, with hashing, migration, block check, and lockout)
    login: async (phone, password) => {
        await ensureDemoAdminSeeded();

        const lockout = getLockoutState();
        if (lockout.locked) {
            return { success: false, message: `Too many failed attempts. Please wait ${lockout.remaining}s before trying again.` };
        }

        const users = Auth.getUsers();
        const user = users.find(u => u.phone === phone);
        
        if (!user) {
            recordFailedAttempt();
            return { success: false, message: 'Invalid phone number or password.' };
        }

        if (user.blocked) {
            return { success: false, message: 'Your account has been blocked. Please contact support.' };
        }

        // Migration check for legacy users with plain-text "password"
        if (user.password !== undefined && !user.passwordHash) {
            if (user.password === password) {
                const salt = generateSalt();
                user.passwordHash = await hashPassword(password, salt);
                user.salt = salt;
                delete user.password;
                setUsers(users);
                clearLockout();
                
                const sessionUser = { id: user.id, name: user.name, phone: user.phone, email: user.email || '', dob: user.dob || '', gender: user.gender || '', role: user.role || (user.isAdmin ? 'admin' : 'user'), isAdmin: !!(user.role === 'admin' || user.isAdmin) };
                setCurrentUser(sessionUser);
                if (typeof recordCurrentDevice === 'function') recordCurrentDevice();
                return { success: true, user: sessionUser };
            } else {
                recordFailedAttempt();
                return { success: false, message: 'Invalid phone number or password.' };
            }
        }

        // Hash verification for users with passwordHash
        if (user.passwordHash && user.salt) {
            const computedHash = await hashPassword(password, user.salt);
            if (computedHash === user.passwordHash) {
                clearLockout();
                const sessionUser = { id: user.id, name: user.name, phone: user.phone, email: user.email || '', dob: user.dob || '', gender: user.gender || '', role: user.role || (user.isAdmin ? 'admin' : 'user'), isAdmin: !!(user.role === 'admin' || user.isAdmin) };
                setCurrentUser(sessionUser);
                if (typeof recordCurrentDevice === 'function') recordCurrentDevice();
                return { success: true, user: sessionUser };
            }
        }

        recordFailedAttempt();
        return { success: false, message: 'Invalid phone number or password.' };
    }
};

// Expose Auth globally for backward compatibility
// Safely validate same-site relative redirect URLs (prevents open redirects)
function getSafeRedirectTarget(rawTarget) {
    if (!rawTarget || typeof rawTarget !== 'string') return '';
    const trimmed = rawTarget.trim();
    if (!trimmed) return '';
    // Disallow control characters, backslashes, protocol-relative, or explicit schemes
    if (/[\r\n\0\\]/.test(trimmed) || trimmed.startsWith('//') || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
        return '';
    }
    if (!/^[a-zA-Z0-9._/?#=&%+-]+$/.test(trimmed)) {
        return '';
    }
    try {
        const base = 'https://srimart.local/html/';
        const resolved = new URL(trimmed, base);
        if (resolved.origin !== 'https://srimart.local') return '';
        // Reject paths pointing outside html/ except ../index.html or /index.html
        if (trimmed.startsWith('/')) {
            return trimmed === '/index.html' ? '../index.html' : '';
        }
        return trimmed;
    } catch (e) {
        return '';
    }
}

if (typeof window !== 'undefined') {
    window.Auth = Auth;
    window.hashPassword = hashPassword;
    window.generateSalt = generateSalt;
    window.getSafeRedirectTarget = getSafeRedirectTarget;
}

document.addEventListener('DOMContentLoaded', () => {
    ensureDemoAdminSeeded();

    // Enforce block state on existing sessions & preserve notice for login page
    if (typeof enforceActiveUserSession === 'function') {
        enforceActiveUserSession({ redirectToLogin: false });
    } else {
        const activeUser = Auth.getCurrentUser();
        if (activeUser) {
            const dbUser = Auth.getUsers().find(u => u && u.id === activeUser.id);
            if (dbUser && dbUser.blocked) {
                setCurrentUser(null);
            }
        }
    }

    const urlParams = new URLSearchParams(window.location.search);
    const pendingRedirect = getSafeRedirectTarget(urlParams.get('redirect'));

    // Surface auth/blocked notice on login page
    if (document.getElementById('login-form')) {
        let noticeMsg = urlParams.get('msg') || '';
        try {
            if (!noticeMsg) noticeMsg = sessionStorage.getItem('srimart_auth_notice') || '';
            sessionStorage.removeItem('srimart_auth_notice');
        } catch (e) {}
        if (noticeMsg) {
            if (typeof showToast === 'function') showToast(noticeMsg, 'error');
        }
    }

    // Preserve safe redirect param when switching between Login and Register pages
    if (pendingRedirect) {
        document.querySelectorAll('a[href*="register.html"], a[href*="login.html"]').forEach(link => {
            const baseHref = (link.getAttribute('href') || '').split('?')[0];
            if (baseHref === 'register.html' || baseHref === 'login.html') {
                link.setAttribute('href', `${baseHref}?redirect=${encodeURIComponent(pendingRedirect)}`);
            }
        });
    }

    function resolvePostAuthDestination(userObj) {
        if (userObj && (userObj.role === 'admin' || userObj.isAdmin)) {
            return window.adjustUrl('admin.html');
        }
        if (pendingRedirect) {
            return pendingRedirect;
        }
        return window.adjustUrl('index.html');
    }

    // Single source of truth for top-right account UI lives in navbar.js

    // --- Form Handling ---
    
    // Register Form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            FormValidation.clearAllErrors(registerForm);
            
            const nameInput = document.getElementById('name');
            const phoneInput = document.getElementById('phone');
            const passwordInput = document.getElementById('password');
            const confirmPasswordInput = document.getElementById('confirm-password');
            
            let isValid = true;

            if (!nameInput.value.trim()) {
                FormValidation.showError(nameInput, 'Name is required');
                isValid = false;
            }

            if (!phoneInput.value.trim() || !FormValidation.isValidPhone(phoneInput.value.trim())) {
                FormValidation.showError(phoneInput, 'Enter a valid 10-digit phone number');
                isValid = false;
            }

            if (!FormValidation.isStrongPassword(passwordInput.value)) {
                FormValidation.showError(passwordInput, 'Password must be at least 6 characters');
                isValid = false;
            }

            if (passwordInput.value !== confirmPasswordInput.value) {
                FormValidation.showError(confirmPasswordInput, 'Passwords do not match');
                isValid = false;
            }

            if (isValid) {
                const res = await Auth.register(nameInput.value.trim(), phoneInput.value.trim(), passwordInput.value, 'user');
                if (res.success) {
                    showToast('Registration successful! Redirecting...', 'success');
                    const dest = pendingRedirect || window.adjustUrl('index.html');
                    setTimeout(() => window.location.href = dest, 1200);
                } else {
                    FormValidation.showError(phoneInput, res.message);
                }
            }
        });
    }

    // Login Form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        const otpInputGroup = document.getElementById('otp-input-group');
        const sendOtpBtn = document.getElementById('send-otp-btn');
        const verifyOtpBtn = document.getElementById('verify-otp-btn');
        const phoneInput = document.getElementById('phone');
        const passwordInput = document.getElementById('password');
        const otpInput = document.getElementById('otp');

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            FormValidation.clearAllErrors(loginForm);

            const phone = phoneInput.value.trim();
            const password = passwordInput ? passwordInput.value : '';

            if (!phone || !FormValidation.isValidPhone(phone)) {
                FormValidation.showError(phoneInput, 'Enter a valid 10-digit phone number');
                return;
            }

            if (!password) {
                FormValidation.showError(passwordInput, 'Please enter your password');
                return;
            }

            const res = await Auth.login(phone, password);
            if (res.success) {
                showToast('Login successful! Redirecting...', 'success');
                const dest = resolvePostAuthDestination(res.user);
                setTimeout(() => window.location.href = dest, 900);
            } else {
                FormValidation.showError(phoneInput, res.message);
            }
        });

        if (sendOtpBtn) {
            sendOtpBtn.addEventListener('click', () => {
                FormValidation.clearAllErrors(loginForm);
                if (!phoneInput.value.trim() || !FormValidation.isValidPhone(phoneInput.value.trim())) {
                    FormValidation.showError(phoneInput, 'Enter a valid 10-digit phone number');
                    return;
                }
                
                // Simulate sending OTP
                sendOtpBtn.style.display = 'none';
                if (otpInputGroup) otpInputGroup.style.display = 'block';
                if (otpInput) setTimeout(() => otpInput.focus({ preventScroll: true }), 100);
            });
        }

        if (verifyOtpBtn) {
            verifyOtpBtn.addEventListener('click', async () => {
                FormValidation.clearAllErrors(loginForm);
                
                if (!otpInput.value || otpInput.value.length < 4) {
                    FormValidation.showError(otpInput, 'Enter the 4-digit OTP');
                    return;
                }

                await ensureDemoAdminSeeded();

                // Any 4 digit OTP simulation
                const users = Auth.getUsers();
                const user = users.find(u => u.phone === phoneInput.value.trim());
                
                if (user) {
                    if (user.blocked) {
                        FormValidation.showError(phoneInput, 'Your account has been blocked. Please contact support.');
                        return;
                    }
                    clearLockout();
                    const loggedUser = { id: user.id, name: user.name, phone: user.phone, email: user.email || '', dob: user.dob || '', gender: user.gender || '', role: user.role || (user.isAdmin ? 'admin' : 'user'), isAdmin: !!(user.role === 'admin' || user.isAdmin) };
                    setCurrentUser(loggedUser);
                    showToast('Login successful with OTP!', 'success');
                    const dest = resolvePostAuthDestination(loggedUser);
                    setTimeout(() => window.location.href = dest, 900);
                } else {
                    FormValidation.showError(phoneInput, 'No account found with this phone number.');
                    if (sendOtpBtn) sendOtpBtn.style.display = 'block';
                    if (otpInputGroup) otpInputGroup.style.display = 'none';
                    if (otpInput) otpInput.value = '';
                }
            });
        }
    }
});
