// The Services jellyfish and the silver school above her, alive instead of filmed.
// She is the same animal that leads you out of the tunnel. She drifts, pulses, and slips away from the cursor.
import * as THREE from "three";
import { Jellyfish } from "../tunnel/jelly.js";
import { School } from "./school.js";

export function sea(canvas, { lite, calm }) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); gl.debug.checkShaderErrors = !!window.__check;
  gl.setClearColor(0, 0); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.z = 10;
  const HH = Math.tan(Math.PI / 12) * 10, jelly = new Jellyfish(lite ? { tentacles: 34 } : {}), school = new School(lite ? 150 : 270); scene.add(jelly.group, school.mesh);
  jelly.rate = calm ? 0.5 : 1;
  const cur = { x: 99, y: 99, on: false, speed: 0 }, sc = {}, best = Math.min(devicePixelRatio || 1, lite ? 1.6 : 1.5);
  let W = 1, H = 1, dpr = best, base = 0.56, near = 0, last = 0, lift = 0;
  const size = () => { W = innerWidth; H = innerHeight; gl.setPixelRatio(dpr); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); base = W < 700 ? 0.46 : 0.56; const k = Math.max(1, W / H / (16 / 9)); school.mesh.scale.setScalar(k); school.k = k; cam.position.y = lift = W / H < 0.8 ? -0.78 : 0; jelly.home.rx = Math.min(W < 700 ? 0.3 : 0.62, HH * W / H * 0.42); };
  size();
  /* her round: down one row of cards, across the middle, up the other. a slow current helps her along */
  let route = null, stop = 0, held = 0; const tour = (dt) => { const h = jelly.home; if (!route) return; const [x, y] = route[stop % route.length], dx = x - jelly.pos.x, dy = y - jelly.pos.y, t = jelly.t + dt; h.x = x - Math.sin(t * 0.13) * h.rx; h.y = y - Math.sin(t * 0.19 + 1) * h.ry; const first = stop < route.length, X = first ? 1.35 : 0.42, Y = first ? 0.85 : 0.22; jelly.vel.x += Math.max(-X, Math.min(X, dx * (first ? 1.5 : 0.6))) * dt; jelly.vel.y += Math.max(-Y, Math.min(Y, dy * (first ? 1.2 : 0.4))) * dt; held += dt; /* the first round is the one that finds the cards, so she is quicker about it */ if ((Math.hypot(dx, dy) < (first ? 0.45 : 0.3) && held > (first ? 0.5 : 1.4)) || held > (first ? 3 : 8)) { stop++; held = 0; } };
  /* touch her and her light goes out in a ring, and a young one slips out from under the bell and follows you around */
  const pulse = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uK: { value: 1 } }, vertexShader: "varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying vec2 p; uniform float uK; void main(){ float r=length(p), R=uK*.92, w=.018+.05*uK, a=exp(-pow((r-R)/w,2.))+.38*exp(-pow((r-R*.88)/(w*2.2),2.))*step(r,R)+.10*smoothstep(R,0.,r); float f=pow(1.-uK,1.5); gl_FragColor=vec4(mix(vec3(.20,.62,1.),vec3(.80,.96,1.),exp(-pow((r-R)/(w*.5),2.)))*a*f*.62,0.); }" })); pulse.visible = false; pulse.frustumCulled = false; scene.add(pulse); let ringT = -1; const REACH = () => Math.hypot(HH * W / H, HH) * 1.25;
  const young = [], MOST = lite ? 2 : 3; const child = () => { const j = new Jellyfish({ tentacles: lite ? 9 : 13, arms: 3 }); j.shy = 0; j.scale = 0.001; j.rate = 1.7; j.glow = 1.15; return j; }; let nursery = child();
  const birth = () => { if (young.length >= MOST) return; const j = nursery || child(); nursery = null; j.age = 0; j.k = young.length; j.pos.copy(jelly.pos); j.pos.y -= jelly.scale * 0.35; j.fresh = true; young.push(j); scene.add(j.group); };
  const raise = (dt) => { for (const j of young) { j.age += dt; const grown = Math.min(1, j.age / 1.4), t = j.t, a = t * 0.55 + j.k * 2.1, home = cur.on && !lite; j.scale = base * (0.25 - j.k * 0.03) * (0.15 + 0.85 * grown * grown * (3 - 2 * grown));
      // it swims after the cursor in small loops. with no cursor to follow it keeps close to its mother
      const tx = home ? cur.x + Math.cos(a) * 0.26 : jelly.pos.x + Math.cos(a) * jelly.scale * 1.5, ty = (home ? cur.y + 0.14 : jelly.pos.y - jelly.scale * 0.2) + Math.sin(a * 1.3) * 0.16, lead = 1 - Math.exp(-dt * (0.9 + 0.25 * j.k) * grown * (1 + 0.6 * Math.sin(j.phase * 6.283)));
      const dx = (tx - j.pos.x) * lead, dy = (ty - j.pos.y) * lead; j.home.x = j.pos.x + dx / Math.max(dt, 0.004) * 0.5; j.home.y = j.pos.y + dy / Math.max(dt, 0.004) * 0.5; j.home.rx = 9; j.home.ry = 0; j.pos.x += dx; j.pos.y += dy; const n = j.fresh ? 40 : 1; for (let i = 0; i < n; i++) j.update(j.fresh ? 1 / 60 : dt, null); j.fresh = false; j.vel.multiplyScalar(0.9); } };
  const step = (dt) => { tour(dt); raise(dt); if (ringT >= 0) { ringT += dt / 1.7; pulse.visible = ringT < 1; pulse.material.uniforms.uK.value = Math.min(1, 1 - Math.pow(1 - Math.min(1, ringT), 1.7)); pulse.scale.setScalar(REACH()); if (ringT >= 1) ringT = -1; } near = Math.max(0, near - dt / 3.4); const n = near * near * (3 - 2 * near); jelly.scale = base * (1 + n * 0.85); cur.speed *= Math.exp(-dt * 5); jelly.update(dt, cur); sc.x = cur.x / school.k; sc.y = cur.y / school.k; sc.on = cur.on; sc.speed = cur.speed; school.update(dt * (calm ? 0.4 : 1), sc); };
  /* if a device cannot keep up, fewer pixels instead of fewer frames */
  const low = lite ? 1 : 0.8; let sum = 0, n = 0; const pace = (ms) => { if (ms > 200) return; sum += ms; if (++n < 45) return; const avg = sum / n; sum = n = 0; if (avg > (lite ? 20.5 : 24) && dpr > low) { dpr = Math.max(low, dpr * 0.8); size(); } /* a phone that cannot hold sixty gets a slightly smaller picture, not a slower one */ };
  return {
    gl, jelly, size, step,
    /** she comes in close, exactly where the tunnel left her, and swims off to her place */
    arrive() { near = 1; const dy = 0.30 - jelly.pos.y, dx = -jelly.pos.x; jelly.shift(dx, dy); jelly.vel.set(0, 0, 0); },
    move(e) { const x = (e.clientX / W * 2 - 1) * HH * W / H, y = (1 - e.clientY / H * 2) * HH + lift, dt = Math.max(0.008, (e.timeStamp - last) / 1000); last = e.timeStamp; if (cur.on && dt < 0.2) cur.speed = Math.min(12, Math.max(cur.speed, Math.hypot(x - cur.x, y - cur.y) / dt)); cur.x = x; cur.y = y; cur.on = true; },
    tap(e) { this.move(e); if (Math.hypot(cur.x - jelly.pos.x, cur.y - jelly.pos.y + jelly.scale * 0.4) < jelly.scale * 1.7) { jelly.startle(cur.x, cur.y); if (ringT < 0 || ringT > 0.4) { ringT = 0; pulse.position.set(jelly.pos.x, jelly.pos.y - jelly.scale * 0.3, 0); birth(); return true; } } return false; },
    /** the same light, without being touched: the first scroll asks her for it */
    burst() { jelly.startle(jelly.pos.x + 0.2, jelly.pos.y - 0.6); ringT = 0; pulse.position.set(jelly.pos.x, jelly.pos.y - jelly.scale * 0.3, 0); birth(); },
    /** how far her ring of light has gone, 0..1, or -1 when there is none */
    get ring() { return ringT; },
    get over() { return cur.on && Math.hypot(cur.x - jelly.pos.x, cur.y - jelly.pos.y + jelly.scale * 0.4) < jelly.scale * 1.7; }, young,
    away() { cur.on = false; },
    visit(px) { if (!px) { if (route) { route = null; stop = held = 0; jelly.home.x = 0; jelly.home.y = -0.15; size(); } return; } const fresh = !route; route = px.map(([x, y]) => [(x / W - 0.5) * 2 * HH * W / H, Math.max(-0.75, Math.min(0.36, (0.5 - y / H) * 2 * HH + lift + jelly.scale * 0.45))]); if (fresh) stop = held = 0; jelly.home.rx = Math.max(...route.map((p) => Math.abs(p[0]))) / 1.1; },
    /** while there are words in the middle she stays under them, like a lamp */
    rest(low) { if (!route) jelly.home.y = low ? -0.8 : -0.15; },
    get row() { return (0.36 - jelly.pos.y) / 1.11 * 2; },
    /** where her light is, 0..1 across and down the screen */
    get light() { return [0.5 + jelly.pos.x / (HH * W / H) / 2, 0.5 - (jelly.pos.y - lift - jelly.scale * 0.45) / HH / 2]; },
    draw(ms) { pace(ms); step(Math.min(0.05, ms / 1000)); gl.render(scene, cam); },
    async warm() { await gl.compileAsync(scene, cam); for (let i = 0; i < 420; i++) { step(1 / 60); if (i % 10 === 9) await new Promise((r) => setTimeout(r, 4)); } gl.render(scene, cam); },
    end() { gl.dispose(); try { gl.forceContextLoss(); } catch {} },
  };
}
