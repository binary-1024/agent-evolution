"""Vector-like high resolution subject and chronology posters, with one leaf per essay."""
from functools import lru_cache
from math import ceil
from PIL import Image, ImageDraw, ImageFont, PngImagePlugin
from fontTools.ttLib import TTFont
from fonts import EVALUATION, MODELS, DATA, TMP, URL, prepare

W, M, GAP = 4100, 145, 66
LEFT, RIGHT = M, W-M
BASE = '#f8f8f3'
BLUE, INK, RUST, MUTED, RULE = '#1e4666', '#1e3344', '#a24b33', '#576b79', '#b7c7cd'
DS = {d['id']:d for d in DATA['domains']}
NS = {n['id']:n for n in DATA['nodes']}
BANNER, FOOT = 935, 190
NAME, TITLE = ('Eval Atlas', 'Agent 评测演进图谱') if EVALUATION else ('AI Atlas','人工智能演进图谱')
YEARS = '1927 – 2026' if EVALUATION else '1763 – 2026'


@lru_cache(None)
def font(role, size):
    return ImageFont.truetype(str(TMP / (role+'.ttf')), int(size), layout_engine=ImageFont.Layout.BASIC)


@lru_cache(None)
def glyphs(role):
    return TTFont(TMP / (role+'.ttf')).getBestCmap()


def blend(color, ratio):
    return tuple(int(int(color[i:i+2],16)*ratio + int(BASE[i:i+2],16)*(1-ratio)) for i in (1,3,5))


