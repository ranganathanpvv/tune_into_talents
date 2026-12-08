let currentSlide = 0;
let slideInterval = null;

export function initHeroSlideshow() {
    const slides = document.querySelectorAll('.slide-item');
    const dots = document.querySelectorAll('.dot-indicator');
    const prevBtn = document.getElementById('prev-slide');
    const nextBtn = document.getElementById('next-slide');

    if (!slides.length) return;

    // Start auto-sliding every 5 seconds
    slideInterval = setInterval(nextSlide, 5000);

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetTimer();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetTimer();
        });
    }

    // Attach click handlers to indicators
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showSlide(index);
            resetTimer();
        });
    });
}

function showSlide(index) {
    const slides = document.querySelectorAll('.slide-item');
    const dots = document.querySelectorAll('.dot-indicator');

    slides.forEach((slide, i) => {
        if (i === index) {
            slide.classList.remove('hidden', 'opacity-0');
            slide.classList.add('block', 'opacity-100');
        } else {
            slide.classList.remove('block', 'opacity-100');
            slide.classList.add('hidden', 'opacity-0');
        }
    });

    dots.forEach((dot, i) => {
        if (i === index) {
            dot.classList.remove('inactive');
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
            dot.classList.add('inactive');
        }
    });

    currentSlide = index;
}

function nextSlide() {
    const slides = document.querySelectorAll('.slide-item');
    if (slides.length) {
        showSlide((currentSlide + 1) % slides.length);
    }
}

function prevSlide() {
    const slides = document.querySelectorAll('.slide-item');
    if (slides.length) {
        showSlide((currentSlide - 1 + slides.length) % slides.length);
    }
}

function resetTimer() {
    clearInterval(slideInterval);
    slideInterval = setInterval(nextSlide, 5000);
}

