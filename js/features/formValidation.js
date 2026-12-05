const FormValidation = {
    // Show error message
    showError: (inputElement, message) => {
        if (!inputElement) return;
        const formGroup = typeof inputElement.closest === 'function' ? inputElement.closest('.form-group') : (inputElement._formGroup || null);
        if (!formGroup) return;
        formGroup.classList.add('error');
        formGroup.classList.add('has-error');
        let errorEl = formGroup.querySelector('.error-message');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.className = 'error-message';
            formGroup.appendChild(errorEl);
        }
        errorEl.textContent = message;

        // Accessibility attributes
        const errId = inputElement.id ? `${inputElement.id}-error` : `err-${Math.random().toString(36).substring(2, 9)}`;
        if (typeof errorEl.setAttribute === 'function') {
            if (!errorEl.id) errorEl.setAttribute('id', errId);
        } else {
            if (!errorEl.id) errorEl.id = errId;
        }
        const activeErrId = errorEl.id || errId;
        if (typeof inputElement.setAttribute === 'function') {
            inputElement.setAttribute('aria-invalid', 'true');
            inputElement.setAttribute('aria-describedby', activeErrId);
        }
    },

    // Clear error message
    clearError: (inputElement) => {
        if (!inputElement) return;
        const formGroup = typeof inputElement.closest === 'function' ? inputElement.closest('.form-group') : (inputElement._formGroup || null);
        if (!formGroup) return;
        formGroup.classList.remove('error');
        formGroup.classList.remove('has-error');
        const errorEl = formGroup.querySelector('.error-message');
        if (errorEl) {
            errorEl.textContent = '';
        }
        if (typeof inputElement.removeAttribute === 'function') {
            inputElement.removeAttribute('aria-invalid');
            inputElement.removeAttribute('aria-describedby');
        }
    },

    // Clear all errors in a form
    clearAllErrors: (form) => {
        if (!form) return;
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => FormValidation.clearError(input));
    },

    // Validate email format
    isValidEmail(email) {
        const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    },

    // Validate phone format (10 digits)
    isValidPhone(phone) {
        const re = /^[0-9]{10}$/;
        return re.test(String(phone).trim());
    },

    // Validate password strength
    isStrongPassword: (password) => {
        return password.length >= 6;
    }
};

// Global Toast Notification Utility
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    const color = type === 'success' ? 'var(--success-color)' : 'var(--error-color)';
    
    toast.innerHTML = `
        <i class="fas ${icon}" style="color: ${color}; font-size: 1.2rem;"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Expose to window for backwards compatibility
if (typeof window !== 'undefined') {
    window.FormValidation = FormValidation;
    window.showToast = showToast;
}

// Setup toggle password visibility
function initPasswordVisibility() {
    const toggleIcons = document.querySelectorAll('.toggle-password');
    toggleIcons.forEach(icon => {
        icon.addEventListener('click', function() {
            const input = this.previousElementSibling;
            if (input && input.type === 'password') {
                input.type = 'text';
                this.classList.replace('fa-eye', 'fa-eye-slash');
            } else if (input) {
                input.type = 'password';
                this.classList.replace('fa-eye-slash', 'fa-eye');
            }
        });
    });
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPasswordVisibility);
    } else {
        initPasswordVisibility();
    }
}
