import * as THREE from "three";
// one silver fish, nose at +z, one unit long (same body as the Services school)
export function fishGeometry() {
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

