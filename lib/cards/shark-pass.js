// Between Services and the cards: the light has gone out, and something very large goes by, close enough to touch.
import * as THREE from "three";
import { body } from "../tunnel/body.js";

export function sharkPass(cv, { lite }) {
  const gl = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "high-performance" }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.1, 60), skin = new THREE.TextureLoader().load("/tunnel/sea/great-white.webp"); skin.generateMipmaps = true; skin.minFilter = THREE.LinearMipmapLinearFilter; skin.anisotropy = 8;
  const u = { map: { value: skin }, uGain: { value: 1 }, uT: { value: 0 }, uBend: { value: 0 } }, m = new THREE.Mesh(body("great-white"), new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.FrontSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: "uniform float uT,uBend; varying vec2 q; varying vec3 N,w; void main(){ vec3 p=position,n=normal; float s=.5-p.z,e=s*s,a=.010+.085*e,f=uT*2.5-s*4.2; p.x+=sin(f)*a+uBend*(e-.12)*.5; n.z+=n.x*(cos(f)*4.2*a+uBend*s); q=uv; vec4 W=modelMatrix*vec4(p,1.); w=W.xyz; N=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*W; }",
    fragmentShader: /* glsl */ `precision highp float; varying vec2 q; varying vec3 N,w; uniform sampler2D map; uniform float uT,uGain; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float net(vec2 p){ float a=0.; for(int i=0;i<2;i++){ float z=float(i); vec2 r=p*(1.+z*.8)+vec2(uT*.16,-uT*.12)*(1.+z)+z*7.; r+=vec2(n2(r*1.3+uT*.2),n2(r*1.3+9.-uT*.2))*.9; a+=pow(1.-abs(n2(r)*2.-1.),7.); } return a; }
      void main(){ vec4 t=texture2D(map,q,-.6); t.a=mix(t.a,texture2D(map,q,1.6).a,.8); float a=(t.a-.45)/max(fwidth(t.a),.001)+.5; if(a<.05) discard; vec3 n=normalize(N), v=normalize(w); if(dot(n,v)>0.) n=-n; float up=n.y*.5+.5, d=length(w); vec3 c=t.rgb*t.rgb*.55+t.rgb*.45; c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.55)*vec3(.62,.92,1.10);
        // almost no light down here: a little from the surface on its back, a cold edge, and the ripples sliding over it. the skin itself keeps a fine grain, so it holds up close
        c*=mix(vec3(.030,.070,.110),vec3(.52,.68,.74),pow(up,1.7)); c*=.86+.28*n2(q*vec2(520.,210.))*n2(q*vec2(90.,40.)); c+=t.rgb*vec3(.55,.92,1.)*net(w.xz*.85+w.y*.5)*smoothstep(.45,.95,up)*.30; c+=vec3(.10,.30,.46)*pow(1.-abs(dot(n,v)),3.)*(.25+.75*up)*.55;
        float far=exp(-pow(max(d-3.,0.)*.125,1.6)); c*=mix(.35,1.,far); float k=clamp(a,0.,1.)*smoothstep(.02,.55,far); gl_FragColor=vec4(c*k*uGain,k); }` }));
  m.frustumCulled = false; scene.add(m); let W = 0, H = 0, L = 7;
  const P = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], at = new THREE.Vector3(), to = new THREE.Vector3(), mix = (k, o) => { const j = 1 - k; o.set(0, 0, 0).addScaledVector(P[0], j * j * j).addScaledVector(P[1], 3 * j * j * k).addScaledVector(P[2], 3 * j * k * k).addScaledVector(P[3], k * k * k); return o; };
  const size = () => { if (innerWidth === W && innerHeight === H) return; W = innerWidth; H = innerHeight; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25)); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); const A = Math.max(0.62, Math.min(2.2, W / H)); L = 5.2 + 1.5 * A;
    // out of the gloom on the right, across your face, gone on the left
    const wide = Math.max(0, Math.min(1, (A - 0.7) / 0.9)); u.uGain.value = 1 + 0.75 * wide; // a wide screen needs it closer and a little brighter to feel as big as it does on a phone
    P[0].set(4.6 * A + L * 0.55, 0.9, -13); P[1].set(2.6 * A, 0.25 - 0.25 * wide, -6.5 + 1.7 * wide); P[2].set(-1.2 * A, -0.25 - 0.10 * wide, -4.2 + 0.95 * wide); P[3].set(-4.2 * A - L * 0.62, -0.15, -4.6 + 0.8 * wide); m.scale.setScalar(L); };
  const LONG = 4.7;
  const draw = (t) => { size(); u.uT.value = t + 2; const k = Math.min(1, t / LONG), e = k * 0.72 + 0.28 * k * k * (3 - 2 * k); mix(e, at); mix(Math.min(1, e + 0.012), to); if (e > 0.985) { mix(e - 0.012, to); to.sub(at).negate().add(at); } m.position.copy(at); to.sub(at); m.rotation.set(-Math.atan2(to.y, Math.hypot(to.x, to.z)), Math.atan2(to.x, to.z), 0.10 * Math.sin(k * 3.1), "YXZ"); u.uBend.value = 0.10 * Math.cos(k * 3); gl.render(scene, cam); };
  return { LONG, draw, async warm() { size(); await gl.compileAsync(scene, cam); if (!skin.image) await new Promise((r) => { const w = setInterval(() => { if (skin.image) { clearInterval(w); r(); } }, 60); setTimeout(() => { clearInterval(w); r(); }, 8000); }); gl.initTexture(skin); draw(0); gl.clear(); }, end() { gl.dispose(); try { gl.forceContextLoss(); } catch {} } };
}
