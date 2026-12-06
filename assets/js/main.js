/* ================================
   CONFIG & TESTING
================================ */
// Change this string to test different time zones instantly
const TEST_TIMEZONE = 'Asia/Dhaka';
// Try: 'America/New_York', 'Europe/London', 'Asia/Tokyo', 'Australia/Sydney'

/* ================================
   ELEMENTS
================================ */
const siteHeader = document.getElementById('site-header');
const siteFooter = document.getElementById('site-footer');
const searchContainer = document.getElementById('search-container');
const searchToggle = document.getElementById('search-toggle');
const searchClose = document.getElementById('search-close');
const searchInput = document.getElementById('portfolio-search');
const searchDropdown = document.getElementById('search-dropdown');
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const topbarNav = document.getElementById('topbarNav');
const menuToggleIcon = document.getElementById('menuToggleIcon');

const settingsBtn = document.getElementById('settings-btn');
const actionCenter = document.getElementById('action-center');
const themeButtons = document.querySelectorAll('[data-theme-choice]');

if (mobileMenuToggle && topbarNav && menuToggleIcon) {
    function closeMobileMenu() {
        topbarNav.classList.remove('active');
        menuToggleIcon.classList.remove('fa-xmark');
        menuToggleIcon.classList.add('fa-bars');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
    }

    mobileMenuToggle.addEventListener('click', () => {
        const isOpen = topbarNav.classList.toggle('active');
        menuToggleIcon.classList.toggle('fa-bars', !isOpen);
        menuToggleIcon.classList.toggle('fa-xmark', isOpen);
        mobileMenuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    topbarNav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });
}

/* ================================
   SEARCH BAR LOGIC
================================ */
function openSearch() {
    searchContainer.classList.add('active');
    siteHeader.classList.add('search-open');
    actionCenter.classList.remove('open');
    searchInput.focus();
}

function closeSearch() {
    searchContainer.classList.remove('active');
    siteHeader.classList.remove('search-open');
    activeIndex = -1;
    if (searchDropdown) {
        searchDropdown.classList.remove('active');
        searchDropdown.textContent = '';
    }
    searchInput.blur();
}

let searchIndex = [];
let activeIndex = -1;

async function loadSearchIndex() {
    try {
        const response = await fetch('/data/search-index.json');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const entries = await response.json();
        if (!Array.isArray(entries) || !entries.every(item =>
            item &&
            typeof item.title === 'string' &&
            typeof item.category === 'string' &&
            typeof item.url === 'string' &&
            typeof item.keywords === 'string'
        )) {
            throw new Error('Search index must be an array of valid entries.');
        }

        searchIndex = entries;
        if (searchInput.value.trim()) renderSearchResults(searchInput.value);
    } catch (error) {
        console.error('Failed to load search index:', error);
    }
}

loadSearchIndex();

function renderSearchResults(query) {
    if (!searchDropdown) return;

    const trimmedQuery = query.trim().toLowerCase();
    activeIndex = -1;
    searchDropdown.textContent = '';

    if (trimmedQuery === '') {
        searchDropdown.classList.remove('active');
        return;
    }

    const filtered = searchIndex.filter(item =>
        item.title.toLowerCase().includes(trimmedQuery) ||
        item.category.toLowerCase().includes(trimmedQuery) ||
        item.url.toLowerCase().includes(trimmedQuery) ||
        item.keywords.toLowerCase().includes(trimmedQuery)
    );

    if (filtered.length === 0) {
        const noResults = document.createElement('div');
        noResults.className = 'search-no-results';
        noResults.textContent = `No matches found for "${query}"`;
        searchDropdown.appendChild(noResults);
        searchDropdown.classList.add('active');
        return;
    }

    filtered.forEach(item => {
        const link = document.createElement('a');
        link.href = item.url;
        link.className = 'search-result-item';

        if (item.external) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        }

        const info = document.createElement('div');
        info.className = 'search-result-info';

        const title = document.createElement('span');
        title.className = 'search-result-title';
        title.textContent = item.title;

        const category = document.createElement('span');
        category.className = 'search-result-category';
        category.textContent = item.category;
        info.append(title, category);

        const icon = document.createElement('i');
        icon.className = `fa-solid ${item.external ? 'fa-arrow-up-right-from-square' : 'fa-arrow-right'}`;
        icon.setAttribute('aria-hidden', 'true');

        link.append(info, icon);
        searchDropdown.appendChild(link);
    });

    searchDropdown.classList.add('active');

    const renderedItems = searchDropdown.querySelectorAll('.search-result-item');
    renderedItems.forEach((item, index) => {
        item.addEventListener('mouseenter', () => {
            activeIndex = index;
            updateActiveItem(renderedItems);
        });
    });
}

function updateActiveItem(items) {
    items.forEach((item, index) => {
        const isActive = index === activeIndex;
        item.classList.toggle('active', isActive);
        if (isActive) item.scrollIntoView({ block: 'nearest' });
    });
}

searchInput.addEventListener('input', event => {
    renderSearchResults(event.target.value);
});

searchInput.addEventListener('keydown', event => {
    const items = searchDropdown.querySelectorAll('.search-result-item');
    if (!items.length || !searchDropdown.classList.contains('active')) return;

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        activeIndex = (activeIndex + 1) % items.length;
        updateActiveItem(items);
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        updateActiveItem(items);
    } else if (event.key === 'Enter' && activeIndex >= 0) {
        event.preventDefault();
        items[activeIndex].click();
    }
});

searchToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (searchContainer.classList.contains('active')) {
        closeSearch();
        searchInput.value = '';
    } else {
        openSearch();
    }
});

if (searchClose) {
    searchClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeSearch();
        searchInput.value = '';
    });
}

searchInput.addEventListener('click', (e) => {
    e.stopPropagation();
});

document.addEventListener('click', (e) => {
    if (!searchContainer.contains(e.target)) {
        closeSearch();
    }
    actionCenter.classList.remove('open');
});

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
    }
    if (e.key === 'Escape') {
        closeSearch();
        actionCenter.classList.remove('open');
    }
});

/* ================================
   ACTION CENTER & THEME SWITCHER
================================ */
settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    actionCenter.classList.toggle('open');
    closeSearch();
});

actionCenter.addEventListener('click', (e) => {
    e.stopPropagation();
});

function setTheme(theme) {
    if (theme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('obsyde-theme', theme);

    themeButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.themeChoice === theme);
    });
}

themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        setTheme(btn.dataset.themeChoice);
    });
});

setTheme(localStorage.getItem('obsyde-theme') || 'dark');

/* ================================
   TOPBAR & FOOTER STYLE CONTROLLERS
================================ */
const topbarModeBtns = document.querySelectorAll('[data-topbar-mode], [data-topbar-style]');
const footerModeBtns = document.querySelectorAll('[data-footer-mode]');
const attachedTopbarBtn = document.querySelector('[data-topbar-mode="attached"]');
const validTopbarModes = ['default', 'floating', 'attached'];
const validFooterModes = ['default', 'floating', 'connected'];

