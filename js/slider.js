// SriMart Slider & Carousel System

document.addEventListener('DOMContentLoaded', () => {
    initHeroSlider();
    initProductSliders();
});

// 1. Hero Banner Slider
function initHeroSlider() {
    const slidesContainer = document.getElementById('slides-container');
    const dotsContainer = document.getElementById('slider-dots');
    const prevBtn = document.getElementById('prev-slide');
    const nextBtn = document.getElementById('next-slide');
    
    if (!slidesContainer) return;

    const slides = slidesContainer.querySelectorAll('.slide');
    const totalSlides = slides.length;
    if (totalSlides === 0) return;

    let currentSlide = 0;
    let slideInterval = null;

    // Build Dots
    if (dotsContainer) {
        dotsContainer.innerHTML = '';
        slides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.classList.add('dot');
            dot.setAttribute('aria-label', `Slide ${index + 1}`);
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', (e) => {
                e.preventDefault();
                goToSlide(index);
                resetInterval();
            });
            dotsContainer.appendChild(dot);
        });
    }

    const dots = dotsContainer ? dotsContainer.querySelectorAll('.dot') : [];

    // Arrow controls
    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            goToSlide(currentSlide - 1);
            resetInterval();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            goToSlide(currentSlide + 1);
            resetInterval();
        });
    }

    function goToSlide(index) {
        if (index < 0) {
            currentSlide = totalSlides - 1;
        } else if (index >= totalSlides) {
            currentSlide = 0;
        } else {
            currentSlide = index;
        }

        slidesContainer.style.transform = `translateX(-${currentSlide * 100}%)`;
        
        dots.forEach((dot, idx) => {
            if (idx === currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function startInterval() {
        if (slideInterval) clearInterval(slideInterval);
        slideInterval = setInterval(() => {
            goToSlide(currentSlide + 1);
        }, 5000);
    }

    function resetInterval() {
        clearInterval(slideInterval);
        startInterval();
    }

    // Let taps and horizontal swipes advance the hero on touch and pointer devices.
    let pointerStart = null;
    slidesContainer.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
        if (e.target.closest('button, a')) {
            pointerStart = null;
            return;
        }
        pointerStart = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    });

    slidesContainer.addEventListener('pointerup', (e) => {
        if (!pointerStart || pointerStart.pointerId !== e.pointerId) return;

        const diffX = e.clientX - pointerStart.x;
        const diffY = e.clientY - pointerStart.y;
        pointerStart = null;
        if (e.target.closest('button, a')) return;

        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
            goToSlide(currentSlide + (diffX < 0 ? 1 : -1));
            resetInterval();
        } else if (Math.abs(diffX) < 10 && Math.abs(diffY) < 10) {
            goToSlide(currentSlide + 1);
            resetInterval();
        }
    });

    slidesContainer.addEventListener('pointercancel', () => {
        pointerStart = null;
    });

    // Pause on mouse hover
    const heroSlider = slidesContainer.closest('.hero-slider');
    if (heroSlider) {
        heroSlider.addEventListener('mouseenter', () => clearInterval(slideInterval));
        heroSlider.addEventListener('mouseleave', () => startInterval());
    }

    startInterval();
    goToSlide(0);
}

// 2. Universal Product Carousel Sliders (Slide Way)
function initProductSliders() {
    const wrappers = document.querySelectorAll('.product-slider-wrapper');
    
    wrappers.forEach(wrapper => {
        const track = wrapper.querySelector('.product-slider-track') || wrapper.querySelector('.product-grid');
        if (!track) return;

        const prevBtn = wrapper.querySelector('.slider-nav-btn.prev');
        const nextBtn = wrapper.querySelector('.slider-nav-btn.next');

        function updateNavState() {
            if (!prevBtn && !nextBtn) return;
            const maxScroll = track.scrollWidth - track.clientWidth;
            if (prevBtn) {
                prevBtn.disabled = track.scrollLeft <= 5;
                prevBtn.style.opacity = track.scrollLeft <= 5 ? '0.35' : '1';
                prevBtn.style.pointerEvents = track.scrollLeft <= 5 ? 'none' : 'auto';
            }
            if (nextBtn) {
                nextBtn.disabled = track.scrollLeft >= maxScroll - 5;
                nextBtn.style.opacity = track.scrollLeft >= maxScroll - 5 ? '0.35' : '1';
                nextBtn.style.pointerEvents = track.scrollLeft >= maxScroll - 5 ? 'none' : 'auto';
            }
        }

        if (prevBtn) {
            prevBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                const scrollAmount = Math.max(260, track.clientWidth * 0.75);
                track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
                setTimeout(updateNavState, 350);
            };
        }

        if (nextBtn) {
            nextBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                const scrollAmount = Math.max(260, track.clientWidth * 0.75);
                track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
                setTimeout(updateNavState, 350);
            };
        }

        // Scroll listener for dynamic button states
        track.addEventListener('scroll', updateNavState, { passive: true });
        // Initial state
        setTimeout(updateNavState, 100);
    });
}

// Expose globally
window.initHeroSlider = initHeroSlider;
window.initProductSliders = initProductSliders;

