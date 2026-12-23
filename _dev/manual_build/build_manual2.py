import importlib, os, sys, html, shutil
LANGS = {'en': 'EN', 'de': 'DE', 'cs': 'CS'}   # languages that exist (switch shows only these)
OUT = 'manual2'

CSS = r'''
:root{--red:#c8102e;--ink:#1f2328;--mut:#5b6470;--line:#e3e6ea;--bg:#f6f7f9;--side:270px}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--ink);background:#fff}
a{color:#0b5cad}a:hover{text-decoration:underline}
header.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:14px;height:54px;padding:0 18px;background:#fff;border-bottom:1px solid var(--line)}
header.top .logo{font-weight:800;font-size:20px;color:var(--ink);text-decoration:none;border-left:4px solid var(--red);padding-left:8px;line-height:1}
header.top .logo small{display:block;font-size:9px;letter-spacing:.08em;font-weight:700}
header.top .ttl{color:var(--mut);font-size:14px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.langs a,.langs span{display:inline-block;padding:3px 8px;border:1px solid var(--line);border-radius:6px;font-size:13px;margin-left:4px;text-decoration:none;color:var(--ink)}
.langs span{background:var(--ink);color:#fff;border-color:var(--ink)}
#mbtn{display:none;border:1px solid var(--line);background:#fff;border-radius:6px;padding:4px 10px;font-size:14px;cursor:pointer}
.wrap{display:flex;align-items:flex-start}
nav.side{position:sticky;top:54px;width:var(--side);flex:0 0 var(--side);height:calc(100vh - 54px);overflow:auto;padding:14px 10px 30px 16px;background:var(--bg);border-right:1px solid var(--line);font-size:14px}
nav.side h4{margin:16px 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut)}
nav.side .grp{margin:10px 0 2px 8px;font-size:12px;font-weight:700;color:var(--red)}
.toc h3{font-size:15px;margin:14px 0 4px;color:var(--red)}
.steps2{counter-reset:st}.stp{display:flex;gap:18px;align-items:flex-start;margin:14px 0;flex-wrap:wrap}.stp figure{margin:0;flex:0 1 auto;max-width:calc(60% - 9px)}.stp .tx{flex:1 1 260px;min-width:220px}.stp .n{display:inline-block;width:26px;height:26px;border-radius:50%;background:var(--red);color:#fff;text-align:center;font-weight:700;line-height:26px;margin-right:6px}
@media (max-width:700px){.stp figure{max-width:100%}}
nav.side a{display:block;padding:4px 8px;border-radius:6px;color:var(--ink);text-decoration:none}
nav.side a:hover{background:#e9edf2}nav.side a.cur{background:var(--ink);color:#fff}
main{flex:1;min-width:0;max-width:1060px;padding:22px 34px 60px}
main h1{font-size:28px;margin:4px 0 14px;line-height:1.2}main h2{font-size:20px;margin:28px 0 8px}
.part{color:var(--red);font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em}
figure{margin:18px 0 22px;padding:0}
figure img{display:block;max-width:100%;height:auto;border:1px solid var(--line);border-radius:6px;box-shadow:0 1px 4px rgba(0,0,0,.06)}
figcaption{margin-top:6px;font-size:13.5px;color:var(--mut)}
.figrow{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}.figrow figure{margin:10px 0;flex:0 1 auto;max-width:calc(50% - 11px)}
@media (max-width:700px){.figrow figure{max-width:100%}}
table.t{border-collapse:collapse;width:100%;margin:0;font-size:14.5px}
.tw{overflow-x:auto;margin:12px 0 18px}
table.t th,table.t td{border:1px solid var(--line);padding:6px 9px;text-align:left;vertical-align:top}
table.t th{background:var(--bg)}table.num td:first-child{font-weight:700;color:var(--red);text-align:center;width:34px}
table.icons td:first-child{white-space:nowrap;width:1%}
img.ic{height:24px;width:auto;vertical-align:middle;margin-right:3px;border:1px solid var(--line);border-radius:4px}
p img.ic,li img.ic,td img.ic{display:inline-block}
.note{margin:16px 0;padding:10px 14px;border-left:4px solid #1849a9;background:#eef3fb;border-radius:4px;font-size:15px}
.note.warn{border-color:#b26b00;background:#fff6e5}
ol.steps li{margin:4px 0}code{background:var(--bg);padding:1px 5px;border-radius:4px;font-size:14px}
.small{font-size:13.5px;color:var(--mut)}
td.e{color:#b3261e;font-weight:600}td.w{color:#1849a9;font-weight:600}td.i{color:var(--mut);font-weight:600}
.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}.dot.red{background:#d93025}.dot.blue{background:#1a73e8}.dot.grey{background:#9aa0a6}
.pn{display:flex;justify-content:space-between;gap:12px;margin-top:40px;padding-top:14px;border-top:1px solid var(--line)}
.pn a{display:block;max-width:48%;padding:8px 12px;border:1px solid var(--line);border-radius:8px;text-decoration:none;color:var(--ink)}
.pn a small{display:block;color:var(--mut);font-size:12px}.pn .nx{text-align:right;margin-left:auto}
.toc ol{padding-left:22px}.toc li{margin:3px 0}.toc h2{margin-top:22px}
a.dl{font-weight:600}
@media (max-width:900px){#mbtn{display:inline-block}nav.side{display:none;position:fixed;left:0;top:54px;z-index:6;box-shadow:2px 0 10px rgba(0,0,0,.15)}
 body.mopen nav.side{display:block}main{padding:16px 16px 50px}header.top .ttl{display:none}}
@media print{header.top,nav.side,.pn{display:none}main{max-width:none;padding:0}figure,table{break-inside:avoid}section.pg{break-before:page}section.pg:first-child{break-before:auto}}
'''
JS = r'''document.getElementById('mbtn')?.addEventListener('click',()=>document.body.classList.toggle('mopen'));
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;const a=e.key==='ArrowLeft'?document.querySelector('.pn .pv'):e.key==='ArrowRight'?document.querySelector('.pn .nx'):null;if(a)location.href=a.href;});'''

