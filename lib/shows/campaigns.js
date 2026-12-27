// Every campaign on the wheel: id, tab, name, kind, one line, its groups of pictures, which picture opens it, where it lives and what that button says.
// Pictures: public/social/<id>-<n>.webp, and <id>-face.webp for the card on the wheel.
import { SIZES } from "./sizes.js";
// Addresses are written out in full, starting with their folder, so a build that moves the site under another path can find and move them too.
const photo = (id, n) => `/social/${id}-${n}.webp`, shot = (id, n) => `/shoal/${id}-${n}.webp`, shot_small = (id, n) => `/shoal/${id}-${n}s.webp`;
const w = (id, tab, name, kind, line, parts, face = 0, href, go, more = {}) => {
  const from = more.from || id, only = more.only, all = SIZES[from], list = only || all.map((_, i) => i + 1), groups = parts || [["", list.length]], of = groups.flatMap(([n, c], g) => Array(c).fill(g));
  const pics = list.map((n, i) => { const [a, b] = all[n - 1], part = groups[of[i]][0], l = more.from ? shot(from, n) : photo(from, n); return { i, g: of[i], w: a, h: b, r: a / b, name: part ? `${name}: ${part.toLowerCase()}` : name, alt: `${name}${part ? ", " + part.toLowerCase() : ""}, picture ${i + 1}`, s: more.from ? shot_small(from, n) : l, l }; });
  return { id, tab, name, kind, line, href, go, groups, pics, cover: more.from ? pics[face].l : `/social/${id}-face.webp`, face };
};
export const CAMPAIGNS = [
  w("fancode", "FanCode F1", "FanCode Formula 1", "Lights Out screenings at SOCIAL", "Race nights at SOCIAL across the country, designed from the first post to the last podium call. Big screens, an entrance arch, team flags, cue cards, stickers and a photo frame built for pole position.", [["Posts for every race", 7], ["The venue, dressed", 6], ["Prediction and cue cards", 9], ["Stickers", 2], ["On race night", 4]], 2),
  w("heineken", "Heineken F1", "Heineken 0.0 Formula 1", "Lights Out @ SOCIAL", "One rider, one car, plenty of red. Tees, totes and notebooks, cards to call the podium on, stickers, and a takeaway box that talks like race radio.", [["Posts", 2], ["Merch", 6], ["Stickers and a takeaway box", 6], ["Prediction and cue cards", 9], ["On race night", 4]], 3),
  w("doosra", "Doosra Stadium", "Cricket ka Doosra Stadium", "IPL with Kingfisher", "For everyone who would rather watch the match at a pub. Tees, totes, notebooks, cue cards, trivia, and signs that shout back at the screen.", [["Merch", 4], ["Cue cards and trivia", 5], ["On match night", 3]]),
  w("nights", "Ace of Pubs", "Ace of Pubs", "Weeknight posters", "Game days, sports trivia and karaoke, each with a look of its own."),
  w("leo", "Leo Club", "Leo Club of Mumbai Carter Road", "Social media, start to finish", "Every post, every campaign, every caption. This is a small handful of them.", null, 0, "https://www.instagram.com/leoclubofmcr/", "See more on our Instagram"),
  w("jyotsnaa", "Jyotsnaa Shah", "Jyotsnaa Shah", "Instagram carousels", "Carousels about change, for people who would rather not. A soft grid, hand-drawn bits and one idea a slide.", [["Are you holding on?", 4], ["Lessons from Modern Family", 3]]),
  w("ova", "OVA", "OVA", "Campaign images and banners", "Period care that takes up space. Larger-than-life packs for social, and a bathroom shelf in good light for the website.", null, 0),
  w("cazz", "Cazz", "Cazz", "Website banners and social", "Casual menswear, shown off the way it feels: easy, roomy and close enough to see the ribbing.", [["Website banners, on a laptop", 7], ["Website banners, on a phone", 4], ["The ad", 1]], 3),
  w("naturesshoot", "Nature's Planet", "Nature's Planet", "Art direction", "Whole roots, powders and good light. We directed the shoot, and these are a few of our favourites.", null, 0, null, null, { from: "natures", only: [5, 3, 10, 13, 8, 11, 4, 16, 7, 2] }),
  w("google", "Google gTech", "Google gTech", "Event kit", "Notebooks, lanyards, a kiosk, a photo booth and an entry arch for one very colourful get-together.", null, 4),
  w("mugs", "Spark Day", "Managers' Spark Day", "Google", "A custom portrait for every manager, with bright ideas, open books and paper planes floating around them. Then each one went on a mug of its own.", [["The portraits", 10], ["On their mugs", 5]]),
  w("offsite", "Offsite", "Leadership Offsite", "Ace of Highlands, for Chrys Capital", "Three days in Muscat, revealed in three parts: the tease, the place and the plan.", null, 1),
  w("ivory", "Ivory Health", "Ivory Health", "Emailers", "A friendly run of emails that gets people to book their check-up, and to show up for yoga after work.", [["The health check series", 7], ["With Lockton", 4], ["For an evening of yoga", 1]]),
];
