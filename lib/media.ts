// Where the films live. NEXT_PUBLIC_MEDIA_URL empty: beside the site, in public/. Filled in (https://media.example.com): the same folders and names over there.
const HOST = (process.env.NEXT_PUBLIC_MEDIA_URL || "").replace(/\/+$/, "");
const at = (path: string) => (HOST ? HOST + path : path);

// Phones get lighter copies of the same films. Everything else keeps the full versions.
export const PHONE = "(pointer: coarse) and (max-width: 1024px)";
const small = () => window.matchMedia(PHONE).matches, upright = () => window.matchMedia("(max-aspect-ratio: 3/4)").matches;

/** Every film on the site, and the still that stands in for it until it plays. */
export const FILMS = {
  pool: { wide: ["/opening/pool-l.mp4", "/opening/pool-l.webp"], mid: ["/opening/pool-w.mp4", "/opening/pool-l.webp"], tall: ["/opening/pool-p.mp4", "/opening/pool-l.webp"] },
  underwater: { wide: ["/m/underwater-l.mp4", "/m/underwater-l.webp"], phone: ["/m/underwater.mp4", "/m/underwater.webp"] },
  tunnel: { wide: ["/tunnel/tex/water.mp4", "/tunnel/tex/water.jpg"] },
  services: { wide: ["/services/water.mp4", "/services/water.webp"], phone: ["/m/services-water.mp4", "/m/services-water.webp"] },
  light: { wide: ["/reef/light.mp4", "/reef/light.webp"], phone: ["/m/light.mp4", "/reef/light.webp"], tall: ["/m/light-tall.mp4", "/reef/light.webp"] }, // the top of the underwater film, as a loop without a seam
  sharks: { wide: ["/cards/sharks.mp4", "/reef/sharks.jpg"], phone: ["/m/sharks.mp4", "/reef/sharks.jpg"], tall: ["/m/sharks-tall.mp4", "/m/sharks-tall.webp"] },
} as const;
export type Film = keyof typeof FILMS;
export type Cut = "wide" | "phone" | "tall" | "mid"; // mid: for screens that have no use for the widest one
/** which cut this screen gets. a phone held upright gets its own where there is one, so no sharpness is spent on what it cannot show */
export const cutFor = (name: Film, tall = true): Cut => { const f = FILMS[name] as Partial<Record<Cut, readonly string[]>>; return tall && f.tall && small() && upright() ? "tall" : f.phone && small() ? "phone" : "wide"; };
export const filmAt = (name: Film, cut: Cut = cutFor(name)) => at((FILMS[name] as Record<string, readonly string[]>)[cut][0]);
export const stillAt = (name: Film, cut: Cut = cutFor(name)) => (FILMS[name] as Record<string, readonly string[]>)[cut][1];

/** the wallpapers that move, in the gift shop: a light copy to look at, and the one you take home */
export const LOOPS = {
  reef: { look: at("/gifts/rush-hour-s.mp4"), take: at("/gifts/rush-hour.mp4") },
  jellyfish: { look: at("/gifts/night-shift-s.mp4"), take: at("/gifts/night-shift.mp4") },
};

/** the background sound */
export const SOUND = at("/ambient.mp3");

// The first versions of two films, used by the older scenes (components/three/Backdrop and WaterfallBackdrop), which are not on the page any more.
export const clip = (name: string) => `https://pub-0c93a368d7e440289749f18d3bc77b75.r2.dev/compressed/${name}.mp4`;
