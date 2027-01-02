"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { opening, inPlace, startsAt, STARTS, scroll, pointer, clamp01, HERO_SCROLL_VH } from "@/lib/state";
import { whereAmI } from "@/lib/journey";

const KEYS: Record<string, string> = { about: "wasScrolled", work: "wasWorkScrolled", services: "wasServicesScrolled", testimonials: "wasTestimonialsScrolled", designer: "wasDesignerScrolled" };

/**
 * Wraps the app in Lenis smooth scrolling and feeds two global signals into
 * `lib/state`:
 *   - scroll.hero : eased 0..1 progress through the opening descent
 *   - pointer.tx/ty : normalised cursor target for the parallax rig
 *
 * Both are read inside the R3F loop, so nothing here causes React renders.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const from = startsAt();
    window.history.scrollRestoration = "manual"; // no jumps from the browser itself
    if (from === "home") window.scrollTo(0, window.innerHeight * 5.2); // the opening plays while the page waits here

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const lenis = new Lenis({
      duration: 1.15,
      // heavy, slightly-overshooting feel — premium, not twitchy
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reduce,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    });
    scroll.lenisInstance = lenis;

    // Reloaded further down: back to the same place
    const saved = from === "services" ? parseFloat(sessionStorage.getItem("servicesScrollPosition") || "0") : 0;
    lenis.scrollTo(saved > 0 ? saved : STARTS[from] * window.innerHeight, { immediate: true, force: true });

    let here = "", kept = -1e9;
    const onScroll = () => {
      scroll.raw = lenis.scroll;
      const vh = window.innerHeight;
      const span = vh * HERO_SCROLL_VH;
      if (!opening.active) scroll.hero = 1; // while the opening plays, it sets this itself
      
      // section 2 starts at `span` (2.2vh) and lasts for 3.0vh (300vh)
      const section2Start = span;
      const section2Span = 3.0 * vh;
      scroll.section2 = clamp01((lenis.scroll - section2Start) / section2Span);

      // section 3 starts at 5.2vh and lasts for 17.0vh (1700vh)
      const section3Start = section2Start + section2Span;
      const section3Span = 17.0 * vh;
      scroll.section3 = clamp01((lenis.scroll - section3Start) / section3Span);

      // section 4 starts at 22.2vh and lasts for 5.0vh (500vh)
      const section4Start = section3Start + section3Span;
      const section4Span = 5.0 * vh;
      scroll.section4 = clamp01((lenis.scroll - section4Start) / section4Span);

      // section 5 starts at 27.2vh and lasts for 15.5vh (1550vh)
      const section5Start = section4Start + section4Span;
      const section5Span = 15.5 * vh;
      scroll.section5 = clamp01((lenis.scroll - section5Start) / section5Span);

      // remember where you are, so a reload brings you back, and keep the address in step.
      // Only when it changes: iPhones refuse more than 100 address changes in 30 seconds.
      const at = opening.active ? (opening.stop >= 6 ? "about" : "home") : whereAmI();
      if (at !== here) {
        const first = here === "";
        here = at;
        for (const [place, key] of Object.entries(KEYS)) sessionStorage.setItem(key, String(place === at || (at === "contact" && place === "designer")));
        if (at === "home") ["workScrollPosition", "servicesScrollPosition"].forEach((k) => sessionStorage.removeItem(k));
        const path = at === "home" ? "/" : `/${at}`;
        if (window.location.pathname !== path) window.history.replaceState(null, "", path);
        if (!first || window.location.pathname !== path) window.dispatchEvent(new CustomEvent("section-changed", { detail: at }));
      }
      if (at === "about") sessionStorage.setItem("openingStop", String(opening.stop));
      if (at === "services" && Math.abs(lenis.scroll - kept) > vh * 0.05) sessionStorage.setItem("servicesScrollPosition", String((kept = lenis.scroll)));
    };
    lenis.on("scroll", onScroll);
    window.addEventListener("opening-active", onScroll);
    onScroll();

    let raf = 0;
    let isSplashStopped = false;
    const loop = (time: number) => {
      const isSplash = document.documentElement.classList.contains("splash-active") || inPlace();
      if (isSplash) {
        if (!isSplashStopped) {
          lenis.stop();
          isSplashStopped = true;
        }
      } else {
        if (isSplashStopped) {
          lenis.start();
          isSplashStopped = false;
        }
      }
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // Every place is counted in screens, so when the screen changes (a phone turned on its side, a window pulled wider, an address bar
    // folding away) the page moves along with it, and you stay exactly where you were.
    let tall = window.innerHeight;
    const keep = () => {
      const h = window.innerHeight;
      if (h === tall || h < 50) return;
      const at = lenis.targetScroll / tall;
      tall = h;
      lenis.resize();
      lenis.scrollTo(at * h, { immediate: true, force: true });
      scroll.raw = at * h;
    };
    window.addEventListener("resize", keep, { capture: true });

    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", keep, { capture: true });
      window.removeEventListener("opening-active", onScroll);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
