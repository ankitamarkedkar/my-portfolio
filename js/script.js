// ===================================
// Scroll progress + nav behaviour
// ===================================
const scrollProgress = document.getElementById('scrollProgress');
const siteNav = document.getElementById('siteNav');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
let lastScroll = 0;

navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
}));

const navPill = document.getElementById('navPill');
function movePillTo(link) {
    if (!navPill || !link) return;
    navPill.style.left = link.offsetLeft + 'px';
    navPill.style.width = link.offsetWidth + 'px';
    navPill.style.opacity = '1';
}

window.addEventListener('scroll', () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = (total > 0 ? (window.pageYOffset / total) * 100 : 0) + '%';

    const current = window.pageYOffset;
    siteNav.style.transform = (current > lastScroll && current > 120) ? 'translateY(-100%)' : 'translateY(0)';

    document.querySelectorAll('section[id]').forEach(section => {
        const top = section.offsetTop - 160;
        if (current >= top && current < top + section.clientHeight) {
            document.querySelectorAll('.nav-link').forEach(l => {
                l.classList.toggle('active', l.getAttribute('href') === `#${section.id}`);
            });
        }
    });
    lastScroll = current;
}, { passive: true });

const navLinkEls = document.querySelectorAll('.nav-links .nav-link');
navLinkEls.forEach(link => link.addEventListener('mouseenter', () => movePillTo(link)));
navLinks.addEventListener('mouseleave', () => {
    const active = document.querySelector('.nav-link.active');
    active ? movePillTo(active) : (navPill.style.opacity = '0');
});
window.addEventListener('load', () => movePillTo(document.querySelector('.nav-link.active')));

