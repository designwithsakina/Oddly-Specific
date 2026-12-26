"use client";

import Clip from "@/components/Clip";
import { useEffect, useRef, useState } from "react";
import { scroll, pointer, damp, services, smoothstep } from "@/lib/state";
import ServicesSea from "./ServicesSea";
import ServicesCarousel from "./ServicesCarousel";

/** What we do. The six cards on a big screen and the band of glass on a phone both read from here. */
const CARDS = [
  { name: "Brand Identity", line: "For ideas looking for a personality." },
  { name: "Websites", line: "For ideas that deserve a world of their own." },
  { name: "Interactive Pitch\u00a0Decks", line: "For ideas that need believers." },
  { name: "Art Direction", line: "For ideas that are easier to show than explain." },
  { name: "Packaging", line: "For ideas people can hold." },
  { name: "Creative Systems", line: "For ideas that need the pieces to connect." },
];

interface ServicesSectionProps {
  isServicesRoute?: boolean;
}

interface ServiceCardProps {
  header: string;
  description: string;
  className?: string;
  delayIndex: number;
  onOpen?: () => void;
}

/** The name on a card. It unscrambles the way it did on the original cards: when the jellyfish reaches it, and again when the card turns over. */
const CHARS = "!<>-_\\/[]{}=+*^?#";
function CardName({ text, className = "", live = false }: { text: string; className?: string; live?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!, words = [...el.children] as HTMLElement[], calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: any = null;
    const run = () => {
      if (calm) return;
      clearInterval(timer);
      let n = 0;
      timer = setInterval(() => {
        let at = 0;
        words.forEach((w) => { w.textContent = [...w.dataset.t!].map((c) => (c === "\u00a0" || at++ < n ? c : CHARS[Math.floor(Math.random() * CHARS.length)])).join(""); });
        n += 0.5;
        if (n > text.length) { clearInterval(timer); words.forEach((w) => { w.textContent = w.dataset.t!; }); }
      }, 30);
    };
    const card = el.closest(".services-glass-card-wrapper")!;
    if (live) run(); else card.addEventListener("card-lit", run);
    return () => { clearInterval(timer); card.removeEventListener("card-lit", run); };
  }, [text, live]);
  return (
    <span ref={ref} aria-label={text} className={`services-card-title hero-glow-text hero-glow-text-waterfall font-display font-light uppercase ${className}`}>
      {text.split(" ").map((w) => <span key={w} data-t={w} aria-hidden className="block whitespace-nowrap">{w}</span>)}
    </span>
  );
}