function getInitialTopbarMode() {
    const savedMode = localStorage.getItem('obsyde-topbar-mode');
    if (validTopbarModes.includes(savedMode)) return savedMode;

    const savedAttached = localStorage.getItem('obsyde-topbar-attached');
    if (savedAttached !== null) return savedAttached === 'true' ? 'attached' : 'default';

    const legacyMode = localStorage.getItem('obsyde-topbar-style');
    return legacyMode === 'attached' || legacyMode === 'floating' ? legacyMode : 'floating';
}

function getInitialFooterMode() {
    const savedMode = localStorage.getItem('obsyde-footer-mode');
    if (validFooterModes.includes(savedMode)) return savedMode;

    const savedConnected = localStorage.getItem('obsyde-footer-connected');
    if (savedConnected !== null) return savedConnected === 'true' ? 'connected' : 'default';

    const legacyMode = localStorage.getItem('obsyde-footer-style');
    return legacyMode === 'connected' || legacyMode === 'floating' ? legacyMode : 'default';
}

let topbarMode = getInitialTopbarMode();
let footerMode = getInitialFooterMode();
let isMobileDevice = window.innerWidth <= 768;

function syncModes() {
    siteHeader.classList.toggle('attached', topbarMode === 'attached');
    siteFooter.classList.toggle('connected', footerMode === 'connected');
    if (attachedTopbarBtn) attachedTopbarBtn.disabled = !isMobileDevice;

    topbarModeBtns.forEach(btn => {
        const mode = btn.dataset.topbarMode || btn.dataset.topbarStyle;
        btn.classList.toggle('active', mode === topbarMode);
    });

    footerModeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.footerMode === footerMode);
    });

    localStorage.setItem('obsyde-topbar-mode', topbarMode);
    localStorage.setItem('obsyde-footer-mode', footerMode);
}

topbarModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.topbarMode || btn.dataset.topbarStyle;
        if (mode === 'default') {
            topbarMode = 'default';
            footerMode = 'default';
        } else {
            topbarMode = mode;
        }
        syncModes();
    });
});

footerModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.dataset.footerMode;
        if (mode === 'default') {
            topbarMode = 'default';
            footerMode = 'default';
        } else {
            footerMode = mode;
        }
        syncModes();
    });
});

window.addEventListener('resize', () => {
    isMobileDevice = window.innerWidth <= 768;
    syncModes();
});

syncModes();

document.addEventListener('DOMContentLoaded', () => {
    const segControl = document.querySelector('.hud-segmented-control');
    const segBtns = document.querySelectorAll('.hud-segment-btn');
    const tabPanes = document.querySelectorAll('.hud-tab-pane');

    segBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.hudTab;

            segBtns.forEach(segment => {
                segment.classList.remove('active');
                segment.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            if (segControl) {
                segControl.classList.toggle('is-system', target === 'system');
            }

            tabPanes.forEach(pane => {
                pane.classList.toggle('active', pane.id === `hud-pane-${target}`);
            });
        });
    });

    const settingCards = document.querySelectorAll('[data-setting]');
    const backToTopBtn = document.getElementById('backToTopBtn');
    const backToTopFooter = document.querySelector('footer');
    const backToTopFooterContent = backToTopFooter && backToTopFooter.querySelector('.footer-container');

    function applySetting(key, value) {
        localStorage.setItem(`obsyde_setting_${key}`, value);

        document.querySelectorAll(`[data-setting="${key}"]`).forEach(card => {
            card.classList.toggle('active', card.dataset.value === value);
        });

        if (key === 'theme') {
            setTheme(value);
        }

        if (key === 'topbar') {
            topbarMode = value === 'attached' && isMobileDevice
                ? 'attached'
                : value === 'floating'
                    ? 'floating'
                    : 'default';
            syncModes();
            document.body.setAttribute('data-topbar', value);
        }

        if (key === 'footer') {
            footerMode = value === 'attached'
                ? 'connected'
                : value === 'floating'
                    ? 'floating'
                    : 'default';
            syncModes();
            document.body.setAttribute('data-footer', value);
        }

        if (key === 'btt' && backToTopBtn) {
            document.body.classList.remove('btt-default', 'btt-floating', 'btt-attached');
            document.body.classList.add(`btt-${value}`);
            localStorage.setItem('obsyde_btt_mode', value === 'attached' ? 'fixed' : value);

            if (value === 'attached' && backToTopFooterContent) {
                if (backToTopBtn.parentElement !== backToTopFooterContent) {
                    backToTopFooterContent.appendChild(backToTopBtn);
                }
            } else if (backToTopBtn.parentElement !== document.body) {
                document.body.appendChild(backToTopBtn);
            }

            backToTopBtn.classList.toggle('visible', value === 'attached' || window.scrollY > 300);
        }

        if (key === 'os') {
            localStorage.setItem('obsyde_setting_os', value);
        }
    }

    settingCards.forEach(card => {
        card.addEventListener('click', () => {
            applySetting(card.dataset.setting, card.dataset.value);
        });
    });

    ['theme', 'topbar', 'footer', 'btt', 'os'].forEach(key => {
        const fallback = key === 'theme' ? 'dark' : 'default';
        const saved = localStorage.getItem(`obsyde_setting_${key}`) || fallback;
        applySetting(key, saved);
    });

    document.querySelectorAll('.hud-dd-trigger').forEach(trigger => {
        trigger.addEventListener('click', event => {
            event.stopPropagation();
            const menu = document.getElementById(trigger.dataset.dd);
            document.querySelectorAll('.hud-dd-menu').forEach(openMenu => {
                if (openMenu !== menu) openMenu.classList.remove('show');
            });
            if (menu) menu.classList.toggle('show');
        });
    });

    document.addEventListener('click', () => {
        document.querySelectorAll('.hud-dd-menu').forEach(menu => menu.classList.remove('show'));
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    const dropdownMenus = document.querySelectorAll('.settings-dropdown-menu');

    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', event => {
            event.stopPropagation();
            const targetMenu = document.getElementById(toggle.dataset.dropdown);
            if (!targetMenu) {
                console.error(`Settings dropdown menu not found: ${toggle.dataset.dropdown}`);
                return;
            }

            dropdownMenus.forEach(menu => {
                if (menu !== targetMenu) menu.classList.remove('show');
            });
            dropdownToggles.forEach(button => {
                button.setAttribute('aria-expanded', String(button === toggle && !targetMenu.classList.contains('show')));
            });

            targetMenu.classList.toggle('show');
            toggle.setAttribute('aria-expanded', String(targetMenu.classList.contains('show')));
        });
    });

    document.addEventListener('click', () => {
        dropdownMenus.forEach(menu => menu.classList.remove('show'));
        dropdownToggles.forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
    });
});

document.addEventListener('DOMContentLoaded', () => {
    let tooltip = document.querySelector('.obsyde-tooltip');
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.className = 'obsyde-tooltip';
        document.body.appendChild(tooltip);
    }

    document.querySelectorAll('[data-tooltip]').forEach(target => {
        target.addEventListener('mouseenter', () => {
            if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

            const text = target.getAttribute('data-tooltip');
            if (!text) return;

            tooltip.textContent = text;
            tooltip.classList.add('active');

            const rect = target.getBoundingClientRect();
            const top = rect.bottom + window.scrollY + 8;
            const centeredLeft = rect.left + window.scrollX + (rect.width / 2) - (tooltip.offsetWidth / 2);
            const left = Math.max(
                window.scrollX + 8,
                Math.min(centeredLeft, window.scrollX + window.innerWidth - tooltip.offsetWidth - 8)
            );

            tooltip.style.top = `${top}px`;
            tooltip.style.left = `${left}px`;
        });

        target.addEventListener('mouseleave', () => {
            tooltip.classList.remove('active');
        });
    });
});

