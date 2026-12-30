// Shared, deterministic HTML for the interactive atlas, the static handbook and the offline edition.
globalThis.modelViews = (db,format='atlas') => {
  const paper=format==='paper',offline=format==='offline',evaluation=db.edition==='evals';
  const index=items=>Object.fromEntries(items.map(item=>[item.id,item]));
  const {domains,chapters,nodes,eras,sources,comparisons,tours,links,lineages,fields=[],crossings=[]}=db;
  const D=index(domains),C=index(chapters),G=index(chapters.flatMap(c=>c.groups)),N=index(nodes),E=index(eras),S=index(sources),X=index(comparisons),T=index(tours);
  const all=[...chapters,...domains,...eras,...comparisons,...tours,...lineages,...fields,...crossings];
  const ax=item=>domains.includes(item)?'tree':chapters.includes(item)?'tree':eras.includes(item)?'time':tours.includes(item)?'tour':lineages.includes(item)?'lineage':fields.includes(item)?'field':crossings.includes(item)?'cross':'compare';
  const escape=str=>String(str??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const fmt=(n,len=2)=>String(n).padStart(len,'0');
  const icon=(name,size=18)=>{
    const parts={search:'<circle cx="10.75" cy="10.75" r="6.75"/><path d="m16 16 5 5"/>',
      home:'<path d="M3.5 10.5 12 3l8.5 7.5V21H15v-7H9v7H3.5Z"/>',
      download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
      left:'<path d="m14.5 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
      cross:'<path d="m5 5 14 14M19 5 5 19"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
      arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',book:'<path d="M12 6c-2.9-2-6-2.4-10-1v14c4-1.4 7.1-1 10 1 2.9-2 6-2.4 10-1V5c-4-1.4-7.1-1-10 1Zm0 0v14"/>',
      down:'<path d="M12 3v18m-7-7 7 7 7-7"/>',up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',jump:'<path d="M5 19 19 5M6 5h13v13"/>',lab:'<path d="M9 3h6M10 3v6l-6 9q-1 3 2 3h12q3 0 2-3l-6-9V3M7 14h10"/>',
      tree:'<path d="M6 4v12q0 3 3 3h11M6 11h14"/><circle cx="6" cy="4" r="1"/>'};
    return `<svg aria-hidden="true" class="icon" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">${parts[name]}</svg>`;
  };
  const libraryHome=`<a class="library-home" href="https://binary-1024.github.io/library/" aria-label="返回书房，人工智能书房" title="返回人工智能书房">${icon('home',16)}返回书房</a>`;
  const go=path=>(paper?(evaluation?'../index.html':'../../ai/'):'')+'#'+path;
  const agentHome=offline?'https://binary-1024.github.io/agent-evolution/':paper?'../../':'../';
  const evaluationDesigns=k=>(globalThis.evalReadings||[]).filter(d=>d.model===k).map(d=>[
    agentHome+'evals/'+(paper?'read/design.html#design-':'#design/')+d.id,'评测设计',d.title]);
  const book=(id='',anchor='')=>offline?('#read/'+(id||'index')+(anchor?'/'+anchor:'')):(paper?'':format==='ai'?'../models/read/':'read/')+(id||'index')+'.html'+(anchor?'#'+anchor:'');
  const chapterOf=g=>chapters.find(c=>c.groups.includes(g));
  const readNode=n=>book(n.chapter,'node-'+n.id);
  const records=(type,id)=>nodes.filter(n=>n[type]===id);
  const forGroup=id=>G[id].nodes.map(k=>N[k]);
  const labelYear=n=>n.year||'跨期';
  const yearRange=e=>e.from===0?'跨期':e.from===e.to?e.from:e.from+'–'+e.to;
  const source=r=>`<a rel="noopener noreferrer" target="_blank" class="source" href="${escape(r.url)}"><small>${fmt(r.num,3)}</small><span>${escape(r.title)} <em>${r.year?r.year+' · ':''}${r.kind} · ${new URL(r.url).hostname.replace(/^www\./,'')}</em></span>${icon('jump',14)}</a>`;
  const sourcesOf=(v,show=false)=>v.refs?.length?
    `<details class="refs"${show?' open':''}><summary>参考资料 <small>${v.refs.length}</small></summary>${v.refs.map(k=>source(S[k])).join('')}</details>`:'';
  const analysis=(v,open=false)=>{
    if(!v.core) return '';
    return `<div class="prose"><p>${escape(v.core)}</p><blockquote><b>举个例子</b>${escape(v.example)}</blockquote>
      <dl class="notes"><dt>进展</dt><dd>${escape(v.now)}</dd>
      <dt>编者判断</dt><dd>${escape(v.view)}</dd>
      <dt>展望 <span>2027–28</span></dt><dd>${escape(v.forecast)}</dd></dl>${sourcesOf(v,open)}</div>`;
  };
  const saveLink=label=>`<button type="button" data-copy="${label}" title="复制链接" aria-label="复制链接">${icon('copy',16)}<span>复制链接</span></button>`;
  const tag=(node,forceRead=false)=>`<a class="tag" href="${paper||forceRead?readNode(node):go('node/'+node.id)}" style="--tone:${D[node.domain].color}">${escape(node.name)}</a>`;
  const tags=(ns,p=false)=>`<div class="tags">${ns.map(n=>tag(n,p)).join('')}</div>`;
  const adjacency=Object.create(null);
  for(const n of nodes) adjacency[n.id]=[];
  const addEdge=(a,b,r,text)=>{
    if(adjacency[a]?.some(e=>e.to===b))return;
    adjacency[a]?.push({to:b,r,text});
  };
  for(const l of links)for(const [a,b] of [[l.start,l.end],[l.end,l.start]])addEdge(a,b,l.relation,l.note);
  function nodeBody(n,standalone=false){
    const c=C[n.chapter],g=G[n.group],d=D[n.domain],bridges=adjacency[n.id];
    const x=comparisons.filter(t=>t.rows.some(r=>r.nodes.includes(n.id)));
    const tracks=tours.filter(t=>t.steps.some(s=>s.node===n.id));
    const labs=(db.labs||[]).filter(l=>l.nodes.includes(n.id));
    const toOther=id=>standalone?readNode(N[id]):go('node/'+id);
    const see=bridges.length?`<div class="bridges"><h5>概念之间</h5>${bridges.map(b=>`<a href="${toOther(b.to)}"><span><small>${b.r}</small>${escape(N[b.to].name)} ${icon('arrow',15)}</span><p>${escape(b.text)}</p></a>`).join('')}</div>`:'';
    let menu=x.map(t=>[go('compare/'+t.id),'对照',t.title]).concat(tracks.map(t=>[go('tour/'+t.id),'路线',t.title]),labs.map(l=>[go('lab/'+l.id),'实验',l.title]));
    for(const v of lineages)for(const row of v.lanes){
      const point=row.points.find(p=>p.node===n.id);
      if(point)menu.push([go('lineage/'+v.id+'/'+point.ref),'谱系',row.title]);
    }
    menu.unshift([go('map/'+n.id),'关联图','从这里找下一条路径']);
    for(const f of fields)if(f.nodes.includes(n.id)){
      const at=f.points.find(p=>p.node===n.id);
      menu.push([standalone?book('fields','field-'+f.id):go('field/'+f.id+(at?'/'+n.id:'')),'领域史',f.title+(at?' · '+at.year:'')]);
    }
    for(const k of crossings)if(k.focus===n.id||k.parts.some(p=>p.node===n.id))menu.push([standalone?book('crossings','cross-'+k.id):go('cross/'+k.id),'交汇案例',k.title]);
    for(const a of n.agents||[])menu.push([agentHome+'#node/'+a.id,'Agent 册',a.name]);
    for(const a of n.models||[])menu.push([agentHome+'ai/#node/'+a.id,'人工智能册',a.name]);
    if(evaluation&&['controls','mutation','meta-eval','confusion','independent','equivalent-mutant','vacuity'].includes(n.id))
      menu.push([go('case/refund/audit'),'动手','判定器体检']);
    if(evaluation&&['paired','flip','paired-drop','regression','mcnemar','denominator'].includes(n.id))
      menu.push([go('work/pairs'),'工作台','逐对检查版本变化']);
    if(evaluation&&['manifest','preregistration','critical','bounds','tipping','release-gate','gating-slice'].includes(n.id))
      menu.push([go('work/plan'),'工作台','按排程核对发布']);
    for(const m of db.methods||[]){
      if(!m.nodes.includes(n.id))continue;
      const event=m.points.find(p=>p.node===n.id);
      const href=standalone?book('methods',event?'event-'+m.id+'-'+event.ref:'method-'+m.id):go('evolution/'+m.id+(event?'/'+event.ref:''));
      menu.push([href,'技术史',m.title+(event?' · '+event.label:'')]);
    }
    for(const l of db.lenses||[])for(const t of l.terms)if(t.nodes.includes(n.id))
      menu.push([standalone?book('lenses','term-'+t.id):go('lens/'+l.id+'/'+t.id),l.title,t.title]);
    for(const d of db.designs||[]){
      const p=d.points.find(p=>p.node===n.id);
      if(p)menu.push([standalone?book('design','design-'+d.id):go('history/'+d.id+'/'+p.ref),'方法史',d.title+' · '+p.label]);
    }
    for(const a of db.cases||[])if(a.links.includes(n.id))menu.push([go('case/'+a.id),'案例',a.title]);
    for(const a of db.benchmarks||[])if(a.node===n.id)menu.push([go('bench/'+a.id),'基准',a.name]);
    if(!evaluation)menu.push(...evaluationDesigns('node/'+n.id));
    if(!evaluation)for(const a of globalThis.evalLinks?.models?.[n.id]||[])menu.push([agentHome+'evals/'+(paper?'read/'+a.chapter+'.html#node-':'#node/')+a.id,'评测册',a.name]);
    return `<article style="--tone:${d.color}" class="essay" id="${standalone?'node-':'drawer-'}${n.id}">
      <div class="kicker"><a href="${go('time/'+n.era)}">${n.year?'文献锚点 '+n.year:'跨期概念'}</a><i></i>№ ${fmt(n.num,3)}
        ${standalone?saveLink('node-'+n.id):''}</div>
      ${standalone?`<h4>${escape(n.name)}</h4>`:`<h2 id="essay-title">${escape(n.name)}</h2>`}
      <div class="aliases">${escape(n.alias)}</div><p class="problem">${escape(n.question)}</p>
      <div class="prose"><p>${escape(n.core)}</p><blockquote><b>举个例子</b>${escape(n.example)}</blockquote><p class="limit"><b>边界</b>${escape(n.limit)}</p>${sourcesOf(n,!standalone)}</div>
      ${standalone&&see?`<details class="details-see"><summary>概念之间 · ${bridges.length}</summary>${see}</details>`:see}
      ${menu.length?`<div class="crossrefs">${menu.map(([href,type,title])=>`<a href="${href}"><b>${type}</b>${escape(title)} ${icon('arrow',14)}</a>`).join('')}</div>`:''}${standalone?'':`
      <div class="continuation"><a class="primary" href="${readNode(n)}">${icon('book',17)} 连读本章</a><a class="inline" href="${go('tree/'+c.id)}">${escape(c.title)} ${icon('arrow',15)}</a></div>
      <div class="others"><h5>同组 · ${escape(g.title)}</h5>${tags(forGroup(g.id).filter(l=>l!==n))}</div>`}
    </article>`;
  }
  const paperChapter=(c)=>{
    const d=D[c.domain],prev=chapters[c.num-2],next=chapters[c.num];
    return `<div class="reader-grid" style="--tone:${d.color}">
      <aside><nav class="toc"><a class="back" href="${book()}">${icon('back',16)} 手册总目录</a>
        <a class="toc-title" href="${book(c.id)}">${fmt(c.num)}　${c.title}</a>
        ${c.groups.map((g,i)=>`<a class="toc-sub" href="${book(c.id,'part-'+g.id)}">${i+1}　${g.title}</a>${g.nodes.map(k=>`<a class="toc-node" href="${readNode(N[k])}">${N[k].name}</a>`).join('')}`).join('')}
        <a class="back light" href="${go('tree/'+c.id)}">${icon('tree',16)} 在技术树中查看</a>
      </nav></aside>
      <section class="paper">
        <div class="kicker">第 ${fmt(c.num)} 章　<i></i> <a href="${book('','domain-'+d.id)}">${d.title}</a>${saveLink('')}</div>
        <h1>${escape(c.title)}</h1><p class="problem">${escape(c.question)}</p>
        ${analysis(c)}
        ${c.groups.map((g,i)=>`<section id="part-${g.id}" class="part">
          <div class="kicker">${fmt(c.num)} / ${fmt(i+1)}　专题分析 ${saveLink('part-'+g.id)}</div>
          <h2>${escape(g.title)}</h2><p class="problem">${escape(g.question)}</p>${analysis(g)}
          ${tags(forGroup(g.id),true)}${forGroup(g.id).map(n=>nodeBody(n,true)).join('')}
        </section>`).join('')}
        <nav class="pager"><a href="${book(prev?.id)}">${icon('left')} ${prev?.title||'总目录'}</a><a href="${book(next?.id)}">${next?.title||'总目录'} ${icon('right')}</a></nav>
      </section></div>`;
  };
  const indexPaper=()=>`<div class="reader-grid"><aside><nav class="toc">
    <a href="${go(evaluation?'evolution':'field')}" class="back">${icon('back',16)} 回到图谱</a>
${evaluation?`    <a class="toc-sub" href="${book('methods')}">技术演进　/　${db.methods.length}</a><a class="toc-sub" href="${book('lenses')}">五个视角　/　${db.lenses.length}</a><a class="toc-sub" href="${book('design')}">实践附录　/　场景设计</a>`:`    <a class="toc-sub" href="${book('fields')}">领域史　/　${fields.length}</a><a class="toc-sub" href="${book('crossings')}">交汇案例　/　${crossings.length}</a>`}
    ${domains.map(d=>`<a class="toc-sub" style="--tone:${d.color}" href="${book('','domain-'+d.id)}">${fmt(d.num)}　${d.title}</a>`).join('')}
    <a class="toc-sub" href="${go('sources')}">资料索引</a>
    </nav></aside><section class="paper paper-index">
    <div class="kicker">${evaluation?'EVAL':'AI'} ATLAS　<i></i>　研读手册</div>
    <h1>${evaluation?'Agent 评测演进图谱':'人工智能演进图谱'}</h1><p class="lead">${evaluation?'从评测技术的演进与五个视角出发':'从一次递杯开始'}，沿 ${chapters.length} 章读懂 ${nodes.length} 个概念。每篇短文都保留例子、边界和查阅原文的入口。</p>
    <div class="crossrefs">${evaluation?`<a href="${book('methods')}"><b>技术演进</b>${db.methods.length} 条技术史与文献转折 ${icon('arrow',14)}</a><a href="${book('lenses')}"><b>五个视角</b>对象、维度、内容、方法与难点 ${icon('arrow',14)}</a><a href="${go('time')}"><b>演进年表</b>查找各时期的评测方法 ${icon('arrow',14)}</a><a href="${agentHome}models/read/index.html"><b>配套分册</b>人工智能研读手册 ${icon('jump',14)}</a>`:`<a href="${book('fields')}"><b>领域史</b>${fields.length} 个领域与 ${fields.reduce((n,f)=>n+f.points.length,0)} 个转折 ${icon('arrow',14)}</a><a href="${book('crossings','cross-cup')}"><b>交汇案例</b>把红杯递给我 ${icon('arrow',14)}</a><a href="${agentHome}evals/read/index.html"><b>配套分册</b>Agent 评测演进图谱 ${icon('jump',14)}</a>`}<a href="${agentHome}read/index.html"><b>配套分册</b>Agent 研读手册 ${icon('jump',14)}</a>${tours.slice(0,4).map(t=>`<a href="${go('tour/'+t.id)}"><b>路线</b>${escape(t.title)} ${icon('arrow',14)}</a>`).join('')}</div>
    ${domains.map(d=>`<section class="part" id="domain-${d.id}" style="--tone:${d.color}"><div class="kicker">第 ${fmt(d.num)} 卷　<i></i> ${d.en} ${saveLink('domain-'+d.id)}</div><h2>${d.title}</h2><p class="problem">${d.question}</p>
    ${analysis(d)}
    <nav class="chapter-list">${chapters.filter(c=>c.domain===d.id).map(c=>`<a href="${book(c.id)}"><small>${fmt(c.num)}</small><div><strong>${c.title}</strong><p>${c.question}</p></div>${icon('arrow')}</a>`).join('')}</nav></section>`).join('')}</section></div>`;
  const ui={D,C,G,N,E,S,X,T,escape,fmt,icon,libraryHome,go,book,readNode,records,forGroup,chapterOf,yearRange,labelYear,source,sourcesOf,analysis,tag,tags,nodeBody,paperChapter,indexPaper,adjacency,ax,all,saveLink,evaluationDesigns};
  return ui;
};
