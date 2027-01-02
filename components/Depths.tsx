"use client";

import { useEffect, useRef, useState } from "react";
import { cards, designer, opening, scroll, tunnel, start, STARTS, STEPS, CARDS_STEP, DESIGNER_STEP } from "@/lib/state";

const DEEP = STEPS[CARDS_STEP] - 0.3; // the page is almost standing still by then: the cards start coming in, so there is no empty water to wait in
const say = (type: string, detail?: unknown) => window.dispatchEvent(new CustomEvent(type, { detail }));

/**
 * The last places of the site, each played in place while the page holds still:
 * the tarot testimonials over the sharks, then Know Your Designer in the reef, then up for air at Contact, which leads back to the mountains.
 * Nothing is loaded until you are close, and phones let go of what is behind them.
 */
export default function Depths() {
  const deck = useRef<HTMLDivElement>(null);
  const reef = useRef<HTMLDivElement>(null);
  const sharkBox = useRef<HTMLDivElement>(null);
  const [wait, setWait] = useState(false);

  useEffect(() => {
    const A = deck.current!, B = reef.current!;
    const lite = matchMedia("(pointer:coarse)").matches, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let dead = false, raf = 0, last = performance.now(), going = false, homing = 0, away = 0, settled = 0;
    let up = false; // the reef has something to show
    let a: any = null, b: any = null, aBusy: Promise<any> | null = null, bBusy: Promise<any> | null = null;
    const markup = B.innerHTML; // so it can be put down and picked up again

    const loadCards = () => (aBusy ||= (async () => {
      // @ts-ignore plain JS
      const { cards: build } = await import("@/lib/cards/main.js");
      if (dead) return null;
      a = build(A.firstElementChild, { onUp: upFromCards, onDown: () => toDesigner("start") });
      cards.ready = true;
      return a;
    })().catch((e) => { console.warn(e); aBusy = null; return null; }));

    const loadReef = () => (bBusy ||= (async () => {
      // @ts-ignore plain JS
      const { designer: build } = await import("@/lib/designer/main.js");
      if (dead) return null;
      if (!B.innerHTML) B.innerHTML = markup;
      const made = await build(B, { lite, calm, onUp: upFromReef, onHome: home, onLost: lostReef, onAir: (v: boolean) => { designer.contact = v; if (designer.active) say("opening-active", true); } });
      await made.warm().catch((e: unknown) => console.warn(e));
      if (dead) { made.end(); return null; }
      b = made;
      designer.ready = true;
      return b;
    })().catch((e) => { console.warn(e); bBusy = null; return null; }));
    const dropReef = () => { if (!b) return; b.end(); b = null; bBusy = null; designer.ready = false; B.innerHTML = markup; B.className = "depth-room"; };

    // the shark that passes while the light is out
    let shark: any = null, sharkBusy = false, passing = -1; const dark = sharkBox.current!;
    const loadShark = async () => {
      if (shark || sharkBusy || calm) return; sharkBusy = true;
      const c = document.createElement("canvas"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
      try {
        // @ts-ignore plain JS
        const { sharkPass } = await import("@/lib/cards/shark-pass.js"); const made = sharkPass(c, { lite }); await made.warm();
        if (dead) return made.end(); dark.append(c); shark = made; shark.canvas = c;
      } catch (e) { console.warn(e); }
      sharkBusy = false;
    };
    const dropShark = () => { shark?.end(); shark?.canvas.remove(); shark = null; passing = -1; };
    let passedAt = 0, called = 0;
    const begin = () => { passing = 0; passedAt = performance.now(); called = 0; };
    const pass = () => { if (shark) begin(); else called = performance.now(); };
    window.addEventListener("shark-pass", pass);

    // the graphics card let go of the reef: put it away and open it once more, twice at most
    let falls = 0; const lostReef = () => { const was = designer.active; dropReef(); up = false; if (was && ++falls < 3) { designer.active = false; setTimeout(() => toDesigner("start"), 600); } };
    const hold = (n: number) => { scroll.lenisInstance?.stop(); scroll.lenisInstance?.scrollTo((5.2 + STEPS[n]) * innerHeight, { immediate: true, force: true }); };
    const film = () => document.querySelector<HTMLVideoElement>("#shark-film video")?.currentTime || 0;

    const enterCards = async (where: "start" | "end") => {
      if (cards.active) return;
      cards.active = true; designer.active = false; going = false;
      hold(CARDS_STEP); say("opening-active", true);
      const room = await loadCards();
      if (!room || !cards.active) return;
      room.at(where);
      A.firstElementChild!.className = `depth-room ${where === "start" ? "come" : "back"}`;
    };
    const letGo = () => { cards.active = designer.active = designer.contact = false; };
    const upFromCards = () => {
      if (!cards.active) return;
      letGo(); going = true; a?.listen(false);
      hold(CARDS_STEP); scroll.lenisInstance?.start(); say("opening-active", false);
      say("steps-go", CARDS_STEP - 1);
    };
    const toDesigner = async (where: "start" | "end" | "contact") => {
      if (designer.active) return;
      designer.active = true; cards.active = false; designer.contact = where === "contact"; going = false;
      a?.listen(false); if (where === "start") A.firstElementChild!.className = "depth-room gone";
      say("opening-active", true);
      const slow = setTimeout(() => setWait(true), 500), room = await loadReef();
      clearTimeout(slow); setWait(false);
      if (!room) { if (designer.active) enterCards("end"); return; }
      if (!designer.active) return;
      await room.at(where, film());
      up = true;
    };
    const upFromReef = () => { if (!designer.active) return; designer.active = designer.contact = false; enterCards("end"); };
    /** The mountains are coming back into view behind the clouds: the site's own opening takes it from here, and this fades off it. */
    const home = () => { if (!designer.active || homing) return; homing = performance.now(); b?.light(); letGo(); going = true; say("opening-go", 0); say("opening-again"); };
    const leave = () => { if (!cards.active && !designer.active) return; letGo(); going = true; a?.listen(false); b?.listen(false); cards.show = designer.show = 0; up = false; b?.at("start"); scroll.lenisInstance?.start(); say("opening-active", false); };

    const onGo = (e: Event) => { const w = (e as CustomEvent).detail; if (w === "testimonials") enterCards("start"); else toDesigner(w === "contact" ? "contact" : "start"); };
    const onWake = (e: Event) => { if ((e as CustomEvent).detail === "testimonials") loadCards(); else loadReef(); };
    window.addEventListener("depths-go", onGo); window.addEventListener("depths-wake", onWake); window.addEventListener("depths-leave", leave);

    if (STARTS[start] >= STARTS.testimonials) { if (start === "testimonials") enterCards("start"); else toDesigner(start === "contact" ? "contact" : "start"); }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const s = scroll.raw / innerHeight - 5.2, still = !document.querySelector(".page-fog:not(.leaving)");
      if (s < DEEP - 0.5) going = false;
      if (s > 17 && !opening.active) loadCards();
      if (s > 17.9 && s < 19.4 && !tunnel.active && !opening.active) loadShark(); // ready while you are still reading
      if (shark) {
        if (passing >= 0) { passing = Math.max(0, (now - passedAt) / 1000); dark.style.visibility = "visible"; shark.draw(passing); if (passing > shark.LONG) { dark.style.visibility = "hidden"; dropShark(); } }
        else if (called && now - called < 5000) begin(); // it was still getting ready when you left: it comes a moment later
        else if (s < 16 || s > 21.9) dropShark();
      }
      settled = cards.active ? settled + dt : 0;
      if (settled > 4 && !lite && !shark) loadReef(); // big screens have the reef waiting, once the shark has gone. phones fetch it as you leave the cards
      // the page has just arrived down here
      if (!going && !cards.active && !designer.active && !opening.active && s >= DEEP) (s < STEPS[DESIGNER_STEP] - 0.1 ? enterCards("start") : toDesigner("start"));

      cards.show = Math.max(0, Math.min(1, cards.show + (cards.active || (designer.active && designer.show < 1) ? dt / 0.7 : -dt / 0.45)));
      // home again: wait until the mountains are really there, then clear
      const over = homing ? (opening.ready && now - homing > 500) || now - homing > 9000 : false;
      const want = designer.active ? up : homing ? !over : false;
      designer.show = Math.max(0, Math.min(1, designer.show + (want ? dt / 1.5 : -dt / (homing ? 1.5 : 0.9))));
      if (homing && over && designer.show === 0) { homing = 0; dropReef(); } // a new round starts light
      if (designer.active && designer.show === 1 && Math.abs(s - STEPS[DESIGNER_STEP]) > 0.01) hold(DESIGNER_STEP); // under cover, the page moves along
      if (!designer.active && !homing && designer.show === 0) up = false;

      const put = (el: HTMLElement, v: number, live: boolean) => { const e = v * v * (3 - 2 * v); el.style.opacity = v >= 1 ? "1" : e.toFixed(3); el.style.visibility = v > 0.002 ? "visible" : "hidden"; el.style.pointerEvents = live ? "auto" : "none"; };
      put(A.firstElementChild as HTMLElement, designer.show >= 1 ? 0 : cards.show, cards.active);
      put(B, designer.show, designer.active);
      if (a) { a.see(cards.show > 0.01 && designer.show < 0.25); a.listen(cards.active && cards.show > 0.9 && designer.show < 0.4 && still); }
      if (b) { b.see(designer.show > 0.002 || up); b.listen(designer.active && designer.show > 0.55 && still); }
      if (lite && b && !designer.active && !homing && designer.show === 0) { if ((away += dt) > 3) { away = 0; dropReef(); } } else away = 0;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      dead = true; cancelAnimationFrame(raf); letGo(); dropShark(); window.removeEventListener("shark-pass", pass); a?.end(); b?.end(); cards.ready = designer.ready = false; B.innerHTML = markup;
      window.removeEventListener("depths-go", onGo); window.removeEventListener("depths-wake", onWake); window.removeEventListener("depths-leave", leave);
    };
  }, []);

  return (
    <>
      <div ref={deck} className="contents" dangerouslySetInnerHTML={CARDS_ROOM} />
      <div ref={reef} id="designer-room" className="depth-room" dangerouslySetInnerHTML={DESIGNER_ROOM} />
      <div ref={sharkBox} aria-hidden style={{ position: "fixed", inset: 0, zIndex: 52, pointerEvents: "none", visibility: "hidden" }} />
      <div className="depth-wait" data-on={wait || undefined}>Somebody is waiting down here</div>
    </>
  );
}

