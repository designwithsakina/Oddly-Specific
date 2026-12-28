"use client";

import { useEffect, useRef, useState } from "react";
import GlassButterflyCursor from "./GlassButterflyCursor";
import { opening } from "@/lib/state";
// @ts-ignore plain JS: the 3D scene and the stops
import { play } from "@/lib/opening/play.js";

const STAIRS = [
  "The things that stay with you are rarely the loudest.",
  "They’re the details you almost missed.",
  "The stories tucked between the lines.",
];
const WATER = [
  { title: "For Those Who Look Closer", body: "We create brands, websites, presentations, treatments and experiences." },
  { title: "We follow curiosity wherever it leads.", body: "Every project begins with a question, a challenge, or a spark of possibility, and unfolds into something uniquely its own." },
  { title: "The most memorable ideas aren’t always the most obvious ones.", body: "They’re often hiding in plain sight, waiting to be discovered." },
];
const HEADING = "hero-glow-text hero-glow-text-waterfall opening-heading font-display text-[clamp(1.8rem,3.2vw,3rem)] font-light leading-tight";

/** Home and About in one move: mountains, logo, water drop, cloud stairs, waterfall. */
export default function Opening({ start }: { start: number | null }) {
  const box = useRef<HTMLDivElement>(null);
  const lines = useRef<(HTMLElement | null)[]>([]);
  const [ready, setReady] = useState(start === null);
  const [mouse, setMouse] = useState(false);
  const [nearWater, setNearWater] = useState(false);
  const [said, setSaid] = useState("");

  useEffect(() => {
    setMouse(window.matchMedia("(hover:hover) and (pointer:fine)").matches);
    return play({
      box: box.current,
      lines: lines.current,
      start,
      onReady: () => setReady(true),
      onStop: (n: number) => {
        if (n >= 5) setNearWater(true);
        setSaid(n >= 3 ? (n < 5 ? STAIRS[n - 3] : n === 5 ? STAIRS.join(" ") : WATER[n - 6].title) : ""); // the stairs are one move, so their three lines are read together
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div ref={box} className="opening-stage fixed inset-0 pointer-events-none" style={{ zIndex: 6 }} />
      {!ready && opening.active && <div className="opening-wait">One drop, coming up</div>}

      {STAIRS.map((text, i) => (
        <section key={text} ref={(e) => { lines.current[i] = e; }} className="opening-line opening-stairs">
          <h2 className={HEADING}>{text}</h2>
        </section>
      ))}
      {WATER.map(({ title, body }, i) => (
        <section key={title} ref={(e) => { lines.current[i + 3] = e; }} className="opening-line opening-water">
          <h2 className={HEADING}>{title}</h2>
          <p className="mt-6 max-w-[36em] text-center font-sans text-[clamp(0.95rem,1.35vw,1.15rem)] font-light leading-relaxed text-white/95 [text-wrap:balance]" style={{ textShadow: "0 2px 4px rgba(6, 18, 56, 0.4), 0 6px 12px rgba(6, 18, 56, 0.4), 0 12px 24px rgba(6, 18, 56, 0.4)" }}>{body}</p>
        </section>
      ))}

      {mouse && nearWater && <GlassButterflyCursor />}
      <div className="sr-only" role="status">{said}</div>
    </>
  );
}
