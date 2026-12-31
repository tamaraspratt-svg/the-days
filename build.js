// Turns the prototype page into the live page. Run: node build.js path/to/index.html
import fs from 'node:fs';
const from = process.argv[2] || 'app/index.html'; let s = fs.readFileSync(from, 'utf8'); const miss = [];
const r = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c != n) { miss.push([c, a.slice(0, 90)]); return; } s = s.split(a).join(b); };
const rx = (a, b) => { if (!a.test(s)) { miss.push(['rx', String(a).slice(0, 90)]); return; } s = s.replace(a, b); };
rx(/<meta name="claude:search"[^>]*>\n?/, '');
// saving
r('const keep=()=>{', 'const keep=()=>{if(LV.mode!="own"){if(LV.mode=="fam")LV.touch();return 1}const k=keep0();if(!S.ex)LV.touch();return k},keep0=()=>{if(LV.mode!="own")return 1;');
r('const oput=async(id,f)=>{', 'const oput=async(id,f)=>{LV.orig(id,f);');
rx(/oget=async id=>\{/, 'oget=async id=>{const o=await oget0(id);if(o)return o;const c=await LV.get(id);if(c)ORG.set(id,c);return c},oget0=async id=>{');
r('swapTo=o=>{', 'swap0=o=>{');
rx(/\(async\(\)=>\{try\{ask=await window\.claude[^]*?\}catch\{\}\}\)\(\);\(async\(\)=>\{try\{dl=await window\.claude[^]*?\}catch\{\}\}\)\(\)/, '0');
r("Uint8Array.from(atob(S.snd.split(',')[1]),c=>c.charCodeAt(0)).buffer", 'await(await fetch(S.snd)).arrayBuffer()');
r('S.tr.push({k:trk,', 'S.tr.push({id:uid(),k:trk,'); r("S.rs.push({n:$('rs-n')", "S.rs.push({id:uid(),n:$('rs-n')");
// the public page and the family page
r(`<div class="rbar"><a href="#\${S.ex?'home':'page'}">\${S.ex?'Back to The Days':'Back to your plan'}</a>`, `<div class="rbar">\${LV.mode=='guest'?'<span></span>':LV.mode=='fam'?'<a href="#guest">Back to the family page</a>':\`<a href="#\${S.ex?'home':'page'}">\${S.ex?'Back to The Days':'Back to your plan'}</a>\`}`);
r('If you’re going through this too, <a href="#home">the obituary’s free</a>.</p>', 'If you’re going through this too, <a href="/">the obituary’s free</a>.${LV.mode=="guest"?`<br><button class="t" data-a="rep" style="font-size:14px">Report this page</button>`:""}</p>');
rx(/(S\.tr\.slice\(\)\.reverse\(\)\.map\(t=>`<article>)/, '$1${LV.mode=="own"&&!S.ex&&t.id?`<button class="t" data-a="trx" data-id="${t.id}" style="font-size:14px;float:right">Remove</button>`:""}');
rx(/<p class="note" style="margin-bottom:26px;max-width:none">You’re seeing \$\{esc\(p\.n\)\}’s family page\. <a href="#family">Back to your view<\/a><\/p>/, '${LV.mode=="fam"?"":`$&`}');
rx(/<p class="note">This is what \$\{esc\(p\.n\)\} sees after tapping the link\. <a href="#family">Back to your view<\/a><\/p>/, '${LV.mode=="fam"?"":`$&`}');
rx(/document\.title=v=='work'/, "document.title=LV.mode=='guest'?S.a.name||'The Days':v=='work'");
// invitations
rx(/invB=p=>\{/, 'invB=p=>{if(!S.ex){if(p.via=="email")return`<button class="b" data-a="ivsend" data-id="${p.id}">Send it now</button>${LV.lk[p.id]?"":`<button class="b q" data-a="ivlk" data-id="${p.id}">Get their link</button>`}`;if(!LV.lk[p.id])return`<button class="b" data-a="ivlk" data-id="${p.id}">Make their link</button>`}');
r('Accept here: (your private link)', 'Accept here: ${LV.lk[p.id]||"(their own link goes here)"}');
s = s.replace(/<button[^>]*data-a="fmlk"[^>]*>[^<]*<\/button>/g, ''); 
r("We’ve made a page for ${first()}. ${S.a.date?", "We’ve made a page for ${first()}. ${S.a.date?");
rx(/(<[a-z]+ class="[^"]*")((?:[^>]*)>\s*<h3[^>]*>Or send one link to everyone)/, '$1 hidden style="display:none"$2');
// your place
r("<h3>${S.ct?'We know where to find you':'Don’t lose this'}</h3>${S.ct?`<p style=\"margin-top:6px\">When The Days is live, your link goes to ${esc(S.ct)}. For now, everything’s saved on this device.</p>`", "<h3>${LV.email?'Your place is saved':'Don’t lose this'}</h3>${LV.email?`<p style=\"margin-top:6px\">Come back from any phone or computer. Choose “My account” and use ${esc(LV.email)}.</p>`");
r('Where should we send your link, so you can come back from any phone?', 'Give us your email, and you can come back from any phone.'); r('Your email or mobile number<input id="ct-e"', 'Your email<input id="ct-e"');
r('Sending starts when The Days is live. For now it’s saved on this device.', 'We’ll send you a code. There’s no password.');
// paying
r('<p class="note" style="max-width:none">Practice run. No money was taken.</p>', '');
r('When The Days is live, your receipt comes by email, along with your link so you can get back in from any phone.', 'Your receipt’s on its way by email. To come back from any phone, choose “My account” and use ${esc(LV.email)}.');
r('Practice run. Payments aren’t open yet, so you won’t be charged or asked for a card.', '${LV.on.pay?"You’ll pay on a secure page run by Stripe. We never see your card.":"Payments open soon. You won’t be charged today."}');
r('<li>Sales tax is added for your province.</li>', '${LV.tax?"<li>Sales tax is added for your province.</li>":""}<li>Prices are in Canadian dollars.</li>'); r('It’s ${PKG[bs.k][0]}, $${due(bs.k)}, one time.\\n\\n(your payment link)', 'It’s ${PKG[bs.k][0]}, $${due(bs.k)}, one time, at ${location.host}.');
r('By starting, you agree to our terms and privacy policy.', 'By starting, you agree to our <a href="/terms" target="_blank">terms</a> and <a href="/privacy" target="_blank">privacy policy</a>.');
r('In Canadian dollars. These prices are proposed, and nothing is for sale yet.', 'Prices are in Canadian dollars.');
r('href="img/icon.png"', 'href="/img/icon.png"', 2);
r('Prices are proposed, in Canadian dollars. Nothing is for sale yet.', 'Prices are in Canadian dollars. You pay once.');
r('Buying isn’t open yet.', 'Gifts open soon.');
r('The full details are in our terms and privacy policy.', 'The full details are in our <a href="/terms">terms</a> and <a href="/privacy">privacy policy</a>.');
// plain truth about what's on
rx(/<p>Prototype\. What you add stays in this browser[^<]*<\/p>/, '<p>Made with care in Alberta, Canada. <a href="/privacy">Privacy</a>. <a href="/terms">Terms</a>.</p>');
r('The private link is added when The Days goes live.', '${S.slug?`Their page is open at <a href="/${S.slug}">${location.host}/${S.slug}</a>`:"Their link opens when you choose a package."}'); 
r(' It goes live when The Days does.', '');
r('They’ll send themselves when The Days is live. Until then, you can read them here or copy one into your own email.', 'They send themselves, to your email. You can stop them any time.');

r('This is a preview. Texts and emails start sending once The Days is live. For now, copy a notice into the family chat.', 'Texts aren’t part of this yet. If someone doesn’t use email, copy the notice into a text.');
r('Everyone chooses a text, an email or both. They can answer right from there, and it shows up here.', 'Everyone you’ve sent a link by email gets it in their inbox. They answer on the family page, and it shows up here.');
r('The family bulletin, with texts and emails, so you’re not chasing anyone', 'The family bulletin, by email, so you’re not chasing anyone');
r('There’s no password. We send you a link, and it remembers you.', 'There’s no password. We email you a code.'); r('Your mobile number or email<input id="sg-c"', 'Your email<input id="sg-c" type="email"'); r('Send me my link', 'Send me a code');
r('<h3 style="font-size:34px;margin:52px 0 6px">Or choose your name</h3><p class="s">On the shared family link, people pick their name the first time. Try it with this family.</p>', '<h3 style="font-size:34px;margin:52px 0 6px">Did the family text you a link?</h3><p class="s">Open that link instead. It’s just for you, and it takes you straight in.</p>'); r('<div class="sgn" id="sgn"></div>', '<div class="sgn" id="sgn" hidden></div>');
rx(/Paste the link to a Google Drive, Dropbox, Google Photos or iCloud folder, and we’ll bring the photos in for you to approve\.<\/p>/, 'Open the folder on your phone or computer and save the photos. Then choose “Add photos and videos” and pick them all at once.</p><div hidden>'); r('data-a="lnk">Add this folder</button><div id="lnl"></div></div>', 'data-a="lnk">Add this folder</button><div id="lnl"></div></div></div>');
r('Copied. Your link is added once The Days is live', 'Copied'); r("lk0='(your private link)'", "lk0=S.slug?location.origin+'/'+S.slug:'(their link)'"); r('(your family link)', '${S.slug?location.origin+"/"+S.slug:"(their link)"}', s.split('(your family link)').length - 1);
r('There isn’t room on this device to keep both in the prototype', 'There isn’t room on this device for both. Sign in first, then try again');
// account, at the bottom of "All your days"
r('data-a="tlc">Copy the message</button></div>`:\'\'}`}', 'data-a="tlc">Copy the message</button></div>`:""}${S.ex?"":`<div style="margin-top:44px;border-top:1px solid var(--line);padding-top:16px"><p class="s">${LV.email?`Signed in as ${esc(LV.email)}.`:"You haven’t saved your place yet."}</p><div class="row">${LV.email?`<button class="t" data-a="out">Sign out</button>`:`<button class="t" data-a="svp">Save your place</button>`}<button class="t" data-a="wipe">Delete ${esc(dyN(S))} and everything in it</button></div></div>`}`}'); r('(your link)`};', '${location.origin}`};');
// real addresses
const { PAGES, SLUG, pathOf } = await import('./src/paths.js'); const pth = fs.readFileSync(new URL('./src/paths.js', import.meta.url), 'utf8').replace(/export /g, '');
s = s.replace(/href="#(guide-[a-z]+|work-[a-z]+|[a-z]+)"/g, (m, h) => { const p = h != 'home' && pathOf(h); if (h.startsWith('guide-') && !p) miss.push(['an article with no address', h]); return p ? `href="${p}"` : m; });
s = s.replace(/href="#guide-\$\{([^}]+)\}"/g, 'href="/blog/${SLUG[$1]}"').replace(/href="#work-\$\{([^}]+)\}"/g, 'href="/our-work/${$1}"');
for (const k of new Set([...s.matchAll(/(?:^|[,{]|\n)([a-z]+):\{t:['`"][^\n]{0,400}?,b:`/gm)].map(x => x[1]))) if (!SLUG[k]) miss.push(['an article with no address in src/paths.js', k]);
r("const cur=()=>{const h=location.hash.slice(1);", "const rt=()=>location.hash.slice(1)||(LV.mode=='own'?hashOf(location.pathname):''),cur=()=>{const h=rt();"); r('const k=location.hash.slice(7),g=GD[k];', 'const k=rt().slice(6),g=GD[k];'); r('const k=location.hash.slice(6);return WKD', 'const k=rt().slice(5);return WKD');
r("a.hash=='#'+v||v=='read'&&a.hash=='#guides'||['gifts','readings','playlists','wishes','shop'].includes(v)&&a.hash=='#help'?", "(w=>w==v||v=='read'&&w=='guides'||['gifts','readings','playlists','wishes','shop'].includes(v)&&w=='help')(a.hash.slice(1)||hashOf(a.pathname))?");
{ const a = 'const $=i=>document.getElementById(i),esc='; if (s.split(a).length != 2) miss.push(['start of the script', a]); s = s.replace(a, () => pth + a); } r('<title>The Days</title>', '<title>The Days | Funeral planning help for families in Canada</title>\n<link rel="canonical" id="cnl" href="__SITE__/">\n<meta property="og:site_name" content="The Days">\n<meta property="og:title" id="ogt" content="The Days">\n<meta property="og:image" content="__SITE__/img/letters.jpg">');
// the connection
const sh = fs.readFileSync(new URL('./src/shared.js', import.meta.url), 'utf8').replace(/export /g, ''), cl = fs.readFileSync(new URL('./src/cloud.js', import.meta.url), 'utf8').replace('//SHARED//', () => sh);
r("addEventListener('hashchange',go);go();", "\0"); s = s.replace('\0', () => cl + "\naddEventListener('hashchange',goto1);addEventListener('popstate',goto1);if(LV.mode=='own')goto1();");
s = s.replace(/(["'(`=])img\//g, '$1/img/');
{ const h = s.replace(/<script[^>]*>[^]*?<\/script>/g, ''), k = h.indexOf('${'); if (k > -1) miss.push(['code showing on the page', h.slice(k - 60, k + 90)]); }
if (miss.length) { console.error('These lines changed in the prototype, so check them:'); for (const m of miss) console.error(' ', m); process.exitCode = 1; }
fs.mkdirSync('public', { recursive: true }); fs.writeFileSync('public/index.html', s);
const js = [...s.matchAll(/<script[^>]*>([^]*?)<\/script>/g)].at(-1)[1]; fs.writeFileSync('/tmp/live.js', js); try { new Function(js); } catch (e) { console.error('The page would not run:', e.message); process.exitCode = 1; } console.log('built', Math.round(s.length / 1024), 'KB');
