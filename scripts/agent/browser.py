"""Check the actual first-volume site, original routes and network-free exports."""
import argparse
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
from scripts.models.browser import server,expect,check_size

DATA=json.loads((ROOT/'data/atlas.json').read_text())
OFFLINE=(ROOT/'agent-evolution.html').as_uri()
READER=(ROOT/'output/agent-atlas-reader.html').as_uri()

def navigate(p,base,path='',selector='#article[aria-busy="false"]'):
    p.goto(base+('#'+path if path else ''))
    expect(p,selector)
    p.evaluate('document.fonts.ready')
    check_size(p)

def errors_for(p):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    return errors

def click(p,sel):
    p.locator(sel).first.click()

def search(p,term):
    if p.locator('#search[open]').count():p.keyboard.press('Escape')
    p.keyboard.press('Control+k')
    expect(p,'#search[open]')
    p.locator('#query').fill(term)
    expect(p,'#hits .hit')

def interaction(p,base):
    navigate(p,base,'','.invitation')
    assert p.locator('[data-point]').count()==426
    assert p.locator('.canopy-group').count()==12
    assert p.locator('.trail-summary').count()==12
    leaf=p.locator('[data-point="swarm"] circle')
    leaf.hover()
    expect(p,'[data-point="swarm"].selected-leaf')
    assert DATA['nodes']['swarm']['name'] in p.locator('#branch-note').inner_text()
    leaf.click()
    expect(p,'#reader[open] .entry-hook')
    check_size(p)
    assert p.url.endswith('#node/swarm')
    p.keyboard.press('Escape')
    p.wait_for_function('()=>!document.querySelector("#reader").open')
    p.mouse.move(8,20)
    group=p.locator('.canopy-group[data-bough=team]')
    group.focus()
    p.keyboard.press('ArrowRight')
    assert group.get_attribute('href')=='#node/'+group.locator('[data-point]').first.get_attribute('data-point')
    p.keyboard.press('Escape')
    assert group.get_attribute('href')=='#tree/team'
    click(p,'.canopy-group[data-bough="team"] .art-key text')
    expect(p,'.track-page')
    assert p.url.endswith('#tree/team')
    assert p.locator('.node').count()==51
    click(p,'[data-action="list"]')
    assert p.locator('.node-line').count()==51
    assert p.locator('.read-group .read-more').count()==10
    click(p,'.node-line[href="#node/swarm"]')
    expect(p,'#reader[open] #entry-prose[aria-busy="false"] .entry-hook')
    assert '一通电话' in p.locator('.entry-hook').inner_text()
    assert p.locator('#entry-body .ties li').count()==4
    for url in ['ai/#node/swarm','evals/#node/']:
        assert p.locator('#entry-body a[href*="'+url+'"]').count()
    p.keyboard.press('ArrowRight')
    expect(p,'#entry-prose[aria-busy="false"] .entry-hook')
    assert p.url.endswith('#node/parl'),p.url
    p.keyboard.press('Escape')
    p.wait_for_function('()=>!document.querySelector("#reader").open')
    assert p.url.endswith('#tree/team')
    click(p,'[data-action="tree"]')
    click(p,'.main-nav [data-section=case]')
    expect(p,'.decision')
    click(p,'[data-choice="b"]')
    expect(p,'.consequence[data-result="good"]')
    assert p.url.endswith('#case/swarm/b')
    p.reload()
    expect(p,'.consequence[data-result="good"]')
    click(p,'[data-choice="a"]')
    expect(p,'.consequence[data-result="bad"]')
    click(p,'.main-nav [data-section=lab]')
    expect(p,'.lab-bench')
    assert p.url.endswith('#lab/swarm')
    sent=lambda:p.locator('.record tbody td:nth-child(3)').all_text_contents()
    assert sent()==['2 封','1 封','1 封','1 封']
    p.locator('#dial-1').select_option('1')
    p.locator('#dial-2').select_option('1')
    assert sent()==['1 封','0 封','0 封','1 封']
    click(p,'[data-sample="2"]')
    assert p.url.endswith('#lab/swarm/2-1-1')
    assert '完整' in p.locator('.report').inner_text()
    p.reload()
    expect(p,'[data-sample="2"][aria-pressed="true"]')
    assert sent()==['1 封','0 封','0 封','1 封']
    click(p,'[data-preset="reset"]')
    assert sent()[0]=='2 封'
    click(p,'.main-nav [data-section=lineage]')
    expect(p,'.neighbors')
    click(p,'[data-side="end"] summary')
    pick=p.locator('[data-side="end"] input')
    pick.fill('OpenAI Agents SDK')
    pick.press('ArrowDown')
    p.keyboard.press('Enter')
    expect(p,'.connection')
    assert p.url.endswith('#lineage/swarm/sdk'),p.url
    click(p,'.tie-kinds a:has-text("接续")')
    assert '接续 →' in p.locator('.connection').inner_text()
    click(p,'a.swap')
    assert '接续 ←' in p.locator('.connection').inner_text()
    click(p,'.tie-kinds a:has-text("对照")')
    assert '清除筛选' in p.locator('.field-example').inner_text()
    click(p,'.field-example a')
    expect(p,'.connection')
    navigate(p,base,'time/all','.time-sheet')
    if not p.locator('.time-sheet[open]').count():click(p,'.time-sheet summary')
    cells=p.locator('[data-turn-count]')
    assert sum(int(a) for a in cells.all_text_contents())==100
    click(p,'[href="#time/team/at/distributed"]')
    expect(p,'#period-distributed.at-period')
    assert p.locator('.at-period .moment').count()==3
    p.locator('#time-b').select_option('trust')
    assert p.url.endswith('#time/team/trust')
    assert p.locator('.double .moment').count()==17
    click(p,'[data-period=scaling]')
    assert p.evaluate('document.activeElement.id')=='period-scaling'
    click(p,'[data-jump-top]')
    p.locator('#time-a').select_option('all')
    assert p.locator('.moment').count()==100
    navigate(p,base,'tree/nodes','.fold-tree')
    assert p.locator('.node').count()==426
    click(p,'.fold-tree')
    assert p.locator('.full-tree details[open]').count()==0
    click(p,'.fold-tree')
    assert p.locator('.full-tree details[open]').count()==12
    click(p,'[data-action="list"]')
    assert p.locator('.node-line').count()==426
    assert p.locator('.read-group .read-more').count()==93
    click(p,'[data-action="tree"]')
    search(p,'蜂群')
    assert p.locator('.hit').first.get_attribute('href')=='#node/swarm'
    p.keyboard.press('Enter')
    expect(p,'#reader[open] .entry-hook')
    click(p,'#reader [href="#lineage/swarm"]')
    expect(p,'.neighbors')
    p.go_back()
    expect(p,'#reader[open] .entry-hook')
    click(p,'#reader [data-action="close"]')
    p.wait_for_function('()=>!document.querySelector("#reader").open')
    search(p,'#437')
    assert p.locator('.hit').first.get_attribute('href').endswith('read/applications.html#chapter-applications')
    search(p,'#494')
    assert p.locator('.hit').first.get_attribute('href')=='#node/shield'
    search(p,'歪掉的盒盖')
    click(p,'#hits [href="#case/lesson"]')
    expect(p,'.scenario')
    click(p,'.main-nav [data-section=sources]')
    expect(p,'#ref-query')
    for q in ['437','＃２１２','494']:
        p.locator('#ref-query').fill(q)
        assert p.locator('#ref-results .reference').count()==1
        assert p.locator('#ref-results .reference .citation-tags a').count()
    p.locator('#ref-query').fill('')
    click(p,'[data-action="ref-next"]')
    assert p.locator('#ref-results .ref-no').first.inner_text()=='026'
    click(p,'[data-action="download"]')
    expect(p,'#shelf[open]')
    assert p.locator('#shelf [download]').count()==10
    p.keyboard.press('Escape')
    print('Reader, history, search, filters, decisions, interactive chronology and table replay',flush=True)

