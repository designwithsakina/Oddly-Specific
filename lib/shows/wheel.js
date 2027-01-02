// The ship's wheel: solid brass, made the way the portal doors are. Turned spokes and grips, a stepped rim, a hub with our name cut into it.
// One wheel, shared by the campaigns and by the pitches. It is lit by the water above it, so the light stays where it is while the brass turns through it.
import * as THREE from "three";
import { calm } from "./common.js";
export const REACH = 1.40, STEP = Math.PI / 4; // the rim is 1, the grips end at REACH. Eight of them, so one card to a grip is an eighth of a turn
const VIEW = 1.56, FAR = 9; // how much of the wheel's own space the canvas shows, and how far away we stand
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

/* ---- the shapes. Every point carries how open it is to the water (1) or how deep in a corner (0), which is where the green gathers ---- */
const crisp = (pts, b = 0.007) => { const o = []; pts.forEach((c, i) => { const a = pts[i - 1], d = pts[i + 1]; if (!a || !d) return o.push(c); const f = (q) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]), k = Math.min(b, l * 0.42) / l; return [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k, c[2]]; }; const s = f(a), e = f(d); o.push(s, [(s[0] + e[0]) / 4 + c[0] / 2, (s[1] + e[1]) / 4 + c[1] / 2, c[2]], e); }); return o; };
const lathe = (pts, seg, to = "z") => { // corners are doubled up, so edges stay crisp but catch a thin line of light
  const n = pts.length, q = new THREE.LatheGeometry(pts.map((a) => new THREE.Vector2(Math.max(a[0], 0), a[1])), seg), open = new Float32Array(q.attributes.position.count); for (let i = 0; i < open.length; i++) open[i] = pts[i % n][2] ?? 1; q.setAttribute("open", new THREE.BufferAttribute(open, 1)); if (to === "z") q.rotateX(Math.PI / 2); return q;
};
const turned = (keys, open = () => 1) => { const o = []; for (let i = 1; i < keys.length; i++) { const [a, p] = keys[i - 1], [b, r] = keys[i], n = Math.max(3, Math.ceil(Math.max(Math.abs(b - a) / 0.012, Math.abs(r - p) / 0.004))); for (let k = i === 1 ? 0 : 1; k <= n; k++) { const t = k / n, round = r === 0 ? Math.sqrt(1 - t * t) : 1 - t * t * (3 - 2 * t); o.push([r + (p - r) * round, a + (b - a) * t, open(a + (b - a) * t)]); } } return o; };
const near = (x, list, w = 0.016) => { let v = 1; for (const p of list) v = Math.min(v, Math.min(1, 0.18 + Math.abs(x - p) / w)); return v; };
const bead = (c, z, w) => [...Array(15).keys()].map((i) => { const a = Math.PI * (1 - i / 14); return [c + Math.cos(a) * w, z + Math.sin(a) * w, 0.55 + 0.45 * Math.sin(a)]; });
const RIM = [[0.764, -0.050, 0.8], [0.764, 0.020, 0.8], ...bead(0.784, 0.042, 0.020), [0.809, 0.036, 0.12], [0.815, 0.038, 0.2], ...[...Array(25).keys()].map((i) => { const u = i / 12 - 1; return [0.882 + u * 0.064, 0.044 + 0.036 * (1 - u * u) ** 0.8, 0.45 + 0.55 * (1 - u ** 6)]; }), [0.949, 0.038, 0.2], [0.955, 0.036, 0.12], ...bead(0.980, 0.042, 0.020), [1.000, 0.020, 0.8], [1.000, -0.050, 0.8], [0.985, -0.064, 1], [0.780, -0.064, 1], [0.764, -0.050, 0.8]].reverse();
const HUB = crisp([[0.0, -0.09, 1], [0.270, -0.09, 1], [0.292, -0.066, 1], [0.292, 0.052, 0.8], [0.280, 0.074, 1], [0.250, 0.080, 1], [0.243, 0.066, 0.25], [0.236, 0.062, 0.3], [0.158, 0.062, 0.3], [0.150, 0.074, 0.6], [0.146, 0.100, 1], [0.132, 0.110, 1], [0.102, 0.110, 1], [0.096, 0.098, 0.2], [0.089, 0.098, 0.2], [0.086, 0.126, 0.9], [0.074, 0.148, 1], [0.050, 0.164, 1], [0.024, 0.171, 1], [0.0, 0.173, 1]], 0.006);
const SPOKE = turned([[0.23, 0.046], [0.302, 0.046], [0.312, 0.058], [0.330, 0.062], [0.348, 0.058], [0.356, 0.042], [0.385, 0.031], [0.450, 0.034], [0.545, 0.050], [0.590, 0.050], [0.655, 0.036], [0.692, 0.031], [0.700, 0.046], [0.716, 0.052], [0.732, 0.046], [0.740, 0.038], [0.790, 0.044]], (s) => near(s, [0.292, 0.358, 0.694, 0.742, 0.77]));
const GRIP = turned([[0.96, 0.046], [1.004, 0.050], [1.016, 0.058], [1.032, 0.061], [1.048, 0.057], [1.056, 0.038], [1.082, 0.031], [1.118, 0.036], [1.186, 0.054], [1.240, 0.0585], [1.290, 0.054], [1.334, 0.041], [1.342, 0.040], [1.350, 0.046], [1.362, 0.049], [1.378, 0.045], [REACH, 0]], (s) => near(s, [1.001, 1.060, 1.338], 0.014));

