"use client";

import { PLACES, travel } from "@/lib/journey";
import { ABOUT, NAME, PAGES, TAGLINE, type Page } from "@/lib/site";
// @ts-ignore plain JS
import { BRANDING, WEBSITES, PITCHES } from "@/lib/tunnel/work.js";
// @ts-ignore plain JS
import { CAMPAIGNS } from "@/lib/shows/campaigns.js";

type Work = { name: string; kind: string; line: string };
const GROUPS: [string, Work[]][] = [["Branding and print", BRANDING], ["Websites", WEBSITES], ["Campaigns and social media", CAMPAIGNS], ["Pitches and director’s treatments", PITCHES]];

/**
 * Everything the site says, as plain words: for search engines, screen readers, and anyone whose device can't draw the sea.
 * The links show themselves when you reach them with the Tab key, so the keyboard can go straight to any place, once the splash is behind you.
 */
export default function PlainText({ ready }: { ready: boolean }) {
  return (
    <main className="plain">
      <nav aria-label="Go straight to">
        {PLACES.map((p) => <a key={p.id} tabIndex={ready ? 0 : -1} href={p.id === "home" ? "/" : `/${p.id}`} onClick={(e) => { e.preventDefault(); travel(p.id); }}>{p.id === "home" ? "Go to the start" : `Go to ${PAGES[`/${p.id}` as Page].name}`}</a>)}
      </nav>
      <div className="words">
        <h1>{NAME}, {TAGLINE.toLowerCase()}</h1>
        <p>{ABOUT}</p>
        <h2>Selected work</h2>
        {GROUPS.map(([name, list]) => <section key={name}><h3>{name}</h3><ul>{list.map((w, i) => <li key={i}>{w.name}. {w.kind}. {w.line}</li>)}</ul></section>)}
      </div>
    </main>
  );
}
