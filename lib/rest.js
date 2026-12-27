// While the menu covers everything, whatever moves behind it may rest: no new frames are handed out until it starts to leave.
let held = null, raf, caf, n = 0, films = []; const real = new Map();
export function rest() {
  if (held) return; held = new Map();
  if (!raf) { raf = window.requestAnimationFrame.bind(window); caf = window.cancelAnimationFrame.bind(window); window.cancelAnimationFrame = (id) => { if (id < 0) { held?.delete(id); if (real.has(id)) { caf(real.get(id)); real.delete(id); } } else caf(id); }; }
  window.requestAnimationFrame = (f) => { const id = --n; held.set(id, f); return id; };
  films = [...document.querySelectorAll("video")].filter((v) => !v.paused); films.forEach((v) => v.pause());
}
export function wake() {
  if (!held) return; const h = held; held = null; window.requestAnimationFrame = raf;
  for (const [id, f] of h) real.set(id, raf((t) => { real.delete(id); f(t); }));
  films.forEach((v) => v.isConnected && v.play().catch(() => {})); films = [];
}
/** a frame that comes even while everything else rests */
export const always = (f) => (raf || window.requestAnimationFrame)(f);
