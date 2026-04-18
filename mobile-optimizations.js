// Mobile Optimizations and Touch Enhancements

// Detect mobile device
function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
           (window.innerWidth <= 768 && 'ontouchstart' in window);
}

// Add mobile-specific classes on load
document.addEventListener('DOMContentLoaded', function() {
    if (isMobile()) {
        document.body.classList.add('mobile-device');
        
        // Add touch optimizations
        addTouchOptimizations();
        
        // Optimize viewport
        optimizeViewport();
        
        // Add mobile-specific event handlers
        addMobileEventHandlers();
    }
});

// Touch optimizations
function addTouchOptimizations() {
    // Prevent zoom on input focus (iOS)
    const inputs = document.querySelectorAll('input[type="text"], input[type="password"], input[type="email"], input[type="tel"]');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            if (isMobile()) {
                document.querySelector('meta[name="viewport"]').setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
            }
        });
        
        input.addEventListener('blur', function() {
            if (isMobile()) {
                document.querySelector('meta[name="viewport"]').setAttribute('content', 'width=device-width, initial-scale=1.0');
            }
        });
    });
    
    // Add touch feedback
    const buttons = document.querySelectorAll('button, .btn-small, .admin-nav a');
    buttons.forEach(button => {
        button.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.98)';
        });
        
        button.addEventListener('touchend', function() {
            this.style.transform = 'scale(1)';
        });
    });
}

// Optimize viewport for mobile
function optimizeViewport() {
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport && isMobile()) {
        viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes');
    }
}

// Add mobile event handlers
function addMobileEventHandlers() {
    // Handle orientation changes
    window.addEventListener('orientationchange', function() {
        setTimeout(() => {
            window.scrollTo(0, 0);
        }, 100);
    });
    
    // Prevent pull-to-refresh on mobile
    let startY = 0;
    let isPulling = false;
    
    document.addEventListener('touchstart', function(e) {
        if (window.scrollY === 0) {
            startY = e.touches[0].pageY;
            isPulling = true;
        }
    });
    
    document.addEventListener('touchmove', function(e) {
        if (isPulling && window.scrollY === 0) {
            const currentY = e.touches[0].pageY;
            if (currentY > startY + 50) {
                e.preventDefault();
            }
        }
    });
    
    document.addEventListener('touchend', function() {
        isPulling = false;
    });
    
    // Optimize scroll performance
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        if (scrollTimeout) {
            clearTimeout(scrollTimeout);
        }
        scrollTimeout = setTimeout(function() {
            // Scroll ended
            document.body.classList.remove('scrolling');
        }, 150);
        document.body.classList.add('scrolling');
    });
}

// Mobile navigation improvements
function improveMobileNavigation() {
    const adminNav = document.querySelector('.admin-nav');
    if (!adminNav || !isMobile()) return;
    
    // Add scroll indicators
    adminNav.classList.add('mobile-nav-scrollable');
    
    // Add touch scrolling
    let isScrolling = false;
    let startX = 0;
    let scrollLeft = 0;
    
    adminNav.addEventListener('touchstart', function(e) {
        isScrolling = true;
        startX = e.touches[0].pageX - adminNav.offsetLeft;
        scrollLeft = adminNav.scrollLeft;
        adminNav.style.cursor = 'grabbing';
    });
    
    adminNav.addEventListener('touchmove', function(e) {
        if (!isScrolling) return;
        e.preventDefault();
        const x = e.touches[0].pageX - adminNav.offsetLeft;
        const walk = (x - startX) * 2;
        adminNav.scrollLeft = scrollLeft - walk;
    });
    
    adminNav.addEventListener('touchend', function() {
        isScrolling = false;
        adminNav.style.cursor = 'grab';
    });
}

// Mobile form enhancements
function enhanceMobileForms() {
    if (!isMobile()) return;
    
    // Add input type optimizations
    const trackingInput = document.getElementById('trackingCode');
    if (trackingInput) {
        trackingInput.setAttribute('autocapitalize', 'off');
        trackingInput.setAttribute('autocorrect', 'off');
        trackingInput.setAttribute('spellcheck', 'false');
    }
    
    // Add virtual keyboard optimizations
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        // Add appropriate input modes
        if (input.id.includes('cpf') || input.id.includes('telefone')) {
            input.setAttribute('inputmode', 'numeric');
        } else if (input.id.includes('email')) {
            input.setAttribute('inputmode', 'email');
        }
        
        // Add enter key behavior
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const form = input.closest('form');
                if (form) {
                    const submitBtn = form.querySelector('button[type="submit"]');
                    if (submitBtn) {
                        submitBtn.click();
                    }
                }
            }
        });
    });
}

// Mobile performance optimizations
function optimizeMobilePerformance() {
    if (!isMobile()) return;
    
    // Reduce animations on mobile
    const style = document.createElement('style');
    style.textContent = `
        @media (max-width: 768px) {
            * {
                -webkit-tap-highlight-color: transparent;
            }
            
            .mobile-device * {
                -webkit-touch-callout: none;
                -webkit-user-select: none;
                user-select: none;
            }
            
            .mobile-device input,
            .mobile-device textarea {
                -webkit-user-select: text;
                user-select: text;
            }
            
            .mobile-device .scrolling {
                pointer-events: none;
            }
            
            .mobile-nav-scrollable {
                scrollbar-width: none;
                -ms-overflow-style: none;
            }
            
            .mobile-nav-scrollable::-webkit-scrollbar {
                display: none;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Optimize images for mobile
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.loading = 'lazy';
    });
}

// Initialize mobile optimizations
if (isMobile()) {
    improveMobileNavigation();
    enhanceMobileForms();
    optimizeMobilePerformance();
}

// Export functions for use in other files
window.mobileOptimizations = {
    isMobile,
    addTouchOptimizations,
    improveMobileNavigation,
    enhanceMobileForms,
    optimizeMobilePerformance
};
