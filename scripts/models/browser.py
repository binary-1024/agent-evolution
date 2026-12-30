"""Browser smoke test for the AI atlas. Uses a loopback server unless --site is specified."""
import argparse
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import os
from threading import Thread
from urllib.parse import urljoin
import json
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
DB=json.loads((ROOT/'models/data/atlas.json').read_text())
OFFLINE=(ROOT/'models/downloads/atlas.html').as_uri()


class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass


@contextmanager
def server(url):
    if url:
        yield url.rstrip('/')+'/'
    else:
        with ThreadingHTTPServer(('127.0.0.1',0), partial(QuietServer,directory=ROOT)) as srv:
            worker=Thread(target=srv.serve_forever,daemon=True)
            worker.start()
            try:
                yield f'http://127.0.0.1:{srv.server_port}/ai/'
            finally:
                srv.shutdown()
                worker.join()


def expect(page,sel):
    page.locator(sel).first.wait_for(state='visible')


def check_size(page):
    over=page.evaluate("""() => {
      const viewport=document.documentElement.clientWidth;
      const errors=[];
      if(document.documentElement.scrollWidth>viewport+2)errors.push('layout');
      // All three volumes share this check, including their static and offline editions.
      const panel=document.querySelector('#reader[open],#drawer[open]')||document.querySelector('body > header');
      const home=panel?.querySelector('a.library-home');
      const box=home?.getBoundingClientRect();
      if(!home || home.getAttribute('href')!=='https://binary-1024.github.io/library/' ||
         home.innerText.trim()!=='返回书房' || !home.getAttribute('aria-label')?.includes('人工智能书房') ||
         home.title!=='返回人工智能书房' || home.target || home.hasAttribute('data-home') ||
         box.width<60 || box.height<32 || box.left<0 || box.right>viewport+1 || box.top<0 || box.bottom>innerHeight)
        errors.push('library home');
      if(panel && panel.scrollWidth>panel.clientWidth+2)errors.push('navigation width');
      for(const el of document.querySelectorAll('dialog[open],.drawer-body,.sliders,.lab-metrics,.bars,.twigs,.toc .toc-sub,.heading,.node-list,footer,.net,.table,.comparison,.paper,.drawer-head,.mast,.essay,.part,.path-index,.intro-copy,.stats,.record,.field-cell,.field-reading,.case-listing,.case-cell,.field-shelf,.parallel-controls,.parallel-rows,.case-steps,.duet,.tag,.lane,.chronicle,.release-group,.milestone')){
        if(el.clientWidth>0 && el.scrollWidth>el.clientWidth+2 && getComputedStyle(el).overflowX!=='auto'){
          errors.push([el.className,el.clientWidth,el.scrollWidth,el.textContent.slice(0,30)]);
        }
      }
      return errors;
    }""")
    assert not over,(page.url,page.viewport_size,over[:6])


