"""Subset the open fonts used by the website, posters and printable book."""
from pathlib import Path
import os, sys, json
from hashlib import sha256
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[2]
EVALUATION = '--evals' in sys.argv
EDITION = 'evals' if EVALUATION else 'models'
MODELS = ROOT / EDITION
BUILD = ROOT / '.cache' / EDITION
BOOK = ROOT / 'output/pdf' / ('eval-atlas.pdf' if EVALUATION else 'model-atlas.pdf')
FONTS = Path(os.getenv('MODEL_ATLAS_FONTS', ROOT / '.cache/models/fonts'))
DATA = json.loads((MODELS / 'data/atlas.json').read_text(encoding='utf-8'))
TMP = BUILD / 'tmp/pdfs'
URL = 'https://binary-1024.github.io/agent-evolution/' + (EDITION if EVALUATION else 'ai') + '/'
TOOLS = Path(__file__).resolve().parent


def face(path, chars, weight=None):
    font = TTFont(path, recalcTimestamp=False)
    if not set(font['glyf'].glyphs):
        raise ValueError('TrueType outlines required')
    opts = subset.Options()
    opts.hinting = False
    if weight:
        # No shaping needed for the precomposed CJK glyphs used in print.
        opts.layout_features = []
    subsetter = subset.Subsetter(options=opts)
    subsetter.populate(text=''.join(sorted(set(chars))))
    subsetter.subset(font)
    if weight:
        instantiateVariableFont(font, {'wght': weight}, inplace=True, updateFontNames=False)
        font['name'].setName(path.stem+'-Atlas-'+str(weight), 6, 3, 1, 1033)
    return font


def web():
    # Keep only the Han characters rendered in the title typeface.
    items = DATA['nodes'] + DATA['chapters'] + DATA['domains'] + DATA['tours'] + DATA['comparisons'] + DATA['labs'] + DATA['eras'] + DATA['lineages']
    items += [lane for area in DATA['lineages'] for lane in area['lanes']]
    items += [g for c in DATA['chapters'] for g in c['groups']]
    items += DATA.get('fields',[]) + DATA.get('crossings',[])
    headings = ''.join(i.get('name', i.get('title', '')) + i['question'] for i in items)
    headings += ''.join(p['name'] for area in DATA['lineages'] for lane in area['lanes'] for p in lane['points'])
    headings += ''.join(p.read_text() for folder in ('assets', 'src') for p in (MODELS / folder).glob('*.*js'))
    if not EVALUATION:
        headings += ''.join(f['section'] + ''.join(p['label'] for p in f['points']) for f in DATA['fields'])
        headings += ''.join(p['role'] for c in DATA['crossings'] for p in c['parts'])
    if EVALUATION:
        headings += ''.join(m['title']+m['question']+''.join(p['label'] for p in m['points']) for m in DATA['methods'])
        headings += ''.join(p['question'] for p in DATA['intersections'])
        headings += ''.join(l['title']+l['question']+''.join(t['title'] for t in l['terms']) for l in DATA['lenses'])
        headings += ''.join(g['title'] for g in DATA['sections']+DATA['overview'])
        headings += ''.join(d['title'] + d['question'] + d['section'] + ''.join(p['label'] for p in d['points']) for d in DATA['designs'])
        headings += ''.join(i['title'] + i['question'] + ''.join(t['name'] for t in i['items']) for i in DATA['cases'])
        headings += ''.join(i['name'] + i['category'] for i in DATA['benchmarks'])
        headings += ''.join(p.read_text() for p in (ROOT/'models/assets').glob('*.js') if p.stem in ('graph','site','views','menu'))
    font = face(FONTS / 'NotoSerifSC.ttf', {i for i in headings if '\u3400' <= i <= '\u9fff'})
    font.flavor = 'woff2'
    dest = MODELS / 'assets/title.woff2'
    font.save(dest)
    print(dest.name, len(font.getBestCmap()), 'characters', dest.stat().st_size, 'bytes')


def prepare(serif_only=False):
    TMP.mkdir(exist_ok=True, parents=True)
    chars = json.dumps(DATA, ensure_ascii=False) + ''.join(chr(i) for i in range(32, 127))
    chars += ''.join(p.read_text() for p in TOOLS.glob('*.py'))
    if EVALUATION:
        chars += ''.join(p.read_text() for p in (TOOLS.parent/'evals').glob('*.py'))
    chars += '〈〉（）「」《》。，×÷√≠、？！‘’“”〈〉↓→←　·'
    for role, name, weight in [('Heading', 'NotoSerifSC', 660), ('Body', 'NotoSansSC', 410), ('Medium', 'NotoSansSC', 590)]:
        if serif_only and role != 'Heading':
            continue
        path = FONTS / (name + '.ttf')
        if not path.is_file() or path.stat().st_size < 10_000_000:
            raise FileNotFoundError(f'Missing font {path}. See models/README.md for the two source faces.')
        fingerprint = sha256((str(weight)+''.join(sorted(set(chars)))).encode() + path.read_bytes()).hexdigest()
        tag = TMP / (role + '.sha256')
        out = TMP / (role + '.ttf')
        if not (out.is_file() and tag.exists() and tag.read_text() == fingerprint):
            built = face(path, chars, weight)
            built.save(out)
            tag.write_text(fingerprint)
            print(role, out.stat().st_size, 'bytes')
    return TMP


if __name__ == '__main__':
    if '--web' in sys.argv:
        web()
    elif '--serif' in sys.argv:
        prepare(True)
    else:
        prepare()
