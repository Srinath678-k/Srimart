// Shared SriMart Theme Management (Dark/Light Mode + Accent + PWA registration)

function getThemeMode() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function syncThemeSwitchUI(mode) {
    const isDark = (mode || getThemeMode()) === 'dark';
    document.querySelectorAll('[data-theme-switch]').forEach(el => {
        if ('checked' in el && el.type === 'checkbox') {
            el.checked = isDark;
        }
        el.setAttribute('aria-checked', isDark ? 'true' : 'false');
    });
}

function setThemeMode(mode, options = {}) {
    const { persist = true } = options;
    const normalized = mode === 'dark' ? 'dark' : 'light';
    const htmlElement = document.documentElement;

    if (normalized === 'dark') {
        htmlElement.setAttribute('data-theme', 'dark');
    } else {
        htmlElement.removeAttribute('data-theme');
    }

    if (persist) {
        if (typeof setTheme === 'function') {
            setTheme(normalized);
        } else if (typeof localStorage !== 'undefined') {
            localStorage.setItem('srimart_theme', normalized);
        }
    }

    syncThemeSwitchUI(normalized);

    if (typeof publish === 'function') {
        publish('theme', normalized);
    }
    return normalized;
}

function toggleTheme() {
    const next = getThemeMode() === 'dark' ? 'light' : 'dark';
    return setThemeMode(next, { persist: true });
}

function initTheme() {
    const rawSaved = typeof localStorage !== 'undefined' ? localStorage.getItem('srimart_theme') : null;
    const prefersDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialMode = (rawSaved === 'dark' || (!rawSaved && prefersDark)) ? 'dark' : 'light';

    setThemeMode(initialMode, { persist: false });

    // Apply per-user accent color
    const savedAccent = typeof getAccent === 'function' ? getAccent() : '';
    if (savedAccent) {
        document.documentElement.style.setProperty('--primary-color', savedAccent);
    }

    // Legacy #theme-toggle compatibility (e.g. admin.html)
    const legacyToggle = document.getElementById('theme-toggle');
    if (legacyToggle) {
        legacyToggle.addEventListener('click', () => {
            toggleTheme();
        });
    }

    // Register PWA service worker with correct relative path
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const swPath = window.location.pathname.includes('/html/') ? '../sw.js' : 'sw.js';
        navigator.serviceWorker.register(swPath).catch(err => {
            console.log('ServiceWorker registration failed: ', err);
        });
    }
}

if (typeof window !== 'undefined') {
    window.getThemeMode = getThemeMode;
    window.setThemeMode = setThemeMode;
    window.toggleTheme = toggleTheme;
    window.syncThemeSwitchUI = syncThemeSwitchUI;
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTheme);
    } else {
        initTheme();
    }
}
