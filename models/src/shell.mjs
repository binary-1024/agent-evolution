import {readFileSync} from 'node:fs';
import '../assets/views.js';
import '../assets/plate.js';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const url='https://binary-1024.github.io/agent-evolution/models/';
const desc='从统计学习与神经网络，读到强化学习、语言模型、后训练和多模态。沿年代、技术分支与交汇路线，查阅原理、例子、局限及论文。';
const title='大模型演进图谱';
const nav=[['tree','技术树'],['time','年代'],['lineage','模型谱系','谱系'],['tour','路线'],['map','关联图'],['compare','概念对照','对照'],['lab','实验室','实验'],['sources','资料']];
function offlineStyle(){
  const licenses=['newsreader','notoserifsc'].map(name=>read('../assets/fonts/'+name+'-OFL.txt').trim().replace(/[ \t]+$/gm,'')).join('\n\n');
  const css=read('assets/style.css').replace(/url\(([^)]+\.woff2)\)/g,(_,file)=>{
    const data=readFileSync(new URL('../assets/'+file,import.meta.url)).toString('base64');
    return 'url(data:font/woff2;base64,'+data+')';
  });
  return '<style>/*\n'+licenses+'\n*/\n'+css+'</style>';
}
const logo='assets/mark.svg';
export function render(db,format='atlas',chapter=null,version='1'){
  const {fmt,icon,go,book,escape,indexPaper,paperChapter}=globalThis.modelViews(db,format);
  const {nodes,domains,chapters,sources,eras}=db;
  const paper=format==='paper',offline=format==='offline';
  const prefix=paper?'../':'';
  const name=paper?(chapter?chapter.title:title+' · 研读手册'):title;
  const summary=chapter?chapter.question+chapter.core:desc;
  const here=paper?'read/'+(chapter?.id||'index')+'.html':'';
  const style=offline?offlineStyle():`<link rel="stylesheet" href="${prefix}assets/style.css?v=${version}">`;
  const jsfiles=paper?['menu','book']:['menu','views','graph','lineage','lab','site'];
  const companions=offline?'<script>'+read('../assets/eval-links.js')+'</script>':paper?'':`<script defer src="../assets/eval-links.js?v=${version}"></script>`;
  const base=offline?new URL('../',url).href:prefix+'../';
  const script=offline?`<script id="offline-db" type="application/json">${JSON.stringify(db).replaceAll('<','\\u003c')}</script>`+jsfiles.map(f=>'<script>'+read('assets/'+f+'.js')+'</script>').join(''):
    jsfiles.map(f=>`<script defer src="${prefix}assets/${f}.js?v=${version}"></script>`).join('');
  const home=paper?'../index.html':offline?'#tree':'./';
  const brand=offline?read(logo).replace('<svg ','<svg width="36" height="36" aria-hidden="true" '):`<img src="${prefix}${logo}" width="36" height="36" alt="">`;
  const count=(value,label,path)=>`<a href="${go(path)}"><b>${value}</b>${label}</a>`;
  const search=paper?'':`<dialog id="search" aria-label="检索图谱"><div class="find-bar">${icon('search',21)}<input autocomplete="off" spellcheck="false" type="search" placeholder="中英文名、问题、年份或文献编号" aria-label="搜索图谱"><button data-action="close">取消</button></div><div id="suggestions"></div></dialog>`;
  return `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f8f8f3">
<title>${escape(name)} · Model Atlas</title>
<meta name="description" content="${escape(summary)}">
<link rel="canonical" href="${url+here}">
<meta property="og:title" content="${escape(name)} · Model Atlas"><meta property="og:type" content="${chapter?'article':'website'}">
<meta property="og:locale" content="zh_CN"><meta property="og:url" content="${url+here}">
<meta property="og:description" content="${escape(summary)}"><meta property="og:image" content="${url}assets/cover.png">
<meta property="og:image:alt" content="大模型演进图谱，从学习的数学基础到基础模型的九条技术线">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${offline?'':`<link rel="icon" href="${prefix}${logo}" type="image/svg+xml"><link rel="preload" href="${prefix}assets/title.woff2" as="font" type="font/woff2" crossorigin>`}
${!paper&&!offline?`<link rel="preload" href="data/atlas.json?v=${version}" as="fetch" crossorigin>`:''}
${style}
</head><body data-version="${version}" data-edition="${format}">
<a class="skip" href="#content">跳到正文</a>
<header class="mast"><div class="wrap topbar">
<a class="brand" href="${home}" aria-label="Model Atlas 大模型演进图谱首页">${brand}<span>Model <i>Atlas</i></span></a>
<nav class="main-nav" aria-label="主要视图">${nav.map(([id,label,short])=>`<a data-nav="${id}" href="${go(id)}" aria-label="${label}">${short?`<span class="large-nav">${label}</span><span class="small-nav">${short}</span>`:label}</a>`).join('')}<a href="${book()}" data-nav="read"${paper?' aria-current="page"':''} aria-label="研读手册"><span class="large-nav">研读手册</span><span class="small-nav">手册</span></a></nav>
<div class="actions">
${paper?`<a class="search-open" href="${go('search')}" aria-label="搜索图谱">${icon('search')}<span>搜索图谱</span></a>`:`<button class="search-open" data-action="search" aria-keyshortcuts="Control+K Meta+K /" aria-label="搜索图谱">${icon('search')}<span>搜索</span><kbd>⌘ K</kbd></button>`}
${offline?`<a class="primary" href="${url}">在线版 ${icon('jump',15)}</a>`:paper?`<a class="primary" href="${go('downloads')}">${icon('download',16)}下载</a>`:`<button class="primary" data-action="download">${icon('download',16)}下载</button>`}
</div></div></header>
<main class="wrap">
${paper?'':`<section id="intro"><div class="intro-copy">
<div class="eyebrow editions"><span>1763</span><i></i><span>2026</span><a class="companion" href="${base}">Agent 演进树 ↗</a><a class="companion" href="${base}evals/">评测与验证 ↗</a></div>
<h1>大模型演进图谱</h1>
<p>机器怎样从样本中学到规律，<br>又如何学会生成、推理与行动？</p>
<nav class="stats" aria-label="图谱统计">${count(domains.length,'条主线','tree')+count(chapters.length,'章','tree')+count(nodes.length,'个概念','tree/all')+count(sources.length,'份资料','sources')}</nav>
</div><figure>${globalThis.modelPlate(db)}<figcaption aria-live="polite"><span>图 01</span>　每个末梢代表一个概念，选择主线展开</figcaption></figure></section>`}
<div id="content" tabindex="-1">${paper?(chapter?paperChapter(chapter):indexPaper()):`<section class="loading"><h2>从统计学习到大模型</h2><p>${desc}</p><p><a class="inline" href="${book()}">直接阅读研读手册 ${icon('arrow')}</a></p></section>`}</div>
</main>
<footer class="wrap"><div><a href="${home}">Model Atlas</a>　选材截至 ${db.asOf.replaceAll('-','.')}</div>
<nav><a href="${go('about')}">编选说明</a><a href="${base}">Agent 演进树 ↗</a><a href="${base}evals/">评测与验证 ↗</a><a href="https://github.com/binary-1024/agent-evolution/tree/main/models" target="_blank" rel="noopener">GitHub ↗</a><button data-action="top">回到顶部 ↑</button></nav></footer>
${paper?'':`<dialog class="drawer" id="drawer" aria-labelledby="essay-title"><div class="drawer-head"></div><div class="drawer-body" tabindex="-1" autofocus></div><div class="notice" role="status" aria-live="polite"></div></dialog>${search}
<dialog id="downloads" aria-label="下载图谱"></dialog>`}
<div class="notice" role="status" aria-live="polite"></div>
${companions}${script}
</body></html>
`;
}
