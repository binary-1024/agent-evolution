"""Two high-resolution maps with the same folios as the book."""
from functools import lru_cache
from itertools import combinations
from math import ceil
from PIL import Image, ImageDraw, ImageFont, PngImagePlugin
from production import ROOT,TMP,TITLE,PAPER,INK,GREEN,RUST,MUTED,RULE,db,N,T,NUM,TRACK,E,GROUPS,URL,glyphs,tone,clean,prepare

W, M, TOP, FOOT = 4180, 135, 870, 171
R = W-M
TURN = {p['node'] for t in T.values() for p in t['points']}

@lru_cache(None)
def font(role,size):
    return ImageFont.truetype(str(TMP/(role+'.ttf')),size,layout_engine=ImageFont.Layout.BASIC)

class Poster:
    def __init__(self,name,subtitle,ordinal,height):
        self.image=Image.new('RGB',(W,height),PAPER)
        self.pen=ImageDraw.Draw(self.image)
        self.seen=[]
        self.min=200
        self.name=name
        self.text(M,111,'Agent Atlas     /     '+TITLE,44,GREEN,'Heading')
        self.text(R,111,ordinal+'    /    1943 - 2026',39,RUST,'Medium',right=True)
        self.rule(M,151,R,151,RULE,3)
        self.text(M,346,name,121,GREEN,'Heading')
        self.text(M,463,subtitle,42,INK,w=2050)
        for i,(total,unit) in enumerate([(12,'条主线'),(426,'篇短文'),(554,'条联系'),(494,'份资料')]):
            x=M+i*433
            self.rule(x,562,x+386,562)
            self.text(x,683,str(total),80,GREEN,'Heading')
            self.text(x,759,unit,34,MUTED)
        with Image.open(TMP/'tree.png') as im:
            im=im.convert('RGBA')
            im.thumbnail((1740,700),Image.Resampling.LANCZOS)
            self.image.paste(im,(R-im.width-32,155),im)
        y=height-FOOT
        self.rule(M,y,R,y,RULE,3)
        self.text(M,y+97,URL,37,GREEN,'Medium')
        self.text(R,y+97,'资料截至 '+db['date']+'　 ·　 三位编号与图册概念编号一致',34,MUTED,right=True)

    def text(self,x,y,s,size=33,color=INK,role='Body',w=None,right=False):
        s=clean(s)
        missing={c for c in s if ord(c) not in glyphs(role)}
        if missing:raise ValueError((s,missing))
        while w and font(role,size).getlength(s)>w:size-=1
        assert size>=24,(s,size,w)
        self.min=min(self.min,size)
        anchor='rs' if right else 'ls'
        f=font(role,size)
        box=self.pen.textbbox((x,y),s,font=f,anchor=anchor)
        assert box[0]>=0 and box[2]<=W and box[1]>=0 and box[3]<self.image.height,box
        self.pen.text((x,y),s,font=f,anchor=anchor,fill=color)
        return f.getlength(s)

    def rule(self,x,y,u,v,c=RULE,size=2):
        self.pen.line((x,y,u,v),c,size)

    def dot(self,x,y,r,c,filled=True):
        self.pen.ellipse((x-r,y-r,x+r,y+r),fill=c if filled else PAPER,outline=c,width=3)

    def entry(self,k,x,y,w,timeline=False):
        self.seen.append(k)
        color=tone(TRACK[k])
        self.dot(x,y-11,7,color,k in TURN)
        self.text(x+22,y,NUM[k],25,color,'Medium')
        n=N[k]
        if timeline:
            if n['date']!='跨期':self.text(x+98,y,n['date'],26,MUTED)
            self.text(x+(235 if n['date']!='跨期' else 100),y,n['name'],32,INK,w=w-240)
        else:
            self.text(x+103,y,n['name'],32,INK,w=w-260)
            self.text(x+w,y,n['date'],26,MUTED,right=True)

    def finish(self,file):
        assert sorted(self.seen)==sorted(N)
        info=PngImagePlugin.PngInfo()
        info.add_itxt('Title',TITLE+' · '+self.name)
        info.add_itxt('Description',URL+' · '+db['date']+' · 426 篇')
        info.add_itxt('Coverage',' '.join(self.seen))
        self.image.save(ROOT/file,pnginfo=info,dpi=(180,180),compress_level=8)
        print(file,self.image.size,'426 leaves · minimum font',self.min)
        self.image.close()

