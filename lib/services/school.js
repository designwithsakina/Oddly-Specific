// The silver school circling in the light. Every fish is a small 3D body that bends as it swims,
// keeps its place in the ring, and gets out of the way of the cursor.
import * as THREE from "three";
const hash = (i) => { const x = Math.sin(i * 91.7 + 1.3) * 43758.5453; return x - Math.floor(x); };

// one fish, nose at +z, one unit long
function fishGeometry() {
  const R = 13, K = 10, P = [], F = [], idx = [];
  const H = [0.004, 0.036, 0.062, 0.084, 0.100, 0.106, 0.103, 0.092, 0.075, 0.055, 0.035, 0.019, 0.013];   // half height, nose to tail
  for (let j = 0; j < R; j++) for (let i = 0; i < K; i++) {
    const a = i / K * Math.PI * 2, h = H[j], w = h * (j < 3 ? 0.66 : 0.52) * (j > 9 ? 0.8 : 1), s = Math.sin(a), c = Math.cos(a);
    P.push(c * w, s * h * (s < 0 ? 1.06 : 0.94), 0.5 - j / (R - 1) * 0.80); F.push(0);
  }
  for (let j = 0; j < R - 1; j++) for (let i = 0; i < K; i++) { const a = j * K + i, b = j * K + (i + 1) % K; idx.push(a, a + K, b, b, a + K, b + K); }
  const fin = (...t) => { for (let i = 0; i < t.length; i += 3) { idx.push(P.length / 3); P.push(t[i], t[i + 1], t[i + 2]); F.push(1); } };
  for (const s of [1, -1]) {                                                             // forked tail
    fin(0, 0.004 * s, -0.28, 0, 0.062 * s, -0.375, 0, 0.006 * s, -0.345); fin(0, 0.062 * s, -0.375, 0, 0.142 * s, -0.505, 0, 0.034 * s, -0.385); fin(0, 0.062 * s, -0.375, 0, 0.034 * s, -0.385, 0, 0.006 * s, -0.345);
    fin(0.040 * s, -0.030, 0.235, 0.118 * s, -0.082, 0.115, 0.046 * s, -0.048, 0.165);   // side fins
  }
  fin(0, 0.093, 0.15, 0, 0.158, 0.055, 0, 0.092, 0.02); fin(0, 0.158, 0.055, 0, 0.108, -0.035, 0, 0.092, 0.02);   // back fin
  fin(0, 0.070, -0.10, 0, 0.100, -0.155, 0, 0.050, -0.165); fin(0, -0.080, -0.08, 0, -0.122, -0.150, 0, -0.056, -0.155);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("fin", new THREE.Float32BufferAttribute(F, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

function fishMesh(n, near) {
    const g = fishGeometry(), swim = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute("swim", swim);
    const mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, uniforms: { uTime: { value: 0 }, uNear: { value: near }, uStar: { value: new THREE.Vector3(0, 0, 0) } },
      vertexShader: /* glsl */ `
        attribute vec3 swim; attribute float fin; varying vec3 vN,vW,vL; varying float vF,vR;
        void main(){ vec3 p=position; float s=.5-p.z, a=.012+.075*s*s;                   // still head, sweeping tail
          float w=sin(swim.x-s*5.2), d=cos(swim.x-s*5.2)*5.2*a; p.x+=w*a*(.7+swim.z*.6)+swim.y*s*s*.34;
          vec3 N=normal; N.z+=N.x*(d+swim.y*s*.68); vec4 W=modelMatrix*instanceMatrix*vec4(p,1.);
          vL=position; vF=fin; vR=fract(swim.z*7.+instanceMatrix[0].x); vW=W.xyz; vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*N); gl_Position=projectionMatrix*viewMatrix*W; }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uStar; uniform float uTime,uNear; varying vec3 vN,vW,vL; varying float vF,vR;
        void main(){
          vec3 N=normalize(vN), V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N;
          float beam=exp(-pow(vW.x/(.75+.42*max(0.,2.4-vW.y)),2.));                                   // how much of the sun shaft it is in
          float shim=.8+.2*sin(vW.x*5.+uTime*1.3)*sin(vW.z*4.-uTime*.9);
          vec3 L=normalize(vec3(-vW.x*.35,1.,-.25));
          float vv=vL.y/.106, h=vv, back=smoothstep(.05,.62,h), belly=smoothstep(-.25,-.85,h);
          vec3 R=reflect(-V,N);                                                                       // silver is a mirror: it shows the water around it
          vec3 env=mix(vec3(.012,.085,.17),vec3(.46,.78,.98),smoothstep(-.25,.95,R.y+.22*sin(vR*40.)))*(.62+.75*beam)*shim;
          float scale=.96+.04*sin(vL.z*60.+vR*9.);
          vec3 c=mix(env*scale,vec3(.012,.075,.13)+env*.22,back*.85); c=mix(c,vec3(.10,.27,.38)*(.5+beam),belly*.55);
          c+=vec3(.55,.84,1.)*pow(max(dot(N,L),0.),2.6)*(.95+.45*beam)*shim*(.55+.6*vR);              // light landing on its back
          float flash=pow(max(dot(R,normalize(vec3(-.25,.65,.70))),0.),14.); c+=vec3(.75,.93,1.)*flash*(.30+.8*beam)*(1.-back*.7)*shim;
          c+=vec3(.35,.70,1.)*pow(1.-abs(dot(N,V)),2.2)*smoothstep(-.1,.8,N.y)*(.62+.45*beam);
          float light=.35+.8*beam;
          float eye=length((vL-vec3(vL.x,.018,.405))*vec3(0.,1.,1.)); c=mix(c,vec3(.5,.65,.75)*light*.8,smoothstep(.021,.016,eye)*(1.-vF)); c=mix(c,vec3(.0,.01,.02),smoothstep(.013,.009,eye)*(1.-vF));
          if(vF>.5) c=mix(vec3(.05,.15,.24),vec3(.35,.62,.80),.25+.5*beam)*(.30+.7*light);
          c*=vec3(.62,.96,1.22); c+=(1.-beam)*vec3(.42,.74,.95)*smoothstep(.15,.95,N.y)*(.45+.75*vR);           // away from the shaft, only the backs glint
          vec3 toS=vec3(uStar.xy,.75)-vW; float lamp=uNear*(.16+uStar.z*1.15*exp(-dot(toS.xy,toS.xy)*1.1));             // the sparkle lights the ones close to it
          c+=vec3(.36,.76,1.)*lamp*(.22+.78*pow(max(dot(N,normalize(toS)),0.),1.5))*(vF>.5?.5:1.);
          float far=smoothstep(1.8,-2.4,vW.z);                                                            // water between us and the far side
          vec3 sea=mix(vec3(.004,.05,.12),vec3(.20,.50,.76),beam*.85); c=mix(c,sea,(.34+.32*far)*(1.-.85*uNear));
          float al=(vF>.5?.6:1.)*mix(mix(.66,.42,far),.96,uNear)*smoothstep(2.55,2.05,vW.y); gl_FragColor=vec4(c,al);
        }` }), n);
    mesh.frustumCulled = false; return { mesh, swim };
}

