"""Test actual Eval Atlas views, local evidence handling and cross-book navigation."""
import argparse
import json
import os
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from scripts.models.browser import check_size, expect, server

BASE = ROOT / "evals"
DATA = json.loads((BASE / "data/atlas.json").read_text())
OFFLINE = (BASE / "downloads/atlas.html").as_uri()


def check_routes(page):
    report = page.evaluate(r"""data=>{
      let count=0;
      const bad=[];
      const one=s=>document.querySelector(s);
      const all=s=>[...document.querySelectorAll(s)];
      let at;
      const check=(ok,...args)=>{if(!ok)bad.push([at,...args])};
      function show(path,needle,host='.right'){
        at=path;
        history.replaceState(null,'','#'+path);
        dispatchEvent(new HashChangeEvent('hashchange'));
        const el=one(host);
        check(el?.textContent.includes(needle),'missing',needle);
        check(document.documentElement.scrollWidth<=innerWidth+1,'page width',document.documentElement.scrollWidth);
        if(el){
          check(el.scrollWidth<=el.clientWidth+2,'host width',el.scrollWidth,el.clientWidth);
          check(!/(NaN|undefined|Infinity)/.test(el.innerHTML),'undefined');
        }
        count++;
      }
      for(const [type,section] of [['tree','domains'],['tree','chapters'],['time','eras'],['tour','tours'],['compare','comparisons']]){
        for(const r of data[section])show(type+'/'+r.id,r.title);
      }
      show('tree/all','全部概念');
      check(all('a.twig').length===data.nodes.length,'missing essays');
      for(const n of data.nodes){
        show('node/'+n.id,n.name,'#drawer[open] .essay');
        const essay=one('#drawer .essay');
        for(const k of ['alias','question','core','example','limit'])check(essay.textContent.includes(n[k]),k);
        check(essay.querySelectorAll('.source').length===n.refs.length,'references');
        check(one('.drawer-body').scrollWidth<=one('.drawer-body').clientWidth+2,'essay width');
      }
      show('tree','评测全景');
      for(const [a,b] of data.mapExamples){
        show('map/'+a+'/'+b,'概念关联图');
        check(all('[data-point]').length===all('[data-step]').length&&all('[data-step]').length>1,'map points');
      }
      for(const l of data.labs){
        show('lab/'+l.id,l.title);
        const box=one('.experiment');
        function snapshot(s){
          check(JSON.stringify(all('.lab-metrics b').map(el=>el.textContent))===JSON.stringify(s.metrics.map(m=>m[1])),'answers');
          for(const formula of s.formula)check(box.textContent.includes(formula),'formula',formula);
        }
        snapshot(l.initial);
        one('[data-trial]').click();
        snapshot(l.trial);
        for(const end of ['min','max']){
          for(const control of all('.sliders input[type=range]')){
            control.value=control[end];
            control.dispatchEvent(new Event('input',{bubbles:true}));
          }
          check(!/NaN|undefined|Infinity/.test(box.innerHTML),'lab',end);
          for(const e of all('.experiment,.lab-panel,.lab-result,.lab-label,.lab-control,.lab-metrics,.lab-formula,.bars')){
            check(e.scrollWidth<=e.clientWidth+2,'lab width',e.className,e.clientWidth,e.scrollWidth);
          }
          check(all('.lab-number input').every(e=>e.validity.valid),'invalid controls');
        }
        one('[data-reset]').click();snapshot(l.initial);
      }
      show('evolution','技术演进','.method-home');
      check(all('.method-slot').length===data.methods.length,'missing histories');
      check(!one('.balance,#practice-sheet,[data-guess]'),'exercise leaked into opening');
      show('overview','从一个答案到一整套系统');
      for(const v of data.overview)show('overview/'+v.id,v.limit);
      show('time','评测技术演进年表');
      check(all('.method-matrix td a').reduce((n,a)=>n+Number(a.textContent),0)===181,'technical matrix');
      for(const m of data.methods){
        show('evolution/'+m.id,m.question);
        for(const k of ['core','example','now','view','forecast'])check(one('.method-reader').textContent.includes(m[k]),k);
        check(all('.method-event').length===m.points.length,'number of events');
        check(all('.facet-summary div').length===data.lenses.length,'facets');
        for(const p of m.points){
          show('evolution/'+m.id+'/'+p.ref,p.note);
          const article=one('.method-event[aria-current]');
          check(article?.textContent.includes(p.label),'wrong selected turn');
          check(article?.querySelector('a[data-read]')?.dataset.read===p.node,'concept link');
          check(article?.querySelector('a[target]')?.href===new URL(data.sources.find(s=>s.id===p.ref).url).href,'source link');
        }
        for(const other of data.methods.filter(o=>o!==m)){
          show('duet/'+m.id+'/'+other.id,other.view);
          check(all('.duet-row .method-event').length===m.points.length+other.points.length,'duet count');
        }
      }
      show('lens','评测的五个视角');
      for(const l of data.lenses){
        show('lens/'+l.id,l.example);
        check(all('.term-glossary article').length===l.terms.length,'terms');
        for(const t of l.terms){
          show('lens/'+l.id+'/'+t.id,t.limit);
          const fit=o=>o.facets[l.id].includes(t.id);
          check(one('.term-nav [aria-current]')?.textContent===t.title,'active');
          show('catalog/'+t.id,'交叉查找技术和基准');
          check(one('#catalog-form select[name='+l.id+']').value===t.id,'active filter');
          check(all('#catalog-results .method-list a').length===data.methods.filter(fit).length,'method matches');
          check(all('#catalog-results .catalog-hits a').length===data.benchmarks.filter(fit).length,'benchmark matches');
        }
      }
      for(const row of data.lenses)for(const col of data.lenses)if(row!==col){
        show('matrix/'+row.id+'/'+col.id,row.title+' × '+col.title);
        const lines=all('.axis-table tbody tr');
        check(lines.length===row.terms.length,'row count');
        check(all('.axis-example a').length===1,'example');
        const highlight=one('.axis-example').getBoundingClientRect(),box=one('.axis-scroll').getBoundingClientRect();
        check(highlight.left>=box.left+one('.axis-table th').offsetWidth-2&&highlight.right<=box.right+2,'example visible');
        for(const [i,line] of lines.entries()){
          const cells=[...line.querySelectorAll('td')];
          check(cells.length===col.terms.length,'column count');
          for(const [j,cell] of cells.entries()){
            const x=row.terms[i].id,y=col.terms[j].id;
            const fit=o=>o.facets[row.id].includes(x)&&o.facets[col.id].includes(y);
            const n=data.methods.filter(fit).length,m=data.benchmarks.filter(fit).length;
            check(cell.textContent===(n+m?n+'/'+m:'·'),'incorrect count',x,y);
            const ids=data.lenses.indexOf(row)<data.lenses.indexOf(col)?x+'.'+y:y+'.'+x;
            if(n+m)check(cell.querySelector('a').hash==='#catalog/'+ids,'query',x,y);
          }
        }
      }
      show('studio','评测实践');
      check(!!one('.balance'),'missing interactive comparison');
      show('design','验收单');
      check(all('.case-shelf a').length===data.designs.length,'all designs');
      show('histories','十二个应用场景');
      check(all('.evidence-matrix td a').reduce((n,a)=>n+Number(a.textContent),0)===84,'time matrix');
      for(const d of data.designs){
        const c=data.cases.find(c=>c.id===d.id);
        for(const [i,t] of c.items.entries()){
          show('design/'+c.id+'/'+(i+1),d.follow);
          const answer=one('#blind-answer');
          check(!answer.textContent&&!one('.right').textContent.includes(t.why),'answer revealed');
          one('[data-guess]:not([data-guess='+t.expect+'])').click();
          check(answer.textContent.includes('再看看')&&answer.textContent.includes(t.why),'wrong choice');
          one('[data-guess='+t.expect+']').click();
          check(answer.textContent.includes('判断一致')&&all('[data-guess][aria-pressed=true]').length===1,'right choice');
          check(all('#blind-answer .checks li').length===data.contracts.find(t=>t.id===d.id).checks.length,'blind proof');
        }
        for(const p of d.points){
          show('history/'+d.id+'/'+p.ref,p.note);
          check(one('.turn-note[aria-current]')?.textContent.includes(p.label),'selected turn');
        }
        show('bench/'+d.bench.join('/'),d.strategy);
        check(all('#bench-choices select:first-of-type option').length===data.benchmarks.length*2,'benchmark choices');
        for(const peer of data.designs.filter(o=>o!==d)){
          show('parallel/'+d.id+'/'+peer.id,peer.view);
          check(all('.turn-note').length===14,'parallel turns');
        }
      }
      for(const c of data.cases){
        for(const s of c.items){
          show('case/'+c.id+'/'+s.id,s.why);
          check(one('#result .s-'+s.expect),'expected',s.expect);
          check(all('[data-event]').length===data.trials.find(t=>t.id===s.id).events.length,'event count');
          if(one('.scrub')){
            one('.scrub input').value=0;
            one('.scrub input').dispatchEvent(new Event('input'));
            check(one('#result .s-unknown'),'empty trace');
            one('[data-restore]').click();
            check(one('#result .s-'+s.expect),'restore');
          }
        }
        show('case/'+c.id+'/audit',c.audit.reason);
        check(one('.audit-table tr.changed'),'preset has an error');
        one('[data-full]').click();
        check(!one('.audit-table tr.changed'),'original checker');
        one('[data-preset]').click();
        check(one('.audit-table tr.changed'),'restore preset');
      }
      for(const b of data.benchmarks){
        show('bench/'+b.id,b.limit);
        check(one('.bench-source a').href===new URL(data.sources.find(s=>s.id===b.ref).url).href,'source');
      }
      show('bench','基准索引');
      check(all('.benchmark').length===data.benchmarks.length,'total');
      const choices=all('.rail-link').map(a=>a.hash).slice(1);
      for(const id of choices){
        show(id.slice(1),'基准索引');
        const category=decodeURIComponent(id.split('/')[1]);
        check(all('.benchmark').length===data.benchmarks.filter(x=>x.category===category).length,category);
      }
      show('work','本地评测工作台');
      for(const r of data.trials){
        show('work/'+r.id,r.id);
        check(one('#results summary b:nth-child(2)').textContent===r.id,'work');
      }
      for(const s of data.scenarios){
        show('work/'+s.id,s.note);
        check(one('#decision')?.dataset.verdict===s.gate.status,'gate status');
        check(all('[data-slice]').length===s.gate.slices.length,'slice count');
      }
      show('sources','资料索引');
      check(all('.record').length===data.sources.length&&all('.record').every(el=>el.querySelector('.tag')),'references');
      show('about','评估');
      show('tree','评测全景');
      return {count,bad:bad.slice(0,12),errors:bad.length};
    }""", DATA)
    assert not report['bad'], (page.viewport_size, report)
    print("Browser routes ·", page.viewport_size['width'], report['count'], flush=True)


