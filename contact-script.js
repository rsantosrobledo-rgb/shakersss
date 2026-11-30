/* ============================================
   SHAKERSSS — Contact Page Script
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // --- Video source switcher for mobile ---
    const contactBgVideo = document.querySelector('.contact-bg-video');
    function updateContactVideoSource() {
        if (!contactBgVideo) return;
        const isMobile = window.innerWidth <= 600;
        const desiredSrc = isMobile ? 'bg_video_movil.webm' : 'bg_video_1080.webm';
        const currentSrc = contactBgVideo.currentSrc || contactBgVideo.src || '';
        if (!currentSrc.includes(desiredSrc)) {
            contactBgVideo.src = desiredSrc;
            contactBgVideo.load();
            contactBgVideo.play().catch(() => {});
        }
    }
    updateContactVideoSource();
    window.addEventListener('resize', updateContactVideoSource);

    // --- Profile Tabs ---
    const tabs = document.querySelectorAll('.profile-tab');
    const profileInput = document.getElementById('selected-profile');
    const brandInputLabel = document.getElementById('label-brand-or-channel');
    const brandInputField = document.getElementById('input-brand-or-channel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('is-active'));
            tab.classList.add('is-active');
            const profile = tab.dataset.profile;
            if (profileInput) profileInput.value = profile;

            if (brandInputLabel && brandInputField) {
                if (profile === 'creator') {
                    brandInputLabel.textContent = 'Canal / Cuenta Principal (@usuario)';
                    brandInputField.placeholder = '@usuario en TikTok / Instagram / YouTube';
                } else if (profile === 'press') {
                    brandInputLabel.textContent = 'Medio / Organización';
                    brandInputField.placeholder = 'Nombre del medio de comunicación o evento';
                } else {
                    brandInputLabel.textContent = 'Empresa o Marca';
                    brandInputField.placeholder = 'Nombre de tu marca o empresa';
                }
            }
        });
    });

    // --- Form Submission: saved for real in Supabase (table "leads") ---
    // The public key can only INSERT into "leads"; reading messages requires signing in to the admin.
    const LEADS_ENDPOINT = 'https://agdijusckodlcjwiogil.supabase.co/rest/v1/leads';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFnZGlqdXNja29kbGNqd2lvZ2lsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA0MjkzNDIsImV4cCI6MjEwNjAwNTM0Mn0.BfjBKrLUz9pKDMVogEO0hKLE5-MHOnQCGOQvA3K81O0';

    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const toast = document.getElementById('contact-success-toast');
    const formError = document.getElementById('form-error');
    const creatorInput = document.getElementById('selected-creator');
    const creatorNote = document.getElementById('form-creator-note');
    const messageInput = document.getElementById('input-message');

    // Coming from a creator's card in the roster (contact.html?creator=Name): keep that context
    const params = new URLSearchParams(window.location.search);
    const requestedCreator = (params.get('creator') || '').trim().slice(0, 120);
    if (requestedCreator && creatorInput) {
        creatorInput.value = requestedCreator;
        if (creatorNote) {
            creatorNote.textContent = `Interés en: ${requestedCreator}`;
            creatorNote.hidden = false;
        }
        if (messageInput && !messageInput.value) {
            messageInput.value = `Hola, nos interesa trabajar con ${requestedCreator}. `;
        }
    }

    function showFormError(msg) {
        if (!formError) return;
        formError.textContent = msg;
        formError.hidden = false;
    }

    if (form && submitBtn) {
        const originalText = submitBtn.innerHTML;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (formError) formError.hidden = true;

            const val = (id) => (document.getElementById(id)?.value || '').trim();

            // Honeypot filled → a bot. Pretend success without sending anything.
            const isBot = val('input-website') !== '';

            const lead = {
                profile_type: val('selected-profile') || 'brand',
                name: val('input-name'),
                email: val('input-email'),
                phone: val('input-phone') || null,
                company: val('input-brand-or-channel') || null,
                budget: val('input-budget') || null,
                message: val('input-message'),
                creator: val('selected-creator') || null,
                source_page: window.location.pathname + window.location.search,
            };

            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <svg class="spin" style="animation: spin 1s linear infinite; width: 18px; height: 18px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
                    <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"></path>
                </svg>
                <span>Enviando propuesta...</span>
            `;

            try {
                if (!isBot) {
                    const res = await fetch(LEADS_ENDPOINT, {
                        method: 'POST',
                        headers: {
                            'apikey': SUPABASE_ANON_KEY,
                            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=minimal',
                        },
                        body: JSON.stringify(lead),
                    });
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                }

                // Success state
                submitBtn.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width: 18px; height: 18px;">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>¡Propuesta Enviada!</span>
                `;
                submitBtn.style.background = '#4ade80';

                if (toast) {
                    toast.classList.add('is-visible');
                    setTimeout(() => toast.classList.remove('is-visible'), 5000);
                }

                setTimeout(() => {
                    form.reset();
                    if (creatorInput) creatorInput.value = requestedCreator;
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText;
                    submitBtn.style.background = '';
                }, 4000);
            } catch (err) {
                console.error('[Contact] Error enviando el formulario:', err);
                // Keep everything the person wrote, and give them a way out
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
                showFormError('No hemos podido enviar tu mensaje. Inténtalo de nuevo en un momento o escríbenos a cereal@shakersss.com.');
            }
        });
    }

    // --- Entrance Animation with GSAP ---
    if (typeof gsap !== 'undefined') {
        gsap.from('.contact-hero > *', {
            opacity: 0,
            y: 30,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power2.out',
        });

        gsap.from('.contact-form-card', {
            opacity: 0,
            y: 40,
            duration: 0.9,
            delay: 0.25,
            ease: 'power3.out',
        });

        gsap.from('.contact-info-column > *', {
            opacity: 0,
            x: 30,
            duration: 0.8,
            stagger: 0.18,
            delay: 0.4,
            ease: 'power2.out',
        });
    }

});
