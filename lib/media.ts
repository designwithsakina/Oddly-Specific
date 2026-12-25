// Phones get lighter copies of the same clips (public/m). Everything else keeps the full versions.
const FULL = "https://pub-0c93a368d7e440289749f18d3bc77b75.r2.dev/compressed/";
export const PHONE = "(pointer: coarse) and (max-width: 1024px)";

export const fullClip = (name: string) => `${FULL}${name}.mp4`;
export const phoneClip = (name: string) => `/m/${name}.mp4`;

/** For clips made in code. */
export const clip = (name: string) =>
  typeof window !== "undefined" && window.matchMedia(PHONE).matches ? phoneClip(name) : fullClip(name);
