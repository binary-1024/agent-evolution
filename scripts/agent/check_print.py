"""Independent inspection of extracted text, internal links, URLs and rendered pages."""
from collections import Counter
import re
import unicodedata

import fitz
from PIL import Image
from production import ROOT,PDF,URL,TITLE,db,N,S,T,LABS,books,clean
from volume import PAGES,LOC,NUM,NK,ESSAY,FIELDS,H,W

def normalize(text):
    return re.sub(r'\s+','',unicodedata.normalize('NFKC',clean(text)))

def inspect():
    doc=fitz.open(PDF)
    assert len(doc)==len(PAGES)
    assert doc.metadata['title'].startswith(TITLE)
    assert doc.metadata['creationDate'].startswith('D:'+db['edition'].replace('.',''))
    outlines=[[level+1,clean(label),i] for i,p in enumerate(PAGES,1) for _,label,level in p.marks if label]
    assert doc.get_toc()==outlines
    seen,refs,analyses=set(),set(),set()
    targets=Counter()
    count=Counter()
    for i,(page,layout) in enumerate(zip(doc,PAGES),1):
        assert abs(page.rect.width-W)<.01 and abs(page.rect.height-H)<.01
        raw=page.get_text()
        assert '\ufffd' not in raw and len(raw)>50,(i,raw)
        text=normalize(raw)
        def includes(*phrases):
            for phrase in phrases:assert normalize(phrase) in text,(i,phrase,text[:150])
        if i>1:includes(f'{i} / {len(doc)}')
        for x,y,u,v,*extra in page.get_text('words'):
            assert 19<=x<u<W-18 and 10<=y<=v<H-5,(i,x,y,u,v,extra[:1])
        thumb=page.get_pixmap(matrix=fitz.Matrix(.3,.3),colorspace=fitz.csGRAY)
        assert sum(k<205 for k in thumb.samples)>230,i
        links=page.get_links()
        for link in links:
            if link['kind']==fitz.LINK_URI:
                assert link['uri'].startswith('https://'),(i,link)
                count['online']+=1
            else:
                if isinstance(link['page'],str):
                    assert link['view']=='Fit' and link['page'].isdigit(),(i,link)
                    target=int(link['page'])
                else:
                    assert link['kind']==fitz.LINK_GOTO and 0<=link['to'].y<=H,(i,link)
                    target=link['page']+1
                assert 1<=target<=len(doc)
                targets[target]+=1
                count['internal']+=1
        obj=layout.item
        k=layout.kind
        if k in ('entries','group'):
            for nid in layout.rows:
                assert nid not in seen and LOC[NK(nid)]==i
                seen.add(nid)
                n,a=N[nid],ESSAY(nid)
                includes(NUM[nid],n['name'],n['date'],a['title'],a['idea'],a['example'],n['how'],n['limit'])
                for ref in n['refs']:
                    dest=LOC['ref-'+str(S[ref]['num'])]
                    assert any(link.get('page',-1)==dest-1 for link in links),(i,nid,ref)
        if k in ('track','intro','family','group','collection','reading'):
            if k=='track':a=obj
            elif k=='group':a=books[obj['family']]['groups'][obj['index']]
            elif k=='reading':a=books[obj['parent']]['groups'][obj['i']-1]
            else:a=books[layout.key]
            assert layout.key not in analyses
            analyses.add(layout.key)
            includes(a['title'],*(a[f] for _,f in FIELDS))
            for row in a.get('matrix',{}).get('rows',[]):includes(*row['cells'])
        if k=='turns':
            for p in obj['points']:
                includes(p['label'],p['note'],N[p['node']]['date'])
                count['landmarks']+=1
        if k=='case':
            includes(obj['condition'],obj['brief'],obj['prompt'])
            for item in obj['choices']:includes(item['option'],item['result'],item['lesson'])
            for step in obj['steps']:includes(step['act'],step['signal'])
        if k=='experiment':
            lab=LABS[obj['id']]
            includes(lab['intro'],lab['rule'])
            assert len(page.get_images())==1
            for r in lab['rows']:
                includes(r['title'],*sum(r['rows'],[]))
                anchor=URL+'#lab/'+obj['id']+'/'+'-'.join(map(str,r['values']))
                assert any(link.get('uri')==anchor for link in links)
        if k=='connections':
            for edge in layout.rows:
                includes(N[edge['start']]['name'],N[edge['end']]['name'],edge['relation'],edge['explain'])
                count['edges']+=1
        if k=='references':
            for r in layout.rows:
                includes(f"{r['num']:03d}",r['title'])
                assert any(link.get('uri')==r['url'] for link in links),(i,r['url'])
                refs.add(r['id'])
    assert seen==set(N) and refs==set(S)
    assert all(LOC[NK(nid)] in targets for nid in N)
    assert len(analyses)==272 and count['edges']==len(db['bridges']) and count['landmarks']==100
    print('PDF ·',len(doc),'pages,',len(outlines),'bookmarks,',len(seen),'essays,',len(analyses),'analyses,',len(refs),'sources',dict(count))
    doc.close()
    for f in ['agent-evolution.png','agent-evolution-timeline.png','assets/cover.png']:
        with Image.open(ROOT/f) as im:
            if 'cover' in f:assert im.size==(1200,630)
            else:
                assert im.width>4000 and im.height>9000
                assert sorted(im.info['Coverage'].split())==sorted(N)
                assert db['date'] in im.info['Description']
            im.verify()

if __name__=='__main__':
    inspect()
