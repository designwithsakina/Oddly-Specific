/**
 * The contact form. It sends one message through Resend (resend.com) to the studio.
 * Settings, filled in by the owner where the site is hosted: RESEND_API_KEY, CONTACT_TO (where messages arrive) and, once a domain is verified, CONTACT_FROM.
 * Until those are set it answers 503 and the form says so honestly, so no message is ever lost without a word.
 */
const seen = new Map<string, number[]>(); // a gentle limit: five messages in ten minutes from one place
const line = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n) : "");
const no = (status: number) => Response.json({ ok: false }, { status });
export async function POST(req: Request) {
  let b: Record<string, unknown>; try { b = await req.json(); } catch { return no(400); }
  if (!b || typeof b !== "object") return no(400);
  if (line(b.site, 10)) return Response.json({ ok: true }); // a field people never see. only robots fill it in
  const name = line(b.name, 80), need = line(b.need, 120), reach = line(b.reach, 120), more = line(b.more, 1000); if (!name || !reach) return no(400);
  const from = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "?", now = Date.now(), last = (seen.get(from) || []).filter((t) => now - t < 6e5); if (last.length >= 5) return no(429); if (seen.size > 5000) seen.clear(); seen.set(from, [...last, now]);
  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO; if (!key || !to) return no(503);
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.CONTACT_FROM || "Oddly Specific <onboarding@resend.dev>", to: [to], ...(/^\S+@\S+\.\S{2,}$/.test(reach) ? { reply_to: reach } : {}), subject: `${name} needs ${need || "something"}`, text: `Hi, I'm ${name}. I need ${need} and you can reach me at ${reach}.${more ? `\n\nAlso: ${more}` : ""}\n\nSent from the contact form.` }) });
    return r.ok ? Response.json({ ok: true }) : no(502);
  } catch { return no(502); }
}
