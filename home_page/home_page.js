'use strict';

// ============================================================
// नौसंवहनछायाः — Nav shadow on scroll
// ============================================================
function नौसंवहनछायाः() {
    const शीर्षकम् = document.getElementById('शीर्षपट्टिका');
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
// नौसंवहनस्थितिः — Active nav link highlighting
// ============================================================
function नौसंवहनस्थितिः() {
    const सम्बन्धाः = document.querySelectorAll('#मार्गसञ्चारकडी a');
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
// Initialize on DOM ready
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    नौसंवहनछायाः();
    नौसंवहनस्थितिः();
});