def routes(page,wide):
    # Hydrate each view with the production hash-change handler and read the actual DOM.
    actual=page.evaluate("""({data,wide})=>{
      const failures=[];
      let checks=0;
      function visit(path,sel,needle,kind){
        history.replaceState(null,'','#'+path);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
        const host=document.querySelector(sel);
        if(!host || !host.textContent.includes(needle)){
          failures.push([path,sel,needle]);
        }else if(kind==='layout' && (document.body.scrollWidth>window.innerWidth+2 ||host.scrollWidth>host.clientWidth+2)){
          failures.push([path,'scroll',host.clientWidth,host.scrollWidth,document.body.scrollWidth]);
        }
        checks++;
      }
      for(const [key,path,sel] of [['domains','tree','.right'],['chapters','tree','.right'],['eras','time','.right'],
        ['tours','tour','.right'],['lineages','lineage','.right'],['comparisons','compare','.right'],['labs','lab','.right']]){
        for(const r of data[key]){
          visit(path+'/'+r.id,sel,r.title,'layout');
          if(key==='labs'){
            const box=document.querySelector('[data-lab]');
            const readings=()=>[...box.querySelectorAll('.lab-metrics b')].map(x=>x.textContent);
            const check=s=>{if(JSON.stringify(s.metrics.map(p=>p[1]))!==JSON.stringify(readings()))failures.push([r.id,'metrics',readings()]);};
            check(r.initial);
            box.querySelector('[data-trial]').click();
            check(r.trial);
            for(const field of ['min','max']){
              for(const item of box.querySelectorAll('input')){item.value=item[field];item.dispatchEvent(new Event('input',{bubbles:true}))}
              if(/NaN|Infinity|undefined/.test(box.innerHTML))failures.push([r.id,field]);
              if(document.body.scrollWidth>innerWidth+2||box.scrollWidth>box.clientWidth+2)failures.push([r.id,field,'width']);
            }
            box.querySelector('[data-reset]').click();
            check(r.initial);
          }
        }
      }
      visit('time','.constellation','人工智能演进年表','layout');
      const matrix=document.querySelector('.period-grid');
      const periods=data.eras.filter(e=>e.from);
      if(matrix.tBodies[0].rows.length!==data.fields.length||matrix.tHead.rows[0].cells.length!==periods.length+1)failures.push(['timeline dimensions']);
      const dots=[...matrix.querySelectorAll('.period-spot')];
      if(dots.reduce((n,p)=>n+Number(p.textContent||1),0)!==data.fields.flatMap(f=>f.points).length)failures.push(['timeline total']);
      for(const dot of dots){
        const f=data.fields[+dot.dataset.row],e=periods[+dot.dataset.era];
        const ps=f.points.filter(p=>p.year>=e.from&&p.year<=e.to);
        if(!ps.length||ps.length!==Number(dot.textContent||1)||dot.hash!=='#time/'+e.id+'/'+f.id)failures.push(['timeline dot',dot.hash]);
        visit(dot.hash.slice(1),'.selected-period',f.title,'layout');
        const text=document.querySelector('.selected-period').textContent;
        for(const p of ps)if(!text.includes(p.note))failures.push(['timeline text',dot.hash,p.node]);
      }
      visit('field','.field-index','领域索引','layout');
      if(document.querySelectorAll('.field-cell').length!==data.fields.length)failures.push(['fields']);
      for(const f of data.fields){
        visit('field/'+f.id,'.field-reading',f.forecast,'layout');
        if(document.querySelectorAll('.field-point').length!==f.points.length)failures.push(['field points',f.id]);
        if(document.querySelectorAll('.field-catalog .tag').length!==f.nodes.length)failures.push(['field catalog',f.id]);
        if(wide)for(const p of f.points){
          visit('field/'+f.id+'/'+p.node,'.field-point[aria-current]',p.note);
          if(document.querySelector('.field-point[aria-current] .point-link')?.hash!=='#node/'+p.node)failures.push([f.id,p.node,'anchor']);
        }
        const peers=wide?data.fields.filter(o=>o.num>f.num):[data.fields.find(o=>o.id===f.peer)];
        for(const g of peers){
          visit('parallel/'+f.id+'/'+g.id,'.duet','两条线并排读','layout');
          const order=[...document.querySelectorAll('.parallel-rows [data-read]')];
          if(order.length!==f.points.length+g.points.length)failures.push([f.id,g.id,'chronology']);
        }
      }
      visit('cross','.case-listing','交汇案例','layout');
      for(const c of data.crossings){
        visit('cross/'+c.id,'.cross-reading',c.view,'layout');
        if(document.querySelectorAll('.case-steps li').length!==c.parts.length)failures.push([c.id,'case']);
      }
      visit('lineage','.right','模型谱系','layout');
      if(document.querySelectorAll('.lane-name').length!==36)failures.push(['incomplete matrix']);
      const markers=[...document.querySelectorAll('.stamp')];
      if(markers.reduce((sum,p)=>sum+(Number(p.textContent)||1),0)!==182)failures.push(['publications']);
      for(const area of data.lineages)for(const line of area.lanes)for(const p of line.points){
        const route='lineage/'+area.id+'/'+p.ref;
        const sel='.milestone[aria-current]';
        visit(route,sel,p.note,'layout');
        const active=document.querySelector(sel);
        if(!active?.querySelector('[data-copy="#'+route+'"]')||active.querySelector('h4').textContent!==p.name||
            active.querySelector('nav .tag').hash!=='#node/'+p.node||active.querySelector('.release-source').href!==new URL(data.sources.find(r=>r.id===p.ref).url).href)failures.push([route,'links']);
        const box=active?.getBoundingClientRect();
        if(box && (box.top<document.querySelector('.mast').offsetHeight||box.bottom>innerHeight))failures.push([route,'focus']);
      }
      visit('tree/all','.right','全部概念','layout');
      if(document.querySelectorAll('a.twig').length!==data.nodes.length)failures.push(['missing twigs']);
      for(const n of data.nodes){
        visit('node/'+n.id,'#drawer[open] .essay',n.name,'layout');
        const el=document.querySelector('#drawer .essay');
        for(const field of ['core','example','limit'])if(!el.textContent.includes(n[field]))failures.push([n.id,field]);
        if(el.querySelectorAll('.source').length!==n.refs.length)failures.push([n.id,'references']);
      }
      visit('tree','.right','技术全景');
      if(wide){
        for(const x of data.sources){
          const a=document.createElement('a');
          a.href=x.url;
          if(!a.hostname)failures.push(['url',x.id]);
        }
        visit('sources','.right','资料索引','layout');
        if(document.querySelectorAll('.record').length!==data.sources.length)failures.push(['missing records']);
        for(const r of document.querySelectorAll('.record'))if(!r.querySelector('.tag'))failures.push(['no backlinks']);
      }
      for(const id of ['transformer','clm','bert','moe','rlvr','ml/swarm','mdp/r1','bayes/ppo']){
        visit('map/'+id,'.right','概念关联图','layout');
        const dots=document.querySelectorAll('[data-point]');
        if(dots.length!==document.querySelectorAll('[data-step]').length ||dots.length<2)failures.push([id,'dots']);
      }
      visit('tree','.right','技术全景','layout');
      return {checks,failures:failures.slice(0,10)};
    }""",{'data':DB,'wide':wide})
    assert not actual['failures'],actual
    print('DOM routes',page.viewport_size['width'],actual['checks'],flush=True)


