// Everything behind the five doors. Pictures: public/work/card (920 wide), small (600, for phones) and full (the project view, numbered).
// id, name, what it was, one line, how many pictures, where it lives and what the button says.
const w = (id, name, kind, line, pics = 1, href, go) => ({ id, name, kind, line, pics, href, go });
// a Canva design with a public view link plays inside the site. Canva websites (my.canva.site) refuse to be shown inside another page, so those still open beside it
const C = "https://www.canva.com/design/", OPEN = "See the whole project", READ = "Open the deck", NOTE = "Read the treatment";

export const BRANDING = [
  w("organic", "Organic Delight", "Brand revamp, identity and packaging", "An online store for organic rice, grains, legumes and flours. We redrew the logo and carried it all the way to the pack.", 3, C + "DAGXxXLs8W0/I3mx5cuhRQVhFCdHDRXdtQ/view", OPEN),
  w("kalara", "Kalara", "Brand revamp and visual identity", "A boutique resin art brand rooted in nature. Its new mark is a butterfly with wings that look freshly poured.", 3, C + "DAG3oVP9sgI/iMYqacnkQNVdQlmVhg2p-g/view", "Open the brand guide"),
  w("lom", "Lom Chings", "Brand revamp and visual identity", "A new logo, a new look and a business card to match.", 1, C + "DAHFu08ErwE/s0kDoETvDrWfd2nQzObC3Q/view", OPEN),
  w("padah", "Padah Solutions", "Brand identity", "An IT consultancy that connects things for a living, so the D in its name became a small network.", 3, C + "DAG3cmaCrfM/AihjMI6h7vjwXOlwv0jBdw/view", OPEN),
  w("vh", "V&H Infraprojects", "Brand identity", "An infrastructure company with a cable bridge running through its initials.", 1, C + "DAG-VNsjwcU/iM1GMzrAPGWvVP7H_n65Ew/watch", "Open the company deck"),
  w("namrata", "Next Up With Namrata", "Logo and brand identity", "A podcast on health and wellbeing. A lotus and two open hands, held inside a mandala.", 2),
  w("cazz", "Cazz", "Logo and web banners", "Casual menswear built on comfort. The initials became the hook of a clothes hanger.", 2),
  w("logofolio", "Logofolio", "Where they started, where they landed", "Eight brands: the logo they came with, the options we drew, and the one they picked.", 9, C + "DAGndAPYGEA/E63vqEeh9Ru2mxltMEW3vA/view", "Open the logofolio"),
];
export const WEBSITES = [
  w("natures", "Nature's Planet", "Website and art direction", "An Ayurvedic brand selling whole roots and powders. We directed the shoot, built the online store and made the launch campaign.", 13, "https://naturesplanetindia.com/", "Visit the website"),
  w("leosite", "Leo Club of Mumbai Carter Road", "Website", "A lioness drawn out of letters, and a home for everything the club does. Named Best Website at the District Awards.", 1, "https://leoclubofmcr.com/", "Visit the website"),
  w("padah", "Padah Solutions", "Website and art direction", "The new identity, taken online.", 3, C + "DAG3cmaCrfM/AihjMI6h7vjwXOlwv0jBdw/view", OPEN),
];
export const CAMPAIGNS = [
  w("lightsout", "FanCode Lights Out", "Formula 1 screenings", "Race nights at SOCIAL across the country. We made the posts, the big screens, the entrance arch and a photo frame built for pole position.", 11),
  w("leosocial", "Leo Club of Mumbai Carter Road", "Social media, start to finish", "Every post, every campaign, every caption. All of it is ours.", 1, "https://www.instagram.com/leoclubofmcr/", "See it on Instagram"),
  w("raceday", "Race day merch", "Heineken 0.0 at SOCIAL", "One rider, one car, plenty of red. Tees, totes, notebooks, stickers and a takeaway box that talks like race radio.", 8),
  w("doosra", "Cricket ka Doosra Stadium", "Kingfisher match days", "Notebooks, totes, tees and trivia cards for people who would rather watch the match at a pub.", 6),
  w("gkit", "Google gTech", "Event kit", "Notebooks, lanyards, a kiosk, a photo booth and an entry arch for one very colourful get-together.", 7),
  w("trivia", "Trivia cards", "FanCode, Heineken and Kingfisher", "Call the podium, write it down, hand it in. A set of cards for every screening.", 8),
  w("nights", "Ace of Pubs", "Weeknight posters", "Game days, sports trivia and karaoke, each with a look of its own.", 3),
  w("mugs", "Managers' Spark Day", "Google", "A custom portrait of each manager, printed on a mug of their own.", 5),
  w("offsite", "Leadership Offsite", "Ace of Highlands, for Chrys Capital", "A destination reveal in three parts: the tease, the place and the plan.", 3),
  w("aceindia", "Ace of India", "Social media and event branding", "One family of brands, from quizzes to travel, each with its own look.", 1, "https://oddlyspecific.my.canva.site/ace-of-india", OPEN),
  w("ivorymail", "Ivory Health", "Emailers", "A friendly run of emails that gets people to book their check-up.", 4),
];
const T = "Director's treatment", D = "Pitch deck";
export const PITCHES = [
  w("oud", "Oud World", T, "Gold, smoke and slow hands. A treatment for a fragrance film.", 1, C + "DAGOwCtbmGo/Kw5fJZEEY2Ch8lgxk-OY5w/view", NOTE),
  w("district", "District by Zomato x Ace of India", D, "Two brands and the nights out they could build together.", 1, "https://districtxaceofindia.my.canva.site/", READ),
  w("amazon", "Amazon, Innovation", T, "How the film should look, move and feel.", 1, C + "DAGOIYYhlq8/acV2r-YvxO7ZEix8QTxEQA/view", NOTE),
  w("atlassian", "Padah x Atlassian", D, "A technical pitch that stays easy to follow.", 1, C + "DAGymp7HF0I/PzYo8-PwI9pu_ob5EFpCwA/view", READ),
  w("loreal", "L'Oréal Paris Revitalift", T, "Skincare, shot like a fashion film.", 1, C + "DAGd4nu3qMI/pTI7Ez2rE52X7EB0GMR2VQ/view", NOTE),
  w("beckham", "Ace x Dream Set Go", D, "A partnership deck with David Beckham on the cover.", 1, C + "DAGzn9WJMM8/TDk2x_VrACNUKUZXYzdIVA/view", READ),
  w("dyson", "Dyson", T, "Two short films: one with a toddler, one with a very muddy dog.", 1, "https://sakinaabbas-treatments.my.canva.site/dyson", NOTE),
  w("gtech", "Google gTech", D, "Shapes, colour and room to breathe, for a day the team would remember.", 1, C + "DAHSrNqcj8w/HnnHqfWz-d6dZgcI1Y0sdg/view", READ),
  w("vivo", "vivo", T, "A film for the people behind the shop counter.", 1, C + "DAHU0L01e2A/s9p7IOIzl87wwcAB_CWTYg/view", NOTE),
  w("fabutech", "Fabutech, The Right Fit", D, "A recruitment company, summed up in one deck.", 1, C + "DAHSY-wwjLU/0OUdyZp30Q8UzzIPJhkJjQ/view", READ),
  w("garnierash", "Garnier, Ash It Up", T, "Cool-toned hair and a cool-toned world to match.", 1, "https://sakinaabbas-treatments.my.canva.site/garnier", NOTE),
  w("devtools", "DevTools", "Presentation film", "A deck that moves by itself.", 1, C + "DAGyqYZdE80/zrT7lhB0kmKwAiaYNpFKdQ/view", "Watch it"),
  w("oreo", "Oreo, Gibberish", T, "A whole film in a language nobody speaks.", 1, C + "DAF_aqUj7xw/qHTSHTo_-ar2a-sF40a6bw/view", NOTE),
  w("mewesalus", "Mewesalus Care", D, "Corporate wellness, dressed in black and gold.", 1, C + "DAHM1jK9NpU/pGxcP2_dYaRJhkq77NG6VA/view", READ),
  w("jockey", "Jockey Juniors", T, "School's out, and the kids take over the town.", 1, "https://jockeyjuniors-treatment.my.canva.site/", NOTE),
  w("istanbul", "Istanbul travel plan", "Travel deck for Ace of Highlands", "A four-day trip for Chrys Capital, laid out so you can almost smell the coffee.", 1, C + "DAGeN4x0IJM/nrvA4hff-6rsJe-iQskpPA/view", READ),
  w("sevenup", "7up Free", T, "Lime, ice and a lot of splash.", 1, C + "DAF9ubmXPIM/hTJcu9-HeCTxtB6FiW5J7A/view", NOTE),
  w("preeti", "Heal Through Movement", "Workshop deck", "A quiet deck for a movement therapy workshop.", 1, C + "DAHAFHJRkDE/MlvVEd4SdMRSnG9uheeVJg/view", READ),
  w("garnierred", "Garnier, Owning Red", T, "One hair colour and a whole party built around it.", 1, "https://sakinaabbas-treatments.my.canva.site/garnierred", NOTE),
  w("gads", "Google gTech Ads", "Offsite deck", "A global offsite in Dubai, planned from landing to last night.", 1, C + "DAGxLLNCV1c/Z4OCC2ObAZw-lZIz1bwOow/view", READ),
  w("wow", "WOW Skin Science", T, "Water, skin and close-ups.", 1, "https://jockeyjuniors-treatment.my.canva.site/wowskincare", NOTE),
  w("ivory", "Ivory Health", D, "A wellbeing plan for a whole company, without the hospital feeling.", 1, C + "DAGnf9UeEIw/QPk4DEPyQNiiv7EbWOqM4Q/view", READ),
  w("hdfc", "HDFC Bank, Passion Project", T, "A film about the thing you would do anyway, told through food.", 1, C + "DAF9CjgnZHg/6pLvJMBTqVoaPpdILHXcvg/view", NOTE),
];
// still to be photographed: these show their name on a card, and nothing opens
export const BEYOND = [w("", "Under My Skin", "Self-started", "", 0), w("", "Condom packaging", "Packaging", "", 0), w("", "Sex Workers Project", "Self-started", "", 0)];
export const picture = (id, small) => `/work/${small ? "small" : "card"}/${id}.webp`, full = (id, i) => `/work/full/${id}-${i + 1}.webp`;
export const deck = (p) => (p.href?.startsWith(C) ? p.href + "?embed" : null);
