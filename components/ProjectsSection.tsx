"use client";

import Clip from "@/components/Clip";
import { useEffect, useRef } from "react";
import { opening, tunnel, scroll, pointer, smoothstep, clamp01, STEPS, TUNNEL_STEP } from "@/lib/state";

/** Which step of the page a scroll position belongs to. */
const stepAt = (raw: number, vh: number) => {
  let n = 0;
  STEPS.forEach((v, i) => { if (raw >= (5.2 + v) * vh - 20) n = i; });
  return n;
};
const LAST_STEP = STEPS.length - 1;

interface ProjectsSectionProps {
  isWorkRoute?: boolean;
  setVideo1: (el: HTMLVideoElement | null) => void;
  setVideo2: (el: HTMLVideoElement | null) => void;
}

export default function ProjectsSection({ isWorkRoute = false, setVideo1, setVideo2 }: ProjectsSectionProps) {
  const bgRef = useRef<HTMLDivElement>(null);
  const blurRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const vRef1 = useRef<HTMLVideoElement>(null);
  const vRef2 = useRef<HTMLVideoElement>(null);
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
      const soft = at >= 22 && at < 37;
      const plunge = targetStep <= 1 && from <= 1; // waterfall to open water and the paragraph, in one breath
      const duration = plunge ? 3.2 : targetStep <= TUNNEL_STEP ? 1.9 : at === 27.5 ? 2.0 : soft ? 1.4 : 1.0;
      const easing = plunge || soft || targetStep <= TUNNEL_STEP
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

    const handleWheel = (e: WheelEvent) => {
      if (opening.active || tunnel.active) return; // home, about and the tunnel have their own steps
      // 1. If currently animating, block ALL wheel inputs within/near the snap range to prevent scroll bleed/cancellation
      if (isAnimatingRef.current) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const vh = window.innerHeight;
      const section3Start = 5.2 * vh;
      const currentScroll = scroll.raw;
      const maxSnapScroll = section3Start + 37.5 * vh;

      const isScrollingDown = e.deltaY > 0;

      // Snapping down: intercept if we are at/near Section 3 start or inside it, and not yet at Step 21
      if (isScrollingDown && activeStepRef.current < LAST_STEP) {
        if (currentScroll >= section3Start - 80) {
          e.preventDefault();
          e.stopPropagation();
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

    let touchStart = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStart = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (opening.active || tunnel.active) return;
      // 2. Block touch scrolling inputs during active snapping animation
      if (isAnimatingRef.current) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const vh = window.innerHeight;
      const section3Start = 5.2 * vh;
      const currentScroll = scroll.raw;
      const maxSnapScroll = section3Start + 37.5 * vh;

      const touchEnd = e.touches[0].clientY;
      const deltaY = touchStart - touchEnd;
      const isScrollingDown = deltaY > 0;

      if (Math.abs(deltaY) > 10) {
        // Snapping down
        if (isScrollingDown && activeStepRef.current < LAST_STEP) {
          if (currentScroll >= section3Start - 80) {
            e.preventDefault();
            e.stopPropagation();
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
      if (opening.active || tunnel.active) return;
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
      const maxSnapScroll = section3Start + 37.5 * vh;

      const isDownKey = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
      const isUpKey = e.key === "ArrowUp" || e.key === "PageUp";

      if (isDownKey && activeStepRef.current < LAST_STEP) {
        if (currentScroll >= section3Start - 80) {
          e.preventDefault();
          e.stopPropagation();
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
        if (activeStepRef.current === TUNNEL_STEP && !tunnel.active && !opening.active && tunnel.ready && !tunnel.show) window.dispatchEvent(new Event("tunnel-enter"));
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
        const opacityPlunge = smoothstep(0.0, 2.0 / 17.0, progress);
        const opacity = opacityPlunge * exitOpacity;
        bgRef.current.style.opacity = String(opacity);
        bgRef.current.style.display = opacity > 0.01 ? "block" : "none";
      }

      // 2. Swish pan backdrop-blur transition (transient blur peaks midway through the plunge)
      if (blurRef.current) {
        if (progress > 0.0 && progress < 2.0 / 17.0) {
          const t = progress / (2.0 / 17.0);
          // Parabolic curve peaking in the middle of the plunge
          const blurVal = 4.0 * t * (1.0 - t) * 20.0;
          blurRef.current.style.backdropFilter = `blur(${blurVal}px)`;
          blurRef.current.style.setProperty("-webkit-backdrop-filter", `blur(${blurVal}px)`);
          blurRef.current.style.display = "block";
        } else {
          blurRef.current.style.backdropFilter = "blur(0px)";
          blurRef.current.style.setProperty("-webkit-backdrop-filter", "blur(0px)");
          blurRef.current.style.display = "none";
        }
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
        // Calculate transition progress p for the plunge duration (0.0 to 2.0 / 17.0)
        const plungeProgress = clamp01(progress / (2.0 / 17.0));

        // Calculate vertical whip pan shift (Y translation)
        const yWhipPx = (1.0 - plungeProgress) * vh;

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
        scrollZoom *= exitZoomFactor;

        // Shift background video in opposite direction of mouse
        const xShift = -pointer.x * 24.0 * shiftFactor;
        const yShift = -pointer.y * 24.0 * shiftFactor;
        const xRot = -pointer.y * 2.5 * shiftFactor;
        const yRot = pointer.x * 2.5 * shiftFactor;
        
        const transformStr = `translate3d(${xShift}px, ${yShift + yWhipPx}px, 0) rotateX(${xRot}deg) rotateY(${yRot}deg) scale(${scrollZoom})`;
        v1.style.transform = transformStr;
        v2.style.transform = transformStr;

        // Snappy 1-scroll unblur: stays blurred at 12px during plunge, unblurs to 0px from progress 2/17 to 3/17
        let vBlur = 12.0;
        if (progress >= 2.0 / 17.0) {
          const tBlur = Math.min(Math.max((progress - 2.0 / 17.0) / (1.0 / 17.0), 0.0), 1.0);
          vBlur = (1.0 - tBlur) * 12.0;
        }

        // Calculate vertical whip blur (peaks midway through the plunge)
        const blurAmount = 4.0 * plungeProgress * (1.0 - plungeProgress) * 80.0;
        const blurEl = document.getElementById("whip-blur-gaussian");
        if (blurEl) {
          blurEl.setAttribute("stdDeviation", `0, ${blurAmount}`);
        }

        const canvasContainer = document.getElementById("webgl-canvas-container");
        if (canvasContainer) {
          canvasContainer.style.filter = blurAmount > 0.1 ? "url(#whip-blur-filter)" : "";
          canvasContainer.style.webkitFilter = blurAmount > 0.1 ? "url(#whip-blur-filter)" : "";
        }

        const filterVal = blurAmount > 0.1
          ? `url(#whip-blur-filter) blur(${vBlur}px)`
          : `blur(${vBlur}px)`;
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
          crossOrigin="anonymous"
          preload="metadata"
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
        >
          <Clip name="underwater" />
        </video>
        <video
          ref={vRef2}
          crossOrigin="anonymous"
          preload="metadata"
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
        >
          <Clip name="underwater" />
        </video>
        {/* Deep blue color overlay to match the waterfall backdrop's tint */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: "#040412",
            opacity: 0.20,
          }}
        />
      </div>

      {/* Swish pan motion blur overlay */}
      <div
        ref={blurRef}
        id="projects-swish-blur"
        className="fixed inset-0 z-51 pointer-events-none"
        style={{
          display: "none",
          backdropFilter: "blur(0px)",
          WebkitBackdropFilter: "blur(0px)",
        }}
      />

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
              SELECTED CASE STUDIES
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
            From high-energy fan arenas for <strong className="text-white font-medium">FanCode</strong> and <strong className="text-white font-medium">Heineken</strong>, to custom mugs and puzzles for <strong className="text-white font-medium">Google</strong>, and conceptual art direction featured at <strong className="text-white font-medium">Lakmé Fashion Week</strong>, our work combines deep storytelling with rigorous execution to leave a lasting mark.
          </p>
        </div>
      </div>

      {/* SVG vertical whip blur filter */}
      <svg className="fixed pointer-events-none" style={{ width: 0, height: 0, opacity: 0, zIndex: -10 }} aria-hidden="true">
        <defs>
          <filter id="whip-blur-filter">
            <feGaussianBlur id="whip-blur-gaussian" stdDeviation="0,0" />
          </filter>
        </defs>
      </svg>
    </>
  );
}
