'use strict';

// ============================================================
// दृश्यप्रेक्षकः — Intersection Observer for scroll animations
// ============================================================
const दृश्यप्रेक्षकः = new IntersectionObserver((प्रविष्टयः) => {
    प्रविष्टयः.forEach((प्रविष्टिः, सूचकः) => {
        if (प्रविष्टिः.isIntersecting) {
            setTimeout(() => {
                प्रविष्टिः.target.classList.add('visible');
            }, सूचकः * 150);
            दृश्यप्रेक्षकः.unobserve(प्रविष्टिः.target);
        }
    });
}, { threshold: 0.05 });

// ============================================================
// चालनप्रारम्भः — Initialize animations on page load
// ============================================================
function चालनप्रारम्भः() {
    const वीरखण्डः = document.querySelector('.hero');
    if (वीरखण्डः) {
        दृश्यप्रेक्षकः.observe(वीरखण्डः);
    }

    const पत्रकाणि = document.querySelectorAll('.tool-card');
    पत्रकाणि.forEach((पत्रकम्) => {
        दृश्यप्रेक्षकः.observe(पत्रकम्);
    });
}

// ============================================================
// नौसंवहनस्थितिः — Active nav link highlighting
// ============================================================
function नौसंवहनस्थितिः() {
    const सम्बन्धाः = document.querySelectorAll('.nav-links a');
    const वर्तमानपथः = window.location.pathname;

    सम्बन्धाः.forEach((सम्बन्धः) => {
        const सम्बन्धपथः = new URL(सम्बन्धः.href).pathname;
        if (वर्तमानपथः === सम्बन्धपथः ||
            (वर्तमानपथः.endsWith('/') && सम्बन्धपथः.endsWith('index.html'))) {
            सम्बन्धः.style.color = '#00d4ff';
        }
    });
}

// ============================================================
// नौसंवहनछायाः — Nav shadow on scroll
// ============================================================
function नौसंवहनछायाः() {
    const शीर्षकम् = document.querySelector('.glass-nav');
    if (!शीर्षकम्) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 10) {
            शीर्षकम्.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.5)';
        } else {
            शीर्षकम्.style.boxShadow = 'none';
        }
    });
}

// ============================================================
// सुगमस्क्रोलनम् — Smooth scroll for anchor links
// ============================================================
function सुगमस्क्रोलनम्() {
    document.querySelectorAll('a[href^="#"]').forEach((सम्बन्धः) => {
        सम्बन्धः.addEventListener('click', (घटना) => {
            const लक्ष्यम् = document.querySelector(सम्बन्धः.getAttribute('href'));
            if (लक्ष्यम्) {
                घटना.preventDefault();
                लक्ष्यम्.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ============================================================
// Initialize on DOM ready
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    चालनप्रारम्भः();
    नौसंवहनस्थितिः();
    नौसंवहनछायाः();
    सुगमस्क्रोलनम्();

    // Fallback: if observer hasn't fired after 500ms, show everything
    setTimeout(() => {
        document.querySelectorAll('.hero, .tool-card').forEach((तत्त्वम्, सूचकः) => {
            if (!तत्त्वम्.classList.contains('visible')) {
                setTimeout(() => तत्त्वम्.classList.add('visible'), सूचकः * 150);
            }
        });
    }, 500);
});
