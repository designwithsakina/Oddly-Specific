// Every animal is one picture wrapped on a rounded body. The head steers, the body follows.
import * as THREE from "three";
import { body } from "./body.js";
import { place, yaw, hash, time, WATER, COMMON, GAP, SLOTS } from "./sea.js";
import { fishGeometry } from "./silver.js";
import { shell, swimmer, uniforms as wings, FLAP } from "./turtle.js";
const loader = new THREE.TextureLoader(), V = () => new THREE.Vector3(), soft = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// nobody pops up. An animal comes out of the blue it swims in: first only a shade of the water behind it, then itself. The same on the way out
const VEIL = /* glsl */ `uniform float uSeen; vec4 veil(vec3 c,float a,vec3 w){ if(uSeen>.999) return vec4(c,a); float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); a*=clamp(uSeen*2.3-n*.3,0.,1.); if(a<.02) discard; return vec4(mix(water(normalize(w-cameraPosition)),c,uSeen*uSeen*(3.-2.*uSeen)),a); }\n`;

const VERT = /* glsl */ `
  uniform float uKind,uPh,uBend,uAmp; varying vec2 vUv; varying vec3 vN,w;
  #ifdef PUFF
  uniform float uPuff; attribute vec2 pro;      // pro: where the middle of the body is in this slice, and how tall it is there
  // a pufferfish, filling up: a ball grows inside it until it is the shape of the ball. the face and the tail stay as they were
  void puff(inout vec3 p, inout vec3 N, vec2 b){ float s=.5-p.z, q=(s-.455)/.315, R=.262*sqrt(max(0.,1.-q*q))*uPuff, v=(p.y-b.x)/b.y, k=clamp(v,-1.,1.), grow=smoothstep(0.,.05,R-b.y), H=max(b.y,R); float side=p.x<0.||(p.x==0.&&N.x<0.)?-1.:1.;
    p.y=mix(b.x,-.012,grow*uPuff)+k*H+(v-k)*b.y; if(abs(v)<1.) p.x=side*max(abs(p.x),R*.94*sqrt(1.-k*k)*smoothstep(1.,.96,abs(v))); vec3 B=normalize(vec3(side*sqrt(1.-k*k)+side*.001,k,-q*.95)); N=normalize(mix(N,B,grow*.9)); }
  #endif
  #ifdef SPIKE
  attribute vec3 aAt; varying float vT; float rnd(float n){ return fract(sin(n*91.7)*4375.5); }
  #endif
  void main(){ vec3 p=position; vec3 N=normal;
    #ifdef SPIKE
    p=aAt; vec3 S=vec3(sign(aAt.x),0.,0.); puff(p,S,pro); float up=smoothstep(.25,.9,uPuff), ln=(.030+.030*rnd(aAt.z*7.+aAt.y))*up; vec3 D=normalize(S+vec3(0.,0.,-.30)), T1=normalize(cross(D,vec3(.3,.9,.2))), T2=cross(D,T1); p+=D*(position.z*ln-.006)+(T1*position.x+T2*position.y)*.0065*up; N=normalize(D*.4+T1*position.x+T2*position.y); vT=position.z;
    #elif defined(PUFF)
    puff(p,N,pro);
    #endif
    float s=.5-p.z, e=s*s; vUv=uv;
    if(uKind<.5){ float a=uAmp*(.012+.115*e); float q=uPh-s*4.6; p.x+=sin(q)*a+uBend*(e-.12)*.55; N.z+=N.x*(cos(q)*4.6*a+uBend*s*1.1); }            // fish and sharks: side to side
    else { float a=uAmp*(.010+.075*e); float q=uPh-s*3.4; p.y+=sin(q)*a; p.x+=uBend*(e-.12)*.5; N.z-=N.y*cos(q)*3.4*a; }              // dolphins and whales: up and down
    vec4 W=modelMatrix*vec4(p,1.); w=W.xyz; vN=mat3(modelMatrix)*N; gl_Position=projectionMatrix*viewMatrix*W; }`;
