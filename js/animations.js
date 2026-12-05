const imageFallbackDataUri = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"%3E%3Crect width="160" height="120" fill="%23f1f3f5"/%3E%3Cpath d="M40 80l22-24 16 17 12-12 30 31H40z" fill="%23cbd5e1"/%3E%3Ccircle cx="105" cy="40" r="9" fill="%23cbd5e1"/%3E%3C/svg%3E';

window.addEventListener('error', (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied) return;
    image.dataset.fallbackApplied = 'true';
    image.onerror = null;
    image.removeAttribute('onerror');
    image.src = imageFallbackDataUri;
}, true);

const initializeAnimations = () => {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pageEnter {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes contentStagger {
            from { opacity: 0; transform: translateY(12px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .page-enter-active {
            animation: pageEnter 0.3s ease-out forwards;
        }
        .animate-on-scroll {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        .animate-on-scroll.is-visible {
            opacity: 1;
            transform: translateY(0);
        }
        .content-stagger-item {
            opacity: 0;
            animation: contentStagger 0.42s ease-out forwards;
            animation-delay: var(--stagger-delay, 0ms);
        }
        @media (prefers-reduced-motion: reduce) {
            .page-enter-active,
            .animate-on-scroll,
            .content-stagger-item {
                animation: none !important;
                opacity: 1 !important;
                transform: none !important;
                transition: none !important;
            }
        }
    `;
    const head = document.head || (document.getElementsByTagName && document.getElementsByTagName('head')[0]) || document.documentElement;
    if (head && typeof head.appendChild === 'function') {
        head.appendChild(style);
    }

    const mainEl = document.querySelector('main');
    if (mainEl) {
        mainEl.classList.add('page-enter-active');
    }

    const sections = document.querySelectorAll('.categories-section, .deals-section');
    sections.forEach(section => {
        section.classList.add('animate-on-scroll');
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, {
        threshold: 0.1, // Trigger when 10% of the element is visible
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe all elements with the animation class
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });

    const staggerTargets = '.product-card, .category-item, .subcategory-tile, .hub-mini-card';
    const stagger = (root) => {
        const items = root.matches?.(staggerTargets)
            ? [root, ...root.querySelectorAll(staggerTargets)]
            : [...root.querySelectorAll(staggerTargets)];
        items.forEach((item, index) => {
            if (item.classList.contains('content-stagger-item')) return;
            item.classList.add('content-stagger-item');
            item.style.setProperty('--stagger-delay', `${Math.min(index * 45, 360)}ms`);
        });
    };

    stagger(document);
    const contentObserver = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === Node.ELEMENT_NODE) stagger(node);
            });
        });
    });
    contentObserver.observe(document.body, { childList: true, subtree: true });
};

if (document.currentScript?.dataset.fallbackOnly !== 'true') {
    document.addEventListener('DOMContentLoaded', initializeAnimations);
}
