import { clamp01, range, lerp, easeOut, easeIn, easeSine, isPhone, onFrame, spring } from './util';

// Constants straight from TunnelTextSection.js
const FOCAL = 0.8, STEER = 9;
const project = (z: number, c: number) => { const d = z - c; return d > 0.05 ? FOCAL / d : 0; };

export function initTunnel() {
  const section = document.querySelector<HTMLElement>('[data-tunnel]');
  if (!section) return;
  const stage = section.querySelector<HTMLElement>('.tunnel-stage')!;
  const shots = [...section.querySelectorAll<HTMLElement>('.shot')].map((el) => ({ el, L: el.dataset.l!.split(',').map(Number) }));
  const words = [...section.querySelectorAll<HTMLElement>('.tw')];
  const logo = section.querySelector<HTMLElement>('.tunnel-logo')!;
  const svg = logo.querySelector('svg')!;

  const sx = spring(90, 20, 0.6), sy = spring(90, 20, 0.6);
  let active = false, W = 0, H = 0;

  new ResizeObserver(() => { const r = svg.getBoundingClientRect(); W = r.width; H = r.height; }).observe(svg);
  new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    stage.style.visibility = active ? 'visible' : 'hidden';
  }, { rootMargin: '25% 0px 25% 0px' }).observe(section);

  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !active) return;
    sx.t = (e.clientX / innerWidth) * 2 - 1;
    sy.t = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  onFrame((dt) => {
    if (!active) return;
    sx.step(dt); sy.step(dt);
    const r = section.getBoundingClientRect(), vh = innerHeight, phone = isPhone();
    const p = phone ? clamp01((0.5 * vh - r.top) / (r.height - 0.5 * vh)) : clamp01(-r.top / (r.height - vh));
    const enter = clamp01((vh - r.top) / vh);
    const t = range(p, 0, 0.92), walk = t * 0.85 + easeSine(t) * 0.15;
    const cam = lerp(-1.2, 5.65, walk) + (1 - easeOut(enter)) * -1.5;

    shots.forEach(({ el, L }, i) => {
      const z = 1 + i * 0.95, a = i * 0.014, h = 0.8 + i * 0.012;
      const k = easeSine(range(p, a, a + 0.16)) * (1 - easeIn(range(p, h, h + 0.1)));
      const s = project(z + (1 - k) * 1.6, cam), d = z - cam;
      const x = (L[0] - sx.v * STEER) * s, y = (L[1] * 1.6 - sy.v * STEER) * s;
      const rot = L[2] * (1 + (1 - range(d, 0.4, 3)) * 1.5);
      const op = range(d, 6.5, 5.3) * (1 - range(d, 0.75, 0.42)) * lerp(1, 0.35, range(d, 1.2, 5.7)) * k;
      el.style.transform = `translateX(${x}vw) translateY(${y}vh) scale(${s}) rotate(${rot}deg)`;
      el.style.opacity = String(op);
      el.style.visibility = op < 0.005 ? 'hidden' : 'visible';
    });

    words.forEach((el, i) => {
      const a = 0.04 + i * 0.035, o = 0.84 + i * 0.02;
      const inT = easeOut(range(p, a, a + 0.14)), outT = easeIn(range(p, o, o + 0.08));
      el.style.transform = `translateY(${(1 - inT) * 115 - outT * 115}%) rotate(${(1 - inT) * 8 - outT * 8}deg)`;
    });

    // "A" outline: grows 0.6x -> 18x by animating the viewBox so the 1px stroke stays crisp.
    const ls = 0.6 * Math.pow(30, easeIn(p) * 0.6 + p * 0.4);
    logo.style.opacity = String(0.2 * easeSine(range(p, 0.15, 0.65)) * (1 - easeIn(range(p, 0.84, 0.97))));
    logo.style.transform = `translate(${-sx.v * STEER * 0.35}vw, ${-sy.v * STEER * 0.35}vh)`;
    if (W && H) {
      const size = phone ? 26 : 36, u = 2000 / ((size / 100) * H * ls);
      svg.setAttribute('viewBox', `${(706.5 - (W / 2) * u).toFixed(3)} ${(1000 - (H / 2) * u).toFixed(3)} ${(W * u).toFixed(3)} ${(H * u).toFixed(3)}`);
      logo.style.visibility = 'visible';
    }
  });
}
