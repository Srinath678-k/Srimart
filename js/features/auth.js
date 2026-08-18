


const Auth = {
    // Get current logged-in user
    getCurrentUser,

    // Check if user is logged in
    isLoggedIn: () => {
        return !!getCurrentUser();
    },

    // Logout
    logout: () => {
        setCurrentUser(null);
        window.location.href = window.adjustUrl('index.html');
    },

    // Get all registered users
    getUsers: () => {
        let users = getUsers();
        if (!users || !Array.isArray(users) || users.length === 0) {
            users = [
                {
                    id: 'user_admin',
                    name: 'Admin User',
                    phone: '9999999999',
                    password: 'admin123',
                    isAdmin: true
                }
            ];
            setUsers(users);
        } else {
            const adminExists = users.find(u => u.phone === '9999999999');
            if (!adminExists) {
                users.push({
                    id: 'user_admin',
                    name: 'Admin User',
                    phone: '9999999999',
                    password: 'admin123',
                    isAdmin: true
                });
                setUsers(users);
            }
        }
        return users;
    },

    // Register a new user
    register: (name, phone, password) => {
        const users = Auth.getUsers();
        if (users.find(u => u.phone === phone)) {
            return { success: false, message: 'Phone number already registered.' };
        }
        
        const newUser = {
            id: 'user_' + Date.now(),
            name,
            phone,
            password
        };
        
        users.push(newUser);
        setUsers(users);
        
        // Auto login after register
        const loggedUser = { id: newUser.id, name: newUser.name, phone: newUser.phone, isAdmin: !!newUser.isAdmin };
        setCurrentUser(loggedUser);
        return { success: true };
    },

    // Login user
    login: (phone, password) => {
        const users = Auth.getUsers();
        const user = users.find(u => u.phone === phone && u.password === password);
        
        if (user) {
            const loggedUser = { id: user.id, name: user.name, phone: user.phone, isAdmin: !!user.isAdmin };
            setCurrentUser(loggedUser);
            return { success: true };
        }
        return { success: false, message: 'Invalid phone number or password.' };
    }
};

// Expose Auth globally for legacy pages/backward compatibility
if (typeof window !== 'undefined') {
    window.Auth = Auth;
}

document.addEventListener('DOMContentLoaded', () => {
    const navLogin = document.getElementById('nav-login');
    if (navLogin) {
        const user = Auth.getCurrentUser();
        if (user) {
            navLogin.href = 'profile.html';
            navLogin.innerHTML = `
                <i class="fas fa-user-circle"></i>
                <span>${user.name.split(' ')[0]}</span>
            `;
        }
    }

    // --- Form Handling ---
    
    // Register Form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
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
                const res = Auth.register(nameInput.value.trim(), phoneInput.value.trim(), passwordInput.value);
                if (res.success) {
                    showToast('Registration successful! Redirecting...', 'success');
                    setTimeout(() => window.location.href = window.adjustUrl('index.html'), 1500);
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
        const otpInput = document.getElementById('otp');

        if (sendOtpBtn) {
            sendOtpBtn.addEventListener('click', () => {
                FormValidation.clearAllErrors(loginForm);
                if (!phoneInput.value.trim() || !FormValidation.isValidPhone(phoneInput.value.trim())) {
                    FormValidation.showError(phoneInput, 'Enter a valid 10-digit phone number');
                    return;
                }
                
                // Simulate sending OTP
                sendOtpBtn.style.display = 'none';
                otpInputGroup.style.display = 'block';
                setTimeout(() => otpInput.focus(), 100);
            });
        }

        if (verifyOtpBtn) {
            verifyOtpBtn.addEventListener('click', () => {
                FormValidation.clearAllErrors(loginForm);
                
                if (!otpInput.value || otpInput.value.length < 4) {
                    FormValidation.showError(otpInput, 'Enter the 4-digit OTP');
                    return;
                }

                // Any 4 digit OTP simulation
                const users = Auth.getUsers();
                const user = users.find(u => u.phone === phoneInput.value.trim());
                
                if (user) {
                    const loggedUser = { id: user.id, name: user.name, phone: user.phone, isAdmin: !!user.isAdmin };
                    setCurrentUser(loggedUser);
                    showToast('Login successful with OTP!', 'success');
                    setTimeout(() => window.location.href = window.adjustUrl('index.html'), 1000);
                } else {
                    FormValidation.showError(phoneInput, 'No account found with this phone number.');
                    sendOtpBtn.style.display = 'block';
                    otpInputGroup.style.display = 'none';
                    otpInput.value = '';
                }
            });
        }
    }
});