def check_handbook(page,base,all_pages):
    base=urljoin(base,'../models/')
    for page_id,selector,entries in [('fields','.field-reading',DB['fields']),('crossings','.cross-reading',DB['crossings'])]:
        page.goto(base+'read/'+page_id+'.html')
        expect(page,selector)
        assert page.locator(selector).count()==len(entries)
        check_size(page)
    for c in DB['chapters'] if all_pages else [DB['chapters'][28]]:
        page.goto(base+'read/'+c['id']+'.html',wait_until='load')
        page.evaluate('document.fonts.ready')
        keys=page.locator('article.essay').evaluate_all('(els)=>els.map(e=>e.id)')
        assert keys==['node-'+k for g in c['groups'] for k in g['nodes']],c['id']
        check_size(page)
    page.goto(base+'read/verify.html#node-grpo')
    expect(page,'#node-grpo')
    page.evaluate('document.fonts.ready')
    page.wait_for_function("""()=>{const y=document.getElementById('node-grpo').getBoundingClientRect().top;return y>60 && y<185}""")
    assert page.locator('.toc-node[aria-current]').get_attribute('href').endswith('#node-grpo')
    page.goto(base+'read/verify.html')
    page.locator('.rail-toggle').click()
    expect(page,'.menu-open .toc-node')
    page.locator('.toc-node[href$="#node-grpo"]').click()
    expect(page,'#node-grpo')
    assert page.locator('.rail-toggle').get_attribute('aria-expanded')=='false'
    page.wait_for_function("()=>location.hash==='#node-grpo' && document.getElementById('node-grpo').getBoundingClientRect().top<185")
    print('Handbook · navigation and chapter rendering',flush=True)


