const toggle = document.getElementById('themeToggle');
const logoMark = document.getElementById('logoMark');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const themeStorageKey = 'portfolio-theme';
const themeColors = {
    dark: '#021718',
    light: '#f9fafb'
};

const syncThemeAssets = () => {
    const isLight = document.body.classList.contains('light');

    if (toggle) {
        toggle.classList.toggle('fa-moon', isLight);
        toggle.classList.toggle('fa-sun', !isLight);
        toggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
        toggle.setAttribute('title', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    }

    if (logoMark) {
        const lightSrc = logoMark.getAttribute('data-logo-light');
        const darkSrc = logoMark.getAttribute('data-logo-dark');
        const nextSrc = isLight ? lightSrc : darkSrc;
        if (nextSrc) logoMark.setAttribute('src', nextSrc);
    }

    if (themeMeta) {
        themeMeta.setAttribute('content', isLight ? themeColors.light : themeColors.dark);
    }

    if (colorSchemeMeta) {
        colorSchemeMeta.setAttribute('content', isLight ? 'light' : 'dark');
    }
};

const applyTheme = (theme) => {
    document.body.classList.toggle('light', theme === 'light');
    syncThemeAssets();
};

const getInitialTheme = () => {
    try {
        const savedTheme = window.localStorage.getItem(themeStorageKey);
        if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    } catch (error) {
        // Ignore localStorage access issues and fall back to the light theme.
    }

    return 'light';
};

applyTheme(getInitialTheme());

if (toggle) {
    toggle.addEventListener('click', () => {
        const nextTheme = document.body.classList.contains('light') ? 'dark' : 'light';
        applyTheme(nextTheme);
        try {
            window.localStorage.setItem(themeStorageKey, nextTheme);
        } catch (error) {
            // Ignore localStorage access issues to keep theme switching working.
        }
    });
}


const animateOnScroll = (selector, threshold = 0.3) => {
    // 30% should be visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting){
                entry.target.classList.add('animate');
            }
        });

    }, { threshold });

    document.querySelectorAll(selector).forEach(element => {
        observer.observe(element);
    });
}

animateOnScroll(".scroll-animate");

const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('navbar');

const isMobileNav = () => window.matchMedia('(max-width: 768px)').matches;

const setNavOpen = (isOpen) => {
    if (!nav || !menuBtn) return;
    nav.classList.toggle('active', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
};

const isNavOpen = () => !!nav?.classList.contains('active');

if (menuBtn && nav) {
    menuBtn.setAttribute('aria-controls', 'navbar');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');

    menuBtn.addEventListener('click', (e) => {
        if (!isMobileNav()) return;
        e.stopPropagation();
        setNavOpen(!isNavOpen());
    });

    // Close when clicking a nav link (mobile only)
    nav.addEventListener('click', (e) => {
        if (!isMobileNav()) return;
        const link = e.target?.closest?.('a');
        if (link) setNavOpen(false);
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        if (!isMobileNav()) return;
        if (!isNavOpen()) return;

        const target = e.target;
        const clickedInsideNav = !!target?.closest?.('#navbar');
        const clickedMenuButton = !!target?.closest?.('#menuBtn');
        if (!clickedInsideNav && !clickedMenuButton) {
            setNavOpen(false);
        }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (!isMobileNav()) return;
        if (!isNavOpen()) return;
        if (e.key === 'Escape') {
            setNavOpen(false);
            menuBtn.focus?.();
        }
    });

    // Ensure state resets when leaving mobile breakpoint
    window.addEventListener('resize', () => {
        if (!isMobileNav() && isNavOpen()) {
            setNavOpen(false);
        }
    });
}

// Hero skills: show top 6, expand on "..."
const heroStack = document.querySelector('.hero-stack');
const heroStackToggle = document.querySelector('.hero-stack .stack-toggle');

if (heroStack && heroStackToggle) {
    heroStackToggle.addEventListener('click', () => {
        const isExpanded = heroStack.classList.toggle('is-expanded');
        heroStackToggle.setAttribute('aria-expanded', String(isExpanded));
        heroStackToggle.setAttribute(
            'aria-label',
            isExpanded ? 'Show fewer skills' : 'Show more skills'
        );
        heroStackToggle.textContent = isExpanded ? 'less' : '...';
    });
}

// Global scroll navigation button
const scrollNavButton = document.getElementById('scrollNav');
const scrollNavIcon = scrollNavButton?.querySelector('i');
const pageSections = Array.from(document.querySelectorAll('main section[id]'));
const header = document.querySelector('header');

const getScrollOffset = () => {
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    // Header is fixed and sits slightly away from the top.
    return Math.round(headerHeight + 32);
};

const setScrollNavState = (activeSectionIndex) => {
    if (!scrollNavButton || !scrollNavIcon || pageSections.length < 2) return;

    const isLast = activeSectionIndex >= pageSections.length - 1;
    scrollNavIcon.classList.toggle('fa-chevron-down', !isLast);
    scrollNavIcon.classList.toggle('fa-chevron-up', isLast);

    scrollNavButton.setAttribute(
        'aria-label',
        isLast ? 'Back to top' : 'Scroll to next section'
    );
    scrollNavButton.title = isLast ? 'Back to top' : 'Next section';
};

if (scrollNavButton && pageSections.length) {
    let activeSectionIndex = 0;

    const getActiveSectionIndex = () => {
        const offset = getScrollOffset();
        const marker = window.scrollY + offset + 1;

        for (let i = pageSections.length - 1; i >= 0; i--) {
            const sectionTop = pageSections[i].offsetTop;
            if (marker >= sectionTop) return i;
        }

        return 0;
    };

    let rafId = 0;
    const onScrollOrResize = () => {
        if (rafId) return;
        rafId = window.requestAnimationFrame(() => {
            rafId = 0;
            activeSectionIndex = getActiveSectionIndex();
            setScrollNavState(activeSectionIndex);
        });
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    onScrollOrResize();

    const scrollToSection = (section) => {
        if (!section) return;
        const targetTop = Math.max(0, section.offsetTop - getScrollOffset());
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
    };

    scrollNavButton.addEventListener('click', () => {
        if (pageSections.length < 2) return;
        const isLast = activeSectionIndex >= pageSections.length - 1;
        const nextIndex = isLast ? 0 : activeSectionIndex + 1;
        const nextSection = pageSections[nextIndex];
        scrollToSection(nextSection);
    });
}

// Privacy modal
const privacyLink = document.getElementById('privacyLink');
const privacyModal = document.getElementById('privacyModal');

let lastFocusedElement = null;

const getModalFocusable = (modal) => {
    if (!modal) return [];
    return Array.from(
        modal.querySelectorAll(
            'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        )
    ).filter((el) => !el.hasAttribute('disabled') && !el.getAttribute('aria-hidden'));
};

const openModal = (modal) => {
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    const focusable = getModalFocusable(modal);
    (focusable[0] ?? modal).focus?.();
};

const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
    }
    lastFocusedElement = null;
};

if (privacyLink && privacyModal) {
    privacyLink.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(privacyModal);
    });

    privacyModal.addEventListener('click', (e) => {
        const target = e.target;
        if (target?.matches?.('[data-modal-close]')) {
            closeModal(privacyModal);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (privacyModal.getAttribute('aria-hidden') === 'true') return;

        if (e.key === 'Escape') {
            e.preventDefault();
            closeModal(privacyModal);
            return;
        }

        if (e.key !== 'Tab') return;
        const focusable = getModalFocusable(privacyModal);
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (e.shiftKey && active === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && active === last) {
            e.preventDefault();
            first.focus();
        }
    });
}
