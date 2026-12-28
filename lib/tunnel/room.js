// Behind a door: the site's own project spiral, holding only that door's projects.
// The card shaders and the S curve are copied from WorkSpiral.tsx.
import * as THREE from "three";
import { WATER, COMMON, LITE, time, hash } from "./sea.js";
import { display, sans } from "../type.js";
import { picture } from "./work.js";
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uBendStrength;
  
  void main() {
    vUv = uv;
    vec3 pos = position;
    // Curve the plane horizontally: bend increases quadratically at the edges
    float bend = (uv.x - 0.5) * (uv.x - 0.5) * uBendStrength;
    pos.z += bend;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;
const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uHover;
  uniform float uOpacity;
  uniform float uBlur; // 0 = sharp (in focus), 1 = fully blurred (out of focus)

  void main() {
    // 1. Liquid glass UV warping
    vec2 warpedUv = vUv;
    float waveX = sin(vUv.y * 7.0 + uTime * 1.2) * 0.008;
    float waveY = cos(vUv.x * 7.0 + uTime * 1.2) * 0.008;
    warpedUv.x += waveX * (1.0 - uHover * 0.6);
    warpedUv.y += waveY * (1.0 - uHover * 0.6);
    
    // 2. Depth-of-field blur: multi-sample box blur
    //    Sample in a 5x5 grid, spread controlled by uBlur
    float blurAmount = uBlur * 0.0075; // a card further off is only a little soft, so you can still tell what it is
    vec4 texColor = vec4(0.0);
    float total = 0.0;
    for (int x = -2; x <= 2; x++) {
      for (int y = -2; y <= 2; y++) {
        vec2 offset = vec2(float(x), float(y)) * blurAmount;
        texColor += texture2D(uTexture, warpedUv + offset);
        total += 1.0;
      }
    }
    texColor /= total;
    
    // 3. Rounded corners SDF
    vec2 center = vUv - 0.5;
    vec2 shape = vec2(1.0, 0.5625); // the corners stay round on a 16:9 card
    vec2 d = abs(center) * shape - (0.5 * shape - 0.045);
    float dist = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.045;
    float alpha = 1.0 - smoothstep(-0.005, 0.005, dist);
    
    // 4. Frosted Liquid Glass Aesthetics
    // No white veil: the picture keeps its own colour, and with distance it takes on the blue of the water, so pale cards stop glaring
    vec3 rgb = texColor.rgb * mix(vec3(1.0), vec3(0.50, 0.70, 0.90), uBlur * 0.75);
    
    // 5. Specular sheen
    float sweep = sin(vUv.x * 2.5 - vUv.y * 1.8 + uTime * 1.5) * 0.5 + 0.5;
    float sheenPattern = pow(sweep, 8.0) * 0.07;
    vec3 sheen = vec3(1.0) * sheenPattern;
    
    // 6. Fresnel Edge highlight
    float fresnel = pow(1.0 - (vUv.x * (1.0 - vUv.x) * 4.0 * vUv.y * (1.0 - vUv.y) * 4.0), 3.5);
    vec3 edgeGlow = vec3(0.55, 0.85, 1.0) * fresnel * 0.28;
    
    // 7. Interactive Hover highlight
    vec3 hoverGlow = vec3(0.0, 0.75, 1.0) * uHover * (0.04 + fresnel * 0.4);
    
    // Sum all layers
    vec3 finalColor = rgb + sheen + edgeGlow + hoverGlow;
    
    // Reduce overall opacity slightly for blurred (background) cards
    float blurFade = 1.0 - uBlur * 0.34;
    gl_FragColor = vec4(finalColor, alpha * uOpacity * (0.97 + uHover * 0.03) * blurFade);
  }
`;
/* the water that moves with the cursor: UnderwaterRipple.tsx, same wave, same numbers, paced the same way */
const propFrag = `
precision highp float; varying vec2 vUv; uniform sampler2D uCurr; uniform sampler2D uPrev;
uniform vec2 uTexel; uniform float uDamping;
void main(){
  float p=texture2D(uPrev,vUv).r;
  float l=texture2D(uCurr,vUv-vec2(uTexel.x,0.0)).r; float r=texture2D(uCurr,vUv+vec2(uTexel.x,0.0)).r;
  float t=texture2D(uCurr,vUv+vec2(0.0,uTexel.y)).r; float b=texture2D(uCurr,vUv-vec2(0.0,uTexel.y)).r;
  vec2 e=min(vUv,1.0-vUv); float edge=mix(0.90,1.0,smoothstep(0.0,0.09,min(e.x,e.y)));
  float next=((l+r+t+b)*0.5 - p)*uDamping*edge;
  gl_FragColor=vec4(next,0.0,0.0,1.0);
}`;
const dropFrag = `
precision highp float; varying vec2 vUv; uniform sampler2D uCurr;
uniform vec2 uA; uniform vec2 uB; uniform float uRadius; uniform float uStrength; uniform float uAspect;
float segDist(vec2 p, vec2 a, vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.0,1.0); return length(pa-ba*h); }
void main(){
  float h=texture2D(uCurr,vUv).r;
  vec2 p=vUv, a=uA, b=uB; p.x*=uAspect; a.x*=uAspect; b.x*=uAspect;
  float d=segDist(p,a,b);
  float add=exp(-(d*d)/(uRadius*uRadius));
  gl_FragColor=vec4(h + add*uStrength, 0.0,0.0,1.0);
}`;
const INTENSITY = 3, FINENESS = 6, VISCOSITY = 5, perFrame = (k, dt) => 1 - Math.pow(1 - k, dt * 60);
class Ripples {
  constructor(sim) {
    const rt = () => new THREE.WebGLRenderTarget(sim, sim, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }), pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }", fragmentShader });
    this.a = rt(); this.b = rt(); this.prev = rt(); this.owed = { time: 0, tick: 0 }; this.p = { x: -1, y: -1, sx: 0, sy: 0, lastX: 0, lastY: 0, hasLast: false }; this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.prop = pass(propFrag, { uCurr: { value: null }, uPrev: { value: null }, uTexel: { value: new THREE.Vector2(1 / sim, 1 / sim) }, uDamping: { value: 0.985 + (VISCOSITY / 10) * 0.012 } });
    this.drop = pass(dropFrag, { uCurr: { value: null }, uA: { value: new THREE.Vector2(-1, -1) }, uB: { value: new THREE.Vector2(-1, -1) }, uRadius: { value: 0.016 }, uStrength: { value: 0.05 }, uAspect: { value: 1 } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.prop); this.quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.quad); this.cam = new THREE.Camera();
    this.uniforms = { uHeight: { value: null }, uHeightPrev: { value: null }, uBlend: { value: 1 }, uTexel: { value: new THREE.Vector2(1 / sim, 1 / sim) }, uRefract: { value: 0.015 + (INTENSITY / 10) * 0.045 } };
  }
  draw(gl, mat, to) { this.quad.material = mat; gl.setRenderTarget(to); gl.render(this.scene, this.cam); }
  still(gl) { const c = gl.getClearColor(new THREE.Color()), o = gl.getClearAlpha(); gl.setClearColor(0, 0); for (const t of [this.a, this.b, this.prev]) { gl.setRenderTarget(t); gl.clear(); } gl.setClearColor(c, o); gl.setRenderTarget(null); this.p.hasLast = false; }
  update(gl, delta, aspect) {
    const pr = this.p, owed = this.owed, rate = this.calm ? 60 : 120; owed.time = Math.min(owed.time + Math.min(delta, 0.05) * rate, 6);
    // now and then something lands on the surface by itself, so the water is never quite still
    if (this.rain && !this.calm && (this.next = (this.next ?? 0.6) - delta) < 0) { this.next = 1.1 + Math.random() * 1.9; const u = this.drop.uniforms, x = 0.04 + Math.random() * 0.92, y = 0.05 + Math.random() * 0.9; u.uCurr.value = this.a.texture; u.uA.value.set(x, y); u.uB.value.set(x + 0.0005, y); u.uRadius.value = 0.012 + Math.random() * 0.008; u.uStrength.value = 0.11 + Math.random() * 0.07; u.uAspect.value = aspect; this.draw(gl, this.drop, this.b); const q = this.a; this.a = this.b; this.b = q; }
    while (owed.time >= 1) {
      owed.time -= 1; owed.tick += 1;
      if (pr.x >= 0 && (this.calm || owed.tick % 2 === 0)) {
        if (!pr.hasLast) { pr.sx = pr.lastX = pr.x; pr.sy = pr.lastY = pr.y; pr.hasLast = true; }
        const k = perFrame(0.22, 1 / 60); pr.sx += (pr.x - pr.sx) * k; pr.sy += (pr.y - pr.sy) * k;
        const dx = pr.sx - pr.lastX, dy = pr.sy - pr.lastY, speed = Math.hypot(dx, dy);
        if (speed > 0.0006) {
          const radius = Math.max(0.012, 0.026 - (FINENESS / 10) * 0.016), steps = Math.max(1, Math.ceil(speed / (radius * 0.4))), strength = ((0.022 * Math.min(speed / 0.004, 1) + Math.min(speed * 0.6, 0.05)) * (INTENSITY / 4)) / Math.sqrt(steps); let px = pr.lastX, py = pr.lastY; const u = this.drop.uniforms;
          for (let i = 1; i <= steps; i++) { const t = i / steps, sx = pr.lastX + dx * t, sy = pr.lastY + dy * t; u.uCurr.value = this.a.texture; u.uA.value.set(px, py); u.uB.value.set(sx, sy); u.uRadius.value = radius; u.uStrength.value = strength; u.uAspect.value = aspect; this.draw(gl, this.drop, this.b); const q = this.a; this.a = this.b; this.b = q; px = sx; py = sy; }
          pr.lastX = pr.sx; pr.lastY = pr.sy;
        }
      }
      const u = this.prop.uniforms; u.uCurr.value = this.a.texture; u.uPrev.value = this.prev.texture; this.draw(gl, this.prop, this.b); const o = this.prev; this.prev = this.a; this.a = this.b; this.b = o;
    }
    const v = this.uniforms; v.uHeightPrev.value = this.prev.texture; v.uHeight.value = this.a.texture; v.uBlend.value = owed.time; gl.setRenderTarget(null);
  }
}
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt)), smoothstep = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const TONES = [["#0b3a5c", "#6fd0ef"], ["#123b3f", "#8fe0cf"], ["#3a2450", "#c9a4ec"], ["#5a2a35", "#f2ab9c"], ["#4a3a1c", "#efce8c"], ["#1d2f66", "#93b2f7"]];
function placeholder(name, i) {
  const c = document.createElement("canvas"); c.width = 920; c.height = 576; const x = c.getContext("2d"), [a, b] = TONES[i % TONES.length], g = x.createLinearGradient(0, 576, 920, 0); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 920, 576);
  x.globalAlpha = 0.16; x.fillStyle = "#fff"; x.beginPath(); x.arc(690 - (i * 97) % 300, 210 + (i * 53) % 160, 190, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = "#fff"; let s = 84; x.font = `300 ${s}px ${display()}`; while (x.measureText(name).width > 760) x.font = `300 ${--s}px ${display()}`; x.fillText(name, 76, 470);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
// a plain wash of the card's colour, until its picture has arrived
const wash = (i) => { const c = document.createElement("canvas"); c.width = 4; c.height = 4; const x = c.getContext("2d"), [a, b] = TONES[i % TONES.length], g = x.createLinearGradient(0, 4, 4, 0); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 4, 4); return new THREE.CanvasTexture(c); };
export class Room {
  constructor(gl, phone) {
    this.gl = gl; this.small = phone; this.water = new Ripples(phone ? 256 : 512);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100); this.cam.position.set(0, 0, 4.5); this.cards = []; this.scroll = 0; this.at = 0; this.hover = this.read = null; this.fade = 0; this.look = 0;
    // the same moving footage the site already shows behind the spiral, with its #040412 tint
    this.view = { value: new THREE.Vector4(1, 1, 0, 0) }; const d = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...COMMON, ...this.water.uniforms, uV: this.view, uHush: (this.deep = { value: 0 }) }, vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: `varying vec2 u; uniform sampler2D uFilm,uHeight,uHeightPrev; uniform vec4 uV; uniform vec2 uTexel; uniform float uBlend,uRefract,uHush,uSkyT;
      float water(vec2 p){ return mix(texture2D(uHeightPrev,p).r, texture2D(uHeight,p).r, uBlend); }
      void main(){ vec2 grad=vec2(water(u+vec2(uTexel.x,0.0))-water(u-vec2(uTexel.x,0.0)), water(u+vec2(0.0,uTexel.y))-water(u-vec2(0.0,uTexel.y)));
        vec2 q=(u-.5)*uV.xy+.5+uV.zw-grad*uRefract;${LITE ? " q+=vec2(sin(q.y*19.+uSkyT*.9)+sin(q.y*41.-uSkyT*1.3)*.5,cos(q.x*15.+uSkyT*.7)+sin(q.x*33.+uSkyT*1.1)*.5)*.0042;" : ""}
        vec3 c=texture2D(uFilm,q).rgb; vec3 col=mix(c,vec3(.016,.016,.071),.2); col=mix(col,vec3(.010,.055,.165),uHush*.30);
        float spec=clamp(dot(normalize(vec3(grad,0.04)),normalize(vec3(0.4,0.6,1.0))),0.0,1.0); col+=pow(spec,3.0)*0.14; gl_FragColor=vec4(col,1.); }` })); d.renderOrder = -9999; d.frustumCulled = false; this.scene.add(d);
  }
  /** two endless lines instead of the spiral: the same cards, the same glass, the first drifting left and the second right */
  lines(strips) { const work = strips.flatMap((s, r) => s.work.map((p) => ({ ...p, lane: s.name, row: r }))); this.open({ work }); this.rows = strips.map((s, r) => ({ n: s.work.length, dir: r ? 1 : -1, x: 0, v: (r ? 1 : -1) * 620, held: false })); let k = [0, 0]; for (const c of this.cards) { c.row = c.p.row; c.i = k[c.row]++; } this.lead = 0; }
  /** a swipe on one of them: how far, and how fast it was let go */
  pull(r, dx) { const l = this.rows[r]; l.x += dx; l.held = true; this.lead = r; } let(r, v) { const l = this.rows[r]; l.v = Math.max(-2600, Math.min(2600, v)); l.held = false; }
  rowAt(y) { return y > (this.tops ? (this.tops[1] - this.gapY / 2) : innerHeight / 2) ? 1 : 0; }
  open(room) {
    this.rows = null;    const turn = (this.turn = (this.turn || 0) + 1); for (const c of this.cards) { this.scene.remove(c); c.material.uniforms.uTexture.value.dispose(); c.material.dispose(); } const n = room.work.length > 5 ? room.work.length : 8, G = this.geo ||= new THREE.PlaneGeometry(1.44, 0.81, 16, 16), T = room.work.map((p, i) => (p.id ? wash(i) : placeholder(p.name, i))); this.span = 1.4 * Math.max(1, n / 8);
    this.cards = Array.from({ length: n }, (_, i) => { const w = i % room.work.length, m = new THREE.Mesh(G, new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { uTexture: { value: T[w] }, uTime: time, uHover: { value: 0 }, uBendStrength: { value: 0.3 }, uOpacity: { value: 0 }, uBlur: { value: 1 } }, transparent: true, depthWrite: false })); Object.assign(m, { w, p: room.work[w], pic: room.work[w].id ? 0 : 1, hv: 0, sc: 1, rx: 0, ry: 0, bl: 1 }); this.scene.add(m); return m; });
    this.scroll = this.at = 0; this.fade = 0; this.read = null; this.water.still(this.gl);
    // one picture after the other, each ready on the graphics card before it is shown, so nothing stutters
    (async () => { for (const [i, p] of room.work.entries()) { if (!p.id || turn !== this.turn) continue; const im = new Image(); im.src = picture(p.id, this.small); try { await im.decode(); } catch { continue; } if (turn !== this.turn) return; const t = new THREE.Texture(im); t.anisotropy = 4; t.needsUpdate = true; this.gl.initTexture(t); T[i].dispose(); for (const c of this.cards) if (c.w === i) { c.material.uniforms.uTexture.value = t; c.pic = 1; } await new Promise(requestAnimationFrame); } })();
  }
  /** just the water, with nothing in it */
  empty() { this.rows = null; this.turn = (this.turn || 0) + 1; for (const c of this.cards) { this.scene.remove(c); c.material.uniforms.uTexture.value.dispose(); c.material.dispose(); } this.cards = []; this.span = 1.4; this.hover = this.read = null; this.water.still(this.gl); }
  pick(ndc) { this.ray ||= new THREE.Raycaster(); this.ray.setFromCamera(ndc, this.cam); const h = this.ray.intersectObjects(this.cards.filter((c) => c.visible)); return h.length ? h.sort((a, b) => a.distance - b.distance)[0].object : null; }
  /** where a card is on the screen */
  rect(m, W, H) { const v = new THREE.Vector3(), X = [], Y = []; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(a * 0.72, b * 0.405, 0).applyMatrix4(m.matrixWorld).project(this.cam); X.push((v.x + 1) / 2 * W); Y.push((1 - v.y) / 2 * H); } const x = Math.min(...X), y = Math.min(...Y); return { x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y }; }
  update(d, t, ptr, narrow) {
    const N = this.cards.length, span = this.span, cam = this.cam; this.hush = damp(this.hush || 0, this.quiet ? 1 : 0, 5, d); this.deep.value = this.hush; this.water.rain = this.hush > 0.3 || !!this.rows; this.water.update(this.gl, d, cam.aspect); this.fade = Math.min(1, this.fade + d * 0.9); this.at = damp(this.at, this.scroll, 4.5, d);
    cam.position.x = damp(cam.position.x, ptr.x * 0.8, 3, d); cam.position.y = damp(cam.position.y, ptr.y * 0.4, 3, d); cam.position.z = narrow ? 6.2 : 4.5; this.look = damp(this.look, ptr.x * 0.8, 3, d); cam.lookAt(this.look, cam.position.y, -100); cam.updateMatrixWorld(); { const a = cam.aspect / (16 / 9), z = 0.94; this.view.value.set(z * Math.min(1, a), z * Math.min(1, 1 / a), cam.position.x * 0.022, cam.position.y * 0.022); }
    if (this.rows) return this.drift(d, t);
    // the words belong to one card at a time: the one sitting left of the middle, just past the front of the turn. It changes as the next one gets there
    let best = null, far = 9; this.cards.forEach((m, index) => { let u = ((index / N) * span + this.at + t * 0.025) % span; if (u < 0) u += span; const q = Math.abs(u - 0.2 - 0.60) - (m === this.read ? 0.012 : 0); if (q < far) { far = q; best = m; } }); this.read = best;
    this.cards.forEach((m, index) => {
      const on = this.hover === m, told = !this.hover && this.read === m; m.hv = damp(m.hv, on ? 1 : 0, 8, d); m.sc = damp(m.sc, on ? 1.08 : told ? 1.05 : 1, on ? 8 : 4, d); m.tl = damp(m.tl || 0, told ? 1 : 0, 4, d); m.rx = damp(m.rx, on ? ptr.y * 0.15 : 0, 8, d); m.ry = damp(m.ry, on ? ptr.x * 0.15 : 0, 8, d);
      const raw = (index / N) * span - 0.2 + this.at + t * 0.025; let u = (raw + 0.2) % span; if (u < 0) u += span; u -= 0.2;
      const y = cam.position.y + (u - 0.5) * 5.0, x = cam.position.x + (narrow ? 0.7 : 1.5) * Math.sin(u * Math.PI * 2), z = -3.2 - 2.0 * Math.cos(u * Math.PI * 2);
      m.visible = Math.abs(y - cam.position.y) < (narrow ? 5.6 : 4.4); m.shown = damp(m.shown || 0, m.pic ? 1 : 0.35, 5, d); m.position.set(x, y + Math.sin(t * 0.5 + index * 0.7) * 0.04, z); m.lookAt(cam.position.x, y, cam.position.z); m.rotateX(m.rx); m.rotateY(m.ry); m.scale.set(m.sc, m.sc, 1);
      const dist = Math.abs(cam.position.z - m.position.z), a = Math.abs(cam.position.z + 1.2), b = Math.abs(cam.position.z + 5.2); m.bl = damp(m.bl, told ? 0 : smoothstep(0.30, 1.0, (dist - a) / (b - a)), 6, d);
      const q = m.material.uniforms; q.uHover.value = Math.max(m.hv, m.tl * 0.42); q.uBlur.value = m.bl; q.uOpacity.value = smoothstep(0, 1, this.fade) * m.shown * (1 - this.hush); m.renderOrder = -Math.round(dist * 10);
    });
  }
  drift(d, t) {
    const W = innerWidth, H = innerHeight, cam = this.cam, far = 8.2, px = 2 * Math.tan(cam.fov * Math.PI / 360) * far / H, calm = this.water.calm; const cw = Math.min(W * 0.70, H * 0.20 * 16 / 9, 520), ch = cw * 9 / 16, pitch = cw + Math.max(14, W * 0.035); this.gapY = Math.max(34, H * 0.056); const y0 = Math.max(92, H * 0.135); this.tops = [y0, y0 + ch + this.gapY];
    for (const [r, l] of this.rows.entries()) if (!l.held) { const rest = calm ? 0 : l.dir * 34; l.v = rest + (l.v - rest) * Math.exp(-d * 2.4); l.x += l.v * d; }
    // the words follow the line you last touched, and in it the card that is passing the middle
    let best = null, near = 1e9; for (const m of this.cards) { const l = this.rows[m.row], w = l.n * pitch; let x = (((m.i * pitch + l.x + w / 2) % w) + w) % w - w / 2; m.px = x; if (m.row === this.lead) { const q = Math.abs(x) - (m === this.read ? pitch * 0.06 : 0); if (q < near) { near = q; best = m; } } } this.read = best;
    this.cards.forEach((m, i) => {
      const told = this.read === m, x = m.px, e = Math.min(1.6, Math.abs(x) / (W * 0.62)), sc = cw * px / 1.44; m.visible = Math.abs(x) < W / 2 + cw * 0.75; m.shown = damp(m.shown || 0, m.pic ? 1 : 0.35, 5, d); m.tl = damp(m.tl || 0, told ? 1 : 0, 5, d); if (!m.visible) return;
      const bob = calm ? 0 : Math.sin(t * 0.9 + i * 1.7) * 3.2, y = H / 2 - (this.tops[m.row] + ch / 2) + bob, z = cam.position.z - far - e * e * 0.55; m.position.set(cam.position.x + x * px, cam.position.y + y * px, z); m.rotation.set(0, -x / W * 0.55, calm ? 0 : Math.max(-0.05, Math.min(0.05, -this.rows[m.row].v * 0.00003))); const k = sc * (1 + m.tl * 0.035); m.scale.set(k, k, 1);
      m.bl = damp(m.bl, told ? 0 : smoothstep(0.42, 1.25, e), 6, d); const q = m.material.uniforms; q.uHover.value = m.tl * 0.42; q.uBlur.value = m.bl; q.uOpacity.value = smoothstep(0, 1, this.fade) * m.shown * (1 - this.hush); m.renderOrder = told ? 1 : -Math.round(e * 10);
    });
  }
}