import json, subprocess, re as _re
def csv_values():
    # values read from the program's CSV, so a new CSV export only needs a rebuild of the manual
    sp = json.loads(subprocess.check_output(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tc.js'), 'spacing']).decode())
    f = lambda v: (f'{v:.1f}'.rstrip('0').rstrip('.'))
    return {f'SP:{k}': f(v) for k, v in sp.items()}
VALS = csv_values()
def fill(t, lang='en'):
    def r(m):
        k = m.group(1)
        if k not in VALS: raise KeyError('manual placeholder ' + k)
        return VALS[k] if lang == 'en' else VALS[k].replace('.', ',')
    return _re.sub(r'\[\[([A-Z0-9:]+)\]\]', r, t)

def build(lang):
    C = importlib.import_module('content2_' + lang)
    U = C.L['ui']; GRP = {x[0]: (x[4] if len(x) > 4 else '') for x in C.P}
    P = [(x[0], x[1], x[2], fill(x[3], lang)) for x in C.P]
    d = os.path.join(OUT, lang); os.makedirs(d, exist_ok=True)
    pages = [('index.html', -1, U['home'], None)] + P
    def nav(cur):
        h = f'<a href="index.html" class="{"cur" if cur=="index.html" else ""}">{U["home"]}</a>'
        for k in range(3):
            h += f'<h4>{U["part"][k]}</h4>'
            g0 = None
            for f, part, t, _ in P:
                if part != k: continue
                if GRP.get(f) and GRP[f] != g0:
                    g0 = GRP[f]; h += f'<div class="grp">{g0}</div>'
                h += f'<a href="{f}" class="{"cur" if f==cur else ""}">{t}</a>'
        h += f'<h4>&nbsp;</h4><a href="print.html" class="{"cur" if cur=="print.html" else ""}">🖨 {U["printall"]}</a>'
        return h
    def langs(cur):
        return '<div class="langs">' + ''.join(f'<span>{v}</span>' if k == lang else f'<a href="../{k}/{cur}">{v}</a>' for k, v in LANGS.items()) + '</div>'
    def page(f, title, body, partname=''):
        return f'''<!DOCTYPE html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)} · I-Track</title><link rel="stylesheet" href="../manual.css"></head><body>
<header class="top"><button id="mbtn">☰ {U["menu"]}</button><a class="logo" href="index.html">I-Track<small>INTELLIGENT TRACK</small></a><div class="ttl">{U["title"]}</div>{langs(f)}</header>
<div class="wrap"><nav class="side">{nav(f)}</nav><main>{('<div class="part">'+partname+'</div>') if partname else ''}<h1>{html.escape(title)}</h1>{body}</main></div>
<script src="../manual.js"></script></body></html>'''
    # index
    import re
    wrapT=lambda b:re.sub(r'(<table class="t[^"]*">.*?</table>)',r'<div class="tw">\1</div>',b,flags=re.S)
    P=[(f,pt,t,wrapT(b)) for f,pt,t,b in P]
    toc = f'<p>{U["intro"]}</p><div class="toc">'
    for k in range(3):
        toc += f'<h2>{U["part"][k]}</h2>'
        g0 = None; items = ''
        for f, part, t, _ in P:
            if part != k: continue
            if GRP.get(f) and GRP[f] != g0:
                if items: toc += f'<ol>{items}</ol>'; items = ''
                g0 = GRP[f]; toc += f'<h3>{g0}</h3>'
            items += f'<li><a href="{f}">{t}</a></li>'
        toc += f'<ol>{items}</ol>'
    toc += f'</div><p><a class="dl" href="../example/I-Track_example_{lang}.itrack" download>⬇ {U["demo"]}</a> · <a href="print.html">🖨 {U["printall"]}</a></p>'
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page('index.html', U['title'], toc))
    # links to pages that do not exist yet: keep the text, drop the link
    names = {x[0] for x in P} | {'index.html', 'print.html'}
    unlink = lambda s: re.sub(r'<a href="([a-z0-9-]+\.html)(#[^"]*)?">(.*?)</a>', lambda m: m.group(0) if m.group(1) in names else m.group(3), s)
    P = [(f, pt, t, unlink(bb)) for f, pt, t, bb in P]
    seq = [p for p in P]
    for i, (f, part, t, body) in enumerate(seq):
        pv = seq[i-1] if i > 0 else ('index.html', 0, U['home'], '')
        nx = seq[i+1] if i + 1 < len(seq) else None
        pn = f'<div class="pn"><a class="pv" href="{pv[0]}"><small>← {U["prev"]}</small>{pv[2]}</a>'
        if nx: pn += f'<a class="nx" href="{nx[0]}"><small>{U["next"]} →</small>{nx[2]}</a>'
        pn += '</div>'
        open(os.path.join(d, f), 'w', encoding='utf-8').write(page(f, t, body + pn, U['part'][part]))
    allb = ''.join(f'<section class="pg"><div class="part">{U["part"][part]}</div><h1>{t}</h1>{body}</section>' for f, part, t, body in P)
    pr = page('print.html', U['title'], f'<p><button onclick="print()">🖨 {U["printall"]}</button></p>' + allb)
    pr = pr.replace(f'<h1>{html.escape(U["title"])}</h1>', '', 1)
    open(os.path.join(d, 'print.html'), 'w', encoding='utf-8').write(pr)
    print(lang, len(P) + 2, 'pages')

open(os.path.join(OUT, 'manual.css'), 'w').write(CSS)
open(os.path.join(OUT, 'manual.js'), 'w').write(JS)
# example layout (user's scene) for download: assembly names per language, test notes removed
import json
EXN = {'en': {'sestava1': 'Assembly 3', 'Sestava 2': 'Assembly 2', 'Sestava 4': 'Assembly 4'},
       'de': {'sestava1': 'Baugruppe 3', 'Sestava 2': 'Baugruppe 2', 'Sestava 4': 'Baugruppe 4', 'Assembly 1': 'Baugruppe 1'},
       'cs': {'sestava1': 'Sestava 3', 'Assembly 1': 'Sestava 1'}}
EXT = {'en': 'I-Track example layout', 'de': 'I-Track Beispielanlage', 'cs': 'I-Track ukázková sestava'}
os.makedirs(os.path.join(OUT, 'example'), exist_ok=True)
for l in LANGS:
    sc = json.load(open('sc/demo_scene_v2.itrack', encoding='utf-8'))
    for g in sc['drahy']['segs']:
        if g.get('sname') in EXN[l]: g['sname'] = EXN[l][g['sname']]
    sc['state']['notes'] = []; sc['name'] = EXT[l]
    json.dump(sc, open(os.path.join(OUT, 'example', f'I-Track_example_{l}.itrack'), 'w', encoding='utf-8'), ensure_ascii=False)
for l in (sys.argv[1:] or LANGS): build(l)
