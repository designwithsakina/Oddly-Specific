// Everything behind the five doors. Pictures: public/work/card (920 wide), small (600, for phones) and full (the project view, numbered).
// id, name, what it was, one line, how many pictures, where it lives and what the button says. No link: the cover is all there is to see.
const w = (id, name, kind, line, pics = 1, href, go) => ({ id, name, kind, line, pics, href, go });
const C = "https://canva.link/", OPEN = "See the whole project", READ = "Open the deck", NOTE = "Read the treatment", TALK = "Just the cover here. We can talk you through the rest.";

export const BRANDING = [
  w("organic", "Organic Delight", "Brand revamp, identity and packaging", "An online store for organic rice, grains, legumes and flours. We redrew the logo and carried it all the way to the pack.", 3, C + "8h82gthszeo35cm", OPEN),
  w("kalara", "Kalara", "Brand revamp and visual identity", "A boutique resin art brand rooted in nature. Its new mark is a butterfly with wings that look freshly poured.", 3, C + "cfyaebyueo8bx5l", "Open the brand guide"),
  w("lom", "Lom Chings", "Brand revamp and visual identity", "A new logo, a new look and a business card to match.", 1, C + "9qu3cp6f64ku4we", OPEN),
  w("padah", "Padah Solutions", "Brand identity", "An IT consultancy that connects things for a living, so the D in its name became a small network.", 3, C + "pqdfl2n1052m0ze", OPEN),
  w("vh", "V&H Infraprojects", "Brand identity", "An infrastructure company with a cable bridge running through its initials.", 1, C + "y5eol75qqtneci5", "Open the company deck"),
  w("namrata", "Next Up With Namrata", "Logo and brand identity", "A podcast on health and wellbeing. A lotus and two open hands, held inside a mandala.", 2),
  w("cazz", "Cazz", "Logo and web banners", "Casual menswear built on comfort. The initials became the hook of a clothes hanger.", 2),
  w("logofolio", "Logofolio", "Eight logos, side by side", "Eight brands, eight very different personalities.", 9, C + "rhrnm4y84h6djkt", "Open the logofolio"),
];
export const WEBSITES = [
  w("natures", "Nature's Planet", "Website and art direction", "An Ayurvedic brand selling whole roots and powders. We directed the shoot, built the online store and made the launch campaign.", 13, "https://naturesplanetindia.com/", "Visit the website"),
  w("leosite", "Leo Club of Mumbai Carter Road", "Website", "A lioness drawn out of letters, and a home for everything the club does. Named Best Website at the District Awards.", 1, "https://leoclubofmcr.com/", "Visit the website"),
  w("padah", "Padah Solutions", "Website and art direction", "The new identity, taken online.", 3, C + "pqdfl2n1052m0ze", OPEN),
];
export const CAMPAIGNS = [
  w("lightsout", "FanCode Lights Out", "Formula 1 screenings and trivia nights", "Race nights at SOCIAL across the country: the posts, the big screens, the entrance arch and the photo booth.", 11),
  w("leosocial", "Leo Club, on Instagram", "Social media, start to finish", "Every post, every campaign, every caption. All of it is ours.", 1, "https://www.instagram.com/leoclubofmcr/", "See it on Instagram"),
  w("doosra", "Cricket ka Doosra Stadium", "Match day merch with Kingfisher", "T-shirts, totes, notebooks and trivia cards for cricket nights at SOCIAL.", 5),
  w("gkit", "Google gTech", "Event kit", "Notebooks, lanyards, booths and a brochure for a team get-together.", 4),
  w("raceday", "Race day extras", "Stickers, cards and giveaways", "The small things people took home from the F1 screenings.", 6),
  w("nights", "Ace of Pubs", "Social posts", "Game days, sports trivia and karaoke nights.", 3),
  w("aceindia", "Ace of India", "Social media and event branding", "One family of brands, from quizzes to travel, each with its own look.", 1, "https://oddlyspecific.my.canva.site/ace-of-india", OPEN),
  w("ivorymail", "Ivory Health", "Emailers", "A friendly run of emails that gets people to book their check-up.", 4),
];
const T = "Director's treatment", D = "Pitch deck";
export const PITCHES = [
  w("oud", "Oud World", T, "Gold, smoke and slow hands. A treatment for a fragrance film.", 1, C + "n784bb6qqti2cdb", NOTE),
  w("district", "District by Zomato x Ace of India", D, "Two brands and the nights out they could build together.", 1, "https://districtxaceofindia.my.canva.site/", READ),
  w("amazon", "Amazon, Innovation", T, "How the film should look, move and feel.", 1, "https://www.canva.com/design/DAGOIYYhlq8/acV2r-YvxO7ZEix8QTxEQA/view", NOTE),
  w("atlassian", "Padah x Atlassian", D, "A technical pitch that stays easy to follow.", 1, C + "9mr5tyscu1finjt", READ),
  w("loreal", "L'Oréal Paris Revitalift", T, "Skincare, shot like a fashion film.", 1, C + "loreal-treatment-deck", NOTE),
  w("beckham", "Ace x Dream Set Go", D, "A partnership deck with David Beckham on the cover.", 1, C + "oo969uxs8i4crqm", READ),
  w("dyson", "Dyson", T, "Two short films: one with a toddler, one with a very muddy dog.", 1, "https://sakinaabbas-treatments.my.canva.site/dyson", NOTE),
  w("gtech", "Google gTech", D, TALK),
  w("vivo", "vivo", T, "A film for the people behind the shop counter.", 1, C + "ucebjjuswdwzaax", NOTE),
  w("fabutech", "Fabutech, The Right Fit", D, "A recruitment company, summed up in one deck.", 1, C + "m01pxtprdf9xjwx", READ),
  w("garnierash", "Garnier, Ash It Up", T, "Cool-toned hair and a cool-toned world to match.", 1, "https://sakinaabbas-treatments.my.canva.site/garnier", NOTE),
  w("devtools", "DevTools", "Presentation film", "A deck that moves by itself.", 1, C + "qn718mb0di8j4r8", "Watch it"),
  w("oreo", "Oreo, Gibberish", T, "A whole film in a language nobody speaks.", 1, C + "72dvr3mwv7ea830", NOTE),
  w("mewesalus", "Mewesalus Care", D, "Corporate wellness, dressed in black and gold.", 1, C + "wadd1wj09v0ch27", READ),
  w("jockey", "Jockey Juniors", T, "School's out, and the kids take over the town.", 1, "https://jockeyjuniors-treatment.my.canva.site/", NOTE),
  w("istanbul", "Istanbul travel plan", D, TALK),
  w("sevenup", "7up Free", T, "Lime, ice and a lot of splash.", 1, C + "aifpgnpg3sgw58k", NOTE),
  w("preeti", "Heal Through Movement", "Workshop deck", "A quiet deck for a movement therapy workshop.", 1, C + "e92kodl45wsn6aj", READ),
  w("garnierred", "Garnier, Owning Red", T, "One hair colour and a whole party built around it.", 1, "https://sakinaabbas-treatments.my.canva.site/garnierred", NOTE),
  w("gads", "Google gTech Ads", D, TALK),
  w("wow", "WOW Skin Science", T, "Water, skin and close-ups.", 1, "https://jockeyjuniors-treatment.my.canva.site/wowskincare", NOTE),
  w("ivory", "Ivory Health", D, TALK),
  w("hdfc", "HDFC Bank, Passion Project", T, TALK),
];
// still to be photographed: these show their name on a card, and nothing opens
export const BEYOND = [w("", "Under My Skin", "Self-started", "", 0), w("", "Condom packaging", "Packaging", "", 0), w("", "Sex Workers Project", "Self-started", "", 0)];
export const picture = (id, small) => `/work/${small ? "small" : "card"}/${id}.webp`, full = (id, i) => `/work/full/${id}-${i + 1}.webp`;
