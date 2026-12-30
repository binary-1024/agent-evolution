(async()=>{
  'use strict';
  const $=(sel,root=document)=>root.querySelector(sel);
  const $$=(sel,root=document)=>[...root.querySelectorAll(sel)];
  const edition=document.body.dataset.edition, offline=edition==='offline';
  const library=document.body.dataset.root||'';
  const root=$('#content'),intro=$('#intro'),drawer=$('#drawer'),find=$('#search'),query=$('input',find),download=$('#downloads');
  let db;
  try{
    db=offline?JSON.parse($('#offline-db').textContent):await (await fetch(library+'data/atlas.json?v='+document.body.dataset.version)).json();
  }catch{
    $('.loading p').textContent='图谱数据暂未载入。可先打开静态手册，或下载离线版后使用。';return;
  }
  const {domains,chapters,nodes,eras,sources,comparisons,tours}=db;
  const ui=globalThis.modelViews(db,edition);
  const {D,C,G,N,E,S,X,T,escape:h,fmt,icon,go,book,readNode,records,forGroup,yearRange,labelYear,source,analysis,tags,nodeBody,paperChapter,indexPaper,ax,all,saveLink}=ui;
  const graph=globalThis.modelGraph(db,ui);
  const families=globalThis.modelLineage?.(db,ui)??{points:[]};
  const extension=globalThis.atlasExtension?.(db,ui,offline);
  const homeURL=extension?.url||'https://binary-1024.github.io/agent-evolution/ai/';
  const defaultTab=extension?.defaultTab||'tree',initialHash='#'+defaultTab;
  const bookURL=db.fields?new URL('../models/',homeURL).href:homeURL;
  const extras=new Map((extension?.pages||[]).map(page=>[page.id,page]));
  const labs=db.labs;
  const current=()=>(location.hash.slice(1)||defaultTab).split('/');
  const has=(obj,key)=>Object.hasOwn(obj,key);
  const sourcePages=new Map(sources.map(s=>[s.id,[]]));
  const usesFor=(item,href)=>item.refs?.forEach(key=>sourcePages.get(key).push({title:item.name||item.title,href}));
  for(const n of nodes)usesFor(n,go('node/'+n.id));
  for(const item of all)usesFor(item,go(ax(item)+'/'+item.id));
  for(const item of families.points)sourcePages.get(item.ref).push({title:'谱系 · '+item.lane.title+' / '+item.name,href:go(item.path)});
  for(const c of chapters)for(const g of c.groups)usesFor(g,book(c.id,'part-'+g.id));
  for(const item of extension?.references||[])usesFor(item,item.href);
  const totals=id=>records('domain',id).length;
  const color=v=>D[v.domain||v.id]?.color||'var(--blue)';
  const count=n=>`<small>${n}</small>`;
  const arrow=icon('arrow',16);
  const label=(text,rest='')=>`<div class="kicker">${text}${rest?'<i></i>'+rest:''}</div>`;
  const header=(badge,title,lead='',actions='')=>`<div class="heading"><div>${badge?label(badge):''}<h2>${h(title)}</h2>${lead?`<p>${h(lead)}</p>`:''}</div>${actions}</div>`;
  const readButton=(id,at='',text='研读本章')=>`<a class="button" href="${book(id,at)}">${icon('book',16)} ${text}</a>`;
  const learnMore=(v,opening='展开分析与展望',isOpen=false)=>v.core?`<details class="expansion" ${isOpen?'open':''}><summary>${opening}</summary>${analysis(v)}</details>`:'';
  const tile=(n,wide=false)=>`<a href="#node/${n.id}" class="twig${wide?' wide':''}" style="--tone:${color(n)}"><div><i></i><span>${h(n.name)}</span><time>${labelYear(n)}</time></div>${wide?`<p>${h(n.question)}</p>`:''}</a>`;
  const tiles=(ns,wide=false)=>`<div class="twigs">${ns.map(n=>tile(n,wide)).join('')}</div>`;
  const railLink=(href,text,n,active,style='',leading='',klass='')=>`<a class="rail-link ${klass}" href="${href}" ${active?'aria-current="page"':''} style="${style}">${leading}<span>${text}</span>${n!==''?count(n):''}</a>`;
  const rail=(heading,links,foot='')=>`<aside class="rail"><div class="rail-inner"><h2>${heading}</h2><nav>${links}</nav>${foot}</div></aside>`;
  const treeRail=id=>rail('技术分支',
    railLink('#tree','全景索引',nodes.length,!id,'',icon('tree',17))+
    domains.map(d=>{
      const active=d.id===id||C[id]?.domain===d.id,style='--tone:'+d.color;
      const sub=active?chapters.filter(c=>c.domain===d.id).map(c=>railLink('#tree/'+c.id,c.title,'',id===c.id,style,'','sub')).join(''):'';
      return railLink('#tree/'+d.id,d.title,totals(d.id),d.id===id,style,`<b>${fmt(d.num)}</b>`)+sub;
    }).join('')+railLink('#tree/all','全部概念',nodes.length,id==='all','',icon('book',16),'last'),
    `<p class="rail-foot"><a href="#about">如何读这张图 ${arrow}</a></p>`);
  const pager=(arr,item,route)=> {
    const i=arr.indexOf(item),prev=arr[i-1],next=arr[i+1];
    return `<nav class="pager">${prev?`<a href="#${route}/${prev.id}">${icon('left',15)} ${h(prev.title)}</a>`:'<a href="#tree">'+icon('back',15)+' 全景索引</a>'}${next?`<a href="#${route}/${next.id}">${h(next.title)} ${icon('right',15)}</a>`:'<a href="#tree">全景索引 '+arrow+'</a>'}</nav>`;
  };
  const track=(d,cs)=>`<section class="tree-row" style="--tone:${d.color}">
    <a class="tree-title" href="#tree/${d.id}"><b>${fmt(d.num)}</b><h3>${d.title}</h3>${count(totals(d.id)+' 个概念')}${arrow}</a>
    <p>${d.question}</p>
    <div class="limbs">${cs.map(c=>`<a href="#tree/${c.id}">${c.title}</a>`).join('')}</div></section>`;
  const chunk=(g,c,wide)=>`<section class="cluster" id="part-${g.id}">
     <div class="cluster-head"><h4>${g.title}</h4>${count(g.nodes.length)}
     <a href="${book(c.id,'part-'+g.id)}">专题分析 ${arrow}</a></div>
     ${wide?`<p>${g.question}${g.core}</p>`:''}${tiles(forGroup(g.id),wide)}</section>`;
  const expandAll=()=>`<button class="button" data-action="unfold">${icon('tree',16)}<span>全部展开</span></button>`;
  const folded=(c,full=false)=>`<details class="subtree" style="--tone:${color(c)}" ${full?'open':''}>
      <summary><span>${fmt(c.num)}</span><strong>${c.title}</strong>${count(records('chapter',c.id).length+' 个概念')}</summary>
      <div class="subtree-desc">${c.question}<a href="#tree/${c.id}">展开本章 ${arrow}</a></div>
      ${c.groups.map(g=>chunk(g,c,false)).join('')}</details>`;
  function tree(id){
    const compact=id==='all';
    if(has(C,id)){
      const c=C[id],d=D[c.domain];
      return [treeRail(id),`<div style="--tone:${d.color}">
        <div class="crumb"><a href="#tree">全景</a> / <a href="#tree/${d.id}">${d.title}</a> / 第 ${fmt(c.num)} 章</div>
        ${header('',c.title,c.question,readButton(c.id))}${learnMore(c,'本章分析与展望')}
        <div class="bough">${c.groups.map(g=>chunk(g,c,true)).join('')}</div>${pager(chapters,c,'tree')}</div>`,c.title];
    }
    if(has(D,id)){
      const d=D[id],cs=chapters.filter(c=>c.domain===id);
      return [treeRail(id),`<div style="--tone:${color(d)}">
        ${header('卷 '+fmt(d.num)+'　/　'+d.en,d.title,d.question,readButton('','domain-'+d.id,'研读本卷'))}
        ${learnMore(d,'主线分析与展望')}
        <div class="controls"><span>${cs.length} 章　·　${totals(id)} 个概念</span>${expandAll()}</div>
        ${cs.map((c,i)=>folded(c,i===0)).join('')}${pager(domains,d,'tree')}</div>`,d.title];
    }
    if(compact)return [treeRail(id),header('INDEX　/　'+nodes.length,'全部概念','逐章展开。选择一个概念即可阅读原理、例子与边界。',expandAll())+chapters.map(c=>folded(c,true)).join(''),'全部概念'];
    const suggest=extension?.start||`<nav class="start-tools"><a class="inline" href="#tour">从问题出发 ${arrow}</a><a class="inline" href="#lineage">模型谱系 ${arrow}</a><a class="inline" href="#map">探索关联 ${arrow}</a></nav>`;
    return [treeRail(''),header('',extension?.heading||'技术全景',domains.length+' 条主线，按问题归类。分支之间可以交叉。',suggest)+
      `<div class="tree-frame">${domains.map(d=>track(d,chapters.filter(c=>c.domain===d.id))).join('')}</div>`,''];
  }
  const routeRail=(type,title,items,active)=>rail(title,items.map((r,i)=>railLink('#'+type+'/'+r.id,r.title,'',r===active,'',`<b>${fmt(i+1)}</b>`)).join(''));
  function timeline(id,field){
    if(!id&&extension?.matrix)return extension.matrix();
    const e=has(E,id)?E[id]:eras[0],ns=records('era',e.id).sort((a,b)=>a.year-b.year);
    const sidebar=rail('年代演进',eras.map(r=>railLink('#time/'+r.id,`<time>${yearRange(r)}</time>${r.title}`,records('era',r.id).length,r===e,'','','era-link')).join(''));
    const bars=eras.map(r=>{
      const bin=records('era',r.id);
      const pieces=domains.map(d=>`<i style="--ink:${d.color};flex:${bin.filter(n=>n.domain===d.id).length}"></i>`).join('');
      return `<a title="${yearRange(r)} · ${r.title} · ${bin.length} 个概念" aria-label="${yearRange(r)} ${r.title}" href="#time/${r.id}" ${r===e?'aria-current="true"':''}><div>${pieces}</div><small>${r.from===0?'跨期':r.from}</small></a>`;
    }).join('');
    const body=`${extension?.eraDetail?.(e,field)||''}<figure class="timeline"><div class="stripes" style="--cols:${eras.length}">${bars}</div><figcaption>各时期收录的概念构成，颜色对应 ${domains.length} 条主线。年份为代表文献或发布记录。</figcaption></figure>
      ${header('时期　/　'+yearRange(e),e.title,e.question,saveLink(''))}
      ${learnMore(e,'这个时期的变化与今天的联系',true)}
      ${domains.map(d=>{const part=ns.filter(n=>n.domain===d.id);return part.length?`<section class="era-block" style="--tone:${color(d)}"><h3><a href="#tree/${d.id}">${d.title} ${arrow}</a></h3>${tiles(part,true)}</section>`:''}).join('')}${pager(eras,e,'time')}`;
    return [sidebar,body,e.title];
  }
  function tour(id){
    const item=has(T,id)?T[id]:tours[0];
    if(!item)return tree();
    const body=header('阅读路线　/　'+item.steps.length+' 站',item.title,item.question,saveLink(''))+
      `<p class="lead">${item.core}</p><div class="journey">${item.steps.map(({node,relation,note},i)=>{
        const n=N[node];
        return `<section style="--tone:${color(n)}"><a class="stop" href="#node/${node}"><b>${fmt(i+1)}</b><h3>${n.name}</h3><time>${labelYear(n)}</time>${arrow}</a><p><b>${relation}</b>${note}</p><a class="minor" href="${readNode(n)}">${n.question} ${icon('book',14)}</a></section>`;
      }).join('')}</div><div class="analysis-end"><h3>把这条路线串起来</h3>${analysis(item).replace(`<p>${h(item.core)}</p>`,'')}</div>`+pager(tours,item,'tour');
    return [routeRail('tour','问题路线',tours,item),body,item.title];
  }
  function compare(id){
    const item=has(X,id)?X[id]:comparisons[0];
    if(!item)return tree();
    const table=`<div class="comparison"><table><caption>${item.title}</caption><thead><tr>${item.columns.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>
      ${item.rows.map(r=>`<tr><th scope="row">${r.title}${tags(r.nodes.map(k=>N[k]))}</th>${r.values.map((s,i)=>`<td data-head="${item.columns[i+1]}">${s}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    return [routeRail('compare','概念对照',comparisons,item),header('对照　/　'+fmt(comparisons.indexOf(item)+1),item.title,item.question,saveLink(''))+table+analysis(item,true)+pager(comparisons,item,'compare'),item.title];
  }
  const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s._—–‑‐:：,，/-]+/g,'');
  const searchable=nodes.map(n=>({item:n,name:normalize(n.name),alias:normalize(n.alias),body:normalize([n.year||'跨期',n.question,n.core,n.example,n.limit,C[n.chapter].title,G[n.group].title,...n.refs.map(k=>S[k].title)].join(' '))}));
  function search(q){
    const s=normalize(q),num=s.match(/^(?:#|资料|文献)(\d+)$/);
    if(num) return nodes.filter(n=>n.refs.some(k=>S[k].num===+num[1]));
    if(/^\d{4}$/.test(s))return nodes.filter(n=>n.year===+s);
    if(!s)return [];
    const terms=q.trim().split(/\s+/).map(normalize).filter(Boolean);
    return searchable.map(({item:n,name,alias,body})=>{
      const rank=(s===name||s===normalize(n.id))?0:s===alias?1:name.startsWith(s)?2:alias.startsWith(s)?3:name.includes(s)?4:alias.includes(s)?5:terms.length&&terms.every(t=>(name+alias+body).includes(t))?7:8;
      return {n,rank};
    }).filter(hit=>hit.rank<8).sort((a,b)=>a.rank-b.rank).map(hit=>hit.n);
  }
  const sourcePanel=(filter='')=>{
    const s=normalize(filter),num=s.match(/^(?:#|资料|文献)?(\d+)$/),byYear=num&&Number(num[1])>=1500;
    const results=sources.filter(r=>num?(byYear?r.year===+num[1]:r.num===+num[1]):normalize([r.title,r.url,r.id,r.kind,...sourcePages.get(r.id).map(v=>v.title)].join(' ')).includes(s));
    return `<p class="result-count" role="status">找到 ${results.length} 份资料</p>${results.map(r=>`<div class="record">${source(r)}<details><summary>图谱引用 · ${sourcePages.get(r.id).length}</summary><div class="tags">${sourcePages.get(r.id).map(v=>`<a class="tag" href="${v.href}">${h(v.title)}</a>`).join('')}</div></details></div>`).join('')}`;
  };
  function refs(id){
    const anchor=has(S,id)?'#'+S[id].num:'';
    return [rail('编选口径','<p>论文年份优先取所引版本的公开年份。跨期概念可查教材与专门文档。预印本可能已有后续正式版。</p><p>公告与模型卡代表发布方的说法。例子与推算仅用于教学。</p><a class="inline" href="#about">查看编选说明 '+arrow+'</a>'),
      header('BIBLIOGRAPHY','资料索引',sources.length+' 份文献、教材、技术报告与发布资料，可反查引用位置。')+
      `<label class="filter">${icon('search')}<input type="search" id="filter" aria-label="筛选资料" placeholder="标题、概念、域名、年份或 #编号" value="${anchor}"></label><div id="records">${sourcePanel(anchor)}</div>`,'资料索引'];
  }
  const about=()=>[treeRail('-'),header('NOTES','编选说明')+(extension?.about||`<div class="prose about">
    <h3>收录的边界</h3><p>本册以人工智能为主题，覆盖计算与推理、学习、感知、生成、机器人与人机协作。大模型训练和产品谱系是其中的专题。选材截至 ${db.asOf}。每条主线挑选能解释技术转折的代表工作，因此不会收齐每个变体、产品版本和每周榜单。</p>
    <h3>领域和技术树</h3><p>${db.fields?.length} 条领域史允许同一概念出现在不同脉络中。技术树给每篇正文一个固定位置，卷号与章节号用于检索，顺序不表示技术的先后。保留原有章号和链接，方便继续引用。双线对读的留白只说明该年未选代表资料。交汇案例用教学情境连接不同技术，不能据此推断某个产品的内部实现。</p>
    <h3>树与连线怎么读</h3><p>树的父子关系表示本册的归类。强化学习和监督学习按反馈方式划分，深度学习按表示方法划分，它们能够交叉使用。每个概念只收录一篇，跨章的例子和路线会指回同一篇。相邻年代、相似机制均不足以证明直接继承。</p>
    <h3>怎样看年份与来源</h3><p>年份取代表论文、版本或模型发布的公开时间。它标出一个可核查的节点，概念本身可能更早出现。通用知识和持续演进的实践标注为“跨期”。章内并列多种方法时，时间锚点对应第一份代表资料。算法与案例可从各自的参考资料回查。</p>
    <h3>事实、示例与展望</h3><p>示例中的数字多为教学设定。实验室只做透明的小规模计算。分支分析中的“进展”介绍公开材料，“编者判断”说明解释与取舍，“展望”讨论 2027 至 2028 年可以检验的条件。产品与模型卡只代表发布方在所述配置下的披露。</p>
    <h3>使用与勘误</h3><p>按 / 或 ⌘ / Ctrl + K 打开搜索，节点中用左右键翻篇，Esc 退出。图谱本身和手册可离线使用，访问原文需要网络。发现错误时，请附上条目链接和可核对的依据。</p>
    <div class="tags"><a class="tag" href="#sources">资料索引</a><a class="tag" href="https://github.com/binary-1024/agent-evolution/issues/new">提交勘误 ↗</a></div></div>`),'编选说明'];
  const lab=id=>{
    const l=labs.find(l=>l.id===id)||labs[0];
    if(!l)return tree();
    return [routeRail('lab','动手实验',labs,l),header('实验　/　'+fmt(labs.indexOf(l)+1),l.title,l.question,saveLink(''))+
      `<div class="experiment" data-lab="${l.id}"></div><div class="prose lab-notes"><h3>怎样读这个结果</h3><p>${l.notes}</p><blockquote><b>对照解读</b>${l.observation}</blockquote><p class="limit"><b>假设与边界</b>${l.limit}</p><h3>对应概念</h3>${tags(l.nodes.map(id=>N[id]))}</div>`+pager(labs,l,'lab'),l.title];
  };
  const say=(()=>{let t=0;return s=>{
    clearTimeout(t);
    $$('.notice').forEach(el=>el.textContent='');
    const el=drawer.open?$('.notice',drawer):$('body>.notice');
    el.textContent=s;t=setTimeout(()=>el.textContent='',1700);
  }})();
  const setTitle=s=>document.title=(s?s+' · ':'')+(extension?.title||'人工智能演进图谱 · AI Atlas');
  let matrixScroll=0;
  let underlying='',pageTitle='',backURL=initialHash,followOrder=[],lastTarget=null,fromPage=false;
  function close(el){
    if(el===drawer){
      if(fromPage)history.back();else location.replace(backURL);
    }else{
      el?.close();
    }
  }
  function openNode(n){
    if(!drawer.open){
      const onScreen=[...new Set($$('a.twig,a.stop,.path-index a[data-step],a[data-read]',root).map(a=>N[a.dataset.read||a.hash.split('/')[1]]).filter(Boolean))];
      followOrder=onScreen.includes(n)?onScreen:nodes;
    }
    if(!followOrder.includes(n))followOrder=nodes;
    const i=followOrder.indexOf(n),c=C[n.chapter],d=D[n.domain];
    drawer.style.setProperty('--tone',d.color);
    $('.drawer-head').innerHTML=`<button data-action="prev" aria-label="上一篇" ${i===0?'disabled':''}>${icon('left')}</button><span>${i+1} / ${followOrder.length}</span><button data-action="next" aria-label="下一篇" ${i===followOrder.length-1?'disabled':''}>${icon('right')}</button>${ui.libraryHome}${saveLink('')}<button data-action="close" aria-label="关闭短文">${icon('cross',21)}</button>`;
    const body=$('.drawer-body');
    body.innerHTML=`<div class="crumb"><a href="#tree/${d.id}">${d.title}</a> / <a href="#tree/${c.id}">${c.title}</a></div>${nodeBody(n)}`;
    if(!drawer.open)drawer.showModal();
    body.focus({preventScroll:true});
    body.scrollTop=0; setTitle(n.name);
  }
  function render(){
    let [tab,id,anchor]=current();
    if(find.open)find.close();
    if(download.open)download.close();
    if(tab==='content'){
      history.replaceState(null,'',underlying||initialHash);
      if(!underlying)render();
      root.focus();root.scrollIntoView();return
    }
    if(tab==='search'||tab==='downloads'){
      const action=tab;history.replaceState(null,'',underlying||initialHash);if(!underlying)render();
      if(action==='search')showSearch();else showDownloads();return;
    }
    if(tab==='node'&&has(N,id)){
      if(!underlying){history.replaceState(null,'','#tree/'+N[id].chapter);render();history.replaceState(null,'','#node/'+id);fromPage=false;backURL=underlying}
      if(!drawer.open)backURL=underlying;
      openNode(N[id]);return;
    }
    if(drawer.open){
      drawer.close();
      if(location.hash===underlying||!location.hash&&underlying===initialHash){
        setTitle(pageTitle);lastTarget?.focus?.({preventScroll:true});fromPage=false;return;
      }
    }
    fromPage=false;
    if(tab==='read'&&!offline){location.replace(book(has(C,id)||extras.has(id)?id:'',/^[a-z0-9-]+$/.test(anchor||'')?anchor:''));return}
    const views={tree,time:timeline,tour,compare,lab,map:graph.view,sources:refs,about,...extension?.views};
    if(families.view)views.lineage=families.view;
    if(tab!=='read'&&!has(views,tab)){tab=defaultTab;id='';history.replaceState(null,'',initialHash)}
    const overview=tab===(extension?.introTab||'tree')&&!id;
    const backToMatrix=tab==='lineage'&&!id&&underlying.startsWith('#lineage/');
    intro.hidden=!overview;
    const mainIntro=$('#ai-intro');
    if(mainIntro)mainIntro.hidden=tab!=='field'||extension.F.has(id);
    underlying=location.hash||initialHash;
    $$('[data-nav]').forEach(a=>a.dataset.nav===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    if(tab==='read'){
      const c=has(C,id)?C[id]:null;
      const supplement=extras.get(id);
      root.innerHTML=supplement?extension.handbook(supplement):c?paperChapter(c):indexPaper();
      pageTitle=c?.title||supplement?.title||'研读手册';
    }else{
      const [aside,body,title]=views[tab](id,anchor);
      pageTitle=title;
      root.innerHTML=extension?.fullWidth?.(tab,id)?body:`<div class="layout">${aside}<section class="right">${body}</section></div>`;
    }
    setTitle(pageTitle);
    globalThis.mountModelMenu(root);
    scrollTo(0,backToMatrix?matrixScroll:0);
    extension?.mount(tab,id,anchor,root);
    const stripe=$('.stripes [aria-current]');
    if(stripe)stripe.parentElement.scrollLeft=stripe.offsetLeft-stripe.parentElement.clientWidth*.48;
    const selected=$('.main-nav [aria-current]');if(selected&&innerWidth<1050)selected.parentElement.scrollLeft=selected.offsetLeft-innerWidth*.32;
    if(tab==='read'&&anchor) document.getElementById(anchor)?.scrollIntoView();
    if(tab==='field'&&anchor)$('.field-point[aria-current]',root)?.scrollIntoView({block:'center'});
    if(tab==='lineage'&&anchor)$('.milestone[aria-current]')?.scrollIntoView({block:'center'});
    if(tab==='lab'){
      const box=$('.experiment');
      if(box)globalThis.mountModelLab(box,box.dataset.lab,hash=>{underlying=hash;});
    }
    $('#filter')?.addEventListener('input',e=>$('#records').innerHTML=sourcePanel(e.target.value));
    const btn=$('[data-action="unfold"] span');
    if(btn)btn.textContent=$$('.subtree').every(d=>d.open)?'全部收起':'全部展开';
    if(tab==='map'){
      for(const el of $$('[data-step],[data-point]',root)){
        const i=Number(el.dataset.step??el.dataset.point);
        const related=$$(`[data-step="${i}"],[data-wire="${i}"],[data-point="${i}"]`,root);
        for(const type of ['mouseenter','mouseleave','focus','blur'])el.addEventListener(type,()=>related.forEach(x=>x.classList.toggle('lit',type==='mouseenter'||type==='focus')));
      }
    }
    if(!root.contains(document.activeElement))root.focus({preventScroll:true});
  }
  let pick=null,searchLimit=48;
  const defaultPlaceholder=query.placeholder;
  function suggest(extend=false){
    if(!extend)searchLimit=48;
    const q=query.value.trim(),s=normalize(q);
    const ends=$('[data-endpoints]',root)?.dataset.endpoints.split('/')||[];
    const choosing=pick!==null;
    const banned=choosing?ends[1-pick]:'';
    const selected=ends[pick];
    const match=n=>n.id!==banned;
    const {adjacency}=ui;
    const side=choosing?(pick===0?'起点':'终点'):'';
    const list=search(q).filter(match);
    const groups=Object.values(G);
    const ms=choosing?[]:all.concat(labs,groups,extension?.search||[]).filter(v=>s&&normalize(v.title+v.question+(v.en||'')+(v.section||'')+(v.points?.map?.(p=>p.label).join('')||'')).includes(s));
    const history=m=>!!(db.fields?.includes(m)||db.crossings?.includes(m)||m?.isHistory);
    if(db.fields||db.methods)ms.sort((a,b)=>Number(history(b))-Number(history(a)));
    const ref=s.match(/^(?:#|资料|文献)(\d+)$/),year=/^\d{4}$/.test(s);
    const releases=choosing?[]:families.points.filter(v=>s&&(year?String(v.year)===s:normalize(v.lane.title+v.name).includes(s))).sort((a,b)=>Number(normalize(b.name)===s)-Number(normalize(a.name)===s));
    const matches=choosing?[]:sources.filter(v=>s&&(ref?v.num===+ref[1]:year?v.year===+s:normalize(v.title).includes(s)));
    const other=ms.slice(0,extend?ms.length:5).map(m=>{
      const href=m.href||(groups.includes(m)?book(ui.chapterOf(m).id,'part-'+m.id):go((labs.includes(m)?'lab':ax(m))+'/'+m.id));
      return `<a class="hit" href="${href}"><div><b>${history(m)&&db.fields?(db.fields.includes(m)?'领域史 · ':'交汇案例 · '):''}${h(m.title)}</b><small>${h(m.question)}</small></div>${arrow}</a>`
    }).join('');
    const href=n=>choosing?go('map/'+(pick===0?[n.id,ends[1]]:[ends[0],n.id]).filter(Boolean).join('/')):go('node/'+n.id);
    const results=list.slice(0,searchLimit).map(n=>`<a class="hit" href="${href(n)}" style="--tone:${color(n)}"><div><b>${h(n.name)}</b><small>${h(n.question)}</small></div><time>${labelYear(n)}</time></a>`).join('');
    const refs=matches.slice(0,extend?matches.length:6).map(v=>`<a class="hit" href="#sources/${v.id}"><div><b>${h(v.title)}</b><small>资料 ${fmt(v.num,3)}</small></div>${arrow}</a>`).join('');
    const marks=releases.slice(0,extend?releases.length:5).map(v=>`<a class="hit" href="#${v.path}"><div><b>${h(v.name)}</b><small>谱系 · ${h(v.lane.title)}　${h(v.note)}</small></div><time>${v.year}</time></a>`).join('');
    const more=list.length>searchLimit||!extend&&(ms.length>5||matches.length>6||releases.length>5);
    const panel=$('#suggestions');
    if(q){
      const pages=choosing?` · 选择${side}`:` · ${ms.length} 个专题 · ${families.points.length?releases.length+' 项谱系记录 · ':''} ${matches.length} 份资料`;
      const precise=releases.some(v=>normalize(v.name)===s)&&!list.some(n=>normalize(n.id)===s||normalize(n.name)===s);
      const showHistory=history(ms[0])&&!list.some(n=>normalize(n.name)===s||normalize(n.id)===s);
      const hits=ref?refs+results+other:precise?marks+results+other+refs:showHistory?other+results+marks+refs:results+marks+other+refs;
      panel.innerHTML=`<div class="result-count" role="status">${list.length} 个概念${pages}</div><div class="hits">${hits||'<p>换一个短词，或试试英文缩写。</p>'}${more?'<button class="more-hits" data-action="all-hits">展开全部匹配</button>':''}</div>`;
    }else{
      const nearby=choosing&&banned?adjacency[banned].map(e=>e.to):[];
      const ideas=[...new Set(nearby.concat(db.suggestions||['ai','ml','deep','rl','astar','swarm','rt2','sam','transformer','slam','clip','ddpm']))].map(id=>N[id]).filter(match).slice(0,12);
      panel.innerHTML=`<div class="suggested"><h4>${choosing?'选择'+side:'从一个熟悉的概念开始'}</h4>
        <div class="tags">${ideas.map(n=>`<a class="tag" style="--tone:${color(n)}" href="${href(n)}">${h(n.name)}</a>`).join('')}</div>
        <p>${choosing?`${selected?'当前'+side+'为“'+h(N[selected].name)+'”。':''}可搜索任一概念的中文名或英文缩写。`:extension?.searchTip||'支持中文、英文、年份和资料编号，例如 2017 或 #012。'}</p></div>`;
    }
    if(!extend)find.scrollTop=0;
  }
  function showSearch(endpoint=null){
    pick=endpoint;
    query.value='';
    query.placeholder=pick===null?defaultPlaceholder:(pick?'搜索终点概念':'搜索起点概念');
    query.setAttribute('aria-label',query.placeholder);
    suggest();find.showModal();query.focus();
  }
  function showDownloads(){
    const items=extension?.downloads||[
      ['downloads/atlas.html','离线交互图谱','含全文、实验和搜索，单文件可直接打开'],
      ['downloads/model-atlas.zip','完整资料包','离线版、印刷图册、长图、思维导图与结构化数据'],
      ['../output/pdf/model-atlas.pdf','印刷图册','逐章研读，带书签与原文链接'],
      ['downloads/tree.png','技术全景长图','按主线、章节和专题展开'],
      ['downloads/timeline.png','年代演进长图','按代表文献年份排列'],
      ['downloads/fields.opml','领域树 OPML','按领域查阅技术转折与概念短文'],
      ['downloads/tree.opml','技术树 OPML','导入大纲或思维导图软件'],
      ['downloads/timeline.opml','年代树 OPML','按时期浏览'],
      ['downloads/atlas.md','全书 Markdown','纯文字，可导入笔记工具'],
      ['data/atlas.json','结构化数据 JSON','分类、条目、关系、分析与来源']
    ];
    const base=offline?bookURL:library;
    download.innerHTML=`<div class="find-bar"><h2>下载图谱</h2><button data-action="close" aria-label="关闭">${icon('cross')}</button></div>${items.map(([path,title,desc])=>`<a class="hit" href="${base}${path}" download><div><b>${title}</b><small>${desc}</small></div>${icon('download')}</a>`).join('')}`;
    download.showModal();
  }
  function move(n){
    const el=followOrder[followOrder.indexOf(N[current()[1]])+n];
    if(el)location.replace('#node/'+el.id);
  }
  $$('dialog').forEach(d=>{
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close(d);
    });
    d.addEventListener('cancel',e=>{e.preventDefault();close(d)});
  });
  const share=async id=>{
    const u=offline?new URL(homeURL):new URL(location.href);
    if(!offline&&db.fields&&u.hostname==='binary-1024.github.io')u.pathname=new URL(homeURL).pathname;
    u.hash=id.startsWith('#')?id:location.hash;
    if(offline&&current()[0]==='read'){
      const ch=current()[1];
      u.pathname=new URL('read/'+(has(C,ch)||extras.has(ch)?ch:'index')+'.html',bookURL).pathname;
      u.hash=id;
    }
    try{await navigator.clipboard.writeText(u.href);say('已复制链接')}catch{prompt('复制链接',u.href)}
  };
  document.addEventListener('click',e=>{
    const a=e.target.closest('a'),action=e.target.closest('[data-action]')?.dataset.action,copy=e.target.closest('[data-copy]'),endpoint=e.target.closest('[data-pick]');
    if(endpoint){showSearch(Number(endpoint.dataset.pick));return}
    if(copy){share(copy.dataset.copy);return}
    if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      const href=a.getAttribute('href');
      if(underlying==='#lineage'&&href.startsWith('#lineage/'))matrixScroll=scrollY;
      if(find.open)find.close();
      if(href==='#content'){e.preventDefault();root.focus();root.scrollIntoView();return}
      if(href.startsWith('#')){
        if(href.startsWith('#node/')){
          if(drawer.open){
            e.preventDefault();
            if(href===location.hash)openNode(N[current()[1]]);
            else location.replace(href);
          }else{fromPage=true;lastTarget=a}
        }else if(drawer.open){
          e.preventDefault();location.replace(href);
        }else if(href===location.hash){e.preventDefault();render()}
      }
    }
    if(action==='search')showSearch();
    if(action==='all-hits'){
      const n=$$('.hits a',find).length;
      searchLimit=Infinity;suggest(true);
      $$('.hits a',find)[n]?.focus({preventScroll:true});
    }
    if(action==='download')showDownloads();
    if(action==='close')close(e.target.closest('dialog'));
    if(action==='next'||action==='prev')move(action==='next'?1:-1);
    if(action==='top')scrollTo(0,0);
    if(action==='unfold'){
      const ds=$$('.subtree'),on=ds.some(el=>!el.open);
      for(const d of ds)d.open=on;
    }
  });
  document.addEventListener('toggle',e=>{
    if(e.target.matches('.subtree')&&$('[data-action="unfold"] span')) $('[data-action="unfold"] span').textContent=$$('.subtree').every(d=>d.open)?'全部收起':'全部展开';
  },true);
  document.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(find.open){
      const hs=$$('a',find);
      if(e.key==='Enter'&&e.target===query){e.preventDefault();hs[0]?.click();return}
      if(['ArrowDown','ArrowUp'].includes(e.key)){
        e.preventDefault();
        const i=hs.indexOf(document.activeElement);
        const next=e.key==='ArrowDown'?i+1:(i===-1?hs.length-1:i-1);
        (hs[next]||query).focus();
      }
    }else if(drawer.open){
      if(e.key==='ArrowLeft')move(-1);
      if(e.key==='ArrowRight')move(1);
    }else if(!download.open&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))){
      e.preventDefault();showSearch();
    }
  });
  query.addEventListener('input',()=>suggest());
  const original=$('figcaption',intro).innerHTML;
  for(const a of $$('.fan a',intro)) {
    const d=D[a.getAttribute('href').split('/')[1]];
    const note=()=>$('figcaption',intro).innerHTML=`<span>${d.title} · ${totals(d.id)}</span>　${d.question}`;
    const clear=()=>$('figcaption',intro).innerHTML=original;
    a.addEventListener('mouseenter',note);a.addEventListener('mouseleave',clear);a.addEventListener('focus',note);a.addEventListener('blur',clear);
  }
  $('kbd').textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
  window.addEventListener('hashchange',event=>{
    // Fast keyboard paging can queue older changes before Escape. Ignore superseded targets.
    if(!event.newURL||event.newURL===location.href)render();
  });
  render();
})();
