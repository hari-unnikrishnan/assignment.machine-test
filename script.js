/**
 * LUXE Interiors - Interactive Components
 * 
 * Features:
 * - Sticky header on scroll
 * - Mobile navigation toggle
 * - Testimonials slider with auto-advance
 * - Smooth scrolling navigation
 * - Stats counter animation
 * - Contact form handling
 */

(function() {
    'use strict';

    // ============================================
    // DOM Elements
    // ============================================
    const header = document.getElementById('header');
    const mobileToggle = document.getElementById('mobile-toggle');
    const nav = document.getElementById('nav');
    const navLinks = document.querySelectorAll('.nav-link');
    const testimonialTrack = document.querySelector('.testimonial-track');
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const testimonialPrev = document.querySelector('.testimonial-prev');
    const testimonialNext = document.querySelector('.testimonial-next');
    const testimonialDots = document.querySelectorAll('.testimonial-dot');
    const contactForm = document.getElementById('contact-form');
    const statNumbers = document.querySelectorAll('.stat-number');

    // ============================================
    // State
    // ============================================
    let currentSlide = 0;
    let testimonialInterval;
    let isTransitioning = false;
    const totalSlides = testimonialCards.length;

    // ============================================
    // Sticky Header
    // ============================================
    function handleScroll() {
        const scrollY = window.scrollY || window.pageYOffset;
        
        if (scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    // Throttle scroll events for performance
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        if (scrollTimeout) {
            window.cancelAnimationFrame(scrollTimeout);
        }
        scrollTimeout = window.requestAnimationFrame(handleScroll);
    });

    // Initial check
    handleScroll();

    // ============================================
    // Mobile Navigation Toggle
    // ============================================
    function toggleMobileMenu() {
        mobileToggle.classList.toggle('active');
        nav.classList.toggle('mobile-open');
        document.body.classList.toggle('mobile-open');
    }

    function closeMobileMenu() {
        mobileToggle.classList.remove('active');
        nav.classList.remove('mobile-open');
        document.body.classList.remove('mobile-open');
    }

    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleMobileMenu);
    }

    // Close mobile menu when clicking a nav link
    navLinks.forEach(function(link) {
        link.addEventListener('click', closeMobileMenu);
    });

    // Close mobile menu on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && nav.classList.contains('mobile-open')) {
            closeMobileMenu();
        }
    });

    // ============================================
    // Testimonials Slider
    // ============================================
    function goToSlide(index) {
        if (isTransitioning) return;
        
        // Validate index
        if (index < 0) {
            index = totalSlides - 1;
        } else if (index >= totalSlides) {
            index = 0;
        }

        isTransitioning = true;
        currentSlide = index;

        // Move track
        if (testimonialTrack) {
            testimonialTrack.style.transform = 'translateX(-' + (currentSlide * 100) + '%)';
        }

        // Update dots
        testimonialDots.forEach(function(dot, i) {
            dot.classList.toggle('active', i === currentSlide);
        });

        // Reset transition flag
        setTimeout(function() {
            isTransitioning = false;
        }, 500);
    }

    function nextSlide() {
        goToSlide(currentSlide + 1);
    }

    function prevSlide() {
        goToSlide(currentSlide - 1);
    }

    function startAutoAdvance() {
        stopAutoAdvance();
        testimonialInterval = setInterval(nextSlide, 5000);
    }

    function stopAutoAdvance() {
        if (testimonialInterval) {
            clearInterval(testimonialInterval);
        }
    }

    // Arrow navigation
    if (testimonialPrev) {
        testimonialPrev.addEventListener('click', function() {
            prevSlide();
            startAutoAdvance();
        });
    }

    if (testimonialNext) {
        testimonialNext.addEventListener('click', function() {
            nextSlide();
            startAutoAdvance();
        });
    }

    // Dot navigation
    testimonialDots.forEach(function(dot, index) {
        dot.addEventListener('click', function() {
            goToSlide(index);
            startAutoAdvance();
        });
    });

    // Pause on hover
    const testimonialSlider = document.querySelector('.testimonial-slider');
    if (testimonialSlider) {
        testimonialSlider.addEventListener('mouseenter', stopAutoAdvance);
        testimonialSlider.addEventListener('mouseleave', startAutoAdvance);
    }

    // Touch/Swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    if (testimonialTrack) {
        testimonialTrack.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoAdvance();
        }, { passive: true });

        testimonialTrack.addEventListener('touchend', function(e) {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
            startAutoAdvance();
        }, { passive: true });
    }

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }
    }

    // Start auto-advance
    startAutoAdvance();

    // ============================================
    // Stats Counter Animation
    // ============================================
    function animateCounter(element) {
        const target = parseInt(element.getAttribute('data-target'), 10);
        const duration = 2000;
        const startTime = performance.now();

        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(easeOut * target);
            
            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        }

        requestAnimationFrame(updateCounter);
    }

    // Intersection Observer for stats
    let statsAnimated = false;

    function handleStatsVisibility(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting && !statsAnimated) {
                statsAnimated = true;
                statNumbers.forEach(function(stat) {
                    animateCounter(stat);
                });
            }
        });
    }

    const statsSection = document.querySelector('.stats-grid');
    if (statsSection) {
        const observer = new IntersectionObserver(handleStatsVisibility, {
            threshold: 0.5
        });
        observer.observe(statsSection);
    }

    // ============================================
    // Contact Form Handling
    // ============================================
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('.btn');
            const formSuccess = document.getElementById('form-success');
            
            // Show loading state
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            // Simulate form submission
            setTimeout(function() {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                
                // Show success message
                formSuccess.classList.add('show');
                
                // Reset form
                contactForm.reset();
                
                // Hide success message after 5 seconds
                setTimeout(function() {
                    formSuccess.classList.remove('show');
                }, 5000);
            }, 1500);
        });
    }

    // ============================================
    // Smooth Scroll for Anchor Links
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ============================================
    // Initialize
    // ============================================
    console.log('LUXE Interiors - Scripts initialized');

})();