const FRAG = WATER + VEIL + /* glsl */ `
  uniform sampler2D map; uniform float uTime,uMute; varying vec2 vUv; varying vec3 vN,w;
  void main(){ vec4 t=texture2D(map,vUv); float a=(t.a-.45)/max(fwidth(t.a),.001)+.5; if(a<.05) discard; vec3 N=normalize(vN), v=normalize(w-cameraPosition);
    float g=dot(t.rgb,vec3(.3,.55,.15)); vec3 c=mix(vec3(g)*vec3(.62,.92,1.08),t.rgb,uMute);                                       // sit it in the same blue as the site
    float up=N.y*.5+.5; c*=mix(vec3(.16,.34,.48),vec3(1.10,1.22,1.18),smoothstep(.12,.95,up)); c+=t.rgb*vec3(.9,1.35,1.35)*caustic(w.xz*2.6+w.y*1.2,uTime)*smoothstep(.35,.9,up);
    c+=vec3(.10,.30,.42)*pow(1.-abs(dot(N,v)),3.)*smoothstep(.2,1.,up)*.8; gl_FragColor=veil(sink(c,w),clamp(a,0.,1.),w); }`;
const cache = {};
const QUILL = WATER + VEIL + /* glsl */ `uniform float uTime; varying vec3 vN,w; varying float vT; void main(){ vec3 N=normalize(vN); vec3 c=mix(vec3(.62,.50,.36),vec3(1.,.95,.84),vT)*mix(vec3(.30,.44,.56),vec3(1.10,1.16,1.10),N.y*.5+.5); gl_FragColor=veil(sink(c,w),1.,w); }`;
let quills = null; // each slice of the body: its middle and half its height, without the fins
const slices = (g) => { if (g.attributes.pro) return; const P = g.attributes.position, by = {}; for (let i = 0; i < P.count; i++) { const k = P.getZ(i).toFixed(4), c = (by[k] ||= [9, -9]); if (Math.abs(P.getX(i)) > 0.010) { c[0] = Math.min(c[0], P.getY(i)); c[1] = Math.max(c[1], P.getY(i)); } } const o = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { const c = by[P.getZ(i).toFixed(4)], ok = c[1] > c[0]; o[i * 2] = ok ? (c[0] + c[1]) / 2 : 0; o[i * 2 + 1] = ok ? (c[1] - c[0]) / 2 + 0.008 : 0.02; } g.setAttribute("pro", new THREE.BufferAttribute(o, 2)); };
const spikes = (g) => { if (quills) return quills; const P = g.attributes.position, S = g.attributes.pro, pr = [], at = [], pos = [], idx = []; for (let i = 0, k = 0; i < P.count && k < 340; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), s = 0.5 - z; if (Math.abs(x) < 0.012 || s < 0.22 || s > 0.74 || hash(i * 1.7) > 0.22) continue; const b = pos.length / 3; for (const [a, c, t] of [[1, 0, 0], [-0.5, 0.87, 0], [-0.5, -0.87, 0], [0, 0, 1]]) { pos.push(a, c, t); at.push(x, y, z); pr.push(S.getX(i), S.getY(i)); } idx.push(b, b + 1, b + 3, b + 1, b + 2, b + 3, b + 2, b, b + 3); k++; }
  quills = new THREE.BufferGeometry(); quills.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); quills.setAttribute("aAt", new THREE.Float32BufferAttribute(at, 3)); quills.setAttribute("pro", new THREE.Float32BufferAttribute(pr, 2)); quills.setAttribute("normal", new THREE.Float32BufferAttribute(pos.map(() => 0), 3)); quills.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); quills.setIndex(idx); return quills; };
