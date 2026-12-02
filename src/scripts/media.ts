import Lenis from 'lenis';
import { clamp01, isPhone, onFrame, whileVisible } from './util';
import { observeMask } from './text';

// Standard cubic-bezier solver (framer-motion easings).
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const A = (a: number, b: number) => 1 - 3 * b + 3 * a, B = (a: number, b: number) => 3 * b - 6 * a, C = (a: number) => 3 * a;
  const f = (t: number, a: number, b: number) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
  const d = (t: number, a: number, b: number) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
  return (x: number) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const e = f(t, x1, x2) - x, s = d(t, x1, x2); if (Math.abs(e) < 1e-6 || !s) break; t -= e / s; }
    return f(t, y1, y2);
  };
}

/* ---------- Lenis (SmoothScroll intensity 15 → 1.5s expo-out tween per wheel event) ---------- */
export function initLenis() {
  const lenis = new Lenis({ duration: 1.5, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  onFrame((_, now) => lenis.raf(now));
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || a.getAttribute('href') === '#') return;
    const t = document.querySelector<HTMLElement>(a.getAttribute('href')!);
    if (!t) return;
    e.preventDefault();
    lenis.scrollTo(t, { offset: -parseInt(getComputedStyle(t).scrollMarginTop || '0') });
  });
  // Mobile menu open → stop scrolling.
  new MutationObserver(() => (document.documentElement.classList.contains('menu-open') ? lenis.stop() : lenis.start()))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return lenis;
}

/* ---------- VideoGrow: hero mask grows from a point, then the film fades in ---------- */
export function initVideoGrow() {
  const wrap = document.querySelector<HTMLElement>('[data-vg]');
  if (!wrap) return;
  const mask = wrap.querySelector<HTMLElement>('.vg-mask')!;
  // Optional film: without data-src the mask reveals the poster image only.
  const video = wrap.dataset.src && !matchMedia('(prefers-reduced-motion: reduce)').matches ? wrap.querySelector('video') : null;
  const phone = isPhone();
  if (video) { video.src = phone ? wrap.dataset.srcPhone ?? wrap.dataset.src! : wrap.dataset.src!; video.load(); video.pause(); }
  const easeMask = bezier(0.8, 0, 0, 1), easeFade = bezier(0.45, 0, 0.55, 1);
  const D = 1.6, delay = phone ? 3.4 : 2.9, FD = 1.8, inset = 50, R0 = 2000;
  let w = 0, h = 0, started = false, inView = true;
  new ResizeObserver(([e]) => { w = e.contentRect.width; h = e.contentRect.height; }).observe(wrap);
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (!video) return;
    if (inView && started) video.play().catch(() => {}); else video.pause();
  }).observe(wrap);
  if (video) setTimeout(() => { started = true; video.currentTime = 0; if (inView) video.play().catch(() => {}); }, (delay - 0.5) * 1000);
  const t0 = performance.now();
  const off = onFrame((_, now) => {
    const t = (now - t0) / 1000;
    const p = easeMask(clamp01((t - delay) / D)), f = easeFade(clamp01((t - delay) / FD));
    const s = inset * (1 - p);
    let clip = 'inset(0% round 0px)';
    if (p < 1) {
      let r = R0 * (1 - p);
      if (w > 0 && h > 0) r = Math.min(r, (Math.min(w, h) * (1 - (2 * s) / 100)) / 2);
      clip = `inset(${s.toFixed(3)}% round ${Math.max(0, r).toFixed(2)}px)`;
    }
    mask.style.clipPath = clip;
    mask.style.opacity = String(f);
    if (p >= 1 && f >= 1) off();
  });

  // Footage dims and the hero grows slightly as the first big text scrolls in (Framer scroll-target FX).
  // Only the footage fades: the ALPHA / GROUP lettering stays solid so it reads when scrolling back up.
  const hero = wrap.closest<HTMLElement>('.hero')!;
  whileVisible(hero, () => {
    const q = clamp01(-hero.getBoundingClientRect().top / innerHeight);
    wrap.style.opacity = String(1 - 0.6 * q);
    hero.style.transform = q ? `scale(${1 + 0.03 * q})` : '';
  }, '0px');
}