def check_timeline(page):
    page.locator('.main-nav a[data-nav="time"]').click()
    expect(page,'.period-grid')
    assert page.locator('.period-grid tbody tr').count()==len(DB['fields'])
    assert page.locator('.period-grid thead a').count()==19
    window=page.locator('.period-window')
    if page.viewport_size['width']<740:
        page.locator('.period-jumps button').last.click()
        assert window.evaluate('w=>w.scrollLeft>0&&Math.abs(w.scrollWidth-w.clientWidth-w.scrollLeft)<2')
        assert page.evaluate('document.activeElement.hash')=='#time/era-frontier'
        page.keyboard.press('ArrowDown')
        assert page.evaluate('document.activeElement.hash')=='#time/era-frontier/audio'
        page.keyboard.press('Enter')
        expect(page,'.selected-period')
        page.go_back()
        expect(page,'.period-spot.seen:focus')
        assert page.evaluate('document.activeElement.hash')=='#time/era-frontier/audio'
        assert window.evaluate('w=>w.scrollLeft>0&&Math.abs(w.scrollWidth-w.clientWidth-w.scrollLeft)<2')
        page.locator('.period-jumps button').first.click()
        assert window.evaluate('w=>w.scrollLeft')==0
    header=page.locator('thead [href="#time/era-action"]')
    header.focus()
    page.keyboard.press('ArrowDown')
    assert page.evaluate('document.activeElement.hash')=='#time/era-action/language'
    page.keyboard.press('ArrowRight')
    assert page.evaluate('document.activeElement.hash')=='#time/era-perception/language'
    page.keyboard.press('ArrowUp')
    assert page.evaluate('document.activeElement.hash')=='#time/era-perception'
    dot=page.locator('.period-spot[href="#time/era-action/logic"]')
    dot.evaluate('el=>el.scrollIntoView({block:"center",inline:"center"})')
    dot.hover()
    assert '提出人工智能研究计划' in page.locator('[data-guide]').text_content()
    assert '用程序寻找证明' in page.locator('[data-guide]').text_content()
    assert 'on' in header.get_attribute('class').split()
    def coords():
        return window.evaluate('w=>[w.scrollLeft,w.scrollTop,scrollY]')
    before=coords()
    dot.click()
    expect(page,'.selected-period')
    assert page.locator('.selected-period time').all_text_contents()==['1955','1956']
    assert page.locator('.selected-period .point-link').last.get_attribute('href')=='#node/logictheorist'
    page.go_back()
    expect(page,'.period-spot.seen')
    after=coords()
    assert all(abs(x-y)<3 for x,y in zip(before,after)), (before,after)
    header.click()
    expect(page,'.era-crumb')
    assert page.url.endswith('#time/era-action')
    assert page.locator('.selected-period').count()==0
    assert '人工智能得名' in page.locator('.right .heading').inner_text()
    page.locator('.era-crumb [href="#time"]').click()
    expect(page,'.period-grid')
    page.locator('.period-grid th [href="#field/vision"]').click()
    expect(page,'.field-reading')
    assert page.url.endswith('#field/vision')
    print('Timeline · row and column links, dated works, keyboard navigation and scroll restoration',flush=True)



