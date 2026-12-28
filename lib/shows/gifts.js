// What hangs in the gift shop. Add a line here and it hangs on the rail: nothing else needs to change.
// pic: the small picture on the print. fits: every size it can be taken home in, the first one is what hangs up.
import { LOOPS } from "@/lib/media";
const paper = (id, name, line, alt) => ({ id, name, kind: "Wallpaper", line, alt, pic: `/gifts/${id}-phone-s.webp`, fits: [
  { as: "Phone", w: 1440, h: 3200, s: `/gifts/${id}-phone-s.webp`, l: `/gifts/${id}-phone.jpg` },
  { as: "Laptop", w: 2560, h: 1440, s: `/gifts/${id}-laptop-s.webp`, l: `/gifts/${id}-laptop.jpg` } ] });
// the same thing, moving: a short loop. film: what plays here. file: what you take home
const moving = (g, { look: film, take: file } = LOOPS[g.id], w = 1080, h = 2340) => { Object.assign(g, { kind: "Wallpaper, and it moves", go: "See it move  →", note: "Take it as a picture, or moving" }); g.fits.push({ as: "Live", w, h, s: g.pic, l: g.fits[0].l, film, file }); return g; };
// size and low: how tall it hangs next to a wallpaper, and how much further down
export const GIFTS = [
  { id: "fish", name: "Adopt a fish", kind: "Free to a good home", line: "Kevin is a very good listener. Mostly.", bowl: "puffer", go: "Meet them  →", note: "Takes about half a minute", size: 0.47, low: 0.20, fits: [{ as: "Papers", w: 1, h: 1 }] },
  moving(paper("jellyfish", "Night shift", "She glows, so you can find your phone.", "A clear, glowing jellyfish covered in tiny lights, trailing long ruffled arms in dark water")),
  moving(paper("reef", "Rush hour", "Everyone’s late. Nobody minds.", "Reef fish swimming between kelp and coral, light coming down from the surface")),
  paper("stairs", "Taking the stairs", "One drop. A lot of steps.", "A water drop above a spiral staircase in blue and violet clouds"),
  paper("pearl", "Worth the wait", "One small irritation, handled beautifully.", "An open oyster on the sea floor with a large glowing pearl in it"),
  { id: "homework", name: "Homework, but cute", kind: "Creative brief", line: "Seven questions before you hire anyone.", alt: "A one-page creative brief with seven questions to fill in", pic: "/gifts/homework-s.webp", note: "One page. Type in it, or print it", size: 0.72, low: 0.10, fits: [{ as: "PDF", w: 1240, h: 1754, s: "/gifts/homework-s.webp", l: "/gifts/homework.webp", file: "/gifts/homework-but-cute.pdf" }] },
];
