// The bubbles of the logofolio, as real ones: a thin skin of soapy water with light in it. Each one bends the scene behind it (the edge squeezes it in,
// red a little less than blue), carries the reflection of the sky on its shoulder and, faintly and upside down, on its far wall, and its skin runs through
// the colours of the rainbow where you look along it. A logo floats inside, on a breath of white light, so it always reads.
import * as THREE from "three";
const VERT = /* glsl */ `uniform vec4 uAt; uniform vec2 uR, uS; uniform float uTilt; varying vec2 p; const float M=1.06;
void main(){ p=position.xy*M; vec2 q=p*uAt.z*uS; float c=cos(uTilt), s=sin(uTilt); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vec2 a=(uAt.xy+q)/uR; gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.); }`; // everything in css pixels, y pointing down
const FRAG = /* glsl */ `precision highp float; varying vec2 p; uniform sampler2D uSea,uLand,uLogo; uniform vec4 uAt,uCut; uniform vec2 uR,uSeaA,uLandA; uniform float uT,uD,uCore,uHas,uIn,uNight,uAsp,uClip,uSeed,uA;
  float h1(vec2 a){ return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 a){ vec2 i=floor(a),f=fract(a); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  // the line of the water, the same sum as in folio.js
  float line(float x){ float t=uCut.y,k=uCut.z; return uCut.x+(sin(x*.0062+t*1.25)*7.+sin(x*.0137-t*1.7)*3.4+sin(x*.027+t*2.3)*1.3*(1.+k*3.))*(1.+k*1.6)*uCut.w; }
  vec2 cover(vec2 s,float a,vec2 at){ float w=uR.x/uR.y; vec2 k=w>a?vec2(1.,a/w):vec2(w/a,1.); vec2 u=s/uR*k+(1.-k)*at; return vec2(u.x,1.-u.y); }
  // what lies behind, at a point of the screen: the sea and the land, with the same light on them as on the page
  vec3 sea(vec2 s){ float y=clamp(s.y/uR.y,0.,1.); vec3 c=texture2D(uSea,cover(s,uSeaA.x,vec2(.5,0.))).rgb; vec4 a=vec4(.275,.729,.886,.42),b=vec4(.031,.306,.588,.35),d=vec4(.012,.078,.259,.55),g=y<.6?mix(a,b,y/.6):mix(b,d,(y-.6)/.4); c=mix(c,g.rgb,g.a); return c+vec3(.35,.5,.55)*exp(-max(s.y-line(s.x),0.)/26.)*.5; }
  vec3 land(vec2 s){ vec3 c=texture2D(uLand,cover(s,uLandA.x,vec2(.5,.6))).rgb; return mix(c,vec3(.94,.95,.985),.72); }
  vec3 back(vec2 s){ s=clamp(s,vec2(2.),uR-2.); return mix(land(s),sea(s),smoothstep(-1.5,1.5,s.y-line(s.x))); }
  float box(vec2 r,vec2 c,vec2 h,float a,float e){ r-=c; r=vec2(r.x*cos(a)+r.y*sin(a),-r.x*sin(a)+r.y*cos(a)); vec2 d=smoothstep(h+e,h-e,abs(r)); return d.x*d.y; }
void main(){
  float an=atan(p.y,p.x), wob=1.-.006*sin(an*2.+uT*1.7+uSeed*9.)-.004*sin(an*3.-uT*2.3+uSeed*4.), r=length(p)/wob, aa=1.4/(uAt.z*uD); float edge=smoothstep(1.+aa*.5,1.-aa,r); if(edge<=0.) discard;
  vec2 s=uAt.xy+p*uAt.z; float under=s.y-line(s.x); if(uClip>.5&&under<0.) discard; if(uClip>.5) edge*=smoothstep(0.,1.6,under);
  r=min(r,1.); float z=sqrt(max(1.-r*r,0.)), f=pow(1.-z,2.4); vec3 n=vec3(p.x,-p.y,z); // y up from here on
  // the scene behind, squeezed in towards the edge
  vec2 off=-p*uAt.z*(1.55*pow(r,5.)+.10*r); vec3 c=vec3(back(s+off*.90).r,back(s+off).g,back(s+off*1.12).b); c*=mix(1.06,.60,smoothstep(.70,1.,r)*smoothstep(1.1,-.6,n.y)); c+=vec3(.05,.09,.11)*(1.-f);
  // the breath of light the logo floats in, and the logo itself, swelling a little towards us
  float body=1.-smoothstep(.66,1.0,r+.03*sin(an*3.+uT*.5)); vec3 lit=mix(vec3(.985,.995,1.),vec3(.90,.955,1.),smoothstep(-.1,.9,-n.y*.6+r*.6)), dark=mix(vec3(.030,.066,.180),vec3(.055,.130,.300),r); c=mix(c,mix(lit,dark,uNight),body*uCore*mix(.985,.96,uNight));
  if(uHas>.5){ vec2 q=p*(1.-.07*z)/.615/mix(.86,1.,uIn); q=uAsp>1.?vec2(q.x,q.y*uAsp):vec2(q.x/uAsp,q.y); if(max(abs(q.x),abs(q.y))<1.){ vec4 l=texture2D(uLogo,vec2(q.x*.5+.5,.5-q.y*.5)); c=mix(c,l.rgb/max(l.a,.001),l.a*uIn); } }
  // the skin. how thick it is changes slowly, thin at the top and heavy below, and its colour with it
  float flow=ns(p*2.2+vec2(uT*.10,-uT*.16)+uSeed*7.)+.5*ns(p*5.1-vec2(uT*.13,uT*.07)+uSeed*3.), k=.55-n.y*.42+flow*.62+(1.-z)*1.5; vec3 film=.5+.5*cos(6.2832*(k*vec3(1.,1.24,1.52)+vec3(.02,.12,.26))); film=mix(vec3(dot(film,vec3(.333))),film,.80);
  float rim=smoothstep(.86,.99,r), veil=smoothstep(.70,.93,r); c=mix(c,c*(.62+.76*film),rim*.55+veil*.10); c+=(film*.90-.24)*(rim*.46+veil*.09)+(film-.5)*.03*smoothstep(.40,.75,r);
  c+=vec3(.86,.96,1.)*smoothstep(.945,.985,r)*smoothstep(1.,.985,r)*(.30+.55*pow(abs(n.y),1.5));
  // reflections: a window of sky on the shoulder, its ghost on the far wall, and the light that gathers along the foot
  vec2 m=2.*n.z*n.xy; m+=.012*vec2(sin(uT*.9+uSeed),cos(uT*.7)); float w1=box(m,vec2(-.60,.66),vec2(.30,.20),.72,.035), bar=smoothstep(.012,.026,abs(dot(m-vec2(-.60,.66),vec2(.75,.66)))); w1*=smoothstep(.74,.82,r)*mix(.6,1.,bar);
  c=mix(c,vec3(1.),w1*.80); c=mix(c,vec3(.93,.99,1.),box(m,vec2(.60,-.62),vec2(.16,.10),.78,.05)*step(.74,r)*.42); c+=vec3(.55,.80,.92)*smoothstep(.80,.93,r)*smoothstep(.985,.93,r)*pow(max(-n.y,0.),4.)*.55; c+=vec3(.85,.96,1.)*smoothstep(.86,.95,r)*smoothstep(.99,.95,r)*pow(max(n.y,0.),6.)*.45;
  float a=edge*uA; gl_FragColor=vec4(clamp(c,0.,1.)*a,a); }`;

