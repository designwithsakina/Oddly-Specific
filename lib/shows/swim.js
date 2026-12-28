// How a fish gets about. It never slides: a few strokes of the tail push it the way its nose points, then it holds still and glides, and it slows down on the way.
// When it stays in one place it is never quite still either. The side fins do that work, a little back and a little forward.
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), near = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt)), R = Math.random;
/* stiff: how much of it stays straight. beat: strokes a second. wag: how wide. row: beats of the side fins a second. even: swims on its fins, without the strokes and glides */
export const WAYS = {
  puffer: { stiff: 0.80, beat: 1.7, wag: 0.62, row: 3.6, open: 0.62, sweep: 0.42, even: 1, pace: 0.72 },
  boxfish: { stiff: 0.92, beat: 2.2, wag: 0.50, row: 5.0, open: 0.72, sweep: 0.46, even: 1, pace: 0.82 },
  clown: { stiff: 0, beat: 2.7, wag: 1.25, row: 2.5, open: 0.60, sweep: 0.46, even: 0, pace: 1 },
  mandarin: { stiff: 0.35, beat: 2.0, wag: 0.80, row: 3.1, open: 0.66, sweep: 0.44, even: 0, pace: 0.8 },
  reef: { stiff: 0.15, beat: 2.7, wag: 1.12, row: 1.9, open: 0.40, sweep: 0.34, even: 0, pace: 1 },
  small: { stiff: 0.05, beat: 4.2, wag: 1.15, row: 2.8, open: 0.34, sweep: 0.30, even: 0, pace: 1, rest: 0.45 },
};
/** give a fish its way of moving */
export const wake = (m, way) => { m.w = WAYS[way] || WAYS.reef; m.s = { sp: 0, kick: 0, rest: R() * 0.6, hard: 0, tn: 0, p: 0, amp: 0.2, open: m.w.open, row: 0, dx: 0, dy: 0, dz: 0, peek: 0, peekTo: 0, look: R() * 2, t: R() * 9, chew: 0, gape: 0, wait: 0 }; m.u.uStiff.value = m.w.stiff; m.u.uPh.value = R() * 6; m.u.uFlap.value = R() * 6; return m; };
/** start again from a place, facing somewhere */
export const reset = (m, h = 0) => { Object.assign(m.s, { sp: 0, kick: 0, tn: 0, p: 0, dx: 0, dy: 0, dz: 0, chew: 0, gape: 0 }); m.h = h; };
/** one moment. to: where it wants to be. o.face: which way to look once it is there. o.top: how fast at most. o.tilt: how far it may point up or down. o.hurry: 0 to 1. o.hunt: it is after something, so it doesn't slow down for it */
export function swim(m, to, dt, o = {}) {
  const w = m.w, s = m.s, u = m.u, top = (o.top ?? 1) * w.pace, hurry = o.hurry || 0, size = o.size ?? 1; s.t += dt; if (m.h === undefined) m.h = 0;
  let ax = to.x - m.position.x, ay = to.y - m.position.y, az = to.z - m.position.z; const d = Math.hypot(ax, ay, az), flat = Math.hypot(ax, az), go = o.hunt ? 1 : clamp((d / size - 0.16) / 0.34, 0, 1), want = o.hunt ? top : Math.min(top, d * 1.7) * go;
  // now and then it looks somewhere else, quickly, and holds it
  if ((s.look -= dt) < 0) { s.look = 1.1 + R() * 2.8; s.peekTo = R() < 0.35 ? 0 : (R() - 0.5) * 0.75; } s.peek = near(s.peek, s.peekTo * (1 - go), 7, dt);
  const course = flat > 0.02 ? Math.atan2(ax, az) : m.h, rest = o.face ? Math.atan2(o.face.x, o.face.z) : m.h, aim = go > 0.45 || !o.face ? (flat > 0.02 && go > 0.05 ? course : m.h) : rest, e = wrap(aim + s.peek - m.h), sharp = Math.abs(e);
  // a turn starts in the head, and the body whips round after it
  const rate = (o.turn ?? 3.4) * (0.55 + Math.min(1.1, sharp * 0.75)) * (1 + hurry * 0.6); s.tn = near(s.tn, clamp(e * 4.2, -rate, rate), 8 + hurry * 6, dt); m.h += s.tn * dt;
  const straight = Math.max(0, Math.cos(e)), tilt = o.tilt ?? 0.42, up = go > 0.3 ? -Math.atan2(ay, flat + size * 0.35) : -(o.face?.y || 0) * 0.8 + Math.sin(s.t * 0.9) * 0.035; s.p = near(s.p, clamp(up, -tilt, tilt), o.hunt ? 6 : 2.6, dt);
  /* the push */
  if (w.even) { s.sp = near(s.sp, want * straight * (0.86 + 0.14 * Math.sin(u.uFlap.value)), want > s.sp ? 2.6 : 1.7, dt); s.hard = near(s.hard, clamp(s.sp / 1.4, 0, 1), 3, dt); }
  else {
    s.rest -= dt * (1 + hurry * 3); if (s.kick <= 0 && s.rest <= 0 && want > 0.05 && s.sp < want * 0.80 && straight > 0.35) { s.kick = 0.34 + R() * 0.34 + hurry * 0.25; s.force = clamp(want * 1.32, 0, top * 1.35); }
    if (s.kick > 0) { s.kick -= dt; s.sp = near(s.sp, s.force * straight, 4.6 + hurry * 3, dt); s.hard = near(s.hard, 1, 14, dt); if (s.kick <= 0) s.rest = (0.10 + R() * 0.55) * (1 - hurry * 0.8) * (w.rest || 1); }
    else { s.sp *= Math.exp(-dt * (0.75 + (s.sp > want * 1.25 ? 2.6 : 0))); s.hard = near(s.hard, 0, 3.4, dt); }
  }
  /* small corrections on the side fins, any way at all, but slow */
  const D = Math.min(0.34 * (1 + hurry * 1.6) * Math.sqrt(size), d * 1.5) * (1 - go * (o.hunt ? 0.35 : 0.72)) / (d || 1), sway = (1 - go) * 0.035 * size; s.dx = near(s.dx, ax * D + Math.sin(s.t * 1.7) * sway, 2.2, dt); s.dy = near(s.dy, ay * D + Math.sin(s.t * 1.13 + 1) * sway, 2.2, dt); s.dz = near(s.dz, az * D, 2.2, dt);
  const c = Math.cos(s.p); m.v.set(Math.sin(m.h) * c * s.sp + s.dx, -Math.sin(s.p) * s.sp + s.dy, Math.cos(m.h) * c * s.sp + s.dz); m.position.addScaledVector(m.v, dt);
  /* the body */
  const turn = Math.min(1, Math.abs(s.tn) / 3), brake = clamp((s.sp - want * 1.15) / (size * 0.7), 0, 1), still = 1 - clamp(s.sp / (0.55 * size), 0, 1);
  s.amp = near(s.amp, w.wag * (0.10 + 0.95 * s.hard + 0.32 * turn + 0.08 * still), s.hard > 0.5 ? 9 : 4, dt); u.uAmp.value = s.amp; u.uPh.value += dt * TAU * w.beat * (0.34 + 0.80 * s.hard + 0.22 * hurry * s.hard + 0.30 * turn);
  u.uBend.value = near(u.uBend.value, clamp(-s.tn * 0.34, -1.05, 1.05), 11, dt);
  // fins: beating while it stays put, folded back while it glides, thrown open to stop
  s.open = near(s.open, brake > 0.15 ? 1.22 : w.even ? w.open : 0.13 + (w.open - 0.13) * Math.max(still, turn * 0.7), 8, dt); s.row = near(s.row, w.sweep * (w.even ? 0.72 + 0.28 * still : 0.10 + 0.90 * Math.max(still, turn * 0.6)) * (1 - brake * 0.6), 6, dt); u.uOpen.value = s.open; u.uRow.value = s.row; u.uFlap.value += dt * TAU * w.row * (0.72 + 0.35 * hurry + 0.28 * Math.min(1, s.sp + turn));
  // it breathes, and it chews
  s.chew = Math.max(0, s.chew - dt); const air = Math.max(0, Math.sin(s.t * 5.6)) ** 2 * 0.16, munch = s.chew > 0 ? Math.max(0, Math.sin(s.chew * 17)) * 0.62 * Math.min(1, s.chew * 1.6) : 0; s.gape = near(s.gape, Math.max(air, munch, o.gape || 0), 22, dt); u.uGape.value = s.gape;
  const shake = s.chew > 0.62 ? Math.sin(s.chew * 38) * 0.10 : 0, sideways = Math.cos(u.uPh.value + 0.6) * s.amp * (0.055 - w.stiff * 0.035);
  m.rotation.set(s.p + munch * 0.05, m.h + sideways + shake, -s.tn * 0.10 + Math.sin(s.t * 1.4) * 0.018 * still, "YXZ"); return d;
}
/** somewhere to go next, once it has been here long enough. pick(target) fills in a new place */
export const roam = (m, dt, pick, reach = 0.2, stay = [0.5, 2.6]) => { const s = m.s; if (!m.to) { m.to = m.position.clone(); pick(m.to); } if (m.position.distanceTo(m.to) < reach) { if (s.wait <= 0) s.wait = stay[0] + R() * (stay[1] - stay[0]); if ((s.wait -= dt) <= 0) { pick(m.to); s.wait = 0; } } return m.to; };
/** it got it */
export const bite = (m) => { m.s.chew = 1.15; m.s.sp *= 0.25; m.s.kick = 0; m.s.rest = 0.7; };
/* A shoal. Nobody leads it: each one keeps up with where they are all going, turns the way its neighbours turn, and minds its distance.
   goal and gv: a point that keeps moving, and how fast. o.cruise: their usual speed. o.wide: how far they spread. a fish with m.fear bolts along m.flee and comes back */
