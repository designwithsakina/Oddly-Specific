// Everything behind the doors, except the campaigns: those hang on the wheel (lib/shows/helm.js). Pictures: public/work/card (920 wide), small (600, for phones) and full (the project view, numbered).
// id, name, what it was, one line, how many pictures, where it lives and what the button says. show: it opens in a place of its own (lib/shows).
const w = (id, name, kind, line, pics = 1, href, go) => ({ id, name, kind, line, pics, href, go });
// a Canva design with a public view link plays inside the site. Canva websites (my.canva.site) refuse to be shown inside another page, so we show pictures of them, and the button opens the site itself
const C = "https://www.canva.com/design/", OPEN = "See the whole project", READ = "Open the deck", NOTE = "Read the treatment";

export const BRANDING = [
  w("organic", "Organic Delight", "Brand revamp, identity and packaging", "Organic legumes, pulses, grains and flours. We redrew the logo and carried it all the way to the pack.", 3, C + "DAGXxXLs8W0/I3mx5cuhRQVhFCdHDRXdtQ/view", OPEN),
  w("kalara", "Kalara", "Brand revamp and visual identity", "A boutique resin art brand rooted in nature. Its new mark is a butterfly with wings that look freshly poured.", 3, C + "DAG3oVP9sgI/iMYqacnkQNVdQlmVhg2p-g/view", "Open the brand guide"),
  w("lom", "Lom Chings", "Brand revamp and visual identity", "Two decades of Chinese, Thai and seafood off Mahakali Caves Road, Mumbai. The dragon got gold scales and a red sky, and the business card got to match.", 1, C + "DAHFu08ErwE/s0kDoETvDrWfd2nQzObC3Q/view", OPEN),
  w("padah", "Padah Solutions", "Brand identity", "A Bengaluru consultancy and Atlassian Platinum Partner that gets teams and tools talking to each other. So the D in its name became a small network, and it runs through everything from cards to signage.", 3, C + "DAG3cmaCrfM/AihjMI6h7vjwXOlwv0jBdw/view", OPEN),
  w("vh", "V&H Infraprojects", "Brand identity and company profile", "They build highways, flyovers and bridges, stretches of the Delhi to Mumbai Expressway among them. So we ran a cable bridge through their initials and built the company profile around it.", 1, C + "DAG-VNsjwcU/iM1GMzrAPGWvVP7H_n65Ew/watch", "Open the company deck"),
  w("cazz", "Cazz", "Website banners and social", "Casual menswear built on comfort. We made seven banners for the website, for laptops and for phones, and an ad for social as easygoing as the clothes.", 8),
  { ...w("muneer", "Muneer for Punit Balana", "Wordmarks and illustration", "A collection for Lakmé Fashion Week 2020. We wrote its name in Hindi, English and Urdu, and illustrated one of its fabrics.", 9), show: "reel" },
  { ...w("wokkaholic", "Wokkaholic", "Restaurant identity and menu", "Asian food for every hood in Allahabad. A wok that tosses half a continent, a menu that unfolds, and boxes to take it all home in."), show: "menu" },
  { ...w("chermoula", "Chermoula", "Restaurant identity and menu", "Global food, local love. Ink drawings on every page, and a mark that sits as well on a dinner plate as it does on a window."), show: "menu" },
  { ...w("yumtee", "Yumtee Dumtee", "Bakery identity and menu", "A world of global desserts, with gulab jamun invited. A leafy little seal, a deep green cover and pages the colour of icing."), show: "menu" },
  { ...w("padahbooth", "Padah on the road", "Event booths and brochures", "Two events, two cities. Walls, banners and a counter for Delhi, a backdrop for Hyderabad, and brochures to take home from both."), show: "stand" },
  { ...w("devtoolsbooth", "DevTools at the booth", "Booth, film and brochure", "A ServiceNow and Atlassian partner, dressed for its ServiceNow event: the booth, the film that played on its screen and a brochure to take home."), show: "stand" },
  { ...w("logofolio", "Logofolio", "Where they started, where we took them", "Every logo in one place: the one they came with, the options we drew, and the one they left with."), show: "folio" },
];
export const WEBSITES = [
  { ...w("natures", "Nature's Planet", "Website and art direction", "An Ayurvedic brand selling whole roots and powders. We directed the shoot, made the launch campaign and built the online store: content, research, design and development, all by us.", 1, "https://naturesplanetindia.com/", "Visit the website"), show: "shoal" },
  w("fabusite", "Fabutech", "Website", "An IT recruitment company from Pune that finds the right person in days. Content, research, design and development, all by us.", 2, "https://fabutech.in/", "Visit the website"),
  w("parlour", "The Christmas Parlour", "Website and interactive gift", "Pick a lit window, step inside, decorate the room by firelight, then wrap it up and send it to someone you love. Our own little Christmas present, from idea to code.", 2, "https://christmas-parlour.pages.dev/", "Step inside"),
  w("leosite", "Leo Club of Mumbai Carter Road", "Website", "A lioness drawn out of letters, and a home for everything the club does. Content, research, design and development, all by us. Named Best Website at the District Awards.", 1, "https://leoclubofmcr.com/", "Visit the website"),
  w("padahsite", "Padah Solutions", "Design consultancy and art direction", "We did the branding, then guided the website: wireframes, UI direction and design reviews. Built by a partner agency.", 3, "https://padahsolutions.com/", "Visit the website"),
];
const T = "Director's treatment", D = "Pitch deck";
export const PITCHES = [
  w("oud", "Oud World", T, "Gold, smoke and slow hands. A treatment for a fragrance film.", 1, C + "DAGOwCtbmGo/Kw5fJZEEY2Ch8lgxk-OY5w/view", NOTE),
  w("district", "District by Zomato x Ace of India", D, "Two brands and the nights out they could build together.", 5, "https://oddlyspecific.my.canva.site/", READ),
  w("dream11", "Ace of India x Dream11", D, "Fantasy cricket, taken offline: a live player auction, with real teams, real tables and a very real hammer.", 1, C + "DAGVngolsws/PomMjNXvznNQ4Y_25SxbGQ/view", READ),
  w("amazon", "Amazon, Innovation", T, "How the film should look, move and feel.", 1, C + "DAGOIYYhlq8/acV2r-YvxO7ZEix8QTxEQA/view", NOTE),
  w("atlassian", "Padah x Atlassian", D, "A technical pitch that stays easy to follow.", 1, C + "DAGymp7HF0I/PzYo8-PwI9pu_ob5EFpCwA/view", READ),
  w("loreal", "L'Oréal Paris Revitalift", T, "Skincare, shot like a fashion film.", 1, C + "DAGd4nu3qMI/pTI7Ez2rE52X7EB0GMR2VQ/view", NOTE),
  w("beckham", "Ace x Dream Set Go", D, "A partnership deck with David Beckham on the cover.", 1, C + "DAGzn9WJMM8/TDk2x_VrACNUKUZXYzdIVA/view", READ),
  w("dyson", "Dyson", T, "Two short films: one with a toddler, one with a very muddy dog.", 6, "https://sakinaabbas-treatments.my.canva.site/dyson", NOTE),
  w("gtech", "Google gTech", D, "The plan for Synapse 2025, a one-day event built on four pillars: grow, thrive, serve and connect.", 1, C + "DAHSrNqcj8w/HnnHqfWz-d6dZgcI1Y0sdg/view", READ),
  w("vivo", "vivo", T, "A film for the people behind the shop counter.", 1, C + "DAHU0L01e2A/s9p7IOIzl87wwcAB_CWTYg/view", NOTE),
  w("fabutech", "Fabutech, The Right Fit", D, "A recruitment company, summed up in one deck.", 1, C + "DAHSY-wwjLU/0OUdyZp30Q8UzzIPJhkJjQ/view", READ),
  w("garnierash", "Garnier, Ash It Up", T, "Cool-toned hair and a cool-toned world to match.", 5, "https://sakinaabbas-treatments.my.canva.site/garnier", NOTE),
  w("devtools", "DevTools", "Presentation film", "A deck that moves by itself.", 1, C + "DAGyqYZdE80/zrT7lhB0kmKwAiaYNpFKdQ/view", "Watch it"),
  w("oreo", "Oreo, Gibberish", T, "A whole film in a language nobody speaks.", 1, C + "DAF_aqUj7xw/qHTSHTo_-ar2a-sF40a6bw/view", NOTE),
  w("mewesalus", "Mewesalus Care", D, "Corporate wellness, dressed in black and gold.", 1, C + "DAHM1jK9NpU/pGxcP2_dYaRJhkq77NG6VA/view", READ),
  w("jockey", "Jockey Juniors", T, "School's out, and the kids take over the town.", 5, "https://jockeyjuniors-treatment.my.canva.site/", NOTE),
  w("istanbul", "Istanbul travel plan", "Travel deck for Ace of Highlands", "A four-day trip for Chrys Capital, laid out so you can almost smell the coffee.", 1, C + "DAGeN4x0IJM/nrvA4hff-6rsJe-iQskpPA/view", READ),
  w("sevenup", "7up Free", T, "Lime, ice and a lot of splash.", 1, C + "DAF9ubmXPIM/hTJcu9-HeCTxtB6FiW5J7A/view", NOTE),
  w("preeti", "Heal Through Movement", "Workshop deck", "A quiet deck for a movement therapy workshop.", 1, C + "DAHAFHJRkDE/MlvVEd4SdMRSnG9uheeVJg/view", READ),
  w("garnierred", "Garnier, Owning Red", T, "One hair colour and a whole party built around it.", 5, "https://sakinaabbas-treatments.my.canva.site/garnierred", NOTE),
  w("gads", "Google gTech Ads", "Offsite deck", "A global offsite in Dubai, planned from landing to last night.", 1, C + "DAGxLLNCV1c/Z4OCC2ObAZw-lZIz1bwOow/view", READ),
  w("wow", "WOW Skin Science", T, "Water, skin and close-ups.", 5, "https://jockeyjuniors-treatment.my.canva.site/wowskincare", NOTE),
  w("ivory", "Ivory Health", D, "A wellbeing plan for a whole company, without the hospital feeling.", 1, C + "DAGnf9UeEIw/QPk4DEPyQNiiv7EbWOqM4Q/view", READ),
  w("hdfc", "HDFC Bank, Passion Project", T, "A film about the thing you would do anyway, told through food.", 1, C + "DAF9CjgnZHg/6pLvJMBTqVoaPpdILHXcvg/view", NOTE),
];
// the same work in two parts, for the wheel
export const SIDES = [{ name: "Pitches", work: PITCHES.filter((p) => p.kind !== T) }, { name: "Treatments", work: PITCHES.filter((p) => p.kind === T) }];
// still to be photographed: these show their name on a card, and nothing opens
export const picture = (id, small) => `/work/${small ? "small" : "card"}/${id}.webp`, full = (id, i) => (id === "cazz" ? `/social/cazz-${i + 1}.webp` : `/work/full/${id}-${i + 1}.webp`); // Cazz has the same pictures here and on the wheel
export const deck = (p) => (p.href?.startsWith(C) ? p.href + "?embed" : null);
// a Canva website cannot be shown inside this one, so its pages are shown as pictures and the button opens the whole thing beside it
export const beside = (p) => /\.my\.canva\.site/.test(p.href || "");
export const away = (p) => (beside(p) && p.pics < 2 ? p.href : null);
