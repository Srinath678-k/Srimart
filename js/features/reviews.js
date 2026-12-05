

function initReviews() {
    const reviewsList = document.getElementById('reviews-list');
    if (!reviewsList) return;

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    if (!productId) return;

    const user = getCurrentUser();

    // DOM Elements
    const writeReviewBtn = document.getElementById('write-review-btn');
    const reviewFormContainer = document.getElementById('review-form-container');
    const reviewForm = document.getElementById('review-form');
    const cancelReviewBtn = document.getElementById('cancel-review-btn');
    const starInputs = document.querySelectorAll('#star-rating-input i');
    const reviewRatingInput = document.getElementById('review-rating');
    const reviewPhotoInput = document.getElementById('review-photo');
    const photoPreviewContainer = document.getElementById('review-photo-preview');
    const previewImg = document.getElementById('preview-img');
    const removePhotoBtn = document.getElementById('remove-photo-btn');
    const reviewSort = document.getElementById('review-sort');

    let currentBase64Photo = null;

    function getProductReviews() {
        const allReviews = getReviews() || {};
        const list = allReviews[productId] || [];
        return Array.isArray(list) ? list.filter(r => r && !r.hidden) : [];
    }

    function saveReview(review) {
        const allReviews = getReviews() || {};
        if (!allReviews[productId]) allReviews[productId] = [];
        allReviews[productId].push(review);
        setReviews(allReviews);
    }

    function checkVerifiedPurchase() {
        if (!user) return false;
        const orders = getOrders() || [];
        for (let order of orders) {
            const found = order.items.find(item => item.id == productId);
            if (found) return true;
        }
        return false;
    }

    function renderStats() {
        const reviews = getProductReviews();
        
        const avgEl = document.getElementById('average-rating-display');
        const totEl = document.getElementById('total-reviews-display');
        const breakdownEl = document.getElementById('rating-breakdown');

        if (reviews.length === 0) {
            if (avgEl) avgEl.textContent = '0.0';
            if (totEl) totEl.textContent = '0 Ratings & 0 Reviews';
            if (breakdownEl) breakdownEl.innerHTML = '<p style="color:var(--text-secondary); text-align:center;">No ratings yet.</p>';
            
            window.currentProductAverageRating = 0;
            window.currentProductReviewCount = 0;
            if (window.updateProductDetailsRating) window.updateProductDetailsRating();
            return;
        }

        let totalScore = 0;
        const counts = { 5:0, 4:0, 3:0, 2:0, 1:0 };

        reviews.forEach(r => {
            totalScore += parseInt(r.rating);
            counts[r.rating] = (counts[r.rating] || 0) + 1;
        });

        const avg = (totalScore / reviews.length).toFixed(1);
        
        window.currentProductAverageRating = avg;
        window.currentProductReviewCount = reviews.length;
        if (window.updateProductDetailsRating) window.updateProductDetailsRating();

        if (avgEl) avgEl.textContent = avg;
        if (totEl) totEl.textContent = `${reviews.length} Ratings & Reviews`;

        const avgStarsContainer = document.getElementById('average-stars-display');
        if (avgStarsContainer) {
            avgStarsContainer.innerHTML = '';
            const fullStars = Math.floor(avg);
            const hasHalfStar = (avg - fullStars) >= 0.5;
            
            for (let i = 1; i <= 5; i++) {
                if (i <= fullStars) {
                    avgStarsContainer.innerHTML += '<i class="fas fa-star"></i>';
                } else if (i === fullStars + 1 && hasHalfStar) {
                    avgStarsContainer.innerHTML += '<i class="fas fa-star-half-alt"></i>';
                } else {
                    avgStarsContainer.innerHTML += '<i class="far fa-star"></i>';
                }
            }
        }

        // Render Breakdown
        let breakdownHtml = '';
        for (let i = 5; i >= 1; i--) {
            const pct = Math.round((counts[i] / reviews.length) * 100);
            breakdownHtml += `
                <div class="bar-row">
                    <span>${i} <i class="fas fa-star" style="font-size:0.7rem; color:var(--text-secondary);"></i></span>
                    <div class="bar-bg">
                        <div class="bar-fill" style="width: ${pct}%"></div>
                    </div>
                    <span style="min-width:30px; text-align:right;">${counts[i]}</span>
                </div>
            `;
        }
        if (breakdownEl) breakdownEl.innerHTML = breakdownHtml;
    }

    function renderReviewsList() {
        let reviews = getProductReviews();
        if (reviews.length === 0) {
            reviewsList.innerHTML = '<p>No reviews yet. Be the first to review this product!</p>';
            return;
        }

        const sortVal = reviewSort ? reviewSort.value : 'newest';
        if (sortVal === 'newest') {
            reviews.sort((a, b) => new Date(b.date) - new Date(a.date));
        } else if (sortVal === 'highest') {
            reviews.sort((a, b) => b.rating - a.rating);
        } else if (sortVal === 'lowest') {
            reviews.sort((a, b) => a.rating - b.rating);
        }

        let html = '';
        reviews.forEach(r => {
            let starsHtml = '';
            for(let i=1; i<=5; i++) {
                starsHtml += i <= r.rating ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
            }
            
            const dateStr = new Date(r.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
            
            html += `
                <div class="review-item">
                    <div class="review-header">
                        <span class="review-stars">${starsHtml}</span>
                        <span class="review-title">${escapeHtml(r.title)}</span>
                    </div>
                    <div class="review-meta">
                        <span>By ${escapeHtml(r.userName)} on ${dateStr}</span>
                        ${r.verified ? '<span class="verified-badge"><i class="fas fa-check-circle"></i> Verified Purchase</span>' : ''}
                    </div>
                    <div class="review-body">
                        <p>${escapeHtml(r.text)}</p>
                    </div>
                    ${r.photo ? `<div class="review-photo"><img src="${escapeHtml(r.photo)}" alt="Review Photo" loading="lazy" onerror="this.onerror=null;if(window.getPlaceholderImage)this.src=window.getPlaceholderImage('Photo');"></div>` : ''}
                </div>
            `;
        });
        reviewsList.innerHTML = html;
    }

    renderStats();
    renderReviewsList();

    if (reviewSort) {
        reviewSort.addEventListener('change', renderReviewsList);
    }

    if (writeReviewBtn) {
        writeReviewBtn.addEventListener('click', () => {
            if (!user) {
                window.location.href = window.adjustUrl('login.html');
                return;
            }
            reviewFormContainer.classList.remove('hidden');
            writeReviewBtn.style.display = 'none';
        });
    }

    if (cancelReviewBtn) {
        cancelReviewBtn.addEventListener('click', () => {
            reviewFormContainer.classList.add('hidden');
            writeReviewBtn.style.display = 'inline-block';
            reviewForm.reset();
            resetStars();
            clearPhotoPreview();
        });
    }

    starInputs.forEach(star => {
        star.addEventListener('mouseover', (e) => {
            const val = parseInt(e.target.dataset.val);
            starInputs.forEach(s => {
                if (parseInt(s.dataset.val) <= val) {
                    s.classList.remove('far');
                    s.classList.add('fas', 'hover');
                } else {
                    s.classList.remove('fas', 'hover');
                    s.classList.add('far');
                }
            });
        });

        star.addEventListener('mouseout', () => {
            const currentVal = parseInt(reviewRatingInput.value);
            starInputs.forEach(s => {
                s.classList.remove('hover');
                if (parseInt(s.dataset.val) <= currentVal) {
                    s.classList.remove('far');
                    s.classList.add('fas');
                } else {
                    s.classList.remove('fas');
                    s.classList.add('far');
                }
            });
        });

        star.addEventListener('click', (e) => {
            reviewRatingInput.value = e.target.dataset.val;
        });
    });

    function resetStars() {
        reviewRatingInput.value = '0';
        starInputs.forEach(s => {
            s.classList.remove('fas', 'hover', 'active');
            s.classList.add('far');
        });
    }

    if(reviewPhotoInput) {
        reviewPhotoInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    currentBase64Photo = e.target.result;
                    previewImg.src = currentBase64Photo;
                    photoPreviewContainer.classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if(removePhotoBtn) {
        removePhotoBtn.addEventListener('click', clearPhotoPreview);
    }

    function clearPhotoPreview() {
        currentBase64Photo = null;
        if(reviewPhotoInput) reviewPhotoInput.value = '';
        if(photoPreviewContainer) photoPreviewContainer.classList.add('hidden');
        if(previewImg) previewImg.src = '';
    }

    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const rating = parseInt(reviewRatingInput.value);
            if (rating === 0) {
                if(window.showToast) window.showToast('Please select a rating', 'error');
                else alert('Please select a rating');
                return;
            }

            const titleEl = document.getElementById('review-title');
            const textEl = document.getElementById('review-text');
            const title = titleEl ? titleEl.value.trim() : '';
            const text = textEl ? textEl.value.trim() : '';

            const newReview = {
                id: typeof generateId === 'function' ? generateId('rev_') : ('rev_' + (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : (Date.now() + '_' + Math.random().toString(36).slice(2, 8)))),
                rating: rating,
                title: title,
                text: text,
                photo: currentBase64Photo,
                userName: user.name,
                date: new Date().toISOString(),
                verified: checkVerifiedPurchase()
            };

            saveReview(newReview);
            
            if(window.showToast) window.showToast('Review submitted successfully!', 'success');
            
            reviewForm.reset();
            resetStars();
            clearPhotoPreview();
            reviewFormContainer.classList.add('hidden');
            if (writeReviewBtn) writeReviewBtn.style.display = 'inline-block';
            
            renderStats();
            renderReviewsList();
        });
    }
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initReviews);
    } else {
        initReviews();
    }
}
