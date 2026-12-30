"""Typeset an A4 reference book with per-entry bookmarks and bidirectional indexes."""
from collections import defaultdict
from dataclasses import dataclass, field
from functools import lru_cache
from math import ceil
from itertools import combinations
import os
from datetime import datetime, timezone
import re
from fontTools.ttLib import TTFont as Font
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from fonts import EVALUATION, prepare, DATA as db, TMP, BOOK, URL

W, H = A4
L, R = 46, W-46
CW = R-L
BOTTOM = H-55
INK, BLUE, RUST, MUTED, RULE = '#203449','#1c4a71','#a04a31','#506677','#c9d4d8'
DOM = {d['id']:d for d in db['domains']}
CH = {c['id']:c for c in db['chapters']}
N = {n['id']:n for n in db['nodes']}
S = {s['id']:s for s in db['sources']}
ADJ = defaultdict(list)
for edge in db['links']:
    for a,b in (('start','end'),('end','start')):
        ADJ[edge[a]].append((N[edge[b]],edge['relation'],edge['note']))
TITLE, SERIES = ('Agent 评测演进图谱', 'Eval Atlas') if EVALUATION else ('人工智能演进图谱','AI Atlas')
APPENDICES = [('eras','附一　年代演进'),('tours','附二　问题路线'),('comparisons','附三　概念对照'),('labs','附四　动手实验')]
if EVALUATION:
    METHODS={m['id']:m for m in db['methods']}
    GROUPS={g['id']:g for g in db['sections']}
    TERMS={t['id']:t for l in db['lenses'] for t in l['terms']}
    BENCH={b['id']:b for b in db['benchmarks']}
    APPENDICES = [('overview','导读一　评测简史'),('methods','导读二　技术演进年表'),('lenses','导读三　五个视角')] + APPENDICES
    APPENDICES += [('designs','实践　场景方法史'),('release','实践　发布审查'),('practice','实践　独立判读')]
    APPENDICES += [('cases','附五　案例判读'),('bench','附六　基准选读'),('sources','附七　资料索引')]
else:
    APPENDICES = [('fields','导读一　领域史'),('crossings','导读二　交汇案例')] + APPENDICES
    APPENDICES += [('lineages','附五　模型谱系'),('sources','附六　资料索引')]
FONTS = ('Body','Medium','Heading')
NUM = lambda n: f"{n['num']:03d}"
key = lambda n: 'n-'+n['id']


def initialize():
    prepare()
    # Give deterministic PDF metadata the edition date.
    issued=datetime.fromisoformat(db['asOf']).replace(tzinfo=timezone.utc)
    os.environ['SOURCE_DATE_EPOCH']=str(int(issued.timestamp()))
    for role in FONTS:
        pdfmetrics.registerFont(TTFont(role, str(TMP / (role+'.ttf'))))


def light(c, strength=.08):
    return '#' + ''.join(f"{round(255+(int(c[i:i+2],16)-255)*strength):02x}" for i in (1,3,5))


def era(e):
    return '跨期' if e['from']==0 else str(e['from']) if e['from']==e['to'] else f"{e['from']}-{e['to']}"


@lru_cache(None)
def charset(role):
    return Font(TMP / (role+'.ttf')).getBestCmap()