class Poster:
    def __init__(self, title, label, description, height):
        self.seen = set()
        self.img = Image.new('RGB', (W, height), BASE)
        self.pen = ImageDraw.Draw(self.img)
        self.title = title
        self.smallest = 100
        self.text(M, 123,NAME+'     /     '+TITLE,46, BLUE,'Heading')
        self.text(RIGHT, 123,label,36, MUTED,'Medium',right=True)
        self.line(M,168,RIGHT,168,RULE,3)
        self.text(M,360,title,120,BLUE,'Heading')
        self.text(M,480,description,41,INK,'Body')
        self.line(M,575,M+1600,575,RULE,2)
        counts=[(len(DS),'卷' if EVALUATION else '条主线'), (len(DATA['chapters']),'章')]
        if EVALUATION and label.startswith('03'):
            counts=[(len(DATA['methods']),'条技术史'),(sum(len(m['points']) for m in DATA['methods']),'个文献转折')]
        for i,(n,text) in enumerate(counts+[(len(NS),'个概念'), (len(DATA['sources']),'份资料')]):
            x=M+i*410
            self.text(x,676,str(n),69,BLUE,'Heading')
            self.text(x,757,text,33,MUTED,'Body')
        with Image.open(TMP/'fan.png') as sub:
            span=min(1750,round(690*sub.width/sub.height))
            frame=sub.convert('RGBA').resize((span,round(span*sub.height/sub.width)),Image.Resampling.LANCZOS)
            self.img.paste(frame,(RIGHT-1790+(1750-span)//2,179),frame)
        self.line(M, height-FOOT+20,RIGHT,height-FOOT+20,RULE,3)
        self.text(M, height-80,NAME+'    /    '+URL,37,BLUE,'Heading')
        self.text(RIGHT, height-80,'编号与在线手册一致　 ·　 选材截至 '+DATA['asOf'].replace('-','.'),33,MUTED,'Body',right=True)

    def text(self, x, y, value, size, color, role='Body', maxwidth=None, right=False):
        missing = [c for c in value if ord(c) not in glyphs(role)]
        if missing: raise ValueError((role, missing, value))
        f=font(role,size)
        if maxwidth:
            while f.getlength(value)>maxwidth:
                size-=1
                f=font(role,size)
            if size<24: raise ValueError((value,size,maxwidth))
        self.smallest=min(self.smallest,size)
        pos=(round(x),round(y))
        anchor='rs' if right else 'ls'
        bounds=self.pen.textbbox(pos,value,font=f,anchor=anchor)
        assert bounds[0]>=0 and bounds[2]<=W and bounds[1]>=0 and bounds[3]<self.img.height, (value,bounds)
        self.pen.text(pos,value,font=f,fill=color,anchor=anchor)
        return f.getlength(value)

    def line(self,x0,y0,x1,y1,color=RULE,width=2):
        self.pen.line((round(x0),round(y0),round(x1),round(y1)),color,width)

    def dot(self,x,y,r,col):
        self.pen.ellipse((x-r,y-r,x+r,y+r),fill=col)

    def entry(self,n,x,y,w,chronological=False):
        key=n['id']
        assert key not in self.seen, key
        self.seen.add(key)
        color=DS[n['domain']]['color']
        self.dot(x,y-11,5 if not chronological else 8,color)
        self.text(x+25,y,f"{n['num']:03d}",24,color,'Medium')
        if chronological and n['year']:
            self.text(x+95,y,str(n['year']),26,MUTED)
            start=x+188
        else:
            start=x+95
        stop=x+w
        if not chronological:
            self.text(stop,y,str(n['year'] or '跨期'),25,MUTED,'Body',right=True)
            stop-=90
        self.text(start,y,n['name'],31,INK,'Body',stop-start)

    def export(self, filename, expected=None, unit='个概念'):
        assert self.seen==(set(NS) if expected is None else expected)
        metadata=PngImagePlugin.PngInfo()
        metadata.add_itxt('Title',TITLE+' · '+self.title)
        metadata.add_itxt('Description',f"{len(self.seen)} {unit}　·　{DATA['asOf']}　·　{URL}")
        print(filename,self.img.size,'minimum font',self.smallest,'px',len(self.seen),'unique entries')
        self.img.save(MODELS/'downloads'/filename,pnginfo=metadata,dpi=(180,180),compress_level=7)


def groups():
    for d in DATA['domains']:
        chapters=[c for c in DATA['chapters'] if c['domain']==d['id']]
        if len(chapters)>5:
            split=ceil(len(chapters)/2)
            yield d,chapters[:split],'上'
            yield d,chapters[split:],'下'
        else:
            yield d,chapters,''


def tree():
    def depth(c):
        return 84+sum(72+len(g['nodes'])*52 for g in c['groups'])
    def band(cs):
        return 224+max(depth(c) for c in cs)
    height=BANNER+sum(band(cs) for _,cs,_ in groups())+FOOT
    p=Poster('评测技术全景树' if EVALUATION else '技术全景树','01    /    SUBJECTS       '+YEARS,'由卷入章，从专题读到概念。右侧年份为代表文献或发布记录。',height)
    top=BANNER
    for d,cs,suffix in groups():
        ink=d['color']
        p.line(M,top,RIGHT,top,blend(ink,.48),3)
        p.line(M,top,M+130,top,ink,8)
        p.text(M,top+88,f"{d['num']:02d}",58,ink,'Heading')
        title=d['title']+(' · '+suffix if suffix else '')
        length=p.text(M+130,top+88,title,60,ink,'Heading')
        p.text(M+length+224,top+87,d['question'],40,INK,'Body')
        p.text(RIGHT,top+86,f"CH.  {cs[0]['num']:02d}  —  {cs[-1]['num']:02d}",33,ink,'Medium',right=True)
        col=(RIGHT-M+GAP)/len(cs)
        x0=M+18
        p.line(x0,top+115,x0,top+142,blend(ink,.55),3)
        p.line(x0,top+142,x0+col*(len(cs)-1),top+142,blend(ink,.55),3)
        for j,c in enumerate(cs):
            x=x0+j*col
            y=top+205
            w=col-GAP-18
            p.line(x,top+142,x,top+190,blend(ink,.55),3)
            p.dot(x,top+190,10,ink)
            p.text(x+32,y,f"{c['num']:02d}",34,ink,'Medium')
            p.text(x+108,y,c['title'],39,ink,'Heading',w-110)
            bottom=y+depth(c)-84
            p.line(x,top+203,x,bottom-len(c['groups'][-1]['nodes'])*52-10,blend(ink,.5),2)
            for g in c['groups']:
                y+=72
                p.line(x,y-10,x+35,y-10,blend(ink,.55))
                p.dot(x+35,y-10,7,ink)
                p.text(x+58,y,g['title'],32,ink,'Medium',w-64)
                until=y+len(g['nodes'])*52
                p.line(x+35,y-4,x+35,until-11,blend(ink,.27))
                for k in g['nodes']:
                    y+=52
                    p.line(x+35,y-11,x+62,y-11,blend(ink,.35))
                    p.entry(NS[k],x+62,y,w-62)
            assert y==bottom
        top+=band(cs)
    p.export('tree.png')


def timeline():
    pitch=92 if EVALUATION else 56
    def bins(e):
        return sorted((n for n in NS.values() if n['era']==e['id']), key=lambda n: (n['year'] or 0,n['num']))
    def band(e):
        return 94+max(252,ceil(len(bins(e))/4)*pitch)
    height=BANNER+160+sum(band(e) for e in DATA['eras'])+FOOT
    p=Poster('年代演进树','02    /    CHRONOLOGY       '+YEARS,'按代表资料年份逐列向下读。跨期概念单列，编号与技术树相同。',height)
    top=BANNER
    p.line(M,top,RIGHT,top,RULE,3)
    for i,d in enumerate(DS.values()):
        x=M+i*((RIGHT-M)/len(DS))
        p.dot(x+15,top+67,11,d['color'])
        p.text(x+53,top+80,d['short'],34,d['color'],'Medium')
    top+=160
    p.line(M+12,top,M+12,height-FOOT-band(DATA['eras'][-1])+58,RULE,4)
    for i,e in enumerate(DATA['eras']):
        ns=bins(e)
        stamp='跨期' if not e['from'] else str(e['from']) if e['from']==e['to'] else f"{e['from']} – {e['to']}"
        p.line(M+64,top,RIGHT,top,RULE,2)
        p.dot(M+12,top+58,13,BLUE if e['from'] else RUST)
        p.text(M+64,top+82,stamp,58,BLUE if e['from'] else RUST,'Heading')
        p.text(M+64,top+158,e['title'],40,INK,'Heading',605)
        p.text(M+64,top+222,str(len(ns))+' 个概念',31,MUTED)
        cursor=M+64
        for d in DS.values():
            length=490*sum(n['domain']==d['id'] for n in ns)/len(ns)
            if length>0:
                p.line(cursor,top+265,cursor+length-2,top+265,d['color'],16)
                cursor+=length
        start=M+743
        width=(RIGHT-start+58)/4
        for j,n in enumerate(ns):
            col,row=divmod(j,ceil(len(ns)/4))
            x=start+col*width
            y=top+80+pitch*row
            p.entry(n,x,y,width-58,True)
        top+=band(e)
    p.export('timeline.png')


def methods():
    """Each column is a self-contained chronology. Rows do not encode dates."""
    from book import initialize, split
    initialize()
    turns={(m['id'],r['ref']) for m in DATA['methods'] for r in m['points']}
    sections=DATA['sections']
    band=1785
    height=BANNER+len(sections)*band+FOOT
    poster=Poster('评测技术演进','03    /    METHODS       '+YEARS,
                  '逐列读代表文献。年份按所引版本，右上编号对应资料索引。',height)
    w=(RIGHT-M-3*GAP)/4
    refs={s['id']:s for s in DATA['sources']}
    for j,g in enumerate(sections):
        tone=g['color']
        top=BANNER+band*j
        poster.line(LEFT,top,RIGHT,top,tone,4)
        poster.text(LEFT,top+98,f"{g['num']:02d}　"+g['title'],65,tone,'Heading')
        poster.text(LEFT+940,top+95,g['summary'],43,INK,'Heading')
        records=[m for m in DATA['methods'] if m['section']==g['id']]
        assert len(records)==4
        for column,m in enumerate(records):
            x=LEFT+column*(w+GAP)
            poster.line(x,top+151,x+w,top+151,RULE,2)
            poster.text(x,top+222,f"{m['num']:02d}",36,tone,'Medium')
            poster.text(x+75,top+222,m['title'],49,tone,'Heading',w-78)
            poster.text(x,top+291,m['question'],34,INK,'Body',w-5)
            y0=top+382
            pitch=(band-566)/(len(m['points'])-1)
            poster.line(x+11,y0-14,x+11,y0-14+pitch*(len(m['points'])-1),blend(tone,.38),3)
            for k,v in enumerate(m['points']):
                y=y0+k*pitch
                ident=(m['id'],v['ref'])
                assert ident not in poster.seen
                poster.seen.add(ident)
                poster.dot(x+11,y-13,9,tone)
                poster.text(x+42,y,str(v['year']),32,tone,'Medium')
                poster.text(x+144,y,v['label'],35,INK,'Medium',w-242)
                poster.text(x+w,y,'#%03d'%refs[v['ref']]['num'],26,MUTED,'Medium',right=True)
                for size in range(30,24,-1):
                    lines=split(v['note'],w-54,size)
                    if len(lines)<=2:break
                assert len(lines)<=2,ident
                for row,line in enumerate(lines):
                    poster.text(x+42,y+51+row*43,line,size,MUTED,'Body',w-43)
    poster.export('methods.png',turns,'个文献转折')


if __name__ == '__main__':
    prepare()
    tree()
    timeline()
    if EVALUATION:methods()
