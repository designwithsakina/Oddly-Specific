"use client";

import { load, whenNear } from "@/lib/films";
import { useEffect, useRef } from "react";
import { opening, tunnel, services, inPlace, scroll, pointer, smoothstep, clamp01, STEPS, TUNNEL_STEP, CARDS_STEP } from "@/lib/state";

/** Which step of the page a scroll position belongs to. */
const stepAt = (raw: number, vh: number) => {
  let n = 0;
  STEPS.forEach((v, i) => { if (raw >= (5.2 + v) * vh - 20) n = i; });
  return n;
};
const LAST_STEP = CARDS_STEP; // from the cards on, every place turns its own pages

interface ProjectsSectionProps {
  isWorkRoute?: boolean;
  setVideo1: (el: HTMLVideoElement | null) => void;
  setVideo2: (el: HTMLVideoElement | null) => void;
}

export default function ProjectsSection({ isWorkRoute = false, setVideo1, setVideo2 }: ProjectsSectionProps) {
  const bgRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const vRef1 = useRef<HTMLVideoElement>(null);
  const vRef2 = useRef<HTMLVideoElement>(null);
  // fetched once for both layers, while you are at the waterfall: the next thing you do is dive into it. Also when a visit starts, or lands, around here
  useEffect(() => whenNear(() => (opening.active ? opening.stop >= 6 : scroll.raw / window.innerHeight < 22), () => load("underwater", [vRef1.current, vRef2.current])), []);
  const activeRef = useRef(1);
  const plungeTriggered = useRef(false);
  const activeStepRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const timeoutRef = useRef<any>(null);


  useEffect(() => {
    // Initialize snap step based on current scroll position to handle reloads
    if (typeof window !== "undefined") {
      activeStepRef.current = stepAt(scroll.raw, window.innerHeight);
    }

    const triggerStepTransition = (targetStep: number) => {
      if (!scroll.lenisInstance) return;
      const from = activeStepRef.current;
      // back up from Services: the tunnel fades in over the page, which then moves behind it
      if (from > TUNNEL_STEP && targetStep <= TUNNEL_STEP) {
        activeStepRef.current = TUNNEL_STEP;
        window.dispatchEvent(new CustomEvent("tunnel-enter", { detail: "below" }));
        return;
      }
      isAnimatingRef.current = true;
      activeStepRef.current = targetStep;

      // Clear any existing safety timeout
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      const vh = window.innerHeight;
      const at = STEPS[targetStep];
      const soft = at >= 22, toCards = targetStep === CARDS_STEP, up = from === CARDS_STEP;
      if (toCards) window.dispatchEvent(new Event("shark-pass"));
      const plunge = targetStep <= 1 && from <= 1; // waterfall to open water and the paragraph, in one breath
      const duration = plunge ? 4.8 : targetStep <= TUNNEL_STEP ? 1.9 : toCards ? 3.4 : up ? 1.8 : 1.0;
      const easing = plunge || soft || up || targetStep <= TUNNEL_STEP
        ? (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
        : (t: number) => t * (2 - t);
      const arrive = () => {
        isAnimatingRef.current = false;
        if (targetStep === TUNNEL_STEP) window.dispatchEvent(new Event("tunnel-enter"));
      };

      // Safety fallback to release the input lock after transition duration + buffer
      timeoutRef.current = setTimeout(arrive, duration * 1000 + 150);

      scroll.lenisInstance.scrollTo((5.2 + at) * vh, {
        duration,
        easing,
        onComplete: () => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          arrive();
        }
      });
    };

    // straight there, for the menu and for the jellyfish: whatever covers the page hides the jump
    const jump = (e: Event) => {
      const n = (e as CustomEvent).detail as number;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      isAnimatingRef.current = false;
      activeStepRef.current = n;
      scroll.lenisInstance?.start();
      scroll.lenisInstance?.scrollTo((5.2 + STEPS[n]) * window.innerHeight, { immediate: true, force: true });
      if (n === TUNNEL_STEP) window.dispatchEvent(new Event("tunnel-enter"));
    };
    const step = (e: Event) => triggerStepTransition((e as CustomEvent).detail as number);
    window.addEventListener("steps-jump", jump);
    window.addEventListener("steps-go", step);

    // At the Services cards the scroll waits. First for the jellyfish to arrive, then one scroll sends her light out over all six cards, and the next one moves on.
    // Only the first time. A new push of the wheel is told apart from the tail of the last one
    let lastTurn = 0, peak = 0;
    const fresh = (e: WheelEvent) => { const n = performance.now(), size = Math.abs(e.deltaY), was = n - lastTurn > 180 || size > peak * 1.6 + 8; lastTurn = n; peak = was ? size : Math.max(size, peak * 0.96); return was; };
    const held = (isNew: boolean, n: number) => {
      if (activeStepRef.current !== CARDS_STEP - 1 || services.seen) return false;
      if (!services.lit || !isNew) return true;
      if (!services.beat) { services.beat = n; services.burst?.(); return true; }
      if (n - services.beat < 1300) return true;
      services.seen = true;
      return false;
    };

    const handleWheel = (e: WheelEvent) => {
      if (inPlace()) return; // home, about and the tunnel have their own steps
      const isNew = fresh(e);
      // 1. If currently animating, block ALL wheel inputs within/near the snap range to prevent scroll bleed/cancellation
      if (isAnimatingRef.current) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const vh = window.innerHeight;
      const section3Start = 5.2 * vh;
      const currentScroll = scroll.raw;
      const maxSnapScroll = section3Start + STEPS[STEPS.length - 1] * vh;

      const isScrollingDown = e.deltaY > 0;

      // Snapping down: intercept if we are at/near Section 3 start or inside it, and not yet at Step 21
      if (isScrollingDown && activeStepRef.current < LAST_STEP) {
        if (currentScroll >= section3Start - 80) {
          e.preventDefault();
          e.stopPropagation();
          if (held(isNew, e.timeStamp)) return;
          triggerStepTransition(activeStepRef.current + 1);
        }
      } 
      // Snapping up: intercept if we are inside Section 3/4/5 (below Step 21)
      else if (!isScrollingDown && activeStepRef.current > 0) {
        if (currentScroll <= maxSnapScroll + 20) {
          e.preventDefault();
          e.stopPropagation();
          triggerStepTransition(activeStepRef.current - 1);
        }
      }
    };

    let touchStart = 0, touchX = 0, spent = false, sideways: boolean | null = null;
    const handleTouchStart = (e: TouchEvent) => {
      touchStart = e.touches[0].clientY; touchX = e.touches[0].clientX; spent = false;
      sideways = (e.target as Element)?.closest?.("[data-swipe]") ? null : false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (inPlace()) return;
      // a sideways swipe over the Services cards moves the cards, not the page
      if (sideways === null) { const dx = Math.abs(e.touches[0].clientX - touchX), dy = Math.abs(e.touches[0].clientY - touchStart); if (Math.hypot(dx, dy) > 6) sideways = dx > dy; }
      if (sideways !== false) return;
      // 2. Block touch scrolling inputs during active snapping animation
      if (isAnimatingRef.current) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const vh = window.innerHeight;
      const section3Start = 5.2 * vh;
      const currentScroll = scroll.raw;
      const maxSnapScroll = section3Start + STEPS[STEPS.length - 1] * vh;

      const touchEnd = e.touches[0].clientY;
      const deltaY = touchStart - touchEnd;
      const isScrollingDown = deltaY > 0;

      if (Math.abs(deltaY) > 10) {
        // Snapping down
        if (isScrollingDown && activeStepRef.current < LAST_STEP) {
          if (currentScroll >= section3Start - 80) {
            e.preventDefault();
            e.stopPropagation();
            const isNew = !spent; // one swipe counts once
            spent = true;
            if (held(isNew, e.timeStamp)) return;
            triggerStepTransition(activeStepRef.current + 1);
          }
        } 
        // Snapping up
        else if (!isScrollingDown && activeStepRef.current > 0) {
          if (currentScroll <= maxSnapScroll + 20) {
            e.preventDefault();
            e.stopPropagation();
            triggerStepTransition(activeStepRef.current - 1);
          }
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (inPlace()) return;
      // 3. Block keyboard scroll keys (arrow keys, spacebar, page keys) during active snap animation
      if (isAnimatingRef.current) {
        const keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
        if (keys.includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
        }
        return;
      }

      const vh = window.innerHeight;
      const section3Start = 5.2 * vh;
      const currentScroll = scroll.raw;
      const maxSnapScroll = section3Start + STEPS[STEPS.length - 1] * vh;

      const isDownKey = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
      const isUpKey = e.key === "ArrowUp" || e.key === "PageUp";

      if (isDownKey && activeStepRef.current < LAST_STEP) {
        if (currentScroll >= section3Start - 80) {
          e.preventDefault();
          e.stopPropagation();
          if (held(!e.repeat, e.timeStamp)) return;
          triggerStepTransition(activeStepRef.current + 1);
        }
      } else if (isUpKey && activeStepRef.current > 0) {
        if (currentScroll <= maxSnapScroll + 20) {
          e.preventDefault();
          e.stopPropagation();
          triggerStepTransition(activeStepRef.current - 1);
        }
      }
    };

    const handleOpeningDone = () => triggerStepTransition(1);
    window.addEventListener("opening-done", handleOpeningDone);

    if (typeof window !== "undefined") {
      window.addEventListener("wheel", handleWheel, { capture: true, passive: false });
      window.addEventListener("touchstart", handleTouchStart, { capture: true, passive: true });
      window.addEventListener("touchmove", handleTouchMove, { capture: true, passive: false });
      window.addEventListener("keydown", handleKeyDown, { capture: true, passive: false });
    }

    let raf = 0;
    const tick = () => {
      const progress = scroll.section3;
      const vh = typeof window !== "undefined" ? window.innerHeight : 900;
      const section3Start = 5.2 * vh;

      // Keep activeStepRef in sync with actual scroll position when not animating (e.g. reload or anchor clicks)
      if (!isAnimatingRef.current) {
        activeStepRef.current = stepAt(scroll.raw, vh);
        // reloaded inside the tunnel
        if (activeStepRef.current === TUNNEL_STEP && !inPlace() && tunnel.ready) window.dispatchEvent(new Event("tunnel-enter"));
      }

      let exitOpacity = 1.0;
      let exitZoomFactor = 1.0;
      if (progress > 15.9 / 17.0) {
        const tExit = Math.min(Math.max((progress - 15.9 / 17.0) / (1.1 / 17.0), 0.0), 1.0);
        exitOpacity = 1.0 - smoothstep(0.0, 1.0, tExit);
        exitZoomFactor = 1.0 + tExit * 0.28; // zooms up from 1.25 to 1.6
      }

      // 1. Background opacity transition (transition completes at the end of the plunge)
      if (bgRef.current) {
        const opacityPlunge = smoothstep(0.0, 0.5 / 17.0, progress); // the dive covers it until you are under
        const opacity = opacityPlunge * exitOpacity;
        bgRef.current.style.opacity = String(opacity);
        bgRef.current.style.display = opacity > 0.01 ? "block" : "none";
      }

      // 3. Underwater video loop crossfade logic (seamless crossfade near video end)
      const v1 = vRef1.current;
      const v2 = vRef2.current;
      const inSection3 = progress > 0.005 && progress < 0.995 && !tunnel.active;

      if (v1 && v2) {
        if (!inSection3) {
          if (!v1.paused) v1.pause();
          if (!v2.paused) v2.pause();
        } else if (v1.duration && v2.duration) {
          const crossfadeTime = 1.5;
          const dur1 = v1.duration;
          const dur2 = v2.duration;

          if (activeRef.current === 1) {
            if (v1.paused) v1.play().catch(() => {});
            const t1 = v1.currentTime;
            if (t1 >= dur1 - crossfadeTime) {
              if (v2.paused) {
                v2.currentTime = 0;
                v2.play().catch(() => {});
              }
              const ratio = Math.min((t1 - (dur1 - crossfadeTime)) / crossfadeTime, 1.0);
              v1.style.opacity = String(1.0 - ratio);
              v2.style.opacity = String(ratio);
            } else {
              v1.style.opacity = "1";
              v2.style.opacity = "0";
              if (!v2.paused) v2.pause();
            }

            if (t1 >= dur1 - 0.1) {
              activeRef.current = 2;
            }
          } else {
            if (v2.paused) v2.play().catch(() => {});
            const t2 = v2.currentTime;
            if (t2 >= dur2 - crossfadeTime) {
              if (v1.paused) {
                v1.currentTime = 0;
                v1.play().catch(() => {});
              }
              const ratio = Math.min((t2 - (dur2 - crossfadeTime)) / crossfadeTime, 1.0);
              v1.style.opacity = String(ratio);
              v2.style.opacity = String(1.0 - ratio);
            } else {
              v1.style.opacity = "0";
              v2.style.opacity = "1";
              if (!v1.paused) v1.pause();
            }

            if (t2 >= dur2 - 0.1) {
              activeRef.current = 1;
            }
          }
        }
      }

      // 4. Parallax Pan/Tilt effect on mouse hover + Progressive Unblur + Zoom + Swish Pan
      if (v1 && v2) {
        // The dive (lib/opening/dive.js) breaks the surface at about 0.4 of the first 3 screens. From there the view levels out:
        // it starts close and looking down, and lifts its head as it slows.
        const level = 1 - Math.pow(1 - clamp01((progress / (3.0 / 17.0) - 0.36) / 0.64), 3);
        const yDive = -(1.0 - level) * 0.2 * vh;

        // Calculate scroll zoom: starts after unblur (progress > 3.0 / 17.0), up to 1.25 at progress = 15.9/17.0
        let scrollZoom = 1.0;
        if (progress > 3.0 / 17.0) {
          const tZoom = Math.min(Math.max((progress - 3.0 / 17.0) / (12.9 / 17.0), 0.0), 1.0);
          const easedT = tZoom * tZoom * (3 - 2 * tZoom);
          scrollZoom = 1.0 + easedT * 0.25;
        }

        let shiftFactor = 0.0;
        if (progress >= 2.0 / 17.0) {
          shiftFactor = Math.min((progress - 2.0 / 17.0) / (1.0 / 17.0), 1.0);
        }

        // Apply exit zoom factor
        scrollZoom *= exitZoomFactor * (1.0 + (1.0 - level) * 0.46);

        // Shift background video in opposite direction of mouse
        const xShift = -pointer.x * 24.0 * shiftFactor;
        const yShift = -pointer.y * 24.0 * shiftFactor;
        const xRot = -pointer.y * 2.5 * shiftFactor;
        const yRot = pointer.x * 2.5 * shiftFactor;
        
        const transformStr = `translate3d(${xShift}px, ${yShift + yDive}px, 0) rotateX(${xRot}deg) rotateY(${yRot}deg) scale(${scrollZoom})`;
        v1.style.transform = transformStr;
        v2.style.transform = transformStr;

        // Snappy 1-scroll unblur: stays blurred at 12px during plunge, unblurs to 0px from progress 2/17 to 3/17
        let vBlur = 12.0;
        if (progress >= 2.0 / 17.0) {
          const tBlur = Math.min(Math.max((progress - 2.0 / 17.0) / (1.0 / 17.0), 0.0), 1.0);
          vBlur = (1.0 - tBlur) * 12.0;
        }

        const filterVal = vBlur > 0.05 ? `blur(${vBlur}px)` : "";
        v1.style.filter = filterVal;
        v2.style.filter = filterVal;
        v1.style.webkitFilter = filterVal;
        v2.style.webkitFilter = filterVal;
      }

      // 5. Editorial Intro Overlay fade-in/out
      if (introRef.current) {
        // Fade in: from Step 2 to Step 3 (progress 3.0 / 17.0 to 4.0 / 17.0)
        // Fade out: from Step 3 to Step 4 (progress 4.0 / 17.0 to 5.0 / 17.0)
        let introOpacity = 0;
        if (progress >= 3.0 / 17.0 && progress <= 4.0 / 17.0) {
          introOpacity = smoothstep(3.0 / 17.0, 4.0 / 17.0, progress);
        } else if (progress > 4.0 / 17.0 && progress <= 5.0 / 17.0) {
          introOpacity = 1.0 - smoothstep(4.0 / 17.0, 5.0 / 17.0, progress);
        }

        introRef.current.style.opacity = String(introOpacity);
        // you swim past it into the tunnel: it grows and softens as it goes by
        const past = clamp01((progress - 4.0 / 17.0) / (1.0 / 17.0));
        introRef.current.style.transform = past ? `scale(${1 + past * 0.5})` : "";
        introRef.current.style.filter = past ? `blur(${past * 9}px)` : "";
        introRef.current.style.display = introOpacity > 0.01 ? "flex" : "none";
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (typeof window !== "undefined") {
        window.removeEventListener("steps-jump", jump);
        window.removeEventListener("steps-go", step);
        window.removeEventListener("opening-done", handleOpeningDone);
        window.removeEventListener("wheel", handleWheel, { capture: true });
        window.removeEventListener("touchstart", handleTouchStart, { capture: true });
        window.removeEventListener("touchmove", handleTouchMove, { capture: true });
        window.removeEventListener("keydown", handleKeyDown, { capture: true });
      }
    };
  }, []);

  useEffect(() => {
    if (vRef1.current) setVideo1(vRef1.current);
    if (vRef2.current) setVideo2(vRef2.current);
  }, [setVideo1, setVideo2]);

  return (
    <>
      {/* Dynamic background with twin underwater videos for seamless crossfade and pan/tilt perspective */}
      <div
        ref={bgRef}
        id="projects-section-bg"
        className="fixed inset-0 bg-[#040a1d] pointer-events-none overflow-hidden"
        style={{
          zIndex: 2,
          opacity: isWorkRoute ? 1 : 0,
          display: isWorkRoute ? "block" : "none",
          perspective: "1000px", // Enables 3D rotation tilt
        }}
      >
        <video
          ref={vRef1}
          preload="none"
          muted
          playsInline
          className="absolute object-cover"
          style={{
            width: "calc(100% + 80px)",
            height: "calc(100% + 80px)",
            top: "-40px",
            left: "-40px",
            opacity: 1,
            maxWidth: "none",
            maxHeight: "none"
          }}
         />
        <video
          ref={vRef2}
          preload="none"
          muted
          playsInline
          className="absolute object-cover"
          style={{
            width: "calc(100% + 80px)",
            height: "calc(100% + 80px)",
            top: "-40px",
            left: "-40px",
            opacity: 0,
            maxWidth: "none",
            maxHeight: "none"
          }}
         />
        {/* Deep blue color overlay to match the waterfall backdrop's tint */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: "#040412",
            opacity: 0.20,
          }}
        />
      </div>

      {/* Editorial intro text overlay (Section 3 entrance) */}
      <div
        ref={introRef}
        id="projects-intro-overlay"
        className="fixed inset-0 z-30 flex flex-col items-center justify-center px-[6vw] text-center pointer-events-none select-none"
        style={{
          opacity: 0,
          display: "none",
        }}
      >
        <div className="max-w-[60ch] flex flex-col items-center">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-5 bg-white/35" />
            <span className="font-sans text-[0.65rem] font-bold uppercase tracking-[0.25em] text-[#71b4ff]/90">
              THE WHOLE CATCH
            </span>
            <span className="h-[1px] w-5 bg-white/35" />
          </div>

          {/* Title */}
          <h2 className="font-display font-light text-[clamp(1.8rem,3.2vw,3rem)] leading-tight text-white mb-6 hero-glow-text">
            CREATING WORK THAT CANNOT BE IGNORED
          </h2>

          <div className="h-5" aria-hidden />
          {/* Body */}
          <p className="font-sans text-[clamp(0.85rem,1vw,1.05rem)] font-light leading-relaxed text-white/70 text-center mb-4">
            We believe in creating design that isn&apos;t just seen, but felt. Over the years, we have crafted immersive visual systems and digital products for exceptional brands.
          </p>
          <p className="font-sans text-[clamp(0.85rem,1vw,1.05rem)] font-light leading-relaxed text-white/70 text-center">
            We shape identities, websites, pitch decks, packaging and campaigns for brands with something to say. <strong className="text-white font-medium">L’Oréal Paris</strong>, <strong className="text-white font-medium">Google</strong>, <strong className="text-white font-medium">Amazon</strong>, <strong className="text-white font-medium">Heineken</strong>, <strong className="text-white font-medium">Kingfisher</strong>, <strong className="text-white font-medium">vivo</strong>, <strong className="text-white font-medium">FanCode</strong> and <strong className="text-white font-medium">Ace of Pubs</strong> are a few we’ve worked with.
          </p>
        </div>
      </div>
    </>
  );
}
