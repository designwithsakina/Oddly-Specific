// The site's two typefaces, for letters drawn on a canvas. next/font gives them private names, so ask the page what they are called.
const name = (v, back) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || back;
export const display = () => name("--font-display", "Fraunces") + ", Georgia, serif";
export const sans = () => name("--font-sans", "Inter") + ", sans-serif";