export class School {
  constructor(n = 300) {
    Object.assign(this, fishMesh(n, 0)); this.n = n; this.t = 0; this.shy = 1; this.near = false;
    this.mesh.renderOrder = -5;
    this.f = Array.from({ length: n }, (_, i) => {
      const lane = Math.pow(hash(i * 3), 0.8), clump = Math.sin(i * 2.399 * 3) * 0.12;
      return { a: i * 2.39996 + clump, r: 1.56 + lane * 0.52, h: (hash(i * 7 + 1) - 0.5) * (0.12 + 0.20 * hash(i + 5)), w: 0.20 * (0.86 + hash(i * 11) * 0.22), L: hash(i * 13) > 0.985 ? 0.185 : 0.088 + 0.050 * hash(i * 5 + 2), ph: hash(i) * 6.3, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, hd: 0, tn: 0, go: 0, fr: 0 };
    });
    this.o = new THREE.Object3D(); this.c = new THREE.Vector3(0, 1.56, 0); this.ready = false;
  }
  update(dt, cur) {
    dt = Math.min(dt, 0.04); this.t += dt; const t = this.t, { o, c, f, swim } = this; this.mesh.material.uniforms.uTime.value = t;
    for (let i = 0; i < this.n; i++) {
      const q = f[i]; q.a -= q.w * dt * (1 + 0.16 * Math.sin(t * 0.5 + q.a * 2) + q.fr * 0.5);
      // its place in a tilted, breathing ring
      const r = q.r * (1 + 0.05 * Math.sin(q.a * 3 + t * 0.31) + 0.035 * Math.sin(q.a * 2 - t * 0.23 + i)), X = Math.cos(q.a) * r * 1.04, Z = Math.sin(q.a) * r;
      const Y = q.h * (1 + 0.3 * Math.sin(t * 0.4 + q.a)) - Z * (Z > 0 ? 0.235 : 0.30) + 0.09 * Math.sin(q.a * 2 + t * 0.37) + 0.02 * Math.sin(t * 1.1 + i);
      if (!this.ready) { q.x = X + c.x; q.y = Y + c.y; q.z = Z; }
      let ax = (X + c.x - q.x) * 7, ay = (Y + c.y - q.y) * 7, az = (Z - q.z) * 7;
      if (cur && cur.on && this.shy) {                                                                  // open up around the cursor
        const k = 1 - q.z / 10, dx = q.x - cur.x * k, dy = q.y - cur.y * k, d = Math.hypot(dx, dy) || 0.01, R = 0.44 + Math.min(0.42, cur.speed * 0.06);
        if (d < R) { const p = (1 - d / R) * (8 + Math.min(15, cur.speed * 3)); ax += dx / d * p; ay += dy / d * p * 0.75; az += (hash(i * 17) - 0.5) * p * 0.8; q.fr = Math.min(1.5, q.fr + dt * p * 0.3); }
      }
      q.fr *= Math.exp(-dt * 1.3); const D = Math.exp(-dt * 3.6);
      q.vx = (q.vx + ax * dt) * D; q.vy = (q.vy + ay * dt) * D; q.vz = (q.vz + az * dt) * D; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      // it faces the way it swims, turns smoothly, and its body curves into the turn
      const sp = Math.hypot(q.vx, q.vy, q.vz), want = Math.atan2(q.vx, q.vz); let e = want - q.hd; e = Math.atan2(Math.sin(e), Math.cos(e)); if (!this.ready) { q.hd = Math.atan2(Math.sin(q.a), -Math.cos(q.a)); e = 0; }
      const turn = Math.max(-5, Math.min(5, e * 6)); q.hd += turn * dt; q.tn += (turn - q.tn) * Math.min(1, dt * 6);
      q.ph += dt * (4.5 + sp * 9 + q.fr * 9);
      o.position.set(q.x, q.y, q.z); o.rotation.set(-Math.max(-0.7, Math.min(0.7, Math.atan2(q.vy, Math.hypot(q.vx, q.vz) + 0.12))), q.hd, -q.tn * 0.10 + 0.10 * Math.sin(t * 0.7 + i), "YXZ"); o.scale.setScalar(q.L); o.updateMatrix(); this.mesh.setMatrixAt(i, o.matrix);
      swim.array[i * 3] = q.ph; swim.array[i * 3 + 1] = -q.tn * 0.35; swim.array[i * 3 + 2] = Math.min(1, sp * 0.8 + q.fr);
    }
    this.ready = true; swim.needsUpdate = true; this.mesh.instanceMatrix.needsUpdate = true;
  }
}

