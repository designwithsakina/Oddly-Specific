// Every animal is one picture wrapped on a rounded body. The head steers, the body follows.
import * as THREE from "three";
import { body } from "./body.js"; import DEPTH from "./depth.js";
import { place, yaw, hash, time, WATER, COMMON, GAP, SLOTS } from "./sea.js";
import { fishGeometry } from "./silver.js"; import { wake, reset, shoal } from "../shows/swim.js";
import { shell, swimmer, uniforms as wings, FLAP } from "./turtle.js";
const loader = new THREE.TextureLoader(), V = () => new THREE.Vector3(), soft = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// nobody pops up. An animal comes out of the blue it swims in: first only a shade of the water behind it, then itself. The same on the way out
const VEIL = /* glsl */ `uniform float uSeen; vec4 veil(vec3 c,float a,vec3 w){ if(uSeen>.999) return vec4(c,a); float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); a*=clamp(uSeen*2.3-n*.3,0.,1.); if(a<.02) discard; return vec4(mix(water(normalize(w-cameraPosition)),c,uSeen*uSeen*(3.-2.*uSeen)),a); }\n`;

const VERT = /* glsl */ `
  uniform float uKind,uPh,uBend,uAmp; varying vec2 vUv; varying vec3 vN,w;
  #if defined(PUFF) || defined(LIVE)
  attribute vec2 pro;
  #endif
  #ifdef LIVE
  // the ones you see up close. stiff: how much of the body keeps still and leaves the work to the tail. fins above and below ripple, and the mouth opens
  uniform float uStiff,uFlap,uGape,uMouth; varying float vMouth,vLean;
  #endif
  #ifdef PUFF
  uniform float uPuff;      // pro: where the middle of the body is in this slice, and how tall it is there
  // a pufferfish, filling up: a ball grows inside it until it is the shape of the ball. the face and the tail stay as they were
  void puff(inout vec3 p, inout vec3 N, vec2 b){ float s=.5-p.z, q=(s-.455)/.315, R=.262*sqrt(max(0.,1.-q*q))*uPuff, v=(p.y-b.x)/b.y, k=clamp(v,-1.,1.), grow=smoothstep(0.,.05,R-b.y), H=max(b.y,R); float side=p.x<0.||(p.x==0.&&N.x<0.)?-1.:1.;
    p.y=mix(b.x,-.012,grow*uPuff)+k*H+(v-k)*b.y; if(abs(v)<1.) p.x=side*max(abs(p.x),R*.94*sqrt(1.-k*k)*smoothstep(1.,.96,abs(v))); vec3 B=normalize(vec3(side*sqrt(1.-k*k)+side*.001,k,-q*.95)); N=normalize(mix(N,B,grow*.9)); }
  #endif
  #ifdef SPIKE
  attribute vec3 aAt; varying float vT; float rnd(float n){ return fract(sin(n*91.7)*4375.5); }
  #endif
  void main(){ vec3 p=position; vec3 N=normal; float y0=position.y;
    #ifdef SPIKE
    p=aAt; y0=aAt.y; vec3 S=vec3(sign(aAt.x),0.,0.); puff(p,S,pro); float up=smoothstep(.25,.9,uPuff), ln=(.030+.030*rnd(aAt.z*7.+aAt.y))*up; vec3 D=normalize(S+vec3(0.,0.,-.30)), T1=normalize(cross(D,vec3(.3,.9,.2))), T2=cross(D,T1); p+=D*(position.z*ln-.006)+(T1*position.x+T2*position.y)*.0065*up; N=normalize(D*.4+T1*position.x+T2*position.y); vT=position.z;
    #elif defined(PUFF)
    puff(p,N,pro);
    #endif
    float s=.5-p.z, e=s*s; vUv=uv;
    #ifdef LIVE
    { float fin=max(0.,abs(y0-pro.x)-pro.y)*smoothstep(.10,.22,s)*smoothstep(.90,.74,s), q=uPh-s*4.4; float h=smoothstep(.085,0.,s), m=p.y-uMouth;
      // the body waves. the tail is a firm fan: it swings from its joint, a little later than the body, and keeps its length
      float J=.77, b=min(s,J), A=uAmp*mix(.010+.120*b*b,.004+.115*smoothstep(.60,1.,b+.10),uStiff), qb=uPh-b*4.4, k0=-cos(qb)*4.4*A+sin(qb)*uAmp*.24*b*(1.-uStiff), l=max(0.,s-J), k1=clamp(uAmp*mix(.60,.42,uStiff)*sin(uPh-J*4.4-2.15),-.95,.95), an=mix(k0,k1,clamp(l/.16,0.,1.)*.85);
      float lean=l>0.?tan(an):k0; p.x+=sin(qb)*A+l*sin(an)+uBend*mix(e-.10,smoothstep(.45,1.,s)*.55,uStiff)*.62+(sin(uFlap*.55-s*13.)*.20+sin(q-.9)*uAmp*.16-uBend*.22)*fin; p.z+=l*(1.-cos(an)); N.z-=N.x*lean*.9-N.x*uBend*s*1.1; vLean=-lean*sign(N.x+.0001);
      p.z+=uGape*.026*h*smoothstep(.10,.0,abs(m)); p.y+=sign(m)*uGape*.020*h; vMouth=(1.-smoothstep(.004,.021,length(vec2(s*.50,(m+.004)*1.7))))*uGape; }
    #else
    if(uKind<.5){ float a=uAmp*(.012+.115*e); float q=uPh-s*4.6; p.x+=sin(q)*a+uBend*(e-.12)*.55; N.z+=N.x*(cos(q)*4.6*a+uBend*s*1.1); }            // fish and sharks: side to side
    else { float a=uAmp*(.010+.075*e); float q=uPh-s*3.4; p.y+=sin(q)*a; p.x+=uBend*(e-.12)*.5; N.z-=N.y*cos(q)*3.4*a; }              // dolphins and whales: up and down
    #endif
    vec4 W=modelMatrix*vec4(p,1.); w=W.xyz; vN=mat3(modelMatrix)*N; gl_Position=projectionMatrix*viewMatrix*W; }`;