export function make(name, kind, mute, puffs) {
  const c = cache[name] ||= { g: body(name), t: Object.assign(loader.load(`/tunnel/sea/${name}.webp`), { anisotropy: 4 }) };
  const u = { ...COMMON, map: { value: c.t }, uKind: { value: kind }, uPh: { value: hash(kind + Object.keys(cache).length) * 6 }, uBend: { value: 0 }, uAmp: { value: 1 }, uMute: { value: mute }, uSeen: { value: 0 } };
  const m = new THREE.Mesh(c.g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, alphaToCoverage: true, defines: puffs ? { PUFF: 1 } : {} })); m.frustumCulled = false; m.u = u;
  if (puffs) { slices(c.g); u.uPuff = { value: 0 }; const q = new THREE.Mesh(spikes(c.g), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: QUILL, side: THREE.DoubleSide, defines: { PUFF: 1, SPIKE: 1 } })); q.frustumCulled = false; q.onBeforeRender = () => {}; m.add(q); m.quills = q; }
  return m;
}
/* sea turtles: the same real bodies and the same stroke as in Know Your Designer */
const HIDE = WATER + VEIL + /* glsl */ `uniform sampler2D map,uBelly; uniform float uTime; varying vec2 q; varying vec3 vN,w; varying float fc;
  void main(){ vec4 t=texture(map,q,-.6); float a=(t.a-.45)/max(fwidth(t.a),.001)+.5; if(a<.05) discard; vec3 N=normalize(vN),v=normalize(w-cameraPosition); vec3 k=fc>0.?t.rgb*t.rgb*.35+t.rgb*.80:texture(uBelly,vec2(1.-q.x,q.y),-.5).rgb*.92;
    float up=N.y*.5+.5; vec3 c=k*mix(vec3(.24,.38,.50),vec3(1.20,1.28,1.22),smoothstep(.05,.95,up)); c+=k*vec3(.95,1.3,1.32)*caustic(w.xz*2.6+w.y*1.2,uTime)*smoothstep(.35,.9,up)*.85; vec3 h=normalize(vec3(.05,.9,.3)-v); c+=vec3(.55,.80,.90)*pow(max(dot(N,h),0.),26.)*.16*step(0.,fc); c+=vec3(.10,.30,.42)*pow(1.-abs(dot(N,v)),3.)*smoothstep(.2,1.,up)*.8; gl_FragColor=veil(sink(c,w),clamp(a,0.,1.),w); }`;
let hide = null; const turtle = () => { hide ||= { g: shell("treal"), t: Object.assign(loader.load("/tunnel/sea/turtle.webp"), { anisotropy: 8 }), b: Object.assign(loader.load("/tunnel/sea/belly.webp"), { anisotropy: 4 }) };
  const u = { ...COMMON, map: { value: hide.t }, uBelly: { value: hide.b }, uSeen: { value: 0 }, ...wings() }, m = new THREE.Mesh(hide.g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, alphaToCoverage: true, fragmentShader: HIDE, vertexShader: FLAP + `varying vec2 q; varying vec3 vN,w; varying float fc; void main(){ vec3 p=position,n=normal; q=uv; fc=face; flap(p,n); vec4 M=modelMatrix*vec4(p,1.); w=M.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*M; }` })); m.frustumCulled = false; m.u = u; return m; };
// turn a body towards where it is going, a little at a time, and curl it into the turn
export const steer = (m, v, dt, rate, roll = 0, tilt = 0.75) => {
  const h = Math.atan2(v.x, v.z), p = -Math.atan2(v.y, Math.hypot(v.x, v.z) + 1e-4); let e = h - (m.h ?? h); e = Math.atan2(Math.sin(e), Math.cos(e)); const t = Math.max(-rate, Math.min(rate, e * rate * 1.6));
  m.h = (m.h ?? h) + t * dt; m.tn = (m.tn || 0) + (t - (m.tn || 0)) * Math.min(1, dt * 5); m.p = (m.p ?? p) + (p - (m.p ?? p)) * Math.min(1, dt * 2.5);
  m.rotation.set(Math.max(-tilt, Math.min(tilt, m.p)), m.h, roll - m.tn * 0.14, "YXZ"); if (m.u.uBend) m.u.uBend.value = -m.tn * 0.42 / rate * 1.6;
};

