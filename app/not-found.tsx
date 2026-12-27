import Link from "next/link";
export const metadata = { title: "Lost at sea | Oddly Specific", robots: { index: false } };
/** A wrong address: quiet water, one line and the way back. */
export default function NotFound() {
  return (
    <main style={{ position: "fixed", inset: 0, zIndex: 200, display: "grid", placeContent: "center", justifyItems: "center", padding: "0 8vw", textAlign: "center", color: "#eef1ff", background: "radial-gradient(70% 60% at 50% 40%, rgba(4,14,44,.45), rgba(3,7,26,.86)), url(/logo/sea.jpg) 50% 20% / cover" }}>
      <p style={{ margin: 0, fontSize: ".72rem", fontWeight: 500, letterSpacing: ".2em", textTransform: "uppercase", color: "#8fc4ff" }}>404</p>
      <h1 className="hero-glow-text hero-glow-text-waterfall" style={{ margin: "16px 0 14px", fontFamily: "var(--font-display), Georgia, serif", fontWeight: 300, fontSize: "clamp(2.2rem,5vw,4.4rem)", lineHeight: 1.06 }}>You’ve drifted off the map.</h1>
      <p style={{ margin: "0 0 34px", maxWidth: "40ch", fontWeight: 300, lineHeight: 1.6 }}>There is nothing down here, not even a fish. The good stuff is back at the surface.</p>
      <Link href="/" className="glass-btn-sound-styled"><span className="glass-btn-sound-content"><span className="glass-btn-sound-text">Swim back up</span></span></Link>
    </main>
  );
}
