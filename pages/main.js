// Navbar au scroll
const nav = document.getElementById('navbar');
const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 20);
window.addEventListener('scroll', onScroll);
onScroll();

// Animations gauche / droite
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('active'); });
}, { threshold: 0.12 });
document.querySelectorAll('.slide-left, .slide-right, .pop').forEach(el => io.observe(el));

// Slider (pages Supercar & VMS)
const slider = document.getElementById('cardsSlider');
if (slider) {
  const nextBtn = document.querySelector('.next-btn');
  const prevBtn = document.querySelector('.prev-btn');
  let currentIndex = 0;

  const visible = () => window.innerWidth > 1100 ? 3 : window.innerWidth > 768 ? 2 : 1;
  const update = () => {
    const card = slider.querySelector('.info-card');
    const gap = parseFloat(getComputedStyle(slider).gap);
    slider.style.transform = `translateX(-${currentIndex * (card.offsetWidth + gap)}px)`;
  };

  nextBtn.addEventListener('click', () => {
    currentIndex = currentIndex >= slider.children.length - visible() ? 0 : currentIndex + 1;
    update();
  });
  prevBtn.addEventListener('click', () => {
    currentIndex = currentIndex <= 0 ? slider.children.length - visible() : currentIndex - 1;
    update();
  });
  window.addEventListener('resize', () => { currentIndex = 0; update(); });
  update();
}

// Menu mobile (burger)
const toggle = document.getElementById('navToggle');
if (toggle && nav) {
  const setOpen = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) setOpen(false); });
}

// Compteur animé (âge)
const co = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.count, t0 = performance.now() + 350;
    const tick = (now) => {
      const p = Math.min(Math.max((now - t0) / 1300, 0), 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    co.unobserve(el);
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach(el => co.observe(el));

// Carousel projets : 3 visibles, flèches, animation "cascade 3D"
const pGrid = document.getElementById('projGrid');
if (pGrid) {
  const nodes = [...pGrid.children], n = nodes.length;
  const dots = document.getElementById('projDots');
  nodes.forEach(() => dots.appendChild(document.createElement('span')));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let start = 0, busy = false;
  const vis = () => Math.min(n, window.innerWidth > 900 ? 3 : window.innerWidth > 600 ? 2 : 1);
  const show = () => {
    pGrid.replaceChildren(...Array.from({ length: vis() }, (_, i) => nodes[(start + i) % n]));
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === start));
  };
  const T = (r, y, s) => `perspective(1000px) rotateY(${r}deg) translateY(${y}px) scale(${s})`;

  const go = async (dir) => {
    if (busy || n <= vis()) return;
    if (reduce) { start = (start + dir + n) % n; show(); return; }
    busy = true;
    const outs = [...pGrid.children];
    const anims = outs.map((el, i) => el.animate(
      [{ transform: T(0, 0, 1), opacity: 1 }, { transform: T(-80 * dir, 24, .88), opacity: 0 }],
      { duration: 380, delay: (dir > 0 ? i : outs.length - 1 - i) * 90, easing: 'cubic-bezier(.55,0,.85,.35)', fill: 'forwards' }
    ));
    await Promise.all(anims.map(a => a.finished));
    anims.forEach(a => a.cancel());
    start = (start + dir + n) % n;
    show();
    const ins = [...pGrid.children];
    await Promise.all(ins.map((el, i) => el.animate(
      [{ transform: T(80 * dir, 24, .88), opacity: 0 }, { transform: T(0, 0, 1), opacity: 1 }],
      { duration: 700, delay: (dir > 0 ? i : ins.length - 1 - i) * 90, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' }
    ).finished));
    busy = false;
  };

  document.getElementById('projNext').addEventListener('click', () => go(1));
  document.getElementById('projPrev').addEventListener('click', () => go(-1));
  let x0 = null;
  pGrid.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  pGrid.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    x0 = null;
  });
  window.addEventListener('resize', show);
  show();
}
