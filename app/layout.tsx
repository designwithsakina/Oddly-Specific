import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import "./splash.css";
import "./depths.css";
import "./shows.css";
import "./shop.css";
import { ABOUT, NAME, SITE, meta } from "@/lib/site";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = { metadataBase: new URL(SITE), ...meta("/"), applicationName: NAME, creator: NAME, formatDetection: { telephone: false } };

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#06060f" };

const STUDIO = {
  "@context": "https://schema.org", "@type": "ProfessionalService", name: NAME, description: ABOUT, slogan: "For a different frame of mind", url: SITE, image: `${SITE}/share.jpg`, logo: `${SITE}/icon-512.png`,
  address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressCountry: "IN" },
  knowsAbout: ["Brand identity", "Website design", "Pitch decks", "Director's treatments", "Art direction", "Campaigns"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable}`}>
      <body>
        {/* and whether this visit begins at the splash or somewhere further down is known before anything is painted. */}
        {/* phones and in-app views can refuse storage, or too many address changes, by throwing. That must never take the page down. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `["sessionStorage","localStorage"].forEach(function(k){try{window[k].setItem("~","1");window[k].removeItem("~")}catch(e){var m={};Object.defineProperty(window,k,{configurable:true,value:{getItem:function(a){return a in m?m[a]:null},setItem:function(a,b){m[a]=String(b)},removeItem:function(a){delete m[a]},clear:function(){m={}}}})}});["replaceState","pushState"].forEach(function(k){var f=history[k];history[k]=function(){try{return f.apply(history,arguments)}catch(e){}}});(function(){var p=location.pathname.slice(1),w=["wasScrolled","wasWorkScrolled","wasServicesScrolled","wasTestimonialsScrolled","wasDesignerScrolled"].some(function(k){return sessionStorage.getItem(k)=="true"});document.documentElement.classList.add(w||["about","work","services","testimonials","designer","contact"].indexOf(p)>-1?"past":"splash-active")})()`,
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STUDIO) }} />
        {children}
        <noscript><p style={{ position: "fixed", inset: 0, zIndex: 300, display: "grid", placeContent: "center", padding: "0 10vw", textAlign: "center", background: "#050a1e" }}>This place runs on JavaScript. Turn it on to dive in.</p></noscript>
        {/* blue-purple gradient wash, then film grain + vignette */}
        <div className="aurora" aria-hidden />
        <div className="grain" aria-hidden />
        <div className="vignette" aria-hidden />
      </body>
    </html>
  );
}
