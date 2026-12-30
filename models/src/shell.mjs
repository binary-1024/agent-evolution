import {readFileSync} from 'node:fs';
import '../assets/views.js';
import '../assets/plate.js';
import '../assets/fields.js';
import {frontispiece} from './frontispiece.mjs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const url='https://binary-1024.github.io/agent-evolution/ai/';
const library=new URL('../models/',url).href;
const desc='沿自然语言、视觉、听觉、具身智能、符号推理与机器学习等 24 个领域追踪人工智能的历史，在交汇案例中读懂原理、边界与当代进展。';
const title='人工智能演进图谱';
const nav=[['field','领域'],['cross','交汇案例','案例'],['parallel','双线'],['tree','技术树','技术树'],['time','年代'],['tour','路线'],['map','关联图','关联'],['compare','对照'],['lab','实验'],['lineage','模型谱系','谱系'],['sources','资料']];
function offlineStyle(){
  const licenses=['newsreader','notoserifsc'].map(name=>read('../assets/fonts/'+name+'-OFL.txt').trim().replace(/[ \t]+$/gm,'')).join('\n\n');
  const css=(read('assets/style.css')+'\n'+read('assets/fields.css')).replace(/url\(([^)]+\.woff2)\)/g,(_,file)=>{
    const data=readFileSync(new URL('../assets/'+file,import.meta.url)).toString('base64');
    return 'url(data:font/woff2;base64,'+data+')';
  });
  return '<style>/*\n'+licenses+'\n*/\n'+css+'</style>';
}
const logo='assets/mark.svg';
export function render(db,format='atlas',chapter=null,version='1'){
  const ui=globalThis.modelViews(db,format);
  const {icon,go,book,escape,indexPaper,paperChapter}=ui;
  const extra=globalThis.atlasExtension(db,ui,format==='offline');
  const {nodes,domains,chapters,sources,eras}=db;
  const paper=format==='paper',offline=format==='offline';
  const prefix=paper?'../':format==='ai'?'../models/':'';
  const name=paper?(chapter?chapter.title:title+' · 研读手册'):title;
  const summary=chapter?.kind?chapter.question:chapter?chapter.question+chapter.core:desc;
  const here=paper?library+'read/'+(chapter?.id||'index')+'.html':url;
  const style=offline?offlineStyle():['style','fields'].map(css=>`<link rel="stylesheet" href="${prefix}assets/${css}.css?v=${version}">`).join('');
  const jsfiles=paper?['menu','book']:['menu','views','graph','lineage','lab','fields','site'];
  const companions=offline?'<script>'+read('../assets/eval-links.js')+'</script>':paper?'':`<script defer src="../assets/eval-links.js?v=${version}"></script>`;
  const base=offline?new URL('../',url).href:paper?'../../':'../';
  const script=offline?`<script id="offline-db" type="application/json">${JSON.stringify(db).replaceAll('<','\\u003c')}</script>`+jsfiles.map(f=>'<script>'+read('assets/'+f+'.js')+'</script>').join(''):
    jsfiles.map(f=>`<script defer src="${prefix}assets/${f}.js?v=${version}"></script>`).join('');
  const home=paper?'../../ai/':offline?'#field':'./';
  const brand=offline?read(logo).replace('<svg ','<svg width="36" height="36" aria-hidden="true" '):`<img src="${prefix}${logo}" width="36" height="36" alt="">`;
  const count=(value,label,path)=>`<a href="${go(path)}"><b>${value}</b>${label}</a>`;
  const search=paper?'':`<dialog id="search" aria-label="检索图谱"><div class="find-bar">${icon('search',21)}<input autocomplete="off" spellcheck="false" type="search" placeholder="中英文名、问题、年份或文献编号" aria-label="搜索图谱"><button data-action="close">取消</button></div><div id="suggestions"></div></dialog>`;
  return `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f8f8f3">
<title>${escape(name)} · AI Atlas</title>
<meta name="description" content="${escape(summary)}">
<link rel="canonical" href="${here}">
<meta property="og:title" content="${escape(name)} · AI Atlas"><meta property="og:type" content="${chapter?'article':'website'}">
<meta property="og:locale" content="zh_CN"><meta property="og:url" content="${here}">
<meta property="og:description" content="${escape(summary)}"><meta property="og:image" content="${library}assets/cover.png">
<meta property="og:image:alt" content="人工智能演进图谱，从机器感知到行动的 24 个领域">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${offline?'':`<link rel="icon" href="${prefix}${logo}" type="image/svg+xml"><link rel="preload" href="${prefix}assets/title.woff2" as="font" type="font/woff2" crossorigin>`}
${!paper&&!offline?`<link rel="preload" href="${prefix}data/atlas.json?v=${version}" as="fetch" crossorigin>`:''}
${style}
</head><body class="ai-edition" data-root="${prefix}" data-version="${version}" data-edition="${format}">
<a class="skip" href="#content">跳到正文</a>
<header class="mast"><div class="wrap topbar">
<a class="brand" href="${home}" aria-label="AI Atlas 人工智能演进图谱首页">${brand}<span>AI <i>Atlas</i></span></a>
<nav class="main-nav" aria-label="主要视图">${nav.map(([id,label,short])=>`<a data-nav="${id}" href="${go(id)}" aria-label="${label}">${short?`<span class="large-nav">${label}</span><span class="small-nav">${short}</span>`:label}</a>`).join('')}<a href="${book()}" data-nav="read"${paper?' aria-current="page"':''} aria-label="研读手册"><span class="large-nav">研读手册</span><span class="small-nav">手册</span></a></nav>
<div class="actions">${ui.libraryHome}
${paper?`<a class="search-open" href="${go('search')}" aria-label="搜索图谱">${icon('search')}<span>搜索图谱</span></a>`:`<button class="search-open" data-action="search" aria-keyshortcuts="Control+K Meta+K /" aria-label="搜索图谱">${icon('search')}<span>搜索</span><kbd>⌘ K</kbd></button>`}
${offline?`<a class="primary" href="${url}">在线版 ${icon('jump',15)}</a>`:paper?`<a class="primary" href="${go('downloads')}" aria-label="下载图谱">${icon('download',16)}<span>下载</span></a>`:`<button class="primary" data-action="download" aria-label="下载图谱">${icon('download',16)}<span>下载</span></button>`}
</div></div></header>
<main class="wrap">
${paper?'':`<section id="ai-intro"><div class="intro-copy">
<div class="eyebrow editions"><span>1763</span><i></i><span>2026</span><a class="companion" href="${base}">Agent 演进树 ↗</a><a class="companion" href="${base}evals/">评测演进 ↗</a></div>
<h1>人工智能演进图谱</h1>
<p>一句「把红杯递给我」，<br>牵动了多少种智能？</p>
<a class="opening-case" href="#cross/cup">从递杯开始读 ${icon('arrow',18)}</a>
<nav class="stats" aria-label="图谱统计">${count(db.fields.length,'个领域','field')+count(db.crossings.length,'个案例','cross')+count(nodes.length,'个概念','tree/all')+count(sources.length,'份资料','sources')}</nav>
</div><figure>${frontispiece()}<figcaption><span>图 01</span>　点标注读领域史，点红杯读交汇案例</figcaption></figure></section>
<section id="intro" hidden><div class="intro-copy">
<div class="eyebrow editions"><a href="#field">AI ATLAS</a><i></i><span>技术树</span></div>
<h1>人工智能演进图谱</h1>
<p>沿着共同的问题，把一项技术<br>读到具体的算法、实验与原始文献。</p>
<nav class="stats" aria-label="技术树统计">${count(domains.length,'卷','tree')+count(chapters.length,'章','tree')+count(nodes.length,'个概念','tree/all')+count(sources.length,'份资料','sources')}</nav>
</div><figure>${globalThis.modelPlate(db)}<figcaption aria-live="polite"><span>图 02</span>　每个末梢代表一个概念，选择主线展开</figcaption></figure></section>`}
<div id="content" tabindex="-1">${paper?(chapter?.kind?extra.handbook(chapter):chapter?paperChapter(chapter):indexPaper()):`<section class="loading"><h2>沿领域史阅读人工智能</h2><p>${desc}</p><p><a class="inline" href="${book()}">直接阅读研读手册 ${icon('arrow')}</a></p></section>`}</div>
</main>
<footer class="wrap"><div><a href="${home}">AI Atlas</a>　选材截至 ${db.asOf.replaceAll('-','.')}</div>
<nav><a href="${go('about')}">编选说明</a><a href="${base}">Agent 演进树 ↗</a><a href="${base}evals/">评测演进 ↗</a><a href="https://github.com/binary-1024/agent-evolution/tree/main/models" target="_blank" rel="noopener">GitHub ↗</a><button data-action="top">回到顶部 ↑</button></nav></footer>
${paper?'':`<dialog class="drawer" id="drawer" aria-labelledby="essay-title"><div class="drawer-head"></div><div class="drawer-body" tabindex="-1" autofocus></div><div class="notice" role="status" aria-live="polite"></div></dialog>${search}
<dialog id="downloads" aria-label="下载图谱"></dialog>`}
<div class="notice" role="status" aria-live="polite"></div>
${companions}${script}
</body></html>
`;
}
