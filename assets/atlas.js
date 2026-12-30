import {catalogue, dateRange, seq, eraNames, hashes, familyPath, simplify, readerTarget, sectionURL} from './model.js?v=agent2';
import {modelLinks} from './model-links.js?v=ai1';
import './eval-links.js?v=eval4';
const evalLinks=globalThis.evalLinks.agents;
import {canopy} from './canopy.js?v=agent2';
import {journeys} from './journeys.js?v=eval4';
import {labs} from './experiments.js?v=agent2';

const $=(selector,scope=document)=>scope.querySelector(selector);
const $$=(selector,scope=document)=>Array.from(scope.querySelectorAll(selector));
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const map=(arr,render)=>arr.map(render).join('');
const paths={
  left:'m15.5 5-7 7 7 7',right:'m8.5 5 7 7-7 7',down:'m5 9 7 7 7-7',
  arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6 6-6-6 6-6',
  upRight:'M6 18 18 6M6 6h12v12',x:'m6 6 12 12M18 6 6 18',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  copy:'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 4a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  tick:'m4 12 5 5L20 6',sort:'M7 20V4M3 8l4-4 4 4M17 4v16m-4-4 4 4 4-4',
  tree:'M10 3h4v4h-4zM3 16h4v4H3zm14 0h4v4h-4zM12 7v4m-7 5v-5h14v5',
  list:'M4 5h2m3 0h11M4 12h2m3 0h11M4 19h2m3 0h11',
  bookmark:'M6 4h12v17l-6-4-6 4V4Z', book:'M12 6C8 3 5 4 2 4v14c3 0 6-1 10 2 4-3 7-2 10-2V4c-3 0-6-1-10 2v14',
  panel:'M3 5h18M3 12h18M3 19h18', file:'M5 3h9l5 5v13H5ZM14 3v5h5M9 13h6m-6 4h4',
  home:'M4 11 12 4l8 7v9h-6v-6h-4v6H4Z'
};
const icon=id=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
const where=(a,b)=>a===b?' aria-current="true"':'';
function navLink(path,label,attrs=''){
  return '<a href="'+path+'" '+attrs+'>'+label+'</a>';
}
function safeExternal(url,text,attrs=''){
  return '<a href="'+esc(url)+'" rel="noopener noreferrer" target="_blank" '+attrs+'>'+text+'</a>';
}
const names={era:'年代索引',topics:'技术分支',compare:'对照专题',sources:'资料分类'};
const mobile=window.matchMedia('(max-width:820px)');
const reader=$('#reader'),find=$('#search'),shelf=$('#shelf'),input=$('#query');
const article=$('#article'),menu=$('#index'),book=$('#reading'),status=$('#update');
let db,lib,guide,view,part,focusNode,activeKeys=[],showDetails=false,reverse=false,currentSourcePage=0,refQuery='';
let lastView='',restoreTo=null;
const perPage=25;
const keyTitle='AI Agent 演进图谱 · Agent Atlas';
const offline=globalThis.agentArchive;
function stamp(){
  if(!/Mac|iPhone|iPad/.test(navigator.platform))$('#keyhint').textContent='Ctrl K';
  $('#tree-art').innerHTML=canopy(db);
  const note=$('#branch-note');
  for(const link of $$('.canopy-group')){
    const d=lib.tracks[link.dataset.bough];
    const points=$$('[data-point]',link);
    const original=link.getAttribute('aria-label');
    let active=null;
    const reveal=point=>{
      active?.classList.remove('selected-leaf');
      active=point;
      const n=lib.N[point?.dataset.point];
      const text=n?n.date+'　'+n.name:seq(d.index+1)+'　'+d.name+' · '+d.nodes.length+' 篇';
      active?.classList.add('selected-leaf');
      link.setAttribute('href',n?'#node/'+n.id:'#tree/'+d.id);
      link.setAttribute('aria-label',n?'阅读'+text:original);
      note.dataset.tone=d.tone;
      note.textContent=text+' ↗';
    };
    link.addEventListener('pointerover',e=>{
      // Touch readers can always enter the whole branch. A mouse can pick a single leaf.
      reveal(e.pointerType==='mouse'&&!mobile.matches?e.target.closest('[data-point]'):null);
    });
    link.addEventListener('focus',()=>{
      reveal(active);
      if(!active&&link.matches(':focus-visible'))note.textContent+='　← → 浏览叶点';
    });
    link.addEventListener('keydown',e=>{
      if(e.key==='Escape'){reveal(null);return}
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const delta=e.key==='ArrowRight'?1:-1;
      const start=active?points.indexOf(active):delta===1?-1:points.length;
      reveal(points[start+delta]||null);
    });
    for(const event of ['pointerleave','blur'])link.addEventListener(event,()=>{reveal(null);note.textContent=''});
  }
  for(const b of $$('.ghost[data-action="close"]'))b.innerHTML=icon('x');
  $('#reader-prev').innerHTML=icon('left');
  $('#reader-next').innerHTML=icon('right');
  $('#reader-position').after($('.mast-actions .library-home').cloneNode(true));
  resetCopy();
}
function indexHTML(){
  if(part.journey)return guide.menu(view);
  const {tab,id,path}=view;
  let body='',extra='',options=[];
  const option=(to,content)=>navLink(to,content,'class="nav-option"'+where(path,to));
  if(tab==='era'){
    const years=db.eras.filter(e=>e.id!=='shared');
    if(reverse)years.reverse();
    const byYear=e=>option('#era/'+e.id,'<time>'+esc(dateRange(e))+'</time><b>'+esc(eraNames[e.id])+'</b>');
    body=option(hashes.time,'<b>精选转折年表 ↗</b>')+'<div class="era-list">'+map(years,byYear)+'</div><div class="shared-link">'+byYear(lib.eras.shared)+'</div>';
    extra='<button type="button" class="text-button" data-action="sort" aria-label="切换年代排序" aria-pressed="'+reverse+'">'+icon('sort')+(reverse?'从晚到早':'从早到晚')+'</button>';
    options=[[hashes.time,'精选转折年表'],...[...years,lib.eras.shared].map(e=>['#era/'+e.id,dateRange(e)+' · '+e.title])];
  }else if(tab==='topics'){
    const all=hashes.topics;
    options.push([hashes.tree,'十二条主线'],[all,'全部技术分支'],['#topics/nodes','完整技术树']);
    body=option(hashes.tree,'<b>十二条主线 ↗</b>')+option(all,'<b>全部分支</b><small>'+lib.families.length+'</small>');
    body+=option('#topics/nodes','<b>完整技术树</b><small>'+Object.keys(lib.N).length+'</small>');
    body+=map(db.domains,d=>{
      const root='#topics/'+d.id;
      options.push([root,d.name+' · 全部']);
      const children=map(d.families,key=>{
        const f=lib.F[key];
        options.push([familyPath(f),'　'+f.title]);
        return option(familyPath(f),'<b>'+esc(f.title)+'</b><small>'+f.nodes.length+'</small>');
      });
      return '<details data-tone="'+d.id+'" '+(id===d.id?'open':'')+'><summary class="topic-parent">'+esc(d.name)+icon('right')+'</summary>'+
        '<div class="topic-children">'+option(root,'<b>分支总览</b>')+children+'</div></details>';
    });
    extra='<small>5 条主干</small>';
  }else if(tab==='compare'){
    options=db.routes.map(r=>['#compare/'+r.id,r.title]);
    body=map(options,([url,title],i)=>option(url,'<span class="idxnum">'+seq(i+1)+'</span><b>'+esc(title)+'</b>'));
    extra='<small>10 个问题</small>';
  }else{
    options=[['#sources/all','全部资料'],...db.domains.map(d=>['#sources/'+d.id,d.name])];
    body=map(options,([url,title],i)=>{
      const domain=db.domains[i-1];
      const size=domain?lib.references.filter(s=>s.domain===domain.id).length:lib.references.length;
      const lead=domain?'<span data-tone="'+domain.id+'" class="tag-dot"></span>':'';
      return option(url,lead+'<b>'+esc(title)+'</b><small>'+size+'</small>');
    });
    body+='<p class="legend">共用资料按首次引用的主干归类。编号与 PDF 图册一致。</p>';
  }
  const drop='<div class="index-select">'+icon('panel')+'<select id="select-index" aria-label="'+names[tab]+'">'+map(options,([url,title])=>'<option value="'+url+'"'+(path===url?' selected':'')+'>'+esc(title)+'</option>')+'</select>'+icon('down')+'</div>';
  return '<div class="index-desktop"><div class="aside-head"><h2>'+names[tab]+'</h2>'+extra+'</div><nav aria-label="'+names[tab]+'">'+body+
    '</nav><button type="button" class="notes-link" data-action="about">'+icon('book')+'编选说明</button></div>'+drop;
}
function sectionNumbers(){
  const n=part.sections.findIndex(x=>x.path===view.path);
  const order=reverse&&view.tab==='era'?[...part.sections.slice(0,-1).reverse(),part.sections.at(-1)]:part.sections;
  const at=order.indexOf(part.sections[n]);
  return {n,prev:order[at-1],next:order[at+1]};
}
function navControls(noArrows=false){
  const {prev,next}=sectionNumbers();
  const button=(dest,dir)=>{
    const label=dir==='left'?'上一节':'下一节';
    const attr=' class="direction" aria-label="'+label+'"';
    return dest?navLink(dest.path,icon(dir),attr+' title="'+esc(dest.label)+'"'):'<span'+attr+' aria-disabled="true">'+icon(dir)+'</span>';
  };
  const asList=showDetails;
  return '<div class="pager"><div class="reading-mode" role="group" aria-label="阅读模式">'+
    '<button type="button" data-action="tree" aria-pressed="'+!asList+'">'+icon('tree')+'树形</button>'+
    '<button type="button" data-action="list" aria-pressed="'+asList+'">'+icon('list')+'详读</button></div>'+
    (part.full||noArrows?'':button(prev,'left')+button(next,'right'))+'</div>';
}
function treeRow(key){
  const topic=part.overview;
  const item=topic?lib.F[key]:lib.N[key];
  return '<li class="twig">'+navLink(topic?familyPath(item):'#node/'+key,'<span>'+esc(topic?item.title:item.name)+'</span><time>'+
    esc(topic?item.nodes.length+' 项':item.date)+'</time>','class="node"')+'</li>';
}
function readRow(key){
  const topic=part.overview;
  const item=topic?lib.F[key]:lib.N[key];
  return '<li>'+navLink(topic?familyPath(item):'#node/'+key,'<time>'+esc(topic?item.nodes.length+' 项':item.date)+'</time><b>'+
    esc(topic?item.title:item.name)+'</b><span class="summary">'+esc(topic?item.question:item.how)+'</span>'+icon('right'),'class="node-line"')+'</li>';
}
function guideLink(page,fragment,label,cls='read-more'){
  return navLink('read/'+page+'.html'+fragment,icon('book')+'<span>'+esc(label)+'</span>'+icon('right'),'class="'+cls+'"');
}
function groupHTML(g){
  const name=g.href?navLink(g.href,esc(g.title)+icon('upRight'),'class="open-branch"'):esc(g.title);
  const head='<h3 class="branch-label"><span class="bud" aria-hidden="true"></span><b>'+name+'</b><small>'+g.nodes.length+'</small></h3>';
  const explain=g.explain&&(showDetails||part.showNotes)?'<p class="branch-note">'+esc(g.explain)+'</p>':'';
  const extra=showDetails?guideLink(...readerTarget(view,g,part.groups.indexOf(g)),g.href?'读分支分析':'读这一组的分析'):'';
  return '<section class="'+(showDetails?'read-group':'wood-section')+'" data-tone="'+g.domain+'">'+head+explain+extra+
    '<ul class="'+(showDetails?'read-rows':'twigs')+'">'+map(g.nodes,showDetails?readRow:treeRow)+'</ul></section>';
}
function woods(groups=part.groups){
  if(showDetails)return map(groups,groupHTML);
  const sizes=[];
  for(let left=groups.length;left>0;){
    const size=left===4?2:Math.min(3,left);
    sizes.push(size);left-=size;
  }
  let start=0;
  return '<div class="woodland">'+map(sizes,n=>{
    const set=groups.slice(start,start+n);
    start+=n;
    return '<div class="wood-row" style="--cols:'+n+'">'+map(set,groupHTML)+'</div>';
  })+'</div>';
}
function fullTree(){
  return '<div class="full-tree">'+map(db.domains,(d,i)=>{
    const size=d.families.reduce((sum,k)=>sum+lib.F[k].nodes.length,0);
    const families=map(d.families,k=>{
      const f=lib.F[k];
      return '<section class="full-branch"><h3>'+navLink(familyPath(f),esc(f.title)+icon('upRight'))+'</h3>'+
        '<p>'+esc(f.question)+'</p>'+woods(f.groups.map((g,index)=>({...g,domain:d.id,chapter:f.id,number:index+1})))+'</section>';
    });
    return '<details open data-tone="'+d.id+'"><summary><span>'+seq(i+1)+'</span><b>'+esc(d.name)+'</b><small>'+size+' 个节点</small>'+icon('down')+'</summary>'+families+'</details>';
  })+'</div>';
}
function chapterHTML(){
  if(part.journey){
    activeKeys=guide.keys(view);
    return guide.render(view);
  }
  if(view.tab==='sources')return sourcesHTML();
  const {n,prev,next}=sectionNumbers();
  const count=part.groups.reduce((v,g)=>v+g.nodes.length,0);
  activeKeys=part.overview?[]:part.groups.flatMap(g=>g.nodes);
  const domain=view.tab==='topics'&&!view.family;
  const label=part.full||part.overview?'All':seq(domain?n:n+1);
  const more=part.overview?' 条分支':' 个节点';
  const foot=part.caveat?'<div class="branch-foot"><b>'+(view.id==='shared'?'时间口径':'留下的问题')+'</b><p>'+esc(part.caveat)+'</p></div>':'';
  return '<article><div class="chapter-top"><div class="chapter-mark"><span class="ord">'+label+'</span><i class="mark-line"></i>'+
     '<span>'+esc(part.caption)+'</span><span class="chapter-sub">'+count+more+'</span></div>'+navControls()+'</div>'+
     '<h2>'+esc(part.title)+'</h2><p class="lede">'+(part.question?'<b>'+esc(part.question)+'</b> ':'')+esc(part.summary)+'</p>'+
     guideLink(...readerTarget(view),part.full||part.overview?'打开研读手册':view.tab==='era'?'读时代回顾与展望':view.tab==='compare'?'读专题分析与展望':'读分支分析与展望')+
     (part.full?'<button class="text-button fold-tree" data-action="fold">收起全部主干</button>'+fullTree():
     (part.overview?navLink('#topics/nodes','浏览完整技术树'+icon('arrow'),'class="see-all"'):'')+woods())+foot+
     (part.full?'':'<nav class="chapter-end" aria-label="相邻章节">'+
     (prev?navLink(prev.path,icon('back')+esc(prev.label)):'<span></span>')+
     (next?navLink(next.path,esc(next.label)+icon('arrow')):'<span></span>')+'</nav>')+'</article>';
}
function sourceEntry(r,linked=false){
  const label='<span class="ref-no">'+seq(r.num,3)+'</span><span class="ref-title">'+esc(r.title)+'<span class="site">'+esc(r.site)+'</span></span>'+icon('upRight');
  const title=safeExternal(r.url,label,'class="source-link"');
  const tags=linked?'<div class="citation-tags">'+map(r.uses,k=>navLink('#node/'+k,esc(lib.N[k].name)))+
    (r.sections?'手册增补'+map(r.sections,section=>{
      const [id,n]=section.split('/');
      const name=lib.F[id]?.title||lib.domains[id]?.name||lib.eras[id.slice(4)]?.title||lib.routes[id.slice(8)]?.title;
      return navLink(sectionURL(section),esc(name)+(n?' · 第 '+n+' 组':'')+' ↗');
    }):'')+'</div>':'';
  return '<li class="reference" '+(linked?'data-tone="'+r.domain+'"':'')+'>'+title+tags+'</li>';
}
function sourcesHTML(){
  activeKeys=[];
  return '<div class="chapter-top"><div class="chapter-mark">REFERENCES</div><a class="button" href="output/pdf/agent-evolution.pdf" target="_blank" rel="noopener">'+icon('book')+'打开图册</a></div>'+
     '<h2>'+esc(part.title)+'</h2><p class="lede">论文、规范、项目仓库与官方发布。选择标题查看原文，选择下方的技术名称回到引用它的节点。</p>'+
     guideLink('index','#supplement','其中 10 份为手册增补资料')+
     '<div class="source-controls"><input id="ref-query" type="search" placeholder="按标题、站点、编号或节点查找" aria-label="筛选资料" value="'+esc(refQuery)+'"><span id="ref-size" role="status"></span></div>'+
     '<div id="ref-results"></div>';
}
function showSources(){
  const rows=lib.filterReferences(refQuery,view.id);
  const pages=Math.ceil(rows.length/perPage);
  currentSourcePage=Math.max(0,Math.min(pages-1,currentSourcePage));
  const from=perPage*currentSourcePage;
  $('#ref-size').textContent=rows.length+' 份资料';
  const prev='<button class="button" data-action="ref-prev"'+(currentSourcePage?'':' disabled')+'>'+icon('left')+'上一页</button>';
  const next='<button class="button" data-action="ref-next"'+(currentSourcePage+1<pages?'':' disabled')+'>下一页'+icon('right')+'</button>';
  const nav=pages>1?'<div class="source-paging">'+prev+'<span>'+(currentSourcePage+1)+' / '+pages+'</span>'+next+'</div>':'';
  $('#ref-results').innerHTML=rows.length?'<ol class="citations">'+map(rows.slice(from,from+perPage),r=>sourceEntry(r,true))+'</ol>'+nav:'<p class="empty-result">没有匹配的资料，可以换用术语缩写或资料编号。</p>';
}