function ServiceCard({ header, description, className = "", delayIndex, onOpen }: ServiceCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showBackFace, setShowBackFace] = useState(false);
  const [showText, setShowText] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const flippingTimeoutRef = useRef<any>(null);
  const faceTimeoutRef = useRef<any>(null);
  const hoverStartTimeRef = useRef<number>(0);

  const handleMouseEnter = () => {
    setIsHovered(true);
    setShowText(false);
    hoverStartTimeRef.current = performance.now();
    
    if (faceTimeoutRef.current) clearTimeout(faceTimeoutRef.current);
    faceTimeoutRef.current = setTimeout(() => {
      setShowBackFace(true);
    }, 300); // Swap face halfway through the 600ms transition
    
    if (flippingTimeoutRef.current) clearTimeout(flippingTimeoutRef.current);
    flippingTimeoutRef.current = setTimeout(() => {
      setShowText(true);
      onOpen?.();
    }, 600); // Matches the 0.6s CSS flip transition duration
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setShowText(false);
    hoverStartTimeRef.current = 0;
    
    if (faceTimeoutRef.current) clearTimeout(faceTimeoutRef.current);
    faceTimeoutRef.current = setTimeout(() => {
      setShowBackFace(false);
    }, 300); // Swap face halfway through the reset transition
    
    if (flippingTimeoutRef.current) clearTimeout(flippingTimeoutRef.current);
    if (cardRef.current) {
      cardRef.current.style.transform = "";
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    card.style.setProperty("--mouse-x", `${(x / rect.width) * 100}%`);
    card.style.setProperty("--mouse-y", `${(y / rect.height) * 100}%`);
    
    // Check if the 3D flip transition is still running
    const elapsed = performance.now() - hoverStartTimeRef.current;
    if (elapsed < 600) return; // Prevent tilt overrides during native CSS flip transition
    
    // Tilt calculations
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    const angleX = (yc - y) / 5; // max 12deg tilt
    const angleY = -(x - xc) / 5; // Inverted since the card is rotated by rotateY(180deg)
    
    card.style.transform = `perspective(800px) rotateY(180deg) rotateX(${angleX}deg) rotateY(${angleY}deg) scale(1.06) translateY(-4px)`;
  };

  useEffect(() => {
    return () => {
      if (flippingTimeoutRef.current) clearTimeout(flippingTimeoutRef.current);
      if (faceTimeoutRef.current) clearTimeout(faceTimeoutRef.current);
    };
  }, []);

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      className={`services-glass-card-wrapper relative pointer-events-auto ${className}`}
      style={{
        transitionDelay: `${delayIndex * 80}ms`,
        perspective: "1000px" // Provide 3D perspective context for the child flip
      }}
    >
      <div
        ref={cardRef}
        className="services-glass-card w-full h-full rounded-2xl border flex flex-col justify-center items-start cursor-pointer transition-all"
        style={{
          transformStyle: "preserve-3d"
        }}
      >
        {!showBackFace ? (
          /* Front Face (unhovered cover) */
          <div className="absolute inset-0 p-[18px] flex items-center justify-end w-full h-full select-none">
            {/* the name shows itself when the jellyfish lights the card */}
            <CardName text={header} className="services-card-name" />
            <span className="font-display font-thin text-[3.0rem] leading-none text-white/40 tracking-wider">
              0{delayIndex + 1}
            </span>
          </div>
        ) : (
          /* Back Face (hovered content) */
          <div 
            className="absolute inset-0 p-[18px] flex items-center justify-start gap-[14px] w-full h-full"
            style={{
              transform: "rotateY(180deg)"
            }}
          >
            {/* Local Left (Visual Right) - Large Number */}
            <span className="font-display font-thin text-[3.0rem] leading-none text-white/40 tracking-wider select-none">
              0{delayIndex + 1}
            </span>

            {/* Local Right (Visual Left) - Text Content Column aligned with the number height */}
            <div className={`services-glass-card-content flex flex-col justify-center gap-1 max-w-[65%] text-left z-10 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              showText ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-90 translate-y-2"
            }`}>
              <CardName text={header} live />
              <p className="font-sans text-[0.74rem] leading-snug text-[#c8ddf0]/85">
                {description}
              </p>
            </div>

            <div className="services-glass-card-border-wrap">
              <div className="services-glass-card-border-light" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ServicesSection({ isServicesRoute = false }: ServicesSectionProps) {
  const bgRef = useRef<HTMLDivElement>(null);
  const vRef1 = useRef<HTMLVideoElement>(null);
  const vRef2 = useRef<HTMLVideoElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const blurPatchRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<any>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const bottomTextRef = useRef<HTMLDivElement>(null);
  const seaRef = useRef<HTMLDivElement>(null);
  const lamp = useRef({ x: 0.5, y: 0.5 });
  const lit = useRef<{ card: HTMLElement; k: number; own: number; wave: number; pop: number; here: boolean; bright: boolean; x: number; y: number; w: number; h: number }[]>([]);
  const measured = useRef(0);
  const [found, setFound] = useState(false); // the hint has done its job once a card has been opened
  const onOpen = () => setFound(true);
  const activeRef = useRef(1);
  const wasHere = useRef(false);
  const shade = useRef(1);
  const shown = useRef(0);

  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const tick = () => {
      const p3 = scroll.section3;
      const rawScroll = scroll.raw;
      const vh = typeof window !== "undefined" ? window.innerHeight : 900;
      const section3Start = 5.2 * vh;
      const section4Start = 22.2 * vh;
      const step7Pos = 23.2 * vh;
      const step8Pos = 24.2 * vh;
      const section5Start = 27.2 * vh;


      const now = performance.now();
      const dt = Math.min(0.03, (now - lastTime) / 1000);
      lastTime = now;

      // Update pointer values (smoothed mouse target)
      pointer.x = damp(pointer.x, pointer.tx, 4, dt);
      pointer.y = damp(pointer.y, pointer.ty, 4, dt);

      let opacity = 0;
      let scale = 1.0;
      let contentOpacity = 0;
      let blurOpacity = 0;
      let vignetteOpacity = 0;
      let cardsOpacity = 0;
      let cardsTranslateY = 20; // px
      let contentTranslateY = 30; // px
      let shiftFactor = 0;

      // Force showing default browser cursor in Services section by removing hide-cursor class
      if (isServicesRoute || rawScroll >= section4Start) {
        document.body.classList.remove("hide-cursor");
      }

      let exitOpacity = 1.0, lightOut = 0, darkOut = 0, waterOut = 0;
      let exitZoomFactor = 1.0;
      if (scroll.section4 > 0.42) {
        const tExit = Math.min(Math.max((scroll.section4 - 0.42) / (1.0 - 0.42), 0.0), 1.0);
        // down to the cards: the names go, then her light goes out, and in the dark the water changes
        exitOpacity = 1 - smoothstep(0, 0.28, tExit);
        lightOut = smoothstep(0.04, 0.36, tExit);
        darkOut = smoothstep(0.46, 0.96, tExit);
        waterOut = smoothstep(0.45, 0.62, tExit);
        exitZoomFactor = 1.0 + tExit * 0.28;
      }

      if (rawScroll >= section4Start) {
        opacity = 1.0;
        shiftFactor = 1.0;

        if (rawScroll < step7Pos) {
          // Scroll 1: From Step 13 (22.2vh) to Step 14 (23.2vh). Text fades in, video zooms to 1.03.
          const t = Math.min((rawScroll - section4Start) / (1.0 * vh), 1.0);
          const easedT = t * t * (3 - 2 * t);
          contentOpacity = easedT;
          blurOpacity = 1.0; // Blur overlay is fully present as soon as we land
          vignetteOpacity = 0.0;
          cardsOpacity = 0.0;
          cardsTranslateY = 20;
          contentTranslateY = 30 - easedT * 30;
          scale = 1.05 + easedT * 0.01;
        } else if (rawScroll < step8Pos) {
          // Scroll 2: From Step 14 (23.2vh) to Step 15 (24.2vh). Text fades out, video zooms to 1.04.
          const t = Math.min((rawScroll - step7Pos) / (1.0 * vh), 1.0);
          const easedT = t * t * (3 - 2 * t);
          contentOpacity = 1.0 - easedT;
          blurOpacity = 1.0 - easedT; // Blur fades out in sync with the text
          vignetteOpacity = easedT;   // Vignette fades in as text/blur fade out
          cardsOpacity = easedT;      // Liquid glass cards fade in as text/blur fade out
          cardsTranslateY = 20 - easedT * 20;
          contentTranslateY = -easedT * 30;
          scale = 1.06 + easedT * 0.01;
        } else {
          // Past Step 15 (24.2vh+)
          contentOpacity = 0.0;
          blurOpacity = 0.0;
          vignetteOpacity = 1.0;
          cardsOpacity = 1.0;
          cardsTranslateY = 0;
          contentTranslateY = -30;
          scale = 1.07;
        }
      } else {
        // Transition from Section 3 (Works) into Section 4 (Services)
        if (p3 > 15.9 / 17.0) {
          const t = (p3 - 15.9 / 17.0) / (1.1 / 17.0);
          const easedT = t * t * (3 - 2 * t);
          opacity = easedT;
          blurOpacity = easedT; // Blur fades in smoothly during the entry transition
          vignetteOpacity = 0.0;
          cardsOpacity = 0.0;
          cardsTranslateY = 20;
          scale = 1.05; // Baseline scale for services section
          shiftFactor = easedT;
        }
      }

      scale = scale * exitZoomFactor;

      if (bgRef.current) {
        const finalBgOpacity = opacity * (1 - waterOut);
        bgRef.current.style.opacity = String(finalBgOpacity);
        bgRef.current.style.display = finalBgOpacity > 0.005 ? "block" : "none";
      }

      const v1 = vRef1.current;
      const v2 = vRef2.current;
      // Play video during the zoom-in transition from Section 3 or when section 4 is active
      const active = isServicesRoute || rawScroll >= (section4Start - 100) || p3 > 15.9 / 17.0;

      if (v1 && v2) {
        if (!active) {
          if (!v1.paused) v1.pause();
          if (!v2.paused) v2.pause();
        } else {
          // Play the active video immediately without waiting for durations to load
          if (activeRef.current === 1) {
            if (v1.paused) v1.play().catch(() => {});
            
            if (v1.duration && v2.duration) {
              const crossfadeTime = 1.5;
              const dur1 = v1.duration;
              const t1 = v1.currentTime;
              if (t1 >= dur1 - crossfadeTime) {
                if (v2.paused) {
                  v2.currentTime = 0;
                  v2.play().catch(() => {});
                }
                const ratio = Math.min((t1 - (dur1 - crossfadeTime)) / crossfadeTime, 1.0);
                v1.style.opacity = String((1.0 - ratio) );
                v2.style.opacity = String(ratio );
              } else {
                v1.style.opacity = "1";
                v2.style.opacity = "0";
                if (!v2.paused) v2.pause();
              }

              if (t1 >= dur1 - 0.1) {
                activeRef.current = 2;
              }
            } else {
              // Fallback opacity if durations are not loaded yet
              v1.style.opacity = "1";
              v2.style.opacity = "0";
            }
          } else {
            if (v2.paused) v2.play().catch(() => {});

            if (v1.duration && v2.duration) {
              const crossfadeTime = 1.5;
              const dur2 = v2.duration;
              const t2 = v2.currentTime;
              if (t2 >= dur2 - crossfadeTime) {
                if (v1.paused) {
                  v1.currentTime = 0;
                  v1.play().catch(() => {});
                }
                const ratio = Math.min((t2 - (dur2 - crossfadeTime)) / crossfadeTime, 1.0);
                v1.style.opacity = String(ratio );
                v2.style.opacity = String((1.0 - ratio) );
              } else {
                v1.style.opacity = "0";
                v2.style.opacity = "1";
                if (!v1.paused) v1.pause();
              }

              if (t2 >= dur2 - 0.1) {
                activeRef.current = 1;
              }
            } else {
              // Fallback opacity if durations are not loaded yet
              v1.style.opacity = "0";
              v2.style.opacity = "1";
            }
          }
        }

        // Shift background videos in opposite direction of mouse for parallax pan
        const xShift = -pointer.x * 24.0 * shiftFactor;
        const yShift = -pointer.y * 24.0 * shiftFactor;
        const transformStr = `translate3d(${xShift}px, ${yShift}px, 0) scale(${scale})`;
        
        v1.style.transform = transformStr;
        v2.style.transform = transformStr;
        if (seaRef.current) seaRef.current.style.transform = `translate3d(${xShift * 1.5}px, ${yShift * 1.5}px, 0) scale(${scale})`;
      }

      if (contentRef.current) {
        // through the portal, the words come into focus once the water has
        const a = Math.min(1, Math.max(0, (now - services.since - 700) / 1500)), focus = a * a * (3 - 2 * a);
        contentRef.current.style.opacity = String(contentOpacity * exitOpacity * focus);
        contentRef.current.style.filter = focus < 1 ? `blur(${((1 - focus) * 16).toFixed(1)}px)` : "";
        contentRef.current.style.transform = `translate3d(0, ${contentTranslateY}px, 0) scale(${1 + (1 - focus) * 0.05})`;
        contentRef.current.style.display = (contentOpacity * exitOpacity) > 0.005 ? "flex" : "none";
      }

      if (blurPatchRef.current) {
        blurPatchRef.current.style.opacity = String(blurOpacity * exitOpacity);
        blurPatchRef.current.style.display = (blurOpacity * exitOpacity) > 0.005 ? "block" : "none";
      }

      if (cardsContainerRef.current) {
        const finalCardsOpacity = cardsOpacity * exitOpacity;
        cardsContainerRef.current.style.transform = `translate3d(0, ${cardsTranslateY}px, 0)`;
        cardsContainerRef.current.style.display = finalCardsOpacity > 0.005 && !services.deck ? "flex" : "none"; // on a phone the band of glass takes their place
        services.cards = finalCardsOpacity;
        cardsContainerRef.current.style.setProperty("--cards-opacity", String(finalCardsOpacity));
      }

      // the jellyfish lights the cards. On wide screens she swims past them one by one; on a phone each beat of hers reaches the next card
      if (wasHere.current !== opacity * exitOpacity > 0.005) { wasHere.current = !wasHere.current; if (!wasHere.current) setFound(false); } // a new visit, a new hint
      const cards = cardsContainerRef.current, showing = cardsOpacity * exitOpacity > 0.02;
      if (!showing && shown.current) { shown.current = 0; lit.current.forEach((c) => { c.here = c.bright = false; c.pop = c.k = c.own = c.wave = 0; c.card.style.setProperty("--pop", "0"); c.card.style.opacity = "0"; c.card.style.setProperty("--cards-opacity", "0"); }); }
      if (showing && cardsOpacity > 0.98 && !shown.current) { shown.current = now; measured.current = 0; } // the words have gone and it is dark: now she sets off
      if (cards && showing && shown.current && !services.deck) {
        const h = window.innerHeight, w = window.innerWidth, L = lit.current;
        if (now - measured.current > 1000) {
          measured.current = now;
          cards.querySelectorAll<HTMLElement>(".services-glass-card-wrapper").forEach((card, i) => {
            const r = card.getBoundingClientRect();
            L[i] = { card, k: L[i]?.k ?? 0, own: L[i]?.own ?? 0, wave: L[i]?.wave ?? 0, pop: L[i]?.pop ?? 0, here: L[i]?.here ?? false, bright: L[i]?.bright ?? false, x: r.left, y: r.top, w: r.width, h: r.height };
          });
          const left = Math.max(...L.slice(0, 3).map((c) => c.x + c.w)), right = Math.min(...L.slice(3).map((c) => c.x)), beside = h * 0.15;
          const at = (c: (typeof L)[0], x: number) => [x, c.y + c.h / 2];
          services.route = L.length === 6 && right - left > h * 0.55
            ? [...L.slice(0, 3).map((c) => at(c, left + beside)), [w / 2, h * 0.52], ...[L[5], L[4], L[3]].map((c) => at(c, right - beside)), [w / 2, h * 0.44]]
            : null;
        }
        const jx = services.x * w, beat = services.phase - Math.floor(services.phase);
        // touched: her light runs out in a ring. These follow the ring drawn in lib/services/sea.js exactly, in pixels
        const since = services.ring >= 0 ? services.ring * 1.7 : Math.max(1.7, (now - services.flash) / 1000), jy = services.y * h, wide = 0.575 * Math.hypot(w, h);
        const front = wide * (1 - Math.pow(1 - Math.min(1, Math.max(0, since / 1.7)), 1.7)), shine = since > 0 && since < 1.7 ? 1 - smoothstep(0.9, 1.7, since) : 0;
        L.forEach((c, i) => {
          let want = 0;
          if (services.on && services.route) {
            const dx = Math.max(c.x - jx, jx - c.x - c.w, 0);
            want = (1 - smoothstep(0.16 * h, 0.34 * h, dx)) * (1 - smoothstep(0.42, 0.85, Math.abs(services.row - (i % 3))));
          } else if (services.on) want = Math.floor(services.phase) % 6 === i ? Math.sin(Math.PI * Math.min(1, beat * 1.05)) : 0;
          // the ring wakes each card as it passes over it. The card keeps the glow and lets it go slowly, on its own time
          const met = since < 2.6 && front > Math.hypot(c.x + c.w / 2 - jx, c.y + c.h / 2 - jy) - 40;
          c.own = damp(c.own, want, 3.2, dt);
          c.wave = damp(c.wave, met ? 1 : 0, met ? 4.5 : 0.75 + i * 0.05, dt);
          c.k = 1 - (1 - c.own) * (1 - 0.85 * c.wave);
          // out of the dark: a card is only there once her light, or yours, has reached it
          if (!c.here && now - shown.current > 700 && (c.k > 0.3 || c.card.matches(":hover") || (!services.route && now - shown.current > 1100 + i * 600) || now - shown.current > 9000 + i * 160)) { c.here = c.bright = true; c.card.dispatchEvent(new Event("card-lit")); }
          c.pop = damp(c.pop, c.here ? 1 : 0, 4.2, dt);
          if (c.own > 0.45 && !c.bright) { c.bright = true; c.card.dispatchEvent(new Event("card-lit")); } else if (c.own < 0.12 && c.wave < 0.1) c.bright = false;
          c.card.style.setProperty("--pop", c.pop.toFixed(3));
          c.card.style.opacity = (Math.min(1, c.pop * 1.6) * exitOpacity).toFixed(3);
          c.card.style.setProperty("--cards-opacity", (c.pop * cardsOpacity * exitOpacity).toFixed(3));
          c.card.style.setProperty("--lit", c.k.toFixed(3));
          c.card.style.setProperty("--wx", (jx - c.x).toFixed(0) + "px");
          c.card.style.setProperty("--wy", (jy - c.y).toFixed(0) + "px");
          c.card.style.setProperty("--wr", front.toFixed(0) + "px");
          c.card.style.setProperty("--wa", shine.toFixed(3));
          // every card has its own opening in the dark, so nothing jumps from one to the next
          const hole = vignetteRef.current?.querySelector(`#card-spot-${i}`);
          if (hole) { hole.setAttribute("cx", String(c.x + c.w / 2)); hole.setAttribute("cy", String(c.y + c.h / 2)); hole.setAttribute("fill-opacity", (c.k * c.pop).toFixed(3)); }
        });
      } else if (services.route) services.route = null;

      if (bottomTextRef.current) {
        const finalBottomOpacity = cardsOpacity * exitOpacity;
        bottomTextRef.current.style.opacity = String(finalBottomOpacity);
        bottomTextRef.current.style.display = finalBottomOpacity > 0.005 ? "flex" : "none";
      }

      if (vignetteRef.current) {
        const finalVignetteOpacity = vignetteOpacity * (1 - darkOut);
        vignetteRef.current.style.opacity = String(finalVignetteOpacity);
        vignetteRef.current.style.display = finalVignetteOpacity > 0.005 ? "block" : "none";

        // Calculate spotlight pixel coordinates from normalized pointer
        const w = typeof window !== "undefined" ? window.innerWidth : 1920;
        const h = typeof window !== "undefined" ? window.innerHeight : 1080;
        // touched: the dark opens with the ring as it travels, stays lifted for a breath, and settles back slowly
        const since = services.ring >= 0 ? services.ring * 1.7 : Math.max(1.7, (now - services.flash) / 1000), lifted = since > 0.95 && since < 2.6, away = Math.hypot(w, h);
        shade.current = damp(shade.current, lifted ? 0.34 : 1, lifted ? 3 : 0.8, dt);
        const ring = vignetteRef.current.querySelector("#ring-spot");
        if (ring) {
          ring.setAttribute("cx", String(services.x * w)); ring.setAttribute("cy", String(services.y * h));
          ring.setAttribute("r", (since > 0 && since < 2.2 ? 0.575 * away * (1 - Math.pow(1 - Math.min(1, since / 1.7), 1.7)) * 1.1 + 1 : 0).toFixed(0));
          ring.setAttribute("fill-opacity", since > 0 && since < 2.2 ? (0.72 * smoothstep(0, 0.2, since) * (1 - smoothstep(1.0, 2.1, since))).toFixed(3) : "0");
        }
        const base = window.innerWidth <= 700 ? 0.56 : 1, dark = shade.current * (base + (1 - base) * lightOut); // phones are lighter, until the light goes out
        vignetteRef.current.style.fillOpacity = dark < 0.995 ? dark.toFixed(3) : "";
        const spotX = ((pointer.x + 1) / 2) * w;
        const spotY = ((1 - pointer.y) / 2) * h;

        // Promote to hardware-accelerated layer to stack correctly
        vignetteRef.current.style.transform = `translate3d(0, 0, 0)`;

        // Update the SVG circle coordinates in the mask
        // the light in the middle is hers, so it goes where she goes
        const L = lamp.current, tx = services.on ? services.x : 0.5, ty = services.on ? services.y : 0.5;
        L.x = damp(L.x, tx, 3, dt); L.y = damp(L.y, ty, 3, dt);
        const herSpot = vignetteRef.current.querySelector("#her-spot");
        if (herSpot) {
          herSpot.setAttribute("cx", String(L.x * w));
          herSpot.setAttribute("cy", String(L.y * h));
          herSpot.setAttribute("r", (350 * (1 - lightOut)).toFixed(1));
        }
        const mouseSpot = vignetteRef.current.querySelector("#mouse-spot");
        if (mouseSpot) {
          mouseSpot.setAttribute("cx", String(spotX));
          mouseSpot.setAttribute("cy", String(spotY));
          mouseSpot.setAttribute("r", (230 * (1 - lightOut)).toFixed(1));
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isServicesRoute]);

  return (
    <>
      {/* Background Video container with perspective for 3D pan/tilt rotation */}
      <div
        ref={bgRef}
        id="services-section-bg"
        className="fixed inset-0 pointer-events-none overflow-hidden"
        style={{
          zIndex: 45,
          opacity: isServicesRoute ? 1 : 0,
          display: isServicesRoute ? "block" : "none",
          perspective: "1000px",
        }}
      >
        <video
          ref={vRef1}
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
          <Clip name="services-water" own="/services/water.mp4" />
        </video>
        <video
          ref={vRef2}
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
          <Clip name="services-water" own="/services/water.mp4" />
        </video>
        <div ref={seaRef} className="absolute inset-0">
          <ServicesSea />
        </div>
        {/* Fullscreen subtle blur overlay to match home page blur style and enhance text legibility, fading out with the text */}
        <div
          ref={blurPatchRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            backgroundColor: "rgba(10, 9, 22, 0.12)",
            opacity: isServicesRoute ? 1 : 0,
            display: isServicesRoute ? "block" : "none",
          }}
        />
      </div>

      {/* Six liquid glass cards, fading in as the text/blur fade out (moved outside of 3D transformed container) */}
      <div
        ref={cardsContainerRef}
        className="services-cards fixed inset-0 flex items-center justify-between px-[6vw] pointer-events-none select-none"
        style={{
          zIndex: 47,
          display: "none",
        }}
      >
        {/* Left Column - Shifted 2px closer to the center */}
        <div className="flex flex-col gap-[4vh] items-start pointer-events-auto translate-x-[2px]">
          <ServiceCard
            header={CARDS[0].name}
            description={CARDS[0].line}
            onOpen={onOpen}
            delayIndex={0}
          />
          <ServiceCard
            header={CARDS[1].name}
            description={CARDS[1].line}
            className="translate-x-[-35px]"
            onOpen={onOpen}
            delayIndex={1}
          />
          <ServiceCard
            header={CARDS[2].name}
            description={CARDS[2].line}
            onOpen={onOpen}
            delayIndex={2}
          />
        </div>

        {/* Right Column - Shifted 2px closer to the center */}
        <div className="flex flex-col gap-[4vh] items-end pointer-events-auto -translate-x-[2px]">
          <ServiceCard
            header={CARDS[3].name}
            description={CARDS[3].line}
            onOpen={onOpen}
            delayIndex={3}
          />
          <ServiceCard
            header={CARDS[4].name}
            description={CARDS[4].line}
            className="translate-x-[35px]"
            onOpen={onOpen}
            delayIndex={4}
          />
          <ServiceCard
            header={CARDS[5].name}
            description={CARDS[5].line}
            onOpen={onOpen}
            delayIndex={5}
          />
        </div>
      </div>

      <ServicesCarousel cards={CARDS} />

      {/* Bottom Shimmer Narrative Text */}
      <div
        ref={bottomTextRef}
        className="fixed bottom-[7vh] left-0 right-0 flex flex-col items-center gap-[7px] pointer-events-none text-center select-none"
        style={{
          zIndex: 49,
          display: "none",
        }}
      >
        <span className="font-display font-light text-[clamp(1.0rem,1.4vw,1.25rem)] tracking-[0.18em] uppercase hero-glow-text select-none">
          The darkness isn&apos;t empty.
        </span>
        <span className="font-display font-light text-[clamp(1.0rem,1.4vw,1.25rem)] tracking-[0.18em] uppercase hero-glow-text select-none">
          It&apos;s waiting.
        </span>
        <span className="font-sans font-medium text-white text-[clamp(0.6rem,0.8vw,0.75rem)] tracking-[0.2em] uppercase select-none mt-1 by-mouse" style={{ opacity: found ? 0 : 1, transition: "opacity 1.2s" }}>
          HOVER TO DISCOVER.
        </span>
      </div>

      {/* Fullscreen vignette overlay rendered on top of the cards to shade them near the corners */}
      <svg
        ref={vignetteRef}
        className="services-dark fixed inset-0 pointer-events-none w-full h-full"
        style={{
          zIndex: 48,
          display: "none",
          opacity: 0,
        }}
      >
        <defs>
          {/* soft openings. Gradients, not live blurs: the same look, and far less work for the device */}
          <radialGradient id="soft-wide"><stop offset="0.36" stopColor="#000" /><stop offset="0.53" stopColor="#000" stopOpacity="0.9" /><stop offset="0.69" stopColor="#000" stopOpacity="0.5" /><stop offset="0.85" stopColor="#000" stopOpacity="0.1" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          <radialGradient id="soft-near"><stop offset="0" stopColor="#000" stopOpacity="0.9" /><stop offset="0.26" stopColor="#000" stopOpacity="0.8" /><stop offset="0.52" stopColor="#000" stopOpacity="0.5" /><stop offset="0.78" stopColor="#000" stopOpacity="0.14" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          <radialGradient id="soft-ring"><stop offset="0" stopColor="#000" stopOpacity="0.8" /><stop offset="0.72" stopColor="#000" /><stop offset="0.9" stopColor="#000" stopOpacity="0.8" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          <mask id="spotlight-mask">
            {/* The white background keeps the overlay visible (opaque black) */}
            <rect width="100%" height="100%" fill="white" />
            {/* This circle keeps the water bright around the jellyfish, wherever she is */}
            <circle id="her-spot" cx="50%" cy="50%" r="350" fill="url(#soft-wide)" />
            {/* These open the dark over each card, as much as it is lit */}
            {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} id={`card-spot-${i}`} cx="-500" cy="-500" r="250" fill="url(#soft-near)" fillOpacity="0" />)}
            {/* and this one is her ring of light, going out through the water */}
            <circle id="ring-spot" cx="-500" cy="-500" r="0" fill="url(#soft-ring)" fillOpacity="0" />
            {/* The dynamic mouse circle cuts a transparent spotlight under the cursor to reveal the cards */}
            <circle id="mouse-spot" cx="-500" cy="-500" r="230" fill="url(#soft-near)" />
          </mask>
        </defs>
        {/* The shaded overlay rect */}
        <rect
          width="100%"
          height="100%"
          fill="rgba(4, 4, 12, 0.95)"
          mask="url(#spotlight-mask)"
        />
      </svg>

      {/* Services text overlay container */}
      <div
        ref={contentRef}
        id="services-section-content"
        className="fixed inset-0 flex flex-col justify-center px-[6vw] pointer-events-none select-none"
        style={{
          zIndex: 49,
          opacity: isServicesRoute ? 1 : 0,
          display: isServicesRoute ? "flex" : "none",
        }}
      >
        <div className="w-full max-w-[1200px] mx-auto flex flex-col items-center text-center pointer-events-auto">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-5 bg-white/35" />
            <span className="font-sans text-[0.65rem] font-bold uppercase tracking-[0.25em] text-[#71b4ff]/90">
              What tends to happen here
            </span>
            <span className="h-[1px] w-5 bg-white/35" />
          </div>

          {/* Title Container styled to match MorphSection */}
          <div className="mb-2 w-full overflow-visible pb-2 pt-1 flex items-center justify-center">
            <h2 className="font-display font-light text-[clamp(1.8rem,3.2vw,3.0rem)] leading-tight text-white hero-glow-text hero-glow-text-waterfall animate-glow-pulse max-w-[21em] [text-wrap:balance]"
                style={{
                  filter: "drop-shadow(0 0 3px rgba(255,255,255,0.15)) drop-shadow(0 2px 4px rgba(6, 18, 56, 0.4)) drop-shadow(0 6px 12px rgba(6, 18, 56, 0.4)) drop-shadow(0 12px 24px rgba(6, 18, 56, 0.4))"
                }}
            >
              You bring the mild identity crisis. We bring everything else.
            </h2>
          </div>
        </div>
      </div>
    </>
  );
}
