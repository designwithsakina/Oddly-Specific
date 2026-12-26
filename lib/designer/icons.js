// Line icons drawn for this page. The movement for each is in index.html, under "icons".
const svg = (k, d) => `<svg class="ic ic-${k}" viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
export const ICONS = {
  brand: svg("brand", '<circle class="ring" cx="24" cy="24" r="17"/><g class="turn"><circle class="dot" cx="24" cy="7" r="2.6"/></g><path class="star" d="M24 13.5c1.3 6.6 3.9 9.2 10.5 10.5C27.900 25.300 25.300 27.900 24 34.500 22.700 27.900 20.100 25.300 13.500 24 20.100 22.700 22.700 20.100 24 13.500z"/>'),
  web: svg("web", '<rect x="6" y="9" width="36" height="29" rx="4"/><path d="M6 17h36M11 13h.01M15 13h.01"/><path class="t1" d="M12 23h15"/><path class="t2" d="M12 28h20"/><path class="t3" d="M12 33h9"/><path class="ptr" d="M29 26l9.500 4-4.200 1.300-1.600 4.200z"/>'),
  camp: svg("camp", '<g class="horn"><path d="M8 20.500v7h5.500L29 35V13l-15.500 7.500z"/><path d="M14.500 27.500l2 8.500h4.500l-2-6"/></g><path class="w1" d="M34 19.500q3.400 4.500 0 9"/><path class="w2" d="M38 15.500q6.400 8.500 0 17"/>'),
  deck: svg("deck", '<rect class="c1" x="11" y="14" width="26" height="19" rx="2.500"/><rect class="c2" x="11" y="14" width="26" height="19" rx="2.500"/><g class="c3"><rect x="11" y="14" width="26" height="19" rx="2.500"/><path d="M16 28l5-5 4 3 6-6"/></g>'),
  pack: svg("pack", '<path d="M9 21h30v18H9z"/><path class="fl" d="M9 21l13-4"/><path class="fr" d="M39 21l-13-4"/><path class="up" d="M24 5.500c.5 2.600 1.500 3.600 4.100 4.100-2.600.5-3.600 1.500-4.100 4.100-.5-2.600-1.500-3.600-4.100-4.100 2.600-.5 3.600-1.500 4.100-4.100z"/><path d="M20 33h8"/>'),
  odd: svg("odd", '<path d="M9 27h25v4a9.500 9.500 0 0 1-9.500 9.500h-6A9.500 9.500 0 0 1 9 31z"/><path d="M34 29.500h2.500a4 4 0 0 1 0 8H32"/><path d="M11 44h21"/><g class="fish"><path d="M-6 0q6-5.500 12 0-6 5.500-12 0z"/><path d="M-6 0l-4-3.200v6.400z"/><path d="M3 -.6h.01"/></g><path class="sp" d="M14 23l-1.500-3M29 23l1.500-3"/>'),
  hi: svg("hi", '<circle cx="24" cy="24" r="17"/><path class="eyes" d="M18 20v2.500M30 20v2.500"/><path d="M16.500 28.500q7.500 7.500 15 0"/>'),
  mail: svg("mail", '<path d="M6 13h36v24H6z"/><path class="flap" d="M6 13l18 14 18-14"/>'),
  phone: svg("phone", '<g class="ringing"><rect x="15" y="6" width="18" height="36" rx="4"/><path d="M22 37h4"/></g><path class="w1" d="M8 19q-3 5 0 10"/><path class="w2" d="M40 19q3 5 0 10"/>'),
  pen: svg("pen", '<g class="nib"><path d="M14 34l2-8L33 9l6 6-17 17z"/><path d="M29 13l6 6"/></g><path class="ink" d="M8 41q6-4 11 0t11 0 10-1"/>'),
};
export const KINDS = [
  { icon: "brand", label: "A brand identity", say: "a brand identity" }, { icon: "web", label: "A website", say: "a website" }, { icon: "camp", label: "A campaign", say: "a campaign" },
  { icon: "deck", label: "A pitch deck", say: "a pitch deck" }, { icon: "pack", label: "Packaging", say: "packaging" }, { icon: "odd", label: "Something oddly specific", say: "something oddly specific" },
];
