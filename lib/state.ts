// Lightweight mutable state shared between the smooth-scroll layer, the pointer
// listener and the R3F render loop. Kept outside React so reading it inside
// useFrame never triggers re-renders — the scene stays buttery at 60fps.

/** Where a visit starts: from the address, or where you were before a reload. */
export type Start = "home" | "about" | "work" | "services" | "testimonials" | "designer" | "contact";
/** and where each of those is, in screens of scroll. */
export const STARTS: Record<Start, number> = { home: 5.2, about: 5.2, work: 10.2, services: 23.2, testimonials: 27.2, designer: 30.2, contact: 30.2 };
export function startsAt(): Start {
  if (typeof window === "undefined") return "home";
  const path = window.location.pathname.slice(1), was = (k: string) => sessionStorage.getItem(k) === "true";
  if (path === "contact") return "contact";
  if (path === "designer" || was("wasDesignerScrolled")) return "designer";
  if (path === "testimonials" || was("wasTestimonialsScrolled")) return "testimonials";
  if (path === "services" || was("wasServicesScrolled")) return "services";
  if (path === "work" || was("wasWorkScrolled")) return "work";
  if (path === "about" || was("wasScrolled")) return "about";
  return "home";
}

/** where this visit began. asked once, before the address bar starts following along */
export const start = startsAt();
const opens = typeof window !== "undefined" && (start === "home" || start === "about");
const openAt = start === "about" ? Math.max(6, Number(sessionStorage.getItem("openingStop")) || 6) : 0;
const initialHero = start === "home" ? 0 : 1;
const initialSection2 = start === "home" || start === "about" ? 0 : 1;
const initialRaw = typeof window === "undefined" ? 0 : window.innerHeight * STARTS[start];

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
  /** a few frames of it have really been drawn, so the pictures on the splash can let go. */
  shown: false,
  /** 0 while the splash is up, 1 once the clouds have parted. */
  reveal: opens && !openAt ? 0 : 1,
  /** 0..1, how much the waterfall scene and its butterfly are here. */
  about: 0,
  /** 0..1, how far the work section has covered it. */
  gone: 0,
  /** it is on its way from one stop to the next. */
  moving: false,
};
/** the end of the dive, 0..1 of it: the view comes up level as you slow down. the film and the first moment under water (lib/opening/dive.js) share it */
export const settle = (d: number) => 1 - Math.pow(1 - clamp01((d - 0.36) / 0.64), 3);
/** Heavy work (the next world, a film, a shader) waits for a moment when nothing on screen is travelling, so it is never felt as a stumble. */
export const travelling = () => opening.active ? opening.moving : opening.gone > 0.001 && opening.gone < 0.999;
export const quiet = (ms = 500) => new Promise<void>((go) => {
  let since = 0;
  const look = () => { const n = performance.now(); if (travelling()) since = 0; else since ||= n; if (since && n - since >= ms) go(); else setTimeout(look, 80); };
  look();
});

/** The aquarium tunnel plays in place too, while the page waits at 10.2vh. See components/Tunnel.tsx. */
export const tunnel = {
  active: false,
  ready: false,
  /** 0..1, how much of the screen it has. */
  show: 0,
};

/** The tarot cards wait at 27.2vh and Know Your Designer (with Contact on top of it) at 30.2vh, both played in place. See components/Depths.tsx. */
export const cards = { active: false, ready: false, show: 0 };
export const designer = { active: false, ready: false, show: 0, /** up in the air, at the contact form. */ contact: false };

/** Something is playing in place, so the page itself holds still. */
export const inPlace = () => opening.active || tunnel.active || cards.active || designer.active;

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
  /** how far the water is out of focus behind the first words, 0..1. Phones paint that small and cheap, see ServicesSea. */
  blur: 0,
  /** her ring of light on its way out, 0..1, or -1. */
  ring: -1,
  /** when she was last touched: her light runs out over all six cards. */
  flash: -1e9,
  /** the scroll waits for her: she has arrived and found her first cards. */
  lit: false,
  /** when the first scroll there was spent, on her light reaching all six cards. The next one moves on. 0 until then. */
  beat: 0,
  /** you have been through this once, so it never holds you again. */
  seen: false,
  /** sends her light out. Set while she is here. */
  burst: null as (() => void) | null,
  /** how much of the cards shows, 0..1, and whether the phone's band of glass is showing them. */
  cards: 0,
  deck: false,
  /** which row of cards she is level with, 0 to 2. */
  row: 1,
  /** on wide screens, the places beside the cards that she visits one after the other, in pixels. */
  route: null as number[][] | null,
};

/** Where each step of the page after the opening rests, in screens from the top of the work section (5.2vh). */
export const STEPS = [0, 4, 5, 18, 19, 22, 25];
export const TUNNEL_STEP = 2, CARDS_STEP = 5, DESIGNER_STEP = 6;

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