const ctl = (id: string, name: string, path: string) =>
  `<button type="button" class="ctl glass-btn-sound-styled" id="${id}" aria-label="${name}"><span class="glass-btn-border-wrap"><span class="glass-btn-border-light"></span></span><span class="glass-btn-sound-content"><svg viewBox="0 0 24 24"><path d="${path}"/></svg></span></button>`;
const GLOW = '<span class="hero-glow-text hero-glow-text-waterfall">';

// kept as one object each, so React never writes them again over what is living inside
const CARDS_ROOM = { __html: `<section id="cards-room" class="depth-room" aria-label="Testimonials">
<div id="view"><header><p class="eyebrow">TESTIMONIALS</p><h2 class="big">${GLOW}What The Cards Reveal</span></h2><p>Should the stars align, this could be your story too.</p><p>Proof we didn't make this up.</p></header><div id="deck"></div></div>
<div id="stage" class="view-all" role="dialog" aria-modal="true" aria-label="Testimonial">
<div id="big"><div class="face back"><img alt=""><b>${GLOW}</span></b></div><div class="face front"><img src="/cards/front.webp" alt="" fetchpriority="low" decoding="async"><div class="txt in"><h2>${GLOW}</span></h2><div class="stars" role="img" aria-label="Five out of five">✦✦✦✦✦</div><div class="q" tabindex="-1" data-lenis-prevent><p></p></div><i class="bar" aria-hidden="true"><b></b></i><div class="who"></div></div></div></div>
<p id="stood"></p>${ctl("prev", "Previous card", "M15 5l-7 7 7 7")}${ctl("next", "Next card", "M9 5l7 7-7 7")}${ctl("x", "Close", "M6 6l12 12M18 6L6 18")}</div>
<canvas id="wake" aria-hidden="true"></canvas><canvas id="turtle" aria-hidden="true"></canvas></section>` };