def exercises(p,base):
    navigate(p,base,'tree/all','.trail-summary')
    failures=p.evaluate(r"""data=>{
      const bad=[];
      const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
      let path;
      const test=(v,...details)=>{if(!v)bad.push([path,...details])};
      const width=()=>{
        test(document.documentElement.scrollWidth<=innerWidth+1,'viewport',document.documentElement.scrollWidth);
        for(const el of all('.article,.mast-inner,.main-nav,.report,.dials,.intro,.figures,.neighbors,.wood-row,.wood-section,.trail-summary,.field-example,.time-fields,.chapter-top,.paper-body,.record table,.modal')){
          test(!el.clientWidth||el.scrollWidth<=el.clientWidth+2,el.className,el.scrollWidth,el.clientWidth);
        }
      };
      function show(route,check){
        path=route;
        history.replaceState(null,'','#'+path);
        dispatchEvent(new PopStateEvent('popstate'));
        test(!!$(check),check);width();
      }
      for(const t of data.tracks){
        show('tree/'+t.id,'.track-page');
        test(all('.node').length===t.groups.flatMap(([f,i])=>data.families[f].groups[i].nodes).length,'tree');
        show('time/'+t.id,'.period');
        test(all('.moment').length===t.points.length,'turns');
        show('lineage/'+t.roots[0],'.neighbors');
      }
      for(const c of data.cases){
        show('case/'+c.id,'.decision');
        for(const el of all('[data-choice]')){
          el.click();test(!!$('.consequence'),'decision');width();
        }
        test(all('.scene-steps li').length===4,'steps');
        test($('.across a').href.endsWith('ai/#'+c.ai),'AI link');
        test(all('.across a').at(-1).href.endsWith('evals/#'+c.evaluation),'eval link');
        show('lab/'+c.id,'.experiment');
        const initial=$('.report').innerText;
        for(const el of all('[data-preset]')){
          el.click();test(!!$('.experiment-plate svg'),'svg');width();
          test(!/NaN|undefined|Infinity/.test($('#lab-result').innerHTML),'result');
        }
        test($('.report').innerText===initial,'reset');
        for(const prop of ['min','max']){
          for(const dial of all('[data-dial]')){
            dial.value=dial.tagName==='SELECT'?dial.options[prop==='min'?0:dial.length-1].value:dial[prop];
            dial.dispatchEvent(new Event('input',{bubbles:true}));
          }
          width();
        }
      }
      show('time/all','.time-sheet');
      $('.time-sheet').open=true; width();
      show('time/team/trust','.double');
      show('lineage/swarm/sdk','.connection');
      for(const e of data.eras)show('era/'+e.id,'.wood-row');
      for(const r of data.routes)show('compare/'+r.id,'.wood-row');
      for(const f of Object.values(data.families))show('topics/'+f.domain+'/'+f.id,'.wood-row');
      show('topics/nodes','.full-tree');test(all('.node').length===426,'leaves');
      show('tree/nodes','.full-tree');test(all('.node').length===426,'leaves');
      $('[data-action="list"]').click();width();
      $('[data-action="tree"]').click();
      show('tree/all','.invitation');
      return bad;
    }""",DATA)
    assert not failures,(p.viewport_size,failures[:9])
    print('Navigation and 12 labs ·',p.viewport_size['width'],'px',flush=True)