def depth(group):
    return 85+60*len(group['nodes'])

def columns(groups):
    options=[]
    for breaks in combinations(range(1,len(groups)),min(4,len(groups))-1):
        cells=[groups[i:j] for i,j in zip((0,)+breaks,breaks+(len(groups),))]
        heights=[sum(map(depth,cell)) for cell in cells]
        options.append(((max(heights),max(heights)-min(heights)),cells))
    return min(options,key=lambda o:o[0])

def make_tree():
    chunks=[(t,*columns(GROUPS[t['id']])) for t in T.values()]
    height=TOP+sum(217+sizes[0] for _,sizes,_ in chunks)+FOOT
    p=Poster('十二条主线的技术树','沿分组向下读。实心点标记入选年表的转折，右侧日期取自代表性资料。','01     /     TRACKS',height)
    top=TOP
    for t,(depths,_),cells in chunks:
        col=tone(t)
        p.rule(M,top,R,top,RULE,3)
        p.rule(M,top,M+126,top,col,8)
        p.text(M,top+84,f"{t['num']:02d}",59,col,'Heading')
        length=p.text(M+129,top+84,t['name'],63,col,'Heading')
        p.text(M+228+length,top+84,t['title'],43,INK,'Medium')
        groups=GROUPS[t['id']]
        p.text(R,top+83,f"{len(groups)} 组　/　{NUM[groups[0]['nodes'][0]]} - {NUM[groups[-1]['nodes'][-1]]}",36,col,'Medium',right=True)
        step=(R-M+48)/len(cells)
        p.rule(M+17,top+113,M+17,top+144,col,3)
        p.rule(M+17,top+144,M+17+step*(len(cells)-1),top+144,col,3)
        for i,cell in enumerate(cells):
            y=top+144
            x=M+17+i*step
            for group in cell:
                p.rule(x,y,x,y+70,col)
                y+=85
                p.dot(x,y-14,10,col)
                p.text(x+29,y,group['title'],39,col,'Heading',step-110)
                last=y+60*len(group['nodes'])
                p.rule(x,y-2,x,last-11,RULE,3)
                for k in group['nodes']:
                    y+=60
                    p.rule(x,y-11,x+31,y-11)
                    p.entry(k,x+31,y,step-96)
        top+=217+depths
    p.finish('agent-evolution.png')

def make_timeline():
    def height(e):return max(353,ceil(len(e['nodes'])/4)*61+91)
    total=TOP+sum(map(height,E.values()))+FOOT
    p=Poster('年代演进树','按日期逐列向下读。实心点标记 100 个转折，通用概念与工程实践单列。','02     /     CHRONOLOGY',total)
    top=TOP
    p.rule(M+12,top,M+12,total-FOOT-height(E['shared'])+59,GREEN,3)
    for e in E.values():
        rows=ceil(len(e['nodes'])/4)
        color=RUST if e['id']=='shared' else GREEN
        p.rule(M+57,top,R,top,RULE,3)
        p.dot(M+12,top+59,14,color)
        p.text(M+57,top+82,e['range'],55,color,'Heading')
        p.text(M+57,top+160,e['title'],43,INK,'Heading',609)
        p.text(M+57,top+224,str(len(e['nodes']))+' 篇　 /　'+str(sum(k in TURN for k in e['nodes']))+' 个转折',33,MUTED)
        start=M+754
        w=(R-start+40)/4
        for j,k in enumerate(sorted(e['nodes'],key=lambda k:(N[k]['date'],NUM[k]))):
            i,r=divmod(j,rows)
            p.entry(k,start+i*w,top+74+r*61,w-40,True)
        top+=height(e)
    p.finish('agent-evolution-timeline.png')

if __name__=='__main__':
    prepare()
    make_tree()
    make_timeline()
