import {readFileSync} from 'node:fs';
import '../../models/assets/views.js';
import '../assets/designs.js';
import '../assets/evolution.js';
import {plate} from './plate.mjs';
const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
export const url='https://binary-1024.github.io/agent-evolution/evals/';
const title='Agent 评测演进图谱';
const desc='从文本相似度和可执行测试，到环境、轨迹、模型裁判与系统可靠性。沿 24 条技术史追踪评测方法怎样演进，从对象、维度、内容、方法和难点理解同一项评测。';
const nav=[['evolution','技术演进','演进'],['lens','五个视角','视角'],['time','演进年表','年表'],['tree','技术树','技术树'],['bench','基准索引','基准'],['map','关联图','关联'],['compare','概念对照','对照'],['sources','资料'],['studio','实践']];
const shared='../models/assets/';
const styles=[shared+'style.css','assets/evals.css','assets/designs.css','assets/evolution.css'];
const common=[shared+'menu.js'];
const scripts=[shared+'views.js',shared+'graph.js','kit/checks.js','assets/workbench.js','assets/labs.js','assets/designs.js','assets/evolution.js','assets/extension.js',shared+'site.js'];
export const inputs=[...common,...scripts,shared+'book.js',...styles,'assets/mark.svg','assets/title.woff2','src/shell.mjs','src/plate.mjs','../assets/fonts/reader.woff2','../assets/fonts/reader-it.woff2'];
function offlineStyle(){
  const license=['newsreader','notoserifsc'].map(k=>read('../assets/fonts/'+k+'-OFL.txt').trim().replace(/[ \t]+$/gm,'')).join('\n\n');
  const css=styles.map(file=>read(file).replace(/^@font-face\{font-family:SerifSC;.*$/m,'').replace(/url\(([^)]+\.woff2)\)/g,(_,path)=>{
    const data=readFileSync(new URL(path,new URL(file,root))).toString('base64');
    return 'url(data:font/woff2;base64,'+data+')';
  })).join('\n');
  return '<style>/*\n'+license+'\n*/\n'+css+'</style>';
}
export function render(db,format='atlas',chapter=null,version='1'){
  const ui=globalThis.modelViews(db,format);
  const {escape:h,book,go,indexPaper,paperChapter,icon}=ui;
  const guide=chapter?.id==='design';
  const methodPage=['methods','lenses'].includes(chapter?.id);
  const paper=format==='paper', offline=format==='offline';
  const home=paper?'../index.html':offline?'#evolution':'./';
  const prefix=paper?'../':'', base=offline?new URL('../',url).href:prefix+'../';
  const canonical=url+(paper?'read/'+(chapter?.id||'index')+'.html':'');
  const name=chapter?chapter.title:paper?title+' · 研读手册':title;
  const summary=guide||methodPage?chapter.question:chapter?chapter.question+chapter.core:desc;
  const js=common.concat(paper?[shared+'book.js']:scripts);
  const inject=offline?`<script id="offline-db" type="application/json">${JSON.stringify(db).replaceAll('<','\\u003c')}</script>`+js.map(f=>'<script>'+read(f)+'</script>').join('\n'):
      js.map(f=>`<script defer src="${prefix+f}?v=${version}"></script>`).join('\n');
  const css=offline?offlineStyle():styles.map(f=>`<link rel="stylesheet" href="${prefix+f}?v=${version}">`).join('');
  const brand=offline?read('assets/mark.svg').replace('<svg ','<svg width="37" height="37" aria-hidden="true" '):`<img src="${prefix}assets/mark.svg" width="37" height="37" alt="">`;
  const link=(path,big,small)=>`<a href="${path}"><b>${big}</b>${small}</a>`;
  const navLink=([id,full,short])=>`<a href="${go(id)}" data-nav="${id}" aria-label="${full}">${short?`<span class="large-nav">${full}</span><span class="small-nav">${short}</span>`:full}</a>`;
  return `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f8f8f3">
<title>${h(name)} · Eval Atlas</title>
<meta name="description" content="${h(summary)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${h(name)} · Eval Atlas"><meta property="og:type" content="${chapter?'article':'website'}">
<meta property="og:locale" content="zh_CN"><meta property="og:url" content="${canonical}">
<meta property="og:description" content="${h(summary)}"><meta property="og:image" content="${url}assets/cover.png">
<meta property="og:image:alt" content="Agent 评测演进图谱，放大镜下通往同一终点的多条执行轨迹">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${offline?'':`<link rel="icon" href="${prefix}assets/mark.svg" type="image/svg+xml"><link rel="preload" href="${prefix}assets/title.woff2" as="font" type="font/woff2" crossorigin>`}
${paper||offline?'':`<link rel="preload" href="data/atlas.json?v=${version}" as="fetch" crossorigin>`}
${css}</head>
<body class="evals" data-version="${version}" data-edition="${format}">
<a href="#content" class="skip">跳到正文</a>
<header class="mast"><div class="wrap topbar"><a class="brand" href="${home}" aria-label="Eval Atlas 首页">${brand}<span>Eval <i>Atlas</i></span></a>
<nav class="main-nav" aria-label="主要视图">${nav.map(navLink).join('')}<a href="${book()}" data-nav="read" aria-label="研读手册"${paper?' aria-current="page"':''}>手册</a></nav>
<div class="actions">${ui.libraryHome}${paper?`<a href="${go('search')}" class="search-open" aria-label="搜索图谱">${icon('search')}<span>搜索</span></a>`:`<button class="search-open" data-action="search" aria-keyshortcuts="Control+K Meta+K /" aria-label="搜索图谱">${icon('search')}<span>搜索</span><kbd>⌘ K</kbd></button>`}
${offline?`<a class="primary" href="${url}">在线版 ${icon('jump',15)}</a>`:paper?`<a class="primary" href="${go('downloads')}" aria-label="下载图谱">${icon('download',16)}<span>下载</span></a>`:`<button class="primary" data-action="download" aria-label="下载图谱">${icon('download',16)}<span>下载</span></button>`}</div>
</div></header>
<main class="wrap">${paper?'':`<section id="intro"><div class="intro-copy">
<div class="eyebrow editions">1927<i></i>2026<a class="companion" href="${base}">Agent 演进树 ↗</a><a class="companion" href="${base}ai/">人工智能图谱 ↗</a></div>
<h1><i>Agent</i> 评测演进图谱</h1><p>从比对一个答案，到验证一连串行动。<br>我们怎样知道一个智能体值得信赖？</p>
<nav class="stats" aria-label="图谱统计">${link('#time',db.methods.length,'条技术史')+link('#tree/all',db.nodes.length,'个概念')+link('#bench',db.benchmarks.length,'项基准')+link('#sources',db.sources.length,'份资料')}</nav>
</div>${plate(db)}
<nav class="lens-ribbon" aria-label="评测的五个视角">
${db.lenses.map((l,j)=>`<a href="#lens/${l.id}"><small>${ui.fmt(j+1)}</small><b>${l.title}</b><span>${['模型、智能体、团队','正确性、可靠性、代价','检索、规划、协作','执行、轨迹、人工评审','偏差、归因、证据缺失'][j]}</span>${icon('arrow',16)}</a>`).join('')}
</nav></section>`}
<div id="content" tabindex="-1">${paper?(methodPage?globalThis.evalEvolution(db,ui,format).handbook(chapter):guide?globalThis.evalDesigns(db,ui,format).handbook():chapter?paperChapter(chapter):indexPaper()):`<section class="loading"><h2>评测技术怎样演进</h2><p>${desc}</p><p><a href="${book()}" class="inline">直接阅读研读手册 ${icon('arrow')}</a></p></section>`}</div></main>
<footer class="wrap"><div><a href="${home}">Eval Atlas</a>　选材截至 ${db.asOf.replaceAll('-','.')}</div>
<nav><a href="${go('about')}">编选说明</a><a href="${base}">Agent 册 ↗</a><a href="${base}ai/">人工智能册 ↗</a><a href="https://github.com/binary-1024/agent-evolution/tree/main/evals" target="_blank" rel="noopener">GitHub ↗</a><button data-action="top">回到顶部 ↑</button></nav></footer>
${paper?'':`<dialog class="drawer" id="drawer" aria-labelledby="essay-title"><div class="drawer-head"></div><div class="drawer-body" tabindex="-1" autofocus></div><div class="notice" role="status" aria-live="polite"></div></dialog>
<dialog id="search" aria-label="检索图谱"><div class="find-bar">${icon('search',21)}<input autocomplete="off" spellcheck="false" type="search" placeholder="技术史、评测维度、概念、基准或文献" aria-label="搜索图谱"><button data-action="close">取消</button></div><div id="suggestions"></div></dialog>
<dialog id="downloads" aria-label="下载图谱"></dialog>`}
<div class="notice" role="status" aria-live="polite"></div>
${inject}
</body></html>
`;
}