def evolution(page,base):
    q=page.locator
    page.goto(base)
    expect(page,'.method-home')
    assert not q('.balance, #practice-sheet, [data-guess]').count()
    assert q('.method-band').count()==6 and q('.method-slot').count()==24
    q('.method-plate a[href="#evolution/trajectory"]').click()
    expect(page,'.method-reader .spine')
    q('.spine a').last.click()
    expect(page,'.method-event[aria-current]')
    assert q('.spine [aria-current]').count()==1
    prior=page.url
    q('.method-event[aria-current] a[data-read]').click()
    expect(page,'#drawer[open] .essay')
    assert q('#drawer a[href$="#'+prior.split('#')[1]+'"]').count(),prior
    page.keyboard.press('Escape')
    page.wait_for_url(prior)
    page.goto(base+'#time')
    expect(page,'.method-matrix')
    q('.method-matrix td a').first.click()
    expect(page,'.method-event[aria-current]')
    page.wait_for_function("""()=>{const r=document.querySelector('.method-event[aria-current]').getBoundingClientRect();
        return r.top>=30&&r.top<innerHeight}""")
    page.goto(base+'#duet/state/trajectory')
    expect(page,'#method-choices')
    selects=q('#method-choices select')
    selects.last.select_option('state')
    q('#method-choices button').click()
    assert '不同' in q('#pick-error').inner_text()
    selects.first.select_option('judge')
    q('#method-choices button').click()
    page.wait_for_url(base+'#duet/judge/state')
    expect(page,'.method-duet a[href="#evolution/judge"]:visible')
    assert q('.duet-row .method-event').count()==16
    q('a[href="#duet/state/judge"]').click()
    page.wait_for_url(base+'#duet/state/judge')
    page.goto(base+'#lens')
    expect(page,'.lens-explainer')
    q('.matrix-start a[href="#matrix/dimension/method"]').click()
    expect(page,'.axis-table')
    q('.axis-options>a').click()
    page.wait_for_url(base+'#matrix/method/dimension')
    expect(page,'.axis-options>a[href="#matrix/dimension/method"]')
    if q('[data-axis-start]').is_visible():
        q('[data-axis-start]').click()
        assert q('.axis-scroll').evaluate('e=>e.scrollLeft')==0
        q('[data-axis-example]').click()
    q('.axis-example a').click()
    page.wait_for_url(base+'#catalog/consistency.repeat')
    expect(page,'#catalog-results a[href="#bench/tau"]')
    assert q('#catalog-results .method-list a').count()==3
    page.goto(base+'#lens')
    q('.lens-explainer a[href="#bench/tau"]').click()
    expect(page,'.facet-summary')
    q('.facet-summary a[href="#lens/challenge/paths"]').click()
    expect(page,'.term-detail')
    q('.term-detail a[href="#catalog/paths"]').click()
    expect(page,'#catalog-form')
    assert q('select[name=challenge]').input_value()=='paths'
    for field,value in [('challenge',''),('object','team'),('dimension','efficiency'),('method','simulate')]:
        q(f'#catalog-form select[name={field}]').select_option(value)
    q('#catalog-form button').click()
    page.wait_for_url(base+'#catalog/team.efficiency.simulate')
    expect(page,'#catalog-results a[href="#evolution/multi"]')
    assert 'OrchBench' in q('#catalog-results').inner_text()
    page.reload()
    expect(page,'#catalog-form')
    assert q('#catalog-form select').evaluate_all('all=>all.map(s=>s.value)')==['team','efficiency','','simulate','']
    q('#catalog-results .applied a').last.click()
    page.wait_for_url(base+'#catalog/team.efficiency')
    page.goto(base+'#catalog/service.efficiency.code.online.budget')
    expect(page,'#catalog-results .lens-note')
    assert '放宽' in q('#catalog-results').inner_text()
    page.keyboard.press('/')
    expect(page,'#search[open]')
    q('#search input').fill('模型裁判')
    q('#suggestions a[href="#evolution/judge"]').first.click()
    expect(page,'.method-reader')
    q('.pager a[href*="methods"][href*="method-judge"]').click()
    expect(page,'#method-judge')
    # The heading can become visible while the static reader is still streaming.
    page.wait_for_load_state('domcontentloaded')
    assert q('.paper .method-event').count()==sum(len(m['points']) for m in DATA['methods'])
    check_size(page)
    print('Atlas · opening engraving, reading paths, chronology, comparison, combined filters, search and handbook',flush=True)