function resetCopy(b=$('#reader [data-action="share"]')){
  clearTimeout(b.copyTimer);
  b.innerHTML=icon('copy')+(b.dataset.label||'<span>复制链接</span>');
}
async function copyLink(b){
  const address=focusNode?'#node/'+focusNode:view.path;
  const href=$('link[rel="canonical"]').href+address;
  const field=b.closest('.share-row')?.querySelector('input')||$('#link-field input');
  try{
    await navigator.clipboard.writeText(href);
    field.parentNode.hidden=true;
    b.innerHTML=icon('tick')+'<span>已复制</span>';
    status.textContent='已复制公开链接';
  }catch{
    field.parentNode.hidden=false;
    field.value=href;field.focus();field.select();
    b.innerHTML=icon('copy')+'<span>链接已选中</span>';
    status.textContent='链接已选中';
  }
  clearTimeout(b.copyTimer);b.copyTimer=setTimeout(()=>resetCopy(b),1900);
}
const drafts=new Map();
async function fillEssay(n,slot){
  const key=n.family;
  if(!drafts.has(key)){
    drafts.set(key,offline?Promise.resolve(offline.essays[key]):fetch('data/essays/'+key+'.json?v=agent2')
      .then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}));
  }
  try{
    const chapter=await drafts.get(key);
    if(!slot.isConnected)return;
    const copy=chapter.entries[n.id];
    slot.innerHTML='<h3 class="entry-hook">'+esc(copy.title)+'</h3><p>'+esc(copy.idea)+'</p>'+
      '<div class="entry-example"><h4>举个例子</h4><p>'+esc(copy.example)+'</p></div>';
    slot.setAttribute('aria-busy','false');
  }catch{
    drafts.delete(key);
    slot.innerHTML=guideLink(key,'#node-'+n.id,'打开手册中的完整短文');
    slot.setAttribute('aria-busy','false');
  }
}
function readNode(id){
  const n=lib.N[id],f=lib.F[n.family],e=lib.eras[n.era],ties=lib.pairings[id];
  const track=lib.trackOf[id];
  const d=lib.domains[f.domain],group=f.groups[n.group];
  const siblings=n.related.filter(k=>!ties.find(b=>b.to===k));
  if(!activeKeys.includes(id))activeKeys=f.nodes.slice();
  const idx=activeKeys.indexOf(id);
  $('#reader-position').textContent=(idx+1)+' / '+activeKeys.length;
  $('#reader-prev').disabled=idx===0;
  $('#reader-next').disabled=idx===activeKeys.length-1;
  const relate=b=>'<li>'+navLink('#node/'+b.to,
    '<span class="relation-type">'+esc(b.type)+(b.type==='接续'?(b.start===id?' →':' ←'):'')+' · '+esc(b.relation)+'</span><strong>'+esc(lib.N[b.to].name)+'</strong>'+icon('arrow'))+
    '<p>'+esc(b.explain)+'</p></li>';
  const more=(url,type,title)=>navLink(url,'<span>'+type+'</span><b>'+esc(title)+'</b>'+icon('right'));
  const body=$('#entry-body');
  body.dataset.tone=f.domain;
  body.innerHTML='<div id="link-field" hidden><input readonly type="text" aria-label="节点地址"></div>'+
    '<div class="reader-path">'+navLink('#topics/'+d.id,esc(d.name))+icon('right')+navLink(familyPath(f),esc(f.title))+'</div>'+
    '<h2 id="entry-title">'+esc(n.name)+'</h2>'+
    '<div class="detail-eyebrow"><span class="tag-dot"></span><time>'+esc(n.date)+'</time><i></i>'+esc(n.kind)+'<i></i>'+esc(group.title)+'</div>'+
    '<nav class="cross-nav" aria-label="关联阅读">'+navLink('#tree/'+track.id,esc(track.name))+navLink('#lineage/'+id,'看谱系 ↗')+
    navLink('#case/'+track.case,'主线案例')+navLink('#lab/'+track.case,'实验')+'</nav>'+
    '<section id="entry-prose" aria-busy="true"><p>正在载入短文…</p></section>'+
    '<dl class="entry-keys"><dt>核心机制</dt><dd>'+esc(n.how)+'</dd><dt>适用边界</dt><dd>'+esc(n.limit)+'</dd></dl>'+
    '<div class="continue-reading">'+guideLink(f.id,'#node-'+n.id,'整页阅读')+guideLink(f.id,'#group-'+f.id+'-'+(n.group+1),'本组分析与展望')+'</div>'+
    (evalLinks[id]?'<h3>评测册 · 如何验证</h3><div class="related">'+map(evalLinks[id],item=>navLink('evals/#node/'+item.id,esc(item.name)+icon('upRight')))+'</div>':'')+
    (modelLinks[id]?'<h3>人工智能册 · 相关原理</h3><div class="related">'+map(modelLinks[id],item=>navLink('ai/#node/'+item.id,esc(item.name)+icon('upRight')))+'</div>':'')+
    (ties.length?'<h3>技术之间的联系</h3><ul class="ties">'+map(ties,relate)+'</ul>':'')+
    (siblings.length?'<h3>相关节点</h3><div class="related">'+map(siblings,k=>navLink('#node/'+k,esc(lib.N[k].name)))+'</div>':'')+
    '<h3>参考资料</h3><ul class="citations">'+map(n.refs,k=>sourceEntry(lib.S[k]))+'</ul>'+
    '<nav class="in-context" aria-label="节点所在位置">'+more('#era/'+e.id,'年代',dateRange(e)+' · '+e.title)+more(familyPath(f),'分支',f.title)+
    map(lib.comparisons[id],r=>more('#compare/'+r.id,'对照',r.title))+'</nav><small class="entry-foot">日期采用代表性资料时间，可能晚于概念最早提出的时间。</small>';
  fillEssay(n,$('#entry-prose',body));
  focusNode=id;
  resetCopy();
  if(!reader.open)reader.showModal();
  reader.scrollTop=0;
  document.title=n.name+' · Agent Atlas';
  status.textContent=n.name;
}
function dismissReader(){
  reader.close();
  focusNode=null;
  document.title=lastView;
  if(restoreTo?.isConnected)restoreTo.focus({preventScroll:true});
}
function closePanel(dialog){
  if(!dialog?.open)return;
  if(dialog!==reader){dialog.close();return}
  if(history.state?.fromPage){history.back();return}
  dismissReader();
  history.replaceState({panel:view.path},'',view.path);
}
function updateMenu(){
  const was=menu.scrollTop;
  menu.innerHTML=indexHTML();
  menu.scrollTop=was;
  const active=$('.nav-option[aria-current]',menu);
  if(active&&!mobile.matches){
    const rect=active.getBoundingClientRect(),box=menu.getBoundingClientRect();
    if(rect.top<box.top||rect.bottom>box.bottom)menu.scrollTop+=rect.top-box.top-menu.clientHeight/2;
  }
}
function chapterJump(){
  const head=$('.mast').getBoundingClientRect().height;
  window.scrollTo({top:Math.max(0,window.scrollY+book.getBoundingClientRect().top-head),behavior:'instant'});
}
function drawPage(next){
  const changed=view?.path!==next.path;
  view=next;
  part=lib.chapter(view);
  if(view.tab==='lab')part.title='实验 · '+labs[view.id].title;
  if(view.tab==='lineage'&&view.other)part.title+=' × '+lib.N[view.other].name;
  if(changed){currentSourcePage=0;refQuery=''}
  for(const tab of $$('.main-nav a')){
    if(tab.dataset.section===({topics:'tree',era:'time'}[view.tab]||view.tab))tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');
  }
  const track=lib.tracks[view.id]&&['time','tree'].includes(view.tab)?lib.tracks[view.id]:
    ['lab','case'].includes(view.tab)?lib.trackForCase[view.id]:view.tab==='lineage'?lib.trackOf[view.id]:null;
  for(const mode of ['case','lab','time','lineage']){
    const tab=$('.main-nav [data-section="'+mode+'"]');
    tab.href=!track?hashes[mode]:'#'+mode+'/'+(mode==='time'?track.id:mode==='lineage'?
      (view.tab==='lineage'?view.id:track.id==='team'?'swarm':track.roots[0]):track.case);
  }
  updateMenu();
  article.innerHTML=chapterHTML();
  if(view.tab==='sources')showSources();
  article.setAttribute('aria-busy','false');
  lastView=view.path===hashes.tree?keyTitle:part.title+' · Agent Atlas';
  document.title=lastView;status.textContent=part.title;
}
function route(hash,{historyMove=false,initial=false,source=null}={}){
  const dest=lib.parse(hash);
  if(source?.closest('.time-sheet')){
    const matrix={href:source.hash,x:$('.turn-scroll').scrollLeft,y:source.getBoundingClientRect().top};
    history.replaceState({...history.state,matrix},'');
  }
  if(shelf.open)shelf.close();
  if(find.open)find.close();
  if(dest.tab==='node'){
    const n=lib.N[dest.id];
    let backdrop=historyMove||initial?history.state?.panel:view?.path;
    if(!backdrop||lib.parse(backdrop).tab==='node')backdrop=familyPath(lib.F[n.family]);
    const underlying=lib.parse(backdrop);
    if(view?.path!==underlying.path){drawPage(underlying);chapterJump()}
    if(!reader.open)restoreTo=source;
    if(!historyMove&&!initial&&dest.path!==location.hash){
      const method=reader.open?'replaceState':'pushState';
      history[method]({panel:view.path,fromPage:!reader.open||!!history.state?.fromPage},'',dest.path);
    }
    readNode(dest.id);
    return;
  }
  if(reader.open&&historyMove&&view.path===dest.path){dismissReader();return}
  if(reader.open)reader.close();
  focusNode=null;
  if(!historyMove&&!initial&&dest.path!==location.hash)history.pushState({panel:dest.path},'',dest.path);
  drawPage(dest);
  const matrix=historyMove&&dest.path===hashes.time&&history.state?.matrix;
  if(matrix){
    const cell=$$('.time-sheet a').find(a=>a.hash===matrix.href);
    if(cell){
      $('.time-sheet').open=true;
      $('.turn-scroll').scrollLeft=matrix.x;
      const y=Math.max($('.mast').clientHeight+8,Math.min(innerHeight-48,matrix.y));
      window.scrollBy({top:cell.getBoundingClientRect().top-y,behavior:'instant'});
      cell.focus({preventScroll:true});cell.classList.add('revisited');
      cell.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      return;
    }
  }
  const top=!hash||hash==='#'||hash==='#home';
  if(dest.at)$('#period-'+dest.at)?.scrollIntoView({block:'start'});
  else if(top)window.scrollTo(0,0);
  else if(hash!=='#reading'||initial)chapterJump();
  if(!initial)(top?$('.brand'):dest.at?$('#period-'+dest.at):book).focus({preventScroll:true});
}
function setMode(value){
  if(showDetails===value)return;
  showDetails=value;
  article.innerHTML=chapterHTML();
  $('[data-action="'+(value?'list':'tree')+'"]',article)?.focus({preventScroll:true});
  status.textContent=value?'已切换为详读':'已切换为树形';
}
function openSearch(){
  if(shelf.open)shelf.close();
  if(!find.open){input.value='';searchResults();find.showModal()}
  input.focus();input.select();
}
function marked(name,raw){
  const k=name.toLowerCase().indexOf(raw.toLowerCase());
  return !raw||k<0?esc(name):esc(name.slice(0,k))+'<mark>'+esc(name.slice(k,k+raw.length))+'</mark>'+esc(name.slice(k+raw.length));
}
function searchResults(){
  const q=input.value.trim();
  const popularResults=lib.search(q);
  const info=$('#find-info');
  info.textContent=!q?'常用入口':popularResults.length?popularResults.length+' 个匹配节点':'未找到匹配的条目。试试英文缩写、年份或 #资料编号。';
  const first=popularResults[0],term=simplify(q);
  const suggested=first&&term&&!/^\d+$/.test(term)?lib.comparisons[first][0]:null;
  if(suggested){
    info.insertAdjacentHTML('beforeend',navLink('#compare/'+suggested.id,'对照阅读 · '+esc(suggested.title)+icon('arrow')));
  }
  const more=guide.suggestions(q);
  const additions=q?lib.filterReferences(q).filter(r=>r.sections):[];
  const items=map(more,item=>navLink(item.url,'<span class="hit-text">'+marked(item.name,q)+'</span><time>'+item.kind+'</time>'+icon('right'),'class="hit journey-hit"'))+
    map(additions,r=>navLink(sectionURL(r.sections[0]),'<span class="hit-text">'+esc(r.title)+'<small>手册增补 · 前往引用章节</small></span><time>#'+r.num+'</time>'+icon('upRight'),'class="hit journey-hit"'));
  if(items)info.firstChild.textContent=popularResults.length+' 个节点 · '+(more.length+additions.length)+' 个相关入口';
  const result=popularResults.map(k=>{
    const n=lib.N[k],f=lib.F[n.family];
    return navLink('#node/'+k,'<span class="tag-dot"></span><span class="hit-text">'+marked(n.name,q)+'<small>'+esc(f.title)+' · '+esc(f.groups[n.group].title)+'</small></span><time>'+esc(n.date)+'</time>'+icon('right'),'class="hit" data-tone="'+f.domain+'"');
  });
  if(items)result.splice(1,0,items);
  $('#hits').innerHTML=result.join('');
  $('#hits').scrollTop=0;
}
const downloads=[
  ['agent-evolution.html','离线交互版','HTML','树、年表、谱系、案例和实验，含概念短文','单文件'],
  ['output/agent-atlas-reader.html','研读手册','HTML','426 篇短文、272 篇分析与展望','离线全书'],
  ['output/pdf/agent-evolution.pdf','可跳转图册','PDF','主线、概念、案例与参考索引','含书签'],
  ['agent-evolution-timeline.png','年代演进长图','PNG','13 个时期与跨期实践','高清'],
  ['agent-evolution.png','技术全景树','PNG','12 条主线、93 组、426 个节点','高清'],
  ['agent-evolution-timeline.opml','年代思维导图','OPML','按时期整理全部节点','年表'],
  ['agent-evolution.opml','技术思维导图','OPML','按十二条主线整理','主线'],
  ['agent-evolution.md','文字大纲','MD','主线、节点说明、关系和引用','大纲'],
  ['data/atlas.json','结构化数据','JSON','节点、分类、联系、转折点和案例','索引']
];
function displayShelf(kind){
  const about=kind==='about';
  $('#shelf-title').textContent=about?'编选说明':'下载图谱';
  const smallLink=(file,label)=>'<a href="'+file+'" target="_blank" rel="noopener">'+label+icon('upRight')+'</a>';
  $('#shelf-body').innerHTML=about?
    '<div class="explanation"><h3>这棵树怎样读</h3><p>十二条主线按行动中的问题组织。年表从中选出 100 个技术转折点，另附完整年代树。谱系按有解释的联系寻找阅读路径。案例和实验可以换条件重做，所有数字都是教学演算。</p>'+
    '<h3>研读手册</h3><p>从任意节点阅读概念短文与示例，或沿章节查阅分支进展。例子用于教学，个人判断与 2027–2028 年预测均有单独标注。</p><h3>时间与范围</h3><p>资料截至 2026 年 12 月 28 日。13 个时期按技术问题归纳，重点是大模型智能体，并回溯经典控制、规划和分布式智能。</p>'+
    '<p>365 个节点的日期对应所引论文、系统公告、公开版本或案例，可能晚于概念首次提出的时间。61 个持续维护的项目、通用构型和实践归入跨期类别。</p>'+
    '<h3>树枝与联系</h3><p>保留的五类索引分别表示决策基础、单体能力、组织协作、能力应用与运行治理。同一节点在每棵分类树中各出现一次。直接继承需要明确的来源支持，关联阅读也包括并行方法与反例。</p>'+
    '<h3>原始资料</h3><p>001–432 沿用原编号，433–442 用于手册，443–494 是本次补充的文献。编号与图册一致。厂商资料用于说明已有实现，判断性能还要看任务条件、成本与评测设置。</p>'+
    '<div class="related">'+smallLink('https://github.com/binary-1024/agent-evolution','GitHub 仓库')+smallLink('https://github.com/binary-1024/agent-evolution/issues/new','提交勘误')+'</div></div>':
    '<a class="cta" download href="output/agent-evolution-bundle.zip"><span><b>下载图谱与研读手册</b><small>ZIP · 含原图、图册、离线交互版和研读全书</small></span>'+icon('download')+'</a>'+
    '<ul class="shelf-list">'+map(downloads,([file,label,type,desc,size])=>
      '<li><a class="download-row" download href="'+file+'"><span class="format">'+type+'</span><span class="file-label">'+label+'<small>'+desc+'</small></span><span class="filesize">'+size+'</span>'+icon('download')+'</a></li>')+'</ul>';
  if(!shelf.open)shelf.showModal();
  shelf.scrollTop=0;
}
function clickAction(action,button){
  switch(action){
    case 'search':openSearch();break;
    case 'fold':{
      const expanded=!!$('.full-tree details[open]');
      for(const el of $$('.full-tree details'))el.open=!expanded;
      break;
    }
    case 'sort':reverse=!reverse;updateMenu();article.innerHTML=chapterHTML();$('[data-action="sort"]',menu)?.focus({preventScroll:true});break;
    case 'list':setMode(true);break;
    case 'tree':setMode(false);break;
    case 'close':closePanel(button.closest('dialog'));break;
    case 'share':copyLink(button);break;
    case 'about':case 'download':displayShelf(action);break;
    case 'next':case 'previous':{
      const id=activeKeys[activeKeys.indexOf(focusNode)+(action==='next'?1:-1)];
      if(id)route('#node/'+id);
      break;
    }
    case 'ref-next':case 'ref-prev':
      currentSourcePage+=action==='ref-next'?1:-1;
      showSources();
      $('.source-controls').scrollIntoView({block:'start'});
      $('#ref-query').focus({preventScroll:true});
      break;
  }
}
function wire(){
  guide.wire(article,()=>view,route,path=>{
    const share=$('.share-row',article);
    if(share){
      share.querySelector('label').hidden=true;
      resetCopy(share.querySelector('button'));
    }
    view=lib.parse(path);
    history.replaceState({panel:view.path},'',view.path);
  },chapterJump);
  window.addEventListener('popstate',()=>route(location.hash,{historyMove:true}));
  article.addEventListener('toggle',e=>{
    if(e.target.matches('.full-tree details')){
      $('.fold-tree').textContent=($('.full-tree details[open]')?'收起':'展开')+'全部'+(view.tab==='tree'?'主线':'主干');
    }
  },true);
  document.addEventListener('click',e=>{
    const t=e.target.closest('button,a');
    if(t&&t.tagName.toLowerCase()==='a'){
      const url=t.getAttribute('href')||'';
      if(e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||e.button!==0)return;
      if(t.hasAttribute('data-home')){
        e.preventDefault();
        history.pushState({},'',location.pathname);
        route('',{historyMove:true});
      }else if(t.hasAttribute('data-top')){
        e.preventDefault();window.scrollTo(0,0);$('.brand').focus({preventScroll:true});
      }else if(url==='#reading'){
        e.preventDefault();chapterJump();book.focus({preventScroll:true});
      }else if(url.startsWith('#')){
        e.preventDefault();
        route(url,{source:t});
      }
    }else if(t?.dataset.action&&!t.disabled)clickAction(t.dataset.action,t);
    if(e.target instanceof HTMLDialogElement){
      const rect=e.target.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closePanel(e.target);
    }
  });
  document.addEventListener('change',e=>{if(e.target.id==='select-index')route(e.target.value)});
  document.addEventListener('input',e=>{
    if(e.target===input)searchResults();
    if(e.target.id==='ref-query'){refQuery=e.target.value;currentSourcePage=0;showSources()}
  });
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.defaultPrevented)return;
    if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')||
       (e.key==='/'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))){
      e.preventDefault();openSearch();return;
    }
    if(find.open){
      const hits=$$('.hit',find);
      if(e.key==='Enter'&&e.target===input&&hits.length){e.preventDefault();hits[0].click();return}
      if(['ArrowUp','ArrowDown'].includes(e.key)&&hits.length){
        const i=hits.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);
        e.preventDefault();
        if(i<0)input.focus();else hits[Math.min(i,hits.length-1)].focus();
      }
    }else if(reader.open&&['ArrowLeft','ArrowRight'].includes(e.key)&&e.target.tagName!=='INPUT'){
      e.preventDefault();clickAction(e.key==='ArrowLeft'?'previous':'next');
    }
  });
  reader.addEventListener('cancel',e=>{e.preventDefault();closePanel(reader)});
  if('scrollRestoration'in history)history.scrollRestoration='manual';
}
async function start(){
  if(offline)db=offline.db;
  else{
    const response=await fetch('data/atlas.json?v=agent2');
    if(!response.ok)throw new Error('Data request failed ('+response.status+')');
    db=await response.json();
  }
  lib=catalogue(db);
  guide=journeys(db,lib,{woods,navControls,icon,guideLink});
  stamp();wire();route(location.hash,{initial:true});
}
start().catch(error=>{
  console.error(error);
  article.setAttribute('aria-busy','false');
  article.innerHTML='<section class="before-js"><h2>暂时无法读取图谱数据</h2><p>请刷新页面，或直接打开离线版、长图和图册。</p><a href="read/index.html">研读手册</a><a href="agent-evolution.html">离线交互版</a><a href="agent-evolution-timeline.png">年代长图</a><a href="output/pdf/agent-evolution.pdf">PDF 图册</a></section>';
});
