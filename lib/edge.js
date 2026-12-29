/* The flowing light on the edge of every button, the music button too.
   A plain turning gradient races round the ends of a long button and crawls along its sides. So the edge is measured out in equal steps and
   each step gets its own colour: the light moves at one pace all the way round, on any shape. The glow is cut to the button's own outline. */
const FLOW = [ // round the edge once: the bright head of the light, cyan, violet, and back
  [0, 255, 255, 255, 1], [0.05, 176, 243, 255, 1], [0.15, 0, 210, 255, 1], [0.32, 74, 140, 255, 0.72], [0.50, 176, 38, 255, 0.95], [0.66, 126, 74, 255, 0.62], [0.82, 40, 170, 255, 0.55], [0.94, 120, 228, 255, 0.92],
];
const tone = (s) => { s -= Math.floor(s); let i = FLOW.length - 1; while (FLOW[i][0] > s) i--; const a = FLOW[i], b = FLOW[(i + 1) % FLOW.length], k = (s - a[0]) / ((b[0] || 1) - a[0]), m = (j) => a[j] + (b[j] - a[j]) * k; return `rgba(${m(1) | 0},${m(2) | 0},${m(3) | 0},${m(4).toFixed(2)})`; };

const knots = (w, h) => {
  const r = Math.min(w, h) / 2, L = Math.max(0, w - h), arc = Math.PI * r, P = 2 * (L + arc), n = L < 2 ? 20 : 40, out = [];
  for (let i = 0; i < n; i++) {
    let s = (i / n) * P + L / 2, x, y; if (s >= P) s -= P; // i = 0 is the middle of the top side
    if (s < L) { x = -L / 2 + s; y = -r; } else if ((s -= L) < arc) { x = L / 2 + Math.sin(s / r) * r; y = -Math.cos(s / r) * r; } else if ((s -= arc) < L) { x = L / 2 - s; y = r; } else { s -= L; x = -L / 2 - Math.sin(s / r) * r; y = Math.cos(s / r) * r; }
    out.push([((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360, i / n]);
  }
  return out.sort((a, b) => a[0] - b[0]);
};
const svg = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>`)}")`;
const line = (x, w, h, t, o = 1) => `<rect x="${x}" y="${x}" width="${w}" height="${h}" rx="${h / 2}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="${t}"/>`;
const LINE = 2, OUT = 12; // how thick the light is, and how far its glow reaches (globals.css has the same 12px)
const fit = (el, w, h) => {
  el.style.setProperty("--cut", svg(w, h, line(LINE / 2, w - LINE, h - LINE, LINE)));
  let glow = ""; for (let d = 0.5; d < OUT; d++) glow += line(OUT - d, w + d * 2, h + d * 2, 1.15, (0.62 * Math.pow(1 - d / OUT, 2.4)).toFixed(3));
  el.style.setProperty("--halo", svg(w + OUT * 2, h + OUT * 2, glow));
  return { el, w, h, k: knots(w, h) };
};
const paint = ({ el, k }, t) => { const c = k.map(([d, s]) => [d, tone(s - t)]), seam = tone(k[0][1] - t); el.style.setProperty("--flow", `conic-gradient(${seam},${c.map(([d, v]) => `${v} ${d.toFixed(1)}deg`).join(",")},${seam})`); };

/** Lights every button on the page, only while it can be seen. Returns the way to stop. */
export function edges() {
  const known = new WeakMap(), calm = matchMedia("(prefers-reduced-motion:reduce)").matches, slow = matchMedia("(pointer:coarse)").matches ? 30 : 15; let lit = [], raf = 0, last = 0;
  const look = () => {
    lit = [];
    for (const el of document.querySelectorAll(".glass-btn-sound-styled,.sound-toggle-wrap,#tunnel .round,#folio .grip")) {
      const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) continue;
      if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true })) continue;
      const r = el.getBoundingClientRect(); if (r.bottom < -20 || r.top > innerHeight + 20) continue;
      let b = known.get(el); if (!b || b.w !== w || b.h !== h) { b = fit(el, w, h); known.set(el, b); paint(b, 0); } lit.push(b);
    }
    if (lit.length && !raf && !calm) raf = requestAnimationFrame(run);
  };
  const run = (n) => { raf = lit.length && !document.hidden ? requestAnimationFrame(run) : 0; if (n - last < slow) return; last = n; for (const b of lit) paint(b, n / 5200); };
  const timer = setInterval(look, 350); look(); addEventListener("resize", look);
  return () => { clearInterval(timer); cancelAnimationFrame(raf); removeEventListener("resize", look); };
}
