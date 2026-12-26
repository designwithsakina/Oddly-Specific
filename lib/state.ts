// Lightweight mutable state shared between the smooth-scroll layer, the pointer
// listener and the R3F render loop. Kept outside React so reading it inside
// useFrame never triggers re-renders — the scene stays buttery at 60fps.

let initialHero = 0;
let initialSection2 = 0;
let initialRaw = 0;
let opens = false;
let openAt = 0;

if (typeof window !== "undefined") {
  const path = window.location.pathname;
  const isAbout = path === "/about" || sessionStorage.getItem("wasScrolled") === "true";
  const isWork = path === "/work" || sessionStorage.getItem("wasWorkScrolled") === "true";
  const isServices = path === "/services" || sessionStorage.getItem("wasServicesScrolled") === "true";
  const isTestimonials = path === "/testimonials" || sessionStorage.getItem("wasTestimonialsScrolled") === "true";

  if (isTestimonials) {
    initialHero = 1.0;
    initialSection2 = 1.0;
    initialRaw = window.innerHeight * 27.2;
  } else if (isServices) {
    initialHero = 1.0;
    initialSection2 = 1.0;
    initialRaw = window.innerHeight * 23.2;
  } else if (isWork) {
    initialHero = 1.0;
    initialSection2 = 1.0;
    initialRaw = window.innerHeight * 10.2;
  } else if (isAbout) {
    opens = true;
    openAt = Math.max(6, Number(sessionStorage.getItem("openingStop")) || 6);
    initialHero = 1.0;
    initialRaw = window.innerHeight * 5.2;
  } else {
    opens = true;
    initialRaw = window.innerHeight * 5.2;
  }
}

export const scroll = {
  /** 0..1 progress through the hero "descent" (grow + dolly). */
  hero: initialHero,
  /** 0..1 progress through the second section (waterfall). */
  section2: initialSection2,
  /** 0..1 progress through the third section (underwater projects). */
  section3: 0,
  /** 0..1 progress through the fourth section (services). */
  section4: 0,
  /** 0..1 progress through the fifth section (testimonials). */
  section5: 0,
  /** raw pixels scrolled. */
  raw: initialRaw,
  /** global Lenis instance. */
  lenisInstance: null as any,
};

/** The opening (home + about) plays in place while the page waits at 5.2vh. See lib/opening/play.js. */
export const opening = {
  active: opens,
  /** which stop it rests on, 0 (mountains) to 8 (last line at the waterfall). */
  stop: openAt,
  /** its picture is drawn and ready to be seen. */
  ready: false,
  /** 0 while the splash is up, 1 once the clouds have parted. */
  reveal: opens && !openAt ? 0 : 1,
  /** 0..1, how much the waterfall scene and its butterfly are here. */
  about: 0,
  /** 0..1, how far the work section has covered it. */
  gone: 0,
};

/** The aquarium tunnel plays in place too, while the page waits at 10.2vh. See components/Tunnel.tsx. */
export const tunnel = {
  active: false,
  ready: false,
  /** 0..1, how much of the screen it has. */
  show: 0,
};

/** The live jellyfish in Services. See components/ServicesSea.tsx. */
export const services = {
  ready: false,
  /** being drawn right now, and where her light is on the screen, 0..1. */
  on: false,
  x: 0.5,
  y: 0.5,
  /** you got here by following her out of the tunnel. */
  follow: false,
  /** when you came through the portal, so the words can come into focus after it. */
  since: -1e9,
  /** how far her heartbeat is, in beats. */
  phase: 0,
  /** which row of cards she is level with, 0 to 2. */
  row: 1,
  /** on wide screens, the places beside the cards that she visits one after the other, in pixels. */
  route: null as number[][] | null,
};

/** Where each step of the page after the opening rests, in screens from the top of the work section (5.2vh). */
export const STEPS = [0, 4, 5, 18, 19, 22, 25, 27.5, 30.5, 33.5, 36.5, 37.5];
export const TUNNEL_STEP = 2;

export const pointer = {
  // smoothed, -1..1
  x: 0,
  y: 0,
  // target, -1..1
  tx: 0,
  ty: 0,
};

/** Length of the hero descent in viewport-heights of scroll. */
export const HERO_SCROLL_VH = 2.2;

export function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Smoothstep ease — soft in/out, used for the descent + overlay fade. */
export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Easing written as "move k of the way each frame at 60fps", corrected so it feels the same on 60, 120, 144 and 240Hz screens. */
export function perFrame(k: number, dt: number) {
  return 1 - Math.pow(1 - k, dt * 60);
}

/** Frame-rate independent damping toward a target. */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}
