"""Read the actual published book with a second engine after typesetting."""
import re
import unicodedata
from collections import Counter

import fitz
from PIL import Image
from fonts import EVALUATION, MODELS
from book import BOOK, PAGES, LOC, N, S, URL, clean, key, db, W, H


def normalized(s):
    return re.sub(r'\s+', '', unicodedata.normalize('NFKC', clean(s)))


def inspect():
    document=fitz.open(BOOK)
    assert len(document)==len(PAGES)
    assert document.get_toc()==[[level+1,clean(name),i] for i,p in enumerate(PAGES,1) for _,name,level in p.anchors if name]
    assert document.metadata['creationDate'].startswith('D:'+db['asOf'].replace('-',''))
    used=set()
    points=[p for a in db['lineages'] for l in a['lanes'] for p in l['points']]
    total=Counter()
    for i,(page,spec) in enumerate(zip(document,PAGES),1):
        text=page.get_text()
        assert len(text)>75 and '\ufffd' not in text, i
        extract=normalized(text)
        if i>1: assert normalized(f'{i} / {len(PAGES)}') in extract, i
        assert abs(page.rect.width-W)<1 and abs(page.rect.height-H)<1
        thumb=page.get_pixmap(matrix=fitz.Matrix(.35,.35),colorspace=fitz.csGRAY)
        assert sum(v<218 for v in thumb.samples)>300,i
        for word in page.get_text('words'):
            assert 18<=word[0]<word[2]<W-18 and 12<=word[1]<=word[3]<H-8,(i,word)
        def includes(*values):
            for v in values:
                assert normalized(v) in extract,(i,v)
        if spec.kind in ['volume','chapter','eras','tours','comparisons','lineages','fields','crossings','design','method'] or (spec.kind=='essays' and not spec.index):
            includes(*(spec.item[f] for f in ['title','core','example','now','view','forecast','question']))
        if spec.kind in ['field_matrix','method_matrix']:
            includes(*(f['title'] for f in spec.chunk))
            periods=[e for e in db['eras'] if e['from']]
            cells=sum(any(e['from']<=p['year']<=e['to'] for p in f['points']) for f in spec.chunk for e in periods)
            assert len(page.get_links())>=len(spec.chunk)+len(periods)+cells
        if spec.kind=='field_timeline':
            for m in spec.item['points']:
                includes(m['year'],m['label'],m['note'],str(LOC[key(N[m['node']])]))
                total['field_milestones']+=1
        if spec.kind=='crossings':
            for m in spec.item['parts']:
                includes(m['role'],m['note'],N[m['node']]['name'])
                total['case_roles']+=1
        if spec.kind=='index' and spec.item['id'] in ('fields','crossings'):
            includes(*(o['title'] for o in spec.chunk))
        if spec.kind=='essays':
            for n in spec.chunk:
                includes(*(n[f] for f in ['name','alias','question','core','example','limit']))
                assert LOC[key(n)]==i
                total['concepts']+=1
        if spec.kind=='labs':
            lab=spec.item
            includes(lab['notes'],lab['limit'],lab['observation'],*lab['initial']['formula'],*lab['trial']['formula'])
        if spec.kind=='index' and spec.item['id']=='lineages':
            for a in spec.chunk:
                includes(a['title'],*(l['title'] for l in a['lanes']))
            assert len(page.get_links())>=sum(1+sum(2+len(set(p['year'] for p in l['points'])) for l in a['lanes']) for a in spec.chunk)
        if spec.kind=='milestones':
            for lane in spec.chunk:
                includes(lane['title'],lane['question'])
                assert LOC['lane-'+lane['id']]==i
                for p in lane['points']:
                    includes(p['name'],p['note'],p['year'])
                    assert LOC['pub-'+p['ref']]==i
                    total['milestones']+=1
        if spec.kind=='overview':
            for v in spec.chunk:
                includes(*(v[k] for k in ('title','object','period','core','evidence','limit')))
                assert LOC[v['id']]==i
                total['stages']+=1
        if spec.kind=='method':
            m=spec.item
            includes(m['shift'],m['en'],*(t['title'] for l in db['lenses'] for t in l['terms'] if t['id'] in m['facets'][l['id']]))
            includes(*(b['name'] for b in db['benchmarks'] if b['id'] in m['bench']))
            assert LOC['method-'+m['id']]==i
            total['methods']+=1
        if spec.kind=='method_timeline':
            for v in spec.item['points']:
                includes(v['label'],v['note'],v['year'],N[v['node']]['name'],str(LOC[key(N[v['node']])]))
                total['method_turns']+=1
        if spec.kind=='lenses':
            for l in spec.chunk:
                includes(l['title'],l['question'],l['example'],*(v['title'] for v in l['terms']))
        if spec.kind=='lens':
            includes(spec.item['question'],spec.item['core'],spec.item['limit'])
            for v in spec.chunk:
                assert LOC['term-'+v['id']]==i
                includes(v['title'],v['core'],v['limit'],*(N[k]['name'] for k in v['nodes']))
                total['terms']+=1
        if spec.kind=='lens_matrix':
            v=spec.item
            includes(v['question'],v['example'])
            row,col=(next(l for l in db['lenses'] if l['id']==v[k]) for k in ['row','column'])
            includes(row['title'],col['title'],*(t['title'] for t in row['terms']+col['terms']))
            links=set(a.get('uri') for a in page.get_links())
            for x in row['terms']:
                for y in col['terms']:
                    ok=any(x['id'] in t['facets'][row['id']] and y['id'] in t['facets'][col['id']] for t in db['methods']+db['benchmarks'])
                    assert ok==(URL+'#catalog/'+x['id']+'.'+y['id'] in links),(x['id'],y['id'])
            total['lens_matrices']+=1
        if spec.kind=='design_matrix':
            includes(*(d['title'] for d in db['designs']))
            periods=[e for e in db['eras'] if e['from']]
            cells=sum(any(e['from']<=p['year']<=e['to'] for p in d['points']) for d in db['designs'] for e in periods)
            assert len(page.get_links())>=len(db['designs'])+len(periods)+cells
        if spec.kind=='design':
            d=spec.item
            includes(*(d[k] for k in ['control','strategy','follow']))
            includes(next(t['brief'] for t in db['contracts'] if t['id']==d['id']))
            total['designs']+=1
        if spec.kind=='design_timeline':
            d=spec.item
            includes(d['agentTitle'],d['aiTitle'],d['agentNote'],d['aiNote'])
            for m in d['points']:
                includes(m['year'],m['label'],m['note'],N[m['node']]['name'],str(LOC[key(N[m['node']])]))
                total['design_turns']+=1
        if spec.kind=='practice':
            for v in spec.chunk:
                k=v['trial']
                assert LOC['question-'+v['id']]==i
                t=next(t for t in db['trials'] if t['id']==k)
                c=next(c for c in db['contracts'] if c['id']==v['id'])
                includes(v['title'],c['brief'],t['reply'],db['journals'][k]['coverage'])
                for label,event in db['journals'][k]['rows']:
                    includes(label,event)
                total['practice']+=1
        if spec.kind=='answer_key':
            for v in db['practice']:
                case=next(c for c in db['cases'] if c['id']==v['id'])
                item=next(r for r in case['items'] if r['id']==v['trial'])
                includes(v['title'],item['why'])
        if spec.kind=='release':
            includes('暂停发布','等待补证','可送审',*(p['pair'] for p in db['scenarios'][0]['plan']['slots']))
            assert all(any(a.get('uri')==URL+'#work/'+s['id'] for a in page.get_links()) for s in db['scenarios'])
        if spec.kind=='pair_example':
            includes(*(r['pair'] for r in db['pairedExample']['rows']))
            assert any(link.get('uri')==URL+'#work/pairs' for link in page.get_links())
        if spec.kind=='cases':
            c=spec.item
            includes(c['question'],c['lesson'],c['audit']['preset'],c['audit']['reason'])
            for item in c['items']:
                includes(item['name'],item['why'])
                assert LOC['trial-'+item['id']]==i
                total['fixtures']+=1
        if spec.kind=='benchmarks':
            for entry in spec.chunk:
                includes(*(entry[k] for k in ('name','unit','oracle','limit')))
                includes(*(t['title'] for l in db['lenses'] for t in l['terms'] if t['id'] in entry['facets'][l['id']]))
                assert LOC['bench-'+entry['id']]==i
                total['benchmarks']+=1
        if spec.kind=='sources':
            for s in spec.chunk: includes(s['title'])
        for a in page.get_links():
            assert page.rect.contains(a['from']) and not a['from'].is_empty, (i,a)
            if a['kind']==fitz.LINK_URI:
                assert a['uri'].startswith(('https://','http://')), (i,a)
                used.add(a['uri'])
                total['external']+=1
            else:
                if a.get('view')=='Fit': to=int(a['page'])-1
                else:
                    assert a['kind']==fitz.LINK_GOTO and 0<=a['to'].y<=H,(i,a)
                    to=a['page']
                assert 0<=to<len(PAGES),(i,a)
                total['internal']+=1
    assert total['concepts']==len(N)
    if EVALUATION:
        assert LOC['overview']<LOC['methods']<LOC['lenses']<LOC[key(next(iter(N.values())))]<LOC['designs']<LOC['practice']
        assert total['stages']==len(db['overview'])
        assert total['lens_matrices']==len(db['intersections'])==10
        assert total['methods']==len(db['methods'])
        assert total['method_turns']==sum(len(m['points']) for m in db['methods'])
        assert total['terms']==sum(len(l['terms']) for l in db['lenses'])
        assert {URL+'#time',URL+'#histories',URL+'#lens',URL+'#overview'}<=used
        for m in db['methods']:
            assert all(URL+'#evolution/'+m['id']+'/'+p['ref'] in used for p in m['points'])
            assert URL+'#duet/'+m['id']+'/'+m['peer'] in used
        for l in db['lenses']:
            for t in l['terms']:
                assert URL+'#lens/'+l['id']+'/'+t['id'] in used and URL+'#catalog/'+t['id'] in used
        assert total['practice']==len(db['practice'])
        assert URL+'#practice' in used
        assert total['designs']==len(db['designs'])
        assert total['design_turns']==sum(len(d['points']) for d in db['designs'])
        for d in db['designs']:
            assert all(URL+'#history/'+d['id']+'/'+p['ref'] in used for p in d['points'])
            assert URL+'#design/'+d['id'] in used and URL+'#bench/'+'/'.join(d['bench']) in used
            assert URL+'#parallel/'+d['id']+'/'+d['peer'] in used
        assert total['fixtures']==len(db['trials']) and total['benchmarks']==len(db['benchmarks'])
        for c in db['cases']:
            assert URL+'#case/'+c['id']+'/audit' in used
            assert all(URL+'#case/'+c['id']+'/'+v['id'] in used for v in c['items'])
        assert all(URL+'#bench/'+b['id'] in used for b in db['benchmarks'])
    else:
        assert total['field_milestones']==sum(len(f['points']) for f in db['fields'])
        assert total['case_roles']==sum(len(o['parts']) for o in db['crossings'])
        assert all(URL+'#field/'+f['id'] in used and URL+'#parallel/'+f['id']+'/'+f['peer'] in used for f in db['fields'])
        assert all(URL+'#cross/'+c['id'] in used for c in db['crossings'])
    assert total['milestones']==len(points)
    assert not ({URL+'#lineage/'+a['id']+'/'+p['ref'] for a in db['lineages'] for l in a['lanes'] for p in l['points']}-used)
    assert not ({URL+'#node/'+k for k in N}-used)
    assert not ({s['url'] for s in S.values()}-used)
    assert not ({URL+'#lab/'+o['id'] for o in db['labs']}-used)
    print(f"Print · {len(document)} pages · {len(document.get_toc())} bookmarks · {len(S)} source URLs ·", dict(total))
    figures=['downloads/tree.png','downloads/timeline.png','assets/cover.png']
    if EVALUATION:figures.append('downloads/methods.png')
    for file in figures:
        with Image.open(MODELS/file) as pic:
            if 'cover' in file: assert pic.size==(1200,630)
            else:
                assert pic.width>=4000 and pic.height>=10000
                expected=sum(len(m['points']) for m in db['methods']) if 'methods' in file else len(N)
                assert str(expected) in pic.info['Description'] and db['asOf'] in pic.info['Description']
            pic.verify()
            print('PNG ·',file,pic.size)


if __name__=='__main__':
    inspect()
