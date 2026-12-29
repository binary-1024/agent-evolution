"""Reproducible Model Atlas kit and integrity checks. Python standard library only."""
from datetime import date
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
from xml.etree import ElementTree
import argparse
import json

ROOT=Path(__file__).resolve().parents[2]
MODELS=ROOT/'models'
DL=MODELS/'downloads'
KIT=DL/'model-atlas.zip'
MANIFEST=MODELS/'data/print.json'
DATA=json.loads((MODELS/'data/atlas.json').read_text(encoding='utf-8'))
PRINT=['output/pdf/model-atlas.pdf','models/assets/cover.png','models/downloads/tree.png','models/downloads/timeline.png']
FILES={
    'README.md':ROOT/'scripts/models/kit.md',
    'atlas.html':DL/'atlas.html',
    'model-atlas.pdf':ROOT/PRINT[0],
    **{name:DL/name for name in ['tree.png','timeline.png','tree.opml','timeline.opml','atlas.md']},
    'atlas.json':MODELS/'data/atlas.json',
    **{'licenses/'+p.name:p for p in [ROOT/'assets/fonts/newsreader-OFL.txt',ROOT/'assets/fonts/notoserifsc-OFL.txt',MODELS/'assets/notosanssc-OFL.txt']}
}
ENTRIES={'Model-Atlas/'+k:v for k,v in FILES.items()}


def manifest():
    # Only inputs used by the printed artifacts. Changes to website navigation
    # do not invalidate the book. Changes to content and the plate do.
    paths=['models/data/atlas.json','models/assets/plate.js','models/assets/title.woff2',
           *['scripts/models/'+n+'.py' for n in ('art','fonts','posters','book')],*PRINT]
    return {p:sha256((ROOT/p).read_bytes()).hexdigest() for p in paths}


def check_sources():
    if manifest()!=json.loads(MANIFEST.read_text()):
        raise RuntimeError('The illustrations or book need to be refreshed. Follow models/README.md.')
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


def inspect(path):
    with ZipFile(path) as z:
        assert z.namelist()==list(ENTRIES)
        for name,p in ENTRIES.items():
            if z.read(name)!=p.read_bytes():
                raise ValueError(f'Outdated kit file {name}')
    assert path.stat().st_size<100*1024**2


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--record-print',action='store_true',help='Record hashes only after the print audit')
    args=parser.parse_args()
    if args.record_print:
        MANIFEST.write_text(json.dumps(manifest(),indent=2,ensure_ascii=False)+'\n')
    check_sources()
    if args.check:
        inspect(KIT)
    else:
        tmp=KIT.with_suffix('.zip.tmp')
        try:
            day=date.fromisoformat(DATA['asOf'])
            with ZipFile(tmp,'w') as z:
                for name,p in ENTRIES.items():
                    info=ZipInfo(name,(day.year,day.month,day.day,0,0,0))
                    info.create_system=3
                    info.external_attr=0o100644<<16
                    z.writestr(info,p.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
            inspect(tmp)
            tmp.replace(KIT)
        finally:
            tmp.unlink(missing_ok=True)
    print(f"Kit · {len(ENTRIES)} files · {KIT.stat().st_size:,} bytes · 2 OPML trees and print hashes verified")


if __name__=='__main__':
    main()
