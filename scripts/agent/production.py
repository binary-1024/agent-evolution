"""Shared print inputs for Agent Atlas. Work files stay out of the published tree."""
import json
import os
import re
import sys
import subprocess
from datetime import datetime, timezone
from functools import lru_cache
from hashlib import sha256
from pathlib import Path

from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TMP = ROOT / '.cache/agent/tmp/pdfs'
PDF = ROOT / 'output/pdf/agent-evolution.pdf'
URL = 'https://binary-1024.github.io/agent-evolution/'
TITLE = 'AI Agent 演进图谱'
COLORS = dict(base='#2b6353', action='#626d36', org='#ac442a', build='#2e6874', ops='#826021')
INK, GREEN, RUST, MUTED, RULE = '#1c3027', '#225342', '#a94328', '#4c5d53', '#c7d0c3'
PAPER = '#f8f7f1'
# The two other volumes use the same open variable fonts and line breaking.
sys.path.insert(0, str(HERE.parent/'models'))
from fonts import face, FONTS
from book import split, width, clean

def read(name):
    return json.loads((ROOT/name).read_text(encoding='utf-8'))

db = read('data/atlas.json')
books = {p.stem: read(p) for p in sorted((ROOT/'data/essays').glob('*.json'))}
D = {d['id']: d for d in db['domains']}
E = {e['id']: e for e in db['eras']}
C = {c['id']: c for c in db['cases']}
N, S, F = db['nodes'], db['sources'], db['families']
T = {t['id']: dict(t, num=i) for i,t in enumerate(db['tracks'],1)}
GROUPS = {k:[dict(F[f]['groups'][i], family=f, index=i) for f,i in t['groups']] for k,t in T.items()}
TRACK = {nid:t for key,t in T.items() for g in GROUPS[key] for nid in g['nodes']}
NUM = {nid:f'{i:03d}' for i,nid in enumerate(TRACK,1)}
assert set(TRACK) == set(N)
ART = json.loads(subprocess.check_output(['node', 'scripts/agent.mjs', '--print-data'], cwd=ROOT))
LABS = ART['exercises']
TMP.mkdir(parents=True,exist_ok=True)
issued = datetime.strptime(db['edition'], '%Y.%m.%d').replace(tzinfo=timezone.utc)
os.environ['SOURCE_DATE_EPOCH'] = str(int(issued.timestamp()))

@lru_cache(None)
def glyphs(role):
    return TTFont(TMP/(role+'.ttf')).getBestCmap()

def tone(t):
    return COLORS[t['tone']]

def web():
    headings = (ROOT/'index.html').read_text()
    headings += ''.join(f.read_text() for f in [*(ROOT/'assets').glob('*.js'),ROOT/'scripts/reader.mjs'])
    headings += ''.join(n['name'] for n in N.values())
    headings += ''.join(g['title'] for f in F.values() for g in f['groups'])
    for obj in [*D.values(),*F.values(),*E.values(),*C.values(),*T.values(),*db['routes'],*books.values()]:
        headings += obj.get('title','')+obj.get('name','')
        headings += ''.join(g['title'] for g in obj.get('groups',[]) if isinstance(g,dict))
        headings += ''.join(a['title'] for a in obj.get('entries',{}).values())
    headings += ''.join(c['prompt'] for c in C.values())
    headings += ''.join(s['label'] for c in C.values() for s in c['steps'])
    headings += ''.join(g['title'] for era in db['periods'].values() for g in era['groups'])
    font = face(FONTS/'NotoSerifSC.ttf', {ch for ch in headings if '\u3400' <= ch <= '\u9fff'})
    font.flavor='woff2'
    font.save(ROOT/'assets/fonts/song.woff2')
    print('Agent Atlas ·',len(font.getBestCmap()),'web heading glyphs')

