/** Clips that play further down the page wait their turn: the opening gets the connection first.
    They are fetched a moment after the visitor's first move, or once the page has been quiet for a while, whichever comes first. */
export function fetchLater(films: (HTMLVideoElement | null)[], afterMove: number, quiet: number) {
  let done = false, moved = false; const timers: number[] = [], kinds = ["wheel", "touchstart", "pointerdown", "keydown"];
  const go = () => { if (done) return; done = true; end(); films.forEach((v) => { if (v) v.preload = "auto"; }); };
  const move = () => { if (moved) return; moved = true; timers.push(window.setTimeout(go, afterMove)); };
  const end = () => { timers.forEach(clearTimeout); kinds.forEach((k) => window.removeEventListener(k, move, true)); };
  kinds.forEach((k) => window.addEventListener(k, move, { capture: true, passive: true })); timers.push(window.setTimeout(go, quiet));
  return end;
}
