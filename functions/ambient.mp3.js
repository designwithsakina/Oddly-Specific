/**
 * The background sound, in pieces. iPhones only play sound that a host can hand over piece by piece, and plain files on Cloudflare Pages always come whole.
 * (The films do not need this: the site fetches those whole and keeps them. See lib/films.ts.)
 */
export async function onRequestGet({ request, env }) {
  const whole = await env.ASSETS.fetch(new Request(new URL("/ambient.mp3", request.url))), ask = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
  if (!whole.ok || !ask || (!ask[1] && !ask[2])) return whole;
  const all = await whole.arrayBuffer(), n = all.byteLength, a = ask[1] ? Number(ask[1]) : Math.max(0, n - Number(ask[2])), z = ask[1] && ask[2] ? Math.min(Number(ask[2]), n - 1) : n - 1;
  const head = { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=86400" };
  if (a > z || a >= n) return new Response(null, { status: 416, headers: { ...head, "Content-Range": `bytes */${n}` } });
  return new Response(all.slice(a, z + 1), { status: 206, headers: { ...head, "Content-Range": `bytes ${a}-${z}/${n}`, "Content-Length": String(z - a + 1) } });
}
