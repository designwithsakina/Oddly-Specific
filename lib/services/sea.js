// The Services jellyfish and the silver school above her, alive instead of filmed.
// She is the same animal that leads you out of the tunnel. She drifts, pulses, and slips away from the cursor.
import * as THREE from "three";
import { Jellyfish } from "../tunnel/jelly.js";
import { School } from "./school.js";

export function sea(canvas, { lite, calm }) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  gl.setClearColor(0, 0); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.z = 10;
  const HH = Math.tan(Math.PI / 12) * 10, jelly = new Jellyfish(lite ? { tentacles: 34 } : {}), school = new School(lite ? 150 : 270); scene.add(jelly.group, school.mesh);
  jelly.rate = calm ? 0.5 : 1;
  const cur = { x: 99, y: 99, on: false, speed: 0 }, sc = {}, best = Math.min(devicePixelRatio || 1, lite ? 1.75 : 2);
  let W = 1, H = 1, dpr = best, base = 0.56, near = 0, last = 0, lift = 0;
  const size = () => { W = innerWidth; H = innerHeight; gl.setPixelRatio(dpr); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); base = W < 700 ? 0.46 : 0.56; const k = Math.max(1, W / H / (16 / 9)); school.mesh.scale.setScalar(k); school.k = k; cam.position.y = lift = W / H < 0.8 ? -0.78 : 0; jelly.home.rx = Math.min(W < 700 ? 0.3 : 0.62, HH * W / H * 0.42); };
  size();
  /* her round: down one row of cards, across the middle, up the other. a slow current helps her along */
  let route = null, stop = 0, held = 0; const tour = (dt) => { const h = jelly.home; if (!route) return; const [x, y] = route[stop % route.length], dx = x - jelly.pos.x, dy = y - jelly.pos.y, t = jelly.t + dt; h.x = x - Math.sin(t * 0.13) * h.rx; h.y = y - Math.sin(t * 0.19 + 1) * h.ry; jelly.vel.x += Math.max(-0.42, Math.min(0.42, dx * 0.6)) * dt; jelly.vel.y += Math.max(-0.22, Math.min(0.22, dy * 0.4)) * dt; held += dt; if ((Math.hypot(dx, dy) < 0.3 && held > 1.4) || held > 8) { stop++; held = 0; } };
  const step = (dt) => { tour(dt); near = Math.max(0, near - dt / 3.4); const n = near * near * (3 - 2 * near); jelly.scale = base * (1 + n * 0.85); cur.speed *= Math.exp(-dt * 5); jelly.update(dt, cur); sc.x = cur.x / school.k; sc.y = cur.y / school.k; sc.on = cur.on; sc.speed = cur.speed; school.update(dt * (calm ? 0.4 : 1), sc); };
  /* if a device cannot keep up, fewer pixels instead of fewer frames */
  let sum = 0, n = 0; const pace = (ms) => { if (ms > 200) return; sum += ms; if (++n < 90) return; const avg = sum / n; sum = n = 0; if (avg > 26 && dpr > 1) { dpr = Math.max(1, dpr * 0.8); size(); } };
  return {
    gl, jelly, size, step,
    /** she comes in close, as she was in the tunnel, and swims off to her place */
    arrive() { near = 1; },
    move(e) { const x = (e.clientX / W * 2 - 1) * HH * W / H, y = (1 - e.clientY / H * 2) * HH + lift, dt = Math.max(0.008, (e.timeStamp - last) / 1000); last = e.timeStamp; if (cur.on && dt < 0.2) cur.speed = Math.min(12, Math.max(cur.speed, Math.hypot(x - cur.x, y - cur.y) / dt)); cur.x = x; cur.y = y; cur.on = true; },
    tap(e) { this.move(e); if (Math.hypot(cur.x - jelly.pos.x, cur.y - jelly.pos.y + jelly.scale * 0.4) < jelly.scale * 1.7) jelly.startle(cur.x, cur.y); },
    away() { cur.on = false; },
    visit(px) { if (!px) { if (route) { route = null; stop = held = 0; jelly.home.x = 0; jelly.home.y = -0.15; size(); } return; } const fresh = !route; route = px.map(([x, y]) => [(x / W - 0.5) * 2 * HH * W / H, Math.max(-0.75, Math.min(0.36, (0.5 - y / H) * 2 * HH + lift + jelly.scale * 0.45))]); if (fresh) stop = held = 0; jelly.home.rx = Math.max(...route.map((p) => Math.abs(p[0]))) / 1.1; },
    /** while there are words in the middle she stays under them, like a lamp */
    rest(low) { if (!route) jelly.home.y = low ? -0.8 : -0.15; },
    get row() { return (0.36 - jelly.pos.y) / 1.11 * 2; },
    /** where her light is, 0..1 across and down the screen */
    get light() { return [0.5 + jelly.pos.x / (HH * W / H) / 2, 0.5 - (jelly.pos.y - lift - jelly.scale * 0.45) / HH / 2]; },
    draw(ms) { pace(ms); step(Math.min(0.05, ms / 1000)); gl.render(scene, cam); },
    async warm() { await gl.compileAsync(scene, cam); for (let i = 0; i < 420; i++) { step(1 / 60); if (i % 30 === 29) await new Promise((r) => setTimeout(r, 0)); } gl.render(scene, cam); },
    end() { gl.dispose(); try { gl.forceContextLoss(); } catch {} },
  };
}