const DESIGNER_ROOM = { __html: `<canvas id="view" aria-hidden="true"></canvas><canvas id="river" aria-hidden="true"></canvas><div class="aurora" id="aurora" aria-hidden="true"></div><canvas id="air" aria-hidden="true"></canvas>
<div class="sr" id="read"></div>
<section id="open"><p>Scroll to meet her</p><span class="scroll-line"></span></section>
<section id="me" aria-label="Sakina"><p class="k">Know your designer</p><h2 class="hero-glow-text">Hi, I’m Sakina.</h2><p class="b">Multidisciplinary designer, Mumbai. Runs on coffee, poems and three cats.</p><p class="c">Scroll to come up for air</p></section>
<section id="under"></section>
<section id="contact" aria-label="Contact" data-lenis-prevent><div id="form"><p class="k">Come up for air</p><h2 class="hero-glow-text">So, what are we making?</h2>
<form novalidate><p id="say">Hi, I’m <span class="f"><b data-icon="hi"></b><input id="name" autocomplete="name" placeholder="your name" aria-label="Your name"></span>. I need <button type="button" id="need" aria-haspopup="dialog" aria-expanded="false" aria-controls="pick"><b></b><span></span></button> and you can reach me at <span class="f"><b class="rc" data-icon="mail"></b><input id="reach" autocomplete="email" placeholder="email or phone" aria-label="Your email or phone"></span>. Also, <span class="f"><b data-icon="pen"></b><input id="more" placeholder="anything else we should know" aria-label="Anything else"></span></p><input id="site" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
<p id="err" role="alert"></p><div class="row view-all"><button id="send" type="submit"></button><button id="mail" type="button"></button></div></form></div>
<div id="thanks"><p class="k">Off it goes</p><h2 class="hero-glow-text" id="ty" tabindex="-1"></h2><p id="tl"></p><div class="row view-all" id="again" hidden><button type="button" id="keep"></button></div><small>Prefer to write it yourself? We are at designwithsakina@gmail.com.</small></div>
<div class="links"><a href="mailto:designwithsakina@gmail.com">designwithsakina@gmail.com</a><a href="https://www.instagram.com/sakinaabbas.jpg/" target="_blank" rel="noopener">Instagram</a></div>
<p id="more-cue">Scroll to begin again</p></section>
<div id="pick" role="dialog" aria-label="What do you need?" hidden><div class="in"><div class="choose"><p class="k">Take your pick</p><ul id="needs" role="listbox" tabindex="0" aria-label="What do you need?"></ul></div>
<div class="own"><p class="k">Go on, be oddly specific</p><input id="own" maxlength="80" placeholder="a menu that smells like Sunday" aria-label="What do you need, in your own words"><div class="row view-all"><button type="button" id="ownBack"></button><button type="button" id="ownGo"></button></div></div></div></div>
<p id="status" role="status"></p><canvas id="ink" aria-hidden="true"></canvas><canvas id="octo" aria-hidden="true"></canvas>` };
