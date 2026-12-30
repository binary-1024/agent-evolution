"""Recreate the cover and a transparent high-resolution impression of the live tree."""
from pathlib import Path
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright
import os
from fonts import DATA, MODELS, TMP, EVALUATION


def chromium(pw):
    custom = os.getenv('ATLAS_CHROMIUM')
    return pw.chromium.launch(**({'executable_path': custom} if custom else {}))


def artwork():
    TMP.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        b = chromium(pw)
        p = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=2)
        p.goto((MODELS / 'downloads/atlas.html').as_uri())
        p.wait_for_selector('.engraving')
        assert p.locator('[data-tip]').count() == len(DATA['nodes'])
        p.evaluate("""()=>{
          const platen=document.querySelector('.engraving');
          const brand=document.querySelector('.brand');
          document.body.replaceChildren();
          document.body.innerHTML='<header></header><h1>人工智能演进图谱</h1><div class="art"></div><aside></aside>';
          const line=document.querySelector('header');
          line.appendChild(brand);
          line.insertAdjacentHTML('beforeend','<p>1763 <i></i> 2026</p>');
          document.querySelector('.art').appendChild(platen);
        }""")
        p.locator('aside').evaluate('(el,t)=>el.textContent=t', '　 ·　 '.join([
            str(len(DATA['fields'])) + ' 个领域', str(len(DATA['crossings'])) + ' 个案例',
            str(len(DATA['nodes'])) + ' 个概念', str(len(DATA['sources'])) + ' 份资料']))
        p.add_style_tag(content="""
          body{margin:0;padding:0;display:block;width:1200px;height:630px;overflow:hidden}
          header{display:flex;align-items:center;justify-content:space-between;margin:0 56px;height:86px;border-bottom:1px solid #b8c7cf}
          header .brand span{font:600 31px/1 var(--serif);padding-top:6px}
          header p{display:flex;align-items:center;gap:14px;letter-spacing:.09em;color:var(--rust);font:530 23px var(--serif)}
          header p i{height:1px;width:82px;background:var(--rust);margin-top:-3px}
          h1{font:660 60px/1.1 var(--serif);text-align:center;color:#173955;margin:27px auto 12px;letter-spacing:.015em}
          .art{width:805px;margin:auto}
           .diagram-mark text{font-size:18px}
          .red-cup:hover{filter:none}
          aside{font:500 21px/1.2 var(--sans);text-align:center;letter-spacing:.07em;color:var(--blue);margin-top:13px}
        """)
        p.evaluate('document.fonts.ready')
        assert p.locator('aside').bounding_box()['y'] < 590
        cover = Image.open(BytesIO(p.screenshot())).convert('RGB').resize((1200, 630), Image.Resampling.LANCZOS)
        cover.save(MODELS / 'assets/cover.png', optimize=True)
        p.set_viewport_size({'width': 1630, 'height': 700})
        p.add_style_tag(content="""
          body,html{width:1630px;height:700px;background:transparent!important}
          h1,header,aside{display:none}
          .art{width:1460px;margin:auto;padding:12px 18px;box-sizing:content-box}
          .diagram-mark text{font-size:17px}
        """)
        p.evaluate('document.fonts.ready')
        p.locator('.art').screenshot(path=TMP / 'fan.png', omit_background=True)
        b.close()
    print('Built cover and tree art.')


def evaluation_artwork():
    """Use the opening engraving in the share image, book and posters."""
    TMP.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        b=chromium(pw)
        p=b.new_page(viewport={'width':1200,'height':630},device_scale_factor=2.5)
        p.goto((MODELS/'downloads/atlas.html').as_uri())
        p.wait_for_selector('.method-plate')
        p.evaluate("""()=>{
          const figure=document.querySelector('.method-plate'), brand=document.querySelector('.brand');
          document.body.replaceChildren();
          document.body.innerHTML='<header></header><main><section><h1><i>Agent</i><br>评测演进图谱</h1><p>从一个答案到一整套系统</p></section></main><div id="colophon"></div>';
          const header=document.querySelector('header');
          header.appendChild(brand);
          header.insertAdjacentHTML('beforeend','<p>VOL. 03 <i></i> 2026</p>');
          document.querySelector('main').appendChild(figure);
          figure.querySelector('figcaption').remove();
        }""")
        p.locator('#colophon').evaluate('(el,t)=>el.textContent=t','　 ·　 '.join([
            str(len(DATA['methods']))+' 条技术史',str(sum(len(m['points']) for m in DATA['methods']))+' 个文献转折',
            str(len(DATA['nodes']))+' 个概念',str(len(DATA['benchmarks']))+' 项基准']))
        p.add_style_tag(content="""
          html,body{width:1200px;height:630px;margin:0;padding:0;overflow:hidden}
          header,main,header p{display:flex;align-items:center;justify-content:space-between}
          header,main,#colophon{margin:0 59px}
          header{height:96px;border-bottom:1px solid #aebfc6}
          header .brand span{font:600 32px/1 var(--serif);padding-top:5px}
          header p{gap:14px;font:500 22px var(--mono);letter-spacing:.07em;color:var(--rust)}
          header p i{height:1px;width:70px;background:currentColor}
          main{height:436px}
          main h1{font:655 71px/1.2 var(--serif);color:#173955;letter-spacing:.014em;margin:0}
          main h1 i{font:520 italic 85px/1.08 var(--serif);letter-spacing:-.025em}
          main section p{font:550 24px/1.4 var(--serif);color:#425b6a;margin:29px 0 0}
          main .method-plate{width:580px;margin:0}
          main .method-plate svg{display:block}
          main .method-plate .callouts text{font-size:21px}
          #colophon{color:var(--blue);font:550 21px/1.4 var(--sans);border-top:1px solid #aebfc6;padding-top:29px;letter-spacing:.055em}
        """)
        p.evaluate('document.fonts.ready')
        cover=Image.open(BytesIO(p.screenshot())).convert('RGB').resize((1200,630),Image.Resampling.LANCZOS)
        cover.save(MODELS/'assets/cover.png',optimize=True)
        p.add_style_tag(content="""
          html,body,main{background:transparent!important}
          main .method-plate{width:900px;flex-shrink:0}
          main section,header,#colophon{display:none}
          main{height:510px;justify-content:center}
        """)
        p.evaluate('document.fonts.ready')
        p.locator('.method-plate').screenshot(path=TMP/'fan.png',omit_background=True)
        b.close()
    print('Built evaluation cover and trajectory engraving.')


if __name__ == '__main__':
    evaluation_artwork() if EVALUATION else artwork()