def navigate(page,base):
    page.goto(base)
    expect(page,'.field-index')
    assert page.locator('.field-cell').count()==len(DB['fields'])
    assert page.locator('.diagram-mark').count()==5
    page.locator('.red-cup').click()
    expect(page,'.cross-reading')
    assert page.locator('.case-steps li').count()==7
    page.locator('.case-steps [href="#field/embodied"]').click()
    expect(page,'.field-reading')
    page.locator('.field-point .point-link').first.click()
    expect(page,'#drawer-pid')
    page.keyboard.press('ArrowRight')
    expect(page,'#drawer-forwardkin')
    page.keyboard.press('Escape')
    page.locator('#drawer').wait_for(state='hidden')
    page.locator('.next-links [href="#parallel/embodied/multimodal"]').first.click()
    expect(page,'.duet')
    page.locator('[data-compare]').nth(1).select_option('spatial')
    page.wait_for_url('**#parallel/embodied/spatial')
    page.locator('.swap').click()
    page.wait_for_url('**#parallel/spatial/embodied')
    page.locator('.common-read summary').first.click()
    expect(page,'.common-read .tag')
    page.locator('.parallel-rows .minor').first.click()
    expect(page,'.field-point[aria-current]')
    page.keyboard.press('/')
    page.locator('#search input').fill('计算机视觉')
    page.locator('#search .hit[href="#field/vision"]').first.click()
    expect(page,'.field-reading .next-links a[href="#parallel/vision/language"]')
    page.keyboard.press('/')
    page.locator('#search input').fill('蜂群如何找到新出口')
    page.locator('#search .hit[href="#cross/swarm"]').click()
    expect(page,'.cross-reading')
    check_timeline(page)
    page.locator('.main-nav a[data-nav="tree"]').click()
    expect(page,'.tree-row')
    page.locator('.tree-title[href="#tree/learners"]').click()
    expect(page,'.subtree')
    assert page.locator('.subtree[open]').count()==1
    page.locator('button[data-action="unfold"]').click()
    assert page.locator('.subtree[open]').count()==5
    page.locator('a.twig[href="#node/bayes"]').click()
    expect(page,'#drawer[open] #essay-title')
    assert '贝叶斯' in page.locator('#drawer #essay-title').inner_text()
    page.keyboard.press('ArrowRight')
    page.wait_for_url('**#node/mle')
    expect(page,'#drawer-mle')
    page.keyboard.press('ArrowLeft')
    page.wait_for_url('**#node/bayes')
    expect(page,'#drawer-bayes')
    page.keyboard.press('Escape')
    page.wait_for_url('**#tree/learners')
    page.locator('#drawer').wait_for(state='hidden')
    assert page.locator('.subtree[open]').count()==5
    page.keyboard.press('/')
    find=page.locator('#search input')
    find.fill('Transformer')
    find.press('Enter')
    page.wait_for_url('**#node/transformer')
    expect(page,'#drawer-transformer')
    assert page.locator('#drawer .source').first.get_attribute('href').startswith('https://')
    page.locator('#drawer .crossrefs [href="#map/transformer"]').click()
    expect(page,'[data-endpoints="transformer/"]')
    page.locator('[data-pick="1"]').click()
    find.fill('GRPO')
    find.press('Enter')
    page.wait_for_url('**#map/transformer/grpo')
    # The single-node view has a non-clickable arrow while hashchange is pending.
    # Wait for the two-endpoint route, then compare the ordered targets, not labels.
    expect(page,'[data-endpoints="transformer/grpo"] a.reverse[href="#map/grpo/transformer"]')
    def steps():
        return page.locator('[data-step]').evaluate_all('items => items.map(a=>a.hash)')
    first=steps()
    assert first[0]=='#node/transformer' and first[-1]=='#node/grpo',first
    assert len(first)>2
    page.locator('[data-step="1"]').hover()
    assert page.locator('[data-point="1"].lit').count()==1
    page.locator('.reverse').click()
    expect(page,'[data-endpoints="grpo/transformer"]')
    backwards=steps()
    assert first==backwards[::-1],(first,backwards)
    page.go_back()
    expect(page,'[data-endpoints="transformer/grpo"]')
    page.go_forward()
    expect(page,'[data-endpoints="grpo/transformer"]')
    page.locator('.main-nav [data-nav="tour"]').click()
    expect(page,'.journey')
    page.locator('[href="#tour/swarm-guide"].rail-link').click()
    expect(page,'a.stop[href="#node/swarm"]')
    page.locator('a.stop[href="#node/swarm"]').click()
    expect(page,'#drawer[open]')
    expect(page,'#drawer-swarm')
    assert page.locator('#drawer .drawer-head span').first.text_content().endswith('/ 10')
    other='https://binary-1024.github.io/agent-evolution/' if base==OFFLINE else '../'
    for dest in ('#node/swarm','evals/#node/swarm'):
        assert page.locator(f'#drawer .crossrefs a[href="{other}{dest}"]').count()==1
    page.locator('#drawer [data-action="close"]').click()
    page.locator('#drawer').wait_for(state='hidden')
    page.locator('[data-nav="lab"]').click()
    page.locator('.rail-link[href="#lab/grpo"]').click()
    expect(page,'[data-lab="grpo"]')
    page.locator('[data-trial]').click()
    assert page.locator('.lab-metrics b').all_text_contents()==['1','0','0']
    page.locator('[data-reset]').click()
    page.locator('input#lab-s1').press('End')
    assert page.locator('.lab-metrics b').first.inner_text()=='0.75'
    page.locator('button.search-open').click()
    find.fill('Qwen4')
    find.press('Enter')
    page.wait_for_url('**#lineage/chinese/q4')
    expect(page,'.milestone[aria-current] [data-copy="#lineage/chinese/q4"]')
    page.locator('.milestone[aria-current] .tag').click()
    expect(page,'#drawer-q4')
    page.keyboard.press('Escape')
    page.locator('#drawer').wait_for(state='hidden')
    page.locator('.main-nav [data-nav="lineage"]').click()
    expect(page,'.chronicle')
    release=page.locator('.stamp[href="#lineage/services/gpt4"]')
    release.evaluate('el=>el.scrollIntoView({block:"center"})')
    page.evaluate('document.fonts.ready')
    release.evaluate("""el=>el.addEventListener('click',()=>window.clickedAt=window.scrollY,{once:true})""")
    release.click()
    y=page.evaluate('window.clickedAt')
    assert y>200,y
    expect(page,'.milestone[aria-current] .release-label')
    assert page.locator('.milestone[aria-current] h4').inner_text()=='GPT-4'
    page.go_back()
    expect(page,'.chronicle')
    page.evaluate('document.fonts.ready')
    restored=page.evaluate('window.scrollY')
    assert abs(restored-y)<3, (restored,y)
    page.locator('button.search-open').click()
    find.fill('2017')
    assert page.locator('#search .hit time').count()>10
    find.fill('模型')
    page.locator('[data-action="all-hits"]').click()
    assert page.locator('#search .hit').count()>48
    find.fill('#160')
    find.press('Enter')
    expect(page,'#filter')
    assert page.locator('.record').count()==1
    page.locator('.record summary').click()
    expect(page,'.record .tag[href="#node/transformer"]')
    page.locator('#filter').fill('#308')
    page.locator('.record summary').click()
    expect(page,'.record .tag[href="#lineage/chinese/q4"]')
    page.locator('#filter').fill('2026')
    assert page.locator('.record').count()==sum(s['year']==2026 for s in DB['sources'])
    page.locator('#filter').fill('arxiv.org')
    assert page.locator('.record').count()>100
    check_size(page)
    print('Interactions · search, chooser, path reversal, back/forward, lineages, reader, labs, references',flush=True)