/* ================================
   NAV LINK HOVER PREVIEW (DESKTOP ONLY)
================================ */
const navLinks = document.querySelectorAll('.topbar-nav a[data-preview-title]');
const previewModal = document.getElementById('nav-preview-modal');
const npmTitle = document.getElementById('npm-title');
const npmDesc = document.getElementById('npm-desc');
const npmIcon = document.getElementById('npm-icon');

let hoverTimer = null;
const HOVER_DELAY = 650;

navLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
        // Disable hover modal on mobile viewports
        if (window.innerWidth <= 768) return;

        clearTimeout(hoverTimer);
        link.classList.add('charging');

        hoverTimer = setTimeout(() => {
            npmTitle.textContent = link.dataset.previewTitle;
            npmDesc.textContent = link.dataset.previewDesc;
            npmIcon.className = link.dataset.previewIcon;

            actionCenter.classList.remove('open');
            closeSearch();

            previewModal.classList.add('visible');
            previewModal.setAttribute('aria-hidden', 'false');
        }, HOVER_DELAY);
    });

    link.addEventListener('mouseleave', () => {
        clearTimeout(hoverTimer);
        link.classList.remove('charging');
        previewModal.classList.remove('visible');
        previewModal.setAttribute('aria-hidden', 'true');
    });

    link.addEventListener('click', () => {
        clearTimeout(hoverTimer);
        link.classList.remove('charging');
        previewModal.classList.remove('visible');
    });
});

/* ================================
   FOOTER UTILITIES
================================ */
const copyEmailBtn = document.getElementById('copy-email-btn');
const copyText = document.getElementById('copy-text');
const copyIcon = document.getElementById('copy-icon');

if (copyEmailBtn && copyText && copyIcon) {
    let copyStatusTimer;

    copyEmailBtn.addEventListener('click', async () => {
        const email = copyEmailBtn.dataset.email;
        clearTimeout(copyStatusTimer);

        try {
            await navigator.clipboard.writeText(email);
            copyEmailBtn.classList.add('copied');
            copyText.textContent = 'Copied to clipboard!';
            copyIcon.className = 'fa-solid fa-check';
        } catch (error) {
            console.error('Unable to copy the email address to the clipboard.', error);
            copyEmailBtn.classList.remove('copied');
            copyText.textContent = 'Copy failed';
            copyIcon.className = 'fa-solid fa-triangle-exclamation';
        }

        copyStatusTimer = setTimeout(() => {
            copyEmailBtn.classList.remove('copied');
            copyText.textContent = email;
            copyIcon.className = 'fa-regular fa-copy';
        }, 2000);
    });
}

const dhakaClock = document.getElementById('dhaka-clock');
const tbTime = document.getElementById('tbTime');
const tbDate = document.getElementById('tbDate');

