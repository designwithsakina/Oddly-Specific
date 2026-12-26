// Every line of the intro, in order. One scroll moves one line. *stars* make italics.
export const LINES = [
  { title: true, parts: [{ t: "The one behind the glass" }] },
  { parts: [{ t: "Before brands, I wrote *poems.*" }] },
  { parts: [{ t: "One wrong word and a poem *falls apart.*", loose: true }] },
  { parts: [{ t: "So I learnt to notice.", y: -1.95 }, { t: "The comma*,*", y: -0.40, s: 0.88, deep: 0.04 }, { t: "The curve.", y: 1.02, s: 0.88, deep: 0.08, arc: 1 }, { t: "The pause\u2003\u2003before a yes.", y: 2.28, s: 0.88, deep: 0.12 }] },
  { parts: [{ t: "I’ve been designing since I was 16, and I still can’t leave a small thing alone." }] },
  { parts: [{ t: "People find that *oddly specific.*" }] },
  { parts: [{ t: "So I put it on the door." }] },
];
export const LAST = LINES.length, OUT = LAST + 1;
