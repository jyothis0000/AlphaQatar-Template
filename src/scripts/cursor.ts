import { onFrame, spring } from './util';
import { bezier } from './media';

const CREAM = [247, 248, 249], DARK = [0, 28, 71]; // --cream / --ink
type Mode = 'hidden' | 'dot' | 'link' | 'label';

/** Port of Framer "MorphCursor" (dot 12 / link 46 / dark "Apartment Details" pill). */
export function initCursor() {
  if (!matchMedia('(pointer: fine)').matches) return;
  document.documentElement.classList.add('has-morph-cursor');

  const outer = document.createElement('div');
  outer.className = 'mc'; outer.setAttribute('aria-hidden', 'true');
  outer.innerHTML = `<div class="mc-shape"><span class="mc-row"><span class="rl mc-text"></span><span class="mc-arrow"><span>${arrow}${arrow}</span></span></span></div>`;
  document.body.append(outer);
  const shape = outer.firstElementChild as HTMLElement;
  const row = shape.firstElementChild as HTMLElement;
  const text = row.querySelector<HTMLElement>('.mc-text')!;

  const X = spring(1200, 41.4, 0.45), Y = spring(1200, 41.4, 0.45);
  const W = spring(300, 30, 0.9), H = spring(300, 30, 0.9), R = spring(300, 30, 0.9), S = spring(300, 30, 0.9), Cm = spring(300, 30, 0.9), A = spring(300, 30, 0.9);
  A.v = A.t = 1;
  W.v = W.t = H.v = H.t = 12; R.v = R.t = 6; S.v = S.t = 0.4;
  const easeOp = bezier(0.52, 0, 0, 1);
  let op = 0, opFrom = 0, opTo = 0, opT = 1;

  let mode: Mode = 'hidden', label = '', pressed = false, seen = false, lastX = 0, lastY = 0;
  let pending: { at: number; fn: () => void } | null = null, blendTimer = 0;
  let box = { w: 150, h: 30 };

  const measure = () => {
    const fk = Math.max(1, document.documentElement.clientWidth / 1600);
    box = { w: Math.ceil(row.offsetWidth) + 20 * fk, h: Math.max(Math.ceil(row.offsetHeight), 12) + 14 * fk };
  };
  const setLabel = (t: string) => {
    if (t === label) return;
    label = t;
    text.innerHTML = [...t].map((ch, i) => `<span class="rl-c" style="--i:${i}"><span class="ghost">${ch}</span><span class="a">${ch}</span><span class="b">${ch}</span></span>`).join('');
    measure();
  };
  setLabel('Apartment Details');
  document.fonts.ready.then(measure);

  const targets = (m: Mode) => {
    if (m === 'label') return { w: box.w, h: box.h, r: 2, c: 1, a: 1, o: 1, s: pressed ? 0.95 : 1 };
    if (m === 'link') return { w: 46, h: 46, r: 23, c: 0, a: 0.22, o: 1, s: pressed ? 0.85 : 1 };
    return { w: 12, h: 12, r: 6, c: 0, a: 1, o: m === 'hidden' ? 0 : 1, s: m === 'hidden' ? 0.4 : pressed ? 0.7 : 1 };
  };
  const apply = () => {
    const t = targets(mode);
    const go = () => {
      W.t = t.w; H.t = t.h; R.t = t.r; S.t = t.s; Cm.t = t.c; A.t = t.a;
      if (opTo !== t.o) { opFrom = op; opTo = t.o; opT = 0; }
    };
    // Non-label targets start 60ms late; the label pill reacts at once.
    if (mode === 'label') { pending = null; go(); } else pending = { at: performance.now() + 60, fn: go };
  };
  const setMode = (m: Mode, t?: string) => {
    if (m === 'label' && t) setLabel(t);
    if (m === mode) return;
    mode = m;
    clearTimeout(blendTimer);
    if (m === 'label') { row.style.visibility = 'visible'; outer.style.mixBlendMode = 'normal'; row.classList.add('is-rolled'); }
    else {
      row.classList.remove('is-rolled');
      blendTimer = window.setTimeout(() => { row.style.visibility = 'hidden'; outer.style.mixBlendMode = 'difference'; }, 380);
    }
    apply();
  };
  const decide = (el: Element | null) => {
    if (!el) return;
    const lab = el.closest<HTMLElement>('[data-cursor]');
    if (lab) return setMode('label', lab.dataset.cursor);
    setMode(el.closest('a, button, [role="button"], input, select, textarea, label, summary') ? 'link' : 'dot');
  };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if (!seen) { X.v = X.t = e.clientX; Y.v = Y.t = e.clientY; seen = true; }
    X.t = lastX = e.clientX; Y.t = lastY = e.clientY;
    decide(e.target as Element);
  }, { passive: true });
  let scrollQueued = false;
  addEventListener('scroll', () => {
    if (mode === 'hidden' || scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => { scrollQueued = false; decide(document.elementFromPoint(lastX, lastY)); });
  }, { capture: true, passive: true });
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) setMode('hidden'); });
  addEventListener('pointerdown', () => { pressed = true; apply(); });
  addEventListener('pointerup', () => { pressed = false; apply(); });

  onFrame((dt, now) => {
    if (pending && now >= pending.at) { pending.fn(); pending = null; }
    for (const s of [X, Y, W, H, R, S, Cm, A]) s.step(dt);
    if (opT < 1) { opT = Math.min(1, opT + dt / 0.35); op = opFrom + (opTo - opFrom) * easeOp(opT); }
    const c = Math.min(1, Math.max(0, Cm.v));
    const rgb = CREAM.map((v, i) => Math.round(v + (DARK[i] - v) * c)).join(' ');
    outer.style.transform = `translate(${X.v}px,${Y.v}px)`;
    shape.style.cssText = `width:${W.v}px;height:${H.v}px;border-radius:${R.v}px;opacity:${op};background-color:rgb(${rgb} / ${Math.min(1, Math.max(0, A.v)).toFixed(3)});transform:translate(-50%,-50%) scale(${S.v})`;
  });
}

const arrow = `<svg width="12" height="12" viewBox="0 0 12 12"><path d="M4 1V2H6.98C7.83 2 8.26 3.03 7.66 3.63L1 10.29L1.71 11L8.37 4.34C8.97 3.74 10 4.16 10 5.02V8H11V1H4Z" fill="currentColor"/></svg>`;