const _t = { x: 0, y: 0, z: 0 };
export function shoal(list, goal, gv, dt, o) {
  let vx = 0, vy = 0, vz = 0; const n = list.length; for (const m of list) { vx += m.v.x / n; vy += m.v.y / n; vz += m.v.z / n; }
  list.forEach((m, i) => { const s = m.s, L = m.size, a = i * 2.39996, r = Math.sqrt((i + 0.4) / n) * o.wide, w = s.t * 0.23 + i * 1.7;
    let x = goal.x + Math.cos(a) * r * 1.35 + Math.sin(w) * L * 0.9 - m.position.x, y = goal.y + Math.sin(a) * r * 0.62 + Math.sin(w * 1.31 + 2) * L * 0.6 - m.position.y, z = goal.z + Math.sin(a * 1.7 + 1) * r * 0.9 - m.position.z; const d = Math.hypot(x, y, z), k = 1.1 / Math.max(0.6, d / (L * 3)); x = x * k + gv.x * 0.7 + vx * 0.5; y = y * k * 0.8 + gv.y * 0.7 + vy * 0.3; z = z * k + gv.z * 0.7 + vz * 0.5;
    for (const q of list) if (q !== m) { const gx = m.position.x - q.position.x, gy = m.position.y - q.position.y, gz = m.position.z - q.position.z, g = Math.hypot(gx, gy, gz) || 0.001, need = (L + q.size) * 0.55; if (g < need) { const f = (need - g) / need * o.cruise * 2.4 / g; x += gx * f; y += gy * f; z += gz * f; } }
    // whoever gets ahead doesn't turn back for the others, it takes it easy until they are there
    { const g = Math.hypot(gv.x, gv.y, gv.z) || 0.001, on = (x * gv.x + y * gv.y + z * gv.z) / g, least = o.cruise * 0.5 + Math.hypot(x, y, z) * 0.25; if (on < least) { const f = (least - on) / g; x += gv.x * f; y += gv.y * f; z += gv.z * f; } }
    m.fear = Math.max(0, m.fear - dt * 0.85); if (m.fear > 0.35) { x += m.flee.x * o.cruise * 6; y += m.flee.y * o.cruise * 4; z += m.flee.z * o.cruise * 6; }
    const sp = Math.hypot(x, y, z) || 0.001, top = Math.max(o.cruise * 0.55, Math.min(o.cruise * 1.75, sp)) * (1 + m.fear * 1.9), far = L * 4 / sp; _t.x = m.position.x + x * far; _t.y = m.position.y + y * far; _t.z = m.position.z + z * far;
    swim(m, _t, dt, { hunt: 1, top, size: L, turn: 3.0 + m.fear * 4, tilt: o.tilt ?? 0.42, hurry: 0.25 + m.fear * 0.75 }); });
}