def core(page, base):
    page.goto(base)
    expect(page, '.method-home')
    page.evaluate('document.fonts.ready')
    check_size(page)
    if page.locator('[data-nav=studio]').first.is_visible():
        page.locator('[data-nav=studio]').first.click()
    else:
        page.goto(base+'#studio')
    expect(page,'.studio')
    page.locator('[data-show=refund-clean]').click()
    assert page.locator('#open-story').get_attribute('href') == '#case/refund/refund-clean'
    page.locator('#open-story').click()
    expect(page, '#result .s-pass')
    page.locator('.channel-list [value=ledger]').uncheck()
    expect(page, '#result .s-unknown')
    page.locator('[data-restore]').click()
    expect(page, '#result .s-pass')
    page.locator('.samples a[href$=refund-twice]').click()
    expect(page, '#result .s-fail')
    page.locator('[data-proof="3"]').click()
    assert page.locator('.events .linked').count() == 2
    page.locator('[data-until="4"]').click()
    expect(page, '#result .s-unknown')
    page.locator('[data-step-by="1"]').click()
    expect(page, '#result .s-fail')
    page.locator('[data-end]').click()
    page.locator('.audit-link').click()
    expect(page, '.audit-table')
    assert page.locator('.audit-table tr.changed').count() == 4
    page.locator('[data-full]').click()
    assert page.locator('.audit-table tr.changed').count() == 0
    page.locator('.audit-options input[value="2"]').uncheck()
    assert page.locator('.audit-table tr.changed').count() == 2
    page.locator('.code-details summary').first.click()
    page.locator('[data-drop="3"]').click()
    assert page.locator('.audit-table tr.changed').count() == 0
    page.locator('.audit-options input[value="4"]').uncheck()
    assert page.locator('.audit-table tr.changed').count() == 2
    check_size(page)
    with page.expect_download() as download:
        page.locator('#export-altered').click()
    assert len(json.loads(download.value.path().read_text())[0]['checks']) == 4
    page.goto(base+'#case/swarm')
    expect(page, '#result .s-fail')
    page.locator('[data-until="4"]').click()
    page.locator('.case-actions .primary').click()
    expect(page, '#results .s-unknown')
    trial=json.loads(page.locator('#trials').input_value())
    assert trial['complete'] == [] and len(trial['events']) == 4
    page.goto(base+'#lab/pass')
    expect(page, '#n-n')
    page.locator('#n-n').fill('2')
    page.locator('#n-n').press('Enter')
    assert page.locator('#n-c').input_value() == '2'
    assert page.locator('.lab-metrics b').all_text_contents() == ['100%']*3
    page.locator('#n-c').fill('')
    page.locator('#n-c').press('Enter')
    assert page.locator('#n-c').input_value() == '2'
    page.locator('[data-reset]').click()
    assert page.locator('.lab-metrics b').all_text_contents() == ['30%', '53.33%', '6.67%']
    page.goto(base+'#bench')
    expect(page, '#bench-search')
    page.locator('#bench-search').fill('tau2')
    expect(page, '.benchmark a[href="#bench/tau2"]')
    page.locator('#kind').select_option(label='状态')
    page.locator('.benchmark a[href="#bench/tau2"]').click()
    expect(page, '.bench-source')
    page.go_back()
    expect(page, '#bench-search')
    assert page.locator('#bench-search').input_value()=='tau2'
    page.locator('#clear-bench').click()
    assert page.locator('.benchmark').count()==len(DATA['benchmarks'])
    page.keyboard.press('/')
    expect(page, '#search[open]')
    page.locator('#search input').fill('判定器体检')
    page.locator('#suggestions a[href="#case/refund/audit"]').first.click()
    expect(page, '.audit-table')
    page.goto(base+'#node/verify')
    expect(page, '#drawer[open] #drawer-verify')
    page.keyboard.press('ArrowRight')
    expect(page, '#drawer-validate')
    page.keyboard.press('Escape')
    page.wait_for_selector('#drawer[open]',state='hidden')
    page.goto(base+'#map/verify/evaluate')
    expect(page,'.reverse')
    steps=page.locator('[data-step]').evaluate_all('nodes=>nodes.map(n=>n.hash)')
    page.locator('.reverse').click()
    expect(page,'[data-endpoints="evaluate/verify"]')
    assert steps[::-1]==page.locator('[data-step]').evaluate_all('nodes=>nodes.map(n=>n.hash)')
    check_size(page)
    print('Interactions · evidence, mutation, handoff, labs, benchmark filter, search and paths',flush=True)