const FRAG = WATER + VEIL + /* glsl */ `
  uniform sampler2D map; uniform float uTime,uMute; varying vec2 vUv; varying vec3 vN,w;
  #ifdef LIVE
  varying float vMouth,vLean; uniform float uLit;
  #endif
  #ifdef FIN
  varying vec2 vF;
  #endif
  void main(){ vec4 t=texture2D(map,vUv); float a=(t.a-.45)/max(fwidth(t.a),.001)+.5; if(a<.05) discard; vec3 N=normalize(vN), v=normalize(w-cameraPosition);
    #ifdef FIN
    a=smoothstep(1.,.80,vF.x+.05*cos(vF.y*26.))*smoothstep(1.,.86,abs(vF.y))*(.96-.34*vF.x); t.rgb*=.93+.13*cos(vF.y*26.); if(a<.02) discard;      // a side fin: its own rays, thinner towards the edge
    #endif
    float g=dot(t.rgb,vec3(.3,.55,.15)); vec3 c=mix(vec3(g)*vec3(.62,.92,1.08),t.rgb,uMute);                                       // sit it in the same blue as the site
    float up=N.y*.5+.5; c*=mix(vec3(.16,.34,.48),vec3(1.10,1.22,1.18),smoothstep(.12,.95,up)); c+=t.rgb*vec3(.9,1.35,1.35)*caustic(w.xz*2.6+w.y*1.2,uTime)*smoothstep(.35,.9,up);
    c+=vec3(.10,.30,.42)*pow(1.-abs(dot(N,v)),3.)*smoothstep(.2,1.,up)*.8; 
    #ifdef LIVE
    c*=1.+uLit*(.28+clamp(vLean*.85,-.34,.42)); c+=t.rgb*vec3(.55,.85,1.)*uLit*smoothstep(.10,.60,vLean)*.22; c=mix(c,vec3(.050,.018,.028),clamp(vMouth*1.5,0.,.92));
    #endif
    gl_FragColor=veil(sink(c,w),clamp(a,0.,1.),w); }`;
/* The side fins. Each fish already has one painted on it: that piece of the picture is lifted off the body, hinged where it grows and set beating.
   at: where it grows. way: which way it points, up from straight back. reach, half: how long, and half its angle. pic: where it is in the picture, if that is not the same */
