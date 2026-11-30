/* ============================================
   SHAKERSSS — Global Navigation Menu Drawer
   Same destinations on every page:
     01 home  → index.html            02 about usss → index.html#about-us
     03 our creatorsss → roster.html  04 contact usss → contact.html (form)
   On the home page, "home" and "about" scroll inside the page instead of reloading it.
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('menu-toggle');
    const navDrawer = document.getElementById('nav-drawer');
    const navOverlay = document.getElementById('nav-drawer-overlay');
    const navCloseBtn = document.getElementById('nav-close-btn');

    if (!menuToggle || !navDrawer || !navOverlay) return;

    const drawerLinks = navDrawer.querySelectorAll('.nav-link');
    const isIndexPage = document.getElementById('main-experience') !== null;

    // Accessibility: the closed drawer is out of the keyboard/screen-reader flow
    menuToggle.setAttribute('aria-controls', 'nav-drawer');
    menuToggle.setAttribute('aria-expanded', 'false');
    navDrawer.inert = true;

    // Mark the current page in the menu
    const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    drawerLinks.forEach(link => {
        const target = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
        if (target && target === page && !(link.getAttribute('href') || '').includes('#')) {
            link.setAttribute('aria-current', 'page');
        }
    });

    function openMenu() {
        navDrawer.inert = false;
        navDrawer.classList.add('is-open');
        navOverlay.classList.add('is-open');
        menuToggle.classList.add('is-active');
        document.body.classList.add('nav-drawer-open');
        navDrawer.setAttribute('aria-hidden', 'false');
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Cerrar menú');
        // Move focus into the menu for keyboard users. The drawer is still sliding in
        // (visibility transition), so retry until it accepts focus.
        const first = navDrawer.querySelector('.nav-link');
        if (first) {
            [60, 250, 500].forEach(ms => setTimeout(() => {
                if (isOpen() && !navDrawer.contains(document.activeElement)) first.focus({ preventScroll: true });
            }, ms));
        }
    }

    function closeMenu(returnFocus = false) {
        navDrawer.classList.remove('is-open');
        navOverlay.classList.remove('is-open');
        menuToggle.classList.remove('is-active');
        document.body.classList.remove('nav-drawer-open');
        navDrawer.setAttribute('aria-hidden', 'true');
        navDrawer.inert = true;
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menú');
        if (returnFocus) menuToggle.focus({ preventScroll: true });
    }

    const isOpen = () => navDrawer.classList.contains('is-open');

    menuToggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isOpen()) closeMenu(true);
        else openMenu();
    });

    if (navCloseBtn) {
        navCloseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeMenu(true);
        });
    }

    navOverlay.addEventListener('click', () => closeMenu());

    document.addEventListener('keydown', (e) => {
        if (!isOpen()) return;
        if (e.key === 'Escape') {
            closeMenu(true);
            return;
        }
        // Keep Tab inside the open menu (focus trap)
        if (e.key === 'Tab') {
            const focusables = [...navDrawer.querySelectorAll('a[href], button:not([disabled])')];
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    // On the home page, home/about are sections of the same page: scroll there instead of reloading
    drawerLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetSection = link.getAttribute('data-link');

            if (isIndexPage && targetSection === 'home' && typeof window.navigateToHome === 'function') {
                e.preventDefault();
                closeMenu();
                window.navigateToHome();
                return;
            }
            if (isIndexPage && targetSection === 'about' && typeof window.navigateToAboutUs === 'function') {
                e.preventDefault();
                closeMenu();
                window.navigateToAboutUs();
                return;
            }

            // Any other destination is its own page
            closeMenu();
        });
    });
});