// how close the cursor is to something, seen from the camera. returns a push away from it
const _s = V(), _r = V(), _u = V();
export const shove = (p, cur, cam, reach, out) => {
  if (!cur.on || cur.speed < 0.02) return 0; _s.copy(p).project(cam); if (_s.z > 1) return 0; const a = cam.aspect, dx = (_s.x - cur.x) * a, dy = _s.y - cur.y, d = Math.hypot(dx, dy) || 0.001, R = reach * (0.75 + Math.min(1, cur.speed * 0.35)); if (d > R) return 0;
  const k = (1 - d / R) * Math.min(1, 0.25 + cur.speed * 0.5); _r.setFromMatrixColumn(cam.matrixWorld, 0); _u.setFromMatrixColumn(cam.matrixWorld, 1); out.set(0, 0, 0).addScaledVector(_r, dx / d * k).addScaledVector(_u, dy / d * k); return k;
};

const REEF = [["blue-tang", 0.62, 0.86], ["emperor", 0.72, 0.8], ["anthias", 0.46, 0.8], ["moorish", 0.66, 0.86], ["powder-blue", 0.6, 0.86], ["queen", 0.74, 0.84]];
const BIG = [
  // name, kind, length, speed, tail beat, first wait, path: [ahead, side, height] x3, colour kept, roll towards you
  ["turtle", 2, 2.5, 0.85, 0.46, 0, [[14, -5.6, 0.1], [8.5, -3.3, 0.8], [0, -3.5, 1.5]], 1, 0.16],
  ["blacktip", 0, 3.0, 1.35, 3.4, 3, [[20, 8, 1.6], [13, 1, 5.0], [9, -9, 1.6]], 0.6, 0.12],
  ["spotted-dolphin", 1, 2.5, 2.1, 4.6, 9, [[7, -7.5, 0.4], [11, 0.4, 3.7], [15, 8, 0.8]], 0.7, 0],
  ["bottlenose", 1, 2.9, 2.0, 4.2, 10.4, [[9, -8.5, 0.2], [13.5, 0.8, 4.3], [18, 9, 1.0]], 0.7, 0],
  ["turtle", 2, 2.1, 0.80, 0.54, 14, [[16, 6.2, 1.3], [10.5, 1, 3.5], [6, -5.8, 1.7]], 1, 0.2],
  ["great-white", 0, 5.2, 1.15, 2.1, 22, [[27, -9, 0.6], [15, -5.4, 1.2], [2, -5.8, 1.6]], 0.45, 0],
  ["blue-whale", 1, 17, 1.7, 0.75, 16, [[36, -20, 6.2], [25, 0, 9.6], [18, 20, 7.0]], 0.55, 0.42],
];