def mobile(page,base):
    for width,height in [(320,705),(390,844),(740,900),(768,1024),(860,955),(861,971),(1048,761),(1051,850),(1270,896),(1440,960)]:
        page.set_viewport_size({'width':width,'height':height})
        page.goto(base)
        expect(page,'.field-index')
        page.evaluate('document.fonts.ready')
        check_size(page)
        assert page.locator('.plate [data-tip]').count()==len(DB['nodes'])
        for key in ['field/embodied','cross/cup','parallel/vision/language','cross','tree','time','time/era-action/logic','time/era-frontier','tree/all','tree/transformer','lineage','tour/swarm-guide','lineage/chinese/q4','compare/expert-or-swarm','lab/kv','lab/rule-chain','lab/paired-images','map/transformer','node/swarm']:
            page.evaluate('key=>location.hash=key',key)
            page.wait_for_function("""key=>location.hash.slice(1)===key && (key.startsWith('node')?document.querySelector('#drawer[open] #essay-title'):document.querySelector('.main-nav [aria-current]')?.getAttribute('data-nav')===key.split('/')[0])""",arg=key)
            check_size(page)
        if width in (320,390,768,1051,1440):
            page.goto(urljoin(base,'../models/read/verify.html#node-grpo'))
            page.evaluate('document.fonts.ready')
            check_size(page)
    print('Responsive · 10 widths from 320 to 1440',flush=True)