def matrix(p,base):
    navigate(p,base,'time/all','.time-sheet')
    if not p.locator('.time-sheet[open]').count():click(p,'.time-sheet summary')
    click(p,'.turn-shift [data-column=last]')
    assert p.evaluate('document.activeElement.hash')=='#era/managed'
    p.keyboard.press('ArrowDown')
    assert p.evaluate('document.activeElement.hash')=='#time/memory/at/managed'
    p.keyboard.press('Enter')
    expect(p,'.at-period#period-managed')
    assert p.locator('.at-period .moment').count()==1
    p.go_back()
    expect(p,'.time-sheet[open] .revisited:focus')
    assert p.evaluate('document.activeElement.hash')=='#time/memory/at/managed'
    assert p.locator('.turn-scroll').evaluate('w=>w.scrollLeft>0&&w.scrollWidth-w.clientWidth-w.scrollLeft<2')
    p.keyboard.press('ArrowLeft')
    assert p.evaluate('document.activeElement.hash.startsWith("#time/memory/at/")')
    click(p,'.turn-shift [data-column=first]')
    p.keyboard.press('ArrowDown')
    assert p.evaluate('document.activeElement.hash')=='#time/agency/at/origins'
    assert p.locator('.turn-scroll').evaluate('w=>w.scrollLeft===0')
    check_size(p)
    print('Matrix · keyboard navigation, focus and scroll restoration',flush=True)