function updateLiveClocks() {
    const now = new Date();

    if (tbTime) {
        tbTime.textContent = now.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    if (tbDate) {
        tbDate.textContent = now.toLocaleDateString([], {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    }

    if (dhakaClock) {
        dhakaClock.textContent = now.toLocaleTimeString('en-US', {
            timeZone: TEST_TIMEZONE,
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    }
}

updateLiveClocks();
setInterval(updateLiveClocks, 1000);

const backToTopBtn = document.getElementById('backToTopBtn');
const backToTopFooter = document.querySelector('footer');
const backToTopFooterContent = backToTopFooter && backToTopFooter.querySelector('.footer-container');
const backToTopChips = document.querySelectorAll('[data-btt-mode]');

if (backToTopBtn) {
    const savedUnifiedMode = localStorage.getItem('obsyde_setting_btt');
    const savedLegacyMode = localStorage.getItem('obsyde_btt_mode');
    let backToTopMode = savedUnifiedMode === 'attached' || savedLegacyMode === 'fixed'
        ? 'fixed'
        : 'floating';
    let footerIsIntersecting = false;

    function syncBackToTopMode() {
        const useFooterMode = window.innerWidth <= 768 && backToTopMode === 'fixed' && backToTopFooterContent;
        const destination = useFooterMode ? backToTopFooterContent : document.body;

        if (backToTopBtn.parentElement !== destination) {
            destination.appendChild(backToTopBtn);
        }

        document.body.classList.toggle('btt-floating', !useFooterMode);
        document.body.classList.toggle('btt-fixed', Boolean(useFooterMode));
        backToTopChips.forEach(chip => {
            const isActive = chip.dataset.bttMode === backToTopMode;
            chip.classList.toggle('active', isActive);
            chip.setAttribute('aria-pressed', String(isActive));
        });

        updateBackToTopVisibility();
    }

    function updateBackToTopVisibility() {
        if (window.innerWidth <= 768 && backToTopMode === 'fixed' && backToTopFooterContent) {
            backToTopBtn.classList.add('visible');
            return;
        }

        const scrollThreshold = window.innerWidth <= 768 ? 300 : 400;
        const footerHidesButton = window.innerWidth <= 768 &&
            backToTopMode === 'floating' &&
            footerIsIntersecting;

        backToTopBtn.classList.toggle('visible', window.scrollY > scrollThreshold && !footerHidesButton);
    }

    backToTopChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const mode = chip.dataset.bttMode;
            if (mode !== 'floating' && mode !== 'fixed') return;

            backToTopMode = mode;
            localStorage.setItem('obsyde_btt_mode', mode);
            syncBackToTopMode();
        });
    });

    backToTopBtn.addEventListener('click', event => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', updateBackToTopVisibility, { passive: true });
    window.addEventListener('resize', syncBackToTopMode);

    if (backToTopFooter && window.IntersectionObserver) {
        const footerObserver = new IntersectionObserver(entries => {
            footerIsIntersecting = entries.some(entry => entry.isIntersecting);
            updateBackToTopVisibility();
        }, { threshold: 0.1 });

        footerObserver.observe(backToTopFooter);
    }

    syncBackToTopMode();
}

/* ================================
   LIVE IP GEOLOCATION
================================ */
async function updateFooterLocation() {
    const locationSpan = document.getElementById('user-location');
    if (!locationSpan) return;

    try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();

        if (data && data.city) {
            locationSpan.textContent = data.city.toUpperCase();
        } else {
            locationSpan.textContent = 'GLOBAL';
        }
    } catch (error) {
        locationSpan.textContent = 'DHAKA';
    }
}

updateFooterLocation();

/* ================================
   HERO INTRO & CODE WINDOW
================================ */
document.addEventListener('DOMContentLoaded', () => {
    const revealElements = document.querySelectorAll('.float-up');
    const reducedMotionForReveal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!window.IntersectionObserver || reducedMotionForReveal) {
        revealElements.forEach(element => element.classList.add('revealed'));
    } else {
        const scrollObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            root: null,
            rootMargin: '0px 0px -50px 0px',
            threshold: 0.15
        });

        revealElements.forEach(element => scrollObserver.observe(element));
    }

    const techStack = [
        { name: 'HTML5', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg', desc: 'The standard markup language for creating web pages and applications.', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
        { name: 'CSS3', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg', desc: 'Stylesheet language used for describing the presentation of a document written in HTML.', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
        { name: 'JavaScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', desc: 'High-level, interpreted programming language that powers interactive web behavior.', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
        { name: 'Bootstrap', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/bootstrap/bootstrap-original.svg', desc: 'Powerful, feature-packed frontend toolkit for fast, responsive web designs.', url: 'https://getbootstrap.com' },
        { name: 'Formspree', icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/formspree.svg', desc: 'Form backend platform allowing developers to collect submissions securely without servers.', url: 'https://formspree.io' },
        { name: 'GitHub', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg', desc: 'Complete developer platform to build, scale, and deliver secure software.', url: 'https://github.com' },
        { name: 'Netlify', icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/netlify.svg', desc: 'Multi-cloud application platform for the modern web with instant deployments.', url: 'https://www.netlify.com' },
        { name: 'Vercel', icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/vercel.svg', desc: 'Frontend cloud platform enabling developers to build high-performance web apps.', url: 'https://vercel.com' },
        { name: 'Simple Icons', icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/simpleicons.svg', desc: 'SVG icons for popular brands, maintained entirely by community contributors.', url: 'https://simpleicons.org' },
        { name: 'Font Awesome', icon: 'https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/fontawesome.svg', desc: "The internet's most popular icon toolkit and library.", url: 'https://fontawesome.com' }
    ];

    const marqueeTrack = document.getElementById('marqueeTrack');
    const stackSection = document.getElementById('stack');
    const popup = document.getElementById('skillPreviewPopup');
    const sppTitle = document.getElementById('sppTitle');
    const sppDesc = document.getElementById('sppDesc');
    let activeImg = document.getElementById('carouselImage');
    let incomingImg = document.getElementById('carouselImageNext');
    const profileCaption = document.getElementById('profileCaption');
    const prevBtn = document.getElementById('prevPhotoBtn');
    const nextBtn = document.getElementById('nextPhotoBtn');
    const carouselWrapper = document.querySelector('.carousel-image-wrapper');

    const photos = [
        {
            src: './assets/images/abir1.jpg',
            caption: 'Abir Biswas — Developer & Founder of Obsyde'
        },
        {
            src: './assets/images/abir2.png',
            caption: 'Abir Biswas — Creative Engineering & Code Mode'
        }
    ];

    if (activeImg && incomingImg && profileCaption && prevBtn && nextBtn) {
        const savedIndex = Number.parseInt(localStorage.getItem('obsyde_photo_index') || '0', 10);
        let currentIndex = Number.isInteger(savedIndex) && savedIndex >= 0 && savedIndex < photos.length
            ? savedIndex
            : 0;
        let isAnimating = false;

        function setInitialPhoto(index) {
            activeImg.src = photos[index].src;
            profileCaption.textContent = `${photos[index].caption} (${index + 1}/${photos.length})`;
        }

        function slideToPhoto(newIndex, direction) {
            if (isAnimating || newIndex === currentIndex) return;
            isAnimating = true;

            const enterOffset = direction === 'next' ? '100%' : '-100%';
            const exitOffset = direction === 'next' ? '-100%' : '100%';

            incomingImg.style.transition = 'none';
            incomingImg.style.visibility = 'visible';
            incomingImg.style.transform = `translateX(${enterOffset})`;
            incomingImg.src = photos[newIndex].src;
            void incomingImg.offsetWidth;

            const pushTransition = 'transform 0.42s cubic-bezier(0.25, 1, 0.5, 1)';
            activeImg.classList.add('sliding');
            incomingImg.classList.add('sliding');
            activeImg.style.transition = pushTransition;
            incomingImg.style.transition = pushTransition;

            activeImg.style.transform = `translateX(${exitOffset})`;
            incomingImg.style.transform = 'translateX(0)';

            currentIndex = newIndex;
            profileCaption.textContent = `${photos[currentIndex].caption} (${currentIndex + 1}/${photos.length})`;
            localStorage.setItem('obsyde_photo_index', currentIndex);

            window.setTimeout(() => {
                activeImg.style.transition = 'none';
                activeImg.style.visibility = 'hidden';
                activeImg.classList.remove('active-slide', 'sliding');
                activeImg.classList.add('next-slide');
                activeImg.style.removeProperty('transform');
                activeImg.style.removeProperty('transition');

                incomingImg.classList.remove('next-slide', 'sliding');
                incomingImg.classList.add('active-slide');
                incomingImg.style.removeProperty('transform');
                incomingImg.style.removeProperty('transition');

                const temp = activeImg;
                activeImg = incomingImg;
                incomingImg = temp;
                isAnimating = false;
            }, 430);
        }

        setInitialPhoto(currentIndex);

        nextBtn.addEventListener('click', () => {
            slideToPhoto((currentIndex + 1) % photos.length, 'next');
        });

        prevBtn.addEventListener('click', () => {
            slideToPhoto((currentIndex - 1 + photos.length) % photos.length, 'prev');
        });

        if (carouselWrapper) {
            let touchStartX = null;

            carouselWrapper.addEventListener('touchstart', event => {
                const touch = event.changedTouches[0];
                if (touch) touchStartX = touch.screenX;
            }, { passive: true });

            carouselWrapper.addEventListener('touchend', event => {
                const touch = event.changedTouches[0];
                if (touchStartX === null || !touch) return;

                const deltaX = touch.screenX - touchStartX;
                touchStartX = null;
                if (Math.abs(deltaX) < 40) return;

                const direction = deltaX < 0 ? 'next' : 'prev';
                const nextIndex = (currentIndex + (direction === 'next' ? 1 : -1) + photos.length) % photos.length;
                slideToPhoto(nextIndex, direction);
            }, { passive: true });
        }
    }

    if (marqueeTrack) {
        [false, true].forEach(isDuplicate => {
            const group = document.createElement('div');
            group.className = 'marquee-group';

            if (isDuplicate) {
                group.setAttribute('aria-hidden', 'true');
            }

            techStack.forEach(tech => {
                const link = document.createElement('a');
                link.className = 'tech-pill';
                link.href = tech.url;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.dataset.tech = tech.name;

                if (isDuplicate) {
                    link.tabIndex = -1;
                }

                const icon = document.createElement('img');
                icon.src = tech.icon;
                icon.alt = '';
                icon.setAttribute('aria-hidden', 'true');
                icon.addEventListener('error', () => icon.remove(), { once: true });

                const label = document.createElement('span');
                label.textContent = tech.name;

                link.append(icon, label);
                group.appendChild(link);
            });

            marqueeTrack.appendChild(group);
        });

        let previewHideTimer;

        function showPreview(link) {
            if (!popup || !stackSection || !sppTitle || !sppDesc) return;

            const tech = techStack.find(item => item.name === link.dataset.tech);
            if (!tech) return;

            window.clearTimeout(previewHideTimer);
            sppTitle.textContent = tech.name;
            sppDesc.textContent = tech.desc;
            popup.setAttribute('aria-label', `Visit ${tech.name} official website`);
            popup.onclick = () => window.open(tech.url, '_blank', 'noopener,noreferrer');

            const pillRect = link.getBoundingClientRect();
            const stackRect = stackSection.getBoundingClientRect();
            const popupWidth = popup.offsetWidth || 300;
            const leftPos = pillRect.left - stackRect.left + (pillRect.width / 2) - (popupWidth / 2);
            const maxLeft = Math.max(10, stackRect.width - popupWidth - 10);

            popup.style.left = `${Math.max(10, Math.min(maxLeft, leftPos))}px`;
            popup.style.top = `${pillRect.bottom - stackRect.top + 10}px`;
            popup.classList.add('active');
            popup.setAttribute('aria-hidden', 'false');
        }

        function hidePreview() {
            if (!popup) return;

            popup.classList.remove('active');
            popup.setAttribute('aria-hidden', 'true');
        }

        function schedulePreviewHide() {
            window.clearTimeout(previewHideTimer);
            previewHideTimer = window.setTimeout(hidePreview, 150);
        }

        marqueeTrack.addEventListener('pointerover', event => {
            const link = event.target.closest('.tech-pill');
            if (link && !link.contains(event.relatedTarget)) showPreview(link);
        });

        marqueeTrack.addEventListener('pointerout', event => {
            const link = event.target.closest('.tech-pill');
            if (link && !link.contains(event.relatedTarget) && (!popup || !popup.contains(event.relatedTarget))) {
                schedulePreviewHide();
            }
        });

        marqueeTrack.addEventListener('focusin', event => {
            const link = event.target.closest('.tech-pill');
            if (link) showPreview(link);
        });

        marqueeTrack.addEventListener('focusout', event => {
            if (!marqueeTrack.contains(event.relatedTarget) && (!popup || !popup.contains(event.relatedTarget))) {
                schedulePreviewHide();
            }
        });

        if (popup) {
            popup.addEventListener('pointerenter', () => window.clearTimeout(previewHideTimer));
            popup.addEventListener('pointerleave', event => {
                if (!marqueeTrack.contains(event.relatedTarget)) schedulePreviewHide();
            });
            popup.addEventListener('focusin', () => window.clearTimeout(previewHideTimer));
            popup.addEventListener('focusout', event => {
                if (!marqueeTrack.contains(event.relatedTarget)) schedulePreviewHide();
            });
            popup.addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    popup.click();
                }
            });
        }
    }

    const cvBtn = document.getElementById('cvPreviewBtn');
    const cvBackdrop = document.getElementById('cvModalBackdrop');
    const cvClose = document.getElementById('cvModalClose');
    const cvDismiss = document.getElementById('cvModalDismiss');

    function openCvModal(event) {
        if (event) event.preventDefault();
        if (cvBackdrop) {
            cvBackdrop.classList.add('active');
            cvBackdrop.setAttribute('aria-hidden', 'false');
        }
    }

    function closeCvModal() {
        if (cvBackdrop) {
            cvBackdrop.classList.remove('active');
            cvBackdrop.setAttribute('aria-hidden', 'true');
        }
    }

    if (cvBtn) cvBtn.addEventListener('click', openCvModal);
    if (cvClose) cvClose.addEventListener('click', closeCvModal);
    if (cvDismiss) cvDismiss.addEventListener('click', closeCvModal);

    if (cvBackdrop) {
        cvBackdrop.addEventListener('click', event => {
            if (event.target === cvBackdrop) {
                closeCvModal();
            }
        });
    }

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && cvBackdrop && cvBackdrop.classList.contains('active')) {
            closeCvModal();
        }
    });

    const projectsContainer = document.getElementById('featuredProjectsContainer');
    const projectCountEl = document.getElementById('projectCount');

    if (projectsContainer) {
        fetch('./data/projects.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Project data request failed with status ${response.status}`);
                }
                return response.json();
            })
            .then(projects => {
                if (!Array.isArray(projects)) {
                    throw new TypeError('Project data must be a JSON array.');
                }

                if (projectCountEl) {
                    projectCountEl.textContent = `${projects.length}+`;
                }

                projectsContainer.replaceChildren();

                projects.slice(0, 4).forEach((project, index) => {
                    if (!project || !Array.isArray(project.technologies)) {
                        throw new TypeError(`Project at index ${index} has an invalid technologies list.`);
                    }

                    const card = document.createElement('div');
                    card.className = 'project-card';
                    card.style.animationDelay = `${index * 0.1}s`;

                    const thumbnail = document.createElement('div');
                    thumbnail.className = 'project-thumb';

                    if (project.image) {
                        const image = document.createElement('img');
                        image.src = project.image;
                        image.alt = `${project.name} preview`;
                        image.className = 'project-thumb-img';
                        image.addEventListener('error', () => image.remove(), { once: true });
                        thumbnail.appendChild(image);
                    }

                    const info = document.createElement('div');
                    info.className = 'project-info';

                    const category = document.createElement('span');
                    category.className = 'project-cat';
                    category.textContent = project.category;

                    const title = project.liveUrl
                        ? document.createElement('a')
                        : document.createElement('h3');
                    title.className = project.liveUrl ? 'project-title-link' : '';

                    if (project.favicon && project.liveUrl) {
                        const favicon = document.createElement('img');
                        favicon.src = project.favicon;
                        favicon.alt = '';
                        favicon.className = 'project-favicon';
                        favicon.addEventListener('error', () => favicon.remove(), { once: true });
                        title.appendChild(favicon);
                    }

                    const titleText = document.createElement('span');
                    titleText.textContent = project.name;
                    title.appendChild(titleText);

                    if (project.liveUrl) {
                        title.href = project.liveUrl;
                        title.target = '_blank';
                        title.rel = 'noopener noreferrer';

                        const externalIcon = document.createElement('i');
                        externalIcon.className = 'fa-solid fa-arrow-up-right-from-square';
                        externalIcon.setAttribute('aria-hidden', 'true');
                        externalIcon.style.marginLeft = 'auto';
                        title.appendChild(externalIcon);
                    }

                    const description = document.createElement('p');
                    description.className = 'project-desc';
                    description.textContent = project.description;

                    const footer = document.createElement('div');
                    footer.className = 'project-footer-row';

                    const tags = document.createElement('div');
                    tags.className = 'project-tags';
                    project.technologies.forEach(technology => {
                        const tag = document.createElement('span');
                        tag.textContent = technology;
                        tags.appendChild(tag);
                    });
                    footer.appendChild(tags);

                    if (project.githubAvailable && project.githubUrl) {
                        const githubPill = document.createElement('a');
                        githubPill.href = project.githubUrl;
                        githubPill.target = '_blank';
                        githubPill.rel = 'noopener noreferrer';
                        githubPill.className = 'github-repo-pill';
                        githubPill.setAttribute('aria-label', `GitHub repository for ${project.name}`);

                        const githubIcon = document.createElement('i');
                        githubIcon.className = 'fa-brands fa-github';
                        githubIcon.setAttribute('aria-hidden', 'true');

                        const repoLabel = document.createElement('span');
                        repoLabel.textContent = 'Repo';
                        githubPill.append(githubIcon, repoLabel);
                        footer.appendChild(githubPill);
                    }

                    info.append(category, title, description, footer);
                    card.append(thumbnail, info);
                    projectsContainer.appendChild(card);
                });
            })
            .catch(error => {
                console.error('Error loading projects.json:', error);
                projectsContainer.replaceChildren();

                const errorMessage = document.createElement('p');
                errorMessage.className = 'text-muted';
                errorMessage.style.gridColumn = '1 / -1';
                errorMessage.style.textAlign = 'center';
                errorMessage.textContent = 'Failed to load featured works.';
                projectsContainer.appendChild(errorMessage);
            });
    }

    const partnerCountEl = document.getElementById('partnerCount');
    if (partnerCountEl) {
        const loadPartners = async () => {
            let response;
            try {
                response = await fetch('/data/partners.json');
            } catch {
                response = await fetch('data/partners.json');
            }
            if (!response.ok) {
                response = await fetch('data/partners.json');
            }
            if (!response.ok) {
                throw new Error(`Partners data request failed with status ${response.status}`);
            }
            return response.json();
        };

        loadPartners()
            .then(partners => {
                if (!Array.isArray(partners)) {
                    throw new TypeError('Partners data must be a JSON array.');
                }
                partnerCountEl.textContent = `${partners.length}+`;
            })
            .catch(error => {
                console.warn('Could not fetch partner count dynamically, using default.', error);
            });
    }

    const exploreBtn = document.querySelector('.hero-ctas a[href="#projects"]');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', event => {
            const targetSection = document.getElementById('projects');
            if (!targetSection) return;

            event.preventDefault();
            targetSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
    }

    const typedTextSpan = document.getElementById('typed-text');
    const heroTitle = document.querySelector('.hero-title');
    const phrases = ['Hi, I am Abir', 'A passionate developer', '14 Years Old'];
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function updateProgressiveFontSize(currentLength) {
        if (!heroTitle) return;
        const baseLimit = 13;
        const maxLength = 22;

        if (currentLength <= baseLimit) {
            heroTitle.style.fontSize = '';
        } else {
            const progress = Math.min(1, (currentLength - baseLimit) / (maxLength - baseLimit));
            const scaleFactor = 1 - (progress * 0.34);
            heroTitle.style.fontSize = `calc(clamp(2.1rem, 3.6vw, 3.2rem) * ${scaleFactor.toFixed(3)})`;
        }
    }

    if (typedTextSpan && !prefersReducedMotion) {
        let phraseIndex = 0;
        let charIndex = phrases[0].length;
        let isDeleting = true;

        updateProgressiveFontSize(charIndex);

        function typeEffect() {
            const currentPhrase = phrases[phraseIndex];

            if (isDeleting) {
                charIndex -= 1;
            } else {
                charIndex += 1;
            }

            typedTextSpan.textContent = currentPhrase.substring(0, charIndex);
            updateProgressiveFontSize(charIndex);

            let delay = isDeleting ? 50 : 100;
            if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                delay = 400;
            } else if (!isDeleting && charIndex === currentPhrase.length) {
                isDeleting = true;
                delay = 1800;
            }

            window.setTimeout(typeEffect, delay);
        }

        window.setTimeout(typeEffect, 800);
    }

    const codeSamples = {
        html: {
            title: 'index.html',
            path: '~/A.B.I.R/index.html',
            language: 'HTML',
            raw: `<!DOCTYPE html>
<html lang="en">
  <head>
    <title>Obsyde v2.0</title>
  </head>
  <body>
    <h1>Hello, World!</h1>
  </body>
</html>`,
            highlighted: `<span class="tag">&lt;!DOCTYPE html&gt;</span>
<span class="tag">&lt;html lang="en"&gt;</span>
  <span class="tag">&lt;head&gt;</span>
    <span class="tag">&lt;title&gt;</span>Obsyde v2.0<span class="tag">&lt;/title&gt;</span>
  <span class="tag">&lt;/head&gt;</span>
  <span class="tag">&lt;body&gt;</span>
    <span class="tag">&lt;h1&gt;</span>Hello, World!<span class="tag">&lt;/h1&gt;</span>
  <span class="tag">&lt;/body&gt;</span>
<span class="tag">&lt;/html&gt;</span>`
        },
        python: {
            title: 'engine.py',
            path: '~/A.B.I.R/engine.py',
            language: 'PYTHON',
            raw: `class ObsydeSystem:
    def __init__(self, developer):
        self.developer = developer
        self.status = "READY"

    def build(self):
        return f"{self.developer} is shipping v2.0!"`,
            highlighted: `<span class="keyword">class</span> <span class="title">ObsydeSystem</span>:
    <span class="keyword">def</span> <span class="title">__init__</span>(self, developer):
        self.developer = developer
        self.status = <span class="string">"READY"</span>

    <span class="keyword">def</span> <span class="title">build</span>(self):
        <span class="keyword">return</span> <span class="string">f"{self.developer} is shipping v2.0!"</span>`
        },
        javascript: {
            title: 'main.js',
            path: '~/A.B.I.R/main.js',
            language: 'JAVASCRIPT',
            raw: `const obsyde = {
    creator: "Abir Biswas",
    age: 14,
    stack: ["HTML", "CSS", "JS", "Python"],
    init: () => console.log("System Online.")
};
obsyde.init();`,
            highlighted: `<span class="keyword">const</span> obsyde = {
    creator: <span class="string">"Abir Biswas"</span>,
    age: <span class="number">14</span>,
    stack: [<span class="string">"HTML"</span>, <span class="string">"CSS"</span>, <span class="string">"JS"</span>, <span class="string">"Python"</span>],
    init: () =&gt; console.log(<span class="string">"System Online."</span>)
};
obsyde.init();`
        }
    };

    const codeTabs = document.querySelectorAll('.code-tab');
    const codeViewer = document.getElementById('codeViewer');
    const codeLineNumbers = document.getElementById('codeLineNumbers');
    const codeWindowTitle = document.getElementById('codeWindowTitle');
    const codeWindowPath = document.getElementById('codeWindowPath');
    const codeWindowLang = document.getElementById('codeWindowLang');
    const codeWindowStatus = document.getElementById('codeWindowStatus');
    const codeCopyBtn = document.getElementById('codeCopyBtn');
    const codeCopyLabel = codeCopyBtn && codeCopyBtn.querySelector('span');
    const codeCopyIcon = codeCopyBtn && codeCopyBtn.querySelector('i');
    let activeCode = codeSamples.html;
    let copyStatusTimer;

    function updateCodeSample(tab) {
        const code = codeSamples[tab.dataset.tab];
        if (!code || !codeViewer || !codeLineNumbers) return;

        activeCode = code;
        codeViewer.replaceChildren();
        codeLineNumbers.replaceChildren();
        codeViewer.className = `language-${tab.dataset.tab}`;

        code.highlighted.split('\n').forEach((line, index) => {
            const lineNumber = document.createElement('span');
            lineNumber.textContent = String(index + 1);
            codeLineNumbers.appendChild(lineNumber);

            const codeLine = document.createElement('span');
            codeLine.className = 'code-line-anim';
            codeLine.style.animationDelay = `${index * 0.04}s`;
            codeLine.innerHTML = line || '&nbsp;';
            codeViewer.appendChild(codeLine);
        });

        if (codeWindowTitle) codeWindowTitle.textContent = code.title;
        if (codeWindowPath) codeWindowPath.textContent = code.path;
        if (codeWindowLang) codeWindowLang.textContent = code.language;
        if (codeWindowStatus) codeWindowStatus.textContent = '● READY';

        codeTabs.forEach(codeTab => {
            const isActive = codeTab === tab;
            codeTab.classList.toggle('active', isActive);
            codeTab.setAttribute('aria-selected', String(isActive));
            codeTab.tabIndex = isActive ? 0 : -1;
        });

        if (codeCopyLabel) codeCopyLabel.textContent = 'Copy';
        if (codeCopyIcon) codeCopyIcon.className = 'fa-regular fa-copy';
    }

    codeTabs.forEach(tab => {
        tab.addEventListener('click', () => updateCodeSample(tab));
        tab.addEventListener('keydown', event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

            event.preventDefault();
            const tabs = Array.from(codeTabs);
            const currentIndex = tabs.indexOf(tab);
            const offset = event.key === 'ArrowRight' ? 1 : -1;
            const nextTab = tabs[(currentIndex + offset + tabs.length) % tabs.length];
            updateCodeSample(nextTab);
            nextTab.focus();
        });
    });

    const initialTab = Array.from(codeTabs).find(tab => tab.dataset.tab === 'html');
    if (initialTab) updateCodeSample(initialTab);

    if (codeCopyBtn && codeCopyLabel && codeCopyIcon) {
        codeCopyBtn.addEventListener('click', async () => {
            window.clearTimeout(copyStatusTimer);

            try {
                await navigator.clipboard.writeText(activeCode.raw);
                codeCopyLabel.textContent = 'Copied!';
                codeCopyIcon.className = 'fa-solid fa-check';
                if (codeWindowStatus) codeWindowStatus.textContent = '● COPIED';
            } catch (error) {
                console.error('Unable to copy the code sample to the clipboard.', error);
                codeCopyLabel.textContent = 'Copy failed';
                codeCopyIcon.className = 'fa-solid fa-triangle-exclamation';
                if (codeWindowStatus) codeWindowStatus.textContent = '● COPY FAILED';
            }

            copyStatusTimer = window.setTimeout(() => {
                codeCopyLabel.textContent = 'Copy';
                codeCopyIcon.className = 'fa-regular fa-copy';
                if (codeWindowStatus) codeWindowStatus.textContent = '● READY';
            }, 2000);
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'obsyde_welcome_v2_dismissed';
    const overlay = document.getElementById('obsydeTourOverlay');
    if (!overlay || localStorage.getItem(STORAGE_KEY) === 'true') return;

    const noThanksBtn = document.getElementById('welcomeNoThanksBtn');
    const exploreBtn = document.getElementById('welcomeExploreBtn');
    const tour = document.getElementById('welcomeTour');
    const steps = tour ? Array.from(tour.querySelectorAll('[data-tour-step]')) : [];
    const brandWordEl = document.getElementById('brandWordText');
    const canvas = document.getElementById('dustParticleCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;

    let isFullscreen = false;
    let activeStep = 0;

    if (!noThanksBtn || !exploreBtn || !tour || steps.length === 0) return;

    function triggerDustTransition() {
        if (!canvas || !ctx || !brandWordEl) return;

        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * 2;
        canvas.height = rect.height * 2;
        ctx.setTransform(2, 0, 0, 2, 0, 0);

        const particles = [];
        const particleCount = 48;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: centerX + (Math.random() - 0.5) * 60,
                y: centerY + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.35) * 2.2,
                vy: (Math.random() - 0.65) * 1.8,
                size: Math.random() * 2.4 + 0.8,
                alpha: 1,
                decay: Math.random() * 0.022 + 0.015,
                color: Math.random() > 0.4 ? '#fb7185' : '#e11d48'
            });
        }

        brandWordEl.classList.add('dust-dissolve');

        window.setTimeout(() => {
            brandWordEl.textContent = 'OBSYDE';
            brandWordEl.classList.remove('dust-dissolve');
        }, 420);

        function animateDust() {
            ctx.clearRect(0, 0, rect.width, rect.height);
            let alive = false;

            particles.forEach(particle => {
                if (particle.alpha <= 0) return;
                alive = true;
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.alpha -= particle.decay;

                ctx.globalAlpha = Math.max(0, particle.alpha);
                ctx.fillStyle = particle.color;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fill();
            });

            if (alive) {
                requestAnimationFrame(animateDust);
            } else {
                ctx.clearRect(0, 0, rect.width, rect.height);
                ctx.globalAlpha = 1;
            }
        }

        requestAnimationFrame(animateDust);
    }

    function openModal() {
        overlay.classList.add('show');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.classList.add('welcome-tour-open');
        noThanksBtn.focus();
        window.setTimeout(triggerDustTransition, 950);
    }

    function dismissModal() {
        overlay.classList.remove('show');
        overlay.classList.remove('is-fullscreen');
        overlay.setAttribute('aria-hidden', 'true');
        tour.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('welcome-tour-open');
        localStorage.setItem(STORAGE_KEY, 'true');
        isFullscreen = false;
    }

    function showStep(index) {
        activeStep = Math.max(0, Math.min(index, steps.length - 1));
        steps.forEach((step, stepIndex) => {
            const isActive = stepIndex === activeStep;
            step.hidden = !isActive;
            step.setAttribute('aria-hidden', String(!isActive));
        });

        const backButtons = tour.querySelectorAll('[data-tour-back], #welcomeBackBtn');
        backButtons.forEach(button => {
            button.disabled = activeStep === 0;
        });

        const heading = steps[activeStep].querySelector('h2');
        if (heading) heading.focus();
    }

    function advanceStep() {
        if (activeStep === steps.length - 1) {
            dismissModal();
            return;
        }
        showStep(activeStep + 1);
    }

    function returnToPreviousStep() {
        if (activeStep > 0) showStep(activeStep - 1);
    }

    exploreBtn.addEventListener('click', () => {
        if (!isFullscreen) {
            isFullscreen = true;
            overlay.classList.add('is-fullscreen');
            tour.setAttribute('aria-hidden', 'false');
            showStep(0);
        }
    });

    noThanksBtn.addEventListener('click', dismissModal);
    tour.querySelectorAll('[data-tour-next], #welcomeNextBtn').forEach(button => {
        button.addEventListener('click', advanceStep);
    });
    tour.querySelectorAll('[data-tour-back], #welcomeBackBtn').forEach(button => {
        button.addEventListener('click', returnToPreviousStep);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && overlay.classList.contains('show')) {
            dismissModal();
        }
    });

    window.setTimeout(openModal, 500);
});

