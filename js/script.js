const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const box = document.getElementById('name');

// Name written in chalk particles; the pointer brushes them away
async function chalk() {
  if (!window.THREE || still) return;
  await document.fonts.load('800 100px "Bricolage Grotesque"').catch(() => {});
  const canvas = box.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true});
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1);
  const mouse = {x: -999, y: -999};
  let points, home;
  function build() {
    const w = box.clientWidth, h = box.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    Object.assign(camera, {right: w, bottom: h});
    camera.updateProjectionMatrix();
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    const f = Math.min(w / 6.6, h / 2.3);
    g.font = `800 ${f}px "Bricolage Grotesque", sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('Ankita', w / 2, h / 2 - f * .55);
    g.fillText('Markhedkar', w / 2, h / 2 + f * .55);
    const data = g.getImageData(0, 0, w, h).data, pts = [];
    const step = w < 600 ? 3 : 4;
    for (let y = 0; y < h; y += step)
      for (let x = 0; x < w; x += step)
        if (data[(y * w + x) * 4 + 3] > 128) pts.push(x + Math.random(), y + Math.random(), 0);
    home = Float32Array.from(pts);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(home.map((v, i) => i % 3 === 2 ? 0 : Math.random() * (i % 3 ? h : w)), 3));
    if (points) { scene.remove(points); points.geometry.dispose(); }
    points = new THREE.Points(geo, new THREE.PointsMaterial({color: 0xf3f0e4, size: (step - 1) * renderer.getPixelRatio(), side: THREE.DoubleSide}));
    points.frustumCulled = false;
    scene.add(points);
  }
  build();
  box.querySelector('h1').style.opacity = 0;
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; build(); } });
  box.addEventListener('pointermove', e => {
    const r = box.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  box.addEventListener('pointerleave', () => mouse.x = mouse.y = -999);
  renderer.setAnimationLoop(() => {
    const a = points.geometry.attributes.position, p = a.array;
    for (let i = 0; i < p.length; i += 3) {
      const dx = p[i] - mouse.x, dy = p[i + 1] - mouse.y, d = Math.hypot(dx, dy);
      if (d < 70 && d > 0) { p[i] += dx / d * 9; p[i + 1] += dy / d * 9; }
      p[i] += (home[i] - p[i]) * .07;
      p[i + 1] += (home[i + 1] - p[i + 1]) * .07;
    }
    a.needsUpdate = true;
    // projection is y-down, so draw both faces
    renderer.render(scene, camera);
  });
}
chalk().catch(e => console.warn('3D not available', e));

if (window.gsap && window.ScrollTrigger && !still) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.to('#bar', {scaleX: 1, ease: 'none', scrollTrigger: {start: 0, end: 'max', scrub: true}});
  document.querySelectorAll('.doodle').forEach(d => gsap.to(d, {y: +d.dataset.speed, ease: 'none',
    scrollTrigger: {trigger: 'header', start: 'top top', end: 'bottom top', scrub: true}}));

  // Experience scrolls sideways while the section stays pinned
  gsap.matchMedia().add('(min-width: 800px) and (min-height: 600px)', () => {
    const list = document.querySelector('.list');
    list.style.overflow = 'visible';
    const dist = () => Math.max(0, list.scrollWidth - list.clientWidth);
    gsap.to(list, {x: () => -dist(), ease: 'none', scrollTrigger: {
      trigger: '#experience', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true}});
    return () => list.style.overflow = '';
  });
  document.querySelectorAll('#skills .card').forEach(el => gsap.from(el, {
    y: 50, opacity: 0, duration: .7, scrollTrigger: {trigger: el, start: 'top 92%', once: true}}));
}

// Projects: filter, preview popup, tilt and cursor bubble
const cards = [...document.querySelectorAll('#work .card')];
const view = document.getElementById('view');
const dot = document.getElementById('dot');
let current;

document.querySelector('.tabs').addEventListener('click', e => {
  const tab = e.target.closest('button');
  if (!tab) return;
  e.currentTarget.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === tab));
  cards.forEach(c => c.hidden = tab.dataset.f !== 'all' && c.dataset.cat !== tab.dataset.f);
  if (window.gsap && !still) gsap.fromTo(cards.filter(c => !c.hidden),
    {opacity: 0, scale: .85}, {opacity: 1, scale: 1, stagger: .06});
  if (window.ScrollTrigger) ScrollTrigger.refresh();
});

function show(card) {
  current = card;
  dot.classList.remove('on');
  view.querySelector('.shot').innerHTML = card.querySelector('.shot').innerHTML;
  view.querySelector('h3').textContent = card.querySelector('h3').textContent;
  view.querySelector('p').textContent = card.querySelector('p').textContent;
  const link = card.querySelector('a, small');
  view.querySelector('.act span').replaceChildren(link.cloneNode(true));
  if (!view.open) view.showModal();
}
function step(n) {
  const list = cards.filter(c => !c.hidden);
  show(list[(list.indexOf(current) + n + list.length) % list.length]);
}
view.querySelector('.x').onclick = () => view.close();
view.querySelectorAll('[data-step]').forEach(b => b.onclick = () => step(+b.dataset.step));
view.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});

const fine = matchMedia('(pointer: fine)').matches && !still;
cards.forEach(card => {
  const shot = card.querySelector('.shot');
  shot.onclick = () => show(card);
  if (!fine) return;
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty('--mx', x + 'px');
    card.style.setProperty('--my', y + 'px');
    card.style.translate = '0 -6px';
    card.style.rotate = `${.5 - y / r.height} ${x / r.width - .5} 0 7deg`;
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
    dot.classList.toggle('on', shot.contains(e.target));
  });
  card.addEventListener('pointerleave', () => {
    card.style.translate = card.style.rotate = '';
    dot.classList.remove('on');
  });
});

// Count-up numbers
if (!still) {
  const seen = new IntersectionObserver(list => list.forEach(({isIntersecting, target}) => {
    if (!isIntersecting) return;
    seen.unobserve(target);
    const start = performance.now();
    requestAnimationFrame(function tick(now) {
      const p = Math.max(0, Math.min((now - start) / 1200, 1));
      target.textContent = Math.round(p * target.dataset.n);
      if (p < 1) requestAnimationFrame(tick);
    });
  }));
  document.querySelectorAll('[data-n]').forEach(n => seen.observe(n));
}

// Education flip cards (tap or keyboard)
document.querySelectorAll('.flip').forEach(f => f.onclick = () =>
  f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true'));

// Contact: copy email, and write a message in the visitor's email app
const note = document.getElementById('note');
document.querySelector('[data-copy]').onclick = async e => {
  const mail = e.currentTarget.dataset.copy;
  try {
    await navigator.clipboard.writeText(mail);
    note.textContent = 'Email address copied';
  } catch {
    note.textContent = 'Could not copy. Email: ' + mail;
  }
};
document.getElementById('mail').onsubmit = e => {
  e.preventDefault();
  const data = new FormData(e.target);
  location.href = 'mailto:ankitamarkhedkar@gmail.com?subject=' +
    encodeURIComponent('Portfolio message from ' + data.get('who')) +
    '&body=' + encodeURIComponent(data.get('msg'));
};