export function glass(host, before) {
  let gl; try { gl = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" }); gl.debug.checkShaderErrors = !!window.__check; } catch { return null; }
  const cv = gl.domElement; cv.className = "glass"; cv.setAttribute("aria-hidden", "true"); host.insertBefore(cv, before); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor(0, 0); gl.sortObjects = true;
  const L = new THREE.TextureLoader(), scene = new THREE.Scene(), cam = new THREE.Camera(), plane = new THREE.PlaneGeometry(2, 2), none = new THREE.Texture(), logos = new Map(); let W = 1, H = 1, D = 1, ready = 0, lost = false;
  const wide = { sea: { value: new THREE.Vector2(1.333, 0) }, land: { value: new THREE.Vector2(1.747, 0) } }, scenic = (n, v) => { const t = L.load(`/logo/${n}.jpg`, (t) => { v.value.x = t.image.width / t.image.height; ready++; }); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
  const all = { uSea: { value: scenic("sea", wide.sea) }, uLand: { value: scenic("land", wide.land) }, uSeaA: wide.sea, uLandA: wide.land, uR: { value: new THREE.Vector2() }, uT: { value: 0 }, uD: { value: 1 }, uCut: { value: new THREE.Vector4() } };
  const logo = (u) => { let o = logos.get(u); if (!o) { o = { r: 1, ok: false, t: L.load(u, (t) => { o.r = t.image.width / t.image.height; o.ok = true; }) }; o.t.generateMipmaps = true; o.t.minFilter = THREE.LinearMipmapLinearFilter; o.t.anisotropy = 4; o.t.premultiplyAlpha = true; logos.set(u, o); if (logos.size > 34) { const [k, v] = logos.entries().next().value; v.t.dispose(); logos.delete(k); } } return o; };
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; me.on = false; host.classList.remove("clear"); });
  const me = {
    on: true, get ready() { return ready > 1 && !lost; },
    size(w, h) { W = w; H = h; D = Math.min(devicePixelRatio || 1, w < 760 ? 2 : 1.75); gl.setPixelRatio(D); gl.setSize(W, H, false); all.uR.value.set(W, H); all.uD.value = D; },
    /** one bubble. order: which lies over which. core: how much white light is in it. clip: only its part under water is seen */
    bubble({ order = 0, core = 0, clip = false } = {}) {
      const own = { uAt: { value: new THREE.Vector4() }, uS: { value: new THREE.Vector2(1, 1) }, uTilt: { value: 0 }, uLogo: { value: none }, uHas: { value: 0 }, uAsp: { value: 1 }, uIn: { value: 0 }, uNight: { value: 0 }, uCore: { value: core }, uClip: { value: +clip }, uSeed: { value: Math.random() }, uA: { value: 1 } };
      const m = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms: { ...all, ...own }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = order; scene.add(m); let pic = null, night = 0;
      return { set(x, y, r, sx = 1, sy = 1, tilt = 0, a = 1) { own.uAt.value.set(x, y, r, 0); own.uS.value.set(sx, sy); own.uTilt.value = tilt; own.uA.value = a; m.visible = a > 0.01 && y - r < H && y + r > 0; },
        logo(u, dark = false) { pic = u && logo(u); night = +dark; own.uIn.value = 0; if (pic) own.uLogo.value = pic.t; }, tick(dt) { if (pic?.ok) { own.uHas.value = 1; own.uAsp.value = pic.r; own.uIn.value += (1 - own.uIn.value) * (1 - Math.exp(-7 * dt)); } else own.uHas.value = 0; own.uNight.value += (night - own.uNight.value) * (1 - Math.exp(-9 * dt)); }, end() { scene.remove(m); m.material.dispose(); } };
    },
    ahead(u) { logo(u); },
    draw(t, y0, clock, kick, calm) { all.uT.value = calm ? 3 : t; all.uCut.value.set(y0, clock, kick, calm ? 0 : 1); gl.render(scene, cam); },
    end() { for (const o of logos.values()) o.t.dispose(); all.uSea.value.dispose(); all.uLand.value.dispose(); gl.dispose(); gl.forceContextLoss(); cv.remove(); },
  };
  return me;
}
