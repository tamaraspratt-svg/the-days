// A stand-in for Cloudflare, so everything can be tried without any accounts. Email, Stripe and writing are faked here only.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { DatabaseSync } from 'node:sqlite'; import crypto from 'node:crypto';
import worker, { post } from '../src/worker.js';
const db = new DatabaseSync(':memory:'), st = (q, a = []) => ({ bind: (...b) => st(q, b), first: async () => db.prepare(q).get(...a) ?? null, all: async () => ({ results: db.prepare(q).all(...a) }), run: async () => { const p = db.prepare(q); if (/RETURNING/.test(q)) { p.all(...a); return { meta: { changes: 1 } }; } return { meta: { changes: Number(p.run(...a).changes) } }; } });
const DB = { prepare: q => st(q), batch: async L => { const o = []; db.exec('BEGIN'); try { for (const s of L) o.push(await s.run()); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } return o; } };
const R = new Map(), FILES = { put: async (k, b, o) => { R.set(k, Buffer.from(await new Response(b).arrayBuffer())); }, get: async (k, o) => { let b = R.get(k); if (!b) return null; if (o?.range) b = b.subarray(o.range.offset, o.range.offset + o.range.length); return { body: b }; }, delete: async k => { R.delete(k); } };
const pub = new URL('../public/', import.meta.url).pathname, T = { '.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.svg': 'image/svg+xml' };
const ASSETS = { fetch: async r => { let f = path.join(pub, decodeURIComponent(new URL(r.url).pathname)); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html'; if (!f.startsWith(pub) || !fs.existsSync(f)) return new Response('no', { status: 404 }); return new Response(fs.readFileSync(f), { headers: { 'content-type': T[path.extname(f)] || 'application/octet-stream' } }); } };
export const mail = [], sess = {}; const real = globalThis.fetch, PORT = +(process.env.PORT || 8787), HK = 'whsec_test';
globalThis.fetch = async (u, o = {}) => {
  u = String(u); const j = (x, s = 200) => new Response(JSON.stringify(x), { status: s });
  if (u.startsWith('https://api.resend.com')) { mail.push(JSON.parse(o.body)); return j({ id: 'x' }); }
  if (u.startsWith('https://api.anthropic.com') && /"web_search"/.test(o.body)) return j({ content: [{ type: 'text', text: 'Here you go. {"shops":[{"n":"Camrose Print Co","t":"Camrose","p":"780-555-0100","e":"Hello@camroseprint.test","u":"https://camroseprint.test/","s":"https://camroseprint.test/contact"},{"n":"Made Up Press","t":"Camrose","p":"","e":"guess@madeup.test","u":"https://madeup.test/","s":""}]}' }] });
  if (u.startsWith('https://places.googleapis.com')) { const q = JSON.parse(o.body).textQuery.split(' near')[0]; return j({ places: [1, 2, 3].map(i => ({ displayName: { text: `Example ${q} ${i}` }, shortFormattedAddress: `${i}00 Main St, Camrose`, nationalPhoneNumber: `(780) 555-010${i}`, websiteUri: `https://example.com/${i}`, googleMapsUri: `https://maps.google.com/?cid=${i}`, rating: 4.9 - i / 5, userRatingCount: i * 37, businessStatus: 'OPERATIONAL' })).concat({ displayName: { text: 'Closed place' }, googleMapsUri: 'https://maps.google.com/?cid=9', businessStatus: 'CLOSED_PERMANENTLY' }) }); }
  if (u.startsWith('https://camroseprint.test')) return new Response('<a href="mailto:hello@camroseprint.test">Email</a>'); if (u.startsWith('https://madeup.test')) return new Response('<p>Call us</p>');
  if (u.startsWith('https://api.anthropic.com')) return j({ content: [{ type: 'text', text: 'Margaret Anne Doyle died at home in Camrose. She will be missed by everyone who sat at her table.' }] });
  if (u.startsWith('https://api.stripe.com/v1/checkout/sessions')) { if (o.method == 'POST') { const f = Object.fromEntries(new URLSearchParams(o.body)), id = 'cs_test' + Object.keys(sess).length; sess[id] = { id, payment_status: 'unpaid', payment_intent: 'pi_' + id, amount_total: +f['line_items[0][price_data][unit_amount]'], metadata: { app: f['metadata[app]'], day: f['metadata[day]'], pkg: f['metadata[pkg]'] }, ok: f.success_url }; return j({ id, url: `http://localhost:${PORT}/__pay/${id}` }); } return j(sess[u.split('/').at(-1)]); }
  return real(u, o);
};
export const env = { DB, FILES, ASSETS, RESEND_KEY: 'x', FROM: 'The Days <hello@example.com>', STRIPE_KEY: 'x', STRIPE_WEBHOOK: HK, ANTHROPIC_KEY: 'x', GOOGLE_KEY: 'x', HELP_TO: 'help@example.com', SITE: `http://localhost:${PORT}` };
http.createServer(async (q, s) => {
  const B = []; for await (const c of q) B.push(c); const b = Buffer.concat(B), u = `http://localhost:${PORT}${q.url}`;
  if (q.url == '/__mail') return s.end(JSON.stringify(mail)); if (q.url == '/__db') return s.end(JSON.stringify(Object.fromEntries(['days', 'files', 'mail', 'orders', 'msgs', 'guest', 'users', 'members'].map(t => [t, db.prepare(`SELECT * FROM ${t}`).all()]))));
  if (q.url.startsWith('/__post')) { return s.end(String(await post(env, +q.url.at(-1)))); }
  if (q.url.startsWith('/__sql')) { db.exec(decodeURIComponent(q.url.split('?')[1])); return s.end('ok'); }
  if (q.url.startsWith('/__pay/')) { const c = sess[q.url.split('/').at(-1)]; c.payment_status = 'paid'; s.writeHead(302, { location: c.ok.replace('{CHECKOUT_SESSION_ID}', c.id) }); return s.end(); }
  const r = await worker.fetch(new Request(u, { method: q.method, headers: { ...q.headers, 'cf-connecting-ip': q.headers['x-ip'] || '1.1.1.1' }, body: ['GET', 'HEAD'].includes(q.method) ? undefined : b }), env), h = {}; r.headers.forEach((v, k) => { if (k != 'set-cookie' && k != 'strict-transport-security') h[k] = v; }); const c = r.headers.getSetCookie(); if (c.length) h['set-cookie'] = c;
  s.writeHead(r.status, h); s.end(Buffer.from(await r.arrayBuffer()));
}).listen(PORT, () => console.log('ready on', PORT));
