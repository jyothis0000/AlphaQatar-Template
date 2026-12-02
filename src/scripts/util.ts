// Shared math + a single rAF loop that every scroll-driven effect hooks into.
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a)); // works with a > b
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
export const easeIn = (t: number) => t * t * t;
export const easeSine = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

export const phoneMQ = matchMedia('(max-width: 809.98px)');
export const isPhone = () => phoneMQ.matches;
export const isTouch = matchMedia('(hover: none)').matches;

/** framer-motion useScroll offsets ["start S", "end E"] (S/E as viewport fractions). */
export const progressStartEnd = (r: DOMRect, S: number, E: number, vh = innerHeight) =>
  clamp01((S * vh - r.top) / (r.height + (S - E) * vh));

type Tick = (dt: number, now: number) => void;
const ticks = new Set<Tick>();
export const onFrame = (fn: Tick) => (ticks.add(fn), () => ticks.delete(fn));

let last = performance.now();
const loop = (now: number) => {
  const dt = Math.min(0.064, (now - last) / 1000);
  last = now;
  ticks.forEach((fn) => fn(dt, now));
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);

/** Run `fn` every frame only while `el` is near the viewport. */
export function whileVisible(el: Element, fn: Tick, rootMargin = '25% 0px 25% 0px') {
  let off: (() => void) | null = null;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !off) off = onFrame(fn);
    else if (!e.isIntersecting && off) (off(), (off = null));
  }, { rootMargin }).observe(el);
  fn(0, performance.now());
}

/** Critically-ish damped spring (semi-implicit Euler, 240Hz substeps). */
export function spring(stiffness: number, damping: number, mass: number) {
  const s = { v: 0, vel: 0, t: 0 };
  return Object.assign(s, {
    step(dt: number) {
      for (let h = dt; h > 0; h -= 1 / 240) {
        const d = Math.min(h, 1 / 240);
        s.vel += ((-stiffness * (s.v - s.t) - damping * s.vel) / mass) * d;
        s.v += s.vel * d;
      }
    },
  });
}
