// The air you push through. Mostly fine bubbles, a few big ones that flatten and wobble as they climb.
// Each one is a real little lens: it bends what is behind it, goes dark at the edge and only catches the light on top.
import * as THREE from "three";
const VERT = /* glsl */ `attribute vec4 a,b; uniform vec2 uR; uniform float uT; varying vec2 p,scr; varying float px,big,sd,al;
void main(){ float t=uT-b.x; al=smoothstep(0.,.12,t); sd=b.z; big=smoothstep(7.,22.,a.z); float R=a.z*(1.+t*.05); px=R;
  float y=a.y-a.w*t*(1.-.10*t); float zig=sin(t*b.y+sd*6.283); vec2 c=vec2(a.x+zig*(3.+R*.55)+sin(t*1.1+sd*9.)*R*.6, y);
  vec2 q=position.xy*1.12; float tilt=cos(t*b.y+sd*6.283)*.30*big; q=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*q; p=position.xy*1.12; vec2 s=(c+q*R*vec2(1.+.16*big,1.-.14*big))/uR; scr=s; gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.); if(t<0.||c.y<-R*2.) gl_Position=vec4(2.); }`;
const FRAG = /* glsl */ `precision highp float; varying vec2 p,scr; varying float px,big,sd,al; uniform sampler2D uBack; uniform vec2 uR; uniform float uT;
void main(){ float an=atan(p.y,p.x), wob=1.-big*(.035*sin(an*2.+uT*6.+sd*9.)+.025*sin(an*3.-uT*8.+sd*20.)+.012*sin(an*5.+uT*11.)); float r=length(p)/wob, aa=1.3/px; float in_=smoothstep(1.+aa,1.-aa,r); if(in_<=0.) discard; r=min(r,1.);
  float z=sqrt(max(1.-r*r,0.)), up=-p.y; vec2 n=p;
  // through the middle you see straight on; towards the edge the whole scene is squeezed in upside down
  vec2 off=-n*px*(1.6*pow(r,3.)+.25*r)/uR; vec2 u=vec2(scr.x,1.-scr.y)+off*vec2(1.,-1.); vec3 c=texture2D(uBack,clamp(u,.002,.998)).rgb;
  float edge=smoothstep(.62,.97,r); c*=mix(1.02,.58,edge*(.45+.55*smoothstep(.5,-.7,up)));                       // light that hits the edge is thrown away
  float cap=smoothstep(.70,.93,r)*smoothstep(1.,.95,r)*pow(max(up/max(r,.01),0.),2.2); c+=vec3(.72,.92,1.)*cap*.62;          // the surface above, gathered into a thin crescent
  vec2 h=p-vec2(-.30,-.56); h=mat2(.88,-.47,.47,.88)*h; c+=vec3(1.)*smoothstep(1.,.2,length(h*vec2(5.,11.)))*.55*smoothstep(4.,9.,px);
  float low=smoothstep(.35,.85,r)*smoothstep(.95,.80,r)*pow(max(-up/max(r,.01),0.),3.); c+=vec3(.30,.62,.74)*low*.16;
  c=mix(c+vec3(.35,.55,.62)*smoothstep(-.2,.9,up)*.5,c,smoothstep(2.,5.,px));                                       // the finest ones are only a glint
  gl_FragColor=vec4(c,in_*al*mix(.55,1.,smoothstep(1.5,5.,px))); }`;

export function bubbles(gl, { few }) {
  const N = few ? 90 : 190, g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute("a", A); g.setAttribute("b", B); g.instanceCount = N;
  const u = { uR: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 }, uBack: { value: null } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false;
  const scene = new THREE.Scene(), cam = new THREE.Camera(); scene.add(m); let left = 0, back = null; const size = new THREE.Vector2();
  return {
    /** a rush of air from below, W and H in css pixels */
    go(W, H) {
      u.uR.value.set(W, H); u.uT.value = 0; left = 4.2; const k = Math.max(0.75, Math.min(1.25, H / 900));
      // they come in loose streams, not evenly spread
      const from = Array.from({ length: 7 }, () => Math.random() * W);
      for (let i = 0; i < N; i++) { const q = Math.random(), R = (q < 0.74 ? 1.1 + Math.random() * 2.2 : q < 0.93 ? 3.5 + Math.random() * 5 : q < 0.985 ? 10 + Math.random() * 9 : 22 + Math.random() * 16) * k, x = Math.random() < 0.62 ? from[i % 7] + (Math.random() - 0.5) * W * 0.10 : Math.random() * W;
        A.setXYZW(i, x, H * (1.02 + Math.random() * 0.25), R, H * (0.30 + 0.22 * Math.min(1, R / 12) + Math.random() * 0.34)); B.setXYZW(i, Math.random() ** 1.5 * 1.7, 5 + Math.random() * 7, Math.random(), 0); }
      A.needsUpdate = B.needsUpdate = true;
    },
    get on() { return left > 0; },
    draw(dt) {
      if (left <= 0) { if (back) { back.dispose(); back = null; } return; } left -= dt; u.uT.value += dt; gl.getDrawingBufferSize(size);
      if (!back || back.image.width !== size.x || back.image.height !== size.y) { back?.dispose(); back = new THREE.FramebufferTexture(size.x, size.y); back.minFilter = back.magFilter = THREE.LinearFilter; u.uBack.value = back; }
      gl.copyFramebufferToTexture(back); gl.render(scene, cam);
    },
    warm() { return gl.compileAsync(scene, cam); },
  };
}