def offline(pw_browser):
    context=pw_browser.new_context(viewport={'width':390,'height':844},offline=True)
    page=context.new_page()
    page.set_default_timeout(6000)
    traffic=[]
    errors=[]
    page.on('request',lambda r:traffic.append(r.url) if r.url.startswith('http') else None)
    page.on('pageerror',lambda e:errors.append(str(e)))
    navigate(page,OFFLINE)
    for key,sel in [('fields/field-embodied','#field-embodied'),('crossings/cross-cup','#cross-cup')]:
        page.goto(OFFLINE+'#read/'+key)
        expect(page,sel)
        check_size(page)
    page.goto(OFFLINE+'#read/verify/node-grpo')
    expect(page,'article#node-grpo')
    page.wait_for_function("""()=>{const y=document.getElementById('node-grpo').getBoundingClientRect().top;return y>60 && y<185}""")
    check_size(page)
    page.locator('.toc .back').first.click()
    expect(page,'.paper-index')
    page.locator('.main-nav a[data-nav="tree"]').click()
    expect(page,'.tree-row')
    assert not errors and not traffic,(errors,traffic)
    context.close()
    print('Offline HTML · no HTTP requests',flush=True)


def run(site,full=False):
    with sync_playwright() as pw,server(site) as base:
        path=os.getenv('ATLAS_CHROMIUM')
        b=pw.chromium.launch(**({'executable_path':path} if path else {}))
        ctx=b.new_context(viewport={'width':1440,'height':960})
        page=ctx.new_page()
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
        page.set_default_timeout(25000 if site else 7000)
        navigate(page,base)
        page.goto('about:blank')
        page.goto(base+'#node/grpo')
        expect(page,'#drawer[open]')
        page.locator('#drawer [data-action="close"]').click()
        expect(page,'.cluster')
        page.goto(base+'#downloads')
        expect(page,'#downloads[open]')
        downloads=page.locator('#downloads [download]').evaluate_all('(links)=>links.map(a=>a.href)')
        assert len(downloads)==10 and len(set(downloads))==10,downloads
        assert urljoin(base,'../models/downloads/fields.opml') in downloads
        assert all('/models/' in d or '/output/' in d for d in downloads),downloads
        page.keyboard.press('Escape')
        page.goto(urljoin(base,'../#node/swarm'))
        page.locator('#entry-body a[href$="ai/#node/swarm"]').click()
        expect(page,'#drawer[open] .essay')
        page.locator('#drawer .crossrefs a[href="../#node/swarm"]').click()
        expect(page,'#reader[open] #entry-title')
        page.goto(urljoin(base,'../models/#field/vision'))
        expect(page,'.field-reading')
        page.goto(urljoin(base,'../models/#node/transformer'))
        expect(page,'#drawer-transformer')
        page.goto(base)
        expect(page,'.field-index')
        if full:
            mobile(page,base)
            for w in (320,1440):
                page.set_viewport_size({'width':w,'height':900})
                page.goto(base+'#tree')
                expect(page,'.tree-row')
                routes(page,w==1440)
        page.set_viewport_size({'width':390,'height':844})
        check_handbook(page,base,full)
        assert not errors,errors
        print('Online · cross-volume links, deep routes, download menu',flush=True)
        ctx.close()
        offline(b)
        b.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site',help='AI Atlas base URL (defaults to a local ephemeral port)')
    parser.add_argument('--full',action='store_true',help='Sweep every essay, handbook chapter, analysis and slider')
    args=parser.parse_args()
    run(args.site,args.full)
