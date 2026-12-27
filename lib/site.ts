/** Where the site lives. Set NEXT_PUBLIC_SITE_URL to the final domain; until then the host's own address is used. */
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "http://localhost:3000").replace(/\/$/, "");
export const NAME = "Oddly Specific", TAGLINE = "Making ideas harder to ignore";
export const ABOUT = "Oddly Specific is a boutique creative studio in Mumbai working in brands, stories, interfaces and other rabbit holes. Brand identity, websites, pitch decks, director’s treatments, campaigns and art direction.";
/** one address per place, for search and for sharing */
export const PAGES = {
  "/": { name: NAME, title: `${NAME} | ${TAGLINE}`, text: ABOUT },
  "/about": { name: "About", title: `About | ${NAME}`, text: "The details most people overlook are the ones we like best. Meet Oddly Specific, a boutique creative studio in Mumbai." },
  "/work": { name: "Work", title: `Work | ${NAME}`, text: "Swim through five doors of selected work: branding, websites, campaigns, pitch decks and director’s treatments." },
  "/services": { name: "Services", title: `Services | ${NAME}`, text: "Brand identity, websites, pitch decks, director’s treatments, campaigns and AI-assisted production, made by one studio." },
  "/testimonials": { name: "Testimonials", title: `What the cards reveal | ${NAME}`, text: "Pull a card and read what clients say about working with Oddly Specific." },
  "/designer": { name: "Know your designer", title: `Know your designer | ${NAME}`, text: "The multidisciplinary designer behind Oddly Specific runs on coffee, poems and three cats." },
  "/contact": { name: "Contact", title: `So, what are we making? | ${NAME}`, text: "Finish one sentence and tell us what you need. We’ll write back soon." },
} as const;
export type Page = keyof typeof PAGES;
export const meta = (p: Page) => ({ title: PAGES[p].title, description: PAGES[p].text, alternates: { canonical: p }, openGraph: { type: "website" as const, siteName: NAME, url: p, title: PAGES[p].title, description: PAGES[p].text, images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "Oddly Specific, making ideas harder to ignore" }] }, twitter: { card: "summary_large_image" as const, title: PAGES[p].title, description: PAGES[p].text, images: ["/share.jpg"] } });
