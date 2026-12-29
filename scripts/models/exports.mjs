const homepage='https://binary-1024.github.io/agent-evolution/models/';
const agents=new URL('../',homepage).href;
const url=key=>homepage+'#'+key;
const intro='本册按问题归类，分支可以交叉。监督学习和强化学习按反馈信号区分，深度学习关注表示怎样学来，一个深度网络可以同时出现在多种学习方法里。';
const dates='年份采用代表论文、版本或发布的公开时间。通用知识和持续演进的实践标为“跨期”。不同版本可能更早或更晚，年份不主张发明优先权。产品细节以发布方在特定配置下的披露为限。';
const forecast='“进展”依据公开资料。“编者判断”说明取舍。“展望”提出 2027 至 2028 年可以检验的条件。数字算例用于教学。';
const sortYear=ns=>ns.slice().sort((a,b)=>a.year-b.year||a.num-b.num);
const outlineYear=(n)=>n.year||'跨期';
const md=value=>String(value).replace(/([\\\[\]*_`|])/g,'\\$1').replaceAll('<','&lt;').replaceAll('>','&gt;');
const li=(s,anchor)=>`[${md(s)}](${anchor})`;
const row=cols=>'| '+cols.join(' | ')+' |';
const anchor=id=>`<a id="${id}"></a>`;

export function markdown(db){
  const {N,S,fmt,yearRange,adjacency}=globalThis.modelViews(db);
  const lines=[];
  const add=(...text)=>lines.push(...text,'');
  const title=(level,id,text)=>add(anchor(id),'','#'.repeat(level)+' '+md(text));
  const linkNode=id=>li(N[id].name,'#node-'+id);
  const refs=o=>add('**资料**　'+o.refs.map(k=>li(fmt(S[k].num,3),'#ref-'+k)).join(' · '));
  const analysis=o=>{
    add('**'+md(o.question)+'**');add(md(o.core));add('> **例子**　'+md(o.example));
    add('**进展**　'+md(o.now));add('**编者判断**　'+md(o.view));add('**展望　2027–28**　'+md(o.forecast));refs(o);
  };
  const index=(arr,type)=>add(arr.map(o=>li(o.title,'#'+type+'-'+o.id)).join('　·　'));
  add('# 大模型演进图谱');
  add(`Model Atlas　/　${db.asOf}　·　${db.domains.length} 卷　·　${db.chapters.length} 章　·　${db.nodes.length} 个概念　·　${db.sources.length} 份资料`);
  add(li('交互图谱',homepage)+'　·　'+li('第一次读大模型','#tour-start')+'　·　'+li('从一个模型到蜂群','#tour-swarm-guide')+'　·　'+li('配套 Agent 演进树',agents));
  add(intro);add(dates);add(forecast);
  title(2,'contents','全书目录');
  db.domains.forEach(d=>{
    add('**'+li(fmt(d.num)+'　'+d.title,'#volume-'+d.id)+'**　'+md(d.question));
    add(db.chapters.filter(c=>c.domain===d.id).map(c=>li(fmt(c.num)+' '+c.title,'#chapter-'+c.id)).join('　·　'));
  });
  add(['time 年代演进','tour 问题路线','compare 概念对照','lab 动手实验','lineage 模型谱系','map 概念关系','sources 资料索引'].map(s=>s.split(' ')).map(([id,text])=>li(text,'#'+id)).join('　·　'));
  for(const d of db.domains){
    title(2,'volume-'+d.id,'卷 '+fmt(d.num)+'　'+d.title+' · '+d.en);
    analysis(d);
    for(const c of db.chapters.filter(c=>c.domain===d.id)){
      title(3,'chapter-'+c.id,fmt(c.num)+'　'+c.title);
      analysis(c);index(c.groups,'part');
      for(const [i,g] of c.groups.entries()){
        title(4,'part-'+g.id,fmt(c.num)+'.'+fmt(i+1)+'　'+g.title);
        analysis(g);
        add(g.nodes.map(linkNode).join('　·　'));
        for(const k of g.nodes){
          const n=N[k];
          title(5,'node-'+n.id,'№ '+fmt(n.num,3)+'　'+n.name);
          add('**'+outlineYear(n)+'**　·　'+md(n.alias)+'　·　'+li('在线阅读',url('node/'+k)));
          add('**'+md(n.question)+'**');add(md(n.core));add('> **例子**　'+md(n.example));
          add('**边界**　'+md(n.limit));refs(n);
          add('**关联**　'+adjacency[k].map(e=>linkNode(e.to)).join(' · '));
          const resources=[...db.tours.filter(t=>t.steps.some(s=>s.node===k)).map(t=>li(t.title,'#tour-'+t.id)),
            ...db.comparisons.filter(x=>x.rows.some(r=>r.nodes.includes(k))).map(x=>li(x.title,'#compare-'+x.id)),
            ...db.labs.filter(l=>l.nodes.includes(k)).map(l=>li(l.title,'#lab-'+l.id)),
            ...db.lineages.flatMap(v=>v.lanes.filter(l=>l.points.some(p=>p.node===k)).map(l=>li('谱系 · '+l.title,'#lane-'+l.id)))];
          if(resources.length)add('**延伸**　'+resources.join(' · '));
          if(n.agents)add('**Agent 册**　'+n.agents.map(a=>li(a.name,agents+'#node/'+a.id)).join(' · '));
        }
      }
      add(li('返回总目录','#contents'));
    }
  }
  title(2,'time','年代演进');
  index(db.eras,'time');
  for(const e of db.eras){
    title(3,'time-'+e.id,yearRange(e)+'　'+e.title);analysis(e);
    const ns=sortYear(db.nodes.filter(n=>n.era===e.id));
    for(const year of new Set(ns.map(n=>n.year))){
      add('**'+(year||'跨期')+'**　'+ns.filter(n=>n.year===year).map(n=>linkNode(n.id)).join(' · '));
    }
  }
  title(2,'tour','问题路线'); index(db.tours,'tour');
  for(const t of db.tours){
    title(3,'tour-'+t.id,t.title);analysis(t);
    add(...t.steps.map(({node,relation,note},i)=>`${i+1}. ${linkNode(node)}　**${md(relation)}**　${md(note)}`));
  }
  title(2,'compare','概念对照');index(db.comparisons,'compare');
  for(const t of db.comparisons){
    title(3,'compare-'+t.id,t.title);analysis(t);
    add(row(t.columns.map(md)),row(t.columns.map(()=>'---')),...t.rows.map(r=>row([md(r.title)+'　'+r.nodes.map(linkNode).join(' · '),...r.values.map(md)])));
  }
  title(2,'lab','动手实验');index(db.labs,'lab');
  for(const l of db.labs){
    title(3,'lab-'+l.id,l.title);
    add('**'+md(l.question)+'**');add(md(l.notes));
    for(const [sample,name] of [[l.initial,'初始'],[l.trial,'对照']]){
      add('**'+name+'条件**　'+sample.inputs.map(([k,v])=>md(k+' '+v)).join('　·　'));
      add('```text',...sample.formula,'```');
      add('**'+name+'结果**　'+sample.metrics.map(([k,v])=>md(k+' '+v)).join('　·　'));
    }
    add('> **对照解读**　'+md(l.observation));
    add('**边界**　'+md(l.limit));
    add([li('在线动手计算',url('lab/'+l.id)),...l.nodes.map(linkNode)].join('　·　'));
  }
  title(2,'lineage','模型谱系');
  add('每条线围绕一组可比较的问题或一个系列组织。年份取自代表资料，同一条线不能据以推断权重的继承关系。点击正文回看概念，点击编号查阅出处。');
  index(db.lineages,'lineage');
  for(const v of db.lineages){
    title(3,'lineage-'+v.id,v.title);analysis(v);index(v.lanes,'lane');
    for(const l of v.lanes){
      title(4,'lane-'+l.id,l.title);
      add('**'+md(l.question)+'**');
      add(row(['年份','工作或版本','技术变化','正文','资料']),row(Array(5).fill('---')),
        ...l.points.map(p=>row([p.year,li(p.name,url('lineage/'+v.id+'/'+p.ref)),md(p.note),linkNode(p.node),li(fmt(S[p.ref].num,3),'#ref-'+p.ref)])));
    }
    add(li('返回模型谱系','#lineage')+'　·　'+li('返回总目录','#contents'));
  }
  title(2,'map','概念关系');
  add('每条关系只列一次，可以沿两端双向查阅。连线可能表示应用、对照或共用机制，不能直接用来判断年代和因果。');
  for(const c of db.chapters){
    title(3,'map-'+c.id,fmt(c.num)+'　'+c.title);
    const edges=db.links.filter(l=>N[l.start].chapter===c.id).sort((a,b)=>N[a.start].num-N[b.start].num);
    for(const l of edges)add(`${linkNode(l.start)}　**${md(l.relation)}**　${linkNode(l.end)}`,'',md(l.note));
  }
  title(2,'sources','资料索引');
  for(const s of db.sources)add(anchor('ref-'+s.id)+' **'+fmt(s.num,3)+'**　'+li(s.title,'<'+s.url+'>')+'　·　'+[s.year,s.kind,new URL(s.url).hostname].filter(Boolean).join(' · '));
  add(li('返回总目录','#contents'));
  return lines.join('\n');
}
export function opml(db,chronological=false){
  const {N,C,S,G,D,escape,fmt,yearRange}=globalThis.modelViews(db);
  const title='大模型演进图谱 · '+(chronological?'年代树':'技术树');
  const source=o=>o.refs.map(id=>{
    const s=S[id];
    return fmt(s.num,3)+'　'+s.title+(s.year?' ('+s.year+')':'')+'\n'+s.url;
  }).join('\n');
  const note=o=>[o.question,o.core,'举例　'+o.example,...(o.now?['进展　'+o.now,'编者判断　'+o.view,'展望 2027–28　'+o.forecast]:['边界　'+o.limit]),source(o)].join('\n\n');
  const attr=s=>escape(s).replaceAll('\n','&#10;');
  const outline=(text,id,href,notes,children=[])=>({text,id,href,notes,children});
  const leaf=n=>outline(`${fmt(n.num,3)}　${n.name} · ${outlineYear(n)}`,'node-'+n.id,url('node/'+n.id),
    [n.alias,D[n.domain].title+' / '+C[n.chapter].title+' / '+G[n.group].title,note(n)].join('\n\n'));
  const tree=()=>db.domains.map(d=>outline(fmt(d.num)+'　'+d.title,'volume-'+d.id,url('tree/'+d.id),note(d),
    db.chapters.filter(c=>c.domain===d.id).map(c=>outline(fmt(c.num)+'　'+c.title,'chapter-'+c.id,url('tree/'+c.id),note(c),
      c.groups.map(g=>outline(g.title,'part-'+g.id,homepage+'read/'+c.id+'.html#part-'+g.id,note(g),g.nodes.map(id=>leaf(N[id]))))
    ))
  ));
  const time=()=>db.eras.map(e=>{
    const ns=sortYear(db.nodes.filter(n=>n.era===e.id));
    const sections=e.from?[...new Set(ns.map(n=>n.year))].map(y=>[String(y),ns.filter(n=>n.year===y)]):db.domains.map(d=>[d.title,ns.filter(n=>n.domain===d.id)]).filter(([,v])=>v.length);
    return outline(yearRange(e)+'　'+e.title,'time-'+e.id,url('time/'+e.id),note(e),
      sections.map(([k,items],i)=>outline(k,'bin-'+e.id+'-'+i,url('time/'+e.id),items.length+' 个概念',items.map(leaf))));
  });
  function xml(item,level){
    const pad='  '.repeat(level);
    const open=pad+`<outline text="${attr(item.text)}" id="${item.id}" type="link" url="${attr(item.href)}" _note="${attr(item.notes)}"`;
    return item.children.length?open+'>\n'+item.children.map(c=>xml(c,level+1)).join('\n')+'\n'+pad+'</outline>':open+'/>';
  }
  const root=outline(title,'model-atlas',homepage,[db.asOf,intro,dates,forecast].join('\n\n'),chronological?time():tree());
  return `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head><title>${title}</title><dateModified>${new Date(db.asOf+'T00:00:00Z').toUTCString()}</dateModified></head>
  <body>
${xml(root,2)}
  </body>
</opml>
`;
}
