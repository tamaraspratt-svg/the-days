// Every email The Days sends wears this one design. Words come in as simple lines:
//   @image|button words|where the button goes     "# " a small heading     "- " a list line     "> " words to borrow     "| when | what" a row
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const PICS = { album: 'An album with old photos and a handwritten letter', back: 'The back of an old family photo', book: 'A linen book on a blanket, beside a cup of tea', candle: 'Three candles burning', card: 'Letters tied with a green ribbon', kitchen: 'Two women baking together', lake: 'Friends laughing in a lake', lawn: 'A grandfather and a little girl on the grass', note: 'A blank card and a pen', rose: 'A white rose', table: 'Family photos and candles on a table', tea: 'A cup of tea and a notebook', vase: 'White flowers in a stone vase', family: 'Three generations laughing' };
const SER = "'Cormorant Garamond',Garamond,'Hoefler Text',Georgia,serif", BODY = "Georgia,'Times New Roman',serif", SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const P = 'margin:0 0 17px';
export const btn = (u, t) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 10px"><tr><td bgcolor="#303f32" style="background:#303f32;border-radius:4px"><a href="${esc(u)}" style="display:inline-block;padding:15px 28px;font:16px/1.2 ${SANS};color:#fdfaf3;text-decoration:none">${esc(t)}</a></td></tr></table>`;
const row = (a, b) => `<tr><td valign="top" class="k" style="padding:11px 14px 11px 0;border-top:1px solid #ddd5c1;font:14px/1.45 ${SANS};color:#6d6555;width:32%">${esc(a)}</td><td valign="top" style="padding:10px 0;border-top:1px solid #ddd5c1;font:16px/1.45 ${BODY}">${esc(b)}</td></tr>`;
export const words = t => {
  const o = []; let li = [], tr = []; const end = () => { if (li.length) o.push(`<ul style="margin:0 0 20px;padding:0 0 0 20px">${li.map(x => `<li style="margin:0 0 8px;padding-left:4px">${esc(x)}</li>`).join('')}</ul>`); if (tr.length) o.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 24px;border-bottom:1px solid #ddd5c1">${tr.join('')}</table>`); li = []; tr = []; };
  for (const l of String(t).split(/\n/)) {
    if (!l.trim()) continue;
    if (l.startsWith('- ')) { if (tr.length) end(); li.push(l.slice(2)); continue; }
    if (l.startsWith('| ')) { if (li.length) end(); const i = l.indexOf(' | ', 2); tr.push(row(i < 0 ? '' : l.slice(2, i), i < 0 ? l.slice(2) : l.slice(i + 3))); continue; }
    end();
    o.push(l.startsWith('# ') ? `<h2 style="margin:30px 0 10px;font:500 25px/1.15 ${SER};color:#303f32">${esc(l.slice(2))}</h2>` : l.startsWith('> ') ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 20px"><tr><td bgcolor="#f1ebdd" style="background:#f1ebdd;padding:19px 22px;font:italic 19px/1.45 ${SER}">${esc(l.slice(2))}</td></tr></table>` : `<p style="${P}">${esc(l)}</p>`);
  }
  end(); return o.join('');
};
export const plain = t => String(t).split('\n').filter(l => !l.startsWith('@')).map(l => l.replace(/^[#>] /, '').replace(/^\| (.*?) \| /, '$1: ')).join('\n').trim();
/* the frame: logo, one quiet photo if there is one, the words, and who it's from */
export function letter(inner, foot = '', o = {}) {
  const S = o.site || '', pic = PICS[o.img] && S ? `<tr><td><img src="${esc(S)}/img/em_${o.img}.jpg" width="600" alt="${esc(PICS[o.img])}" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>` : '';
  const logo = S ? `<a href="${esc(S)}/" style="text-decoration:none"><img src="${esc(S)}/img/em_logo.png" width="138" alt="The Days" style="display:inline-block;width:138px;height:auto;border:0;font:italic 30px ${SER};color:#303f32"></a>` : `<span style="font:italic 30px ${SER};color:#303f32">the days.</span>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><meta name="x-apple-disable-message-reformatting"><title>${esc(o.title || 'The Days')}</title><style>:root{color-scheme:light only}a{color:#4a5b45}@media(max-width:480px){.in{padding:30px 24px 34px!important}.h{font-size:33px!important}.k{width:36%!important}}</style></head><body style="margin:0;padding:0;background:#efe8d9"><div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.pre || '')}${'&#847; &zwnj; '.repeat(o.pre ? 30 : 0)}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#efe8d9" style="background:#efe8d9"><tr><td align="center" style="padding:26px 12px 34px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px"><tr><td align="center" bgcolor="#fffdf8" style="background:#fffdf8;padding:26px 20px 22px">${logo}</td></tr>${pic}<tr><td class="in" bgcolor="#fffdf8" style="background:#fffdf8;padding:40px 48px 44px;font:17px/1.65 ${BODY};color:#26302a;text-align:left">${o.h ? `<h1 class="h" style="margin:0 0 22px;font:500 39px/1.08 ${SER};color:#26302a">${esc(o.h)}</h1>` : ''}${inner}${o.in ? '' : `<p style="margin:30px 0 0;font:italic 23px/1.2 ${SER};color:#303f32">with love, The Days</p>`}</td></tr><tr><td align="center" style="padding:20px 22px 0;font:13px/1.6 ${SANS};color:#6d6555">${foot}</td></tr></table></td></tr></table></body></html>`;
}
/* turn a set of simple lines into the subject, the page and the plain copy */
export function make({ site, subject, h, body, img, b, to, foot, pre, internal }) {
  let t = String(body); const m = /^@([a-z]*)\|([^|\n]{0,60})\|([a-z0-9-]{0,30})\n+/.exec(t); if (m) { t = t.slice(m[0].length); img ??= m[1]; if (m[2]) { b ??= m[2]; to ??= `${site}/?in=1#${m[3]}`; } }
  const first = plain(t).split('\n').filter(l => l && !/^(Dear .*|Hello.*),$/.test(l))[0] || '';
  return { subject, html: letter(words(t) + (b && to ? btn(to, b) : ''), foot, { site, img, h: h ?? subject, title: subject, pre: pre || first.slice(0, 120), in: internal }), text: `${plain(t)}${b && to ? `\n\n${b}: ${to}` : ''}${internal ? '' : '\n\nwith love, The Days'}` };
}
