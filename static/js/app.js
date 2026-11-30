/**
 * Tune Into Talent - Application JavaScript Module
 * Handles UI interactions, hero slideshow, mobile drawer, and tuition calculator.
 */

document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initHeroSlideshow();
    initTuitionCalculator();
});

/* --------------------------------------------------------------------------
   1. MOBILE MENU TOGGLE
   -------------------------------------------------------------------------- */
function initMobileMenu() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });

        // Close menu when clicking any navigation link
        const mobileLinks = mobileMenu.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }
}

/* --------------------------------------------------------------------------
   2. HERO SECTION SLIDESHOW
   -------------------------------------------------------------------------- */
let currentSlide = 0;
let slideInterval = null;

function initHeroSlideshow() {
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

/* --------------------------------------------------------------------------
   3. DYNAMIC TUITION CALCULATOR
   -------------------------------------------------------------------------- */
function initTuitionCalculator() {
    const formatSelect = document.getElementById('formatSelect');
    if (!formatSelect) return;

    formatSelect.addEventListener('change', async function () {
        const formatId = this.value;
        const breakdown = document.getElementById('feeBreakdown');

        if (!formatId) {
            breakdown.classList.add('hidden');
            return;
        }

        try {
            const response = await fetch('/api/calculate-fee', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ format_id: formatId })
            });

            if (response.ok) {
                const data = await response.json();
                updateBreakdownUI(
                    data.title,
                    '₹' + data.monthly_fee,
                    '₹' + data.admission_fee,
                    '₹' + data.total_first_month
                );
            } else {
                fallbackCalculator(formatId);
            }
        } catch (error) {
            fallbackCalculator(formatId);
        }
    });
}

function updateBreakdownUI(title, monthly, admission, total) {
    const breakdown = document.getElementById('feeBreakdown');
    document.getElementById('calcTitle').innerText = title;
    document.getElementById('calcMonthly').innerText = monthly;
    document.getElementById('calcAdmission').innerText = admission;
    document.getElementById('calcTotal').innerText = total;
    breakdown.classList.remove('hidden');
}

function fallbackCalculator(id) {
    if (id === "1") {
        updateBreakdownUI("1-on-1 Individual Class", "₹3,500", "₹500", "₹4,000");
    } else if (id === "2") {
        updateBreakdownUI("Duo Batch (2 Students)", "₹2,200", "₹500", "₹2,700");
    }
}