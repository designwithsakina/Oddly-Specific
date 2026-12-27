/**
 * The contact form, as a Cloudflare Pages Function. It sends one message through Resend (resend.com) to the studio.
 * Settings, filled in by the owner in the Cloudflare Pages project: RESEND_API_KEY, CONTACT_TO (where messages arrive) and, once a domain is verified, CONTACT_FROM.
 * Until those are set it answers 503 and the form says so honestly, so no message is ever lost without a word.
 */
const seen = new Map(); // a gentle limit: five messages in ten minutes from one place
const line = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n) : "");
const say = (ok, status = 200) => new Response(JSON.stringify({ ok }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } }), no = (status) => say(false, status);
export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return no(400); }
  if (!b || typeof b !== "object") return no(400);
  if (line(b.site, 10)) return say(true); // a field people never see. only robots fill it in
  const name = line(b.name, 80), need = line(b.need, 120), reach = line(b.reach, 120), more = line(b.more, 1000); if (!name || !reach) return no(400);
  const from = request.headers.get("CF-Connecting-IP") || "?", now = Date.now(), last = (seen.get(from) || []).filter((t) => now - t < 6e5); if (last.length >= 5) return no(429); if (seen.size > 5000) seen.clear(); seen.set(from, [...last, now]);
  const key = env.RESEND_API_KEY, to = env.CONTACT_TO; if (!key || !to) return no(503);
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: env.CONTACT_FROM || "Oddly Specific <onboarding@resend.dev>", to: [to], ...(/^\S+@\S+\.\S{2,}$/.test(reach) ? { reply_to: reach } : {}), subject: `${name} needs ${need || "something"}`, text: `Hi, I'm ${name}. I need ${need} and you can reach me at ${reach}.${more ? `\n\nAlso: ${more}` : ""}\n\nSent from the contact form.` }) });
    return r.ok ? say(true) : no(502);
  } catch { return no(502); }
}
