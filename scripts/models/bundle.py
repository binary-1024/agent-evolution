"""Reproducible atlas kits and integrity checks. Python standard library only."""
from datetime import date
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
from xml.etree import ElementTree
import argparse
import json
import sys

ROOT=Path(__file__).resolve().parents[2]
EVALUATION='--evals' in sys.argv
EDITION='evals' if EVALUATION else 'models'
NAME='eval-atlas' if EVALUATION else 'model-atlas'
MODELS=ROOT/EDITION
DL=MODELS/'downloads'
KIT=DL/(NAME+'.zip')
MANIFEST=MODELS/'data/print.json'
DATA=json.loads((MODELS/'data/atlas.json').read_text(encoding='utf-8'))
PRINT=[f'output/pdf/{NAME}.pdf',f'{EDITION}/assets/cover.png',f'{EDITION}/downloads/tree.png',f'{EDITION}/downloads/timeline.png']
FILES={
    'README.md':ROOT/f'scripts/{EDITION}/kit.md',
    'atlas.html':DL/'atlas.html',
    NAME+'.pdf':ROOT/PRINT[0],
    **{name:DL/name for name in ['tree.png','timeline.png','tree.opml','timeline.opml','atlas.md']},
    'atlas.json':MODELS/'data/atlas.json',
    **{'licenses/'+p.name:p for p in [ROOT/'assets/fonts/newsreader-OFL.txt',ROOT/'assets/fonts/notoserifsc-OFL.txt',ROOT/'models/assets/notosanssc-OFL.txt']}
}
PACKS={}
if EVALUATION:
    PRINT.append('evals/downloads/methods.png')
    FILES['methods.png']=DL/'methods.png'
    FILES['methods.opml']=DL/'methods.opml'
    FILES['designs.opml']=DL/'designs.opml'
    kit={k:MODELS/'kit'/k for k in ('README.md','evaluate.mjs','checks.js','contracts.json','trials.jsonl','labels.json','pairs.jsonl','plan.json','scheduled.jsonl','plan-b2.json','retest.jsonl','complete.jsonl')}
    FILES.update({'kit/'+k:v for k,v in kit.items()})
    PACKS[DL/'eval-kit.zip']={'Eval-Kit/'+k:v for k,v in kit.items()}
else:
    FILES['fields.opml']=DL/'fields.opml'
folder='Eval-Atlas/' if EVALUATION else 'AI-Atlas/'
PACKS[KIT]={folder+k:v for k,v in FILES.items()}


def manifest():
    # Only inputs used by the printed artifacts. Changes to website navigation
    # do not invalidate the book. Changes to content and the plate do.
    artwork=['evals/src/shell.mjs','evals/src/plate.mjs','evals/assets/evolution.css','evals/assets/evals.css','evals/assets/designs.css','evals/assets/mark.svg','models/assets/style.css'] if EVALUATION else ['models/src/frontispiece.mjs','models/assets/mark.svg','models/assets/style.css','models/assets/fields.css']
    paths=[f'{EDITION}/data/atlas.json',*artwork,f'{EDITION}/assets/title.woff2',
           *['scripts/models/'+n+'.py' for n in ('art','fonts','posters','book')],*PRINT]
    return {p:sha256((ROOT/p).read_bytes()).hexdigest() for p in paths}


def check_sources():
    if manifest()!=json.loads(MANIFEST.read_text()):
        raise RuntimeError(f'The illustrations or book need to be refreshed. Follow {EDITION}/README.md.')
    expected={'node-'+n['id']:n for n in DATA['nodes']}
    for name in ('tree.opml','timeline.opml'):
        outlines=list(ElementTree.parse(DL/name).iter('outline'))
        by_id={v.attrib['id']:v for v in outlines}
        assert len(by_id)==len(outlines),name
        assert {k for k,o in by_id.items() if not len(o)}==set(expected),name
        for k,n in expected.items():
            item=by_id[k]
            assert item.attrib['url'].endswith('#node/'+n['id']),k
            assert n['name'] in item.attrib['text']
            assert all(n[f] in item.attrib['_note'] for f in ('alias','question','core','example','limit')),k
        if name=='tree.opml':
            for c in DATA['chapters']:
                assert [v.attrib['id'] for v in by_id['chapter-'+c['id']]]==['part-'+g['id'] for g in c['groups']]
                for g in c['groups']:
                    assert [v.attrib['id'] for v in by_id['part-'+g['id']]]==['node-'+k for k in g['nodes']]
        else:
            for e in DATA['eras']:
                keys=[v.attrib['id'] for section in by_id['time-'+e['id']] for v in section]
                assert {k for k in keys}=={k for k,n in expected.items() if n['era']==e['id']}
                years=[expected[k]['year'] or 0 for k in keys]
                assert years==sorted(years)
    if EVALUATION:
        check_methods()
        check_designs()
    else:
        check_fields()


