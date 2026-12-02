import { clamp01, progressStartEnd, whileVisible } from './util';

/** DiagonalTextReveal: opacity 0.15 -> 1, each word offset by its diagonal position. */
export function initReveal() {
  document.querySelectorAll<HTMLElement>('[data-dtr]').forEach((root) => {
    const el = root.querySelector<HTMLElement>('.dtr-t')!;
    const words = [...el.querySelectorAll<HTMLElement>('.w')];
    const S = +root.dataset.start!, E = +root.dataset.end!;
    const win = 0.4, wx = 0.5, wy = 0.5; // revealSpread 40, direction 50 on every instance
    let diag = words.map((_, i) => i / words.length);
    const measure = () => {
      const c = el.getBoundingClientRect(), W = c.width || 1, H = c.height || 1;
      diag = words.map((w) => {
        const r = w.getBoundingClientRect();
        return wx * ((r.left - c.left + r.width / 2) / W) + wy * ((r.top - c.top + r.height / 2) / H);
      });
    };
    new ResizeObserver(measure).observe(el);
    measure();
    whileVisible(el, () => {
      const p = progressStartEnd(el.getBoundingClientRect(), S, E);
      words.forEach((w, i) => {
        const s = diag[i] * (1 - win);
        w.style.opacity = String(0.15 + 0.85 * clamp01((p - s) / win));
      });
    }, '10% 0px 10% 0px');
  });
}

/** MaskedTextReveal: words rise out of their masks once, when any part is in view. */
let io: IntersectionObserver | undefined;
export function observeMask(el: Element) {
  io ??= new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io!.unobserve(e.target);
      requestAnimationFrame(() => e.target.classList.add('is-in'));
    }
  }, { threshold: 0 });
  io.observe(el);
}
export function initMask() {
  document.querySelectorAll('[data-mtr]').forEach(observeMask);
}