/* ---------- Squircle path (Figma corner smoothing), verbatim port ---------- */
const rad = (d: number) => (d * Math.PI) / 180;
function squirclePath(w: number, h: number, radius: number, smoothing: number) {
  const budget = Math.min(w, h) / 2, R = Math.min(radius, budget);
  if (R <= 0) return '';
  let p = (1 + smoothing) * R;
  const arcMeasure = 90 * (1 - smoothing), arc = Math.sin(rad(arcMeasure / 2)) * R * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2, p3p4 = R * Math.tan(rad(alpha / 2)), beta = 45 * smoothing;
  const c = p3p4 * Math.cos(rad(beta)), d = c * Math.tan(rad(beta));
  let b = (p - arc - c - d) / 3, a = 2 * b;
  if (p > budget) { const max = budget - d - arc - c, minA = max / 6; b = Math.min(b, max - minA); a = max - b; p = Math.min(p, budget); }
  const f = (n: number) => (Math.round(n * 100) / 100).toString();
  return `path("M ${f(w - p)} 0 c ${f(a)} 0 ${f(a + b)} 0 ${f(a + b + c)} ${f(d)} a ${f(R)} ${f(R)} 0 0 1 ${f(arc)} ${f(arc)} c ${f(d)} ${f(c)} ${f(d)} ${f(b + c)} ${f(d)} ${f(a + b + c)} ` +
    `L ${f(w)} ${f(h - p)} c 0 ${f(a)} 0 ${f(a + b)} ${f(-d)} ${f(a + b + c)} a ${f(R)} ${f(R)} 0 0 1 ${f(-arc)} ${f(arc)} c ${f(-c)} ${f(d)} ${f(-(b + c))} ${f(d)} ${f(-(a + b + c))} ${f(d)} ` +
    `L ${f(p)} ${f(h)} c ${f(-a)} 0 ${f(-(a + b))} 0 ${f(-(a + b + c))} ${f(-d)} a ${f(R)} ${f(R)} 0 0 1 ${f(-arc)} ${f(-arc)} c ${f(-d)} ${f(-c)} ${f(-d)} ${f(-(b + c))} ${f(-d)} ${f(-(a + b + c))} ` +
    `L 0 ${f(p)} c 0 ${f(-a)} 0 ${f(-(a + b))} ${f(d)} ${f(-(a + b + c))} a ${f(R)} ${f(R)} 0 0 1 ${f(arc)} ${f(-arc)} c ${f(c)} ${f(-d)} ${f(b + c)} ${f(-d)} ${f(a + b + c)} ${f(-d)} Z")`;
}

/**
 * ParallaxImage + ScrollRadius.
 * [data-pi] = frame (overflow hidden), with data-i (intensity %), data-mode "scale" (withScrollSquircle, wrapper
 * scales .5→1, phone data-s0) or "scroll" (withScrollSquircleScroll). The scaled element is the parent [data-pi-wrap].
 */