def essays(p,base,all_nodes):
    navigate(p,base,'tree/all','.trail-summary')
    entries={k:entry for f in (ROOT/'data/essays').glob('*.json')
             for k,entry in json.loads(f.read_text()).get('entries',{}).items()}
    # One concept from every file still checks all on-demand assets on a quick run.
    targets=list(DATA['nodes']) if all_nodes else [f['nodes'][0] for f in DATA['families'].values()]
    failures=p.evaluate(r"""async ({data,entries,targets})=>{
      const bad=[];
      const one=s=>document.querySelector(s);
      const edges=data.bridges.flatMap(e=>[e.start,e.end]);
      for(const key of targets){
        history.replaceState(null,'','#node/'+key);
        dispatchEvent(new PopStateEvent('popstate'));
        const n=data.nodes[key],entry=entries[key],prose=one('#entry-prose');
        if(!prose){bad.push([key,'no article']);break}
        if(prose.ariaBusy!=='false')await new Promise(resolve=>{
          const change=new MutationObserver(()=>{change.disconnect();resolve()});
          change.observe(prose,{attributes:true,attributeFilter:['aria-busy']});
        });
        const test=(ok,detail)=>{if(!ok)bad.push([key,detail])};
        const body=one('#entry-body');
        test(one('#reader').open&&one('#entry-title').textContent===n.name,'title');
        for(const s of [entry.title,entry.idea,entry.example])test(prose.textContent.includes(s),'prose');
        for(const s of [n.how,n.limit])test(body.textContent.includes(s),'technical note');
        test(body.querySelectorAll('.ties li').length===edges.filter(id=>id===key).length,'links');
        test(body.querySelectorAll('.reference').length===n.refs.length,'refs');
        test(body.querySelector('a[href="#lineage/'+key+'"]'),'graph');
        for(const el of [body,one('#reader'),prose]){
          test(el.scrollWidth<=el.clientWidth+2,['width',el.id,el.clientWidth,el.scrollWidth]);
        }
      }
      return bad;
    }""",{'data':DATA,'entries':entries,'targets':targets})
    assert not failures,(p.viewport_size,failures[:8])
    p.keyboard.press('Escape')
    p.wait_for_function('()=>!document.querySelector("#reader").open')
    print(len(targets),'essays ·',p.viewport_size['width'],'px',flush=True)


def legacy(p,base):
    for path,node in [('family/agent/situated','situated'),('map/collective/swarm','swarm'),('era/connect/swarm','swarm')]:
        navigate(p,base,path,'#reader[open] .entry-hook')
        assert p.locator('#entry-title').text_content()==DATA['nodes'][node]['name']
        p.keyboard.press('Escape')
        p.wait_for_function('()=>!document.querySelector("#reader").open')
    for path,count in [('map',426),('topics/nodes',426),('era/policy',30),
                       ('route/swarm',sum(len(g['nodes']) for g in DATA['routes'][0]['groups'])),
                       ('topics/base/agent',len(DATA['families']['agent']['nodes']))]:
        navigate(p,base,path,'.wood-row')
        assert p.locator('#article .node').count()==count,path
    print('Legacy links ·',base,flush=True)


def references(p,base,all_pages):
    navigate(p,base,'case/swarm','.scenario')
    for dest,sel,title in [('ai/#cross/swarm','.cross-reading','蜂群如何找到新出口'),
                           ('evals/#case/swarm','.right','蜂群交接谁负责？')]:
        click(p,'.across a[href="'+dest+'"]')
        expect(p,sel)
        assert title in p.locator(sel).inner_text()
        p.go_back()
        expect(p,'.scenario')
    handbook(p,urljoin(base,'read/index.html'))
    if all_pages:
        for f in DATA['families'].values():
            p.goto(urljoin(base,'read/'+f['id']+'.html'))
            expect(p,'article.note')
            assert p.locator('article.note').evaluate_all('els=>els.map(e=>e.id)')==['node-'+n for n in f['nodes']]
            check_size(p)
    print('Cross-volume navigation, handbook, concept search',flush=True)


def handbook(p,base):
    p.goto(base+'#track-team')
    expect(p,'#track-team')
    assert p.locator('.field').count()==12
    assert '同一份稿件' in p.locator('#track-team').inner_text()
    click(p,'#track-team .decision-note summary')
    expect(p,'#track-team .decision-note[open] p')
    check_size(p)
    click(p,'.lookup summary')
    p.locator('.lookup input').fill('蜂群')
    assert p.locator('.lookup li:visible').first.get_attribute('data-key')=='swarm'
    p.locator('.lookup input').press('Enter')
    expect(p,'#node-swarm')
    assert '一通电话' in p.locator('#node-swarm').inner_text()
    assert p.url.endswith('#node-swarm')
    check_size(p)