def check_methods():
    root=ElementTree.parse(DL/'methods.opml').find('body/outline')
    nodes=list(root.iter('outline'))
    ix={e.attrib['id']:e for e in nodes}
    assert len(nodes)==len(ix)
    seen=set()
    sources={r['id']:r['url'] for r in DATA['sources']}
    for m in DATA['methods']:
        k=m['id']
        item=ix['method-'+k]
        assert all(m[f] in item.attrib['_note'] for f in ('question','core','example','now','view','forecast'))
        events,articles=item
        assert len(events)==len(m['points']) and len(articles)==len(m['nodes'])
        for v,p in zip(events,m['points']):
            assert v.attrib['url'].endswith('/#evolution/'+k+'/'+p['ref'])
            assert p['note'] in v.attrib['_note'] and sources[p['ref']] in v.attrib['_note']
        for v,n in zip(articles,m['nodes']):
            assert v.attrib['url'].endswith('#node/'+n)
            seen.add(n)
    assert seen=={n['id'] for n in DATA['nodes']}
    for v in DATA['overview']:assert v['core'] in ix[v['id']].attrib['_note']
    for l in DATA['lenses']:
        for t in l['terms']:assert t['limit'] in ix['term-'+t['id']].attrib['_note']
    for pair in DATA['intersections']:
        assert pair['example'] in ix['matrix-'+pair['row']+'-'+pair['column']].attrib['_note']
    for b in DATA['benchmarks']:assert b['oracle'] in ix['bench-'+b['id']].attrib['_note']


def check_designs():
    root=ElementTree.parse(DL/'designs.opml').find('body/outline')
    ids=[o.attrib['id'] for o in root.iter('outline')]
    assert len(ids)==len(set(ids))
    refs={s['id']:s for s in DATA['sources']}
    cases={c['id']:c for c in DATA['cases']}
    items=[item for shelf in root for item in shelf]
    assert len(items)==len(DATA['designs'])
    for d,o in zip(DATA['designs'],items):
        k=d['id']
        assert o.attrib['id']=='design-'+k and o.attrib['url'].endswith('/evals/#design/'+k)
        assert all(d[f] in o.attrib['_note'] for f in ('core','example','now','view','forecast','control','strategy','follow'))
        history,rows,audit=o
        assert len(history)==len(d['points']) and len(rows)==len(cases[k]['items'])
        assert cases[k]['audit']['reason'] in audit.attrib['_note']
        for t,p in zip(history,d['points']):
            assert t.attrib['url'].endswith('#history/'+k+'/'+p['ref'])
            assert t.attrib['text']==str(p['year'])+'　'+p['label']
            assert p['note'] in t.attrib['_note'] and refs[p['ref']]['url'] in t.attrib['_note']
        for t,r in zip(rows,cases[k]['items']):
            assert r['why'] in t.attrib['_note'] and t.attrib['id']=='trial-'+r['id']
            assert json.loads(t.attrib['_note'].split('\n\n',1)[1])==next(v for v in DATA['trials'] if v['id']==r['id'])


def check_fields():
    root=ElementTree.parse(DL/'fields.opml').find('body/outline')
    ids=[o.attrib['id'] for o in root.iter('outline')]
    assert len(ids)==len(set(ids))
    expected={n['id']:n for n in DATA['nodes']}
    refs={s['id']:s for s in DATA['sources']}
    sections=list(dict.fromkeys(f['section'] for f in DATA['fields']))
    assert len(root)==len(sections)
    seen=set()
    for shelf,name in zip(root,sections):
        assert name in shelf.attrib['text']
        fields=[f for f in DATA['fields'] if f['section']==name]
        assert len(shelf)==len(fields)
        for item,f in zip(shelf,fields):
            key=f['id']
            assert item.attrib['id']=='field-'+key and item.attrib['url'].endswith('/ai/#field/'+key)
            assert all(f[k] in item.attrib['_note'] for k in ('core','example','now','view','forecast'))
            turns,catalog=item
            assert len(turns)==len(f['points'])
            for turn,p in zip(turns,f['points']):
                assert turn.attrib['url'].endswith('#field/'+key+'/'+p['node'])
                assert turn.attrib['text']==str(p['year'])+'　'+p['label']
                assert p['note'] in turn.attrib['_note'] and refs[p['ref']]['url'] in turn.attrib['_note']
            keys=[]
            for chapter in catalog:
                for leaf in chapter:
                    nid=leaf.attrib['url'].split('#node/')[1]
                    n=expected[nid]
                    assert chapter.attrib['url'].endswith('#tree/'+n['chapter'])
                    assert leaf.attrib['id']=='field-node-'+key+'-'+nid
                    assert all(n[k] in leaf.attrib['_note'] for k in ('alias','question','core','example','limit'))
                    keys.append(nid)
            assert sorted(keys)==sorted(f['nodes'])
            seen.update(keys)
    assert seen==set(expected)


def inspect(path,entries):
    with ZipFile(path) as z:
        assert z.namelist()==list(entries)
        for name,p in entries.items():
            if z.read(name)!=p.read_bytes():
                raise ValueError(f'Outdated kit file {name}')
    assert path.stat().st_size<100*1024**2


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--evals',action='store_true',help='Build the evaluation edition and the stand-alone runner')
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--record-print',action='store_true',help='Record hashes only after the print audit')
    args=parser.parse_args()
    if args.record_print:
        MANIFEST.write_text(json.dumps(manifest(),indent=2,ensure_ascii=False)+'\n')
    check_sources()
    for archive,entries in PACKS.items():
        if args.check:
            inspect(archive,entries)
        else:
            tmp=archive.with_suffix('.zip.tmp')
            try:
                day=date.fromisoformat(DATA['asOf'])
                with ZipFile(tmp,'w') as z:
                    for name,p in entries.items():
                        info=ZipInfo(name,(day.year,day.month,day.day,0,0,0))
                        info.create_system=3
                        info.external_attr=0o100644<<16
                        z.writestr(info,p.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
                inspect(tmp,entries)
                tmp.replace(archive)
            finally:
                tmp.unlink(missing_ok=True)
        print(f"{archive.name} · {len(entries)} files · {archive.stat().st_size:,} bytes · checked against source")
    print(4 if EVALUATION else 3,"OPML trees and print hashes verified for",EDITION)


if __name__=='__main__':
    main()