export function initParallax() {
  document.querySelectorAll<HTMLElement>('[data-pi]').forEach((frame) => {
    const move = frame.firstElementChild as HTMLElement;
    const I = +frame.dataset.i!, byScroll = frame.dataset.mode === 'scroll', plain = frame.dataset.mode === 'plain';
    const dir = 'rev' in frame.dataset ? -1 : 1;
    const el = (byScroll ? frame : frame.closest<HTMLElement>('[data-pi-wrap]')) ?? frame;
    let lastClip = '';
    whileVisible(frame, () => {
      const vh = innerHeight, phone = isPhone();
      // Wrapper scale (Framer onInView FX): .5 → 1 while the container rises from the bottom edge to the top.
      let s = 1;
      if (!byScroll && !plain) {
        const H = el.offsetHeight, r = el.getBoundingClientRect(), top = r.top + r.height / 2 - H / 2;
        const S0 = phone ? +(frame.dataset.s0 ?? 0.9) : 0.5;
        s = S0 + (1 - S0) * clamp01((vh - top) / H);
        el.style.transform = s >= 1 ? 'none' : `scale(${s.toFixed(4)})`;
      }
      // Parallax translate (offset "start end" → "end start"), using the un-scaled layout box.
      const fh = frame.offsetHeight, fr = frame.getBoundingClientRect(), ftop = fr.top + fr.height / 2 - fh / 2;
      const p = clamp01((vh - ftop) / (vh + fh));
      move.style.transform = `translateY(${(dir * (-I + 2 * I * p)).toFixed(3)}%)`;
      if (plain) return;
      // Squircle corners.
      let q: number;
      if (phone) { const H = el.offsetHeight, r = el.getBoundingClientRect(); q = clamp01((vh - (r.top + r.height / 2 - H / 2)) / Math.max(1, H)); }
      else if (byScroll) { const H = el.offsetHeight, r = el.getBoundingClientRect(); q = clamp01((vh - (r.top + r.height / 2 - H / 2)) / (vh * 0.5)); }
      else q = clamp01((s - 0.5) / 0.5);
      const done = phone || byScroll ? q >= 1 : s >= 1 - 0.004;
      let css = done ? 0 : 2000 * (1 - q);
      if (css < 0.05) css = 0;
      const tw = frame.offsetWidth, th = frame.offsetHeight;
      if (css > 0) {
        css = css / Math.max(s, 0.05);
        css = Math.min(css, (Math.min(tw, th) / 2) * 0.8 * (phone ? 0.5 : 1)) * (1 - q);
        if (css < 0.05) css = 0;
        if (css > 0) { const sp = Math.max(s, 0.05); css = Math.max(0.25, Math.round(css * sp * 4) / 4) / sp; }
      }
      const clip = css ? squirclePath(tw, th, css, 0.8) : '';
      if (clip !== lastClip) { frame.style.clipPath = clip; lastClip = clip; }
    }, '20% 0px 20% 0px');
  });
}

/* ---------- TickerScroll: moves only while the page scrolls (desktop), constant drift on mobile UAs ---------- */
export function initTickers() {
  const isDesktop = !/Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(navigator.userAgent);
  document.querySelectorAll<HTMLElement>('[data-ticker]').forEach((root) => {
    const ul = root.querySelector('ul')!;
    const tpl = ul.firstElementChild as HTMLElement;
    const speed = 0.2, sign = -1; // direction "right"
    let L = 0;
    const build = () => {
      ul.querySelectorAll('[data-copy]').forEach((n) => n.remove());
      const one = tpl.offsetWidth + parseFloat(getComputedStyle(ul).columnGap || '0');
      const n = Math.min(100, Math.round((root.offsetWidth / one) * 2) + 1);
      for (let i = 0; i < n; i++) {
        const c = tpl.cloneNode(true) as HTMLElement; c.dataset.copy = ''; c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('.mtr').forEach((m) => { m.classList.remove('is-in'); observeMask(m); });
        ul.append(c);
      }
      L = (ul.children[1] as HTMLElement).offsetLeft - tpl.offsetLeft;
    };
    build();
    new ResizeObserver(build).observe(root);
    let last = scrollY, target = 0, cur = 0;
    whileVisible(root, () => {
      const d = isDesktop ? scrollY - last : 0; last = scrollY;
      target += sign * d * speed; if (!isDesktop) target += sign * speed;
      cur += (target - cur) * 0.1;
      if (cur < 0) { cur += L; target += L; } else if (cur >= L) { cur -= L; target -= L; }
      ul.style.transform = `translateX(${-cur}px)`;
    });
    root.style.opacity = '1';
  });
}

/* ---------- Fade under navbar: blocks passing under the nav dim to 60% ---------- */
export function initNavFade() {
  const blocks = [...document.querySelectorAll<HTMLElement>('[data-navfade]')];
  onFrame(() => {
    const nav = document.querySelector<HTMLElement>('.nav-bar');
    const navBottom = nav ? nav.getBoundingClientRect().bottom : 80;
    for (const b of blocks) {
      const r = b.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight) continue;
      const q = Math.round(clamp01((navBottom - r.top) / r.height) * 1000) / 1000;
      b.style.opacity = q ? String(1 - 0.4 * q) : '';
    }
  });
}