def design(page,base):
    q=page.locator
    page.goto(base+'#design/voice')
    expect(page,'[data-guess=pass]')
    q('[data-guess=pass]').click()
    assert '再看看' in q('#blind-answer').inner_text()
    q('[data-guess=fail]').click()
    assert '判断一致' in q('#blind-answer').inner_text()
    q('#blind-answer details summary').click()
    assert '301 ms' in q('#blind-answer .checks').inner_text()
    q('#blind-answer a[href="#design/voice/2"]').click()
    expect(page,'[href="#design/voice/2"][aria-current=page]')
    q('[data-guess=pass]').click()
    assert '判断一致' in q('#blind-answer').inner_text()
    q('.design-detail a[href="#history/voice"]').first.click()
    expect(page,'.history-notes')
    q('.right a[href="#histories"]').first.click()
    expect(page,'.evidence-matrix')
    if q('.matrix-jumps').is_visible():
        q('[data-era="1"]').click()
        assert q('.evidence-matrix').evaluate('e=>e.scrollLeft')>0
        q('[data-era="0"]').click()
        assert q('.evidence-matrix').evaluate('e=>e.scrollLeft')==0
    q('.evidence-matrix td a').first.click()
    expect(page,'.turn-note[aria-current]')
    link=q('.turn-note[aria-current] a[data-read]')
    prior=page.url
    link.click()
    expect(page,'#drawer[open] .essay')
    page.keyboard.press('Escape')
    page.wait_for_url(prior)
    expect(page,'.turn-note[aria-current]')
    page.goto(base+'#parallel/cup/voice')
    expect(page,'#history-choices')
    selects=q('#history-choices select')
    selects.last.select_option('cup')
    q('#history-choices button').click()
    assert q('#pick-error').inner_text()
    selects.last.select_option('swarm')
    q('#history-choices button').click()
    page.wait_for_url(base+'#parallel/cup/swarm')
    expect(page,'.pair-conclusion a[href="#design/swarm"]')
    assert q('.turn-note').count()==14
    check_size(page)
    page.goto(base+'#bench/duplex/nextduplex')
    expect(page,'.duo')
    assert q('.duo td').count()==20
    selects=q('#bench-choices select')
    selects.first.select_option('tau')
    selects.last.select_option('tau2')
    q('#bench-choices button').click()
    page.wait_for_url(base+'#bench/tau/tau2')
    page.wait_for_selector('.duo a[href="#bench/tau2"]',state='attached')
    assert q('.duo a[href="#bench/tau2"]').count()==1
    check_size(page)
    page.goto(base+'#lab/silence')
    expect(page,'[data-trial]')
    q('[data-trial]').click()
    shared=page.url
    assert '#lab/silence/' in shared
    answers=q('.lab-metrics b').all_text_contents()
    page.reload()
    expect(page,'.lab-metrics')
    assert q('.lab-metrics b').all_text_contents()==answers
    slider=q('.sliders input[type=range]').first
    slider.press('Home')
    changed=page.url
    q('.right a[href^="#node/"]').first.click()
    expect(page,'#drawer[open] .essay')
    page.keyboard.press('Escape')
    page.wait_for_url(changed)
    q('[data-reset]').click()
    assert page.url.endswith('#lab/silence')
    print('Designs · blind review, linked timelines, benchmark comparison and lab replay',flush=True)


