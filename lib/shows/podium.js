// What the booths stand on: a bank of sand with coral and kelp round it, drawn behind them in exactly the same perspective.
// It is a place, so it stays where it is: sand and plants never turn or sway, only the light on them moves. The booth is what you walk round.
import * as THREE from "three";
import { calm } from "./common.js";
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const L = new THREE.TextureLoader(), pics = {}; const pic = (n) => pics[n] ||= (() => { const t = L.load(`/reef/${n}`); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; if (n === "sand.jpg") t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const LIGHT = /* glsl */ `uniform float uT; uniform sampler2D map; varying vec2 q; varying vec3 p, N;
  float h1(vec2 a){ return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 a){ vec2 i=floor(a),f=fract(a); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  // the web of light that the surface throws on everything below it
  float net(vec2 a){ float t=uT*.5+20.; vec2 b=mod(a*6.2832,6.2832)-250., i=b; float c=1.; for(int n=0;n<4;n++){ float k=t*(1.-3.5/float(n+1)); i=b+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x)); c+=1./length(vec2(b.x/(sin(i.x+k)/.005),b.y/(cos(i.y+k)/.005))); } c=1.17-pow(c/4.,1.4); return clamp(pow(abs(c),8.),0.,1.); }
  float web(vec2 a){ return net(a+ns(a*3.)*.06)*.75+net(a*1.7+.3)*.35; }`;
const VS = "varying vec2 q; varying vec3 p, N; void main(){ q=uv; p=position; N=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";
const time = { value: 0 };
const paint = (map, frag, more = {}) => new THREE.ShaderMaterial({ uniforms: { uT: time, map: { value: map }, uR: { value: 1 }, ...more.uniforms }, vertexShader: more.vs || VS, fragmentShader: LIGHT + (more.head || "uniform float uR;") + `void main(){ ${frag} }`, transparent: true, side: THREE.DoubleSide, depthWrite: more.depth !== false });

/* a flat floor of sand. rim: how it ends */
const sand = (R, rise) => { const g = new THREE.PlaneGeometry(2, 2, 72, 72).rotateX(-Math.PI / 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { let x = a.getX(i), z = a.getZ(i); const m = Math.max(Math.abs(x), Math.abs(z)), l = Math.hypot(x, z) || 1; x *= m / l; z *= m / l; const r = Math.hypot(x, z); a.setXYZ(i, x * R, rise(r, Math.atan2(z, x)), z * R); } g.computeVertexNormals(); return g; };
const SAND = (edge) => `float r=length(p.xz)/uR; vec2 u=p.xz*.0021; vec3 t=mix(texture2D(map,u).rgb,texture2D(map,mat2(.8,-.6,.6,.8)*u*.71+.37).rgb,smoothstep(.35,.65,ns(u*3.))); t=t*t*1.35; float sun=max(N.y,0.), spot=exp(-r*r*1.5); vec3 c=t*(vec3(.16,.30,.46)+vec3(.62,.80,.86)*spot*sun); c+=t*vec3(.75,1.05,1.15)*web(p.xz*.0016)*(.35+.75*spot); c*=1.-.45*smoothstep(.55,1.,r); ${edge}`;

/* a cut-out picture of coral, standing up. It faces you, so it never looks like cardboard */
const stand_ = (name, w, x, y, z, flip) => { const [a, b] = { reefa: [1800, 1376], reefb: [1800, 1476], mound: [2000, 486], kelp: [800, 1997] }[name], h = w * b / a;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 24).translate(0, h / 2, 0), paint(pic(name + (innerWidth < 760 ? "-m.webp" : ".webp")), `vec4 t=texture2D(map,q,-.6); if(t.a<.12) discard; float g=dot(t.rgb,vec3(.3,.5,.2)); vec3 c=t.rgb*mix(vec3(.24,.38,.56),vec3(.80,.95,1.02),smoothstep(0.,.9,q.y)); c+=t.rgb*vec3(.8,1.1,1.2)*web(vec2(p.x+p.z,p.y)*.0014)*smoothstep(.1,.5,g)*.6*q.y; float a=smoothstep(.12,.55,t.a)*smoothstep(.0,.10,q.y); gl_FragColor=vec4(c*a,a);`, { vs: `varying vec2 q; varying vec3 p,N; void main(){ q=uv; ${flip ? "q.x=1.-q.x;" : ""} p=position; N=vec3(0.,1.,0.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }` })); m.position.set(x, y, z); m.material.premultipliedAlpha = true; m.material.alphaToCoverage = false; return m; };

// k: how big the plants are. left, right: how far out the plants may reach, so they keep clear of the words
const bank = (R, left, k = 1, right = 9) => { const g = new THREE.Group(), Q = R * 1.55, s = new THREE.Mesh(sand(Q, (r, a) => -R * 0.20 * ss(0.56, 1, r) + Math.sin(a * 3 + r * 9) * R * 0.010 * ss(0.5, 0.8, r)), paint(pic("sand.jpg"), SAND("float a=1.-smoothstep(.62,1.,r+(ns(p.xz*.006)-.5)*.16); gl_FragColor=vec4(c*a,a);"), { depth: false })); s.material.uniforms.uR.value = Q; s.material.premultipliedAlpha = true; g.add(s);
  const put = (n, w, x, z, y, f) => g.add(stand_(n, w * k * R, Math.min(right - w * k * 0.3, Math.max(x, left + w * k / 2)) * R, y * R * k, z * R, f)); put("kelp", 0.40, -0.98, -0.95, -0.12); put("kelp", 0.34, 1.34, -0.85, -0.12, true); put("reefa", 0.86, -0.98, -0.42, -0.10); put("reefb", 0.80, 1.14, -0.34, -0.10); put("mound", 0.90, 0.92, 0.78, -0.16); put("mound", 0.60, -0.98, 0.74, -0.15, true); return g; };

export function podium(host) {
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }), cv = gl.domElement; gl.debug.checkShaderErrors = !!window.__check; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor(0, 0); cv.className = "podium"; cv.setAttribute("aria-hidden", "true"); host.prepend(cv);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(); let it = null, wait = 0, was = 0, shown = 0;
  const clear = () => { if (it) { scene.remove(it); it.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); it = null; } };
  return {
    cv,
    /** P: how far away we stand. ox, oy: the point we look straight at. at: { x, y, z, R (all in pixels), tilt (degrees), left, right, plants } */
    size(W, H, P, ox, oy, at) { const n = 10, k = n / P; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); gl.setSize(W, H, false); cam.projectionMatrix.makePerspective(-ox * k, (W - ox) * k, oy * k, -(H - oy) * k, n, P * 4); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.position.set(ox, -oy, P); cam.updateMatrixWorld();
      clear(); it = new THREE.Group(); const b = bank(at.R, at.left, at.plants, at.right); b.position.z = at.z; it.add(b); it.position.set(at.x, -at.y, 0); it.rotation.x = at.tilt * Math.PI / 180; scene.add(it); it.traverse((m) => { if (m.isMesh) m.frustumCulled = false; }); wait = 0; },
    /** the light is slow, so thirty pictures a second are plenty */
    draw(dt, a) { time.value += calm ? 0 : dt; if (a !== shown) { cv.style.opacity = shown = a; cv.style.visibility = a > 0.01 ? "visible" : "hidden"; } if (!it || a < 0.01 || (wait -= dt) > 0 || (calm && was++ > 90)) return; wait = 0.03; gl.render(scene, cam); },
    end() { clear(); gl.dispose(); gl.forceContextLoss(); cv.remove(); },
  };
}