const FINS = { puffer: { at: [0.335, 0.50], way: 0, reach: 0.150, half: 0.92 }, clown: { at: [0.280, 0.53], way: -0.14, reach: 0.160, half: 0.84 }, boxfish: { at: [0.262, 0.66], way: 0, reach: 0.115, half: 0.74, pic: { at: [0.285, 0.70], back: -1, reach: 0.118, half: 0.40 } }, mandarin: { at: [0.240, 0.57], way: -0.05, reach: 0.250, half: 0.64 },
  anthias: { at: [0.235, 0.54], way: -0.14, reach: 0.180, half: 0.44, pic: { half: 0.34 } }, moorish: { at: [0.255, 0.68], way: 0.70, reach: 0.125, half: 0.72 }, "powder-blue": { at: [0.245, 0.57], way: 0.28, reach: 0.160, half: 0.58 }, queen: { at: [0.255, 0.60], way: 0.05, reach: 0.160, half: 0.64 } };
const FINV = /* glsl */ `uniform float uPh,uBend,uAmp,uStiff,uFlap,uOpen,uRow; uniform vec3 uRoot; attribute vec2 fan; varying vec2 vUv,vF; varying vec3 vN,w; varying float vMouth;
  #ifdef PUFF
  uniform float uPuff;
  #endif
  void main(){ vUv=uv; vF=fan; vMouth=0.; float sd=position.z, l=position.x, s=uRoot.x, e=s*s, lag=uFlap-fan.x*.95+fan.y*.55, th=clamp(uOpen+uRow*sin(lag),.05,1.5), th1=clamp(uOpen+uRow*sin(uFlap),.05,1.5); th=mix(th1,th,fan.x);
    float d=uRoot.z; vec3 p=vec3(0.,uRoot.y,.5-s);
    #ifdef PUFF
    { float q=(s-.455)/.315, R=.262*sqrt(max(0.,1.-q*q))*uPuff; d=max(d,R*.94); }
    #endif
    p.x=sd*(d+.004+l*sin(th)*1.7); p.z-=l*cos(th); p.y+=position.y+l*uRow*.42*cos(lag);
    p.x+=sin(uPh-s*4.4)*uAmp*mix(.010+.120*e,.004,uStiff)+uBend*mix(e-.10,0.,uStiff)*.62;
    vec4 W=modelMatrix*vec4(p,1.); w=W.xyz; vN=mat3(modelMatrix)*vec3(sd*cos(th),.25,sin(th)*.8); gl_Position=projectionMatrix*viewMatrix*W; }`;
