# Makes the plain public pages (articles, pricing, resources and so on) from the built site. Run after build.js:  python3 make-pages.py http://localhost:8787
import base64, sys, re, json, os, html, hashlib, datetime, subprocess
from playwright.sync_api import sync_playwright
B = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8787'
P = json.loads(subprocess.check_output(['node', '-e', "import('./src/paths.js').then(m=>console.log(JSON.stringify({PAGES:m.PAGES,SLUG:m.SLUG,WORKS:m.WORKS})))"]))
PAGES, SLUG, WORKS = P['PAGES'], P['SLUG'], P['WORKS']
esc = lambda s: html.escape(s.replace('\u2060', ''), quote=True)
D = json.load(open('pages.json')) if os.path.exists('pages.json') else {}; today = datetime.date.today().isoformat()
def dated(k, body):
    h = hashlib.sha1(re.sub(r'<[^>]+>|\s+', ' ', body).encode()).hexdigest()[:12]; o = D.get(k)
    if not o: D[k] = {'h': h, 'first': today, 'last': today}
    elif o['h'] != h: o.update(h=h, last=today)
    return D[k]
nice = lambda d: datetime.date.fromisoformat(d).strftime('%B %-d, %Y')
JS = r"""
const $=s=>document.querySelector(s),mb=$('#mb');mb.onclick=()=>mb.setAttribute('aria-expanded',$('#mn').classList.toggle('on'));
let own=0;try{const s=JSON.parse(localStorage.thedays1||'{}');own=!s.ex&&(s.a?.name||s.a?.known)}catch{}if(own)$('#sth').textContent='My account';
const V=document.body.dataset.v,go=o=>{o.v={};document.querySelectorAll('main input[id],main select[id],main textarea[id]').forEach(e=>o.v[e.id]=e.type=='checkbox'?e.checked:e.value);o.y=scrollY;try{sessionStorage.carry=JSON.stringify(o)}catch{}location.href='/#'+V};
const say=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;setTimeout(()=>t.hidden=true,3000)};
document.addEventListener('click',e=>{const b=e.target.closest('main [data-a]');if(!b||b.tagName=='A')return;const a=b.dataset.a;if(a=='rgo')return document.getElementById(b.dataset.v)?.scrollIntoView({behavior:'smooth'});if(a=='cps')return navigator.clipboard.writeText(b.dataset.v).then(()=>say('Copied'),()=>say('Copying is blocked here. Press and hold the words to copy them.'));const q=`#v-${V} [data-a="${a}"]`;go({q,n:[...document.querySelectorAll(q)].indexOf(b)})});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id!='fnd')go({f:e.target.id})});
document.addEventListener('change',e=>{if(e.target.matches('main select,main input[type=checkbox],main input[type=radio]')&&!e.target.closest('form'))go({ch:e.target.id})});
const q=$('#blq');if(q){q.oninput=()=>{const w=q.value.toLowerCase().split(/\s+/).filter(x=>x.length>2),R=$('#blr');$('#gls').hidden=!!w.length;R.hidden=!w.length;if(!w.length)return;R.innerHTML='';let n=0;const T=a=>w.some(x=>a.textContent.toLowerCase().includes(x))?0:1;[...document.querySelectorAll('#gmore a')].filter(a=>w.every(x=>a.dataset.w.includes(x))).sort((a,b)=>T(a)-T(b)).forEach(a=>{R.append(a.cloneNode(true));n++});if(!n)R.textContent='Nothing matches that yet. Try one word, like “obituary” or “ashes.”'}}
"""
OWN = "<script>try{const s=JSON.parse(localStorage.thedays1||'{}');if(!s.ex&&(s.a?.name||s.a?.known))location.replace('/#%s')}catch{}</script>"
def fix(h):
    h = re.sub(r'href="#home"', 'href="/"', h); h = re.sub(r'href="#([a-z][\w-]*)"', r'href="/#\1"', h)
    for a in ('data-lpignore="true"',): h = h.replace(a, '')
    return h