export function animals(phone) {
  const g = new THREE.Group(), tmp = V(), to = V(), push = V(), reef = [], big = [];
  const groups = phone ? 7 : 12, per = phone ? 4 : 5;
  for (let q = 0; q < groups; q++) for (let i = 0; i < per; i++) { const m = make(...((n) => [n[0], 0, n[2]])(REEF[q % 6])); Object.assign(m, { q, i, L: REEF[q % 6][1] * (0.78 + 0.42 * hash(q * 9 + i)), v: V(), fear: 0, slot: null, off: hash(q * 31 + i * 7) * 50 }); m.scale.set(m.L * 0.55, m.L, m.L); g.add(m); reef.push(m); }
  for (const b of BIG) { const m = b[1] == 2 ? turtle() : make(b[0], b[1], b[7]); if (b[1] == 2) Object.assign(m, { sp: b[3], drive: swimmer(m.u, { rate: b[4], rest: 0.6, seed: 0.15 + b[5] / 35 }) }); Object.assign(m, { b, wait: b[5], k: 0, off: V(), ov: V(), v: V(), pts: [V(), V(), V()], visible: false, run: 0 }); m.scale.setScalar(b[2]); g.add(m); big.push(m); }

  // silver fish: a ring of them turning around the glass, so you glide through the middle
  const SN = phone ? 110 : 220, sg = fishGeometry(), swim = new THREE.InstancedBufferAttribute(new Float32Array(SN * 2), 2).setUsage(THREE.DynamicDrawUsage); sg.setAttribute("swim", swim);
  const silver = new THREE.InstancedMesh(sg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, alphaToCoverage: true, uniforms: { ...COMMON, uSeen: { value: 0 } }, vertexShader: `attribute vec2 swim; attribute float fin; varying vec3 vN,w,l; varying float f; void main(){ vec3 p=position; float s=.5-p.z,a=.012+.08*s*s,q=swim.x-s*5.2; p.x+=sin(q)*a; vec3 N=normal; N.z+=N.x*cos(q)*5.2*a; vec4 W=instanceMatrix*vec4(p,1.); w=W.xyz; l=position; f=fin; vN=normalize(mat3(instanceMatrix)*N); gl_Position=projectionMatrix*viewMatrix*W; }`,
    fragmentShader: WATER + VEIL + /* glsl */ `varying vec3 vN,w,l; varying float f; uniform float uTime; void main(){ vec3 N=normalize(vN),v=normalize(w-cameraPosition); if(dot(N,v)>0.) N=-N; vec3 R=reflect(v,N); vec3 c=mix(vec3(.03,.14,.22),vec3(.55,.84,.98),smoothstep(-.25,.95,R.y)); float back=smoothstep(.1,.7,l.y/.106); c=mix(c,vec3(.02,.10,.17),back*.75);
      c+=vec3(.75,.93,1.)*pow(max(dot(R,normalize(vec3(-.25,.8,.4))),0.),12.)*.8+vec3(.2,.4,.42)*caustic(w.xz*2.,uTime)*max(N.y,0.); if(f>.5) c=vec3(.12,.30,.40); gl_FragColor=veil(sink(c,w),1.,w); }` }), SN); silver.frustumCulled = false; g.add(silver);
  const sf = Array.from({ length: SN }, (_, i) => ({ a: i * 2.39996, r: 2.75 + hash(i * 3) * 1.5, z: (hash(i * 7 + 1) - 0.5) * 3.4, L: 0.22 + 0.12 * hash(i * 5), w: 0.34 * (0.85 + hash(i * 11) * 0.3), ph: hash(i) * 6, dx: 0, dy: 0, dz: 0, vx: 0, vy: 0, vz: 0 })), O = new THREE.Object3D(), nx = V();

  let T = 0, ring = NaN, gather = 0;
  const launch = (m, s) => { const b = m.b; b[6].forEach((p, i) => place(s + p[0], p[1] * (m.run % 2 ? -1 : 1), p[2], m.pts[i])); m.len = m.pts[0].distanceTo(m.pts[1]) + m.pts[1].distanceTo(m.pts[2]); m.k = -0.42; m.seen = 0; m.h = m.p = undefined; m.visible = true; m.off.set(0, 0, 0); m.ov.set(0, 0, 0); m.run++; };
  const update = (dt, s, cam, cur) => {
    T += dt;
    for (const m of reef) {
      // half the groups live by the doors, the others keep them company across the tunnel
      const base = Math.floor((s - 14) / GAP), near = groups / 2 | 0, k = m.q % near, slot = base + ((((k - base) % near) + near) % near), door = m.q < near, side = (slot & 1 ? 1 : -1) * (door ? 1 : -1), cs = 8 + slot * GAP + (door ? -3.2 : 2.4), t = T * 0.23 + m.off;
      place(cs + Math.sin(t * 0.9 + m.i * 1.3) * 1.7, side * (3.35 + 0.75 * Math.sin(t * 1.3 + m.i * 2.1)), 0.55 + (m.i - per / 2) * 0.30 + 0.25 * Math.sin(t * 0.7 + m.i), to);
      if (m.slot !== slot) { m.slot = slot; m.seen = -0.25 * hash(m.q * 3 + m.i); place(cs + 2.5, side * (6.2 + hash(m.i * 5) * 1.6), to.y + 0.3, m.position); m.position.y += (hash(m.i * 9) - 0.5) * 0.8; m.v.set(side * -0.55, 0, 0.35); m.h = undefined; }
      m.seen = Math.min(1, m.seen + dt / 2.2); m.u.uSeen.value = soft(0, 1, m.seen);
      tmp.copy(to).sub(m.position); const d = tmp.length(); m.v.addScaledVector(tmp, dt * 0.55);
      const f = shove(m.position, cur, cam, 0.34, push); if (f) { m.fear = Math.min(1.6, m.fear + f * dt * 9); m.v.addScaledVector(push, dt * 16); }
      m.fear *= Math.exp(-dt * 1.1); m.v.multiplyScalar(Math.exp(-dt * (0.75 + m.fear * 0.5))); const sp = m.v.length(), cap = 0.6 + m.fear * 2.6; if (sp > cap) m.v.multiplyScalar(1 - (1 - cap / sp) * Math.min(1, dt * 8));
      m.position.addScaledVector(m.v, dt);
      { const q = -m.position.z; place(q, 0, 0, to); const dx = m.position.x - to.x, dy = m.position.y - to.y, R = Math.hypot(dx, dy); if (R < 2.45) { const e = (2.45 - R) / R; m.position.x += dx * e; m.position.y += dy * e; m.v.x += dx / R * dt; } if (m.position.y < -1.7) m.v.y += dt; }
      for (const o of reef) if (o !== m && o.q === m.q) { tmp.copy(m.position).sub(o.position); const D = tmp.length(), need = (m.L + o.L) * 0.62; if (D < need && D > 0.01) m.v.addScaledVector(tmp, (need - D) / D * dt * 2.2); } m.v.y *= Math.exp(-dt * 0.9);
      steer(m, m.v, dt, 2.0 + m.fear * 4, 0, 0.30 + m.fear * 0.25); m.u.uPh.value += dt * (3.0 + sp * 6 + m.fear * 8); m.u.uAmp.value = 0.6 + Math.min(1, sp) * 0.5 + m.fear * 0.3;
    }
    for (const m of big) {
      const b = m.b; if (!m.visible) { m.wait -= dt; if (m.wait <= 0) launch(m, s); else continue; }
      if (m.drive) { m.drive.tick(dt, Math.min(1, m.ov.length() * 0.8)); m.sp += (b[3] * (0.62 + 1.15 * m.drive.pull) - m.sp) * (1 - Math.exp(-dt * (m.drive.pull > 0.2 ? 2.4 : 0.7))); }      // each pull of the flippers pushes it on, and it slows a little while it glides
      const q = m.k += dt * (m.sp ?? b[3]) / m.len, [a, c, e] = m.pts, i = 1 - q;
      m.seen = Math.max(0, Math.min(1, m.seen + (q > 1.08 ? -dt / 2.4 : dt / 3))); m.u.uSeen.value = soft(0, 1, m.seen);
      // through the middle point, not just near it
      tmp.set(0, 0, 0); const mx = (j) => 2 * c.getComponent(j) - (a.getComponent(j) + e.getComponent(j)) / 2; for (let j = 0; j < 3; j++) { tmp.setComponent(j, i * i * a.getComponent(j) + 2 * i * q * mx(j) + q * q * e.getComponent(j)); m.v.setComponent(j, 2 * i * (mx(j) - a.getComponent(j)) + 2 * q * (e.getComponent(j) - mx(j))); }
      if (b[0].includes("dolphin") || b[0] == "bottlenose") { tmp.y += Math.sin(T * 1.1 + b[2]) * 0.35; m.v.y += Math.cos(T * 1.1 + b[2]) * m.len * 0.16; }
      if (m.drive) { m.lift = (m.lift || 0) + (m.drive.rise * 0.10 - (m.lift || 0)) * (1 - Math.exp(-dt * 5)); tmp.y += m.lift * b[2] * 0.5; }
      const f = b[2] < 10 ? shove(m.position, cur, cam, 0.3, push) : 0; if (f) m.ov.addScaledVector(push, dt * 5); m.ov.addScaledVector(m.off, -dt * 0.7).multiplyScalar(Math.exp(-dt * 1.1)); m.off.addScaledVector(m.ov, dt);
      if (m.off.length() > 2) m.off.setLength(2); m.position.copy(tmp).add(m.off); { place(-m.position.z, 0, 0, to); const dx = m.position.x - to.x, dy = m.position.y - to.y, R = Math.hypot(dx, dy), lim = 2.15 + b[2] * 0.16; if (R < lim) { m.position.x += dx / R * (lim - R); m.position.y += dy / R * (lim - R); } }
      if (m.drive) { steer(m, m.v, dt, 0.8, 0, 0.36); m.rotation.x += -m.lift * 0.35; m.rotation.z = -m.tn * 0.62 + b[8] * Math.sign(m.v.x); m.u.uTurn.value = m.tn * 0.7; } else { steer(m, m.v, dt, 1.4, b[8] * Math.sign(m.v.x), b[1] == 1 ? 0.6 : 0.34); m.u.uPh.value += dt * b[4] * (1 + m.ov.length()); m.u.uAmp.value = 0.8; }
      if ((q > 1.08 && m.seen <= 0) || -m.position.z < s - 5 - b[2] || -m.position.z > s + 60) { m.visible = false; m.wait = 5 + 9 * hash(m.run + b[2]) + (b[2] > 10 ? 14 : 0); }
    }
    // silver ring sits halfway between two doors, one per lap and a half
    const every = GAP * 3, n = Math.round((s + 9 - 20) / every), cs = 20 + Math.max(0, n) * every; if (cs !== ring) { ring = cs; gather = 0; } silver.visible = Math.abs(cs - s) < 34; gather = silver.visible ? Math.min(1, gather + dt / 3.2) : 0; const come = soft(0, 1, gather); silver.material.uniforms.uSeen.value = come * (1 - soft(26, 34, Math.abs(cs - s))); if (silver.visible) for (let i = 0; i < SN; i++) {
      const p = sf[i]; p.a += p.w * dt; const r = p.r * (1 + (1 - come) * 0.9) + Math.sin(p.a * 3 + T * 0.3) * 0.22, y = Math.sin(p.a) * r, z = cs + p.z + Math.sin(p.a * 2 + T * 0.4) * 0.5;
      place(z, Math.cos(p.a) * r * 1.12, y * 0.92 + 0.25, tmp); place(z, Math.cos(p.a + 0.05) * r * 1.12, Math.sin(p.a + 0.05) * r * 0.92 + 0.25, nx);
      O.position.set(tmp.x + p.dx, tmp.y + p.dy, tmp.z + p.dz); if (shove(O.position, cur, cam, 0.26, push)) { p.vx += push.x * dt * 22; p.vy += push.y * dt * 22; p.vz += push.z * dt * 22; }
      const D = Math.exp(-dt * 2.4); p.vx = (p.vx - p.dx * dt * 5) * D; p.vy = (p.vy - p.dy * dt * 5) * D; p.vz = (p.vz - p.dz * dt * 5) * D; p.dx += p.vx * dt; p.dy += p.vy * dt; p.dz += p.vz * dt; p.ph += dt * (6 + Math.hypot(p.vx, p.vy) * 6);
      nx.sub(tmp).multiplyScalar(p.w * 20); nx.x += p.vx; nx.y += p.vy; nx.z += p.vz; nx.add(O.position); O.lookAt(nx); O.scale.setScalar(p.L); O.updateMatrix(); silver.setMatrixAt(i, O.matrix); swim.array[i * 2] = p.ph;
    }
    silver.instanceMatrix.needsUpdate = true; swim.needsUpdate = true;
  };
  return { group: g, update, big, reef, launch };
}
