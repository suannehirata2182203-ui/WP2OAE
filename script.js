(function() {
    'use strict';

    const DOM = {
        pageLoader: document.getElementById('pageLoader'),
        burgerMenu: document.getElementById('burgerMenu'),
        mobileNav: document.getElementById('mobileNav'),
        closeNav: document.getElementById('closeNav'),
        navOverlay: document.getElementById('navOverlay'),
        siteHeader: document.querySelector('.site-header'),
        cookieBanner: document.getElementById('cookieBanner'),
        acceptCookies: document.getElementById('acceptCookies'),
        rejectCookies: document.getElementById('rejectCookies'),
        cookieSettings: document.getElementById('cookieSettings'),
        cookieSettingsPanel: document.getElementById('cookieSettingsPanel'),
        saveCookieSettings: document.getElementById('saveCookieSettings'),
        analyticsCookies: document.getElementById('analyticsCookies'),
        marketingCookies: document.getElementById('marketingCookies'),
        contactForm: document.getElementById('contactForm'),
        formMessage: document.getElementById('formMessage'),
        submitBtn: document.getElementById('submitBtn')
    };

    function initPageLoader() {
        if (!DOM.pageLoader) return;

        const hideLoader = function() {
            DOM.pageLoader.classList.add('hidden');
        };

        if (document.readyState === 'complete') {
            setTimeout(hideLoader, 500);
        } else {
            window.addEventListener('load', function() {
                setTimeout(hideLoader, 500);
            });
        }

        document.querySelectorAll('a[href]').forEach(function(link) {
            if (link.hostname === window.location.hostname && 
                !link.getAttribute('href').startsWith('#') &&
                !link.getAttribute('target')) {
                
                link.addEventListener('click', function(e) {
                    const href = this.getAttribute('href');
                    if (href && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
                        e.preventDefault();
                        DOM.pageLoader.classList.remove('hidden');
                        setTimeout(function() {
                            window.location.href = href;
                        }, 300);
                    }
                });
            }
        });
    }

    function initMobileNav() {
        if (!DOM.burgerMenu || !DOM.mobileNav) return;

        function openNav() {
            DOM.burgerMenu.classList.add('active');
            DOM.burgerMenu.setAttribute('aria-expanded', 'true');
            DOM.mobileNav.classList.add('open');
            DOM.navOverlay.classList.add('active');
            document.body.classList.add('nav-open');
        }

        function closeNav() {
            DOM.burgerMenu.classList.remove('active');
            DOM.burgerMenu.setAttribute('aria-expanded', 'false');
            DOM.mobileNav.classList.remove('open');
            DOM.navOverlay.classList.remove('active');
            document.body.classList.remove('nav-open');
        }

        DOM.burgerMenu.addEventListener('click', function() {
            if (DOM.mobileNav.classList.contains('open')) {
                closeNav();
            } else {
                openNav();
            }
        });

        if (DOM.closeNav) {
            DOM.closeNav.addEventListener('click', closeNav);
        }

        if (DOM.navOverlay) {
            DOM.navOverlay.addEventListener('click', closeNav);
        }

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && DOM.mobileNav.classList.contains('open')) {
                closeNav();
            }
        });

        DOM.mobileNav.querySelectorAll('.nav-link').forEach(function(link) {
            link.addEventListener('click', function() {
                setTimeout(closeNav, 150);
            });
        });
    }

    function initHeaderScroll() {
        if (!DOM.siteHeader) return;

        let lastScroll = 0;
        let ticking = false;

        function updateHeader() {
            const currentScroll = window.pageYOffset;

            if (currentScroll > 50) {
                DOM.siteHeader.classList.add('scrolled');
            } else {
                DOM.siteHeader.classList.remove('scrolled');
            }

            lastScroll = currentScroll;
            ticking = false;
        }

        window.addEventListener('scroll', function() {
            if (!ticking) {
                window.requestAnimationFrame(updateHeader);
                ticking = true;
            }
        });
    }

    function initCookieBanner() {
        if (!DOM.cookieBanner) return;

        var isHomePage = window.location.pathname === '/' || 
                         window.location.pathname === '/index.html' || 
                         window.location.pathname.endsWith('/index.html') ||
                         window.location.pathname === '' ||
                         window.location.pathname.split('/').pop() === 'index.html' ||
                         window.location.pathname.split('/').pop() === '';

        var cookieConsent = localStorage.getItem('cookieConsent');

        if (!cookieConsent && isHomePage) {
            setTimeout(function() {
                DOM.cookieBanner.classList.add('show');
            }, 1500);
        }

        if (DOM.acceptCookies) {
            DOM.acceptCookies.addEventListener('click', function() {
                saveCookiePreferences({
                    essential: true,
                    analytics: true,
                    marketing: true
                });
                hideCookieBanner();
            });
        }

        if (DOM.rejectCookies) {
            DOM.rejectCookies.addEventListener('click', function() {
                saveCookiePreferences({
                    essential: true,
                    analytics: false,
                    marketing: false
                });
                hideCookieBanner();
            });
        }

        if (DOM.cookieSettings && DOM.cookieSettingsPanel) {
            DOM.cookieSettings.addEventListener('click', function() {
                DOM.cookieSettingsPanel.classList.toggle('show');
            });
        }

        if (DOM.saveCookieSettings) {
            DOM.saveCookieSettings.addEventListener('click', function() {
                saveCookiePreferences({
                    essential: true,
                    analytics: DOM.analyticsCookies ? DOM.analyticsCookies.checked : false,
                    marketing: DOM.marketingCookies ? DOM.marketingCookies.checked : false
                });
                hideCookieBanner();
            });
        }

        function saveCookiePreferences(preferences) {
            localStorage.setItem('cookieConsent', JSON.stringify(preferences));
            localStorage.setItem('cookieConsentDate', new Date().toISOString());

            if (preferences.analytics) {
                console.log('Analytics cookies enabled');
            }
            if (preferences.marketing) {
                console.log('Marketing cookies enabled');
            }
        }

        function hideCookieBanner() {
            DOM.cookieBanner.classList.remove('show');
        }
    }

    function initContactForm() {
        if (!DOM.contactForm) return;

        DOM.contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            var formData = new FormData(this);
            var name = formData.get('name');
            var email = formData.get('email');
            var subject = formData.get('subject');
            var message = formData.get('message');
            var privacy = formData.get('privacy');

            DOM.formMessage.className = 'form-message';
            DOM.formMessage.style.display = 'none';

            if (!name || !email || !subject || !message || !privacy) {
                showFormMessage('Please fill in all required fields.', 'error');
                return;
            }

            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showFormMessage('Please enter a valid email address.', 'error');
                return;
            }

            DOM.submitBtn.classList.add('loading');
            DOM.submitBtn.disabled = true;

            setTimeout(function() {
                DOM.submitBtn.classList.remove('loading');
                DOM.submitBtn.disabled = false;

                showFormMessage('Thank you for your message! I\'ll get back to you within 48 hours.', 'success');
                DOM.contactForm.reset();
            }, 1500);
        });

        function showFormMessage(message, type) {
            DOM.formMessage.textContent = message;
            DOM.formMessage.className = 'form-message ' + type;
            DOM.formMessage.style.display = 'block';

            DOM.formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
            anchor.addEventListener('click', function(e) {
                var targetId = this.getAttribute('href');
                if (targetId === '#') return;

                var targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    var headerHeight = DOM.siteHeader ? DOM.siteHeader.offsetHeight : 0;
                    var targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    function initFAQAccordion() {
        var faqItems = document.querySelectorAll('.faq-item');
        if (faqItems.length === 0) return;

        faqItems.forEach(function(item) {
            item.addEventListener('toggle', function() {
                if (this.open) {
                    faqItems.forEach(function(otherItem) {
                        if (otherItem !== item && otherItem.open) {
                            otherItem.open = false;
                        }
                    });
                }
            });
        });
    }

    function initKeyboardNavigation() {
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-nav');
            }
        });

        document.addEventListener('mousedown', function() {
            document.body.classList.remove('keyboard-nav');
        });
    }

    function initExternalLinks() {
        document.querySelectorAll('a[target="_blank"]').forEach(function(link) {
            if (!link.getAttribute('rel') || !link.getAttribute('rel').includes('noopener')) {
                var rel = link.getAttribute('rel') || '';
                link.setAttribute('rel', (rel + ' noopener noreferrer').trim());
            }
        });
    }

    function initLazyLoading() {
        if ('loading' in HTMLImageElement.prototype) {
            var lazyImages = document.querySelectorAll('img[loading="lazy"]');
            lazyImages.forEach(function(img) {
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                }
            });
        } else {
            var script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/lazysizes/5.3.2/lazysizes.min.js';
            document.body.appendChild(script);
        }
    }

    function init() {
        initPageLoader();
        initMobileNav();
        initHeaderScroll();
        initCookieBanner();
        initContactForm();
        initSmoothScroll();
        initFAQAccordion();
        initKeyboardNavigation();
        initExternalLinks();
        initLazyLoading();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

