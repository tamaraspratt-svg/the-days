/* ---------- the live site: accounts, saving, guests, family links, paying ---------- */
//SHARED//
const LV = { on: {}, email: '', days: [], base: null, ver: 0, busy: 0, t: 0, path: location.pathname.replace(/^\/|\/$/g, ''), mode: 'own', lk: {}, ready: null };
{ const j = /^j\/([0-9a-f]{40})$/.exec(LV.path); if (j) { LV.mode = 'fam'; LV.tok = j[1]; } else if (/^[a-z0-9][a-z0-9-]{1,69}$/i.test(LV.path) && !hashOf('/' + LV.path) && LV.path != 'index.html') LV.mode = 'guest'; }
const LOCAL = ['gid', 'openg', 'ex', 'cid', 'pkg', 'ct', 'did', 'slug'], lv_cln = s => { const o = JSON.parse(JSON.stringify(s)); for (const k of LOCAL) delete o[k]; return o; };
const net = async (path, o = {}) => { let r; try { r = await fetch(path, { method: o.m || (o.b || o.raw ? 'POST' : 'GET'), headers: { 'x-days': '1', ...(o.type ? { 'content-type': o.type } : o.b ? { 'content-type': 'application/json' } : {}) }, body: o.raw || (o.b && JSON.stringify(o.b)) }); } catch { const e = new Error('We can’t reach the internet right now. What you’ve made is saved on this phone.'); e.off = 1; throw e; } const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || 'That didn’t work. Try once more.'); e.s = r.status; e.j = j; throw e; } return j; };
/* the address bar always shows the page's real address, so it can be shared, saved and found */
/* an article is one page, the same for everyone, however they got there */
const MAKE = /[?&]make/.test(location.search), artP = h => /^guide(s$|-)/.test(h) && !MAKE && pathOf(h);
const goto1 = () => { const A = artP(rt()); if (A) { location.replace(A); return; } if (LV.mode == 'own' && location.href == LV.at) return; go(); addr(); }, addr = () => {
  if (LV.mode != 'own') return; const h = rt() || 'home', p = pathOf(h), v = cur(), P = PAGES[v], want = p || '/' + location.search + '#' + h;
  shutB(); yearB(); giftB();
  if (location.pathname + (p ? '' : location.search) + location.hash != want) history.replaceState(null, '', want); LV.at = location.href;
  if (P) { if (v != 'work' || h == 'work') document.title = P[1]; $('mds').content = P[2]; } else if (v == 'home') document.title = 'The Days | Funeral planning help for families in Canada';
  $('cnl').href = location.origin + (p || '/'); $('ogt').content = document.title;
};
document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || LV.mode != 'own' || a.target || a.origin != location.origin || a.hash || e.metaKey || e.ctrlKey || e.shiftKey || e.button || !hashOf(a.pathname) || artP(hashOf(a.pathname))) return; e.preventDefault(); if (a.pathname != location.pathname || location.hash) history.pushState(null, '', a.pathname); LV.at = ''; goto1(); });
/* a tap on one of the plain pages that needs the app: finish it here */
const carry = () => { let o; try { o = JSON.parse(sessionStorage.carry || 'null'); sessionStorage.removeItem('carry'); } catch { } if (!o) return; for (const k in o.v) { const e = $(k); if (e && o.v[k] !== '') { if (e.type == 'checkbox') e.checked = o.v[k]; else e.value = o.v[k]; } } if (o.y) scrollTo(0, o.y); const e = o.f ? $(o.f) : o.ch ? $(o.ch) : document.querySelectorAll(o.q)[o.n]; if (o.f) e?.requestSubmit(); else if (o.ch) e?.dispatchEvent(new Event('change', { bubbles: true })); else e?.click(); };
const mineS = () => !S.ex && (S.a.name || S.a.known || S.mem.length), typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') || document.querySelector('dialog[open]');
const redraw = () => { if (!typing()) { const y = scrollY; try { V[cur()](); if (document.body.classList.contains('plan')) side(); } catch { } scrollTo(0, y); } };
const mk = async (path, blob) => (await net(path, { m: 'PUT', raw: blob, type: blob.type || 'image/jpeg' })).src;
/* pictures kept inside the plan move out to storage, and the plan keeps a link to them */
const lift = async () => {
  const L = [], go1 = (o, d) => { for (const k in o) { const v = o[k]; if (typeof v == 'string') { if (v.length > 200 && v.startsWith('data:')) L.push([o, k, v]); } else if (v && typeof v == 'object' && d < 6) go1(v, d + 1); } }; go1(S, 0);
  for (const [o, k, v] of L) { const b = await (await fetch(v)).blob(), src = await mk(LV.mode == 'fam' ? `/api/j/${LV.tok}/files` : `/api/days/${S.cid}/files/${'p-' + uid()}`, b); if (o[k] == v) o[k] = src; }
  return L.length;
};
const letters1 = () => { const L = [], put = (k, d, x, b) => { if (d) try { L.push({ k, at: iso(d), subject: x(), body: b() }); } catch { } }; if (S.em.stop) return L; for (const x of emL()) if (S.em[x[0]] !== 0) { let d; try { d = x[2](); } catch { } put(d && x[7] ? x[0] + String(d.getFullYear() % 100).padStart(2, '0') : x[0], d, x[3], () => emR(x[0])); } if (S.em.to != 'me' && S.a.date) for (const x of FML) put(x[0], x[1](), x[2], () => x[3]().join('\n')); return L; };
const push = async () => {
  if (LV.busy) { LV.again = 1; return; } if (LV.mode == 'guest' || (LV.mode == 'own' && !mineS())) return; LV.busy = 1; LV.again = 0; const who = S;
  try {
    if (LV.mode == 'own' && !S.cid) { const r = await net('/api/days', { b: { data: {} } }); who.cid = r.id; LV.base = {}; LV.ver = r.ver; keep0(); }
    if (await lift()) keep0();
    const snap = lv_cln(who), p = diff(LV.base || {}, snap); if (LV.mode == 'fam') delete p.d; const ml = LV.mode == 'own' && S.pkg ? JSON.stringify(letters1()) : '';
    if (Object.keys(p).length || ml != (LV.ml || '')) {
      const r = await net(LV.mode == 'fam' ? `/api/j/${LV.tok}/sync` : `/api/days/${who.cid}/sync`, { b: { ver: LV.ver, p, ...(LV.mode == 'own' ? { mail: letters1() } : {}) } });
      LV.ml = ml; if (S === who) { LV.ver = r.ver; LV.base = snap; if (LV.mode == 'own') meta(r); if (r.data) take(r); if (r.cut) toast(r.cut); keep0(); keepB(); } LV.bad = 0;
    }
  } catch (e) { LV.bad = (LV.bad || 0) + 1; if (LV.bad == 1) toast(e.off ? e.message : 'Not saved yet. We’ll keep trying.'); if (e.s == 404 && LV.mode == 'own') { delete who.cid; LV.base = null; } LV.again = 1; LV.t = setTimeout(push, Math.min(6e4, 4e3 * LV.bad)); LV.busy = 0; return; }
  LV.busy = 0; if (LV.again) LV.touch();
};
const BK = 'thedays_base', keepB = () => { if (LV.mode == 'own' && S.cid) try { localStorage[BK] = JSON.stringify({ cid: S.cid, ver: LV.ver, base: LV.base }); } catch { } };
LV.touch = () => { clearTimeout(LV.t); LV.t = setTimeout(push, 1100); };
const meta = r => { S.pkg = r.pkg || ''; S.slug = r.live ? r.slug : ''; if ('until' in r) { LV.until = r.until || 0; LV.yr = r.yr || 0; LV.shut = S.pkg && r.until && r.until < Date.now() ? 1 : 0; shutB(); } };
/* the first 14 months, and the year after that if they want it */
const longD = t => new Date(t).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' }), soonS = () => LV.until && LV.until - Date.now() < 45 * 864e5;
const SHB = document.createElement('div'); SHB.id = 'shb'; SHB.hidden = true; document.querySelector('main').prepend(SHB);
const shutB = () => { const v = cur(), own = LV.mode == 'own' && !S.ex && S.pkg && (LV.shut || soonS()) && !PAGES[v] && !['home', 'read', 'buy', 'remember', 'start'].includes(v), fam = LV.mode == 'fam' && LV.shut; SHB.hidden = !own && !fam; SHB.className = 'w'; SHB.innerHTML = fam ? '<p class="note" style="max-width:none;margin:22px 0 0">Adding photos and stories is closed right now. You can still visit the page and light a candle.</p>' : own ? `<p class="note" style="max-width:none;margin:22px 0 0">${LV.shut ? `${first() == 'them' ? 'Their' : first() + '’s'} page is up for anyone to visit. Adding and changing is closed.` : `You can add and change things until ${longD(LV.until)}. The page stays up after that.`} <a href="#buy">${LV.shut ? 'Open it for a year, $39' : 'Keep it open for a year, $39'}</a></p>` : ''; };
const yearB = () => { if (cur() != 'buy' || S.ex || !S.pkg || !LV.until || $('yrb')) return; const near = LV.shut || LV.until - Date.now() < 75 * 864e5; $('byb').insertAdjacentHTML('beforeend', `<div id="yrb" class="let" style="max-width:640px;margin-top:44px"><h3 style="margin-top:0">${LV.shut ? 'Open it for another year' : `Open for changes until ${longD(LV.until)}`}</h3><p>Their page stays up either way. People can visit, light a candle and download what’s there.</p>${near ? `<p style="margin-top:10px">For $39, you can add photos and stories, change anything, and get reminders on their birthday, the anniversary and any dates you’ve added, for one more year${LV.shut ? '' : ' after that'}. It doesn’t renew by itself.</p><button class="b${LV.shut ? '' : ' q'}" data-a="yr" style="margin-top:16px">Add a year, $39</button>` : '<p style="margin-top:10px">We’ll write to you before then. After that, it’s $39 a year if you’d like to keep adding.</p>'}</div>`); };
/* a gift code: kept until it's used, and always asked for on the packages page */
const gfc = v => { try { if (v === '') localStorage.removeItem('gfc'); else if (v) localStorage.gfc = v; return localStorage.gfc || ''; } catch { return ''; } };
const giftB = () => {
  const g = $('gvb'); if (g) { g.hidden = !LV.on.pay; $('gvso').hidden = !!LV.on.pay; }
  if (gfc() && LV.mode == 'own' && !S.ex && mineS() && SHB.hidden && !['buy', 'home', 'start', 'read'].includes(cur()) && !PAGES[cur()]) { SHB.hidden = false; SHB.className = 'w'; SHB.innerHTML = '<p class="note" style="max-width:none;margin:22px 0 0">Your gift is ready to open. <a href="#buy">Open it</a></p>'; }
  if (cur() != 'buy' || S.ex || !mineS() || !LV.on.pay || bs.ok || S.pkg == 'story') { if ($('gfb')) $('gfb').hidden = true; return; }
  if (!$('gfb')) $('byb').insertAdjacentHTML('afterend', '<form id="gfb" class="let" style="max-width:640px;margin-top:44px"><h3 style="margin-top:0">Were you given this?</h3><p>Type the code from your gift card.</p><label style="margin-top:14px">Gift code<input id="gfb-c" maxlength="20" autocomplete="off" autocapitalize="characters" placeholder="DAYS-XXXX-XXXX"></label><button class="b" style="margin-top:14px">Open my gift</button><p class="s" id="gfb-m" role="status" style="margin-top:10px"></p></form>');
  $('gfb').hidden = false; if (gfc() && !$('gfb-c').value) $('gfb-c').value = gfc();
};
document.addEventListener('submit', async e => {
  if (e.target.id == 'gfb') { e.preventDefault(); const b = e.target.querySelector('.b'), m = $('gfb-m'), c = $('gfb-c').value.trim(); if (!c) { m.textContent = 'Type the code first.'; return; } b.disabled = true; m.textContent = 'One moment…';
    try { if (!await need('Save your place first', 'Then your gift is safe, and you can come back to it from any phone.')) { m.textContent = ''; b.disabled = false; return; } await push(); const r = await net(`/api/days/${S.cid}/gift`, { b: { code: c } }); gfc(''); meta(r); keep0(); bs.k = r.pkg; bs.ok = 1; bs.g = 1; $('gfb-c').value = ''; m.textContent = ''; LV.at = ''; goto1(); scrollTo(0, 0); toast(r.from ? `Your gift from ${r.from} is open` : 'Your gift is open'); } catch (x) { if (x.s == 409 || x.s == 410) gfc(''); m.textContent = x.message; } b.disabled = false; }
  if (e.target.id == 'gvb') { e.preventDefault(); const b = e.target.querySelector('.b'), m = $('gvbm'); b.disabled = true; m.textContent = 'One moment…'; try { const r = await net('/api/gift', { b: { pkg: gv.p, email: $('gvb-e').value.trim(), who: $('gv-t').value.trim(), from: $('gv-f').value.trim() } }); location.href = r.url; } catch (x) { m.textContent = x.message; b.disabled = false; } }
});
const full = o => { const b = blank(); for (const k in o) if (o[k] == null && b[k] != null) delete o[k]; return { ...b, ...o }; };
/* someone else's changes come in, and anything you were halfway through stays yours */
const take = r => { const mine1 = diff(LV.base || {}, lv_cln(S)), keepL = Object.fromEntries(LOCAL.map(k => [k, S[k]])); const n = full(apply(mine1, r.data)); LV.base = lv_cln(full(r.data)); LV.ver = r.ver; for (const k in S) delete S[k]; Object.assign(S, n); for (const k of LOCAL) if (keepL[k] !== undefined) S[k] = keepL[k]; S.ex = 0; redraw(); };
const pull = async () => {
  if (LV.busy || document.hidden || LV.mode == 'guest' || !LV.base) return;
  try { const r = await net(LV.mode == 'fam' ? `/api/j/${LV.tok}?since=${LV.ver}` : `/api/days/${S.cid}?since=${LV.ver}`); if (LV.mode == 'own') meta(r); if (r.data) { take(r); keep0(); } if (LV.mode == 'own') await guests(); } catch { }
};
const guests = async () => { if (!S.cid || S.ex) return; const { items } = await net(`/api/days/${S.cid}/guest`); if (!items.length) return; for (const g of items) { if (g.kind == 'story') { if (!S.wait.some(x => x.id == g.id)) S.wait.push({ id: g.id, t: g.t, f: g.f, s: 3, ...(g.h ? { h: 1 } : {}), ...(g.src ? { src: g.src } : {}), ...(g.vs ? { vid: 1, vs: g.vs } : {}) }); } else if (g.kind == 'hold') { if (!S.wait.some(x => x.id == g.id)) S.wait.push({ id: g.id, t: g.t || '', f: g.n, s: 3, h: 1, tr: g.k, d: g.d }); } else if (g.kind == 'tr') { if (!S.tr.some(x => x.id == g.id)) S.tr.push({ id: g.id, k: g.k, n: g.n, t: g.t, d: g.d }); } else if (!S.rs.some(x => x.id == g.id)) S.rs.push({ id: g.id, n: g.n, c: g.c }); } keep0(); clearTimeout(LV.t); await push(); if (!LV.bad) await net(`/api/days/${S.cid}/guest`, { b: { got: items.map(x => x.id) } }); redraw(); const n = items.filter(x => x.kind == 'story' && !x.h).length; if (n) toast(`${n} new ${n > 1 ? 'things' : 'thing'} from family and friends`); };

