import { cutFor, filmAt, stillAt, type Cut, type Film } from "@/lib/media";

/** Each film comes down once, whole, and is kept: two layers that melt into each other, or two scenes with the same water, share the one copy.
    Nothing is fetched before a scene asks for it. If it cannot be kept (an old browser, a host that says no), the film plays from its address instead. */
const kept = new Map<string, Promise<string>>();
export function film(url: string): Promise<string> {
  let p = kept.get(url);
  if (!p) {
    p = (async () => {
      for (let n = 0; ; n++) {
        try {
          const r = await fetch(url, { mode: "cors", credentials: "same-origin" });
          if (!r.ok) throw Error(`${r.status}`);
          return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: "video/mp4" }));
        } catch (e) {
          if (n >= 1) { console.warn("film", url, e); return url; }
          await new Promise((go) => setTimeout(go, 600));
        }
      }
    })();
    kept.set(url, p);
  }
  return p;
}
/** give a film to one or more <video>s, with its still in place from the first moment */
export function load(name: Film, videos: (HTMLVideoElement | null)[], cut: Cut = cutFor(name)) {
  videos.forEach((v) => { if (v && !v.poster) v.poster = stillAt(name, cut); });
  return film(filmAt(name, cut)).then((src) => videos.forEach((v) => { if (!v || v.src === src) return; if (!src.startsWith("blob:")) v.crossOrigin = "anonymous"; v.preload = "auto"; v.src = src; }));
}
/** look now and then whether a film is about to be seen, and fetch it then, once */
export function whenNear(near: () => boolean, go: () => void) {
  let done = false; const look = () => { if (done || !near()) return; done = true; clearInterval(id); go(); }, id = window.setInterval(look, 250);
  look(); return () => clearInterval(id);
}