def h1(h): return re.sub(r'<h2([^>]*)>(.*?)</h2>', r'<h1\1>\2</h1>', h, count=1, flags=re.S)
def page(path, view, title, desc, img, body, ld=None, own=0, kind='website'):
    u = '__SITE__' + path; css = open('public/css/site.css').read(); v = hashlib.sha1(css.encode()).hexdigest()[:8]
    og = f'<meta property="og:type" content="{kind}"><meta property="og:site_name" content="The Days"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{u}"><meta property="og:image" content="__SITE__{img}"><meta name="twitter:card" content="summary_large_image">'
    lds = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>' for x in ld or [])
    return f'''<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{u}">
{og}
<link rel="icon" href="/img/icon.png"><link rel="apple-touch-icon" href="/img/icon.png">
{OWN % view if own else ''}{FONT}
<link rel="stylesheet" href="/css/site.css?v={v}">
{lds}
</head>
<body data-v="{view}">
{HEAD.replace(f'href="{path if not path.startswith("/blog/") else "/blog"}"', f'aria-current="page" href="{path if not path.startswith("/blog/") else "/blog"}"', 1)}
<main>
{body}
</main>
{FOOT}
<div id="toast" role="status" hidden></div>
<script>{JS}</script>
</body>
</html>
'''
def write(f, t): os.makedirs(os.path.dirname('public/' + f) or '.', exist_ok=True); open('public/' + f, 'w').write(t)
def short(t, n=155):
    t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', t)).strip()
    return t if len(t) <= n else t[:n].rsplit(' ', 1)[0].rstrip(',;:.') + '…'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_context(viewport={'width': 1280, 'height': 900}).new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200]))
    g.route('**/fonts.g*/**', lambda r: r.abort()); g.goto(B + '/?make', wait_until='domcontentloaded'); g.wait_for_timeout(1500)
    def at(h): g.evaluate("h=>location.hash=h", h); g.wait_for_timeout(120)
    at('guides'); css = g.evaluate("[...document.styleSheets].filter(s=>s.ownerNode.tagName=='STYLE').flatMap(s=>[...s.cssRules].map(r=>r.cssText)).join('\\n')"); css = re.sub(r'([^{}]*\bh2\b[^{}]*)\{', lambda m: m.group(1).rstrip() + ', ' + re.sub(r'\bh2\b', 'h1', m.group(1).strip()) + ' {', css); write('css/site.css', css)
    FONT = re.search(r'<link rel="stylesheet" href="https://fonts[^>]*>', open('public/index.html').read()).group(0)
    HEAD = fix(re.sub(r'<style>.*?</style>', '', g.evaluate("document.getElementById('hdr').outerHTML"), flags=re.S)); HEAD = re.sub(r' aria-current="page"', '', re.sub(r'<nav class="w" id="libs".*?</nav>', '', HEAD, flags=re.S)); HEAD = re.sub(r'(id="sth"[^>]*>)[^<]*', r'\1Begin', HEAD)
    FOOT = fix(g.evaluate("document.querySelector('.ft').outerHTML")).replace('<footer class="ft"', '<footer class="ft"')
    org = {'@type': 'Organization', 'name': 'The Days', 'url': '__SITE__/', 'logo': '__SITE__/img/icon.png'}; urls = []; ART = {}
    for k, s in SLUG.items():
        at('guide-' + k); x = g.evaluate("({h:document.getElementById('rdg').innerHTML,t:document.querySelector('#rdg h2')?.textContent,s:document.querySelector('#rdg .sub2')?.textContent,p:document.querySelector('#rdg>p:not(.sub2)')?.textContent,i:document.querySelector('#rdg .rim')?.getAttribute('src'),u:location.pathname})")
        assert x['u'] == '/blog/' + s, (k, x['u']); assert x['t'], k
        d = dated('guide-' + k, x['h']); body = h1(fix(x['h'])); body = re.sub(r'(<p class="sub2">.*?</p>)', lambda m: m.group(1) + f'<p class="s" style="margin:-8px 0 22px">By The Days. Updated {nice(d["last"])}.</p>', body, count=1, flags=re.S)
        t = x['t'].replace('\u2060', ''); de = short(x['s'] + ' ' + (x['p'] or '')); path = '/blog/' + s
        ld = [{'@context': 'https://schema.org', '@type': 'Article', 'headline': t, 'description': de, 'image': '__SITE__' + x['i'], 'datePublished': d['first'], 'dateModified': d['last'], 'inLanguage': 'en-CA', 'mainEntityOfPage': '__SITE__' + path, 'author': org, 'publisher': org},
              {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Blog', 'item': '__SITE__/blog'}, {'@type': 'ListItem', 'position': 2, 'name': t, 'item': '__SITE__' + path}]}]
        write(f'blog/{s}.html', page(path, 'guide-' + k, t + ' | The Days', de, x['i'], f'<section id="v-read" class="w v"><article class="rdg" id="rdg">{body}</article></section>', ld, kind='article')); urls.append((path, d['last'])); ART[k] = (t, x['s'], s, ' '.join(sorted(set(re.findall(r"[a-z0-9’]{3,}", re.sub(r'<[^>]+>', ' ', x['h']).lower())))))
    for v, m in PAGES.items():
        if len(m) > 3: urls.append((m[0], dated(v, '')['last'])); continue
        at(v); g.wait_for_timeout(400); assert g.evaluate("location.pathname") == m[0], v
        h = g.evaluate("v=>{const e=document.getElementById('v-'+v).cloneNode(true);e.hidden=false;e.querySelectorAll('style').forEach(x=>x.remove());return e.outerHTML}", v)
        for i, u in enumerate(g.evaluate("v=>[...document.querySelectorAll('#v-'+v+' canvas')].map(c=>{const k=Math.min(1,700/c.width),d=document.createElement('canvas');d.width=c.width*k;d.height=c.height*k;const x=d.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,d.width,d.height);x.drawImage(c,0,0,d.width,d.height);return d.toDataURL('image/jpeg',.85)})", v)): # drawings become pictures
            open(f'public/img/pg-{v}-{i}.jpg', 'wb').write(base64.b64decode(u.split(',')[1])); h = re.sub(r'<canvas([^>]*)></canvas>', lambda m: f'<img style="display:block;width:100%;max-width:340px;height:auto" src="/img/pg-{v}-{i}.jpg"' + re.sub(r' (?:width|height|role)="[^"]*"', '', m.group(1)).replace('aria-label', 'alt') + '>', h, count=1)
        h = re.sub(r'(<section id="v-[a-z]+" class="[^"]*") hidden(="")?', r'\1', h); d = dated(v, h); h = h1(fix(h))
        if v == 'guides':
            h = re.sub(r'<label[^>]*>(?:(?!</label>).)*<input[^>]*>.*?</label>', '<label>Search the blog<input id="blq" type="search" placeholder="obituary, ashes, cost"></label>', h, count=1, flags=re.S)
            allv = ''.join(f'<a href="/blog/{s}" data-w="{esc(w)}"><h4>{esc(t)}</h4><p>{esc(q)}</p></a>' for t, q, s, w in ART.values())
            h = h.replace('</section>', '', 0); i = h.rindex('</section>'); h = h[:i] + f'<div id="blr" class="bt" hidden></div><div id="gmore" hidden>{allv}</div>' + h[i:]
        im = re.search(r'src="(/img/[^"]+\.jpg)"', h); write((m[0][1:] if v != 'guides' else 'blog-home') + '.html', page(m[0], v, m[1], m[2], im.group(1) if im else '/img/letters.jpg', h, own=v in ('packages', 'help', 'contact', 'readings', 'gifts', 'shop'))); urls.append((m[0], d['last']))
    for w in WORKS: urls.append(('/our-work/' + w, dated('work-' + w, '')['last']))
    write('404.html', page('/404', 'guides', 'We couldn’t find that page | The Days', 'That page has moved, or the address isn’t quite right.', '/img/letters.jpg', '<section class="w v"><h1 style="font-size:clamp(38px,5.4vw,60px)">We couldn’t find that page</h1><p style="margin:14px 0 26px">It may have moved, or the address isn’t quite right.</p><div class="row"><a class="b" href="/blog">Read the blog</a><a class="b q" href="/resources">Find resources</a><a class="t" href="/">Go to the first page</a></div></section>'))
    urls.insert(0, ('/', max(x[1] for x in urls)))
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>__SITE__{u}</loc><lastmod>{d}</lastmod></url>\n' for u, d in urls) + '</urlset>\n')
    json.dump(D, open('pages.json', 'w'), indent=0); print(len(urls), 'addresses in the sitemap,', len(ART), 'articles', er[:3]); b.close()
