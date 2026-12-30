// Small changes instead of whole copies, so two people can work on the same day without wiping each other out.
export const isO = v => v && typeof v == 'object' && !Array.isArray(v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const BAD = new Set(['__proto__', 'constructor', 'prototype']);
const idList = v => Array.isArray(v) && v.length > 0 && v.every(x => isO(x) && x.id != null);
export function diff(base, mine, depth = 0) {
  const p = {};
  for (const k of new Set([...Object.keys(base || {}), ...Object.keys(mine || {})])) {
    if (BAD.has(k)) continue;
    const a = base?.[k], b = mine?.[k];
    if (same(a, b)) continue;
    if (b === undefined) { (p.d ??= []).push(k); continue; }
    if (isO(a) && isO(b) && depth < 3) { const q = diff(a, b, depth + 1); if (Object.keys(q).length) (p.o ??= {})[k] = q; continue; }
    if (Array.isArray(a) && Array.isArray(b) && (idList(a) || idList(b)) && (idList(a) || !a.length) && (idList(b) || !b.length)) {
      const A = new Map(a.map(x => [x.id, x])), B = new Set(b.map(x => x.id)), up = b.filter(x => !A.has(x.id) || !same(A.get(x.id), x)), rm = a.filter(x => !B.has(x.id)).map(x => x.id), l = {};
      if (up.length) l.up = up; if (rm.length) l.rm = rm;
      const oa = a.filter(x => B.has(x.id)).map(x => x.id), ob = b.filter(x => A.has(x.id)).map(x => x.id);
      if (!same(oa, ob)) l.or = b.map(x => x.id);
      (p.a ??= {})[k] = l; continue;
    }
    (p.s ??= {})[k] = b;
  }
  return p;
}
export function apply(p, target) {
  const t = { ...(target || {}) };
  for (const k of p.d || []) if (!BAD.has(k)) delete t[k];
  for (const [k, v] of Object.entries(p.s || {})) if (!BAD.has(k)) t[k] = v;
  for (const [k, q] of Object.entries(p.o || {})) if (!BAD.has(k)) t[k] = apply(q, isO(t[k]) ? t[k] : {});
  for (const [k, l] of Object.entries(p.a || {})) {
    if (BAD.has(k)) continue;
    let L = Array.isArray(t[k]) ? t[k].slice() : [];
    for (const x of l.up || []) { const i = L.findIndex(y => y.id === x.id); i < 0 ? L.push(x) : L[i] = x; }
    if (l.rm) { const R = new Set(l.rm); L = L.filter(x => !R.has(x.id)); }
    if (l.or) { const at = new Map(l.or.map((id, i) => [id, i])); L.sort((x, y) => (at.get(x.id) ?? 1e9) - (at.get(y.id) ?? 1e9)); }
    t[k] = L;
  }
  return t;
}