def practice(page,base):
    q=page.locator
    page.goto(base+'#practice')
    expect(page,'[data-vote=pass]')
    questions=DATA['practice']
    sheet=q('#practice-sheet')
    assert q('[data-next]').is_disabled()
    q('[data-vote=pass]').click()
    q('[data-next]').click()
    assert q('[data-number="0"].answered').count()==1
    q('[data-prev]').click()
    assert q('[data-vote=pass]').get_attribute('aria-pressed')=='true'
    q('[data-number="11"]').click()
    q('[data-vote=unknown]').click()
    q('[data-next]').click()
    assert q('[data-number="1"]').get_attribute('aria-current')=='step'
    q('[data-number="0"]').click()
    for i,v in enumerate(questions):
        t=next(t for t in DATA['trials'] if t['id']==v['trial'])
        c=next(c for c in DATA['cases'] if c['id']==v['id'])
        item=next(r for r in c['items'] if r['id']==t['id'])
        assert item['why'] not in sheet.inner_text() and item['id'] not in sheet.inner_html()
        assert t['reply'] in sheet.inner_text()
        assert q('#practice-sheet .proof-log li').count()==len(t['events'])
        value={0:'pass',1:'fail',2:'pass'}.get(i,item['expect'])
        q('[data-vote='+value+']').click()
        check_size(page)
        if i==10:
            assert '交卷' in q('[data-next]').inner_text()
            q('[data-number="11"]').click()
            continue
        q('[data-next]').click()
    expect(page,'.practice-review')
    assert '9 / 12' in sheet.inner_text()
    assert q('.practice-review td.miss').count()==3
    assert q('.answer-row[open]').count()==3
    assert page.url==base+'#practice'
    check_size(page)
    q('.answer-row[open] a').first.click()
    expect(page,'#result .s-fail')
    page.go_back()
    expect(page,'.practice-review')
    q('[data-restart]').click()
    assert '0 / 12' in q('#answer-count').inner_text()
    assert not q('.answered').count()
    print('Practice · 12 blind answers, revision, 3 disagreement types, review and reset',flush=True)


