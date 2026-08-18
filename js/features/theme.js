

function initTheme() {
    const htmlElement = document.documentElement;

    // Apply saved theme preference or OS preference
    const savedTheme = getTheme();
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        htmlElement.setAttribute('data-theme', 'dark');
    } else {
        htmlElement.removeAttribute('data-theme');
    }

    // Apply accent color
    const savedAccent = getAccent();
    if (savedAccent) {
        document.documentElement.style.setProperty('--primary-color', savedAccent);
    }

    // Attach listener to theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        // Remove clone if any, then bind click
        themeToggle.addEventListener('click', () => {
            if (htmlElement.getAttribute('data-theme') === 'dark') {
                htmlElement.removeAttribute('data-theme');
                setTheme('light');
            } else {
                htmlElement.setAttribute('data-theme', 'dark');
                setTheme('dark');
            }
        });
    }

    // Register PWA service worker with correct relative path
    if ("serviceWorker" in navigator) {
        const swPath = window.location.pathname.includes('/html/') ? '../sw.js' : 'sw.js';
        navigator.serviceWorker.register(swPath).catch(err => {
            console.log("ServiceWorker registration failed: ", err);
        });
    }
}

// Run on load
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTheme);
    } else {
        initTheme();
    }
}
