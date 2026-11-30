/* ============================================
   SHAKERSSS — Admin: Contact form messages (table "leads")
   Reading requires a Supabase Auth session of an email listed in public.admins.
   The admin PIN alone never gives access to this personal data.
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('leads-login');
    const loginMsg = document.getElementById('leads-login-msg');
    const loginBtn = document.getElementById('leads-login-btn');
    const list = document.getElementById('leads-list');
    const actions = document.getElementById('leads-actions');
    const filter = document.getElementById('leads-filter');
    const refreshBtn = document.getElementById('leads-refresh');
    const signoutBtn = document.getElementById('leads-signout');
    const counter = document.getElementById('leads-count');
    if (!loginForm || !list) return;

    const STATUS_LABELS = { nuevo: 'Nuevo', respondido: 'Respondido', archivado: 'Archivado' };
    const PROFILE_LABELS = { brand: 'Marca', creator: 'Creador', press: 'Prensa / Colaboración' };
    const BUDGET_LABELS = {
        tier1: '< 10.000 €', tier2: '10.000 € – 25.000 €', tier3: '25.000 € – 50.000 €',
        tier4: '> 50.000 €', retainer: 'Acuerdo continuo / Retainer',
    };

    const client = () => window.shakersssData && window.shakersssData.supabaseClient;

    function showLogin(message) {
        loginForm.hidden = false;
        list.hidden = true;
        actions.hidden = true;
        if (message) {
            loginMsg.textContent = message;
            loginMsg.hidden = false;
        } else {
            loginMsg.hidden = true;
        }
    }

    function showList() {
        loginForm.hidden = true;
        list.hidden = false;
        actions.hidden = false;
    }

    // Small DOM helper. Text always goes through textContent: messages are written by
    // anyone on the internet, so they must never be inserted as HTML.
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    function formatDate(iso) {
        try {
            return new Date(iso).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
        } catch (e) {
            return iso;
        }
    }

    function renderLead(lead) {
        const card = el('article', `lead-card is-${lead.status}`);

        const head = el('div', 'lead-head');
        const who = el('div', 'lead-who');
        who.append(el('strong', 'lead-name', lead.name));
        who.append(el('span', 'lead-meta', `${PROFILE_LABELS[lead.profile_type] || lead.profile_type} · ${formatDate(lead.created_at)}`));
        head.append(who);

        const status = el('select', 'leads-select lead-status');
        status.setAttribute('aria-label', `Estado del mensaje de ${lead.name}`);
        Object.entries(STATUS_LABELS).forEach(([value, label]) => {
            const opt = el('option', null, label);
            opt.value = value;
            if (value === lead.status) opt.selected = true;
            status.append(opt);
        });
        status.addEventListener('change', async () => {
            status.disabled = true;
            const { error } = await client().from('leads').update({ status: status.value }).eq('id', lead.id);
            status.disabled = false;
            if (error) {
                alert('No se pudo cambiar el estado: ' + error.message);
                status.value = lead.status;
                return;
            }
            lead.status = status.value;
            card.className = `lead-card is-${lead.status}`;
            updateCounter();
        });
        head.append(status);
        card.append(head);

        const facts = el('dl', 'lead-facts');
        const addFact = (label, value, href) => {
            if (!value) return;
            facts.append(el('dt', null, label));
            const dd = el('dd');
            if (href) {
                const a = el('a', null, value);
                a.href = href;
                dd.append(a);
            } else {
                dd.textContent = value;
            }
            facts.append(dd);
        };
        addFact('Email', lead.email, `mailto:${lead.email}`);
        addFact('Teléfono', lead.phone, lead.phone ? `tel:${lead.phone.replace(/[^\d+]/g, '')}` : null);
        addFact(lead.profile_type === 'creator' ? 'Canal' : (lead.profile_type === 'press' ? 'Medio' : 'Empresa'), lead.company);
        addFact('Presupuesto', BUDGET_LABELS[lead.budget] || lead.budget);
        addFact('Interés en', lead.creator);
        card.append(facts);

        card.append(el('p', 'lead-message', lead.message));

        const reply = el('a', 'btn-primary lead-reply', 'Responder por email');
        const subject = encodeURIComponent('Re: tu mensaje a SHAKERSSS');
        reply.href = `mailto:${lead.email}?subject=${subject}`;
        card.append(reply);

        return card;
    }

    let allLeads = [];

    function updateCounter() {
        if (counter) counter.textContent = String(allLeads.filter(l => l.status === 'nuevo').length);
    }

    function render() {
        list.replaceChildren();
        const wanted = filter ? filter.value : 'nuevo';
        const visible = wanted === 'all' ? allLeads : allLeads.filter(l => l.status === wanted);
        if (!visible.length) {
            list.append(el('p', 'leads-empty', wanted === 'nuevo' ? 'No hay mensajes nuevos.' : 'No hay mensajes en este estado.'));
            return;
        }
        visible.forEach(l => list.append(renderLead(l)));
    }

    async function loadLeads() {
        const sb = client();
        if (!sb) {
            showLogin('Supabase no está conectado en este panel.');
            return;
        }
        list.replaceChildren(el('p', 'leads-empty', 'Cargando mensajes…'));
        const { data, error } = await sb
            .from('leads')
            .select('id, created_at, profile_type, name, email, phone, company, budget, message, creator, status')
            .order('created_at', { ascending: false })
            .limit(500);
        if (error) {
            list.replaceChildren(el('p', 'leads-empty', 'No se pudieron cargar los mensajes: ' + error.message));
            return;
        }
        allLeads = data || [];
        updateCounter();
        render();
    }

    async function init() {
        const sb = client();
        if (!sb || !sb.auth) {
            showLogin('Supabase no está conectado en este panel.');
            return;
        }
        const { data } = await sb.auth.getSession();
        if (data && data.session) {
            showList();
            loadLeads();
        } else {
            showLogin();
        }
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const sb = client();
        if (!sb) return showLogin('Supabase no está conectado en este panel.');
        loginBtn.disabled = true;
        const { error } = await sb.auth.signInWithPassword({
            email: document.getElementById('leads-email').value.trim(),
            password: document.getElementById('leads-password').value,
        });
        loginBtn.disabled = false;
        document.getElementById('leads-password').value = '';
        if (error) {
            showLogin('Email o contraseña incorrectos.');
            return;
        }
        showList();
        loadLeads();
    });

    if (filter) filter.addEventListener('change', render);
    if (refreshBtn) refreshBtn.addEventListener('click', loadLeads);
    if (signoutBtn) signoutBtn.addEventListener('click', async () => {
        await client().auth.signOut();
        allLeads = [];
        if (counter) counter.textContent = '·';
        showLogin();
    });

    // The data service creates the Supabase client on load; give it a tick.
    setTimeout(init, 0);
});