/* ---------- signing in, with a code instead of a password ---------- */
const DLG = document.createElement('dialog'); DLG.id = 'cld'; DLG.innerHTML = '<style>#cld{border:0;padding:0;max-width:440px;width:calc(100vw - 32px);background:var(--paper);box-shadow:0 20px 60px #0004}#cld::backdrop{background:#1b1814b3}#cld form{padding:clamp(24px,5vw,38px)}#cld h3{margin:0 0 8px;font-size:32px}#cld input{font-size:20px;width:100%}#cld .cd{letter-spacing:.35em;font-size:28px;text-align:center}</style><form id="cldf"></form>'; document.body.append(DLG);
let cd = {}; const cdV = () => { $('cldf').innerHTML = cd.e ? `<h3>Check your email</h3><p>We sent a 6-digit code to ${esc(cd.e)}.</p><label style="margin-top:16px">The code<input class="cd" id="cd-c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label><button class="b" style="margin-top:16px;width:100%">Continue</button><p class="s" id="cd-m" role="alert" style="margin-top:12px"></p><div class="row"><button type="button" class="t" data-a="cdb">Use a different email</button><button type="button" class="t" data-a="cdx">Not now</button></div>` : `<h3>${esc(cd.h || 'Save your place')}</h3><p>${esc(cd.p || 'We’ll send you a code. There’s no password to remember, and you can come back from any phone.')}</p><label style="margin-top:16px">Your email<input id="cd-e" type="email" autocomplete="email" maxlength="120" required value="${esc(cd.v || '')}"></label><button class="b" style="margin-top:16px;width:100%">Send my code</button><p class="s" id="cd-m" role="alert" style="margin-top:12px"></p><button type="button" class="t" data-a="cdx">Not now</button>`; setTimeout(() => ($('cd-c') || $('cd-e'))?.focus()); };
const need = (h, p, v) => LV.email ? Promise.resolve(1) : new Promise(res => { cd = { h, p, v, res }; cdV(); DLG.showModal(); if (v) $('cldf').requestSubmit(); });
DLG.addEventListener('close', () => { cd.res?.(LV.email ? 1 : 0); cd = {}; });
$('cldf').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.target.querySelector('.b'), m = $('cd-m'); b.disabled = true; m.textContent = 'One moment…';
  try {
    if (!cd.e) { const v = $('cd-e').value.trim(); await net('/api/code', { b: { email: v } }); cd.e = v; cdV(); return; }
    clearTimeout(LV.t); if (LV.mode == 'own' && mineS()) await push(); await net('/api/enter', { b: { email: cd.e, code: $('cd-c').value } }); LV.email = cd.e.toLowerCase(); await load(); DLG.close(); if (LV.mode == 'guest') { location.reload(); return; } go();
  } catch (x) { if ($('cd-m')) $('cd-m').textContent = x.message; } b.disabled = false;
});
/* ---------- opening what's saved ---------- */
const load = async () => {
  const me = await net('/api/me'); LV.on = me.on; LV.tax = me.tax; LV.email = me.email; LV.days = me.days; if (LV.mode != 'own') return;
  const known = new Map([S, ...parked()].filter(o => o.cid).map(o => [o.cid, o])), P = parked().filter(o => !o.cid || me.days.some(d => d.id == o.cid));
  for (const d of me.days) { if (S.cid == d.id) { let k = null; try { k = JSON.parse(localStorage[BK]); } catch { } if (LV.base) { meta(d); } else if (k?.cid == d.id && k.base) { LV.base = k.base; LV.ver = k.ver; meta(d); } else { const r = await net('/api/days/' + d.id), L = Object.fromEntries(LOCAL.map(q => [q, S[q]])), n = full(r.data); LV.base = lv_cln(n); LV.ver = r.ver; for (const q in S) delete S[q]; Object.assign(S, n, L, { ex: 0 }); meta(r); keepB(); } }
    else if (!known.has(d.id)) { const r = await net('/api/days/' + d.id), o = full({ ...r.data, cid: d.id, did: d.id, pkg: r.pkg, slug: r.live ? r.slug : '', ex: 0 }); if (S.ex) { for (const k in S) delete S[k]; Object.assign(S, o); LV.base = lv_cln(o); LV.ver = r.ver; keepB(); } else P.push(o); } }
  parkS(P); keep0();
};
/* ---------- what a visitor sees ---------- */
const guestOpen = async () => {
  try { const v = await net('/api/p/' + LV.path); S = full({ ...v, ex: 0, rs: [], fam: [] }); if (v.snd) S.snd = v.snd; LV.pub = 1; location.hash = 'remember'; go(); if (v.shut) { const c = () => { document.querySelectorAll('#rmv [data-a="rgo"][data-v="r-sto"]').forEach(x => { if (/share/i.test(x.textContent)) x.hidden = true; }); const f = $('pgf'); if (f && !f.hidden) { f.hidden = true; f.insertAdjacentHTML('beforebegin', '<p class="s" style="text-align:center;margin-top:34px">New photos and stories are closed for now. You can still light a candle.</p>'); } }; c(); new MutationObserver(c).observe($('rmv'), { childList: true, subtree: true }); } }
  catch (e) { S = blank(); LV.pub = 1; location.hash = 'remember'; go(); $('rmv').innerHTML = `<section class="rin" style="padding:16vh 22px;text-align:center"><h2>${e.s == 403 ? `${esc(e.j?.name || 'This page')} is just for family` : e.s == 404 ? 'We couldn’t find that page' : 'We couldn’t open the page'}</h2><p style="margin:14px auto 24px;max-width:44ch">${e.s == 403 ? 'If the family added your email, use it here and we’ll let you in.' : e.s == 404 ? 'Check the spelling, or ask whoever sent it to you.' : esc(e.message)}</p>${e.s == 403 ? '<button class="b" data-a="cdo">Use my email</button>' : '<a class="b" href="/">Go to The Days</a>'}</section>`; }
};
const famOpen = async () => {
  try { const v = await net('/api/j/' + LV.tok); S = full({ ...v.data, ex: 0 }); S.gid = v.pid; S.slug = v.slug; LV.base = lv_cln(S); LV.ver = v.ver; LV.shut = v.shut; setTimeout(shutB, 0); const p = S.fam.find(x => x.id == v.pid); location.hash = p.st == 'yes' ? 'guest' : 'join'; go(); }
  catch (e) { S = blank(); location.hash = 'home'; go(); toast(e.message); }
};
const gAdd = b => net(`/api/p/${LV.path}/add`, { b });
$('rmv').addEventListener('submit', async e => {
  if (LV.mode != 'guest') return; e.preventDefault(); e.stopImmediatePropagation(); const f = e.target, b = f.querySelector('button.b,button.q'); b.disabled = true;
  try {
    if (f.id == 'trf') { const n = $('tr-n').value.trim(), t = $('tr-t').value.trim(), d = new Date().toLocaleDateString('en-CA', { month: 'long', day: 'numeric' }); const r = await gAdd({ kind: 'tr', k: trk, n, t, d }); if (r.held) { f.reset(); toast('Thank you. The family will see it first'); } else { S.tr.push({ k: trk, n, t, d }); remember2('.rlg'); toast(trk == 'candle' ? 'Your candle’s lit' : 'Thank you. It’s on the page'); } }
    else if (f.id == 'pgr') { await gAdd({ kind: 'rs', n: $('rs-n').value, c: $('rs-c').value }); f.innerHTML = '<p>Thank you. The family can see you’re coming.</p>'; }
    else if (f.id == 'pgf') { const t = $('pg-t').value.trim(), n = $('pg-n').value.trim(); if (!t) { toast('Add a few words first, or choose photos'); b.disabled = false; return; } await gAdd({ kind: 'story', t, n }); f.reset(); toast('Sent. The family will see it first'); }
  } catch (x) { toast(x.message); } b.disabled = false;
}, true);
$('rmv').addEventListener('change', async e => {
  if (LV.mode != 'guest' || e.target.id != 'pg-p') return; e.stopImmediatePropagation(); const n = $('pg-n').value.trim(), L = [...e.target.files].slice(0, 40); if (!n) { toast('Add your name first, so the family knows who it’s from'); e.target.value = ''; return; } let ok = 0, shots = 0;
  for (const f of L) { toast(`Sending ${ok + 1} of ${L.length}…`); try { const v = f.type.startsWith('video'), send = async b => (await net(`/api/p/${LV.path}/photo`, { raw: b, type: b.type })).src; if (v) { const g = await grabV(f); if (g.d > 125) { toast('That clip is over two minutes. Trim it to the best part, then try again'); break; } const src = await send(await (await fetch(g.src)).blob()); await gAdd({ kind: 'story', n, t: '', src, vs: await send(f) }); } else await gAdd({ kind: 'story', n, t: '', src: await send(await small(f, 3600)) }); if (/screen.?(shot|capture)/i.test(f.name || '')) shots++; ok++; } catch (x) { if (x.s) { toast(x.message); break; } } }
  e.target.value = ''; if (ok) toast(shots ? `${ok} sent. ${shots > 1 ? 'Some look' : 'One looks'} like a screenshot, so send the original too if you have it` : `${ok} sent to the family. Thank you`);
}, true);
const small = async (f, max) => { try { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); } catch { return f; } };
/* the full-size copy goes up quietly, so printing works from any device */
LV.orig = async (id, f) => { if (LV.mode != 'own' || S.ex || !f?.type || f.size > 95e6) return; try { for (let i = 0; i < 40 && !S.cid; i++) await new Promise(r => setTimeout(r, 500)); if (S.cid) await mk(`/api/days/${S.cid}/files/o-${id}`, f); } catch (e) { if (e.s) toast(e.message); } };
/* their song goes up once, so the video can be made from any phone in the family. Nobody outside can open it */
sgUp = async f => { if (LV.mode == 'own') { if (S.ex) return ''; for (let i = 0; i < 40 && !S.cid; i++) await new Promise(r => setTimeout(r, 500)); return S.cid ? (await mk(`/api/days/${S.cid}/files/song`, f)) + '?v=' + Date.now().toString(36) : ''; } return LV.mode == 'fam' ? mk(`/api/j/${LV.tok}/files`, f) : ''; };
LV.get = async id => { if (LV.mode == 'guest' || !S.cid || S.ex) return null; try { const m = [...S.mem, ...S.wait].find(x => x.id == id), r = await fetch(m?.vs || `/f/${S.cid}/o-${id}`); return r.ok ? await r.blob() : null; } catch { return null; } };
/* the family's links */
const famL = async (p, send1) => { if (!await need('Save your place first', 'Then your family knows the link really came from you.')) return ''; await push(); const r = await net(`/api/days/${S.cid}/link`, { b: { pid: p.id, ...(send1 ? { send: 1, text: invT(p).replace(/ ?Accept here: .*$/s, '').trim() } : {}) } }); LV.lk[p.id] = r.url; return r.url; };
sendPlan = async (to, text) => { try { if (!await need('Save your place first', 'Then they know it really came from you.')) return 'Save your place with an email first.'; await push(); await net(`/api/days/${S.cid}/plan`, { b: { to, text } }); return ''; } catch (e) { return e.message; } };
sendPost = async (name, addr) => { try { await push(); await net(`/api/days/${S.cid}/post`, { b: { name, addr } }); return true; } catch (e) { toast(e.message); return false; } };
Object.assign(D, {
  cdx: () => DLG.close(), cdb: () => { cd.v = cd.e; cd.e = ''; cdV(); }, cdo: () => need('Is that you?', 'Use the email the family has for you.'),
  fcsv: async () => { if (await need('Save your place first', 'Then your family knows the code really came from you.')) family(); },
  out: async () => { try { await push(); await net('/api/leave', { b: {} }); } catch { } try { localStorage.removeItem(KEY); localStorage.removeItem(DKEY); indexedDB.deleteDatabase('thedays'); } catch { } location.href = '/'; },
  ctk: async () => { const v = $('ct-e').value.trim(); if (await need('Save your place', '', v)) hello(); },
  pay: async (_, b) => { if (!LV.on.pay) return toast('Payments aren’t open yet. Nothing was charged'); if (!await need('Save your place first', 'So you never lose what you’ve paid for. We’ll send you a code.')) return; b.disabled = true; try { await push(); sessionStorage.bs = JSON.stringify(bs); location.href = (await net(`/api/days/${S.cid}/pay`, { b: { pkg: bs.k } })).url; } catch (e) { toast(e.message); b.disabled = false; } },
  yr: async (_, b) => { if (!LV.on.pay) return toast('Payments aren’t open yet. Nothing was charged'); if (!await need('Save your place first', 'So you never lose what you’ve paid for. We’ll send you a code.')) return; b.disabled = true; try { await push(); location.href = (await net(`/api/days/${S.cid}/pay`, { b: { pkg: 'year' } })).url; } catch (e) { toast(e.message); b.disabled = false; } },
  ivsend: async (d, b) => { const p = S.fam.find(x => x.id == d.id); b.disabled = true; try { if (await famL(p, 1)) { p.st = 'inv'; keep(); family(); side(); toast(`Sent to ${p.n}`); } } catch (e) { toast(e.message); } b.disabled = false; },
  ivlk: async (d, b) => { const p = S.fam.find(x => x.id == d.id); b.disabled = true; try { if (await famL(p)) { if (p.st != 'yes') p.st = 'inv'; keep(); family(); } } catch (e) { toast(e.message); } b.disabled = false; },
  jy: async d => { try { await net(`/api/j/${LV.tok}/sync`, { b: { ver: LV.ver, p: {}, joined: 1 } }); } catch { } const p = S.fam.find(x => x.id == d.id); p.st = 'yes'; location.hash = 'guest'; }, jn: () => { toast('That’s all right. Your link will still work later'); },
  svp: () => need('Save your place').then(() => days()), rep: async () => { const t = prompt('What’s wrong with this page? We look at these first, within one business day.'); if (t) try { await net(`/api/p/${LV.path}/report`, { b: { text: t } }); toast('Thank you. We’ll look at it, and write back if you’ve left your email'); } catch (e) { toast(e.message); } },
  trx: d => { S.tr = S.tr.filter(t => t.id != d.id); keep(); remember2('.rlg'); toast('Taken off the page'); },
  pgl: async () => { if (!S.slug) return toast('Their link isn’t ready yet. Try again in a moment'); copy(`We’ve made a page for ${first()}. If you have a photo or a story, please add it here. One line is plenty.\n\n${location.origin}/${S.slug}`, 'Copied, with the link'); },
  wipe: async (_, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete everything for good'; return; } try { if (S.cid) await net('/api/days/' + S.cid, { m: 'DELETE' }); clearTimeout(LV.t); const L = parked(); S = blank(); if (L.length) { S = full(L.shift()); parkS(L); } LV.base = null; keep0(); location.href = '/'; } catch (e) { toast(e.message); } },
});
const swapTo = o => { clearTimeout(LV.t); push(); const r = swap0(o); if (r) { LV.base = null; LV.ver = 0; S.did ??= S.cid; if (S.cid) load().then(() => { redraw(); }).catch(() => { }); } return r; };
const nwS = $('nw'); nwS.addEventListener('submit', async () => { const t = $('nw-t').value.trim(), w = [$('nw-d0').value ? nice(day($('nw-d0').value)) : '', $('nw-h').value, $('nw-w').value.trim()].filter(Boolean).join(', '), to = $('nw-to').value; if (!t) return; setTimeout(async () => { try { await push(); const r = await net(`/api/days/${S.cid}/bulletin`, { b: { text: w ? `${t}\n\n${w}` : t, to } }); toast(r.sent ? `Posted, and emailed to ${r.sent}` : 'Posted. Nobody has an email and a link yet'); } catch (e) { toast('Posted. ' + e.message); } }, 50); }, true);
/* the organizer ticks "Email everyone" in the chat */
document.addEventListener('submit', e => { if (e.target.id != 'bcf' || LV.mode != 'own' || S.ex || !$('bcu')?.checked) return; const t = $('bct').value.trim(); if (!t) return; setTimeout(async () => { try { await push(); const r = await net(`/api/days/${S.cid}/bulletin`, { b: { text: t.replace(/@/g, ''), to: 'all' } }); toast(r.sent ? `Posted, and emailed to ${r.sent}` : 'Posted. Nobody has an email and a link yet'); } catch (x) { toast('Posted. ' + x.message); } }, 50); }, true);
$('stq').addEventListener('submit', async e => { e.preventDefault(); e.stopImmediatePropagation(); const b = e.target.querySelector('.b'); b.disabled = true; try { const r = await net('/api/ask', { b: { text: $('st-t').value, contact: $('st-c').value, name: $('st-n').value, topic: $('st-k').value, page: location.href.slice(0, 80) } }); e.target.reset(); $('st-m').innerHTML = r.sent ? 'Thank you. We have your message, and we’ll write back today.' : 'That didn’t go through. Please write to us at <a href="mailto:hello@withlovethedays.com">hello@withlovethedays.com</a>.';  } catch (x) { $('st-m').textContent = x.message; } b.disabled = false; }, true);
/* joining with the family code, for real */
fjN = (k, b) => k == 'send' ? net('/api/code', { b: { email: b.email, fam: 1 } }) : net('/api/fam/' + k, { b });
fjGo = async r => { if (r.own) { if (await need('Welcome back', 'You’re organizing this page. We’ll send you a code to open it.', r.own)) { location.hash = 'plan'; } } else location.href = r.url; };
fcC = ''; fcG = async n => { if (S.ex) return 'K7MP4QXR'; if (!S.cid || !LV.email) return ''; return (await net(`/api/days/${S.cid}/fcode`, n ? { b: {} } : undefined)).code; };
const fcV0 = fcV; fcV = () => { if (!S.ex && !LV.email && $('fcb')) { $('fcb').innerHTML = '<h3 style="margin-top:0">Your family code</h3><p>Save your place with your email first. Then we’ll make a code your family can use to join.</p><button class="b" data-a="fcsv" style="margin-top:16px">Save my place</button>'; return; } fcV0(); };
nearF = async (c, place) => net('/api/near', { b: { c, place } });
shopF = async place => { if (!await need('Save your place first', 'Then we’ll find shops near you, and keep them here.')) throw 0; return (await net('/api/shops', { b: { place } })).shops; };
ask = async (p, o) => { if (!await need('Save your place first', 'Then we’ll write the first draft, and it’ll be here when you come back.')) throw 0; try { return await net('/api/write', { b: { prompt: String(p), k: o?.k || '' } }); } catch (e) { toast(e.message); throw e; } };
/* some answers come back as a list. Take the part between the first and last bracket, whatever is wrapped around it */
ask.json = async (p, o) => { const t = (await ask(p, o)).text, i = t.search(/[[{]/), j = Math.max(t.lastIndexOf(']'), t.lastIndexOf('}')); return JSON.parse(t.slice(i, j + 1)); };
npF = async place => { if (!await need('Save your place first', 'Then we’ll find your newspapers, and keep them here.')) throw 0; return (await net('/api/papers', { b: { place } })).papers; };
dl = { save: async o => { const b = o.data instanceof Blob ? o.data : new Blob([o.data]), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = o.filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return {}; } };
LV.ready = (async () => {
  if (LV.mode == 'guest') return guestOpen(); if (LV.mode == 'fam') { try { await net('/api/me').then(m => { LV.on = m.on; }); } catch { } return famOpen(); }
  const cs = new URLSearchParams(location.search).get('paid'); try { await load(); } catch { return; }
  if (cs) { history.replaceState(null, '', '/#buy'); try { bs = JSON.parse(sessionStorage.bs || '{}'); } catch { } for (const d of [S.cid, ...LV.days.map(x => x.id)].filter(Boolean)) try { const r = await net(`/api/days/${d}/paid`, { b: { cs } }); if (d == S.cid && r.pkg) { meta(r); if (r.year) toast(`Thank you. It’s open until ${longD(LV.until)}`); else bs.ok = 1; keep0(); break; } } catch { } }
  const gc = new URLSearchParams(location.search).get('gift'), gk = new URLSearchParams(location.search).get('code');
  if (gc) { history.replaceState(null, '', '/#give'); try { const g = await net('/api/gift/paid', { b: { cs: gc } }); Object.assign(gv, { p: g.pkg, code: g.code, t: g.who, f: g.from }); } catch (x) { toast(x.message); } }
  if (gk) { gfc(gk.slice(0, 20)); history.replaceState(null, '', '/#' + (S.ex || !mineS() ? 'start' : 'buy')); toast('Your gift is ready. Tell us their name to begin'); }
  if (new URLSearchParams(location.search).has('in')) { const h = location.hash; history.replaceState(null, '', '/' + h); if (!LV.email) need('Welcome back', 'Type the address our email came to, and we’ll send you a code.').then(k => { if (k && h) { location.hash = h; } }); }
  LV.at = ''; goto1(); carry(); if (S.cid) guests().catch(() => { }); if (mineS()) LV.touch();
})();
setInterval(pull, 4e4); setInterval(() => { if (['guest', 'news'].includes(cur())) pull(); }, 1e4); document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(LV.t); push(); } else pull(); }); addEventListener('online', () => push());