const fans = {}, fan = (name) => { if (fans[name]) return fans[name]; const F = FINS[name], D = DEPTH[name], q = { at: F.at, back: 1, way: F.way, reach: F.reach, half: F.half, ...F.pic }, P = [], U = [], A = [], idx = [], nu = 8, nt = 10;
  for (const sd of [1, -1]) { const o = P.length / 3; for (let j = 0; j <= nt; j++) for (let i = 0; i <= nu; i++) { const t = j / nt * 2 - 1, l = i / nu, k = l * (1 - 0.14 * t * t), a = F.way + t * F.half, b = q.way + t * q.half, wide = 0.012 * t * (1 - l); P.push(k * F.reach * Math.cos(a), k * F.reach * Math.sin(a) + wide, sd); U.push(q.at[0] + q.back * k * q.reach * Math.cos(b), 1 - q.at[1] + (k * q.reach * Math.sin(b) + wide) / D.r); A.push(l, t); if (i < nu && j < nt) { const v = o + j * (nu + 1) + i; idx.push(v, v + 1, v + nu + 1, v + 1, v + nu + 2, v + nu + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setAttribute("fan", new THREE.Float32BufferAttribute(A, 2)); g.setIndex(idx); const [u, v] = F.at; return (fans[name] = { g, root: new THREE.Vector3(u, (0.5 - v) * D.r, D.z[Math.round(v * 32) * 73 + Math.round(u * 72)] / 1000) }); };
const mouthOf = (g) => { const P = g.attributes.position; let y = 0, n = 0; for (let i = 0; i < P.count; i++) if (P.getX(i) > 0.004 && P.getZ(i) > 0.455) { y += P.getY(i); n++; } return n ? y / n : 0; };
const cache = {};
const QUILL = WATER + VEIL + /* glsl */ `uniform float uTime; varying vec3 vN,w; varying float vT; void main(){ vec3 N=normalize(vN); vec3 c=mix(vec3(.62,.50,.36),vec3(1.,.95,.84),vT)*mix(vec3(.30,.44,.56),vec3(1.10,1.16,1.10),N.y*.5+.5); gl_FragColor=veil(sink(c,w),1.,w); }`;
let quills = null; // each slice of the body: its middle and half its height, without the fins
const slices = (g) => { if (g.attributes.pro) return; const P = g.attributes.position, by = {}; for (let i = 0; i < P.count; i++) { const k = P.getZ(i).toFixed(4), c = (by[k] ||= [9, -9]); if (Math.abs(P.getX(i)) > 0.010) { c[0] = Math.min(c[0], P.getY(i)); c[1] = Math.max(c[1], P.getY(i)); } } const o = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { const c = by[P.getZ(i).toFixed(4)], ok = c[1] > c[0]; o[i * 2] = ok ? (c[0] + c[1]) / 2 : 0; o[i * 2 + 1] = ok ? (c[1] - c[0]) / 2 + 0.008 : 0.02; } g.setAttribute("pro", new THREE.BufferAttribute(o, 2)); };
const spikes = (g) => { if (quills) return quills; const P = g.attributes.position, S = g.attributes.pro, pr = [], at = [], pos = [], idx = []; for (let i = 0, k = 0; i < P.count && k < 340; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), s = 0.5 - z; if (Math.abs(x) < 0.012 || s < 0.22 || s > 0.74 || hash(i * 1.7) > 0.22) continue; const b = pos.length / 3; for (const [a, c, t] of [[1, 0, 0], [-0.5, 0.87, 0], [-0.5, -0.87, 0], [0, 0, 1]]) { pos.push(a, c, t); at.push(x, y, z); pr.push(S.getX(i), S.getY(i)); } idx.push(b, b + 1, b + 3, b + 1, b + 2, b + 3, b + 2, b, b + 3); k++; }
  quills = new THREE.BufferGeometry(); quills.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); quills.setAttribute("aAt", new THREE.Float32BufferAttribute(at, 3)); quills.setAttribute("pro", new THREE.Float32BufferAttribute(pr, 2)); quills.setAttribute("normal", new THREE.Float32BufferAttribute(pos.map(() => 0), 3)); quills.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); quills.setIndex(idx); return quills; };
/** live: one you see up close, with working fins and a mouth (lib/shows/swim.js moves it) */
export function make(name, kind, mute, puffs, live) {
  const c = cache[name] ||= { g: body(name), t: Object.assign(loader.load(`/tunnel/sea/${name}.webp`), { anisotropy: 4 }) };
  const u = { ...COMMON, map: { value: c.t }, uKind: { value: kind }, uPh: { value: hash(kind + Object.keys(cache).length) * 6 }, uBend: { value: 0 }, uAmp: { value: 1 }, uMute: { value: mute }, uSeen: { value: 0 } };
  const m = new THREE.Mesh(c.g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, alphaToCoverage: true, defines: { ...(puffs && { PUFF: 1 }), ...(live && { LIVE: 1 }) } })); m.frustumCulled = false; m.u = u;
  if (live) { slices(c.g); const bare = live === "bare" || !FINS[name], f = bare ? null : fan(name); Object.assign(u, { uLit: { value: 0.25 }, uStiff: { value: 0 }, uFlap: { value: u.uPh.value }, uGape: { value: 0 }, uMouth: { value: (c.mouth ??= mouthOf(c.g)) }, uOpen: { value: 0.35 }, uRow: { value: 0.3 }, uRoot: { value: f?.root || null } }); if (bare) return m; const n = new THREE.Mesh(f.g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: FINV, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: false, defines: { FIN: 1, ...(puffs && { PUFF: 1 }) } })); n.frustumCulled = false; m.add(n); m.fins = n; }
  if (puffs) { slices(c.g); u.uPuff = { value: 0 }; const q = new THREE.Mesh(spikes(c.g), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: QUILL, side: THREE.DoubleSide, defines: { PUFF: 1, SPIKE: 1, ...(live && { LIVE: 1 }) } })); q.frustumCulled = false; q.onBeforeRender = () => {}; m.add(q); m.quills = q; }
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
  const near = phone ? 3 : 6, groups = near * 3, per = phone ? 4 : 6;      // three small shoals to every door: one beside it, one across from it, one overhead
  const kin = (q) => (q + (q / near | 0) * 2) % 6;      // no two shoals at the same door are the same kind
  for (let q = 0; q < groups; q++) for (let i = 0; i < per; i++) { const R = REEF[kin(q)], m = make(R[0], 0, R[2], false, phone ? "bare" : true); m.u.uLit.value = 0.6; wake(m, R[0] === "anthias" ? "small" : "reef"); Object.assign(m, { flee: V(), q, i, L: REEF[kin(q)][1] * (0.78 + 0.42 * hash(q * 9 + i)), v: V(), fear: 0 }); m.size = m.L; m.scale.set(m.L * 0.55, m.L, m.L); g.add(m); reef.push(m); } const crews = Array.from({ length: groups }, (_, q) => reef.filter((m) => m.q === q));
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
    // each group is a small shoal of its own, on a round of its own beside the glass
    for (const G of crews) { const q = G[0].q, k = q % near, high = q >= near * 2, base = Math.floor((s - 14) / GAP), slot = base + ((((k - base) % near) + near) % near), door = q < near, side = (slot & 1 ? 1 : -1) * (door ? 1 : -1), cs = 8 + slot * GAP + (high ? 6.2 : door ? -3.2 : 2.4), pace = 0.27 + 0.05 * hash(q * 3);
      const round = (t, o) => high ? place(cs + Math.sin(t) * 3.0, side * (0.9 + 1.9 * Math.cos(t * 0.8)), 2.75 + 0.35 * Math.sin(t * 1.3 + q), o) : place(cs + Math.sin(t) * 2.3, side * (3.45 + 0.65 * Math.cos(t)), 0.62 + 0.42 * Math.sin(t * 1.37 + q), o), a = (G.t = (G.t ?? hash(q) * 6) + dt * pace * (1 + 0.35 * Math.sin(T * 0.3 + q))) * (q & 1 ? 1 : -1); round(a, to); round(a + 0.05 * (q & 1 ? 1 : -1), tmp); tmp.sub(to).multiplyScalar(pace / 0.05);
      if (G.slot !== slot) { G.slot = slot; G.seen = -0.25 * hash(q * 3); for (const m of G) { m.position.copy(to); m.position.x += side * (2.2 + hash(m.i * 5)); m.position.y += (hash(m.i * 9 + q) - 0.5) * 0.9; m.position.z += (hash(m.i * 4 + q) - 0.5) * 1.2; reset(m, Math.atan2(-side, 0.6)); m.v.set(-side * 0.5, 0, 0.3); m.fear = 0; } }
      G.seen = Math.min(1, G.seen + dt / 2.2); const near_ = Math.abs(cs - s) < 30; for (const m of G) { m.visible = near_; m.u.uSeen.value = soft(0, 1, G.seen); const f = shove(m.position, cur, cam, 0.34, push); if (f > 0.12 && m.fear < 0.5) { m.fear = 1; m.flee.copy(push).normalize(); m.s.rest = m.s.kick = 0; } }
      if (near_) shoal(G, to, tmp, dt, { cruise: 0.72, wide: 0.85, tilt: 0.34 });
      for (const m of G) { place(-m.position.z, 0, 0, to); const dx = m.position.x - to.x, dy = m.position.y - to.y, R = Math.hypot(dx, dy) || 0.01; if (R < 2.45) { const e = (2.45 - R) / R * Math.min(1, dt * 9); m.position.x += dx * e; m.position.y += dy * e; } if (m.position.y < -0.7) m.position.y += (-0.7 - m.position.y) * Math.min(1, dt * 2); } }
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
    const every = GAP * 2, n = Math.round((s + 9 - 20) / every), cs = 20 + Math.max(0, n) * every; if (cs !== ring) { ring = cs; gather = 0; } silver.visible = Math.abs(cs - s) < 34; gather = silver.visible ? Math.min(1, gather + dt / 3.2) : 0; const come = soft(0, 1, gather); silver.material.uniforms.uSeen.value = come * (1 - soft(26, 34, Math.abs(cs - s))); if (silver.visible) for (let i = 0; i < SN; i++) {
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
