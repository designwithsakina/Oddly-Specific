"use client";

/** If anything ever breaks: a way back in, and the real reason in small letters. */
export default function ErrorScreen({ error }: { error: Error }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "grid", placeContent: "center", justifyItems: "center", gap: 18, padding: "0 8vw", textAlign: "center", background: "#050a1e", color: "#eef1ff", fontFamily: "var(--font-sans), system-ui, sans-serif", fontWeight: 300 }}>
      <h2 style={{ margin: 0, font: "300 1.9rem/1.2 var(--font-display), Georgia, serif" }}>Well, that slipped through our fingers.</h2>
      <button onClick={() => window.location.reload()} style={{ padding: "14px 28px", borderRadius: 99, border: "1px solid rgba(155,228,255,.6)", background: "rgba(20,80,130,.35)", color: "inherit", font: "inherit" }}>Dive back in</button>
      <p style={{ margin: 0, fontSize: 12, opacity: 0.55, overflowWrap: "anywhere" }}>{String(error?.message || error).slice(0, 300)}</p>
    </div>
  );
}
