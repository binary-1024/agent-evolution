"""Recreate the cover and a transparent high-resolution impression of the live tree."""
from pathlib import Path
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright
import os
from fonts import DATA, MODELS, TMP


def chromium(pw):
    custom = os.getenv('ATLAS_CHROMIUM')
    return pw.chromium.launch(**({'executable_path': custom} if custom else {}))


def artwork():
    TMP.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        b = chromium(pw)
        p = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=2)
        p.goto((MODELS / 'downloads/atlas.html').as_uri())
        p.wait_for_selector('.plate')
        assert p.locator('[data-tip]').count() == len(DATA['nodes'])
        p.evaluate("""()=>{
          const platen=document.querySelector('.plate');
          const brand=document.querySelector('.brand');
          document.body.replaceChildren();
          document.body.innerHTML='<header></header><h1>大模型演进图谱</h1><div class="art"></div><aside></aside>';
          const line=document.querySelector('header');
          line.appendChild(brand);
          line.insertAdjacentHTML('beforeend','<p>1763 <i></i> 2026</p>');
          document.querySelector('.art').appendChild(platen);
        }""")
        p.locator('aside').evaluate('(el,t)=>el.textContent=t', '　 ·　 '.join([
            str(len(DATA['domains'])) + ' 条主线', str(len(DATA['chapters'])) + ' 章',
            str(len(DATA['nodes'])) + ' 个概念', str(len(DATA['sources'])) + ' 份资料']))
        p.add_style_tag(content="""
          body{margin:0;padding:0;display:block;width:1200px;height:630px;overflow:hidden}
          header{display:flex;align-items:center;justify-content:space-between;margin:0 56px;height:86px;border-bottom:1px solid #b8c7cf}
          header .brand span{font:600 31px/1 var(--serif);padding-top:6px}
          header p{display:flex;align-items:center;gap:14px;letter-spacing:.09em;color:var(--rust);font:530 23px var(--serif)}
          header p i{height:1px;width:82px;background:var(--rust);margin-top:-3px}
          h1{font:660 60px/1.1 var(--serif);text-align:center;color:#173955;margin:27px auto 12px;letter-spacing:.015em}
          .art{width:915px;margin:auto}
          .fan text{font-size:17px}
          .fan:has(a:hover) a:not(:hover){opacity:1}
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
          .art{width:1590px;padding:10px 20px;box-sizing:content-box}
          .fan text{font-size:15px}
        """)
        p.evaluate('document.fonts.ready')
        p.locator('.art').screenshot(path=TMP / 'fan.png', omit_background=True)
        b.close()
    print('Built cover and tree art.')


if __name__ == '__main__':
    artwork()
