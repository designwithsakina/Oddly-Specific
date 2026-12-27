// Every campaign on the wheel: id, tab, name, kind, one line, which picture opens it, and where it lives.
import { SIZES } from "./sizes.js";
const w = (id, tab, name, kind, line, face = 0, href, go) => ({ id, tab, name, kind, line, face, href, go, pics: SIZES[id].map(([w, h], i) => ({ i, w, h, r: w / h, name, alt: `${name}, picture ${i + 1}`, s: `/social/${id}-${i + 1}s.webp`, l: `/social/${id}-${i + 1}.webp` })) });
export const CAMPAIGNS = [
  w("lights", "Lights Out", "FanCode Lights Out", "Formula 1 screenings", "Race nights at SOCIAL across the country. We made the posts, the big screens, the entrance arch and a photo frame built for pole position.", 3),
  w("rider", "Race day merch", "Race day merch", "Heineken 0.0 at SOCIAL", "One rider, one car, plenty of red. Tees, totes, notebooks, stickers and a takeaway box that talks like race radio.", 2),
  w("doosra", "Doosra Stadium", "Cricket ka Doosra Stadium", "Kingfisher match days", "Notebooks, totes, tees and trivia cards for people who would rather watch the match at a pub."),
  w("trivia", "Trivia cards", "Trivia cards", "FanCode, Heineken and Kingfisher", "Call the podium, write it down, hand it in. A set of cards for every screening.", 1),
  w("nights", "Ace of Pubs", "Ace of Pubs", "Weeknight posters", "Game days, sports trivia and karaoke, each with a look of its own."),
  w("google", "Google gTech", "Google gTech", "Event kit", "Notebooks, lanyards, a kiosk, a photo booth and an entry arch for one very colourful get-together.", 4),
  w("mugs", "Spark Day", "Managers' Spark Day", "Google", "A custom portrait of each manager, printed on a mug of their own."),
  w("offsite", "Offsite", "Leadership Offsite", "Ace of Highlands, for Chrys Capital", "A destination reveal in three parts: the tease, the place and the plan.", 1),
  w("aceindia", "Ace of India", "Ace of India", "Social media and event branding", "One family of brands, from quizzes to travel, each with its own look.", 0, "https://oddlyspecific.my.canva.site/ace-of-india", "See the whole project"),
  w("ivory", "Ivory Health", "Ivory Health", "Emailers", "A friendly run of emails that gets people to book their check-up."),
  w("leo", "Leo Club", "Leo Club of Mumbai Carter Road", "Social media, start to finish", "Every post, every campaign, every caption. All of it is ours.", 0, "https://www.instagram.com/leoclubofmcr/", "See it on Instagram"),
];