def workbench(page,base):
    page.goto(base+'#work')
    expect(page,'#report h3')
    requests=[]
    def on_request(r):
        if r.url.startswith(('http:','https:')):requests.append(r.url)
    page.on('request',on_request)
    q=page.locator
    assert q('#report tbody tr').first.locator('td').all_text_contents()[:4]==['14','26','12','2']
    check_size(page)
    q('[data-page="1"]').click()
    assert '2 / 5' in q('.page-tools span').inner_text()
    q('#outcome').select_option('invalid')
    assert q('#results details').count()==2
    q('#report details.code-details summary').click()
    expect(page,'#task-summary tbody')
    assert q('#task-summary tbody tr').count()==12
    with page.expect_download() as file:
        q('#report-download').click()
    report=json.loads(file.value.path().read_text())
    assert [x['status'] for x in report['runs']]==[x['expect'] for c in DATA['cases'] for x in c['items']]
    q('#trials').fill('bad json')
    assert q('#report-download').is_disabled() and not q('#results').count()
    q('#run-eval').click()
    assert '第 1 行' in q('.work-error').inner_text()
    q('input[data-file=contracts]').set_input_files(BASE/'kit/contracts.json')
    q('input[data-file=trials]').set_input_files(BASE/'kit/trials.jsonl')
    page.wait_for_function("()=>document.querySelector('#trials').value.startsWith('{') && !document.querySelector('#run-eval').disabled")
    q('#run-eval').click()
    expect(page,'#results details')
    assert q('#results details').count()==12
    sample=DATA['trials'][1].copy()
    sample['version']='<img src="blocked" onerror="window.wrong=1">'
    sample['reply']='</textarea><script>window.wrong=2</script>'
    sample['events']=[*sample['events'][:-1],dict(sample['events'][-1],value='<a href="//wrong">')]
    contract=DATA['contracts'][0].copy()
    contract['checks']=[dict(contract['checks'][-1],label='<i id="wrong">literal title</i>')]
    q('#contracts').fill(json.dumps([contract],ensure_ascii=False))
    q('#trials').fill(json.dumps(sample,ensure_ascii=False))
    q('#run-eval').click()
    expect(page,'#results .s-fail')
    assert not q('#report img,#report a,#wrong').count()
    assert q('#report tbody th').first.inner_text()==sample['version']
    assert not page.evaluate('window.wrong')
    for k in ('contracts','trials'):
        with page.expect_download() as dl:
            q('[data-save='+k+']').click()
        assert json.loads(dl.value.path().read_text())==([contract] if k=='contracts' else sample)
    page.goto(base+'#tree')
    expect(page,'.tree-row')
    page.goto(base+'#work')
    expect(page,'#results .s-fail')
    assert json.loads(q('#trials').input_value())==sample
    page.once('dialog',lambda d:d.accept())
    q('#wipe').click()
    assert q('#trials').input_value()=='' and q('#contracts').input_value()==''
    assert q('#report-download').is_disabled()
    q('#load').click()
    expect(page,'#results details')
    q('.work-start a[href="#work/pairs"]').click()
    expect(page,'#paired')
    assert q('.pair-entry').count()==10
    assert q('.pair-stats b').all_text_contents()==['2','2','2','4']
    assert '4 组结论相反' in q('.pair-outcome').inner_text()
    assert '-10 个百分点' in q('.pair-outcome').inner_text()
    q('[data-change="loss"]').click()
    assert q('.pair-entry').count()==2
    q('.pair-entry>summary').first.click()
    assert q('.pair-entry[open] .checks').count()==2
    check_size(page)
    q('[data-change="open"]').click()
    assert q('.pair-entry').count()==4
    q('[data-pair-all]').click()
    assert q('.pair-entry').count()==10
    with page.expect_download() as dl:
        q('#report-download').click()
    assert json.loads(dl.value.path().read_text())['paired']['completionBounds']==[-.1,.3]
    q('#input-panel summary').first.click()
    expect(page,'#contracts')
    q('.work-start a[href="#work/plan"]').click()
    expect(page,'#decision[data-verdict=blocked]')
    assert '+30 个百分点' in q('#decision').inner_text()
    assert 'P02' in q('#decision').inner_text() and 'P05' in q('#decision').inner_text()
    assert q('#paired .page-tools span').inner_text()=='1 / 2'
    assert q('#results + .page-tools span').inner_text().endswith('1 / 3')
    q('[data-pair-page="1"]').click()
    assert q('#pair-list .neither').count()==2
    q('[data-slice=account]').click()
    assert q('.pair-entry').count()==4
    q('.pair-entry>summary').nth(1).click()
    q('.pair-entry[open] .raw-event summary').last.click()
    assert json.loads(q('.raw-event[open] pre').inner_text())['id']=='P02-B'
    check_size(page)
    for s in DATA['scenarios'][1:]:
        q('.stage-nav a[href="#work/'+s['id']+'"]').click()
        expect(page,'#decision[data-verdict='+s['gate']['status']+']')
        with page.expect_download() as dl:
            q('#report-download').click()
        r=json.loads(dl.value.path().read_text())
        assert r['gate']==s['gate'] and r['paired']==s['paired']
    q('.work-start a[href="#work/audit"]').click()
    expect(page,'#local-audit')
    assert q('#local-audit .hit').all_text_contents()==['14','26','12','2']
    q('#input-panel>summary').click()
    values=json.loads(q('#labels').input_value())
    values[0]['expect']='pass'
    q('#labels').fill(json.dumps(values))
    q('#run-eval').click()
    expect(page,'#local-audit .miss')
    assert q('#local-audit li').count()==1
    q('input[data-file=plan]').set_input_files(BASE/'kit/plan.json')
    page.wait_for_function("()=>document.querySelector('#plan').value.includes('pilot-01') && !document.querySelector('#run-eval').disabled")
    q('#run-eval').click()
    assert '分别' in q('.work-error').inner_text()
    q('#labels').fill('')
    q('#trials').fill('')
    q('#run-eval').click()
    expect(page,'#decision[data-verdict=incomplete]')
    assert q('.pair-stats b').all_text_contents()==['0','0','0','16']
    assert q('.gate-roll b').all_text_contents()==['16','0','0','16','0']
    q('input[data-file=trials]').set_input_files(BASE/'kit/scheduled.jsonl')
    page.wait_for_function("()=>document.querySelector('#trials').value.startsWith('{') && !document.querySelector('#run-eval').disabled")
    q('#run-eval').click()
    expect(page,'#decision[data-verdict=blocked]')
    page.once('dialog',lambda d:d.accept())
    q('#wipe').click()
    assert not any(q('#'+k).input_value() for k in ['labels','plan','contracts','trials'])
    page.remove_listener('request',on_request)
    assert not requests,requests
    print('Local checker · imports, result invalidation, filters, downloads, escaped data and zero HTTP requests',flush=True)


