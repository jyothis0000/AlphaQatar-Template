import { clamp01, isPhone, onFrame, whileVisible } from './util';
import { initLenis, initVideoGrow, initParallax, initTickers, initNavFade } from './media';
import { initReveal, initMask } from './text';
import { initTunnel } from './tunnel';
import { initCursor } from './cursor';

const root = document.documentElement;

/* ---------- Hero Text Animation: letters rise, then V1 → V2 → V3 with FLIP layout moves ---------- */
function initHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return;
  const words = [...hero.querySelectorAll<HTMLElement>('.hero-word')];
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));
  const setVariant = (v: string) => {
    const before = words.map((w) => w.getBoundingClientRect());
    hero.dataset.v = v;
    words.forEach((w, i) => {
      const a = w.getBoundingClientRect(), b = before[i];
      w.style.transition = 'none';
      w.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px)`;
    });
    hero.offsetWidth; // flush
    words.forEach((w) => { w.style.transition = 'transform 1.6s cubic-bezier(.8,0,0,1)'; w.style.transform = ''; });
    if (v === '3') hero.querySelector('.hero-tagline .mtr')?.classList.add('is-in');
  };
  const phone = isPhone();
  setTimeout(() => setVariant('2'), phone ? 1900 : 1500);
  setTimeout(() => setVariant('3'), phone ? 3300 : 2900);
  // Container parallax speed 80 → moves down at 0.2 × scroll.
  whileVisible(hero, () => { hero.style.translate = `0 ${scrollY * 0.2}px`; }, '0px');
}

/* ---------- Variant triggers (switch when the 1px trigger passes mid-viewport) ---------- */
function initTriggers() {
  const nav = document.querySelector<HTMLElement>('.nav-bar')!;
  const logoT = document.getElementById('logotrigger')!, colorT = document.getElementById('colortrigger')!;
  const foot = document.querySelector<HTMLElement>('.footer-wrap');
  let last = '';
  onFrame(() => {
    const mid = innerHeight * 0.5 + 1;
    // Header slides away once the footer reaches mid-screen.
    nav.classList.toggle('is-hidden', !!foot && foot.getBoundingClientRect().top < mid);
    const light = colorT.getBoundingClientRect().top <= mid;
    const state = light ? 'dark' : logoT.getBoundingClientRect().top <= mid ? 'on' : 'off';
    if (state === last) return;
    last = state;
    nav.dataset.state = state;
    root.classList.toggle('is-light', light);
  });
}

/* ---------- Framer appear effects: opacity 0 → 1 once the element is in view ---------- */
function initAppear() {
  document.querySelectorAll<HTMLElement>('[data-appear]').forEach((el) => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      el.classList.add('is-in');
    }, { threshold: +(el.dataset.thr ?? 0) });
    io.observe(el);
  });
}

/* ---------- Philosophy boxes 2/3 rise 100/200px → 0 while the section scrolls in (onScrollTarget) ---------- */
function initPhilosophy() {
  const sec = document.querySelector<HTMLElement>('[data-philo]');
  if (!sec) return;
  const boxes = [...sec.querySelectorAll<HTMLElement>('.box')];
  whileVisible(sec, () => {
    if (isPhone()) return boxes.forEach((b) => (b.style.translate = ''));
    const start = sec.offsetTop - 1 - innerHeight; // threshold 1
    const q = clamp01((scrollY - start) / sec.offsetHeight);
    boxes.forEach((b, i) => (b.style.translate = i ? `0 ${i * 100 * (1 - q)}px` : ''));
  });
}

/* ---------- Footer curtain: slides down from -210px (phone -80) and fades .1 → 1 ---------- */
function initFooter() {
  const f = document.querySelector<HTMLElement>('[data-footer]');
  if (!f) return;
  whileVisible(f.parentElement!, () => {
    const r = f.parentElement!.getBoundingClientRect(), H = f.offsetHeight;
    const q = clamp01((innerHeight - r.top) / H);
    f.style.transform = `translateY(${(isPhone() ? -80 : -210) * (1 - q)}px)`;
    f.style.opacity = String(0.1 + 0.9 * q);
  });
}

/* ---------- Services: hovered row's photo follows the pointer with a little lag and tilt ---------- */
function initServicePreview() {
  const sec = document.querySelector<HTMLElement>('[data-svc]');
  const box = sec?.querySelector<HTMLElement>('.svc-preview');
  if (!sec || !box || !matchMedia('(pointer: fine)').matches) return;
  const imgs = [...box.querySelectorAll('img')];
  imgs.forEach((i) => (i.loading = 'eager')); // swap instantly on hover
  let tx = 0, ty = 0, x = 0, y = 0, on = false;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
  sec.querySelectorAll<HTMLElement>('.svc').forEach((row) => {
    row.addEventListener('pointerenter', (e) => {
      if (!on) { x = tx = e.clientX; y = ty = e.clientY; }
      on = true; box.classList.add('is-on');
      imgs.forEach((img, i) => img.classList.toggle('is-on', i === +row.dataset.i!));
    });
  });
  sec.querySelector('.svc-list')!.addEventListener('pointerleave', () => { on = false; box.classList.remove('is-on'); });
  whileVisible(sec, () => {
    const dx = tx - x; x += dx * 0.12; y += (ty - y) * 0.12;
    const w = box.offsetWidth, h = box.offsetHeight;
    box.style.transform = `translate3d(${x - w / 2}px, ${y - h / 2}px, 0) rotate(${Math.max(-8, Math.min(8, dx * 0.04))}deg)`;
  });
}

/* ---------- 3D tilt: card leans toward the pointer (max 7°), glare follows; eases back on leave ---------- */
function initTilt() {
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('is-tilt');
      card.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
      card.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
      card.style.setProperty('--gx', `${x * 100}%`);
      card.style.setProperty('--gy', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilt');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

/* ---------- Footer marquee: 1 copy per ~32s; hover eases it to a crawl ---------- */
function initFooterMarquee() {
  const box = document.querySelector<HTMLElement>('.f-logo');
  const track = box?.querySelector<HTMLElement>('.f-logo-track');
  if (!box || !track) return;
  let x = 0, v = 1, target = 1, last = performance.now();
  box.addEventListener('pointerenter', () => (target = 0.2));
  box.addEventListener('pointerleave', () => (target = 1));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  whileVisible(box, () => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (reduce) return;
    const copy = track.scrollWidth / 3; // three identical copies
    v += (target - v) * Math.min(1, dt * 4);
    x = (x + (copy / 32) * v * dt) % copy;
    track.style.transform = `translate3d(${-x}px,0,0)`;
  });
}

/* ---------- Mobile menu (Menu ↔ Close roll, links roll in, main fades) ---------- */
function initMobileMenu() {
  const btn = document.querySelector<HTMLElement>('.m-menu-btn')!;
  const overlay = document.getElementById('m-overlay')!;
  const main = document.getElementById('main')!;
  const set = (open: boolean) => {
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    main.inert = open;
    if (open) overlay.querySelector('a')?.focus({ preventScroll: true });
  };
  btn.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); } });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); btn.focus(); } });
  overlay.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) set(false); });
}

initLenis();
initVideoGrow();
initHero();
initTriggers();
initReveal();
initParallax();
initTunnel();
initTickers();
initMask();
// Review cards: Framer ticker FX, 40px/s leftwards over two copies.
// ponytail: drag-to-scrub on the cards skipped; add pointer drag if needed.
document.querySelectorAll<HTMLElement>('.cards-track').forEach((t) => {
  const set = () => t.style.setProperty('--dur', `${t.scrollWidth / 2 / 40}s`);
  set(); new ResizeObserver(set).observe(t);
});
initAppear();
initPhilosophy();
initFooter();
initFooterMarquee();
initServicePreview();
initTilt();
initNavFade();
initMobileMenu();
initCursor();