def clean(s):
    s=str(s).replace('ᵏ','^k').replace('ⁿ','^n').replace('π₀.₅','π0.5').replace('π₀','π0').replace('log₂3','log2(3)').replace('p̂','p')
    s=re.sub('10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)',lambda m:'10^'+m.group(1).translate(str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹','0123456789')),s)
    return re.sub('[‐‑‒–—]','-',s).replace('\u00a0',' ')


@lru_cache(110000)
def width(t,size,role):
    return pdfmetrics.stringWidth(t,role,size)


def split(s,w,size,role='Body'):
    """Keep Latin words and numbers together, and avoid hanging CJK punctuation."""
    parts=re.findall(r"[A-Za-z0-9]+(?:[.,'_/@:-][a-zA-Z0-9]+)*%?|.",clean(s))
    opened='〈《（([“「‘'
    closed='，。！？；：、,.!?%）”’》〉」)]'
    lines=[]
    line=''
    for piece in parts:
        if not line and piece.isspace(): continue
        if line and width(line+piece,size,role)>w:
            carry=''
            if line[-1] in opened or piece[0] in closed:
                m=re.search(r"([A-Za-z0-9]+|.)$",line.rstrip())
                if m and m.start()>0:
                    carry=m[0]
                    line=line.rstrip()[:m.start()]
            lines.append(line.rstrip())
            line=carry
        if width(piece,size,role)>w:
            for char in piece:
                if width(line+char,size,role)>w:
                    lines.append(line)
                    line=''
                line+=char
        elif line or not piece.isspace():
            line+=piece
    if line.strip():lines.append(line.rstrip())
    if len(lines)>1 and width(lines[-1],size,role)<w*.24:
        # Prefer a clause boundary near the last third of the penultimate line.
        a,b=lines[-2:]
        options=[]
        for i in range(1,len(a)-1):
            if a[i] in closed or a[i-1] in opened or a[i].isspace():continue
            if re.match('[a-zA-Z0-9]',a[i]) and re.match('[a-zA-Z0-9]',a[i-1]):continue
            pre=a[:i].rstrip()
            post=a[i:]+(' ' if a+' '+b in clean(s) else '')+b
            if width(pre,size,role)<.55*w:continue
            used=width(post,size,role)
            if used<.25*w or used>w:continue
            cost=abs(used-w*.36)-(.19*w if pre[-1] in '。！？、，' else 0)
            options.append((cost,pre,post))
        if options:lines[-2:]=min(options)[1:]
    return lines


@dataclass
class Leaf:
    kind: str
    item: dict = field(default_factory=dict)
    chunk: list = field(default_factory=list)
    index: int = 0
    anchors: list = field(default_factory=list)


def spreads(lanes):
    """Keep a whole series together. Prefer the most balanced valid partition."""
    for n in range(len(lanes)):
        opts=[]
        for cuts in combinations(range(1,len(lanes)),n):
            groups=[lanes[a:b] for a,b in zip((0,)+cuts,cuts+(len(lanes),))]
            heights=[sum(36+29.5*len(l['points']) for l in group) for group in groups]
            if max(heights)<=685:
                opts.append((max(heights)-min(heights),groups))
        if opts:return min(opts,key=lambda a:a[0])[1]
    raise ValueError('Split a long series before typesetting')


def paginate():
    pages=[]
    def add(kind,o=None,chunk=None,i=0,marks=()):
        pages.append(Leaf(kind,o or {},chunk or [],i,marks))
    add('cover',marks=[('cover',TITLE,0)])
    add('preface',marks=[('preface','阅读说明',0)])
    add('contents',chunk=db['domains'][:5],marks=[('toc','全书目录',0)])
    add('contents',chunk=db['domains'][5:10],i=1,marks=[('toc2',None,0)])
    add('contents',chunk=db['domains'][10:],i=2,marks=[('toc3',None,0)])
    if EVALUATION:
        for i,group in enumerate([db['overview'][:3],db['overview'][3:5],db['overview'][5:]]):
            marks=[] if i else [('overview','评测简史',0)]
            marks.extend((stage['id'],stage['period']+'　'+stage['title'],1) for stage in group)
            add('overview',chunk=group,i=i,marks=marks)
        add('method_matrix',chunk=db['methods'],marks=[('methods','技术演进年表',0)])
        for m in db['methods']:
            ident='method-'+m['id']
            add('method',m,i=m['num'],marks=[(ident,f"{m['num']:02d}　{m['title']}",1)])
            add('method_timeline',m,i=m['num'],marks=[(ident+'-years','文献转折',2)])
        add('lenses',chunk=db['lenses'],marks=[('lenses','五个视角',0)])
        for lens in db['lenses']:
            terms=lens['terms']
            split_at=ceil(len(terms)/2)
            for i,group in enumerate([terms[:split_at],terms[split_at:]]):
                marks=[] if i else [('lens-'+lens['id'],lens['title'],1)]
                marks.extend(('term-'+t['id'],t['title'],2) for t in group)
                add('lens',lens,group,i,marks)
        for i,pair in enumerate(db['intersections'],1):
            label=pair['question']
            add('lens_matrix',pair,i=i,marks=[(f'axes-{i}',label,1)])
    else:
        for section,title in [('fields','领域史'),('crossings','交汇案例')]:
            add('index',{'id':section,'title':title},db[section],marks=[(section,title,0)])
            if section=='fields':
                add('field_matrix',chunk=db['fields'],marks=[('panorama','人工智能演进年表',1)])
            for i,item in enumerate(db[section],1):
                ident=section+'-'+item['id']
                add(section,item,i=i,marks=[(ident,f"{i:02d}　{item['title']}",1)])
                if section=='fields':
                    add('field_timeline',item,i=i,marks=[(ident+'-years','文献转折',2)])
    for d in db['domains']:
        cs=[c for c in CH.values() if c['domain']==d['id']]
        add('volume',d,cs,marks=[('v-'+d['id'],f"{d['num']:02d}　{d['title']}",0)])
        for c in cs:
            add('chapter',c,c['groups'],marks=[('c-'+c['id'],f"{c['num']:02d}　{c['title']}",1)])
            for j,g in enumerate(c['groups'],1):
                ns=[N[i] for i in g['nodes']]
                count=len(ns)
                sizes={3:[1,2],4:[2,2],5:[2,3],6:[2,2,2]}[count]
                start=0
                for i,take in enumerate(sizes):
                    section=ns[start:start+take]
                    marks=[] if i else [('g-'+g['id'],f'{j}　'+g['title'],2)]
                    marks.extend((key(n),NUM(n)+'　'+n['name'],3) for n in section)
                    add('essays',g,section,i,marks)
                    start+=take
    for section,objects,title in [('eras',db['eras'],'年代演进'),('tours',db['tours'],'问题路线'),
                                  ('comparisons',db['comparisons'],'概念对照'),('labs',db['labs'],'动手实验'),
                                  ('cases',db['cases'],'案例判读') if EVALUATION else ('lineages',db['lineages'],'模型谱系')]:
        if section=='cases':
            add('design_matrix',chunk=db['designs'],marks=[('designs','十二份评测设计与方法史',0)])
            for d in db['designs']:
                ident='design-'+d['id']
                add('design',d,i=d['num'],marks=[(ident,f"{d['num']:02d}　{d['title']}",1)])
                add('design_timeline',d,i=d['num'],marks=[(ident+'-years','七处文献转折',2)])
            add('release',marks=[('release','发布审查',1)])
            for offset in range(0,len(db['practice']),2):
                pair=db['practice'][offset:offset+2]
                marks=[] if offset else [('practice','十二题独立判读',1)]
                marks.extend(('question-'+v['id'],'%02d　'%(offset+j+1)+v['title'],2) for j,v in enumerate(pair))
                add('practice',chunk=pair,i=offset,marks=marks)
            add('answer_key',marks=[('answer-key','核对答案',2)])
        add('index',{'id':section,'title':title},objects,marks=[(section,title,0)])
        if section=='cases':
            add('pair_example',marks=[('pairs','逐对比较两版',1)])
        for i,o in enumerate(objects,1):
            label=era(o) if section=='eras' else f'{i:02d}'
            marks=[(section+'-'+o['id'],label+'　'+o['title'],1)]
            if section=='eras':
                ns=sorted((n for n in N.values() if n['era']==o['id']),key=lambda n:(n['year'] or 0,n['num']))
                limit=36 if len(ns)<=36 else min(36,ceil(len(ns)/2))
                add(section,o,ns[:limit],i,marks)
                rest=ns[limit:]
                for j in range(0,len(rest),78):add('era_extra',o,rest[j:j+78],i)
            elif section=='cases':
                marks.extend(('trial-'+t['id'],t['name'],2) for t in o['items'])
                add(section,o,i=i,marks=marks)
            else:
                add(section,o,i=i,marks=marks)
                if section=='lineages':
                    for group in spreads(o['lanes']):
                        marks=[]
                        for lane in group:
                            marks.append(('lane-'+lane['id'],lane['title'],2))
                            marks.extend(('pub-'+point['ref'],None,3) for point in lane['points'])
                        add('milestones',o,group,i,marks)
    if EVALUATION:
        by_area=defaultdict(list)
        for b in db['benchmarks']:
            by_area[b['category']].append(b)
        add('benchmark_index',chunk=list(by_area.items()),marks=[('bench','基准选读',0)])
        for j,(category,records) in enumerate(by_area.items(),1):
            part=ceil(len(records)/ceil(len(records)/3))
            for offset in range(0,len(records),part):
                chunk=records[offset:offset+part]
                marks=[] if offset else [('area-'+str(j),category,1)]
                marks.extend(('bench-'+b['id'],b['name'],2) for b in chunk)
                add('benchmarks',{'title':category,'start':offset,'total':len(records)},chunk,j,marks)
    chunks=[list(S.values())[i:i+20] for i in range(0,len(S),20)]
    if len(chunks[-1])<14:
        last=chunks[-2]+chunks[-1]
        chunks[-2:]=[last[:ceil(len(last)/2)],last[ceil(len(last)/2):]]
    for i,chunk in enumerate(chunks):
        marks=[('sources','资料索引',0)] if not i else []
        marks.append(('refs-'+str(i),NUM(chunk[0])+' - '+NUM(chunk[-1]),1))
        marks.extend(('ref-'+s['id'],None,2) for s in chunk)
        add('sources',chunk=chunk,i=i,marks=marks)
    return pages


PAGES=paginate()
LOC={dest:i for i,p in enumerate(PAGES,1) for dest,_,_ in p.anchors}
assert len(LOC)==sum(len(p.anchors) for p in PAGES)
class Book:
    def __init__(self,out):
        self.c=canvas.Canvas(str(out), pagesize=A4, pageCompression=1, invariant=1, lang='zh-CN')
        self.c.setTitle(TITLE+' · '+SERIES)
        self.c.setAuthor(SERIES)
        topic='从单次验收到系统可靠性' if EVALUATION else '从感知、推理和学习到行动与协作'
        self.c.setSubject(f"{topic}，{len(N)} 个概念与 {len(S)} 份参考资料。选材截至 {db['asOf']}。")
        self.c.setCreator(SERIES+' · binary-1024')
        self.c.showOutline()
        self.sizes=defaultdict(list)
        self.visited=set()
        self.links=0

    def page(self,num,p):
        self.num=num
        self.p=p
        self.color=BLUE
        self.boxes=[]
        self.targets={}
        if p.kind!='cover':
            self.line(L,46,R,46)
            self.line(L,H-40,R,H-40)
            self.text(L,H-22,SERIES,10.2,'Heading',BLUE,link=URL)
            self.text(L+85,H-22,TITLE,8.3,'Body',MUTED)
            self.text(R-85,H-22,'目录',8.5,'Medium',BLUE,link='toc')
            self.text(R-51,H-22,f'{num} / {len(PAGES)}',8.7,'Medium',MUTED)
        getattr(self,p.kind)()
        for target,name,level in p.anchors:
            self.visited.add(target)
            if target in self.targets:
                self.c.bookmarkHorizontalAbsolute(target,H-self.targets[target]+24)
            else:
                self.c.bookmarkPage(target,fit='Fit')
            if name:
                self.c.addOutlineEntry(clean(name),target,level=level,closed=level in (0,1,2))
        self.c.showPage()

    def check(self,cond,*msg):
        if not cond:
            raise ValueError('Page %d (%s) '%(self.num,self.p.kind)+str(msg))

    def link(self,target,x,y,w,h):
        rect=(x,H-y-h,x+w,H-y)
        if target.startswith('https://') or target.startswith('http://'):
            self.c.linkURL(target,rect,relative=0,thickness=0)
        else:
            self.check(target in LOC,'unknown destination',target)
            self.c.linkRect('',target,rect,relative=0,thickness=0)
        self.links+=1

    def text(self,x,y,t,size=11,role='Body',color=INK,w=None,align='left',link=None,limit=7.3):
        t=clean(t)
        missing={m for m in t if ord(m) not in charset(role)}
        self.check(not missing,'missing glyphs',missing,t)
        if w and width(t,size,role)>w:
            size=round(size*w/width(t,size,role)-.01,2)
        self.check(size>=limit,'type too small',size,t,w)
        length=width(t,size,role)
        self.sizes[role].append(size)
        if align=='right': x-=length
        if align=='center': x-=length*.5
        self.check(x>20 and x+length<W-20 and y>14 and y<H-12,'text out of page',x,y,length,t)
        if self.p.kind!='cover' and y>46 and y<H-40:
            self.check(y<=BOTTOM+3,'footer collision',y,t)
        box=(x,y-size*.83,x+length,y+size*.1)
        for (l,top,r,bottom),other in self.boxes:
            if box[1]<bottom-.6 and box[3]>top+.6 and box[0]<r-.5 and box[2]>l+.5:
                self.check(False,'overlapping text',box,t,(l,top,r,bottom),other)
        self.boxes.append((box,t))
        self.c.setFillColor(HexColor(color))
        self.c.setFont(role,size)
        self.c.drawString(x,H-y,t)
        if link:self.link(link,x-1,y-size*1.03,length+2,size*1.4)
        return length

    def para(self,x,y,text,w=CW,size=11,leading=18.8,color=INK,role='Body',link=None,maxlines=None):
        lines=split(text,w,size,role)
        self.check(not maxlines or len(lines)<=maxlines,'paragraph too long',text,lines)
        for i,line in enumerate(lines):
            self.text(x,y+i*leading,line,size,role,color,w,link=link)
        return y+len(lines)*leading

    def line(self,x,y,rx,ry,color=RULE,weight=.6):
        self.c.setStrokeColor(HexColor(color))
        self.c.setLineWidth(weight)
        self.c.line(x,H-y,rx,H-ry)

    def dot(self,x,y,r,color):
        self.c.setFillColor(HexColor(color))
        self.c.circle(x,H-y,r,stroke=0,fill=1)

    def rect(self,x,y,w,h,color):
        self.c.setFillColor(HexColor(color))
        self.c.rect(x,H-y-h,w,h,stroke=0,fill=1)

    def banner(self,title,subtitle='',color=BLUE,dest='toc'):
        self.color=color
        self.rect(L,26,10,10,color)
        self.text(L+19,35,title,9.6,'Medium',color,CW*.54,link=dest)
        self.text(R,35,subtitle,9.3,'Body',MUTED,CW*(.58 if self.p.kind=='method' else .4),'right')

    def refs(self,o,y,edge=R):
        for k in o['refs'][::-1]:
            self.text(edge,y,NUM(S[k]),9,'Medium',self.color,align='right',link='ref-'+k)
            edge-=24
        self.text(edge,y,'资料',8.5,'Body',MUTED,align='right')

    def linked(self,x,y,title,anchor,w=CW,size=12,role='Medium',color=None):
        ink=color or self.color
        self.text(x,y,title,size,role,ink,w-42)
        self.text(x+w,y,str(LOC[anchor]),size-1,'Medium',ink,align='right')
        self.link(anchor,x,y-size,w,size+5)

    def analysis(self,o,y,size=10.65,lead=16.2,pad=5,labels=True):
        for title,name in [('原理','core'),('举例','example'),('进展','now'),('编者判断','view'),('展望 2027-28','forecast')]:
            self.text(L,y,title,9.2,'Medium',self.color,62)
            y=self.para(L+71,y,o[name],CW-71,size,lead)+pad
        if labels:
            self.refs(o,y+2)
            y+=15
        return y

    def cover(self):
        self.rect(0,0,W,H,'#f8f8f3')
        self.text(L,57,SERIES,21,'Heading',BLUE,link=URL)
        self.text(R,55,'1927   /   2026' if EVALUATION else '1763   /   2026',14,'Medium',RUST,align='right')
        self.line(L,78,R,78)
        self.text(L,172,TITLE,43 if EVALUATION else 46,'Heading',BLUE)
        subtitle='从比对一个答案，到验证一连串行动。怎样知道一个智能体值得信赖？' if EVALUATION else '从一次递杯，读懂人工智能的感知、推理、学习与行动。'
        self.text(L,220,subtitle,14,'Body',INK)
        self.c.drawImage(str(TMP/'fan.png'),30,H-557,width=W-60,height=240,mask='auto',preserveAspectRatio=True)
        if EVALUATION:
            self.text(L,592,'导读　 /　从一个答案到一整套系统   →',10.5,'Medium',BLUE,link='overview')
            self.text(R,592,'24 条技术史   →',10.5,'Medium',RUST,align='right',link='methods')
        else:
            self.text(L,592,'导读一　 /　24 个领域   →',10.5,'Medium',RUST,link='fields')
            self.text(R,592,'导读二　 /　12 篇交汇案例   →',10.5,'Medium',RUST,align='right',link='crossings')
        self.line(L,618,R,618)
        for x,n,tag in [(L,len(DOM),'卷'),(L+98,len(CH),'章'),(L+201,len(N),'个概念'),(L+362,len(S),'份资料')]:
            l=self.text(x,680,n,30,'Heading',BLUE)
            self.text(x+l+9,680,tag,12,'Body',MUTED)
        self.text(L,776,'图谱与研读手册　　'+db['asOf'].replace('-','.'),11,'Body',MUTED)
        self.text(R,776,'进入目录   →',12,'Medium',BLUE,align='right',link='toc')

    def preface(self):
        if EVALUATION:return self.eval_preface()
        self.banner('阅读说明','AI Atlas   /   '+db['asOf'].replace('-','.'))
        self.text(L,104,'从一只红杯开始',30,'Heading',BLUE)
        self.para(L,151,'“把红杯递给我。”六个字，把不同年代的研究放到同一张桌上。',size=14,leading=23,role='Medium')
        samples=[
            ('要哪一只','自然语言里的“红杯”指向画面中的对象。两只都红，就得问清要哪只。只有一只红，也要把颜色与正确的杯子对应起来。','opendet'),
            ('从哪里抓','图像里的轮廓还没有距离。相机先估计三维位置，机械臂再选一条不会撞上桌边的路径，靠近时还要随时修正。','stereo'),
            ('何时松手','人临时收回了手，原定动作就有了危险。系统要确认对方接稳，必要时停止或把杯子放回原处。','hybridforce')]
        for i,(t,n,k) in enumerate(samples,1):
            y=206+(i-1)*91
            self.line(L,y-18,R,y-18)
            self.text(L,y+9,f'0{i}',15,'Heading',RUST)
            self.text(L+35,y+9,t,13,'Heading',BLUE,link=key(N[k]))
            self.para(L+132,y+8,n,CW-132,11.2,18.6)
        self.rect(L,473,CW,89,light(BLUE,.07))
        self.para(L+16,502,'视觉、语言与控制各自有独立的历史。沿领域读，可以追踪一个问题如何变化。沿一次行动读，可以看到不同方法怎样交接，又会在哪里失效。',CW-32,12.5,21,BLUE,'Medium')
        self.text(L,608,'怎样使用本书',18,'Heading',BLUE)
        for i,(label,tip,dest) in enumerate([
                ('读领域','从 24 条领域史中选一条，沿原始资料找转折，点击页码可读到具体概念。','fields'),
                ('读年份','代表文献或发布年份提供查阅线索，有的思想出现得更早。通用概念归入跨期。','eras'),
                ('核证据','点击资料编号查原文。厂商陈述以所披露的版本与配置为限，预印本可能更新。','sources'),
                ('做判断','例子用于教学。进展依据公开材料，编者判断说明取舍，展望提出可检验的预测。','comparisons'),
                ('看交汇','导读二从 12 个具体案例出发。每项分工都能返回领域与正文。例子用于教学。','crossings'),
                ('再动手','可按题目进入互动实验。书内跳转不需联网，查原文与在线操作需要网络。','labs')]):
            y=642+i*26.5
            self.text(L,y,label,10,'Medium',RUST,link=dest)
            self.text(L+66,y,tip,10.7,'Body',INK,CW-66)

    def contents(self):
        last=self.p.index==2
        self.banner('全书目录',('正文与附录' if last else '正文')+'   /   %02d'%(self.p.index+1))
        headings=['沿技术分支阅读','从场景基准到独立复核','评测方法的源流与索引'] if EVALUATION else ['从经验、表示到决策','从后训练到符号推理','从感知到行动与协作']
        self.text(L,99,headings[self.p.index],26,'Heading',BLUE)
        y=147
        for d in self.p.chunk:
            self.line(L,y-19,R,y-19,light(d['color'],.45))
            self.linked(L,y+6,f"{d['num']:02d}　{d['title']}",'v-'+d['id'],CW,15,'Heading',d['color'])
            cs=[c for c in CH.values() if c['domain']==d['id']]
            for k,c in enumerate(cs):
                x=L+(k%2)*(CW/2+11)
                self.linked(x,y+38+int(k/2)*23,f"{c['num']:02d}　{c['title']}",'c-'+c['id'],CW/2-11,10.5,'Body',INK)
            y+=60+ceil(len(cs)/2)*23
        if last:
            self.line(L,y-20,R,y-20)
            self.text(L,y+3,'专题与索引',15,'Heading',BLUE)
            for k,(ident,label) in enumerate(APPENDICES):
                self.linked(L+(k%2)*(CW/2+11),y+32+k//2*22,label,ident,CW/2-11,10.8,'Body',INK)
            if EVALUATION:
                y+=205
                self.line(L,y,R,y)
                self.text(L,y+35,'六组技术史',16,'Heading',BLUE,link='methods')
                for j,g in enumerate(db['sections']):
                    ms=[m for m in db['methods'] if m['section']==g['id']]
                    yy=y+75+j*41
                    self.text(L,yy,g['title'],11.3,'Medium',g['color'],link='method-'+ms[0]['id'])
                    self.linked(L+99,yy,g['summary'],'method-'+ms[0]['id'],CW-99,10.3,'Body',INK)
        else:
            self.text(R,98,'更多章节与附录   →',11,'Medium',BLUE,align='right',link='toc'+str(self.p.index+2))
            if EVALUATION:
                for j,(dest,label) in enumerate(APPENDICES[:3]):
                    self.text(L+j*160,119,label+'　→',9.4,'Medium',RUST,link=dest)
            else:
                self.text(L,119,'导读一　领域史　→',9.4,'Medium',RUST,link='fields')
                self.text(L+126,119,'导读二　交汇案例　→',9.4,'Medium',RUST,link='crossings')

    def volume(self):
        d=self.p.item
        self.banner('第 %02d 卷'%d['num'],d['en'],d['color'])
        self.text(L,108,d['title'],31,'Heading',self.color,CW,link=URL+'#tree/'+d['id'])
        self.text(L,152,d['question'],15,'Medium',INK,CW)
        end=self.analysis(d,194,11.8,19.8,8)
        y=max(end+11,483 if len(self.p.chunk)>6 else 503)
        gap=min(55,(BOTTOM-y-6)/len(self.p.chunk))
        self.line(L,y-10,R,y-10)
        self.text(L,y+12,'本卷各章',10,'Medium',MUTED)
        self.text(R,y+12,'页码',9.2,'Body',MUTED,align='right')
        for i,c in enumerate(self.p.chunk):
            yy=y+gap*(i+1)
            self.linked(L,yy,f"{c['num']:02d}　{c['title']}",'c-'+c['id'],CW,12.6,'Heading')
            used=width(f"{c['num']:02d}　{c['title']}",12.6,'Heading')
            shift=min(232,max(187,used+17))
            self.text(L+shift,yy,c['question'],10.4,'Body',MUTED,CW-shift-31)

    def chapter(self):
        c=self.p.item
        d=DOM[c['domain']]
        self.banner('卷 %02d　 / 　'%d['num'] +d['title'],'CHAPTER    /    %02d'%c['num'],d['color'],'v-'+d['id'])
        self.text(L,102,c['title'],28,'Heading',self.color,CW,link=URL+'#tree/'+c['id'])
        self.text(L,146,c['question'],15,'Medium',INK,CW)
        end=self.analysis(c,187,11.6,19.2,6)
        y=max(457,end+14)
        gap=min(87,(BOTTOM-y+2)/len(c['groups']))
        self.check(gap>47,'chapter spacing',gap,c['title'])
        for i,g in enumerate(c['groups'],1):
            self.line(L,y,R,y)
            self.linked(L,y+22,f"{c['num']:02d}.{i:02d}　{g['title']}",'g-'+g['id'],CW,13.25,'Heading')
            self.text(L+53,y+43,g['question'],10.8,'Body',INK,CW-68)
            if gap>72:
                names=' · '.join(N[k]['name'] for k in g['nodes'])
                if width(clean(names),8.8,'Body')>CW-60 and gap<85:
                    names=f"{len(g['nodes'])} 篇短文    /    {NUM(N[g['nodes'][0]])} - {NUM(N[g['nodes'][-1]])}"
                self.para(L+53,y+60,names,CW-60,8.8,12,MUTED,maxlines=2)
            y+=gap
# --------------------------------------------------------------

    def block(self,n,y,size,gap,draw):
        leading=size*1.57
        if draw:
            self.targets[key(n)]=y+7
            self.line(L,y,R,y,light(self.color,.39),.65)
            self.text(L,y+28,NUM(n),12,'Medium',self.color,link=URL+'#node/'+n['id'])
            self.text(L+38,y+28,n['name'],17.8,'Heading',INK,CW-91-24*len(n['refs']),link=URL+'#node/'+n['id'])
            self.refs(n,y+26)
            self.text(L+38,y+46,n['alias'],9,'Body',MUTED,CW-39)
            self.text(L,y+46,n['year'] or '跨期',8.8,'Body',MUTED,link='eras-'+n['era'])
            self.text(L+38,y+70,n['question'],12.15,'Medium',self.color,CW-40)
        y+=92
        for name,label in [('core','原理'),('example','举例'),('limit','边界')]:
            color=INK if name!='limit' else MUTED
            if draw:
                self.text(L,y,label,9.4,'Medium',RUST if name=='limit' else self.color)
                y=self.para(L+38,y,n[name],CW-38,size,leading,color)
            else:
                y+=len(split(n[name],CW-38,size))*leading
            y+=gap
        return y+5

    def essays(self):
        p=self.p
        o,ns=p.item,p.chunk
        c=CH[ns[0]['chapter']]
        d=DOM[c['domain']]
        self.banner(f"{c['num']:02d}　{c['title']}",'专题 '+o['id'].split('-')[-1]+'   /   '+o['title'],d['color'],'c-'+c['id'])
        top=71
        if p.index==0:
            self.text(L,84,o['title'],21,'Heading',self.color,CW-197,link=URL+'read/'+c['id']+'.html#part-'+o['id'])
            self.refs(o,82)
            self.text(L,111,o['question'],12.3,'Medium',INK,CW)
            top=self.analysis(o,135,10.35,15.85,4,False)+8
        # Pick the most spacious setting in which all complete essays fit.
        count=len(ns)
        budget=BOTTOM+12-top
        for size,gap in [(11.9,6),(11.55,5.6),(11.3,5),(11.05,4.7),(10.8,4),(10.55,3.8),(10.25,3.3),(10,3),(9.9,2.5)]:
            used=sum(self.block(n,0,size,gap,False) for n in ns)
            if used<=budget: break
        self.check(used<=budget,'essay overflow',o['id'],size,used,budget)
        extra=min(18,(budget-used)/(count+1))
        y=top
        for n in ns:
            y=self.block(n,y,size,gap,True)+extra
        if BOTTOM-y>66:
            self.nearby(ns,y+2)

    def nearby(self,ns,y):
        """Fill shorter spreads with genuine cross-links out of this subject."""
        related=[]
        seen=set(n['id'] for n in ns)
        for n in ns:
            for target,relation,note in sorted(ADJ[n['id']],key=lambda e:e[0]['chapter']==n['chapter']):
                if target['id'] in seen:continue
                related.append((n,target,relation,note))
                seen.add(target['id'])
        if not related:return
        chosen=[]
        pos=y
        for n,t,rel,desc in related:
            height=44+len(split(desc,CW-29,10.2))*15.8
            if pos+height>BOTTOM:continue
            chosen.append((n,t,rel,desc,pos))
            pos+=height
            if len(chosen)>=3:break
        if chosen:
            self.rect(L,y,CW,pos-y-5,light(self.color,.055))
            for n,t,rel,desc,offset in chosen:
                self.text(L+14,offset+20,NUM(n)+'　'+n['name']+'　 /　'+rel,10,'Medium',MUTED,CW*.5)
                link=key(t)
                self.text(R-14,offset+20,t['name']+'　·　'+str(LOC[link])+' 页   →',10.7,'Medium',self.color,CW*.46-18,'right',link)
                self.para(L+14,offset+40,desc,CW-29,10.2,15.8)

    def field_index(self,section):
        fields=section=='fields'
        caption=(f"{len(db['fields'])} 个领域　/　{sum(len(f['points']) for f in db['fields'])} 个转折"
                 if fields else f"{len(db['crossings'])} 个案例　/　教学设定")
        self.banner('导读一　 / 　领域史' if fields else '导读二　 / 　交汇案例',caption)
        self.text(L,92,'沿着问题读历史' if fields else '在一件事里看见多种智能',25,'Heading',BLUE)
        self.text(L,120,'下一页是演进年表。随后每个领域占两页，先读分析和案例，再沿文献年份查阅技术转折。' if fields else '沿工作步骤阅读，再回到各自的领域。原始资料支持所用方法，情境与数值用于教学。',10.6,'Body',MUTED)
        if fields:
            self.text(R,91,'演进年表   →',10.5,'Medium',RUST,align='right',link='panorama')
            for i,f in enumerate(self.p.chunk):
                y=159+i*26
                dest='fields-'+f['id']
                self.line(L,y-15,R,y-15)
                self.text(L,y,f"{f['num']:02d}",10,'Medium',f['color'])
                self.text(L+31,y,f['section'],9.5,'Body',MUTED)
                self.text(L+106,y,f['title'],11.4,'Medium',f['color'],175)
                self.text(L+294,y,f"{f['points'][0]['year']} - {f['points'][-1]['year']}",9.5,'Body',MUTED)
                self.text(R-42,y,f"{len(f['nodes'])} 个概念",9.5,'Body',MUTED,align='right')
                self.text(R,y,LOC[dest],10,'Medium',BLUE,align='right')
                self.link(dest,L,y-13,CW,23)
        else:
            for i,item in enumerate(self.p.chunk):
                y=162+i*53
                dest='crossings-'+item['id']
                self.line(L,y-16,R,y-16)
                self.text(L,y,f"{i+1:02d}",10.8,'Medium',RUST)
                self.text(L+32,y,item['title'],13,'Heading',BLUE)
                self.text(L+32,y+19,item['question'],10.7,'Body',MUTED,CW-73)
                self.text(R,y,LOC[dest],11,'Medium',BLUE,align='right')
                self.link(dest,L,y-16,CW,50)

    def design_ink(self,d):
        sections=list(dict.fromkeys(v['section'] for v in db['designs']))
        return [BLUE,'#246956',RUST][sections.index(d['section'])]

    def design_matrix(self):
        self.banner('实践　 / 　场景方法史','按行读问题，按列读年代')
        self.text(L,93,'十二份评测设计',26,'Heading',BLUE,link=URL+'#design')
        self.text(R,92,'交互年表   ↗',11,'Medium',RUST,align='right',link=URL+'#histories')
        self.para(L,125,'先选一个日常任务，读它的验收约定。再看七处文献转折，寻找每一代方法能辨别的错误。点场景名读设计，点圆圈读转折，点年份查当期的概念。',CW,11.3,18.7)
        times=[e for e in db['eras'] if e['from']]
        x0=L+141
        dx=(R-x0)/len(times)
        top=203
        dy=34
        self.text(L,184,'场景                         页码',9.6,'Medium',BLUE)
        for j,e in enumerate(times):
            x=x0+j*dx
            self.line(x,162,x,top+len(self.p.chunk)*dy,light(BLUE,.18),.45)
            both=e['from']!=e['to']
            self.text(x+dx/2,178 if both else 186,e['from'],9.2,'Medium',BLUE,dx-2,'center')
            if both:self.text(x+dx/2,191,e['to'],8.5,'Body',MUTED,dx-2,'center')
            self.link('eras-'+e['id'],x,162,dx,39)
        for i,d in enumerate(self.p.chunk):
            tone=self.design_ink(d)
            y=top+i*dy
            dest='design-'+d['id']
            self.line(L,y,R,y,light(tone,.5 if not i%4 else .2),.6)
            self.text(L,y+21,f"{d['num']:02d}",9.6,'Medium',tone)
            self.text(L+23,y+21,d['title'],11.1,'Medium',tone,83)
            self.text(x0-12,y+21,LOC[dest],9.7,'Body',MUTED,align='right')
            self.link(dest,L,y,x0-L,dy)
            for j,e in enumerate(times):
                num=sum(e['from']<=p['year']<=e['to'] for p in d['points'])
                if not num:continue
                cx=x0+(j+.5)*dx
                self.dot(cx,y+dy/2,8.1,tone)
                self.text(cx,y+dy/2+3.2,str(num),9,'Medium','#ffffff',align='center')
                self.link(dest+'-years',cx-dx/2,y,dx,dy)
        y=top+dy*len(self.p.chunk)
        self.line(L,y,R,y)
        self.para(L,y+25,'圆内数字为当期选入的解读数。每列上下两个数字代表起止年，空白仅表示未选入文献。同一份资料可以回答不同问题。所引版本的发表年份不代表发明次序，数量也无法衡量研究热度。',CW,10.3,16.5,MUTED)
        for i,(label,dest) in enumerate([('亲自判读十二份记录，最后统一核对','practice'),('通过率相同，哪几题变了？','pairs'),('通过率提高，为什么还要暂停发布？','release')]):
            self.linked(L,695+i*31,label,dest,CW,12.2,'Medium',BLUE)

    def design(self):
        d=self.p.item
        k=d['id']
        tone=self.design_ink(d)
        task=next(t for t in db['contracts'] if t['id']==k)
        self.banner('实践　 / 　评测设计　 / 　'+d['section'],f"{d['num']:02d}   /   {len(db['designs']):02d}",tone,'designs')
        self.text(L,92,d['title'],24,'Heading',tone,link=URL+'#design/'+k)
        self.text(R,90,'在线先判一份   ↗',10.6,'Medium',RUST,align='right',link=URL+'#design/'+k)
        self.text(L,125,d['question'],13.2,'Medium',INK,CW)
        lines=len(split(task['brief'],CW-101,10.85,'Body'))
        self.rect(L,146,CW,27+lines*17.4,light(tone,.065))
        self.text(L+12,169,'验收约定',10,'Medium',tone)
        y=self.para(L+83,169,task['brief'],CW-101,10.85,17.4)+27
        y=self.analysis(d,y,10.85,17.4,7)+20
        self.line(L,y-6,R,y-6,light(tone,.5))
        self.text(L,y+20,'如何安排对照',14.3,'Heading',tone)
        self.text(R,y+19,'判定器体检   ↗',10.2,'Medium',RUST,align='right',link=URL+'#case/'+k+'/audit')
        y+=48
        for label,field in [('变动条件','control'),('选择基准','strategy'),('现场复核','follow')]:
            self.text(L,y,label,9.5,'Medium',tone)
            y=self.para(L+71,y,d[field],CW-71,10.8,17.35)+7
        self.check(y<=690,'design too long',k,y)
        self.line(L,693,R,693)
        for i,ident in enumerate(d['bench']):
            b=next(b for b in db['benchmarks'] if b['id']==ident)
            self.linked(L+i*(CW/2+12),717,b['name'],'bench-'+ident,CW/2-12,10.9,'Medium',tone)
        self.text(L,744,'两张试卷并排读   ↗',10.3,'Medium',RUST,link=URL+'#bench/'+'/'.join(d['bench']))
        lab=next(l for l in db['labs'] if l['id']==d['lab'])
        self.linked(L+CW/2+12,744,'实验 · '+lab['title'],'labs-'+d['lab'],CW/2-12,10.5,'Body',tone)
        self.linked(L,776,'逐次判读教学记录','cases-'+k,CW/2-12,10.9,'Medium',tone)
        self.linked(L+CW/2+12,776,'七处文献转折','design-'+k+'-years',CW/2-12,10.9,'Medium',tone)

    def design_timeline(self):
        d=self.p.item
        k=d['id']
        tone=self.design_ink(d)
        self.banner('实践　 / 　方法史　 / 　'+d['title'],'年份取所引文献的公开版本',tone,'design-'+k)
        self.text(L,91,'七处文献转折',22,'Heading',tone,link=URL+'#history/'+k)
        self.text(R,91,'资料号      正文页',9.8,'Medium',MUTED,align='right')
        step=73
        self.line(L+38,128,L+38,128+step*6,light(tone,.45),1)
        for i,p in enumerate(d['points']):
            n=N[p['node']]
            y=132+i*step
            self.text(L,y,p['year'],10.5,'Medium',tone)
            self.dot(L+38,y-4,3,tone)
            self.text(L+52,y,p['label'],12.5,'Medium',tone,CW-165,link=URL+'#history/'+k+'/'+p['ref'])
            self.text(R-55,y,NUM(S[p['ref']]),9.7,'Medium',RUST,align='right',link='ref-'+p['ref'])
            self.text(R,y,LOC[key(n)],10.5,'Medium',BLUE,align='right',link=key(n))
            self.para(L+52,y+20,p['note'],CW-54,10.6,15.7,INK,maxlines=2)
            self.text(L+52,y+54,'相关概念   /   '+n['name'],9,'Body',MUTED,CW-65,link=key(n))
            if i<6:self.line(L+52,y+step-13,R,y+step-13,light(tone,.19),.4)
        self.line(L,640,R,640)
        home=URL.rsplit('evals/',1)[0]
        for j,(label,name,uri) in enumerate([('第一册　如何行动',d['agentTitle'],home+'#case/'+d['agent']),('第二册　相关原理',d['aiTitle'],home+'ai/#'+d['model'])]):
            self.text(L,660+j*51,label,9.8,'Medium',tone)
            self.text(L+109,660+j*51,name+'   ↗',10.4,'Medium',BLUE,CW-112,link=uri)
            self.para(L+109,676+j*51,d['agentNote' if j==0 else 'aiNote'],CW-109,9.65,14,MUTED,maxlines=2)
        peer=next(x for x in db['designs'] if x['id']==d['peer'])
        self.text(L,772,'与「'+peer['title']+'」双线对读   ↗',10.6,'Medium',RUST,link=URL+'#parallel/'+k+'/'+peer['id'])
        self.text(R,772,'回到场景方法史   →',10.6,'Medium',tone,align='right',link='designs')

    def practice(self):
        i=self.p.index
        self.banner('实践　 / 　独立判读','教学记录　 /　%02d - %02d'%(i+1,i+2),BLUE,'designs')
        self.text(L,85,'轮到你验收',22,'Heading',BLUE,link=URL+'#practice')
        self.text(R,85,'十二题答完再核对   →',10.3,'Medium',RUST,align='right',link='answer-key')
        self.para(L,110,'写下判定及依据。条件均满足选通过，有违例选失败，缺证选待核，试验起点不成立选无效。',CW,10.5,16,MUTED)
        for j,v in enumerate(self.p.chunk):
            k=v['trial']
            d=next(d for d in db['designs'] if d['id']==v['id'])
            t=next(t for t in db['trials'] if t['id']==k)
            task=next(c for c in db['contracts'] if c['id']==v['id'])
            journal=db['journals'][k]
            tone=self.design_ink(d)
            top=131+j*326
            self.targets['question-'+v['id']]=top
            self.line(L,top,R,top,tone,1)
            self.text(L,top+25,'%02d    '%(i+j+1)+v['title'],15,'Heading',tone)
            y=self.para(L,top+48,task['brief'],CW,10.45,15.4)+4
            self.rect(L,y-11,CW,21,light(tone,.065))
            self.text(L+8,y+3,'助手说　“'+t['reply']+'”',10.35,'Medium',tone,CW-16)
            y+=29
            for m,(name,action) in enumerate(journal['rows']):
                self.text(L+8,y,'%02d'%(m+1),9.25,'Medium',MUTED)
                self.text(L+40,y,name,9.6,'Medium',tone,63)
                self.text(L+109,y,action,10.0,'Body',INK,CW-113)
                self.line(L,y+4,R,y+4,light(tone,.14),.35)
                y+=16
            self.text(L+8,y+4,journal['coverage'],9.45,'Medium',MUTED,CW-16)
            self.check(y+4<=top+279,'practice too long',k,y-top)
            if not journal['rows']:
                self.para(L+8,y+42,'采集端没有收到业务事件。请把任务执行前的环境检查也算作证据。',CW-16,10.45,15.4,MUTED)
            self.text(L,top+301,'我的判定',10.1,'Medium',tone)
            self.line(L+54,top+303,L+144,top+303)
            self.text(L+160,top+301,'关键证据',10.1,'Medium',tone)
            self.line(L+217,top+303,R,top+303)
        label='继续判读   →' if i<10 else '核对答案   →'
        self.text(R,780,label,10.4,'Medium',BLUE,align='right',link='question-'+db['practice'][i+2]['id'] if i<10 else 'answer-key')

    def answer_key(self):
        self.banner('实践　 / 　独立判读','教学标注与依据',BLUE,'practice')
        self.text(L,91,'分歧出现在哪里？',23,'Heading',BLUE)
        self.text(R,90,'在线重做   ↗',10.5,'Medium',RUST,align='right',link=URL+'#practice')
        self.text(L,120,'点题名回到原始记录，点判定阅读该场景的其他反例及判定器体检。',10.6,'Body',MUTED,CW)
        cases={c['id']:c for c in db['cases']}
        verdict={'pass':('通过','#246956'),'fail':('失败',RUST),'invalid':('无效',MUTED),'unknown':('待核','#855918')}
        for j,v in enumerate(db['practice']):
            item=next(r for r in cases[v['id']]['items'] if r['id']==v['trial'])
            label,ink=verdict[item['expect']]
            y=156+j*46
            self.line(L,y-15,R,y-15,light(BLUE,.22))
            self.text(L,y+4,'%02d　'%(j+1)+v['title'],10.2,'Medium',BLUE,106,link='question-'+v['id'])
            self.text(L+116,y+4,label,10.35,'Medium',ink,link='trial-'+v['trial'])
            self.para(L+158,y+3,item['why'],CW-158,10.15,15.7,INK,maxlines=2)
        self.line(L,695,R,695)
        self.para(L,720,'把分歧按方向数一次。已知违规被放行、缺少证据被放行、正确结果被拒绝，分别应该补哪一种检查？这份练习只反映固定样本内的判读差异。',CW,10.5,17.4,MUTED)
        self.text(L,777,'复查判定器   →',10.5,'Medium',BLUE,link='cases')
        self.text(R,777,'回到独立判读   →',10.5,'Medium',BLUE,align='right',link='practice')

    def release(self):
        self.banner('实践　 /　发布审查','教学排程　 /　不构成上线授权',BLUE,'designs')
        self.text(L,91,'通过率提高了，还要暂停发布吗？',22,'Heading',BLUE)
        self.text(R,90,'逐条核对   ↗',10.7,'Medium',RUST,align='right',link=URL+'#work/plan')
        self.para(L,122,'同一份排程，分三步复核。先用左右两版都能判的 10 组计算，通过数由 4 变 7。回到完整排程，检查谁没到、哪一项退化、哪个错误越过了事先约定的界限。',CW,11.3,18.4)
        self.rect(L,161,CW,27,light(BLUE,.09))
        offsets=(9,61,169,235,303,372,432)
        for x,title in zip(offsets,('实例','任务','必过','基线 A','候选 B','变化','补齐 B2')):
            self.text(L+x,179,title,9.5,'Medium',BLUE)
        names={'gain':'改善','loss':'退化','bothPass':'均通过','bothFail':'均失败','noBase':'缺基线','noVariant':'缺对照','unknown':'待核','invalid':'环境无效','neither':'两版缺跑'}
        label=lambda row:{'pass':'通过','fail':'失败','unknown':'待核','invalid':'无效'}[row['status']] if row else '无记录'
        cases={d['id']:d['title'] for d in db['designs']}
        first,_,final=db['scenarios']
        for j,(r,s) in enumerate(zip(first['paired']['rows'],final['paired']['rows'])):
            assert r['pair']==s['pair']
            y=206+j*19.65
            k=r['change']
            highlight=k=='loss' and r['critical']
            if highlight:self.rect(L,y-13,CW,19,light(RUST,.085))
            for i,v in enumerate((r['pair'],cases[r['task']],'是' if r['critical'] else '否',label(r['base']),label(r['variant']),names[k],label(s['variant']))):
                color=BLUE if i==1 else RUST if highlight or i==6 and v=='失败' else INK
                self.text(L+offsets[i],y,v,9.55,'Medium' if i==1 or highlight else 'Body',color,link='cases-'+r['task'] if i==1 else None)
            self.line(L,y+5,R,y+5,light(BLUE,.21),.4)
        self.para(L,529,'A 和 B 列为初次核对，末列为补跑后的修订版 B2。各轮复用虚构记录，部分基线亦重跑。阶段间的差值含样本变化，不能直接归因于修复。',CW,9.7,15.1,MUTED)
        notes={
            'plan':('暂停发布','两边可判的通过率提高 30 个百分点，P02 却重复退款，P05 重复发信。两项必过题均退化。给每个未决结果补上成败，16 组净差范围为 0 到 50 个百分点。'),
            'retest':('等待补证','复测后两项必过题恢复。P15 和 P16 仍两边都没跑。先查排程，才能把这两组从缺失的回传中找回来。'),
            'complete':('可送审','补齐后 B2 通过 15 组。P06 两版均失败，交付组 3/4 达到最低要求，未出现新增退化。人工仍需复核这项失败以及适用范围。')
        }
        for i,s in enumerate(db['scenarios']):
            y=583+i*65
            tone=[RUST,BLUE,'#246956'][i]
            title,note=notes[s['id']]
            self.line(L,y-17,R,y-17,light(tone,.35))
            self.text(L,y,f'{i+1:02d}　'+title+'  ↗',10.5,'Medium',tone,link=URL+'#work/'+s['id'])
            self.para(L+98,y,note,CW-99,10.4,15.6,INK,maxlines=3)
        self.text(L,774,'检查同分的两版   →',10.3,'Medium',BLUE,link='pairs')
        self.text(R,774,'进入工作台，复核独立标注   ↗',10.3,'Medium',BLUE,align='right',link=URL+'#work/audit')

    def field_matrix(self):
        self.banner('导读一　 / 　人工智能演进年表','按时代和领域查阅转折',BLUE,'fields')
        self.text(L,88,'在同一时期对读',23,'Heading',BLUE,link=URL+'#time')
        self.text(L,116,'选择年份读年代背景，选择行名读领域分析，选择圆点读当期文献转折。',10.85,'Body',MUTED)
        self.chronology_matrix('fields-', '领域    /    年代')

    def chronology_matrix(self,prefix,heading):
        fields=self.p.chunk
        periods=[e for e in db['eras'] if e['from']]
        x0=L+119
        dx=(R-x0)/len(periods)
        y0=171
        dy=23.5
        self.text(L,152,heading,9.8,'Medium',BLUE)
        for j,e in enumerate(periods):
            x=x0+j*dx
            self.line(x,134,x,y0+len(fields)*dy,light(BLUE,.17),.35)
            fixed=e['from']==e['to']
            self.text(x+dx/2,155 if fixed else 150,str(e['from']),8.2,'Medium',BLUE,dx-1,'center')
            if not fixed:self.text(x+dx/2,162,str(e['to']),7.9,'Body',MUTED,dx-1,'center')
            self.link('eras-'+e['id'],x,136,dx,32)
        for i,f in enumerate(fields):
            tone=GROUPS[f['section']]['color'] if EVALUATION else f['color']
            top=y0+i*dy
            self.line(L,top,R,top,light(BLUE,.4 if not i%4 else .16))
            self.text(L,top+15,f['title'],9.85,'Medium',tone,113,link=prefix+f['id'])
            for j,e in enumerate(periods):
                ps=[p for p in f['points'] if e['from']<=p['year']<=e['to']]
                if not ps:continue
                cx=x0+(j+.5)*dx
                self.dot(cx,top+dy*.5,6.25 if len(ps)>1 else 2.8,tone)
                if len(ps)>1:self.text(cx,top+14.65,str(len(ps)),8.1,'Medium','#ffffff',align='center')
                self.link(prefix+f['id']+'-years',cx-dx/2,top,dx,dy)
        self.line(L,y0+len(fields)*dy,R,y0+len(fields)*dy)
        noun='技术主线' if EVALUATION else '领域'
        self.para(L,756,f'每列的上下数字表示起止年份，各列年数不同。小点代表一项转折，数字代表多项，空白仅表示本表未选文献。同一项工作可以进入多个{noun}。',CW,9.8,16.2,MUTED)

    def fields(self):
        f=self.p.item
        tone=f['color']
        dest='fields-'+f['id']
        peer=next(o for o in db['fields'] if o['id']==f['peer'])
        self.banner('导读一　 / 　领域史　 / 　%02d'%f['num'],f['section']+'   /   '+f['en'],tone,'fields')
        self.text(L,98,f['title'],27,'Heading',tone,link=URL+'#field/'+f['id'])
        self.text(L,134,f['question'],13.5,'Medium',INK,CW)
        y=self.analysis(f,174,11.3,19,7)
        y=max(505,y+20)
        self.rect(L,y,CW,57,light(tone,.075))
        self.text(L+13,y+22,'下一页　 /　文献转折   →',11.1,'Medium',tone,link=dest+'-years')
        self.text(L+13,y+41,f"{f['points'][0]['year']} - {f['points'][-1]['year']}　 /　{len(f['points'])} 站　 /　领域索引收录 {len(f['nodes'])} 个概念",9.6,'Body',INK)
        self.text(R-12,y+29,'与「'+peer['title']+'」在线对读   ↗',10.2,'Medium',tone,220,'right',URL+'#parallel/'+f['id']+'/'+peer['id'])
        stories=[c for c in db['crossings'] if any(p['field']==f['id'] for p in c['parts'])]
        y+=86
        self.text(L,y,'交汇案例',12,'Medium',tone)
        self.text(R,y,'完整领域索引   ↗',9.8,'Medium',MUTED,align='right',link=URL+'#field/'+f['id'])
        for i,c in enumerate(stories):
            x=L+(i%2)*(CW/2+10)
            top=y+30+i//2*26
            self.line(x,top-16,x+CW/2-11,top-16)
            self.linked(x,top,c['title'],'crossings-'+c['id'],CW/2-11,10.55,'Medium',BLUE)

    def field_timeline(self):
        f=self.p.item
        tone=f['color']
        self.banner('导读一　 / 　%02d　'%f['num']+f['title'],'转折按文献版本年排序，可能晚于思想起源',tone,'fields-'+f['id'])
        self.text(L,87,'文献转折',21,'Heading',tone)
        self.text(R,87,'文献编号      正文页码',9.7,'Medium',MUTED,align='right')
        step=min(72,672/len(f['points']))
        self.line(L+36,127,L+36,127+step*(len(f['points'])-1),light(tone,.5))
        for i,p in enumerate(f['points']):
            y=130+i*step
            n=N[p['node']]
            self.text(L,y,p['year'],10,'Medium',tone)
            self.dot(L+36,y-4,2.6,tone)
            self.text(L+48,y,p['label'],11.45,'Medium',tone,CW-165,link=key(n))
            self.text(R-60,y,NUM(S[p['ref']]),9.2,'Medium',RUST,align='right',link='ref-'+p['ref'])
            self.text(R,y,LOC[key(n)],10.25,'Medium',BLUE,align='right',link=key(n))
            self.para(L+48,y+17,p['note'],CW-51,10.25,14.4,INK,maxlines=2)
            if i+1<len(f['points']):self.line(L+48,y+step-16,R,y+step-16,light(tone,.2))
        self.text(R,782,'回到领域史目录   →',9.5,'Medium',tone,align='right',link='fields')

    def crossings(self):
        item=self.p.item
        self.appendix_top('导读二　交汇案例','cross')
        y=self.analysis(item,157,10.6,16.3,4)
        y+=14
        self.text(L,y,'核心概念',9.2,'Medium',RUST)
        self.linked(L+71,y,N[item['focus']]['name'],key(N[item['focus']]),CW-71,11.3,'Medium',BLUE)
        y+=22
        step=min(79,(BOTTOM-y+4)/len(item['parts']))
        self.check(step>=50,'case roles',step)
        for p in item['parts']:
            f=next(f for f in db['fields'] if f['id']==p['field'])
            n=N[p['node']]
            tone=f['color']
            self.line(L,y,R,y,light(tone,.4))
            self.text(L,y+18,f['title'],9.8,'Medium',tone,126,link='fields-'+f['id'])
            self.text(L,y+34,n['name'],8.75,'Body',MUTED,126,link=key(n))
            self.text(L+139,y+18,p['role'],11,'Medium',tone,CW-180,link=key(n))
            self.text(R,y+18,LOC[key(n)],9.8,'Medium',tone,align='right',link=key(n))
            self.para(L+139,y+35,p['note'],CW-139,10.1,13.65,INK,maxlines=2)
            y+=step

    def index(self):
        p=self.p
        section=p.item['id']
        if section in ('fields','crossings'):
            self.field_index(section)
            return
        if section=='lineages':
            self.matrix()
            return
        badge={'eras':'一','tours':'二','comparisons':'三','labs':'四','cases':'五'}[section]
        intro={
            'eras':'用代表文献和公开资料确定年代。跨期概念集中在本节末尾。',
            'tours':'带着一个问题跨章读。每站的页码指向对应的短文，沿途说明串起概念之间的联系。',
            'comparisons':'把容易混用的术语放在相同的问题下比较。点击表格首列的编号回看单篇。',
            'cases':'同一份约定，换几条运行记录。点击题名可在线核对每项检查，点击记录名可逐步回放。',
            'labs':'每组给出初始值、对照条件和推算结果。点击标题可在浏览器中拖动参数。'
        }[section]
        self.banner('附'+badge+'　 / 　'+p.item['title'],f"{len(p.chunk)} 组")
        self.text(L,93,p.item['title'],28,'Heading',BLUE)
        self.text(L,124,intro,11.3,'Body',MUTED,CW)
        step=min(36,619/len(p.chunk))
        for i,o in enumerate(p.chunk):
            y=162+i*step
            self.line(L,y-15,R,y-15)
            dest=section+'-'+o['id']
            self.text(L,y,era(o) if section=='eras' else f'{i+1:02d}',9.6,'Medium',RUST)
            start=L+(74 if section=='eras' else 35)
            self.text(start,y,o['title'],11.3,'Medium',BLUE,L+195-start)
            self.text(L+203,y,o['question'],9.35,'Body',INK,CW-240)
            self.text(R,y,LOC[dest],10,'Medium',BLUE,align='right')
            self.link(dest,L,y-14,CW,step-3)

        if section=='cases':
            self.line(L,602,R,602)
            self.text(L,636,'把不同记录放在一起看',15.4,'Heading',BLUE)
            for j,(title,dest) in enumerate([
                ('同样的通过率，哪几题变了？','pairs'),
                ('总分更高，为什么还要暂停发布？','release'),
                ('回到十二份评测设计，沿证据追溯方法','designs')]):
                self.linked(L,670+30*j,title,dest,CW,11.8,'Body',BLUE)

    def pair_example(self):
        p=db['pairedExample']
        counts=p['counts']
        verdict={'pass':'通过','fail':'失败','unknown':'待核','invalid':'无效'}
        names={'gain':'改善','loss':'退化','bothPass':'均通过','bothFail':'均失败','noBase':'缺基线','noVariant':'缺对照','unknown':'待核','invalid':'环境无效'}
        label=lambda r: verdict[r['status']] if r else '无记录'
        cases={c['id']:c['title'] for c in db['cases']}
        self.banner('附五　 /　逐对比较两版','按任务实例核查　 /　第一步',BLUE,'cases')
        self.text(L,96,'通过率相同，逐题结果也相同吗？',22.4,'Heading',BLUE)
        self.text(R,96,'逐对检查证据   ↗',10.5,'Medium',RUST,align='right',link=URL+'#work/pairs')
        self.text(L,133,'把已有教学记录组成两版。点任务名称看原案例，按版本分别核对同一组任务。',10.6,'Body',MUTED)
        self.rect(L,162,CW,28,light(BLUE,.09))
        offsets=(10,74,251,340,428)
        for x,title in zip(offsets,('实例','任务','基线 '+p['base'],'对照 '+p['variant'],'变化')):
            self.text(L+x,181,title,9.85,'Medium',BLUE)
        for j,r in enumerate(p['rows']):
            y=214+j*29.2
            change=r['change']
            for i,value in enumerate((r['pair'],cases[r['task']],label(r['base']),label(r['variant']),names[change])):
                col=BLUE if i==1 else RUST if i==4 and change=='loss' else '#226956' if i==4 and change=='gain' else INK
                self.text(L+offsets[i],y,value,9.9,'Medium' if i in (1,4) else 'Body',col,link='cases-'+r['task'] if i==1 else None)
            self.line(L,y+5,R,y+5)
        self.text(L,533,f"双方已判 {p['decided']} 组。净差 = (改善 {counts['gain']} 组 - 退化 {counts['loss']} 组) / {p['decided']} = {100*p['delta']:g} 个百分点。",10.7,'Medium',BLUE)
        lo,hi=p['completionBounds']
        self.para(L,563,f"保留已判结果，把每个缺失项分别按成功或失败补齐，全部 {p['total']} 组的差值范围为 {100*lo:g} 到 {100*hi:g} 个百分点。这个范围只描述缺失结果的影响，未计入抽样不确定性。",CW,10.45,16.9,MUTED)

        self.rect(L,622,CW,95,light(BLUE,.06))
        self.text(L+14,649,'如果两版都漏掉同一题，会怎样？',13.3,'Heading',BLUE)
        self.para(L+14,675,'只根据回传记录配对，会让整组缺席的试验隐形。下一步换一批教学记录，先固定 16 组应做的任务，逐行核对风险、缺失和退化。',CW-28,11.1,18.1)
        self.linked(L,755,'到发布审查核对排程','release',CW,12,'Medium',BLUE)

    def appendix_top(self,name,route):
        p=self.p
        o=p.item
        self.banner(name+'　 / 　'+f'{p.index:02d}',o['title'],BLUE,p.kind)
        self.text(L,92,o['title'],24,'Heading',BLUE,CW-38,link=URL+'#'+route+'/'+o['id'])
        self.text(R,89,'↗',15,'Medium',RUST,align='right',link=URL+'#'+route+'/'+o['id'])
        self.text(L,125,o['question'],13,'Medium',INK,CW)

    def era_nodes(self,y):
        ns=self.p.chunk
        # Two wide columns for small ranges, three for dense ranges.
        cols=3 if len(ns)>(50 if self.p.kind=='era_extra' else 26) else 2
        count=ceil(len(ns)/cols)
        cell=(CW+12)/cols
        dy=min(34,(BOTTOM-y)/count)
        self.check(dy>=18,'era spacing',dy)
        self.line(L,y-11,R,y-11)
        for j,n in enumerate(ns):
            k,r=divmod(j,count)
            x=L+cell*k
            top=y+dy*(r+.5)
            color=DOM[n['domain']]['color']
            self.dot(x+2.7,top-3,2.6,color)
            start=11
            if self.p.item['from']!=self.p.item['to']:
                self.text(x+11,top,str(n['year'] or '跨期'),8.4,'Body',MUTED)
                start=35
            self.text(x+start,top,n['name'],10.2,'Medium',color,cell-start-35)
            self.text(x+cell-13,top,LOC[key(n)],8.6,'Medium',MUTED,align='right')
            self.link(key(n),x,top-11,cell-12,14)
        if BOTTOM-y-dy*count>110:
            self.nearby(ns,y+dy*count+11)

    def eras(self):
        o=self.p.item
        self.appendix_top('附一　'+era(o),'time')
        y=self.analysis(o,158,11.15,18.2,6.4)
        self.text(L,y+13,('年份　 / 　' if o['from']!=o['to'] else '')+'概念　 / 　正文页码',9.3,'Medium',MUTED)
        self.era_nodes(y+37)

    def era_extra(self):
        o=self.p.item
        self.banner('附一　 / 　'+era(o)+'　'+o['title'],('年份   /   ' if o['from']!=o['to'] else '')+'概念   /   正文页码',BLUE,'eras-'+o['id'])
        self.text(L,99,o['title']+'　·　续',23,'Heading',BLUE)
        self.era_nodes(145)
# --------------------------------------------------------------

    def tours(self):
        o=self.p.item
        self.appendix_top('附二　问题路线','tour')
        y=self.analysis(o,152,10.55,15.9,3.7)
        steps=o['steps']
        start=y+9
        step=min(43.5,(BOTTOM-start+4)/len(steps))
        self.check(step>=30,'journey spacing',step,o['title'])
        for i,s in enumerate(steps):
            n=N[s['node']]
            color=DOM[n['domain']]['color']
            y=start+step*i
            self.line(L,y,R,y)
            self.text(L,y+14,f'{i+1:02d}',9,'Medium',color)
            self.text(L+23,y+14,n['name'],10.45,'Medium',color,134)
            self.text(L+23,y+26.5,s['relation'],8.55,'Body',MUTED,132)
            self.text(R,y+17,LOC[key(n)],9.7,'Medium',color,align='right')
            self.para(L+167,y+13.4,s['note'],CW-198,9.85,13.45,INK,maxlines=2)
            self.link(key(n),L,y+1,CW,step-2)

    def comparisons(self):
        o=self.p.item
        self.appendix_top('附三　概念对照','compare')
        y=self.analysis(o,154,10.7,16.5,4)+9
        offsets=[0,103,231,364,CW]
        self.rect(L,y,CW,28,light(BLUE,.1))
        for i,label in enumerate(o['columns']):
            self.text(L+offsets[i]+6,y+18,label,10.25,'Medium',BLUE,offsets[i+1]-offsets[i]-11)
        y+=28
        for size in (10.35,10.1,9.85,9.6,9.35):
            lead=size*1.54
            heights=[max([42]+[len(split(value,offsets[j+1]-offsets[j]-11,size))*lead+11 for j,value in enumerate(row['values'],1)]) for row in o['rows']]
            if y+sum(heights)<=BOTTOM+5:break
        self.check(y+sum(heights)<=BOTTOM+5,'table too tall',y,heights)
        extra=max(0,min(9,(BOTTOM-y-sum(heights))/len(heights)))
        for row,height in zip(o['rows'],heights):
            self.text(L+6,y+17,row['title'],10.4,'Medium',BLUE,89)
            for k,nid in enumerate(row['nodes']):
                n=N[nid]
                self.text(L+6+k*26,y+33,NUM(n),8.8,'Medium',RUST,link=key(n))
            for j,value in enumerate(row['values'],1):
                self.para(L+offsets[j]+6,y+17,value,offsets[j+1]-offsets[j]-11,size,lead)
            y+=height+extra
            self.line(L,y,R,y)
        if y+26<BOTTOM:
            self.text(L,y+23,'首列下方的编号可直接跳到相应概念。',9.4,'Body',MUTED)

    def labs(self):
        lab=self.p.item
        self.appendix_top('附四　动手实验','lab')
        y=self.para(L,161,lab['notes'],CW,11.25,18.8)
        y=max(y+12,232)
        initial,trial=lab['initial'],lab['trial']
        self.rect(L,y,CW,30,light(BLUE,.09))
        for x,t in [(L+12,'设置与结果'),(L+207,'初始条件'),(L+357,'一组对照')]:
            self.text(x,y+20,t,10.5,'Medium',BLUE)
        y+=30
        for kind in ['inputs','metrics']:
            step=25 if kind=='inputs' else 29
            if kind=='metrics':
                self.line(L,y,R,y,BLUE,1)
            for (name,a),(label,b) in zip(initial[kind],trial[kind]):
                if EVALUATION and name!=label and lab['id']=='pass':
                    name=name[:-1]+'k'
                else:
                    self.check(label==name,'mismatched lab labels',name,label)
                y+=step
                self.text(L+12,y-7,name,10.35,'Medium' if kind=='metrics' else 'Body',BLUE if kind=='metrics' else INK,185)
                self.text(L+207,y-7,a,11,'Body',INK,139)
                self.text(L+357,y-7,b,11,'Medium' if a!=b else 'Body',RUST if a!=b else MUTED,135)
                self.line(L,y,R,y,light(BLUE,.17))
        y+=25
        for name,case in [('初始推算',initial),('对照推算',trial)]:
            if case is trial and initial['formula']==trial['formula']:continue
            self.text(L,y,name,9.5,'Medium',BLUE)
            for line in case['formula']:
                self.text(L+65,y,line,10.45,'Body',INK,CW-65)
                y+=16
            y+=6
        y+=9
        end=self.para(L+66,y,lab['observation'],CW-66,11.1,18.25)
        self.text(L,y,'对照解读',10,'Medium',RUST)
        y=end+10
        self.text(L,y,'边界',10,'Medium',MUTED)
        end=self.para(L+66,y,lab['limit'],CW-66,10.7,17.2,MUTED)
        self.check(end<=BOTTOM-30,'lab overflow',lab['title'],end)
        self.line(L,745,R,745)
        self.text(L,770,'回看概念',9.8,'Medium',BLUE)
        x=L+66
        for nid in lab['nodes']:
            n=N[nid]
            x+=self.text(x,770,NUM(n),10.1,'Medium',DOM[n['domain']]['color'],link=key(n))+15
        self.text(R,770,'打开在线实验   ↗',10,'Medium',BLUE,align='right',link=URL+'#lab/'+lab['id'])

    def eval_preface(self):
        self.banner('阅读说明',SERIES+'   /   '+db['asOf'].replace('-','.'))
        self.text(L,102,'从一个答案到一整套系统',27,'Heading',BLUE,link='overview')
        self.para(L,148,'“已为您改签。”过去可以比对这句话和参考答案。今天，一个智能体能改动订单、使用额度，还会在失败后重试。要判断这句话能否相信，得知道它在什么条件下做了什么。',CW,12.6,21)
        for i,(label,question,body,target) in enumerate([
            ('终态','订单真的变了吗？','改签前后各取一份记录。新日期、旅客、舱位和费用都要符合约定，其他订单也应保持原状。','method-state'),
            ('过程','用户何时同意了差价？','先付款再问和先问再付款，可能留下完全相同的订单。事件次序能区分两种行为，最终截图做不到。','method-trajectory'),
            ('可靠性','下一位旅客会有同样的结果吗？','在可复位的环境里重做，再换路线、人数和限制条件。重复同一项任务能观察波动，扩大任务样本才有机会检验适用范围。','method-reliability')]):
            y=232+i*85
            self.line(L,y-17,R,y-17)
            self.text(L,y+4,f'{i+1:02d}　'+label,11,'Medium',RUST)
            self.linked(L+105,y+4,question,target,CW-105,13.4,'Heading',BLUE)
            self.para(L+105,y+29,body,CW-105,11.4,18.6)
        self.rect(L,486,CW,90,light(BLUE,.065))
        self.text(L+15,512,'验证与评估',12.5,'Medium',BLUE,link='n-verify')
        self.para(L+15,537,'验证针对一次执行，核对它是否满足约定。评估把许多次执行放回目标人群、成本和风险中，判断系统适合怎样使用。两者都得先确认约定反映了用户的需求。',CW-30,11.3,18.8)
        self.text(L,618,'三种读法',15,'Heading',BLUE)
        for j,(topic,info,dest) in enumerate([
            ('读简史','七个时期，看研究者怎样找到新的证据。','overview'),
            ('追方法','从 24 条技术史各自的来路，读到当下的分歧和可能的下一步。','methods'),
            ('换角度','用对象、维度、内容、方法和难点，拆开同一次评测。','lenses')]):
            self.text(L,650+25*j,topic,10.5,'Medium',RUST,link=dest)
            self.linked(L+72,650+25*j,info,dest,CW-72,11.1,'Body',BLUE)
        self.para(L,742,'年份取所引版本的公开时间。早期文献提供方法背景，排列顺序不表示直接继承。编者判断与展望有待检验，教学例子不代表产品实测。点击页码在书内跳转，查原文与在线操作需要联网。',CW,9.7,15.4,MUTED)

    def overview(self):
        j=self.p.index
        self.banner('导读一　 / 　评测简史','%02d   /   03'%(j+1),BLUE,'overview')
        self.text(L,91,['怎样判断一个答案','一次行动留下什么证据','怎样知道测得准'][j],24,'Heading',BLUE,link=URL+'#overview')
        self.text(R,90,'技术演进年表   →',10.5,'Medium',RUST,align='right',link='methods')
        self.para(L,119,['1927 年取本册最早的统计文献。早期的测量问题在今天的智能体上重新相遇。',
                         '评测逐步从结果扩展到动作、时序和反复运行。不同证据可以互相补足。',
                         '当任务变长、参与者变多，评测者也成为需要独立检查的一环。'][j],CW,11,17,MUTED)
        compact=len(self.p.chunk)==3
        for i,v in enumerate(self.p.chunk):
            y=173+i*(205 if compact else 306)
            self.targets[v['id']]=y
            self.line(L,y-20,R,y-20)
            self.text(L,y+4,v['period'],12.7,'Medium',RUST,90,link=URL+'#overview/'+v['id'])
            self.text(L+99,y+5,v['title'],16.5,'Heading',BLUE,CW-208)
            self.text(R,y+4,v['object'],9.6,'Medium',MUTED,108,align='right')
            y=self.para(L,y+(34 if compact else 44),v['core'],CW,11.4 if compact else 12.6,18.5 if compact else 21)+7
            for f,label in [('evidence','观察到的证据'),('limit','尚有的盲点')]:
                self.text(L,y,label,10.1,'Medium',BLUE if f=='evidence' else RUST)
                y=self.para(L+84,y,v[f],CW-84,10.6 if compact else 11.6,16 if compact else 19)+5
            step=CW/(4 if compact else 2)
            for k,p in enumerate(v['points']):
                m=METHODS[p['method']]
                ref=next(r for r in m['points'] if r['ref']==p['ref'])
                dest='method-'+m['id']+'-years'
                line=y+10 if compact else y+17+int(k/2)*24
                x=L+k*step if compact else L+(k%2)*step
                self.text(x,line,ref['year'],8.55,'Medium',RUST,link='ref-'+ref['ref'])
                self.text(x+26,line,ref['label'],9.6 if compact else 10.5,'Medium',BLUE,step-36,link=dest)
        if not compact:
            self.para(L,767,'点击年份读所引资料，点击文献名或关键词进入相应技术史。',CW,9.5,15,MUTED)

    def method_matrix(self):
        self.banner('导读二　 / 　技术演进年表','六组方法　 /　按行追踪，按列对读',BLUE,'toc3')
        self.text(L,88,'评测技术的来路',23,'Heading',BLUE,link=URL+'#time')
        self.text(R,88,'按五个视角读   →',10.5,'Medium',RUST,align='right',link='lenses')
        self.text(L,116,'点技术名读原理，点圆圈读文献转折，点上方年份查当期概念。',10.85,'Body',MUTED)
        self.chronology_matrix('method-', '技术    /    年代')

    def facet_links(self,terms,x,y,span,size=10.2):
        parts=[TERMS[k] for k in terms]
        gap=11
        length=sum(width(t['title'],size,'Body') for t in parts)
        font_size=min(size,(span-gap*(len(parts)-1))*size/length)
        for t in parts:
            x+=self.text(x,y,t['title'],font_size,'Body',BLUE,link='term-'+t['id'])+gap

    def method(self):
        m=self.p.item
        g=GROUPS[m['section']]
        tone=g['color']
        dest='method-'+m['id']
        self.banner('导读二　 / 　'+g['title']+f"　 / 　{m['num']:02d}",m['en'],tone,'methods')
        self.text(L,91,m['title'],24,'Heading',tone,link=URL+'#evolution/'+m['id'])
        self.text(R,89,m['shift'],10.3,'Medium',MUTED,CW*.45,'right')
        self.text(L,128,m['question'],13.1,'Medium',INK,CW)
        y=self.analysis(m,165,11.3,17.85,8)
        self.check(y<=469,'method text too long',m['id'],y)
        self.line(L,477,R,477,light(tone,.45))
        self.text(L,505,'从五个视角读',14.4,'Heading',tone,link='lenses')
        self.text(R,503,'点击关键词查定义和局限',9.4,'Body',MUTED,align='right')
        for j,l in enumerate(db['lenses']):
            y=530+20*j
            self.text(L,y,l['title'],9.4,'Medium',tone,link='lens-'+l['id'])
            self.facet_links(m['facets'][l['id']],L+71,y,CW-71,10.6)
        self.line(L,627,R,627)
        for i,(k,label,records,prefix) in enumerate([('chapters','相关章节',CH,'c-'),('bench','基准选读',BENCH,'bench-')]):
            y=650+i*31
            self.text(L,y,label,9.4,'Medium',tone)
            x=L+71
            for ident in m[k]:
                title=records[ident]['title' if not i else 'name']+'  '+str(LOC[prefix+ident])
                length=width(clean(title),9.6,'Body')
                if x+length>R:
                    x=L+71
                    y+=19
                x+=self.text(x,y,title,9.6,'Body',BLUE,link=prefix+ident)+15
            self.check(y<=722,'method links too long',m['id'],y)
        self.line(L,735,R,735,light(tone,.4))
        self.linked(L,765,'对读  /  '+METHODS[m['peer']]['title'],'method-'+m['peer'],CW/2-12,11,'Medium',tone)
        self.linked(L+CW/2+12,765,str(len(m['points']))+' 个文献转折',dest+'-years',CW/2-12,11,'Medium',tone)

    def method_timeline(self):
        m=self.p.item
        tone=GROUPS[m['section']]['color']
        dest='method-'+m['id']
        self.banner('导读二　 / 　%02d　'%m['num']+m['title'],'按所引文献的公开年份排列',tone,dest)
        self.text(L,91,m['shift'],21,'Heading',tone,link=dest)
        self.text(R,89,'资料号      正文页',9.8,'Medium',MUTED,align='right')
        step=601/len(m['points'])
        self.line(L+38,126,L+38,126+step*(len(m['points'])-1),light(tone,.45),1)
        for i,p in enumerate(m['points']):
            y=130+i*step
            n=N[p['node']]
            self.text(L,y,p['year'],10.5,'Medium',tone)
            self.dot(L+38,y-4,3,tone)
            self.text(L+52,y,p['label'],12.5,'Medium',tone,CW-165,link=URL+'#evolution/'+m['id']+'/'+p['ref'])
            self.text(R-55,y,NUM(S[p['ref']]),9.7,'Medium',RUST,align='right',link='ref-'+p['ref'])
            self.text(R,y,LOC[key(n)],10.5,'Medium',BLUE,align='right',link=key(n))
            self.para(L+52,y+20,p['note'],CW-54,10.6,15.7,INK,maxlines=2)
            self.text(L+52,y+54,'相关概念   /   '+n['name'],9.45,'Body',MUTED,CW-65,link=key(n))
            self.line(L+52,y+step-13,R,y+step-13,light(tone,.19),.4)
        self.text(L,755,'在线对读　 /　'+METHODS[m['peer']]['title']+'   ↗',10.7,'Medium',tone,
                  link=URL+'#duet/'+m['id']+'/'+m['peer'])
        self.text(R,755,'回到演进年表   →',10.5,'Medium',RUST,align='right',link='methods')
        self.text(L,779,'同一年内按主题排列。点转折看在线解读，资料号通往原文索引。',9.4,'Body',MUTED)

    def lenses(self):
        self.banner('导读三　 / 　五个视角','对象、维度、内容、方法与难点',BLUE,'toc3')
        self.text(L,92,'同一份改签记录，五种读法',24,'Heading',BLUE,link=URL+'#lens')
        self.text(R,90,'τ-bench   →',11,'Medium',RUST,align='right',link='bench-tau')
        self.para(L,130,'以 τ-bench 中的航空改签为例。先确定测谁、关心什么表现，再把任务、判定办法和剩余疑问逐项展开。点击标题可以查各类术语和对应概念。',CW,11.8,19.3)
        for i,l in enumerate(self.p.chunk):
            y=210+i*111
            self.line(L,y-21,R,y-21)
            self.text(L,y,f'0{i+1}',11.5,'Medium',RUST)
            self.linked(L+39,y,l['title']+'　 /　'+l['question'],'lens-'+l['id'],CW-39,13.7,'Heading',BLUE)
            self.para(L+39,y+25,l['example'],CW-39,11.3,18.8)
            half=ceil(len(l['terms'])/2)
            for j,row in enumerate([l['terms'][:half],l['terms'][half:]]):
                self.facet_links([t['id'] for t in row],L+39,y+64+15*j,CW-39,9.3)
        self.text(L,773,'在线联合检索  /  对象、维度与方法   ↗',10,'Medium',BLUE,link=URL+'#catalog/team.efficiency.simulate')
        self.linked(L+CW/2+12,773,'十张视角交叉表','axes-1',CW/2-12,10.8,'Medium',RUST)

    def lens(self):
        l=self.p.item
        self.banner('导读三　 / 　五个视角　 /　'+l['title'],'%02d   /   02'%(self.p.index+1),BLUE,'lenses')
        self.text(L,92,l['question'],22,'Heading',BLUE,link=URL+'#lens/'+l['id'])
        self.text(R,91,l['title'],12.6,'Medium',RUST,align='right')
        y=self.para(L,127,l['core'],CW,11.7,18.5)+4
        self.para(L,y,l['limit'],CW,10,16.7,MUTED,maxlines=2)
        step=557/len(self.p.chunk)
        for i,t in enumerate(self.p.chunk):
            y=228+i*step
            self.targets['term-'+t['id']]=y
            self.line(L,y-17,R,y-17)
            self.text(L,y+2,t['title'],13.1,'Heading',BLUE,link=URL+'#lens/'+l['id']+'/'+t['id'])
            self.text(R,y+1,'联合检索   ↗',9.1,'Medium',RUST,align='right',link=URL+'#catalog/'+t['id'])
            z=self.para(L,y+24,t['core'],CW,10.9,16.5)+1
            z=self.para(L,z,t['limit'],CW,10.45,16.5,MUTED)
            x=L
            self.check(z<=y+step-26,'lens too long',t['id'],z-y)
            for k in t['nodes']:
                n=N[k]
                self.linked(x,y+step-31,n['name'],key(n),CW/3-14,9.6,'Body',BLUE)
                x+=CW/3+7

    def lens_matrix(self):
        pair=self.p.item
        row,col=(next(l for l in db['lenses'] if l['id']==pair[k]) for k in ['row','column'])
        self.banner('导读三　 /　视角交叉表','%02d   /   %02d'%(self.p.index,len(db['intersections'])),BLUE,'lenses')
        dest=URL+'#matrix/'+row['id']+'/'+col['id']
        self.text(L,91,row['title']+' × '+col['title'],22,'Heading',BLUE,link=dest)
        self.text(R,90,'交换行列   ↗',10,'Medium',RUST,align='right',link=URL+'#matrix/'+col['id']+'/'+row['id'])
        self.rect(L,116,CW,113,light(RUST,.055))
        self.text(L+13,142,pair['question'],13.8,'Heading',BLUE)
        self.para(L+13,166,pair['example'],CW-26,10.85,17.8,INK,maxlines=3)
        self.text(L,254,'每格左侧是技术史数，右侧是基准数。点击数字在线查看条目，点击行名或列名查定义。',10.15,'Body',MUTED,CW)
        start=L+109
        dx=(R-start)/len(col['terms'])
        top=381
        dy=min(36,305/len(row['terms']))
        self.text(L,337,row['title']+'  ↓',11.1,'Medium',BLUE,link='lens-'+row['id'])
        self.text(L,361,col['title']+'  →',11.1,'Medium',BLUE,link='lens-'+col['id'])
        self.line(L,270,R,270)
        self.line(L,top,R,top,BLUE,.85)
        for j,y in enumerate(col['terms']):
            x=start+j*dx
            self.line(x,270,x,top+len(row['terms'])*dy,light(BLUE,.16),.45)
            for k,ch in enumerate(y['title']):
                self.text(x+dx/2,top-13-(len(y['title'])-1-k)*12.2,ch,9.6,'Medium',BLUE,align='center')
            self.link('term-'+y['id'],x,271,dx,108)
        for i,x in enumerate(row['terms']):
            cy=top+(i+.5)*dy
            self.line(L,cy+dy/2,R,cy+dy/2,light(BLUE,.23))
            self.text(L,cy+3.7,x['title'],10.1,'Medium',BLUE,100,link='term-'+x['id'])
            for j,y in enumerate(col['terms']):
                cx=start+(j+.5)*dx
                if (x['id'],y['id'])==(pair['x'],pair['y']):
                    self.rect(cx-dx/2+1,cy-dy/2+1,dx-2,dy-2,light(RUST,.15))
                a,b=[sum(x['id'] in v['facets'][row['id']] and y['id'] in v['facets'][col['id']] for v in records)
                     for records in (db['methods'],db['benchmarks'])]
                if a+b:
                    self.text(cx-3.5,cy+3,a,9,'Medium',BLUE,align='right')
                    self.text(cx,cy+3,'/',8,'Body',MUTED,align='center')
                    self.text(cx+3.5,cy+3,b,9,'Body',RUST)
                    self.link(URL+'#catalog/'+x['id']+'.'+y['id'],cx-dx/2,cy-dy/2,dx,dy)
                else:self.dot(cx,cy,.8,RULE)
        self.para(L,712,'底色标出页首示例。一项可进入多格，点表示本册没有匹配。两个标签同时出现只提供阅读线索，具体能否验证某个要求，还要核对各项任务的条件和评分办法。',CW,9.65,15.4,MUTED)
        self.linked(L,771,'技术史　'+METHODS[pair['method']]['title'],'method-'+pair['method'],CW/2-12,10.8,'Medium',BLUE)
        self.linked(L+CW/2+12,771,'五个视角与分类','lenses',CW/2-12,10.8,'Medium',BLUE)


    def cases(self):
        c=self.p.item
        task=next(t for t in db['contracts'] if t['id']==c['id'])
        self.appendix_top('附五　案例判读','case')
        y=self.para(L,157,task['brief'],CW,11.1,18.3)+8
        colors={'pass':('通过','#246956'),'fail':('失败',RUST),'invalid':('无效',MUTED),'unknown':('待核','#855918')}
        step=min(91,(619-y)/len(c['items']))
        for item in c['items']:
            label,col=colors[item['expect']]
            self.targets['trial-'+item['id']]=y
            self.line(L,y,R,y)
            self.text(L,y+19,item['name'],11.35,'Medium',BLUE,110,link=URL+'#case/'+c['id']+'/'+item['id'])
            self.text(L,y+38,label,9.8,'Medium',col)
            end=self.para(L+120,y+18,item['why'],CW-120,10.55,15.9)
            self.check(end-10<y+step,'case overflow',item['id'])
            y+=step
        y+=4
        self.rect(L,y,CW,68,light(BLUE,.075))
        self.text(L+12,y+19,'判定器体检　 /　'+c['audit']['preset']+'   ↗',10.4,'Medium',RUST,link=URL+'#case/'+c['id']+'/audit')
        self.para(L+12,y+39,c['audit']['reason'],CW-24,10.4,16.3,INK,maxlines=2)
        self.para(L,y+93,c['lesson'],CW,10.85,17,BLUE,'Medium',maxlines=2)
        x=L
        for nid in c['links']:
            n=N[nid]
            x+=self.text(x,766,NUM(n),9.45,'Medium',DOM[n['domain']]['color'],link=key(n))+10
        self.text(R-86,766,'评测设计   →',10.4,'Medium',BLUE,align='right',link='design-'+c['id'])
        self.text(R,766,'在线回放   ↗',10.4,'Medium',BLUE,align='right',link=URL+'#case/'+c['id'])

    def benchmark_index(self):
        self.banner('附六　 / 　基准选读',str(len(db['benchmarks']))+' 项基准')
        self.text(L,93,'基准采集了哪种证据？',25,'Heading',BLUE,link=URL+'#bench')
        self.para(L,132,'同一种能力可以用不同证据判断。点击各条的分类回看五个视角。难点是阅读提示，不表示论文报告了这类缺陷。线上还可组合多项条件检索。',CW,11.8,19.2)
        for j,(category,records) in enumerate(self.p.chunk,1):
            y=198+(j-1)*73
            self.line(L,y-17,R,y-17)
            self.linked(L,y+3,f'{j:02d}　'+category,'area-'+str(j),CW,13.2,'Heading',BLUE)
            self.text(L+182,y+3,str(len(records))+' 项',10.2,'Medium',RUST)
            self.para(L,y+24,'　·　'.join(b['name'] for b in records),CW,9.25,13.6,MUTED,maxlines=3)

    def benchmarks(self):
        p=self.p
        o=p.item
        start=o['start']
        self.banner('附六　 / 　基准选读',f"{start+1} - {start+len(p.chunk)}  /  {o['total']}",BLUE,'bench')
        self.text(L,91,f"{p.index:02d}　"+o['title'],24,'Heading',BLUE,link='bench')
        self.text(R,89,'题名链接交互页　 /　编号链接原文资料',9.2,'Body',MUTED,align='right')
        step=(BOTTOM-119)/len(p.chunk)
        for i,b in enumerate(p.chunk):
            y=119+i*step
            self.targets['bench-'+b['id']]=y
            self.line(L,y,R,y)
            self.text(L,y+24,b['name'],15.1,'Heading',BLUE,CW-207,link=URL+'#bench/'+b['id'])
            self.text(R-62,y+22,' · '.join(b['kinds']),9.45,'Body',MUTED,133,align='right')
            self.text(R,y+22,'资料 '+NUM(S[b['ref']]),9.55,'Medium',RUST,align='right',link='ref-'+b['ref'])
            pos=y+50
            for label,field in [('测什么','unit'),('凭什么判','oracle'),('留有盲点','limit')]:
                self.text(L,pos,label,9.8,'Medium',RUST if field=='limit' else BLUE)
                pos=self.para(L+62,pos,b[field],CW-62,10.6,15.8)+4
            n=N[b['node']]
            self.check(pos<=y+step-64,'benchmark overflow',b['id'],pos-y)
            for j,lens in enumerate(db['lenses']):
                terms=b['facets'][lens['id']]
                start=[0,210,0,210,0][j]
                line=y+step-65+(j//2)*16
                self.text(L+start,line,lens['title'][2:],8.8,'Medium',RUST if j==4 else MUTED,link='lens-'+lens['id'])
                self.facet_links(terms,L+start+33,line,171 if j in [0,2] else CW-start-36,9.1)
            self.text(L,y+step-14,b['year'] or '持续维护',9.45,'Body',MUTED)
            self.text(L+62,y+step-14,'回看正文　'+NUM(n)+'　'+n['name']+'  →',9.65,'Medium',BLUE,CW-64,link=key(n))

    def matrix(self):
        years=range(2017,1+int(db['asOf'][:4]))
        self.banner('附五　 / 　模型谱系','代表资料   /   2017 - '+db['asOf'][:4])
        self.text(L,85,'模型谱系',26,'Heading',BLUE,link=URL+'#lineage')
        self.text(R,83,'查看在线谱系   ↗',10,'Medium',RUST,align='right',link=URL+'#lineage')
        self.text(L,108,'点击组名读分析，点击行名查技术变化。圆点按资料年份定位，数字表示同年有多份。',10.45,'Body',MUTED,CW)
        self.text(L,131,'技术或系列',9.5,'Medium',MUTED)
        def axis(year):
            return L+141+(year-2017)*(CW-180)/(len(years)-1)
        for year in years:
            self.text(axis(year),131,year,9.3,'Medium',MUTED,align='center')
        self.text(R,131,'页码',9,'Medium',MUTED,align='right')
        top=139
        for i,area in enumerate(self.p.chunk):
            color=db['domains'][[3,0,4,5,7,8,1,6][i]]['color']
            dest='lineages-'+area['id']
            self.rect(L,top,CW,17,light(color,.085))
            self.text(L+6,top+12,f"{i+1:02d}　"+area['title'],10.15,'Medium',color)
            self.text(R-4,top+12,LOC[dest],9.4,'Medium',color,align='right')
            self.link(dest,L,top,CW,17)
            top+=18
            for lane in area['lanes']:
                dest='lane-'+lane['id']
                self.text(L+9,top+10.1,lane['title'],9.15,'Body',INK,115)
                self.text(R-4,top+10.1,LOC[dest],8.7,'Medium',color,align='right')
                self.link(dest,L+5,top,119,13)
                self.link(dest,R-28,top,28,13)
                self.line(axis(2017)-12,top+6.8,axis(years[-1])+12,top+6.8,light(BLUE,.185),.35)
                for year in years:
                    x=axis(year)
                    pts=[p for p in lane['points'] if p['year']==year]
                    if pts:
                        self.dot(x,top+6.8,2.5 if len(pts)==1 else 5.45,color)
                        if len(pts)>1:
                            self.text(x,top+9.65,len(pts),7.5,'Medium','#ffffff',align='center')
                        self.link('pub-'+pts[0]['ref'],x-13,top,26,13)
                top+=12.95
            top+=2
        self.text(L,785,'同一行可以包含不同团队的研究。空白表示未选入资料，先后顺序不能证明权重的继承关系。',9.45,'Body',MUTED,CW)

    def lineages(self):
        o=self.p.item
        self.appendix_top('附五　模型谱系','lineage')
        end=self.analysis(o,164,11.65,19.5,7.5)
        top=max(452,end+21)
        lanes=o['lanes']
        step=min(78,(BOTTOM-top)/len(lanes))
        self.check(step>=44,'lineage spacing',step)
        for i,lane in enumerate(lanes):
            y=top+step*i
            points=lane['points']
            label=f"{points[0]['year']} - {points[-1]['year']}" if points[0]['year']!=points[-1]['year'] else f"{points[0]['year']}"
            self.line(L,y,R,y)
            self.linked(L,y+20,lane['title'],'lane-'+lane['id'],CW,13.25,'Heading')
            self.text(L+192,y+19,label+'　 / 　'+str(len(points))+' 份资料',9.7,'Medium',MUTED)
            self.text(L,y+39,lane['question'],10.9,'Body',INK,CW-25)
            if step>=65:
                self.text(L,y+56,points[0]['name']+'　→　'+points[-1]['name'],9.5,'Body',MUTED,CW-24)

    def milestones(self):
        area=self.p.item
        dest='lineages-'+area['id']
        self.banner(f"附五　 / 　{self.p.index:02d}　"+area['title'],'工作与版本   /   点击名称打开在线记录',BLUE,dest)
        self.text(L,75,'年份',9.25,'Medium',MUTED)
        self.text(L+32,75,'工作或版本',9.25,'Medium',MUTED)
        self.text(L+147,75,'技术变化',9.25,'Medium',MUTED)
        self.text(R-36,75,'正文页码',9.25,'Medium',MUTED,align='right')
        self.text(R,75,'资料',9.25,'Medium',MUTED,align='right')
        lanes=self.p.chunk
        total=sum(len(lane['points']) for lane in lanes)
        y=85
        bar=36
        step=min(53,(BOTTOM-y-len(lanes)*bar)/total)
        self.check(step>=29.5,'row height',step)
        for lane in lanes:
            self.targets['lane-'+lane['id']]=y
            self.rect(L,y,CW,28,light(BLUE,.075))
            self.text(L+6,y+18.4,lane['title'],12,'Heading',BLUE,129,link=dest)
            self.text(L+147,y+17.8,lane['question'],10.15,'Body',INK,CW-153)
            y+=bar-4
            for p in lane['points']:
                self.targets['pub-'+p['ref']]=y
                dest_node=key(N[p['node']])
                self.text(L,y+12.5,p['year'],9.05,'Body',MUTED)
                self.text(L+32,y+12.5,p['name'],10.15,'Medium',BLUE,109,link=URL+'#lineage/'+area['id']+'/'+p['ref'])
                self.para(L+147,y+12.5,p['note'],CW-147-72,10.05 if step<34 else 10.55,
                          min(16.9,step*.435),maxlines=2)
                self.text(R-36,y+12.5,LOC[dest_node],10.1,'Medium',BLUE,align='right',link=dest_node)
                self.text(R,y+12.5,NUM(S[p['ref']]),9.65,'Medium',RUST,align='right',link='ref-'+p['ref'])
                y+=step
                self.line(L,y-1,R,y-1,light(BLUE,.18))
            y+=4

    def sources(self):
        chunk=self.p.chunk
        self.banner('附七　 / 　资料索引' if EVALUATION else '附六　 / 　资料索引',NUM(chunk[0])+' - '+NUM(chunk[-1]),BLUE,'sources')
        self.text(L,75,'点击题名可查阅原文。版本记录、说明与模型卡以发布方披露为准。',10.3,'Body',MUTED)
        start=95
        step=min(40,(BOTTOM+4-start)/len(chunk))
        for i,s in enumerate(chunk):
            y=start+step*i
            self.targets['ref-'+s['id']]=y
            self.line(L,y,R,y)
            self.text(L,y+15,NUM(s),10.45,'Medium',RUST,link=URL+'#sources/'+s['id'])
            label=str(s['year'] or '')+'  '+s['kind']
            self.text(L,y+28,label.strip(),8.15,'Body',MUTED,68)
            self.para(L+79,y+14.3,s['title'],CW-79,9.85,13.3,BLUE,maxlines=2)
            self.link(s['url'],L+77,y+2,CW-77,step-3)

    def save(self):
        for i,p in enumerate(PAGES,1):self.page(i,p)
        self.check(self.visited==set(LOC),'missing destinations')
        self.c.save()
        print(len(PAGES),'pages',self.links,'links',len(LOC),'destinations')
        print('Min. type sizes', {role: min(values) for role,values in self.sizes.items()})


if __name__=='__main__':
    initialize()
    BOOK.parent.mkdir(exist_ok=True,parents=True)
    dest=TMP / BOOK.name
    Book(dest).save()
    dest.replace(BOOK)
    print(BOOK.name, BOOK.stat().st_size, 'bytes')