document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_DISMISSED_KEY = 'obsyde_welcome_v2_dismissed';
    const overlay = document.getElementById('obsydeTourOverlay');
    if (!overlay || localStorage.getItem(STORAGE_DISMISSED_KEY) === 'true') return;

    const noThanksBtn = document.getElementById('welcomeNoThanksBtn');
    const exploreBtn = document.getElementById('welcomeExploreBtn');
    const brandWordEl = document.getElementById('brandWordText');
    const canvas = document.getElementById('dustParticleCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const slides = Array.from(document.querySelectorAll('.fs-slide'));
    const dots = Array.from(document.querySelectorAll('.fs-dot'));
    const stepCounter = document.getElementById('fsStepCounter');
    const backBtn = document.getElementById('fsBackBtn');
    const nextBtn = document.getElementById('fsNextBtn');
    const finishBtn = document.getElementById('fsFinishBtn');
    const themeBtns = document.querySelectorAll('#tourThemeBtns .tour-opt-btn');
    const floatBtns = document.querySelectorAll('#tourFloatBtns .tour-opt-btn');
    const livePreview = document.getElementById('liveSitePreview');

    if (!noThanksBtn || !exploreBtn || !backBtn || !nextBtn || !finishBtn) return;

    let currentStep = 0;
    let selectedTheme = localStorage.getItem('obsyde_theme') || localStorage.getItem('obsyde_setting_theme') || 'dark';
    let selectedFloat = localStorage.getItem('obsyde_floatiness') || 'default';

    function triggerDustTransition() {
        if (!canvas || !ctx || !brandWordEl) return;

        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * 2;
        canvas.height = rect.height * 2;
        ctx.setTransform(2, 0, 0, 2, 0, 0);

        const particles = [];
        for (let i = 0; i < 48; i++) {
            particles.push({
                x: rect.width / 2 + (Math.random() - 0.5) * 60,
                y: rect.height / 2 + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.35) * 2.2,
                vy: (Math.random() - 0.65) * 1.8,
                size: Math.random() * 2.4 + 0.8,
                alpha: 1,
                decay: Math.random() * 0.022 + 0.015,
                color: Math.random() > 0.4 ? '#fb7185' : '#e11d48'
            });
        }

        brandWordEl.classList.add('dust-dissolve');
        window.setTimeout(() => {
            brandWordEl.textContent = 'OBSYDE';
            brandWordEl.classList.remove('dust-dissolve');
        }, 420);

        function animateDust() {
            ctx.clearRect(0, 0, rect.width, rect.height);
            let alive = false;
            particles.forEach(particle => {
                if (particle.alpha <= 0) return;
                alive = true;
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.alpha -= particle.decay;
                ctx.globalAlpha = Math.max(0, particle.alpha);
                ctx.fillStyle = particle.color;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fill();
            });
            if (alive) {
                requestAnimationFrame(animateDust);
            } else {
                ctx.clearRect(0, 0, rect.width, rect.height);
                ctx.globalAlpha = 1;
            }
        }
        requestAnimationFrame(animateDust);
    }

    function updateTourStep(stepIndex) {
        currentStep = stepIndex;
        slides.forEach((slide, index) => slide.classList.toggle('active', index === currentStep));
        dots.forEach((dot, index) => dot.classList.toggle('active', index === currentStep));
        if (stepCounter) stepCounter.textContent = `0${currentStep + 1} / 0${slides.length}`;

        if (currentStep === slides.length - 1) {
            backBtn.style.display = 'none';
            nextBtn.style.display = 'none';
            finishBtn.style.display = 'inline-flex';
        } else {
            backBtn.style.display = 'inline-flex';
            nextBtn.style.display = 'inline-flex';
            finishBtn.style.display = 'none';
        }
    }

    function syncPreviewAndSite() {
        if (livePreview) {
            livePreview.classList.remove('theme-dark', 'theme-light', 'float-default', 'float-float', 'float-attached');
            livePreview.classList.add(`theme-${selectedTheme}`, `float-${selectedFloat}`);
        }

        themeBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.themeVal === selectedTheme));
        floatBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.floatVal === selectedFloat));

        if (selectedTheme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        document.body.classList.toggle('light-theme', selectedTheme === 'light');

        const topbarMode = selectedFloat === 'float'
            ? 'floating'
            : selectedFloat === 'attached'
                ? 'attached'
                : 'default';

        document.body.setAttribute('data-topbar', topbarMode);
        const siteHeader = document.getElementById('site-header');
        if (siteHeader) siteHeader.classList.toggle('attached', topbarMode === 'attached');

        localStorage.setItem('obsyde_theme', selectedTheme);
        localStorage.setItem('obsyde_floatiness', selectedFloat);
        localStorage.setItem('obsyde-theme', selectedTheme);
        localStorage.setItem('obsyde_setting_theme', selectedTheme);
        localStorage.setItem('obsyde-topbar-mode', topbarMode);
        localStorage.setItem('obsyde_setting_topbar', topbarMode);
    }

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedTheme = btn.dataset.themeVal;
            syncPreviewAndSite();
        });
    });

    floatBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedFloat = btn.dataset.floatVal;
            syncPreviewAndSite();
        });
    });

    exploreBtn.addEventListener('click', () => {
        overlay.classList.add('is-fullscreen');
        document.getElementById('tourStageFullscreen').setAttribute('aria-hidden', 'false');
        updateTourStep(0);
        syncPreviewAndSite();
        requestAnimationFrame(() => overlay.classList.add('fs-ready'));
    });

    backBtn.addEventListener('click', () => {
        if (currentStep > 0) {
            updateTourStep(currentStep - 1);
        } else {
            overlay.classList.remove('fs-ready');
            overlay.classList.remove('is-fullscreen');
            document.getElementById('tourStageFullscreen').setAttribute('aria-hidden', 'true');
        }
    });

    nextBtn.addEventListener('click', () => {
        if (currentStep < slides.length - 1) updateTourStep(currentStep + 1);
    });

    finishBtn.addEventListener('click', () => {
        syncPreviewAndSite();
        overlay.classList.remove('show');
        overlay.classList.remove('is-fullscreen');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('welcome-tour-open');
        localStorage.setItem(STORAGE_DISMISSED_KEY, 'true');
    });

    noThanksBtn.addEventListener('click', () => {
        overlay.classList.remove('show');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('welcome-tour-open');
        localStorage.setItem(STORAGE_DISMISSED_KEY, 'true');
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && overlay.classList.contains('show')) {
            overlay.classList.remove('show');
            overlay.classList.remove('is-fullscreen');
            overlay.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('welcome-tour-open');
            localStorage.setItem(STORAGE_DISMISSED_KEY, 'true');
        }
    });

    window.setTimeout(() => {
        overlay.classList.add('show');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.classList.add('welcome-tour-open');
        window.setTimeout(triggerDustTransition, 900);
    }, 500);
});

document.addEventListener('DOMContentLoaded', () => {
    const ageElements = document.querySelectorAll('.dynamic-age, #developerAge');
    if (ageElements.length > 0) {
        const today = new Date();
        const birthYear = 2012;
        const birthMonth = 7;
        const birthDay = 6;

        let age = today.getFullYear() - birthYear;
        if (
            today.getMonth() < birthMonth ||
            (today.getMonth() === birthMonth && today.getDate() < birthDay)
        ) {
            age--;
        }

        ageElements.forEach(el => {
            el.textContent = age;
        });
    }
});