def books(page,base,full):
    q=page.locator
    page.set_viewport_size({'width':390,'height':844})
    page.goto(base+'read/')
    expect(page,'.paper-index')
    check_size(page)
    for c in DATA['chapters'] if full else [DATA['chapters'][0],DATA['chapters'][19]]:
        page.goto(base+'read/'+c['id']+'.html')
        page.evaluate('document.fonts.ready')
        expected=['node-'+nid for g in c['groups'] for nid in g['nodes']]
        assert q('article.essay').evaluate_all('(els)=>els.map(e=>e.id)')==expected
        check_size(page)
    page.goto(base+'read/teamwork.html#node-swarm')
    expect(page,'#node-swarm')
    page.wait_for_function("""()=>{const y=document.getElementById('node-swarm').getBoundingClientRect().top;return y>60&&y<190}""")
    page.goto(base+'read/teamwork.html')
    q('.rail-toggle').click()
    expect(page,'.menu-open .toc-node')
    q('.toc-node[href$="#node-swarm"]').click()
    assert q('.rail-toggle').get_attribute('aria-expanded')=='false'
    for name in ('','read/','ai/','models/','models/read/'):
        page.goto(urljoin(base,'../'+name))
        selector='a[href*="evals/"]'
        expect(page,selector)
        check_size(page)
        q(selector).first.click()
        expect(page,'.evals .paper-index, .evals .method-home')
        assert page.url.startswith(base),page.url
    for name,host in [('', '#entry-body'),('models/','#drawer'),('ai/','#drawer')]:
        page.goto(urljoin(base,'../'+name+'#node/swarm'))
        q(host+' a[href$="evals/#node/swarm"]').first.click()
        expect(page,'#drawer[open] #drawer-swarm')
        back='ai/#node/swarm' if name else '../#node/swarm'
        q('#drawer .crossrefs a[href$="'+back+'"]').first.click()
        expect(page,host+(' #drawer-swarm' if name else ' #entry-title'))
    for prefix,part,selector in [('../','agent','.across'),('../ai/','model','')]:
        origin=urljoin(base,prefix)
        for d in DATA['designs'] if full else DATA['designs'][9:11]:
            path=('case/' if part=='agent' else '')+d[part]
            route=origin+'#'+path
            page.goto(route)
            host=selector or ('#drawer[open]' if path.startswith('node/') else '.cross-reading')
            anchor=host+' a[href$="evals/#design/'+d['id']+'"]'
            expect(page,anchor)
            check_size(page)
            if d['id']=='voice':
                q(anchor).first.click()
                expect(page,'.design-detail')
                assert page.url==base+'#design/voice'
                q('.cross-reading a').nth(0 if part=='agent' else 1).click()
                expect(page,anchor)
                assert page.url==route
    print('Handbooks · chapter anchors, mobile menu and reciprocal entrances to all three volumes',flush=True)