/* ---- our name, cut round the hub ---- */
const cut = (font) => { const S = 1024, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, S, S); x.fillStyle = x.strokeStyle = "#000"; x.font = `500 104px ${font}`; x.textAlign = "center"; x.textBaseline = "middle"; const word = "ODDLY SPECIFIC", R = S / 2 * 0.815; // two halves of a ring
  for (const half of [0, 1]) { const w = [...word].map((k) => x.measureText(k).width + 15), all = w.reduce((a, b) => a + b, 0); let s = -all / 2; [...word].forEach((k, i) => { const a = (s + w[i] / 2) / R + half * Math.PI; s += w[i]; x.save(); x.translate(S / 2 + Math.sin(a) * R, S / 2 - Math.cos(a) * R); x.rotate(a); x.fillText(k, 0, 4); x.restore(); }); const a = half * Math.PI + Math.PI / 2; x.beginPath(); x.arc(S / 2 + Math.sin(a) * R, S / 2 - Math.cos(a) * R, 11, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };

/* ---- the sea round it: bright surface above, deep blue below, a warm sandy light from the floor. Brass is mostly what it reflects ---- */
const SEA = `varying vec3 d; void main(){ vec3 n=normalize(d); float up=n.y; vec3 c=mix(vec3(.006,.030,.085),vec3(.040,.200,.400),smoothstep(-.35,.55,up)); c=mix(c,vec3(.004,.016,.045),smoothstep(.10,-.75,up));
  float a=atan(n.x,n.z), rays=.5+.5*sin(a*7.+sin(a*3.)*2.); c+=vec3(4.6,5.2,5.0)*smoothstep(.52,.93,up)*(.55+.45*rays); c+=vec3(.55,1.15,1.45)*smoothstep(.10,.55,up)*pow(rays,3.)*.55;
  c+=vec3(9.5,8.8,7.6)*smoothstep(.93,.985,dot(n,normalize(vec3(-.52,.50,.69)))); c+=vec3(1.6,3.0,3.6)*smoothstep(.88,.97,dot(n,normalize(vec3(.78,.08,.62)))); c+=vec3(.42,.36,.24)*smoothstep(-.25,-.8,up)*smoothstep(-.3,.8,n.z); gl_FragColor=vec4(c,1.); }`;

let one = null;
const make = () => {
  const el = document.createElement("canvas"), narrow = Math.min(innerWidth, innerHeight) < 760 && matchMedia("(pointer:coarse)").matches; el.className = "wood"; el.setAttribute("aria-hidden", "true");
  const gl = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true, powerPreference: "high-performance" }); gl.debug.checkShaderErrors = !!window.__check; gl.setClearColor(0, 0); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(2 * Math.atan(VIEW / FAR) * 180 / Math.PI, 1, 4, 14); cam.position.z = FAR; const lean = new THREE.Group(), spin = new THREE.Group(); lean.add(spin); scene.add(lean);
  const wrap = () => { const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: SEA }))); const pm = new THREE.PMREMGenerator(gl), tone = gl.toneMapping; gl.toneMapping = THREE.NoToneMapping; scene.environment?.dispose(); scene.environment = pm.fromScene(env, 0.012).texture; gl.toneMapping = tone; pm.dispose(); }; wrap();
  const sun = new THREE.DirectionalLight(0xfff1d8, 2.3); sun.position.set(-2.6, 4.6, 4.4); sun.castShadow = true; sun.shadow.mapSize.setScalar(narrow ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 1, far: 12 }); sun.shadow.radius = 3.5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.022; scene.add(sun);
  const T = (n) => { const t = new THREE.TextureLoader().load(`/tunnel/tex/${n}.webp`, () => { last = ""; }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }, orm = T("hatch-orm-m"), uTime = { value: 0 }, uAge = { value: 0.18 }; let last = "";
  const M = (o = {}, letters = null) => { const m = new THREE.MeshStandardMaterial({ color: 0xd9a04a, metalness: 1, roughness: 0.225, ...o }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime, uAge, uOrm: { value: orm }, uCut: { value: letters } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float open; varying float vOpen; varying vec3 vAt,vSea;").replace("#include <project_vertex>", "#include <project_vertex>\nvec4 own=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nown=instanceMatrix*own;\n#endif\nvAt=own.xyz; vSea=(modelMatrix*own).xyz; vOpen=open;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying float vOpen; varying vec3 vAt,vSea; uniform float uTime,uAge; uniform sampler2D uOrm; ${letters ? "uniform sampler2D uCut;" : ""}
      float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
      float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fb(vec3 p){ return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*9.1)*.08; }
      float threads(vec2 p,float t){ p-=250.; vec2 q=p; float c=1.,k=.005; for(int n=0;n<4;n++){ float s=t*(1.-3.5/float(n+1)); q=p+vec2(cos(s-q.x)+sin(s+q.y),sin(s-q.y)+cos(s+q.x)); c+=1./length(vec2(p.x/(sin(q.x+s)/k),p.y/(cos(q.y+s)/k))); } c/=4.; c=1.17-pow(c,1.4); return pow(abs(c),8.); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      float grime=fb(vAt*5.5), fine=fb(vAt*27.+4.), rub=texture2D(uOrm,vAt.xy*.42+.5).g; float deep=1.-vOpen;
      float tarnish=smoothstep(.62-.34*uAge,1.02-.30*uAge,grime*.74+fine*.24+deep*.34);                       // brown, where hands don't reach
      float green=smoothstep(.66-.20*uAge,.98-.20*uAge,deep*.70+grime*.44+fine*.20)*smoothstep(.0,.5,uAge+.12); // verdigris in the corners
      ${letters ? "vec2 cu=vAt.xy/(2.*.236)+.5; float ink=1.-texture2D(uCut,cu).r; tarnish=max(tarnish,.45); " : ""}
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.300,.158,.052),tarnish*(.55+.35*uAge)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.300,.255),green*.86);
      diffuseColor.rgb*=mix(1.,.55,deep*.8); ${letters ? "diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.020,.012),ink*.93);" : ""}`)
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor=roughness+(fine-.5)*.20+(rub-.5)*.16; roughnessFactor=mix(roughnessFactor,.56,tarnish*.75); roughnessFactor=mix(roughnessFactor,.90,green); ${letters ? "roughnessFactor=mix(roughnessFactor,.7,ink);" : ""} roughnessFactor=clamp(roughnessFactor,.14,1.);`)
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor=mix(metalness,.25,green*.9);")
      .replace("#include <normal_fragment_maps>", `{ // small dents and scratches, felt more than seen
        float e=.010; vec3 q=vAt*19.; float b=fb(q); vec3 dn=vec3(fb(q+vec3(e*19.,0,0))-b,fb(q+vec3(0,e*19.,0))-b,fb(q+vec3(0,0,e*19.))-b); normal=normalize(normal-dn*(.10+.55*green+.16*tarnish)); 
        ${letters ? "vec2 px=vec2(1./600.,0.); float gx=texture2D(uCut,cu+px.xy).r-texture2D(uCut,cu-px.xy).r, gy=texture2D(uCut,cu+px.yx).r-texture2D(uCut,cu-px.yx).r; normal=normalize(normal-vec3(gx,gy,0.)*1.1);" : ""} }`)
      .replace("#include <aomap_fragment>", "{ float ao=mix(.30,1.,vOpen); reflectedLight.indirectSpecular*=ao; reflectedLight.indirectDiffuse*=ao; reflectedLight.directSpecular*=mix(.5,1.,vOpen); }")
      .replace("#include <opaque_fragment>", `float net=threads(vSea.xy*2.3+vec2(0.,uTime*.10),uTime*.40+20.); outgoingLight*=.90+net*.62; outgoingLight+=vec3(.015,.050,.075)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.); outgoingLight=mix(outgoingLight,vec3(.010,.070,.170),clamp(.07-vSea.y*.075,.02,.20)); // and a little of the water between us
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => (letters ? "cut" : "brass"); return m; };
  const brass = M(), dull = M({ color: 0xc08a3c, roughness: 0.36 }), solid = (g, v = 1) => { if (!g.attributes.open) g.setAttribute("open", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(v), 1)); return g; }, add = (g, m, p = spin) => { const k = new THREE.Mesh(solid(g), m); k.castShadow = k.receiveShadow = true; p.add(k); return k; };
  add(lathe(RIM, narrow ? 144 : 220), brass); add(lathe(HUB, 112), brass);
  const O = new THREE.Object3D(), many = (g, m, list) => { const q = new THREE.InstancedMesh(solid(g), m, list.length); list.forEach(([r, a, z, turn = 0, s = 1], i) => { O.position.set(Math.cos(a) * r, Math.sin(a) * r, z); O.rotation.set(0, 0, turn); O.scale.setScalar(s); O.updateMatrix(); q.setMatrixAt(i, O.matrix); }); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; spin.add(q); return q; }, eight = [...Array(8).keys()].map((i) => i * STEP);
  // y is along the spoke, so each is laid out by a quarter turn
  many(lathe(SPOKE, narrow ? 24 : 36, "y"), brass, eight.map((a) => [0, 0, 0, a - Math.PI / 2])); many(lathe(GRIP, narrow ? 28 : 44, "y"), brass, eight.map((a) => [0, 0, 0, a - Math.PI / 2]));
  // where a spoke goes through the rim: a plate and two slotted screws. Between them, round rivets
  const plate = (() => { const s = new THREE.Shape(); s.absellipse(0, 0, 0.030, 0.062, 0, Math.PI * 2); const g = new THREE.ExtrudeGeometry(s, { depth: 0.010, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 28 }); return g; })(); many(plate, dull, eight.map((a) => [0.882, a, 0.070, a - Math.PI / 2]));
  const head = (r, h) => { const g = lathe(crisp([[r, 0, 0.3], [r, h * 0.55, 0.9], [r * 0.80, h, 1], [0, h * 1.12, 1]], r * 0.2), 24); return g; }, slot = (r, h) => { const g = new THREE.BoxGeometry(r * 1.7, r * 0.26, h); g.translate(0, 0, h / 2); return solid(g, 0); };
  const screws = eight.flatMap((a, i) => [-1, 1].map((k) => [0.882 + k * 0.034, a, 0.086, hash(i * 2 + k) * 3])); many(head(0.0135, 0.007), brass, screws); const black = M({ color: 0x140c05, roughness: 0.8, metalness: 0.4 }); many(slot(0.0135, 0.0092), black, screws);
  many(lathe(crisp([[0.0145, 0, 0.2], [0.0135, 0.006, 0.8], [0.0095, 0.0115, 1], [0.004, 0.0138, 1], [0, 0.014, 1]], 0.002), 20), brass, eight.flatMap((a) => [1, 2, 3].map((k) => [0.882, a + STEP * k / 4, 0.0785])));
  const hs = eight.map((a, i) => [0.265, a + STEP / 2, 0.076, hash(i + 40) * 3]); many(head(0.0125, 0.007), brass, hs); many(slot(0.0125, 0.0092), black, hs);
  const ring = new THREE.RingGeometry(0.159, 0.236, 112, 1), name = add(ring, brass); name.position.z = 0.0632; name.castShadow = false; const write = () => { const f = getComputedStyle(document.documentElement).getPropertyValue("--font-sans").trim() || "Inter", old = name.material; name.material = M({ roughness: 0.34 }, cut(`${f}, sans-serif`)); if (old !== brass) old.dispose(); last = ""; }; write(); document.fonts?.ready.then(write);
  let px = 0, tx = 0, ty = 0, ready = false;
  el.addEventListener("webglcontextlost", (e) => { e.preventDefault(); ready = false; }); el.addEventListener("webglcontextrestored", () => { wrap(); last = ""; });
  return {
    el, /** 0: just polished, 1: a long time down here */ age(v) { uAge.value = v; last = ""; },
    /** r: the rim, in pixels. The grips reach REACH times as far */
    size(r, x, y) { const S = r * 2 * VIEW, D = Math.min(devicePixelRatio || 1, 2, (narrow ? 1100 : 1700) / S), n = Math.round(S * D); if (n !== px) gl.setSize((px = n), n, false); el.style.width = el.style.height = S + "px"; el.style.transform = `translate(${(x - S / 2).toFixed(1)}px,${(y - S / 2).toFixed(1)}px)`; last = ""; },
    /** a: how far it has turned, clockwise. lx, ly: where you are looking from, -1 to 1 */
    draw(a, t, dt, lx = 0, ly = 0) { const f = calm ? 1 : 1 - Math.exp(-dt * 3); tx += (0.10 + lx * 0.13 - tx) * f; ty += (-0.12 - ly * 0.10 - ty) * f; const key = a.toFixed(4) + tx.toFixed(3) + ty.toFixed(3) + (calm ? "" : Math.floor(t * 30)); if (key === last) return; last = key; spin.rotation.z = -a; lean.rotation.set(ty, tx, 0); uTime.value = calm ? 4 : t; gl.render(scene, cam); if (!ready) { ready = true; el.classList.add("on"); } },
  };
};
/** the wheel, put into the place that wants it now */
export const wheel = (host) => { one ||= make(); if (host && one.el.parentNode !== host) host.prepend(one.el); return one; };
