// Where the menu can take you, and how each place says it is ready to be seen.
import { cards, designer, opening, scroll, services, tunnel, STEPS, TUNNEL_STEP } from "@/lib/state";
import { throughFog } from "@/lib/fog";

export type Place = "home" | "about" | "work" | "services" | "testimonials" | "designer" | "contact";
export const PLACES: { id: Place; name: string }[] = [
  { id: "home", name: "Home" },
  { id: "about", name: "About" },
  { id: "work", name: "Work" },
  { id: "services", name: "Services" },
  { id: "testimonials", name: "Testimonials" },
  { id: "designer", name: "Know Your Designer" },
  { id: "contact", name: "Contact" },
];

export const whereAmI = (): Place => {
  if (opening.active) return opening.stop >= 6 ? "about" : "home";
  if (designer.active) return designer.contact ? "contact" : "designer";
  if (cards.active) return "testimonials";
  const s = scroll.raw / window.innerHeight - 5.2;
  return s >= 24.9 ? "designer" : s >= 21.9 ? "testimonials" : s >= 16.9 ? "services" : "work";
};

const toStep = (n: number) => window.dispatchEvent(new CustomEvent("steps-jump", { detail: n }));
const filmsReady = (sel: string) => { const v = [...document.querySelectorAll<HTMLVideoElement>(sel)].filter((e) => getComputedStyle(e).display !== "none"); return !v.length || v.some((e) => e.readyState >= 2); };

export function travel(to: Place) {
  const leaveInPlace = () => { window.dispatchEvent(new Event("opening-leave")); if (tunnel.active) window.dispatchEvent(new Event("tunnel-leave")); window.dispatchEvent(new Event("depths-leave")); };
  if (to === "home" || to === "about") {
    if (tunnel.active) window.dispatchEvent(new Event("tunnel-wake"));
    return throughFog(() => { window.dispatchEvent(new Event("tunnel-leave")); window.dispatchEvent(new Event("depths-leave")); window.dispatchEvent(new CustomEvent("opening-go", { detail: to === "home" ? 0 : 6 })); }, () => opening.active && opening.ready);
  }
  if (to === "work") {
    window.dispatchEvent(new Event("tunnel-wake"));
    return throughFog(() => { leaveInPlace(); toStep(TUNNEL_STEP); }, () => tunnel.active && tunnel.ready);
  }
  if (to === "services") {
    const step = STEPS.indexOf(18);
    window.dispatchEvent(new Event("services-wake"));
    return throughFog(() => { leaveInPlace(); toStep(step); }, () => services.ready && Math.abs(scroll.raw / window.innerHeight - 5.2 - STEPS[step]) < 0.2 && filmsReady("video"));
  }
  window.dispatchEvent(new CustomEvent("depths-wake", { detail: to }));
  return throughFog(() => { leaveInPlace(); window.dispatchEvent(new CustomEvent("depths-go", { detail: to })); }, () =>
    to === "testimonials" ? cards.active && cards.ready && cards.show >= 1 : designer.active && designer.show >= 1);
}
