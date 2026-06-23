/**
 * Carousel Gallery Application
 * Features: Filtered image slider, interactive indicators, and lightbox synchronization.
 */

class CarouselGallery {
    constructor() {
        // DOM Elements
        this.track = document.getElementById('carousel-track');
        this.items = Array.from(document.querySelectorAll('.carousel-item'));
        this.nextBtn = document.getElementById('next-btn');
        this.prevBtn = document.getElementById('prev-btn');
        this.dotsContainer = document.getElementById('carousel-indicators');
        this.filterBtns = document.querySelectorAll('.filter-btn');

        // Lightbox Elements
        this.lightbox = document.getElementById('lightbox');
        this.lightboxImg = document.getElementById('lightbox-img');
        this.lightboxPrev = document.querySelector('.lightbox-prev');
        this.lightboxNext = document.querySelector('.lightbox-next');

        // State
        this.activeItems = [...this.items];
        this.currentIndex = 0;

        this.init();
    }

    init() {
        // Event Listeners
        this.nextBtn.addEventListener('click', () => this.next());
        this.prevBtn.addEventListener('click', () => this.prev());

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e));
        });

        this.items.forEach(item => {
            item.addEventListener('click', () => this.openLightbox(item));
        });

        // Close Lightbox
        document.querySelector('.lightbox-close').addEventListener('click', () => this.closeLightbox());
        this.lightboxPrev.addEventListener('click', (e) => {
            e.stopPropagation();
            this.navigateLightbox(-1);
        });
        this.lightboxNext.addEventListener('click', (e) => {
            e.stopPropagation();
            this.navigateLightbox(1);
        });
        this.lightbox.addEventListener('click', (e) => {
            if (e.target === this.lightbox) this.closeLightbox();
        });

        // Keyboard Nav
        document.addEventListener('keydown', (e) => {
            if (this.lightbox.classList.contains('active')) {
                if (e.key === 'Escape') this.closeLightbox();
                if (e.key === 'ArrowRight') this.navigateLightbox(1);
                if (e.key === 'ArrowLeft') this.navigateLightbox(-1);
            } else {
                if (e.key === 'ArrowRight') this.next();
                if (e.key === 'ArrowLeft') this.prev();
            }
        });

        // Initialize state
        this.updateCarousel();
    }

    handleFilter(e) {
        const btn = e.currentTarget;
        const filter = btn.getAttribute('data-filter');

        // Update UI
        this.filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Filter items
        this.activeItems = this.items.filter(item => {
            const categories = item.getAttribute('data-category').split(' ');
            return filter === 'all' || categories.includes(filter);
        });

        // Hide/Show items in DOM
        this.items.forEach(item => {
            if (this.activeItems.includes(item)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });

        // Reset carousel
        this.currentIndex = 0;
        this.updateCarousel();
    }

    updateCarousel() {
        // Reset track position without transition to avoid weird animations when filtering
        this.track.style.transition = 'none';
        this.track.style.transform = `translateX(-${this.currentIndex * 100}%)`;

        // Force reflow
        this.track.offsetHeight;

        // Restore transition
        this.track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';

        this.updateDots();
        this.updateButtons();
    }

    updateDots() {
        this.dotsContainer.innerHTML = '';
        this.activeItems.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.classList.add('dot');
            if (index === this.currentIndex) dot.classList.add('active');
            dot.addEventListener('click', () => this.goTo(index));
            this.dotsContainer.appendChild(dot);
        });
    }

    updateButtons() {
        this.prevBtn.disabled = this.currentIndex === 0;
        this.nextBtn.disabled = this.currentIndex === this.activeItems.length - 1;

        // Hide buttons if only 1 or 0 items
        const hide = this.activeItems.length <= 1;
        this.prevBtn.style.visibility = hide ? 'hidden' : 'visible';
        this.nextBtn.style.visibility = hide ? 'hidden' : 'visible';
    }

    next() {
        if (this.currentIndex < this.activeItems.length - 1) {
            this.currentIndex++;
            this.moveTrack();
            this.updateDots();
            this.updateButtons();
        }
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.moveTrack();
            this.updateDots();
            this.updateButtons();
        }
    }

    goTo(index) {
        this.currentIndex = index;
        this.moveTrack();
        this.updateDots();
        this.updateButtons();
    }

    moveTrack() {
        this.track.style.transform = `translateX(-${this.currentIndex * 100}%)`;
    }

    // Lightbox Logic
    openLightbox(item) {
        this.currentIndex = this.activeItems.indexOf(item);
        this.updateLightboxContent();
        this.lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeLightbox() {
        this.lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    navigateLightbox(dir) {
        this.currentIndex += dir;

        if (this.currentIndex < 0) this.currentIndex = this.activeItems.length - 1;
        if (this.currentIndex >= this.activeItems.length) this.currentIndex = 0;

        this.updateLightboxContent();
    }

    updateLightboxContent() {
        const item = this.activeItems[this.currentIndex];
        const img = item.querySelector('img');

        this.lightboxImg.style.opacity = '0';

        setTimeout(() => {
            this.lightboxImg.src = img.src;
            this.lightboxImg.style.opacity = '1';
        }, 150);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new CarouselGallery();
});
