/* ============================================
   SHAKERSSS — GSAP Scroll Animations & Timeline
   ============================================ */

// Ensure scroll restoration is manual and resets to initial point (0, 0)
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// A fresh visit always starts at the hero. Coming back with the browser's "back" button
// restores the section the visitor left (see "Restore position on back" below), so we no longer
// force the top on beforeunload/pageshow (that also broke the back/forward cache).
const HOME_PROGRESS_KEY = 'shakersss_home_progress';
const navEntry = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || null;
const isBackForward = !!navEntry && navEntry.type === 'back_forward';

document.addEventListener('DOMContentLoaded', () => {

    gsap.registerPlugin(ScrollTrigger);
    if (ScrollTrigger.clearScrollMemory) {
        ScrollTrigger.clearScrollMemory('manual');
    }
    window.scrollTo(0, 0);

    // --- Initialize Lenis Smooth Scroll ---
    // Respect the system setting "reduce motion": native scrolling, no shake, no typewriter
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lenis = null;
    if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
        const isMobile = window.innerWidth <= 600;
        lenis = new Lenis({
            duration: isMobile ? 1.0 : 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1.0,
            touchMultiplier: 0.9,
        });

        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(500, 33);
        lenis.scrollTo(0, { immediate: true });
        window.lenis = lenis;
    }

    // --- DOM Elements ---
    const mainStage = document.getElementById('main-experience');
    const heroVideo = document.querySelector('.hero-video');

    // Dynamic Video Source: Swap to bg_video_movil.webm on mobile screens
    function updateHeroVideoSource() {
        if (!heroVideo) return;
        const isMobile = window.innerWidth <= 600;
        const desiredSrc = isMobile ? 'bg_video_movil.webm' : 'bg_video_1080.webm';
        const currentSrc = heroVideo.currentSrc || heroVideo.src || '';
        if (!currentSrc.includes(desiredSrc)) {
            heroVideo.src = desiredSrc;
            heroVideo.load();
            heroVideo.play().catch(() => {});
        }
    }
    updateHeroVideoSource();
    window.addEventListener('resize', updateHeroVideoSource);

    const heroHeadline = document.getElementById('hero-headline');
    const marquee = document.getElementById('marquee');
    const heroScrollBtn = document.getElementById('hero-scroll-btn');

    // About Us Elements
    const aboutSection = document.getElementById('about-us');
    const aboutContainer = document.getElementById('about-container');
    const aboutHeader = document.getElementById('about-header');
    const aboutHeadline = document.getElementById('about-headline');
    const aboutBioWrap = document.getElementById('about-bio-wrap');

    // Cereal Boxes Roster Shelf Elements (now inside About Us)
    const rosterWrapper = document.getElementById('roster-wrapper');
    const rosterHeadline = document.getElementById('roster-headline');
    const roster = document.getElementById('roster');
    const rosterViewport = document.getElementById('roster-viewport');
    const arrowLeft = document.getElementById('arrow-left');
    const arrowRight = document.getElementById('arrow-right');
    const boxes = document.querySelectorAll('.cereal-box');
    const boxInners = document.querySelectorAll('.box-inner');

    // Contact Elements
    const contactSection = document.getElementById('contact');

    // --- Hero Headline Typewriter Effect on Load ---
    function initHeroTypewriter() {
        const headline = document.getElementById('hero-headline');
        if (!headline) return;

        const part1 = "we sell creators, ";
        const part2 = "not cereals";
        let isDone = false;
        if (prefersReducedMotion) return; // keep the full headline from the HTML

        headline.setAttribute('aria-label', 'we sell creators, not cereals');
        headline.innerHTML = '<span class="tw-part1"></span><span class="highlight tw-part2"></span>';

        const span1 = headline.querySelector('.tw-part1');
        const span2 = headline.querySelector('.tw-part2');

        function finishImmediately() {
            if (isDone) return;
            isDone = true;
            if (span1) span1.textContent = part1;
            if (span2) span2.textContent = part2;
        }

        window.addEventListener('scroll', finishImmediately, { once: true, passive: true });

        let i1 = 0;
        let i2 = 0;

        function typeP1() {
            if (isDone) return;
            if (i1 < part1.length) {
                span1.textContent += part1[i1];
                i1++;
                setTimeout(typeP1, 40);
            } else {
                setTimeout(typeP2, 90);
            }
        }

        function typeP2() {
            if (isDone) return;
            if (i2 < part2.length) {
                span2.textContent += part2[i2];
                i2++;
                setTimeout(typeP2, 45);
            } else {
                isDone = true;
            }
        }

        setTimeout(typeP1, 350);
    }
    initHeroTypewriter();

    // ==========================================
    // SCREEN SHAKE EFFECT ON FIRST SCROLL
    // Tactile, high-energy shaker vibration
    // ==========================================
    let hasShakenOnScroll = false;
    let isShaking = false;

    function triggerScreenShake() {
        if (isShaking || prefersReducedMotion) return;
        const isMobile = window.innerWidth <= 600;
        // Don't shake pinned container on mobile during scroll gestures to prevent stutter/tirones
        if (isMobile && !window._isNavigating) return;

        isShaking = true;
        hasShakenOnScroll = true;

        const stage = mainStage || document.body;

        const tlShake = gsap.timeline({
            onComplete: () => {
                isShaking = false;
            }
        });

        tlShake
            .to(stage, { x: -12, y: 7, rotation: -1.0, duration: 0.045, ease: 'power2.inOut' })
            .to(stage, { x: 14, y: -9, rotation: 1.1, duration: 0.045, ease: 'power2.inOut' })
            .to(stage, { x: -10, y: 5, rotation: -0.8, duration: 0.045, ease: 'power2.inOut' })
            .to(stage, { x: 8, y: -4, rotation: 0.6, duration: 0.05, ease: 'power2.inOut' })
            .to(stage, { x: -5, y: 3, rotation: -0.3, duration: 0.05, ease: 'power2.inOut' })
            .to(stage, { x: 3, y: -1, rotation: 0.2, duration: 0.06, ease: 'power2.inOut' })
            .to(stage, { x: 0, y: 0, rotation: 0, duration: 0.12, ease: 'power2.out' });

        if (heroVideo && !isMobile) {
            gsap.fromTo(heroVideo, { scale: 1.04 }, { scale: 1.0, duration: 0.40, ease: 'power2.out' });
        }
    }

    if (heroScrollBtn) {
        heroScrollBtn.addEventListener('click', (e) => {
            e.preventDefault();
            triggerScreenShake();
            if (typeof window.navigateToAboutUs === 'function') {
                window.navigateToAboutUs();
            }
        });
    }

    const keepShakingBtn = document.getElementById('keep-shaking-cta');
    if (keepShakingBtn) {
        keepShakingBtn.style.cursor = 'pointer';
        keepShakingBtn.setAttribute('role', 'button');
        keepShakingBtn.setAttribute('tabindex', '0');
        keepShakingBtn.setAttribute('aria-label', 'Keep shaking: ir a nuestros creadores');
        const goCreators = (e) => {
            e.preventDefault();
            if (typeof window.navigateToCreators === 'function') {
                window.navigateToCreators();
            }
        };
        keepShakingBtn.addEventListener('click', goCreators);
        keepShakingBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') goCreators(e);
        });
    }

    // --- Arrow Navigation & Layout for Creators Roster ---
    let arrowsVisible = false;
    let currentOffset = 0;

    // --- Read box dimensions from CSS ---
    const rootStyles = getComputedStyle(document.documentElement);
    const isMobileScreen = window.innerWidth <= 600;
    const boxW = parseInt(rootStyles.getPropertyValue('--box-w')) || (isMobileScreen ? 236 : 320);
    const boxD = parseInt(rootStyles.getPropertyValue('--box-d')) || (isMobileScreen ? 80 : 120);
    const scrollAmount = isMobileScreen ? (boxW + 4) : (boxW + 28) * 2;

    // --- Tight packing: spines neatly side-by-side with clean visible separation ---
    const spineGap = isMobileScreen ? 12 : 35; // clean visible separation between spines
    const initialMargin = -(boxW - boxD - spineGap);

    // Center the packed group in the viewport
    function computeRosterShift() {
        const vw = rosterViewport ? (rosterViewport.clientWidth || window.innerWidth) : window.innerWidth;
        const n = boxes.length;
        const effectiveSpineWidth = boxD + spineGap;
        const totalVisualWidth = n * effectiveSpineWidth;
        const visualOffset = (vw - totalVisualWidth) / 2;
        const spineInternalOffset = (boxW - boxD) / 2;
        return visualOffset - spineInternalOffset;
    }

    const rosterShift = computeRosterShift();

    // --- Initial state: boxes standing upright on shelf with uniform parallel alignment de canto / de lado ---
    boxInners.forEach((inner) => {
        gsap.set(inner, {
            rotateY: 85,
            rotateZ: 0,
        });
    });

    // Pack boxes neatly & center.
    // Layout keeps the FINAL spacing; the packed look is a translateX per box, so the spread
    // animation only moves transforms (GPU) instead of re-laying out 20 boxes every frame.
    const spreadMargin = isMobileScreen ? 4 : 28;
    const packShift = initialMargin - spreadMargin; // per-box offset that recreates the packed layout
    gsap.set(boxes, { marginRight: spreadMargin, x: (i) => i * packShift });
    gsap.set(roster, { x: rosterShift });

    function showArrows() {
        arrowsVisible = true;
        centerRoster();
        if (window.innerWidth <= 600) {
            // Visual arrow buttons remain hidden on mobile matching design,
            // but swipe logic and offset navigation are fully enabled!
            return;
        }
        gsap.to('.roster-arrow', {
            opacity: 1, duration: 0.4, stagger: 0.08, overwrite: true,
        });
        document.querySelectorAll('.roster-arrow').forEach(a => {
            a.style.pointerEvents = 'auto';
            a.tabIndex = 0;
        });
        updateArrowState();
    }

    function hideArrows() {
        arrowsVisible = false;
        gsap.to('.roster-arrow', { opacity: 0, duration: 0.2, overwrite: true }); // cancels a pending fade-in
        document.querySelectorAll('.roster-arrow').forEach(a => {
            a.style.pointerEvents = 'none';
            a.tabIndex = -1;
        });
    }

    function centerRoster() {
        if (!rosterViewport || !roster) return;
        const vw = rosterViewport.clientWidth;
        const rw = roster.scrollWidth;
        const isMobile = window.innerWidth <= 600;
        if (isMobile) {
            const rootStyles = getComputedStyle(document.documentElement);
            const boxW = parseInt(rootStyles.getPropertyValue('--box-w')) || 236;
            const margin = 4;
            const centerIndex = Math.floor(boxes.length / 2);
            const boxCenter = centerIndex * (boxW + margin) + boxW / 2;
            currentOffset = Math.round(boxCenter - vw / 2);
            gsap.set(roster, { x: -currentOffset });
            return;
        }
        const maxOffset = Math.max(0, rw - vw);
        currentOffset = maxOffset / 2;
        gsap.set(roster, { x: -currentOffset });
    }

    function updateArrowState() {
        if (!rosterViewport || !roster || !arrowLeft || !arrowRight) return;
        const vw = rosterViewport.clientWidth;
        const rw = roster.scrollWidth;
        const maxOffset = Math.max(0, rw - vw);

        arrowLeft.classList.toggle('is-disabled', currentOffset <= 10);
        arrowRight.classList.toggle('is-disabled', currentOffset >= maxOffset - 10);
    }

    if (arrowLeft) {
        arrowLeft.addEventListener('click', () => {
            if (!arrowsVisible) return;
            currentOffset = Math.max(0, currentOffset - scrollAmount);
            gsap.to(roster, {
                x: -currentOffset, duration: 0.6, ease: 'power2.out',
                onComplete: updateArrowState,
            });
        });
    }

    if (arrowRight) {
        arrowRight.addEventListener('click', () => {
            if (!arrowsVisible) return;
            const vw = rosterViewport.clientWidth;
            const rw = roster.scrollWidth;
            const maxOffset = Math.max(0, rw - vw);
            currentOffset = Math.min(maxOffset, currentOffset + scrollAmount);
            gsap.to(roster, {
                x: -currentOffset, duration: 0.6, ease: 'power2.out',
                onComplete: updateArrowState,
            });
        });
    }

    // --- Touch Swipe Navigation for Mobile ---
    let touchStartX = 0;
    let touchStartY = 0;
    let isSwiping = false;

    if (rosterViewport) {
        rosterViewport.addEventListener('touchstart', (e) => {
            if (!arrowsVisible) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            isSwiping = true;
        }, { passive: true });

        rosterViewport.addEventListener('touchend', (e) => {
            if (!arrowsVisible || !isSwiping) return;
            isSwiping = false;
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;

            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
                if (diffX < 0) {
                    if (arrowRight) arrowRight.click();
                } else {
                    if (arrowLeft) arrowLeft.click();
                }
            }
        }, { passive: true });
    }

    // --- Hover Effects for Cereal Boxes ---
    boxes.forEach(box => {
        box.addEventListener('mouseenter', () => {
            if (!arrowsVisible) return;
            gsap.to(box, { scale: 1.05, zIndex: 10, duration: 0.35, ease: 'back.out(1.4)' });
        });
        box.addEventListener('mouseleave', () => {
            if (!arrowsVisible) return;
            gsap.to(box, { scale: 1, zIndex: 1, duration: 0.3, ease: 'power2.out' });
        });
    });

    // Initial states for stage elements
    gsap.set('#transition-curtain', { y: '100%', visibility: 'hidden' });
    gsap.set('#transition-curtain-topo', { y: '100%', visibility: 'hidden' });
    gsap.set('#hero', { opacity: 1, zIndex: 10 });
    gsap.set('#about-us', { opacity: 0, zIndex: 20 });
    gsap.set('#creators', { opacity: 0, zIndex: 21 }); // In front of about-us: the boxes cover the bottom of the Talent Facts label
    gsap.set('#contact', { opacity: 0, zIndex: 5, pointerEvents: 'none' });
    gsap.set('#contact .footer-container', { y: 70, opacity: 0 });

    if (aboutHeader) gsap.set(aboutHeader, { y: 40, opacity: 0 });
    // About headline starts corporate mint, will animate to topo
    if (aboutHeadline) gsap.set(aboutHeadline, { color: '#9AD6AC' });
    // Video visible and vibrant in background
    if (heroVideo) gsap.set(heroVideo, { opacity: 1 });
    // Boxes start completely off-screen (below viewport), will rise up into view
    if (rosterWrapper) gsap.set(rosterWrapper, { y: 500 });
    if (rosterHeadline) gsap.set(rosterHeadline, { opacity: 0 });
    gsap.set('.roster-arrow', { opacity: 0, pointerEvents: 'none' });
    document.querySelectorAll('.roster-arrow').forEach(a => { a.tabIndex = -1; });

    // ==========================================
    // MASTER SCROLL-DRIVEN TIMELINE
    // Flow: 
    // 1. Home Hero
    // 2. Screen Shake on initial scroll
    // 3. Curtain wipe -> About Us + Boxes "de canto" appear SIMULTANEOUSLY
    //    (boxes are already at the bottom, no rising animation)
    // 4. Reading hold (about us + boxes de canto coexisting on same screen)
    // 5. On further scroll: about text fades UP + opacity down,
    //    boxes rotate "de frente" & center, "our creatorsss" appears
    // 6. Creators Browsing Hold (arrows active)
    // 7. Topo curtain to Contact
    // ==========================================
    // Sections of the pinned home; only the active one is interactive (see onUpdate)
    const sectionEls = ['hero', 'about-us', 'creators', 'contact'].map(id => document.getElementById(id));
    let lastActiveSection = null;
    sectionEls.forEach((el, i) => { if (el) el.inert = i !== 0; });

    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: '#main-experience',
            start: 'top top',
            // Runway shortened (was 560% / 660%): fewer wheel turns / swipes to reach creators and contact
            end: () => window.innerWidth <= 600 ? '+=380%' : '+=420%',
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
                const isMobile = window.innerWidth <= 600;

                // 1. Trigger Screen Shake on desktop first scroll (skip on mobile touch scroll to prevent stutters)
                if (!isMobile && self.progress > 0.015 && self.progress < 0.10 && !hasShakenOnScroll && !window._isNavigating) {
                    triggerScreenShake();
                } else if (self.progress <= 0.005) {
                    hasShakenOnScroll = false;
                }

                // 2. Creators arrows active throughout the generous creators browsing hold
                if (self.progress >= 0.50 && self.progress <= 0.76) {
                    if (!arrowsVisible) showArrows();
                } else {
                    if (arrowsVisible) hideArrows();
                }

                // 3. Visibility control for transition curtain 1 (Blue/Mint: Hero -> About Us)
                const curtain = document.getElementById('transition-curtain');
                if (curtain) {
                    if (self.progress >= 0.06 && self.progress <= 0.18) {
                        curtain.style.visibility = 'visible';
                    } else {
                        curtain.style.visibility = 'hidden';
                    }
                }

                // 4. Visibility control for transition curtain 2 (Topo: Creators -> Contact)
                const curtainTopo = document.getElementById('transition-curtain-topo');
                if (curtainTopo) {
                    if (self.progress >= 0.74 && self.progress <= 0.87) {
                        curtainTopo.style.visibility = 'visible';
                    } else {
                        curtainTopo.style.visibility = 'hidden';
                    }
                }

                // 5. Section gating: only the visible section receives clicks AND keyboard focus
                //    (inert removes hidden sections from Tab order and screen readers)
                const activeId = self.progress < 0.14 ? 'hero'
                    : self.progress < 0.35 ? 'about-us'
                    : self.progress < 0.78 ? 'creators'
                    : 'contact';
                if (activeId !== lastActiveSection) {
                    lastActiveSection = activeId;
                    sectionEls.forEach((el) => {
                        if (!el) return;
                        const on = el.id === activeId;
                        el.style.pointerEvents = on ? 'auto' : 'none';
                        el.inert = !on;
                    });
                }

                // 5b. Hamburger color: yellow/cream on dark contact section
                const menuBtn = document.querySelector('.menu-btn');
                if (menuBtn) {
                    if (self.progress >= 0.78) {
                        menuBtn.classList.add('is-on-dark');
                    } else {
                        menuBtn.classList.remove('is-on-dark');
                    }
                }

                // 6. Video optimization: pause when covered by Contact
                if (heroVideo) {
                    if (self.progress >= 0.78 && !heroVideo.paused) {
                        heroVideo.pause();
                    } else if (self.progress < 0.78 && heroVideo.paused) {
                        heroVideo.play().catch(() => {});
                    }
                }
            },
        }
    });

    // ==========================================
    // PHASE 1: Hero Exit on Scroll (0.00 - 0.10)
    // ==========================================
    tl.to('#hero-headline', {
        opacity: 0, y: -70, duration: 0.06, ease: 'power2.in',
    }, 0);

    tl.to('#marquee', {
        opacity: 0, y: -50, duration: 0.06, ease: 'power2.in',
    }, 0.01);

    tl.to('#hero-scroll-btn', {
        opacity: 0, y: 30, duration: 0.04, ease: 'power2.in',
    }, 0.01);

    // ==========================================
    // PHASE 2: Blue Curtain Wipe: Hero -> About Us + Creators (0.07 - 0.16)
    // Behind the curtain, BOTH about-us AND creators appear SIMULTANEOUSLY.
    // ==========================================
    tl.fromTo('#transition-curtain', 
        { y: '100%' }, 
        { y: '0%', duration: 0.05, ease: 'power1.inOut' }, 
        0.07
    );

    // Behind curtain at 0.12: Show About Us AND Creators at the same time
    tl.to('#hero', { opacity: 0, duration: 0.01 }, 0.12);
    tl.to('#about-us', { opacity: 1, zIndex: 20, duration: 0.01 }, 0.12);
    tl.to('#creators', { opacity: 1, zIndex: 21, duration: 0.01 }, 0.12);

    tl.to('#transition-curtain', {
        y: '-100%', duration: 0.05, ease: 'power1.inOut',
    }, 0.12);

    // ==========================================
    // PHASE 3: About Us + Boxes de canto RISE (0.15 - 0.20) & READING PAUSE (0.20 - 0.34)
    // ==========================================
    tl.fromTo(['#about-header', '#keep-shaking-cta'],
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.05, ease: 'power2.out' },
        0.15
    );

    tl.to(rosterWrapper, {
        y: () => {
            const root = getComputedStyle(document.documentElement);
            const isMobile = window.innerWidth <= 600;
            const boxH = parseInt(root.getPropertyValue('--box-h')) || (isMobile ? 295 : 400);
            // Under About the boxes peek in at the bottom of the screen (~26% desktop, ~21% mobile)
            if (isMobile) {
                return Math.max(0, Math.round(boxH - window.innerHeight * 0.21));
            }
            return Math.max(0, Math.round(boxH - window.innerHeight * 0.26));
        },
        duration: 0.05,
        ease: 'power2.out',
    }, 0.15);

    tl.to(aboutHeadline, {
        color: '#483C32',
        duration: 0.05,
        ease: 'power2.out',
    }, 0.18);

    // Calmer background while reading About (cereals pass behind the text), back to full at Creators
    if (heroVideo) {
        tl.to(heroVideo, { opacity: 0.45, duration: 0.05, ease: 'power1.out' }, 0.15);
        tl.to(heroVideo, { opacity: 1, duration: 0.06, ease: 'power1.inOut' }, 0.34);
    }

    // Reading Hold for About Us (0.20 - 0.34): 14% static hold
    tl.to({}, { duration: 0.14 }, 0.20);

    // ==========================================
    // PHASE 4: Transition to Creators (0.34 - 0.51)
    // Silky smooth, harmonic 3D rotation, spread, rise & title reveal
    // ==========================================
    tl.to(['#about-header', '#keep-shaking-cta'], {
        y: -70,
        opacity: 0,
        duration: 0.06,
        ease: 'power2.out',
    }, 0.33);

    tl.set('#about-us', { opacity: 0, pointerEvents: 'none' }, 0.40);

    // Boxes rise gracefully to vertical center of viewport
    tl.to(rosterWrapper, {
        y: () => {
            const vh = window.innerHeight;
            const rootStyles = getComputedStyle(document.documentElement);
            const isMobile = window.innerWidth <= 600;
            const boxH = parseInt(rootStyles.getPropertyValue('--box-h')) || (isMobile ? 295 : 400);
            const offset = isMobile ? 85 : 125; // was 65 / 90: carousel sits lower, away from the title
            return -(vh - boxH) / 2 + offset;
        },
        duration: 0.15,
        ease: 'power1.inOut',
    }, 0.35);

    // Boxes spread apart smoothly with matching stagger (transform only, no layout)
    tl.to(boxes, {
        x: 0,
        duration: 0.15,
        ease: 'power1.inOut',
        stagger: { each: 0.002, from: 'center' },
    }, 0.35);

    // Roster smoothly re-centers for spread layout
    tl.to(roster, {
        x: () => {
            const isMobile = window.innerWidth <= 600;
            if (isMobile) {
                const vw = rosterViewport ? rosterViewport.clientWidth : window.innerWidth;
                const rootStyles = getComputedStyle(document.documentElement);
                const boxW = parseInt(rootStyles.getPropertyValue('--box-w')) || 236;
                const margin = 4;
                const centerIndex = Math.floor(boxes.length / 2);
                const boxCenter = centerIndex * (boxW + margin) + boxW / 2;
                return Math.round(vw / 2 - boxCenter);
            }
            return -((roster.scrollWidth - rosterViewport.clientWidth) / 2);
        },
        duration: 0.15,
        ease: 'power1.inOut',
    }, 0.35);

    // Boxes rotate gracefully from de canto (85deg) to de frente (0deg)
    tl.to(boxInners, {
        rotateY: 0,
        rotateZ: 0,
        duration: 0.15,
        ease: 'power1.inOut',
        stagger: { each: 0.002, from: 'center' },
    }, 0.35);

    // Headline "our creatorsss" — opacity + slide
    tl.fromTo(rosterHeadline,
        { opacity: 0, color: '#9AD6AC', y: 30 },
        { opacity: 1, y: 0, duration: 0.07, ease: 'power1.out' },
        0.42
    );

    // Headline "our creatorsss" — color change to topo brown
    tl.to(rosterHeadline, {
        color: '#483C32',
        duration: 0.05,
        ease: 'power1.out',
    }, 0.46);

    // Discover CTA below boxes
    const discoverCta = document.getElementById('discover-cta');
    if (discoverCta) {
        gsap.set(discoverCta, { opacity: 0, pointerEvents: 'none' });
        tl.to(discoverCta, {
            opacity: 0.7, pointerEvents: 'auto',
            duration: 0.06, ease: 'power1.out',
        }, 0.46);
    }

    // ==========================================
    // PHASE 5: CREATORS BROWSING HOLD (0.51 - 0.76)
    // Generous 25% of scroll runway: fully stable, stationary boxes to browse and swipe
    // ==========================================
    tl.to({}, { duration: 0.25 }, 0.51);

    // ==========================================
    // PHASE 6: Topo Transition Curtain: Creators -> Contact (0.76 - 0.85)
    // ==========================================
    tl.fromTo('#transition-curtain-topo',
        { y: '100%' },
        { y: '0%', duration: 0.05, ease: 'power1.inOut' },
        0.76
    );

    // Behind curtain at 0.81: Instant handoff from Creators to Contact
    tl.to('#creators', { opacity: 0, duration: 0.01 }, 0.81);
    tl.to('.hero-video', { opacity: 0, duration: 0.04, ease: 'power1.inOut' }, 0.78);
    tl.to('#contact', { opacity: 1, zIndex: 25, duration: 0.01 }, 0.81);

    tl.to('#transition-curtain-topo', {
        y: '-100%', duration: 0.05, ease: 'power1.inOut',
    }, 0.81);

    // ==========================================
    // PHASE 7: Contact Reveal & Reading Hold (0.84 - 1.00)
    // ==========================================
    tl.fromTo('#contact .footer-container',
        { y: 50, opacity: 0 },
        { 
            y: 0, 
            opacity: 1, 
            duration: 0.06, 
            ease: 'power2.out',
            onStart: () => {
                const c = document.getElementById('contact');
                if (c) c.style.pointerEvents = 'auto';
            },
            onReverseComplete: () => {
                const c = document.getElementById('contact');
                if (c) c.style.pointerEvents = 'none';
            }
        },
        0.84
    );

    // Reading hold on contact to pad timeline totalDuration to exactly 1.0
    tl.to({}, { duration: 0.10 }, 0.90);

    // --- Back to Top Button ---
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (lenis) {
                lenis.scrollTo(0, { duration: 1.5 });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    // --- Window Resize Handler ---
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            ScrollTrigger.refresh();
            if (arrowsVisible) {
                centerRoster();
                updateArrowState();
            }
        }, 250);
    });

    // --- Header logo shrink on scroll ---
    const mainHeader = document.getElementById('main-header');
    if (mainHeader) {
        let isScrolled = false;
        window.addEventListener('scroll', () => {
            const shouldScroll = window.scrollY > 40;
            if (shouldScroll !== isScrolled) {
                isScrolled = shouldScroll;
                mainHeader.classList.toggle('is-scrolled', isScrolled);
            }
        }, { passive: true });
    }

    // --- Tab visibility listener ---
    document.addEventListener('visibilitychange', () => {
        if (!heroVideo) return;
        if (document.hidden) {
            if (!heroVideo.paused) heroVideo.pause();
        } else {
            if (window.scrollY < window.innerHeight * 1.5) {
                heroVideo.play().catch(() => {});
            }
        }
    });

    // --- Global Navigation Jump Handlers ---
    window.navigateToHome = () => {
        if (!tl || !tl.scrollTrigger) return;
        window._isNavigating = true;
        if (lenis) lenis.scrollTo(0, { duration: 1.2, onComplete: () => { window._isNavigating = false; } });
        else { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => { window._isNavigating = false; }, 1500); }
    };

    window.navigateToAboutUs = () => {
        if (!tl || !tl.scrollTrigger) return;
        window._isNavigating = true;
        const target = tl.scrollTrigger.start + (tl.scrollTrigger.end - tl.scrollTrigger.start) * 0.25;
        if (lenis) lenis.scrollTo(target, { duration: 1.3, onComplete: () => { window._isNavigating = false; } });
        else { window.scrollTo({ top: target, behavior: 'smooth' }); setTimeout(() => { window._isNavigating = false; }, 1500); }
    };

    window.navigateToCreators = () => {
        if (!tl || !tl.scrollTrigger) return;
        window._isNavigating = true;
        const target = tl.scrollTrigger.start + (tl.scrollTrigger.end - tl.scrollTrigger.start) * 0.62;
        if (lenis) lenis.scrollTo(target, { duration: 1.2, onComplete: () => { window._isNavigating = false; } });
        else { window.scrollTo({ top: target, behavior: 'smooth' }); setTimeout(() => { window._isNavigating = false; }, 1500); }
    };

    window.navigateToContact = () => {
        if (!tl || !tl.scrollTrigger) return;
        window._isNavigating = true;
        const target = tl.scrollTrigger.start + (tl.scrollTrigger.end - tl.scrollTrigger.start) * 0.93;
        if (lenis) lenis.scrollTo(target, { duration: 1.2, onComplete: () => { window._isNavigating = false; } });
        else { window.scrollTo({ top: target, behavior: 'smooth' }); setTimeout(() => { window._isNavigating = false; }, 1500); }
    };

    // --- Restore position on back ---
    // Remember where the visitor was when leaving the home (to the roster, contact, a social link…)
    window.addEventListener('pagehide', () => {
        if (tl && tl.scrollTrigger) {
            try { sessionStorage.setItem(HOME_PROGRESS_KEY, String(tl.scrollTrigger.progress)); } catch (e) {}
        }
    });

    const savedProgress = parseFloat(sessionStorage.getItem(HOME_PROGRESS_KEY) || '');
    const hasHashTarget = /^#(about-us|creators|contact)$/.test(window.location.hash) || /section=/.test(window.location.search);
    if (isBackForward && !hasHashTarget && savedProgress > 0.02) {
        // Coming back: jump straight to the same spot, without replaying the intro
        hasShakenOnScroll = true;
        // ScrollTrigger refreshes (and resets the scroll) after 'load', so jump after that,
        // and check once more in case a late refresh moved it back.
        const jump = () => {
            const st = tl.scrollTrigger;
            const target = st.start + (st.end - st.start) * Math.min(savedProgress, 1);
            if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
            else window.scrollTo(0, target);
            ScrollTrigger.update();
        };
        const restore = () => {
            setTimeout(jump, 150);
            setTimeout(() => {
                if (Math.abs(tl.scrollTrigger.progress - savedProgress) > 0.02) jump();
            }, 600);
        };
        if (document.readyState === 'complete') restore();
        else window.addEventListener('load', restore, { once: true });
    }

    if (window.location.hash === '#about-us' || window.location.search.includes('section=about')) {
        setTimeout(window.navigateToAboutUs, 400);
    } else if (window.location.hash === '#creators' || window.location.search.includes('section=creators')) {
        setTimeout(window.navigateToCreators, 400);
    } else if (window.location.hash === '#contact' || window.location.search.includes('section=contact')) {
        setTimeout(window.navigateToContact, 400);
    }

});
