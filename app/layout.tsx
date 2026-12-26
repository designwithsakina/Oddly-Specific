import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import "./depths.css";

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

export const metadata: Metadata = {
  title: "Oddly Specific — Making ideas harder to ignore",
  description:
    "Oddly Specific is a boutique creative studio working in brands, stories, interfaces and other rabbit holes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        {/* phones and in-app views can refuse storage, or too many address changes, by throwing. That must never take the page down. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `["sessionStorage","localStorage"].forEach(function(k){try{window[k].setItem("~","1");window[k].removeItem("~")}catch(e){var m={};Object.defineProperty(window,k,{configurable:true,value:{getItem:function(a){return a in m?m[a]:null},setItem:function(a,b){m[a]=String(b)},removeItem:function(a){delete m[a]},clear:function(){m={}}}})}});["replaceState","pushState"].forEach(function(k){var f=history[k];history[k]=function(){try{return f.apply(history,arguments)}catch(e){}}})`,
          }}
        />
        {children}
        {/* blue-purple gradient wash, then film grain + vignette */}
        <div className="aurora" aria-hidden />
        <div className="grain" aria-hidden />
        <div className="vignette" aria-hidden />
      </body>
    </html>
  );
}
