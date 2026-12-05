function initScrollTop() {
    if (document.querySelector('.scroll-top-btn')) return;

    // Create scroll to top button
    const scrollBtn = document.createElement('button');
    scrollBtn.type = 'button';
    scrollBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    scrollBtn.className = 'scroll-top-btn';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    scrollBtn.setAttribute('aria-hidden', 'true');
    scrollBtn.setAttribute('tabindex', '-1');
    
    // Append button to body (styles are managed via CSS .scroll-top-btn)
    if (document.body) {
        document.body.appendChild(scrollBtn);
    } else {
        return;
    }

    let isTicking = false;

    function updateVisibility() {
        const isVisible = (window.scrollY || window.pageYOffset || 0) > 800;
        if (isVisible) {
            scrollBtn.classList.add('is-visible');
            scrollBtn.setAttribute('aria-hidden', 'false');
            scrollBtn.removeAttribute('tabindex');
        } else {
            scrollBtn.classList.remove('is-visible');
            scrollBtn.setAttribute('aria-hidden', 'true');
            scrollBtn.setAttribute('tabindex', '-1');
        }
        isTicking = false;
    }

    // Show/hide based on scroll, throttled with requestAnimationFrame
    window.addEventListener('scroll', () => {
        if (!isTicking) {
            window.requestAnimationFrame(updateVisibility);
            isTicking = true;
        }
    }, { passive: true });

    // Scroll to top on click, ignore clicks while hidden
    scrollBtn.addEventListener('click', (e) => {
        if (!scrollBtn.classList.contains('is-visible')) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
    });

    updateVisibility();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollTop);
} else {
    initScrollTop();
}

