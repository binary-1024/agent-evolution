"""Compose the annotated volume, with navigable references and measured CJK text."""
from collections import Counter, defaultdict
from dataclasses import dataclass,field
from math import ceil
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from production import (PDF,TMP,URL,TITLE,INK,GREEN,RUST,MUTED,RULE,PAPER,COLORS,db,books,D,E,C,N,S,F,T,
                        LABS,TRACK,GROUPS,NUM,tone,glyphs,clean,split,width,prepare)

W,H=A4
L,R=45,W-45
TW,END=R-L,H-56
FIELDS=[('核心思想','idea'),('举个例子','example'),('近期进展','now'),('编者判断','verdict'),('预测 2027-28','outlook')]
KINDS={'接续':'同一项目、规范或研究系列的后续工作。箭头表示先后，中间可能有未列出的版本。',
       '实现':'从一个概念看具体方法、数据集或系统怎样使用它。',
       '重现':'同一个问题在不同技术条件下再次出现。',
       '对照':'比较容易混淆的名称、不同假设与机制取舍。',
       '互补':'分别处理同一任务中两个可以配合的环节。'}
APP=[('traditional','五类技术索引','5 类 · 25 个分支'),('history','年代回看','13 个时期 · 跨期实践'),
     ('contrast','概念对照','10 张机制对照表'),('graph','技术联系','554 条有说明的联系'),('sources','原始资料','494 份引文')]
GID=lambda g:'group-'+g['family']+'-'+str(g['index']+1)
NK=lambda k:'node-'+k
ESSAY=lambda k:books[N[k]['family']]['entries'][k]
TARGET=lambda section:'group-'+section.replace('/','-') if '/' in section else section
REF=lambda k:'ref-'+str(S[k]['num'])
ADJ=defaultdict(list)
USED=defaultdict(list)
for k,n in N.items():
    for s in n['refs']:USED[s].append(k)
for e in db['bridges']:
    for k,j in [('start','end'),('end','start')]:
        ADJ[e[k]].append((e[j],e))

def tint(color,strength=.08):
    return '#'+''.join(f'{round(255+(int(color[i:i+2],16)-255)*strength):02x}' for i in (1,3,5))

@dataclass
class Page:
    kind:str
    key:str=''
    item:dict=field(default_factory=dict)
    rows:list=field(default_factory=list)
    marks:list=field(default_factory=list)

def paginate():
    pages=[]
    def add(kind,key='',label='',level=0,item=None,rows=None,extra=None):
        marks=([(key,label,level)] if key else [])+(extra or [])
        pages.append(Page(kind,key,item or {},rows or [],marks))
    def mark(k):return (NK(k),NUM[k]+'　'+N[k]['name'],2)
    add('cover','cover',TITLE)
    add('contents','toc','全书目录')
    add('intro','prelude','卷首 · 从反馈到协作',item=books['prelude'])
    add('panorama','panorama','转折年表')
    for id,t in T.items():
        name=f"{t['num']:02d}　{t['name']}"
        c=C[t['case']]
        add('track','track-'+id,name,item=t)
        add('turns','turns-'+id,'文献转折点',1,item=t)
        add('case','case-'+c['id'],'案例 · '+c['title'],1,item=c)
        add('experiment','lab-'+c['id'],'实验 · '+LABS[c['id']]['title'],1,item=c)
        for j,g in enumerate(GROUPS[id],1):
            nodes=g['nodes']
            first=nodes[:len(nodes)%2]
            add('group',GID(g),f"{j:02d}　{g['title']}",1,item=g,rows=first,extra=list(map(mark,first)))
            for begin in range(len(first),len(nodes),2):
                pair=nodes[begin:begin+2]
                add('entries',item=g,rows=pair,extra=list(map(mark,pair)))
    for key,title,note in APP:
        if key=='sources':
            refs=sorted(S.values(),key=lambda r:r['num'])
            for offset in range(0,len(refs),16):
                batch=refs[offset:offset+16]
                add('references',key if not offset else '',title,rows=batch,
                    extra=[(REF(r['id']),f"{r['num']:03d} - {batch[-1]['num']:03d}" if i==0 else '',1) for i,r in enumerate(batch)])
            continue
        add('index',key,title)
        if key=='traditional':
            for d in D.values():
                add('family',d['id'],d['name'],1,item=d)
                for k in d['families']:
                    add('family',k,F[k]['title'],2,item=F[k])
        elif key in ('history','contrast'):
            for o in (E.values() if key=='history' else db['routes']):
                id=o['id']
                chapter=('era-' if key=='history' else 'compare-')+id
                groups=db['periods'][id]['groups'] if key=='history' else o['groups']
                name=(o['range']+'　' if key=='history' else '')+o['title']
                add('collection',chapter,name,1,item=o,rows=groups)
                for i,g in enumerate(groups,1):
                    add('reading','group-'+chapter+'-'+str(i),g['title'],2,item={'parent':chapter,'group':g,'i':i})
        elif key=='graph':
            for i,kind in enumerate(KINDS):
                links=sorted((e for e in db['bridges'] if e['type']==kind),key=lambda e:NUM[e['start']])
                length=ceil(len(links)/ceil(len(links)/12))
                for offset in range(0,len(links),length):
                    batch=links[offset:offset+length]
                    add('connections','edges-'+str(i) if not offset else '',kind,1,{'type':kind},batch,
                        [('edge-'+b['start']+'-'+b['end'],'',2) for b in batch])
    return pages