// ===================================
// Custom cursor + magnetic buttons
// ===================================
const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (fineHover && !reduceMotion) {
    document.body.classList.add('has-custom-cursor');
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    let tx = 0, ty = 0, rx = 0, ry = 0;

    document.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
    (function loop() {
        rx += (tx - rx) * 0.18;
        ry += (ty - ry) * 0.18;
        dot.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, -50%)`;
        ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
        requestAnimationFrame(loop);
    })();

    document.querySelectorAll('a, button, .project-card, .bento-tile').forEach(el => {
        el.addEventListener('mouseenter', () => ring.classList.add('hover'));
        el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });

    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const r = btn.getBoundingClientRect();
            btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
        });
        btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
}

// ===================================
// 3D tilt + spotlight on bento tiles and project cards
// ===================================
if (fineHover && !reduceMotion) {
    document.querySelectorAll('.bento-tile, .project-card, .craft-row').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            card.style.setProperty('--mx', x * 100 + '%');
            card.style.setProperty('--my', y * 100 + '%');
            card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-3px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
}

// ===================================
// Animated stat counters
// ===================================
function animateCount(el) {
    const target = parseFloat(el.dataset.target || '0');
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const start = performance.now();
    (function tick(now) {
        const p = Math.min((now - start) / 1200, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target) + suffix;
        if (p < 1) requestAnimationFrame(tick);
    })(start);
}
const statObserver = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { animateCount(en.target); statObserver.unobserve(en.target); }
}), { threshold: 0.5 });
document.querySelectorAll('.stat-num').forEach(el => statObserver.observe(el));

// ===================================
// Reveal on scroll (sections + staggered cards)
// ===================================
const revealObserver = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); }
}), { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
document.querySelectorAll('.craft-row, .project-card').forEach((el, i) => {
    el.classList.add('reveal-item');
    el.style.setProperty('--i', i % 6);
    revealObserver.observe(el);
});

// ===================================
// Project filter
// ===================================
const filterTabs = document.getElementById('filterTabs');
const projectsGrid = document.getElementById('projectsGrid');

filterTabs.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    filterTabs.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    projectsGrid.querySelectorAll('.project-card').forEach(card => {
        card.classList.toggle('hide', !(f === 'all' || card.dataset.category === f));
    });
});

// ===================================
// Lightbox (full image view)
// ===================================
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lightboxImg');
const lbTitle = document.getElementById('lightboxTitle');
const lbDesc = document.getElementById('lightboxDesc');
const lbLink = document.getElementById('lightboxLink');

let currentCard = null;
function openLightbox(card) {
    currentCard = card;
    const img = card.querySelector('.project-image img');
    const link = card.querySelector('.project-link');
    lbImg.src = img ? img.src : '';
    lbImg.alt = img ? img.alt : '';
    const lbWrap = lbImg.parentElement;
    const broken = !img || img.classList.contains('broken');
    lbWrap.classList.toggle('fallback', broken);
    lbWrap.dataset.label = broken ? card.querySelector('.project-title').textContent : '';
    lbImg.style.display = broken ? 'none' : '';
    lbTitle.textContent = card.querySelector('.project-title').textContent;
    lbDesc.textContent = card.querySelector('.project-description').textContent;
    if (link) {
        lbLink.href = link.href;
        lbLink.style.display = 'inline-flex';
        lbLink.firstChild.textContent = link.textContent.trim().startsWith('View') ? 'View on Figma ' : 'Visit site ';
    } else {
        lbLink.style.display = 'none';
    }
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
}
projectsGrid.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const card = e.target.closest('.project-card');
    if (card) openLightbox(card);
});
document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

// ===================================
// Smooth in-page links
// ===================================
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', function (e) {
    const t = document.querySelector(this.getAttribute('href'));
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}));


// ===================================
// Cursor "View" label over project cards
// ===================================
if (fineHover && !reduceMotion) {
    const ringEl = document.getElementById('cursorRing');
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mouseenter', () => { ringEl.classList.remove('hover'); ringEl.classList.add('view'); });
        card.addEventListener('mouseleave', () => ringEl.classList.remove('view'));
        card.querySelectorAll('a').forEach(a => a.addEventListener('mouseenter', () => ringEl.classList.remove('view')));
    });
}

// ===================================
// Lightbox prev / next (buttons + arrow keys)
// ===================================
function stepLightbox(dir) {
    const cards = [...projectsGrid.querySelectorAll('.project-card:not(.hide)')];
    if (!cards.length || !currentCard) return;
    const i = cards.indexOf(currentCard);
    openLightbox(cards[(i + dir + cards.length) % cards.length]);
}
document.getElementById('lbPrev').addEventListener('click', () => stepLightbox(-1));
document.getElementById('lbNext').addEventListener('click', () => stepLightbox(1));
document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
});

// ===================================
// Light / dark theme toggle (remembered)
// ===================================
const rootEl = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

function setTheme(t) {
    rootEl.setAttribute('data-theme', t);
    themeToggle.textContent = t === 'light' ? '🌙' : '☀️';
    try { localStorage.setItem('theme', t); } catch (e) {}
}
function toggleTheme() { setTheme(rootEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light'); }

let savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
setTheme(savedTheme || 'light');
themeToggle.addEventListener('click', toggleTheme);

// ===================================
// Toast + copy email
// ===================================
const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
}
async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (err) {}
        ta.remove();
    }
    showToast('Copied: ' + text);
}
document.querySelectorAll('.copy-btn').forEach(b => b.addEventListener('click', () => copyText(b.dataset.copy)));

// ===================================
// Typed rotating roles
// ===================================
const typedEl = document.getElementById('typed');
const roles = ['UI/UX designer', 'frontend developer', 'design-systems builder', 'AI tinkerer'];
if (typedEl && !reduceMotion) {
    let ri = 0, ci = 0, deleting = false;
    (function type() {
        const word = roles[ri];
        typedEl.textContent = word.slice(0, ci);
        let delay = deleting ? 35 : 75;
        if (!deleting && ci === word.length) { delay = 1500; deleting = true; }
        else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 350; }
        else { ci += deleting ? -1 : 1; }
        setTimeout(type, delay);
    })();
}

// ===================================
// Scramble text on the hero name (load + hover)
// ===================================
const heroName = document.getElementById('heroName');
function scrambleText(el, finalText, duration = 700) {
    const chars = '!<>-_\\/[]{}=+*^?#abcxyz';
    const start = performance.now();
    (function frame(now) {
        const p = Math.min((now - start) / duration, 1);
        el.textContent = finalText.split('').map((c, i) => (i < p * finalText.length ? c : chars[Math.floor(Math.random() * chars.length)])).join('');
        if (p < 1) requestAnimationFrame(frame); else el.textContent = finalText;
    })(start);
}
if (heroName && !reduceMotion) {
    const original = heroName.textContent;
    setTimeout(() => scrambleText(heroName, original), 300);
    heroName.addEventListener('mouseenter', () => scrambleText(heroName, original, 500));
}

// ===================================
// Timeline progress line + dot activation
// ===================================
const timeline = document.getElementById('timeline');
const timelineFill = document.getElementById('timelineFill');
function updateTimeline() {
    if (!timeline) return;
    const rect = timeline.getBoundingClientRect();
    const focus = window.innerHeight * 0.6;
    const progress = Math.max(0, Math.min(1, (focus - rect.top) / rect.height));
    timelineFill.style.height = progress * 100 + '%';
    timeline.querySelectorAll('.timeline-item').forEach(item => {
        item.classList.toggle('seen', item.getBoundingClientRect().top < focus);
    });
}
window.addEventListener('scroll', updateTimeline, { passive: true });
window.addEventListener('load', updateTimeline);

// ===================================
// Command palette (Ctrl/Cmd + K, or "/")
// ===================================
const palette = document.getElementById('palette');
const paletteInput = document.getElementById('paletteInput');
const paletteList = document.getElementById('paletteList');

function goTo(id) {
    const t = document.querySelector(id);
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function filterProjects(f) {
    const btn = filterTabs.querySelector(`[data-filter="${f}"]`);
    if (btn) btn.click();
    goTo('#projects');
}

const commands = [
    { label: 'Go to Home', hint: 'Section', run: () => goTo('#home') },
    { label: 'Go to Skills', hint: 'Section', run: () => goTo('#skills') },
    { label: 'Go to Experience', hint: 'Section', run: () => goTo('#experience') },
    { label: 'Go to Projects', hint: 'Section', run: () => goTo('#projects') },
    { label: 'Go to Contact', hint: 'Section', run: () => goTo('#contact') },
    { label: 'Show fintech & AI projects', hint: 'Filter', run: () => filterProjects('fintech') },
    { label: 'Show web projects', hint: 'Filter', run: () => filterProjects('web') },
    { label: 'Show brand & UI kits', hint: 'Filter', run: () => filterProjects('brand') },
    { label: 'Show all projects', hint: 'Filter', run: () => filterProjects('all') },
    { label: 'Toggle light / dark theme', hint: 'Theme', run: toggleTheme },
    { label: 'Copy email address', hint: 'Action', run: () => copyText('ankitamarkhedkar@gmail.com') },
    { label: 'Open Behance portfolio', hint: 'Link', run: () => window.open('https://www.behance.net/ankitamarkhed', '_blank', 'noopener') }
];

let visible = commands.slice();
let selected = 0;

function renderPalette() {
    paletteList.innerHTML = '';
    if (!visible.length) {
        const li = document.createElement('li');
        li.className = 'palette-empty';
        li.textContent = 'No matching commands';
        paletteList.appendChild(li);
        return;
    }
    visible.forEach((cmd, i) => {
        const li = document.createElement('li');
        li.className = 'palette-item' + (i === selected ? ' sel' : '');
        const label = document.createElement('span');
        label.textContent = cmd.label;
        const hint = document.createElement('small');
        hint.textContent = cmd.hint;
        li.append(label, hint);
        li.addEventListener('mouseenter', () => { selected = i; renderPalette(); });
        li.addEventListener('click', () => runCommand(cmd));
        paletteList.appendChild(li);
    });
}
function runCommand(cmd) { closePalette(); setTimeout(cmd.run, 120); }
function openPalette() {
    palette.classList.add('open');
    palette.setAttribute('aria-hidden', 'false');
    paletteInput.value = '';
    visible = commands.slice();
    selected = 0;
    renderPalette();
    setTimeout(() => paletteInput.focus(), 30);
}
function closePalette() {
    palette.classList.remove('open');
    palette.setAttribute('aria-hidden', 'true');
}

paletteInput.addEventListener('input', () => {
    const q = paletteInput.value.trim().toLowerCase();
    visible = commands.filter(c => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    selected = 0;
    renderPalette();
});
paletteInput.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); selected = (selected + 1) % Math.max(visible.length, 1); renderPalette(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); selected = (selected - 1 + visible.length) % Math.max(visible.length, 1); renderPalette(); }
    if (e.key === 'Enter' && visible[selected]) runCommand(visible[selected]);
});
palette.addEventListener('click', e => { if (e.target === palette) closePalette(); });
document.getElementById('paletteBtn').addEventListener('click', openPalette);
document.addEventListener('keydown', e => {
    const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.classList.contains('open') ? closePalette() : openPalette(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); openPalette(); }
    else if (e.key === 'Escape' && palette.classList.contains('open')) closePalette();
});


// ===================================
// Image fallback: if a project image is missing, show a designed gradient cover
// ===================================
document.querySelectorAll('.project-image img').forEach(img => {
    const mark = () => {
        img.classList.add('broken');
        img.style.display = 'none';
        img.parentElement.classList.add('fallback');
        img.parentElement.dataset.label = img.alt;
    };
    if (img.complete && img.naturalWidth === 0) mark();
    else img.addEventListener('error', mark);
});
