// Where the menu can take you, and how each place says it is ready to be seen.
import { opening, scroll, services, tunnel, STEPS, TUNNEL_STEP } from "@/lib/state";
import { throughFog } from "@/lib/fog";

export type Place = "home" | "about" | "work" | "services" | "testimonials" | "designer" | "contact";
export const PLACES: { id: Place; name: string; open: boolean }[] = [
  { id: "home", name: "Home", open: true },
  { id: "about", name: "About", open: true },
  { id: "work", name: "Work", open: true },
  { id: "services", name: "Services", open: true },
  { id: "testimonials", name: "Testimonials", open: true },
  { id: "designer", name: "Know Your Designer", open: false }, // built, waiting to be joined to the site
  { id: "contact", name: "Contact", open: false },
];

export const whereAmI = (): Place => {
  if (opening.active) return opening.stop >= 6 ? "about" : "home";
  const s = scroll.raw / window.innerHeight - 5.2;
  return s >= 21.9 ? "testimonials" : s >= 16.9 ? "services" : "work";
};

const toStep = (n: number) => window.dispatchEvent(new CustomEvent("steps-jump", { detail: n }));
const filmsReady = (sel: string) => { const v = [...document.querySelectorAll<HTMLVideoElement>(sel)].filter((e) => getComputedStyle(e).display !== "none"); return !v.length || v.some((e) => e.readyState >= 2); };

export function travel(to: Place) {
  const leaveInPlace = () => { window.dispatchEvent(new Event("opening-leave")); if (tunnel.active) window.dispatchEvent(new Event("tunnel-leave")); };
  if (to === "home" || to === "about") {
    if (tunnel.active) window.dispatchEvent(new Event("tunnel-wake"));
    return throughFog(() => { window.dispatchEvent(new Event("tunnel-leave")); window.dispatchEvent(new CustomEvent("opening-go", { detail: to === "home" ? 0 : 6 })); }, () => opening.active && opening.ready);
  }
  if (to === "work") {
    window.dispatchEvent(new Event("tunnel-wake"));
    return throughFog(() => { leaveInPlace(); toStep(TUNNEL_STEP); }, () => tunnel.active && tunnel.ready);
  }
  const step = STEPS.indexOf(to === "services" ? 18 : 25);
  if (to === "services") window.dispatchEvent(new Event("services-wake"));
  return throughFog(() => { leaveInPlace(); toStep(step); }, () => (to !== "services" || services.ready) && Math.abs(scroll.raw / window.innerHeight - 5.2 - STEPS[step]) < 0.2 && filmsReady("video"));
}
