"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { opening, scroll, smoothstep } from "@/lib/state";

/**
 * Centred typographic layer over the 3D stage. Editorial serif headline with an
 * italic accent (human, not the default left-aligned grid), framed eyebrow and
 * a centred scroll cue beneath the monolith — composed like the dusk reference.
 * Reveals on load with GSAP, recedes as the descent begins.
 */
export default function HeroOverlay({ isAboutRoute = false }: { isAboutRoute?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const blurOverlay = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = reveal.current?.querySelectorAll<HTMLElement>("[data-reveal]") ?? [];

    const rise = () => {
      gsap.to(items, {
        yPercent: 0,
        opacity: 1,
        duration: 1.3,
        ease: "expo.out",
        stagger: 0.1,
        delay: 0.4,
      });
    };
    const veiled = opening.reveal < 1; // the lines rise once the clouds have parted, not behind the splash
    const onReveal = () => setTimeout(rise, 500);
    if (!reduce) {
      gsap.set(items, { yPercent: 130, opacity: 0 });
      if (veiled) window.addEventListener("opening-reveal", onReveal, { once: true });
      else rise();
    }

    // round again from Contact: the lines rise as the mountains come back
    const again = () => { if (reduce) return; gsap.killTweensOf(items); gsap.set(items, { yPercent: 130, opacity: 0 }); setTimeout(rise, 700); };
    window.addEventListener("opening-again", again);

    let raf = 0, rippled = 0, seen = true, moving = false; const touch = window.matchMedia("(pointer:coarse)").matches;
    const tick = () => {
      if (root.current) {
        const textFade = (1 - smoothstep(0.04, 0.4, scroll.hero)) * smoothstep(0.4, 1, opening.reveal);
        seen = textFade > 0.01;
        const m = touch && scroll.hero > 0.004; if (m !== moving) { moving = m; root.current.classList.toggle("hero-moving", m); } // on a phone the shine and the ripple hold still while the words leave
        root.current.style.opacity = String(textFade);
        root.current.style.transform = `translateY(${-scroll.hero * 50}px)`;
        root.current.style.visibility = textFade > 0.01 ? "visible" : "hidden";
      }
      
      // Blur fades out AFTER the text is fully dissolved, 
      // exactly as the Logo starts coming up (0.38 to 0.76)
      if (blurOverlay.current) {
        const blurFade = (1 - smoothstep(0.38, 0.76, scroll.hero)) * smoothstep(0.35, 1, opening.reveal);
        blurOverlay.current.style.opacity = String(blurFade);
        blurOverlay.current.style.display = blurFade > 0.004 ? "" : "none";
      }

      // Animate the SVG liquid filter base frequency for fluid organic motion
      const turb = document.getElementById("liquid-turb");
      if (turb && !reduce && seen && !moving && performance.now() - rippled > (touch ? 110 : 0)) {
        rippled = performance.now();
        const time = Date.now() * 0.0012;
        const baseFreqX = 0.035 + Math.sin(time * 0.6) * 0.008;
        const baseFreqY = 0.11 + Math.cos(time * 0.9) * 0.025;
        turb.setAttribute("baseFrequency", `${baseFreqX} ${baseFreqY}`);
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("opening-reveal", onReveal);
      window.removeEventListener("opening-again", again);
    };
  }, []);

  return (
    <>
      {/* subtle blur overlay to improve text legibility over busy video.
          Placed outside `root` so it can fade independently. */}
      <div 
        ref={blurOverlay}
        className="hero-soft pointer-events-none fixed inset-0 z-20 bg-[#0a0916]/10 backdrop-blur-[8px]" 
        style={isAboutRoute ? { opacity: 0 } : undefined}
      />

      <div
        ref={root}
        className="hero-words pointer-events-none fixed inset-0 z-30 flex flex-col items-center px-[6vw] py-[3.2vh] text-center"
        style={isAboutRoute ? { opacity: 0, pointerEvents: "none" } : undefined}
      >

      {/* top bar */}
      <header className="flex w-full items-start justify-between">
        <span 
          className="font-sans text-[0.7rem] uppercase tracking-[0.42em] text-white/85"
          style={{ textShadow: "0 4px 10px rgba(3, 3, 15, 0.8), 0 0 8px rgba(180, 80, 255, 0.25)" }}
        >
          Oddly&nbsp;Specific
        </span>
        <span 
          className="mr-[72px] hidden font-sans text-[0.62rem] uppercase tracking-[0.34em] text-white/55 sm:block"
          style={{ textShadow: "0 4px 10px rgba(3, 3, 15, 0.8)" }}
        >
          Boutique&nbsp;Creative&nbsp;Studio
        </span>
      </header>

      {/* centred headline block, seated in the lower-middle beneath the monolith */}
      <div className="hero-seat flex flex-1 flex-col items-center justify-end pb-[24vh] sm:pb-[17vh]">
        <div ref={reveal} className="flex flex-col items-center">
          {/* framed eyebrow */}
          <div className="overflow-hidden pb-2">
            <div
              data-reveal
              className="flex items-center gap-4 text-white/85"
            >
              <span className="h-px w-7 bg-white/30" />
              <span 
                className="hero-eyebrow whitespace-nowrap font-sans text-[0.6rem] uppercase tracking-[0.4em]"
                style={{ textShadow: "0 4px 10px rgba(3, 3, 15, 0.8)" }}
              >
                Strategy · Storytelling · Design
              </span>
              <span className="h-px w-7 bg-white/30" />
            </div>
          </div>

          {/* headline — two centred lines, italic accent for character.
              masks carry bottom padding (with matching negative margin) so
              descenders like the g's are never clipped. */}
            <p 
              className="font-display font-light leading-[1.06] tracking-[-0.015em] text-white text-[clamp(2.1rem,5.2vw,4.4rem)]"
              style={{ textShadow: "0 12px 40px rgba(3, 3, 15, 0.9), 0 4px 16px rgba(3, 3, 15, 0.7), 0 0 60px rgba(3, 3, 15, 0.4)" }}
            >
              <span className="block overflow-visible pb-[0.18em] -mb-[0.16em]">
                <span data-reveal className="inline-block px-2">
                  <span className="hero-glow-text">Making</span>{" "}
                  <span className="ideas-grad italic font-normal">ideas</span>
                </span>
              </span>
              <span className="block overflow-visible pb-[0.18em] -mb-[0.12em]">
                <span data-reveal className="inline-block px-2 hero-glow-text">
                  harder to ignore.
                </span>
              </span>
            </p>

          {/* subline — glowing accent line above it, plus a soft shadow so it
              lifts off the bright image rather than blending in */}
          <div className="mt-7 flex flex-col items-center gap-4">
            <div className="hero-line py-6 w-full flex justify-center">
              <span data-reveal className="glow-line-h" />
            </div>
            <p
              data-reveal
              className="font-sans text-[clamp(0.95rem,1.35vw,1.15rem)] text-balance font-light leading-relaxed text-white/90"
              style={{ textShadow: "0 4px 16px rgba(3,3,15,0.9), 0 1px 3px rgba(3,3,15,0.7)" }}
            >
              Brands, Stories, Interfaces and Other Rabbit Holes.
            </p>
          </div>
        </div>
      </div>

      {/* centred scroll cue */}
      <footer className="flex flex-col items-center gap-3 pb-[1vh]">
        <span 
          className="font-sans text-[0.82rem] uppercase tracking-[0.38em] text-white/85"
          style={{ textShadow: "0 4px 14px rgba(3, 3, 15, 0.85), 0 0 8px rgba(3, 3, 15, 0.5)" }}
        >
          Scroll to enter
        </span>
        <span className="scroll-line" />
      </footer>
    </div>

    {/* SVG liquid displacement filter - placed outside of root so it stays active when root fades out */}
    <svg className="absolute pointer-events-none" aria-hidden="true" style={{ width: 0, height: 0, opacity: 0, overflow: "hidden" }}>
      <defs>
        <filter id="liquid-splash">
          <feTurbulence id="liquid-turb" type="fractalNoise" baseFrequency="0.04 0.12" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
    </>
  );
}