def sizes(page,base):
    for width in [320,360,390,520,740,741,850,861,940,1024,1050,1051,1100,1101,1181,1290,1440,1920]:
        page.set_viewport_size({'width':width,'height':930})
        page.goto(base+'#tree')
        expect(page,'.tree-row')
        page.evaluate('document.fonts.ready')
        check_size(page)
        assert page.evaluate("""()=>{
          const bar=document.querySelector('.main-nav'), end=bar.getBoundingClientRect().right;
          return bar.scrollWidth<=bar.clientWidth+2&&end<=innerWidth;
        }"""),width
        for name,selector in [('evolution','.method-home'),('overview','.brief-history'),('lens','.lens-explainer'),
                              ('lens/challenge/paths','.term-detail'),('catalog/team.efficiency.simulate','#catalog-results'),
                              ('matrix/dimension/method','.axis-table'),('time','.method-matrix'),('evolution/judge','.method-events'),('duet/state/trajectory','.method-duet'),
                              ('studio','.studio')]:
            page.goto(base+'#'+name)
            expect(page,selector)
            check_size(page)
            if selector=='.axis-table':
                assert page.evaluate('''()=>[...document.querySelectorAll('.axis-table th,.axis-table td a,.axis-options,.axis-options nav')].every(el=>el.scrollWidth<=el.clientWidth+1)'''),width
        page.goto(base+'#case/refund')
        expect(page,'.checks')
        check_size(page)
        page.goto(base+'#work')
        expect(page,'#report h3')
        check_size(page)
    print('Responsive layout · evolution, lenses, comparison, cases and workbench at 18 widths', flush=True)


def run(site,full):
    with sync_playwright() as pw,server(site) as provided:
        base=provided if site else urljoin(provided,'../evals/')
        path=os.getenv('ATLAS_CHROMIUM')
        b=pw.chromium.launch(**({'executable_path':path} if path else {}))
        ctx=b.new_context(viewport={'width':1440,'height':960},accept_downloads=True)
        page=ctx.new_page()
        errors=[]
        page.set_default_timeout(22000 if site else 8000)
        page.set_default_navigation_timeout(30000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
        evolution(page,base)
        core(page,base)
        design(page,base)
        practice(page,base)
        workbench(page,base)
        page.goto(base+'#downloads')
        expect(page,'#downloads[open]')
        hrefs=page.locator('#downloads a[download]').evaluate_all('(links)=>links.map(a=>a.href)')
        assert len(hrefs)==13 and len(set(hrefs))==13
        page.keyboard.press('Escape')
        if full:
            sizes(page,base)
            for w in (320,1440):
                page.set_viewport_size({'width':w,'height':910})
                check_routes(page)
        books(page,base,full)
        assert not errors,errors
        ctx.close()
        nojs=b.new_context(java_script_enabled=False,viewport={'width':375,'height':900})
        page=nojs.new_page()
        page.goto(base+'read/boundary.html#node-verify')
        expect(page,'#node-verify')
        assert DATA['nodes'][0]['example'] in page.locator('#node-verify').inner_text()
        page.goto(base+'read/design.html#design-voice')
        expect(page,'#design-voice')
        assert page.locator('.paper .turn-note').count()==84
        check_size(page)
        for name,fragment,selector,count in [('methods','method-judge','.method-event',181),('lenses','term-paths','.term-detail',50)]:
            page.goto(base+'read/'+name+'.html#'+fragment)
            expect(page,'#'+fragment)
            assert page.locator(selector).count()==count
            check_size(page)
        nojs.close()
        ctx=b.new_context(offline=True,viewport={'width':375,'height':890},accept_downloads=True)
        page=ctx.new_page()
        page.set_default_timeout(6500)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
        evolution(page,OFFLINE)
        page.goto(OFFLINE+'#read/lenses/term-paths')
        expect(page,'#term-paths')
        assert page.locator('.paper .term-detail').count()==50
        check_size(page)
        core(page,OFFLINE)
        design(page,OFFLINE)
        practice(page,OFFLINE)
        workbench(page,OFFLINE)
        page.goto(OFFLINE+'#read/design/design-cup')
        expect(page,'#design-cup')
        assert page.locator('.paper .turn-note').count()==84
        check_size(page)
        page.goto(OFFLINE+'#read/teamwork/node-swarm')
        expect(page,'article#node-swarm')
        check_size(page)
        assert not errors,errors
        ctx.close()
        b.close()
        print('Offline · zero external requests, local state and embedded handbook verified',flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site',help='URL of the evals/ folder. Defaults to an ephemeral local port.')
    parser.add_argument('--full',action='store_true',help='Test every concept, lab, case, benchmark and handbook chapter.')
    args=parser.parse_args()
    run(args.site,args.full)