def prepare():
    chars = json.dumps([db,books,ART], ensure_ascii=False)
    chars += ''.join(p.read_text() for p in (HERE/f for f in ('production.py','posters.py','volume.py')))
    chars += ''.join(chr(i) for i in range(32,127))+'〈〉（）【】「」《》。，×÷√≠、？！‘’“”〈〉↓→←　·'
    for role, name, w in [('Heading','NotoSerifSC',650),('Body','NotoSansSC',410),('Medium','NotoSansSC',575)]:
        path = FONTS/(name+'.ttf')
        if not path.exists():
            raise FileNotFoundError('Set MODEL_ATLAS_FONTS to the folder containing NotoSerifSC.ttf and NotoSansSC.ttf')
        stamp = sha256((str(w)+''.join(sorted(set(chars)))).encode()+path.read_bytes()).hexdigest()
        dest = TMP/(role+'.ttf')
        sign = TMP/(role+'.sha256')
        if dest.exists() and sign.exists() and sign.read_text()==stamp:
            continue
        face(path,chars,w).save(dest)
        sign.write_text(stamp)
        print('Agent Atlas ·',role,dest.stat().st_size,'bytes')

def render():
    from io import BytesIO
    from playwright.sync_api import sync_playwright
    from PIL import Image
    import base64
    def encoded(name):
        return base64.b64encode((ROOT/name).read_bytes()).decode()
    with sync_playwright() as pw:
        exe=os.getenv('ATLAS_CHROMIUM')
        b=pw.chromium.launch(**({'executable_path':exe} if exe else {}))
        p=b.new_page(viewport={'width':1200,'height':630},device_scale_factor=2)
        css=(ROOT/'assets/atlas.css').read_text()
        css=re.sub(r'url\(fonts/([a-z0-9.-]+)\)',lambda m:'url(data:font/woff2;base64,'+encoded('assets/fonts/'+m.group(1))+')',css)
        p.set_content('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>'+css+'''
          header,footer{display:flex;align-items:center;justify-content:space-between;margin:0 55px}
          header{height:87px;border-bottom:1px solid #aebead}
          .brand span{font-size:33px}
          .range{font:530 23px var(--serif)}
          .range i{width:86px}
          section{display:flex;align-items:center;justify-content:space-between;height:445px;margin:0 56px}
          article{width:405px}
          h1{font:635 68px/1.2 var(--serif);white-space:normal;margin:0}
          h1 span{display:block;line-height:1.23;font-size:1.19em}
          article p{font-size:23px;color:var(--faded);margin-top:29px}
          figure{width:687px}
          .art-key text{font-size:15px}
          footer{height:85px;border-top:1px solid #aebead;color:var(--evergreen);font-size:21px;letter-spacing:.04em}
          svg{width:100%}
        </style><body><header><div class="brand"><img width="43" src="data:image/svg+xml;base64,'''+encoded('assets/emblem.svg')+'''"><span>Agent Atlas</span></div>
          <div class="range">1943 <i></i> 2026</div></header>
          <section><article><h1><span>AI <em>Agent</em></span>演进图谱</h1>
          <p>从反馈控制到多智能体协作</p></article><figure>'''+ART['tree']+'''</figure></section>
          <footer><span>十二条主线　·　426 篇概念短文</span><span>100 个转折点　/　12 个案例　/　12 项实验</span></footer></body></html>''')
        p.evaluate('document.fonts.ready')
        assert p.locator('[data-point]').count()==len(N)
        cover=Image.open(BytesIO(p.screenshot())).convert('RGB').resize((1200,630),Image.Resampling.LANCZOS)
        cover.save(ROOT/'assets/cover.png',optimize=True)
        p.set_viewport_size({'width':1500,'height':770})
        p.add_style_tag(content='html,body{background:transparent} section{display:block;margin:0} figure{width:1500px} header,article,footer{display:none}')
        p.locator('figure').screenshot(path=TMP/'tree.png',omit_background=True)
        p.add_style_tag(content='figure{width:990px;background:transparent} svg{width:100%}')
        for key,l in LABS.items():
            p.locator('figure').evaluate('(el,svg)=>el.innerHTML=svg',l['rows'][0]['svg'])
            p.locator('figure').screenshot(path=TMP/(key+'.png'),omit_background=True)
        b.close()
    print('Agent Atlas · cover and 13 print plates')

if __name__=='__main__':
    if '--web' in sys.argv:
        web()
    else:
        prepare()
        render()