PAGES=paginate()
LOC={k:i for i,p in enumerate(PAGES,1) for k,_,_ in p.marks}
assert len(LOC)==sum(len(p.marks) for p in PAGES)

class Volume:
    def __init__(self,dest):
        prepare()
        for role in ['Body','Heading','Medium']:
            pdfmetrics.registerFont(TTFont(role,str(TMP/(role+'.ttf'))))
        self.c=canvas.Canvas(str(dest),pagesize=A4,pageCompression=1,invariant=1,lang='zh-CN')
        self.c.setTitle(TITLE+' · Agent Atlas')
        self.c.setAuthor('Agent Atlas')
        self.c.setSubject('十二条主线，426 篇短文，100 个转折点。资料截至 '+db['date'])
        self.c.setCreator('Agent Atlas · binary-1024')
        self.c.showOutline()
        self.sizes=[]
        self.count=Counter()
        self.links=0

    def check(self,yes,*extra):
        if not yes:raise ValueError(self.page,self.p.kind,self.p.key,*extra)

    def draw(self):
        for self.page,self.p in enumerate(PAGES,1):
            self.boxes=[]
            self.starts={}
            self.count[self.p.kind]+=1
            self.col=GREEN
            if self.page>1:
                self.rule(46)
                self.rule(H-42)
                self.text(L,H-23,'Agent Atlas',10,'Heading',GREEN,link=URL)
                self.text(L+84,H-23,'第一册　/　AI Agent 演进图谱',8.5,'Body',MUTED)
                self.text(R-110,H-23,'总目录',8.5,'Medium',GREEN,link='toc')
                self.text(R-66,H-23,'资料',8.5,'Medium',GREEN,link='sources')
                self.text(R,H-23,f'{self.page} / {len(PAGES)}',8.7,'Medium',MUTED,right=True)
            getattr(self,self.p.kind)()
            for key,label,level in self.p.marks:
                if key in self.starts:self.c.bookmarkHorizontalAbsolute(key,H-self.starts[key]+20)
                else:self.c.bookmarkPage(key,fit='Fit')
                if label:self.c.addOutlineEntry(clean(label),key,level=level,closed=True)
            self.c.showPage()
        self.c.save()
        print(len(PAGES),'pages ·',self.links,'links · smallest text',min(self.sizes),'pt',dict(self.count))

    def link(self,key,x,y,w,h):
        rect=(x,H-y-h,x+w,H-y)
        self.links+=1
        if key.startswith('https://'):self.c.linkURL(key,rect,relative=0,thickness=0)
        else:
            self.check(key in LOC,'anchor missing',key)
            self.c.linkRect('',key,rect,relative=0,thickness=0)

    def text(self,x,y,s,size=11,role='Body',color=INK,w=None,right=False,link=None):
        s=clean(s)
        missing={ch for ch in s if ord(ch) not in glyphs(role)}
        self.check(not missing,'missing glyphs',s,missing)
        length=width(s,size,role)
        if w and length>w:
            size=round(size*w/length-.02,2)
            length=width(s,size,role)
        self.check(size>=7.75,'too small',size,s,w)
        self.sizes.append(size)
        if right:x-=length
        self.check(23<x and x+length<W-23 and 14<y<H-13,'outside',x,y,s)
        self.check(self.page==1 or y<=END+2 or y==H-23,'in footer',s,y)
        box=(x,y-size*.84,x+length,y+size*.12)
        for (l,t,r,b),other in self.boxes:
            self.check(not (box[1]<b-.4 and box[3]>t+.4 and box[0]<r-.4 and box[2]>l+.4),'overlap',box,s,(l,t,r,b),other)
        self.boxes.append((box,s))
        self.c.setFont(role,size)
        self.c.setFillColor(HexColor(color))
        self.c.drawString(x,H-y,s)
        if link:self.link(link,x-1,y-1.03*size,length+2,size*1.4)
        return length

    def para(self,x,y,s,w=TW,size=11.6,lead=19.8,color=INK,role='Body'):
        for line in split(s,w,size,role):
            self.text(x,y,line,size,role,color,w)
            y+=lead
        return y

    def box(self,x,y,w,h,color):
        self.c.setFillColor(HexColor(color))
        self.c.rect(x,H-y-h,w,h,stroke=0,fill=1)

    def circle(self,x,y,r,color):
        self.c.setFillColor(HexColor(color))
        self.c.circle(x,H-y,r,stroke=0,fill=1)

    def line(self,x,y,u,v,color=RULE,weight=.65):
        self.c.setLineWidth(weight)
        self.c.setStrokeColor(HexColor(color))
        self.c.line(x,H-y,u,H-v)

    def rule(self,y,col=RULE,weight=.65):
        self.line(L,y,R,y,col,weight)

    def heading(self,title,detail,col=GREEN,anchor='toc'):
        self.col=col
        self.circle(L+5,31,4.5,col)
        self.text(L+18,34.5,title,10,'Medium',col,TW*.51,link=anchor)
        self.text(R,34.5,detail,9.2,'Body',MUTED,TW*.42,right=True)

    def row(self,x,y,label,anchor,w=TW,size=12,role='Medium',color=None):
        col=color or self.col
        self.text(x,y,label,size,role,col,w-35)
        self.text(x+w,y,LOC[anchor],size-1,'Medium',col,right=True)
        self.link(anchor,x,y-size,w,size+5)

    def analysis(self,o,y,size=11.5,lead=19.5,pad=8):
        for title,k in FIELDS:
            self.text(L,y,title,9.6,'Medium',self.col,66)
            y=self.para(L+75,y,o[k],TW-75,size,lead)+pad
        return y

    def mini_index(self,ids,y,limit=8):
        count=min(len(ids),limit)
        space=TW/2-12
        for i,k in enumerate(ids[:limit]):
            self.row(L+(i%2)*(space+24),y+(i//2)*22,NUM[k]+'　'+N[k]['name'],NK(k),space,10.5)
        return y+ceil(count/2)*22

    def title(self,s,question,link=None):
        self.text(L,100,s,27,'Heading',self.col,TW,link=link)
        self.text(L,137,question,15,'Medium',INK,TW)

    def analysis_refs(self,o,y,section=''):
        extra=[k for k,s in S.items() if section in s.get('sections',[])]
        keys=list(dict.fromkeys(extra+[ref for n in o['links'] for ref in N[n]['refs']]))
        self.text(L,y,'资料',9,'Medium',MUTED)
        for j,k in enumerate(keys):
            self.text(L+41+25*j,y,f"{S[k]['num']:03d}",9.2,'Medium',self.col,link=REF(k))
        return y+18

    def cover(self):
        self.box(0,0,W,H,PAPER)
        self.text(L,62,'Agent Atlas',23,'Heading',GREEN,link=URL)
        self.text(R,61,'1943    /    2026',14,'Medium',RUST,right=True)
        self.rule(84)
        self.text(L,174,TITLE,43,'Heading',INK,TW)
        self.text(L,218,'从反馈控制到多智能体协作',17,'Medium',GREEN)
        self.c.drawImage(str(TMP/'tree.png'),L-3,H-545,width=TW+6,height=255,preserveAspectRatio=True)
        self.rule(591)
        for i,(n,label,dest) in enumerate([(12,'条主线','toc'),(100,'个转折点','panorama'),(426,'篇短文','traditional'),(554,'条联系','graph'),(494,'份资料','sources')]):
            x=L+i*(TW/5)
            self.text(x,649,n,26,'Heading',GREEN,link=dest)
            self.text(x,676,label,11,'Medium',MUTED,link=dest)
        self.rule(724)
        self.text(L,758,'第一册　　/　　资料截至 '+db['date'],10.5,'Body',MUTED)
        self.text(R,758,'打开目录　→',12,'Medium',GREEN,right=True,link='toc')

    def contents(self):
        self.heading('目录','CONTENTS     /     01')
        self.title('沿十二条主线阅读','每条以一个问题开篇，接着读文献、做决定、改动实验条件，最后查阅概念。')
        for j,(label,x) in enumerate([('主线',L),('页',R-127),('年表',R-101),('案例',R-61),('实验',R-21)]):
            self.text(x,175,label,9,'Medium',MUTED)
        for i,t in enumerate(T.values()):
            y=205+i*29
            self.rule(y-19)
            col=tone(t)
            self.text(L,y,f"{i+1:02d}",10.3,'Medium',col)
            self.text(L+25,y,t['name'],12,'Heading',col,126,link='track-'+t['id'])
            self.text(L+157,y,t['short'],10.2,'Body',MUTED,183,link='case-'+t['case'])
            for j,key in enumerate(['track-'+t['id'],'turns-'+t['id'],'case-'+t['case'],'lab-'+t['case']]):
                self.text(R-116+39*j,y,LOC[key],10.4,'Medium',col,right=True,link=key)
        self.rule(538)
        self.row(L,566,'卷首 · 从反馈到协作','prelude',TW/2-14,11.8)
        self.row(L+TW/2+14,566,'转折年表','panorama',TW/2-14,11.8)
        for i,(key,title,note) in enumerate(APP):
            y=612+i*32
            self.row(L,y,f'附录 {i+1:02d}　 {title}',key,TW,12.5,'Heading')
            self.text(L+186,y,note,10,'Body',MUTED)
        self.text(L,780,'页码可跳转。概念与资料分开编号，点击原文标题可联网阅读。',10,'Body',MUTED)

    def intro(self):
        self.heading('卷首','READING GUIDE')
        a=self.p.item
        self.title('从反馈到协作',a['title'])
        y=self.analysis(a,175,11.15,18.3,8)
        self.analysis_refs(a,y+3,'prelude')
        self.rule(y+20)
        self.para(L,y+45,'日期取自所引的代表性资料，有些概念提出得更早。分期和主线用于索引，单独标注的接续关系才指向后续工作。实验使用教学设定，不代表产品实测表现。展望均为编者预测。',size=10.8,lead=18,color=MUTED)
        self.text(L,768,'人工智能图谱　→',11,'Medium',GREEN,link=URL+'ai/')
        self.text(R,768,'评测与验证图谱　→',11,'Medium',GREEN,right=True,link=URL+'evals/')

    def panorama(self):
        self.heading('转折年表','100 个转折点　/　13 个时期')
        self.title('同时期的人在解决什么？','圆点里的数是这条主线在该时期入选的转折点数，点击可跳到相应文献页。',URL+'#time/all')
        eras=list(E.values())[:-1]
        x0=L+132
        cell=(R-x0)/13
        for j,e in enumerate(eras):
            x=x0+(j+.5)*cell
            self.text(x+5,181,f'{j+1:02d}',9.2,'Medium',MUTED,right=True,link='era-'+e['id'])
        for i,t in enumerate(T.values()):
            color=tone(t)
            y=210+i*27
            self.rule(y-18)
            self.text(L,y,f"{t['num']:02d}　{t['name']}",10.6,'Medium',color,124,link='track-'+t['id'])
            for j,e in enumerate(eras):
                n=sum(N[p['node']]['era']==e['id'] for p in t['points'])
                x=x0+(j+.5)*cell
                if n:
                    self.circle(x,y-3.6,7.7+min(4,n)*.68,tint(color,.72+.07*min(4,n)))
                    self.text(x+2.7,y,n,9.5,'Medium','#ffffff',right=True)
                    self.link('turns-'+t['id'],x-11,y-16,22,23)
                else:self.circle(x,y-3.6,1.25,RULE)
        self.rule(522)
        for i,e in enumerate(E.values()):
            x=L+(i//7)*(TW/2+8)
            y=553+(i%7)*28
            self.text(x,y,f'{i+1:02d}' if i<13 else '另',9.4,'Medium',RUST)
            self.text(x+22,y,e['range'],9.3,'Body',MUTED,71)
            self.text(x+100,y,e['title'],10.2,'Medium',GREEN,TW/2-110,link='era-'+e['id'])
        self.text(L,776,'各期长度不同。空格表示没有选入转折点，不能据此推断研究停滞。另有 61 项跨期实践。',9.7,'Body',MUTED,TW)

    def track(self):
        t=self.p.item
        self.heading(f"主线 {t['num']:02d}",'TRACK     /     '+t['name'],tone(t))
        self.title(t['name'],t['title'],URL+'#tree/'+t['id'])
        y=self.analysis(t,174,11.4,18.9,6.4)
        y=self.analysis_refs(t,y)
        y=max(480,y+20)
        self.rule(y)
        for j,(k,label) in enumerate([('turns-'+t['id'],'文献年表'),('case-'+t['case'],'决策案例'),('lab-'+t['case'],'动手实验')]):
            self.row(L+j*178,y+25,label,k,137,11.6)
        self.rule(y+41)
        groups=GROUPS[t['id']]
        y+=71
        gap=min(33,(END-y-4)/max(1,ceil(len(groups)/2)-1))
        self.check(gap>=20,'track directory',gap)
        for i,g in enumerate(groups):
            self.row(L+(i%2)*264,y+(i//2)*gap,f"{i+1:02d}　{g['title']}",GID(g),TW-264,11.7)

    def turns(self):
        t=self.p.item
        self.heading('文献转折点　/　'+t['name'],'CHRONOLOGY     /     '+str(len(t['points']))+' 项',tone(t),'track-'+t['id'])
        self.title(t['name']+'的演进','按代表性资料日期排列。点击概念名读短文，点击右侧编号到资料页。',URL+'#time/'+t['id'])
        step=595/len(t['points'])
        self.line(L+67,174,L+67,174+step*(len(t['points'])-1))
        for j,p in enumerate(t['points']):
            n=N[p['node']]
            y=179+j*step
            self.text(L,y,n['date'],10.4,'Medium',MUTED,56,link='era-'+n['era'])
            self.circle(L+67,y-4,3.4,self.col)
            self.text(L+82,y,p['label'],13.3,'Heading',self.col,199,link=NK(n['id']))
            self.text(R-41,y,n['name'],9.3,'Medium',MUTED,175,right=True,link=NK(n['id']))
            ref=n['refs'][0]
            self.text(R,y,f"[{S[ref]['num']:03d}]",9.7,'Medium',self.col,right=True,link=REF(ref))
            self.para(L+82,y+21,p['note'],TW-82,10.8,16.8)
        self.row(L,777,'案例　/　'+t['short'],'case-'+t['case'],TW,11.5)

    def case(self):
        c=self.p.item
        t=next(t for t in T.values() if t['case']==c['id'])
        self.heading('决策案例　/　'+t['name'],'CASE     /     '+t['short'],tone(t),'track-'+t['id'])
        self.text(L,95,c['title'],23,'Heading',INK,TW,link=URL+'#case/'+c['id'])
        y=self.para(L,132,c['brief'],TW,11.6,19.1)
        self.text(L,y+10,'约定',10,'Medium',self.col)
        y=self.para(L+46,y+10,c['condition'],TW-46,10.9,17.5)
        self.text(L,y+18,c['prompt'],14,'Medium',self.col,TW)
        y+=39
        for i,o in enumerate(c['choices']):
            self.rule(y)
            self.text(L,y+21,'ABC'[i],13,'Heading',self.col)
            self.text(L+34,y+21,o['option'],11.5,'Medium',INK,TW-34,link=URL+'#case/'+c['id']+'/'+'abc'[i])
            y=self.para(L+34,y+40,o['result']+o['lesson'],TW-34,10.25,15.7,MUTED)+4
        self.text(L,y+22,'把决定拆成四步',15,'Heading',self.col)
        y+=39
        pitch=(743-y)/4
        self.check(pitch>40,'case steps',pitch)
        for i,s in enumerate(c['steps']):
            offset=y+i*pitch
            self.rule(offset)
            self.text(L,offset+18,f"{i+1:02d}　{s['label']}",10.5,'Medium',self.col,210)
            self.text(R,offset+18,N[s['node']]['name']+'　·　'+str(LOC[NK(s['node'])])+' 页',10,'Medium',self.col,270,True,NK(s['node']))
            self.para(L,offset+35,s['act']+s['signal'],TW,9.6,14.6)
        self.row(L,777,'实验　/　'+LABS[c['id']]['title'],'lab-'+c['id'],TW,11.5)

    def experiment(self):
        c=self.p.item
        t=next(t for t in T.values() if t['case']==c['id'])
        a=LABS[c['id']]
        self.heading('交互实验　/　'+t['name'],'LAB     /     教学模拟',tone(t),'track-'+t['id'])
        self.text(L,95,a['title'],23,'Heading',INK,TW,link=URL+'#lab/'+c['id'])
        self.para(L,129,a['intro'],TW,11,18)
        self.box(L,169,TW,164,PAPER)
        self.c.drawImage(str(TMP/(c['id']+'.png')),L+40,H-333,width=TW-80,height=164,preserveAspectRatio=True)
        self.text(L,357,'上图为起始条件。点击任意一行的名称，可联机复现相应参数。',9.6,'Body',MUTED)
        for i,row in enumerate(a['rows']):
            y=376+66*i
            self.rule(y)
            self.text(L,y+17,row['name'],10.8,'Medium',self.col,151,link=URL+'#lab/'+c['id']+'/'+'-'.join(map(str,row['values'])))
            self.text(R,y+17,row['title'],11.3,'Medium',INK,335,right=True)
            self.text(L,y+36,'　 /　 '.join(k+' '+v for k,v in row['settings']),9.7,'Body',MUTED,TW)
            self.text(L,y+53,'　 /　 '.join(k+' '+v for k,v in row['rows']),9.9,'Medium',INK,TW)
        self.rule(640)
        self.text(L,662,'演算条件',10,'Medium',self.col)
        self.para(L+62,662,a['rule'],TW-62,10.2,16.5)
        self.text(L,742,'人工智能册　/　'+a['companions']['ai']+'　→',10,'Medium',self.col,TW,link=URL+'ai/#'+c['ai'])
        self.text(L,765,'评测册　/　'+a['companions']['evaluation']+'　→',10,'Medium',self.col,TW,link=URL+'evals/#'+c['evaluation'])

    def entry(self,k,y,size=11.5,lead=18.7,pad=5.2):
        n=N[k]
        a=ESSAY(k)
        self.starts[NK(k)]=y+3
        self.rule(y,tint(self.col,.45),.8)
        self.text(L,y+28,NUM[k],12,'Medium',self.col)
        self.text(L+42,y+28,n['name'],17,'Heading',INK,TW-137,link=URL+'#node/'+k)
        self.text(R,y+26,n['date'],9.7,'Medium',MUTED,70,True,'era-'+n['era'])
        self.text(L+42,y+53,a['title'],12.1,'Medium',self.col,TW-43)
        y+=78
        for label,value in [('原理',a['idea']),('例子',a['example']),('机制',n['how']),('边界',n['limit'])]:
            self.text(L,y,label,9.7,'Medium',RUST if label=='边界' else self.col)
            y=self.para(L+42,y,value,TW-42,size,lead,INK if label in ('原理','例子') else MUTED)+pad
        y+=2
        self.text(L,y,'资料',9.3,'Medium',MUTED)
        for j,ref in enumerate(n['refs']):
            self.text(L+42+27*j,y,f"{S[ref]['num']:03d}",9.4,'Medium',self.col,link=REF(ref))
        self.text(R,y,'在线谱系　→',9.5,'Medium',self.col,right=True,link=URL+'#lineage/'+k)
        return y

    def group(self):
        g=self.p.item
        t=TRACK[g['nodes'][0]]
        a=books[g['family']]['groups'][g['index']]
        self.heading(f"{t['num']:02d}　{t['name']}",F[g['family']]['title']+'　/　'+str(len(g['nodes']))+' 篇',tone(t),'track-'+t['id'])
        self.title(g['title'],a['title'],URL+'read/'+g['family']+'.html#'+GID(g))
        if self.p.rows:
            y=self.analysis(a,172,10.6,16.6,5)
            self.analysis_refs(a,y,g['family']+'/'+str(g['index']+1))
            pos=self.entry(self.p.rows[0],max(y+34,415),11.25,18,4.6)
            if pos+35+22*ceil((len(g['nodes'])-1)/2)<END:
                self.rule(pos+16)
                self.mini_index(g['nodes'][1:],pos+38)
        else:
            y=self.analysis(a,179)
            self.analysis_refs(a,y,g['family']+'/'+str(g['index']+1))
            self.node_list(g['nodes'],y+38)

    def node_list(self,keys,y):
        self.text(L,y,'概念',9.7,'Medium',MUTED)
        self.text(R-56,y,'代表日期',9.7,'Medium',MUTED,right=True)
        self.text(R,y,'页码',9.7,'Medium',MUTED,right=True)
        y+=13
        step=min(76,(END-y)/len(keys))
        self.check(step>14,'node list',step)
        for j,k in enumerate(keys):
            n=N[k]
            pos=y+j*step
            if step>21:self.rule(pos)
            baseline=pos+(step*.335 if step>54 else step*.7)
            self.text(L,baseline,NUM[k],9.3,'Medium',self.col)
            self.text(L+43,baseline,n['name'],min(13,step*.65),'Medium',INK,TW-185,link=NK(k))
            self.text(R-56,baseline,n['date'],9.4,'Body',MUTED,66,True,'era-'+n['era'])
            self.text(R,baseline,LOC[NK(k)],10,'Medium',self.col,right=True,link=NK(k))
            if step>54:
                self.para(L+43,baseline+17,n['how'],TW-44,9.65,12.5,MUTED)

    def entries(self):
        g=self.p.item
        t=TRACK[g['nodes'][0]]
        self.heading(f"{t['num']:02d}　{t['name']}",g['title'],tone(t),GID(g))
        y=67
        for k in self.p.rows:
            y=self.entry(k,y,11.4,18.55,5.2)+28
        # Read outwards from each of the two entries in turn. Link the relation
        # as well as the next essay, so the paper map works without a network.
        a,b=self.p.rows
        taken=set(self.p.rows)
        pairs=[]
        for i in range(max(len(ADJ[a]),len(ADJ[b]))):
            for k in [a,b]:
                if i<len(ADJ[k]):
                    n,e=ADJ[k][i]
                    if n not in taken:
                        taken.add(n)
                        pairs.append((k,n,e))
        for k,n,e in pairs[:3]:
            used=40+len(split(e['explain'],TW-24,9.6))*15.5
            if y+used>END:break
            self.box(L,y-5,TW,used-4,tint(self.col,.055))
            self.text(L+12,y+15,NUM[k]+'　/　'+e['type']+' · '+e['relation'],9.8,'Medium',MUTED,192,
                      link='edge-'+e['start']+'-'+e['end'])
            self.text(R-12,y+15,N[n]['name']+'　·　'+str(LOC[NK(n)])+' 页',10.3,'Medium',self.col,258,True,NK(n))
            self.para(L+12,y+35,e['explain'],TW-24,9.6,15.5)
            y+=used+4

    def index(self):
        key=self.p.key
        pos=next(i for i,o in enumerate(APP) if o[0]==key)
        _,name,note=APP[pos]
        self.heading(f"附录 {pos+1:02d}",note)
        introductions={
            'traditional':'沿原有的五类技术查找分支。每个分支都可以回到十二条主线中的具体分组。',
            'history':'沿代表性文献追踪问题如何变化。时期长短不同，仍在使用的通用实践另列。',
            'contrast':'从常见困惑进入对照表，点击第一列跳到这一组的机制、例子和近期进展。',
            'graph':'联系按类型编排。每一条都有两个可跳转的概念，点击右侧关系名可进入在线谱系。'}
        self.title(name,introductions[key])
        if key=='traditional':
            for i,d in enumerate(D.values()):
                y=177+118*i
                self.rule(y)
                self.row(L,y+27,f"{i+1:02d}　{d['name']}",d['id'],TW,15,'Heading',COLORS[d['id']])
                for j,k in enumerate(d['families']):
                    self.row(L+j%2*265,y+53+j//2*21,F[k]['title'],k,TW-265,10.8,'Medium',COLORS[d['id']])
        elif key=='history':
            for i,e in enumerate(E.values()):
                y=180+i*43
                self.rule(y)
                self.text(L,y+25,e['range'],10,'Medium',RUST,94)
                self.row(L+106,y+25,e['title'],'era-'+e['id'],TW-106,13,'Heading')
                self.text(R-56,y+25,str(len(e['nodes']))+' 篇',10,'Body',MUTED,right=True)
        elif key=='contrast':
            for i,r in enumerate(db['routes']):
                y=176+i*61
                self.rule(y)
                self.row(L,y+23,f"{i+1:02d}　{r['title']}",'compare-'+r['id'],TW,14,'Heading')
                self.text(L+36,y+44,r['question'],10.8,'Body',MUTED,TW-55)
        else:
            for i,(kind,note) in enumerate(KINDS.items()):
                y=190+i*100
                self.rule(y)
                total=sum(e['type']==kind for e in db['bridges'])
                self.row(L,y+32,f"{kind}　/　{total} 条",'edges-'+str(i),TW,17,'Heading')
                self.para(L,y+61,note,TW,11,18,MUTED)
            self.para(L,730,'想知道一个概念怎样与另一个发生联系？在联机版选择起点和终点，查看每一步的文字说明。最短阅读路径可能经过不同类型的联系，不代表因果链。',size=11.1,lead=18.8)
            self.text(L,783,'打开技术谱系　→',10,'Medium',GREEN,link=URL+'#lineage/swarm')

    def family(self):
        f=self.p.item
        k=self.p.key
        a=books[k]
        domain=k in D
        self.heading('五类技术索引',f['name'] if domain else D[f['domain']]['name'],COLORS[k if domain else f['domain']],'traditional' if domain else f['domain'])
        self.title(f['name'] if domain else f['title'],a['title'],URL+'read/'+k+'.html')
        y=self.analysis(a,173,11.35,18.1,7)
        self.analysis_refs(a,y,k)
        start=max(515,y+30)
        rows=[(F[j]['title'],j,F[j]['question']) for j in f['families']] if domain else [
            (g['title'],f"group-{k}-{i+1}",g['explain']) for i,g in enumerate(f['groups'])]
        step=min(77,(END-start)/len(rows))
        for i,(label,dest,desc) in enumerate(rows):
            pos=start+i*step
            self.rule(pos)
            self.row(L,pos+step*.43,label,dest,TW,12.8,'Heading')
            self.text(L,pos+step*.85,desc,10.3,'Body',MUTED,TW)
        self.check(step>=37,'tight family',step)

    def collection(self):
        k=self.p.key
        a=books[k]
        o=self.p.item
        era=k.startswith('era-')
        self.heading('年代回看' if era else '概念对照',o.get('range','MECHANISMS'),GREEN if era else RUST,'history' if era else 'contrast')
        self.title(o['title'],a['title'],URL+'read/'+k+'.html')
        y=self.analysis(a,171,11,17.4,6.3)
        self.analysis_refs(a,y,k)
        y=max(y+32,501)
        if era:
            for i,g in enumerate(self.p.rows):
                x=L+i%2*265
                pos=y+i//2*52
                self.line(x,pos,x+TW-265,pos)
                self.row(x,pos+20,g['title'],'group-'+k+'-'+str(i+1),TW-265,11.3)
                self.text(x,pos+39,str(len(g['nodes']))+' 篇概念短文',9.4,'Body',MUTED)
            self.para(L,755,o['limit'],TW,10.2,16.8,MUTED)
        else:
            m=a['matrix']
            widths=[118,190,TW-308]
            for j,label in enumerate(m['head']):
                self.text(L+sum(widths[:j]),y,label,11,'Medium',self.col,widths[j]-5)
            step=min(48,(END-y-12)/len(m['rows']))
            for i,row in enumerate(m['rows']):
                pos=y+13+i*step
                self.rule(pos)
                for j,val in enumerate(row['cells']):
                    x=L+sum(widths[:j])
                    self.para(x,pos+17,val,widths[j]-8,9.75,14.4,self.col if j==0 else INK,'Medium' if not j else 'Body')
                    if not j:self.link('group-'+k+'-'+str(row['section']),x,pos+3,widths[j],step-6)

    def reading(self):
        it=self.p.item
        k,g,i=it['parent'],it['group'],it['i']
        era=k.startswith('era-')
        a=books[k]['groups'][i-1]
        title=E[k[4:]]['title'] if era else next(r['title'] for r in db['routes'] if 'compare-'+r['id']==k)
        self.heading(title,'第 '+str(i)+' 组　/　'+str(len(g['nodes']))+' 篇',GREEN if era else RUST,k)
        self.title(g['title'],a['title'],URL+'read/'+k+'.html#'+self.p.key)
        many=len(g['nodes'])>=10
        y=self.analysis(a,173,10.6 if many else 11.4,16.8 if many else 18.6,6)
        self.analysis_refs(a,y,k+'/'+str(i))
        self.node_list(g['nodes'],y+36)

    def connections(self):
        kind=self.p.item['type']
        self.heading('技术联系　/　'+kind,'READING PATHS',RUST if kind=='接续' else GREEN,'graph')
        self.text(L,76,KINDS[kind],10.7,'Medium',MUTED,TW)
        step=min(75,692/len(self.p.rows))
        for i,e in enumerate(self.p.rows):
            a,b=e['start'],e['end']
            y=95+i*step
            self.starts['edge-'+a+'-'+b]=y+4
            self.rule(y)
            self.text(L,y+18,NUM[a]+'　'+N[a]['name'],10.6,'Medium',tone(TRACK[a]),190,link=NK(a))
            self.text(L+200,y+18,'→' if kind=='接续' else '·',11,'Medium',MUTED)
            self.text(L+220,y+18,NUM[b]+'　'+N[b]['name'],10.6,'Medium',tone(TRACK[b]),187,link=NK(b))
            self.text(R,y+18,e['relation'],9.2,'Medium',MUTED,85,True,URL+'#lineage/'+a+'/'+b)
            self.para(L,y+35,e['explain'],TW,9.85,14.2)

    def references(self):
        rows=self.p.rows
        self.heading('资料索引　/　点击标题打开原文',f"{rows[0]['num']:03d} - {rows[-1]['num']:03d}     /     {len(S)} 份")
        self.text(L,69,'下行右侧回到首次引用的概念或分析。433 - 442 为手册增补。',9.7,'Body',MUTED)
        for j,s in enumerate(rows):
            y=84+j*44
            self.rule(y)
            self.starts[REF(s['id'])]=y+4
            self.text(L,y+16,f"{s['num']:03d}",9.6,'Medium',GREEN)
            parts=split(s['title'],TW-41,9.65,'Medium')
            size=9.65 if len(parts)==1 else 9.05
            parts=split(s['title'],TW-41,size,'Medium')
            self.check(len(parts)<=2,'long reference',s)
            for i,line in enumerate(parts):
                self.text(L+41,y+13+i*12,line,size,'Medium',INK,TW-41,link=s['url'])
            self.text(L+41,y+37,s['site'],8.3,'Body',MUTED,210)
            if s.get('sections'):
                dest=TARGET(s['sections'][0])
                label='手册增补'
            else:
                n=USED[s['id']][0]
                dest=NK(n)
                label=NUM[n]+'　'+N[n]['name']
            self.text(R,y+37,label+'　·　'+str(LOC[dest])+' 页',8.3,'Medium',GREEN,238,True,dest)

if __name__=='__main__':
    staged=TMP/PDF.name
    Volume(staged).draw()
    staged.replace(PDF)
