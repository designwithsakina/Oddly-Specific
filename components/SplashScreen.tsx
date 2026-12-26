"use client";

import { useEffect, useRef, useState } from "react";
import LoaderOne from "@/components/ui/loader-one";
import { opening } from "@/lib/state";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+~`{}|[]\\:\";'<>?,./";

/** The button's letters, scrambling from one line to the other. */
function ScrambleText({ text }: { text: string }) {
  const [shown, setShown] = useState(text);
  const now = useRef(text);
  useEffect(() => {
    const from = now.current;
    if (from === text) return;
    const queue = Array.from({ length: Math.max(from.length, text.length) }, (_, i) => {
      const start = Math.floor(Math.random() * 22);
      return { f: from[i] || "", t: text[i] || "", start, end: start + Math.floor(Math.random() * 22) + 5 };
    });
    let raf = 0, frame = 0, last = performance.now();
    const update = () => {
      const n = performance.now();
      frame += ((n - last) / 1000) * 60; // timed in 1/60s, not in screen refreshes
      last = n;
      now.current = queue.map((q) => (frame >= q.end ? q.t : frame >= q.start ? CHARS[Math.floor(Math.random() * CHARS.length)] : q.f)).join("");
      setShown(now.current);
      if (queue.some((q) => frame < q.end)) raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);
    return () => cancelAnimationFrame(raf);
  }, [text]);
  return <span>{shown}</span>;
}

/** A light night sky that is there from the very first moment, while the real one gets ready behind it. */
function FirstStars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current, x = c?.getContext("2d");
    if (!c || !x) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = Array.from({ length: innerWidth < 700 ? 150 : 300 }, (_, i) => {
      const y = Math.random(), band = i % 5 < 3;
      return { x: band ? 0.5 + (0.5 - y) * 0.22 + (Math.random() - 0.5) * 0.3 : Math.random(), y: y * 0.8, r: 0.4 + Math.random() ** 4 * 1.3, p: Math.random() * 7, s: 0.5 + Math.random() };
    });
    let raf = 0, last = 0;
    const draw = (t: number) => {
      raf = calm ? 0 : requestAnimationFrame(draw);
      if (t - last < 40) return;
      last = t;
      const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth * d, h = innerHeight * d;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#dceaff";
      for (const s of stars) { x.globalAlpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.0012 * s.s + s.p)); x.beginPath(); x.arc(s.x * w, s.y * h, s.r * d, 0, 7); x.fill(); }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />;
}

export default function SplashScreen({ onEnter }: { onEnter: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(opening.ready);
  const [waiting, setWaiting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [touch, setTouch] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const asked = useRef(false);
  const gone = useRef(false);

  // the clouds part and the mountains are there. If the picture is still on its way, wait for it
  const leave = () => {
    if (gone.current) return;
    gone.current = true;
    setLeaving(true);
    document.documentElement.classList.remove("splash-active");
    window.dispatchEvent(new Event("opening-reveal"));
    setTimeout(onEnter, 900);
  };
  const enter = () => {
    asked.current = true;
    if (opening.ready) leave();
    else setWaiting(true);
  };

  useEffect(() => {
    if (sessionStorage.getItem("wasScrolled") === "true" || !opening.active) {
      onEnter();
      return;
    }
    setMounted(true);
    setTouch(!matchMedia("(hover: hover) and (pointer: fine)").matches);
    document.documentElement.classList.add("splash-active");
    const onReady = () => { setReady(true); if (asked.current) leave(); };
    window.addEventListener("opening-ready", onReady);
    if (opening.ready) onReady();
    const auto = setTimeout(enter, 8000);
    return () => {
      window.removeEventListener("opening-ready", onReady);
      clearTimeout(auto);
      document.documentElement.classList.remove("splash-active");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const track = (e: React.MouseEvent) => {
    const b = btnRef.current;
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--mouse-x", `${e.clientX - r.left}px`);
    b.style.setProperty("--mouse-y", `${e.clientY - r.top}px`);
  };

  if (!mounted) return null;

  return (
    <div className="splash fixed inset-0 z-[100] overflow-hidden" data-leaving={leaving || undefined}>
      <div className="splash-night absolute inset-0" style={{ opacity: ready ? 0 : 1 }}>
        <FirstStars />
      </div>
      <div className="splash-shade absolute inset-0" aria-hidden />

      <div className="splash-words pointer-events-none relative z-20 flex h-full w-full flex-col items-center justify-center gap-14 px-[6vw] pb-[22vh] pt-[12vh] text-center">
        <div className="flex max-w-[90vw] flex-col items-center gap-6 md:max-w-[850px]">
          <p className="mx-auto max-w-[34em] font-sans text-[clamp(0.52rem,0.7vw,0.72rem)] font-light uppercase leading-relaxed tracking-[0.45em] text-[#bcd0ff]/70 [text-wrap:balance] sm:max-w-none sm:whitespace-nowrap">
            A Place for Details, Stories, and The Occasional Surprise.
          </p>
          <h1 className="font-display text-[clamp(1.3rem,2.2vw,2.05rem)] font-light leading-[1.65] tracking-wide">
            <span className="hero-glow-text">You don&apos;t</span> <span className="holo-highlight font-normal italic">have</span> <span className="hero-glow-text">to interact with everything.</span>
            <br />
            <span className="hero-glow-text">But you</span> <span className="holo-highlight font-normal italic">might</span> <span className="hero-glow-text">want to.</span>
          </h1>
        </div>

        <div className="flex flex-col items-center gap-6">
          <button
            ref={btnRef}
            type="button"
            aria-label="Dive in"
            onMouseMove={track}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={enter}
            className="glass-btn-sound-styled pointer-events-auto"
          >
            <span className="glass-btn-border-wrap">
              <span className="glass-btn-border-light" />
            </span>
            <span className="glass-btn-sound-content">
              <span className="glass-btn-sound-text">
                <ScrambleText text={isHovered || touch || waiting ? "Dive In" : "Hover to discover"} />
              </span>
            </span>
          </button>
          <div className="h-10" style={{ opacity: waiting && !leaving ? 1 : 0, transition: "opacity .4s" }} role="status" aria-label={waiting ? "One moment" : undefined}>
            <LoaderOne />
          </div>
        </div>
      </div>
    </div>
  );
}
