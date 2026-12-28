// The gift shop's own fish. None of these swim in the aquarium: you only meet them by adopting one.
// Who belongs to you is written down in your own browser and nowhere else.
import { make } from "../tunnel/animals.js"; import DEPTH from "../tunnel/depth.js"; import SHAPES from "./pet-shapes.js";
Object.assign(DEPTH, SHAPES);
export const PETS = [
  { id: "puffer", name: "Pufferfish", a: "a pufferfish", L: 1.16, call: "Kevin", line: "Puffs up with every snack. Also at cameras." },
  { id: "clown", name: "Black clownfish", a: "a clownfish", L: 1.12, call: "Winston", line: "Looks like it’s in a tuxedo. Overdressed for everything." },
  { id: "boxfish", name: "Boxfish", a: "a boxfish", L: 1.08, call: "Dabba", line: "Basically a cube with tiny fins. Looks like a design mistake." },
  { id: "mandarin", name: "Mandarin fish", a: "a mandarin fish", L: 1.20, call: "Disco", line: "Looks like someone couldn’t stop adding patterns." },
];
export const petOf = (id) => PETS.find((p) => p.id === id);
export const swimmer = (id, seen = 1) => { const m = make(id, 0, id === "mandarin" ? 1.25 : 1.08, id === "puffer", true); m.u.uSeen.value = seen; m.visible = false; return m; };

const KEY = "oddly-pets", words = (s, n) => (typeof s === "string" ? s.slice(0, n) : "");
/** who is yours, the newest first */
export const mine = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]").filter((p) => p && petOf(p.id) && p.name).map((p) => ({ id: p.id, name: words(p.name, 14), you: words(p.you, 22), trait: p.trait | 0, at: +p.at || Date.now(), met: +p.met || +p.at || Date.now() })).slice(0, 4); } catch { return []; } };
const put = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} };
export const keepPet = (p) => put([p, ...mine().filter((o) => o.id !== p.id)]);
/** you have just seen each other */
export const met = (id) => put(mine().map((p) => (p.id === id ? { ...p, met: Date.now() } : p)));
/** what it has to say about how long you were gone */
export const gone = (p) => { const h = (Date.now() - p.met) / 36e5, d = Math.round(h / 24), n = p.name; return h < 1 ? `Back already. ${n} told everyone you would be.` : h < 20 ? `It’s been a few hours. ${n} counted.` : d < 2 ? `It’s been a day. ${n} noticed.` : d < 46 ? `It’s been ${d} days. ${n} remembered.` : `It’s been a while. ${n} kept your spot.`; };
