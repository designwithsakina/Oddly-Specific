// One picture wrapped on a rounded body, one unit long, nose towards +z.
import * as THREE from "three";
import DEPTH from "./depth.js";
const GX = 72, GY = 32;

export function body(name) {
  const { r, z } = DEPTH[name], W = GX + 1, P = [], U = [], N = [], idx = [], at = (i, j) => z[Math.max(0, Math.min(GY, j)) * W + Math.max(0, Math.min(GX, i))] / 1000;
  for (const side of [1, -1]) for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) {
    const u = i / GX, v = j / GY, d = at(i, j); P.push(side * d, (0.5 - v) * r, 0.5 - u); U.push(u, 1 - v);
    const gu = (at(i + 1, j) - at(i - 1, j)) / (2 / GX), gv = (at(i, j + 1) - at(i, j - 1)) / (2 / GY * r), n = Math.hypot(1, gu, gv); N.push(side / n, gv / n * 1, gu / n);
  }
  const n = W * (GY + 1); for (let k = 0; k < 2; k++) for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const a = k * n + j * W + i, b = a + W; k ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(idx); return g;
}