def sharing(p,base):
    # Keep the user's clipboard untouched and exercise the browser's fallback too.
    p.evaluate("""()=>Object.defineProperty(navigator,'clipboard',{value:{
      writeText:async href=>{window.shared=href;if(window.deny)throw Error('denied')}
    },configurable:true})""")
    for path in ['case/swarm/b','time/team/trust','lineage/swarm/sdk','lab/swarm/1-1-1',
                 'node/swarm','family/agent/situated']:
        node=path.startswith(('node/','family/'))
        navigate(p,base,path,'#reader[open] .entry-hook' if node else '.share-row')
        sel='#reader' if node else '.share-row'
        desired='https://binary-1024.github.io/agent-evolution/#'+('node/situated' if path.startswith('family/') else path)
        for deny in (False,True):
            p.evaluate('deny=>{window.deny=deny;window.shared=null}',deny)
            click(p,sel+' button[data-action=share]')
            assert p.evaluate('window.shared')==desired,path
            if deny:
                expect(p,sel+' input')
                assert p.locator(sel+' input').input_value()==desired
        if node:
            p.keyboard.press('Escape')
            p.wait_for_function('()=>!document.querySelector("#reader").open')
        if path.startswith('lab'):
            click(p,'[data-preset="0"]')
            assert p.url.endswith('#lab/swarm/1-0-1')
            assert not p.locator('.share-row input').is_visible()
            click(p,'[data-preset="1"]')
            assert p.url.endswith('#lab/swarm/1-1-1')
    print('Canonical links with selections and copy fallback',flush=True)


def offline(browser,full):
    ctx=browser.new_context(offline=True,viewport={'width':390,'height':844})
    p=ctx.new_page()
    errors=errors_for(p)
    requests=[]
    p.on('request',lambda req:requests.append(req.url) if req.url.startswith(('http:','https:')) else None)
    navigate(p,OFFLINE,'','.invitation')
    click(p,'.invitation .solid')
    expect(p,'.scenario')
    click(p,'[data-choice=b]')
    expect(p,'.consequence[data-result=good]')
    click(p,'.try-now .solid')
    expect(p,'.record')
    click(p,'[data-preset="1"]')
    assert p.locator('.record tbody td:nth-child(3)').all_text_contents()==['1 封','0 封','0 封','1 封']
    p.locator('#select-index').select_option('#lab/intent')
    expect(p,'input[type=range]')
    p.locator('#dial-0').press('End')
    assert p.url.endswith('#lab/intent/26-0-0')
    p.reload()
    expect(p,'input[type=range]')
    assert p.locator('#dial-0').input_value()=='26'
    search(p,'蜂群')
    p.keyboard.press('Enter')
    expect(p,'#reader[open] .entry-hook')
    p.keyboard.press('Escape')
    p.wait_for_function('()=>!document.querySelector("#reader").open')
    legacy(p,OFFLINE)
    sharing(p,OFFLINE)
    essays(p,OFFLINE,full)
    handbook(p,READER)
    assert p.locator('article.note').count()==426
    assert p.locator('.analysis').count()==272
    assert not requests,requests
    assert not errors,errors
    ctx.close()
    print('Two standalone editions · no HTTP requests',flush=True)


def run(site,full):
    with sync_playwright() as pw,server(site) as url:
        base=url if site else urljoin(url,'../')
        chrome=os.getenv('ATLAS_CHROMIUM')
        b=pw.chromium.launch(**({'executable_path':chrome} if chrome else {}))
        p=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
        errors=errors_for(p)
        interaction(p,base)
        legacy(p,base)
        sharing(p,base)
        exercises(p,base)
        essays(p,base,full)
        if full:
            for w in (320,390,768,821,1051):
                p.set_viewport_size({'width':w,'height':844})
                exercises(p,base)
                if w==320:essays(p,base,True)
        p.set_viewport_size({'width':390,'height':844})
        matrix(p,base)
        references(p,base,full)
        assert not errors,errors
        p.context.close()
        offline(b,full)
        b.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site',help='Agent Atlas root URL. Defaults to a local temporary server.')
    parser.add_argument('--full',action='store_true',help='Check all essays, chapter pages and responsive layouts')
    args=parser.parse_args()
    run(args.site,args.full)
