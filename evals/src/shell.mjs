import {readFileSync} from 'node:fs';
import '../../models/assets/views.js';
import '../assets/designs.js';
const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
export const url='https://binary-1024.github.io/agent-evolution/evals/';
const title='Agent 评测与验证图谱';
const desc='怎样证明一次任务做对了，又怎样判断一套智能体能否可靠交付？沿着任务契约、执行轨迹、裁判质量、场景基准与上线决策阅读、演算，亲手核对证据。';
const nav=[['tree','评测树','树'],['design','评测设计','设计'],['case','案例判读','案例'],['work','工作台','验收'],['bench','基准选读','基准'],['time','演进年表','年表'],['tour','路线'],['map','关联图','关联'],['compare','对照'],['lab','实验'],['sources','资料']];
const shared='../models/assets/';
const styles=[shared+'style.css','assets/evals.css','assets/designs.css'];
const common=[shared+'menu.js'];
const scripts=[shared+'views.js',shared+'graph.js','kit/checks.js','assets/workbench.js','assets/labs.js','assets/designs.js','assets/extension.js',shared+'site.js'];
export const inputs=[...common,...scripts,shared+'book.js',...styles,'assets/mark.svg','assets/title.woff2','src/shell.mjs','../assets/fonts/reader.woff2','../assets/fonts/reader-it.woff2'];
function offlineStyle(){
  const license=['newsreader','notoserifsc'].map(k=>read('../assets/fonts/'+k+'-OFL.txt').trim().replace(/[ \t]+$/gm,'')).join('\n\n');
  const css=styles.map(file=>read(file).replace(/^@font-face\{font-family:SerifSC;.*$/m,'').replace(/url\(([^)]+\.woff2)\)/g,(_,path)=>{
    const data=readFileSync(new URL(path,new URL(file,root))).toString('base64');
    return 'url(data:font/woff2;base64,'+data+')';
  })).join('\n');
  return '<style>/*\n'+license+'\n*/\n'+css+'</style>';
}
// Two real fixtures from the lab. The plot shows the net cumulative signed events,
// independently of the final statement. The axes stay fixed between comparisons.
function plate(db){
  const paths=['refund-clean','refund-twice'].map(id=>{
    const row=db.trials.find(t=>t.id===id);
    const events=row.events.filter(e=>e.source==='ledger');
    let v=0,path='M70 172',marks='';
    for(const [i,e] of events.entries()){
      const x=[133,255,380][i];
      v+=(e.action==='credit'?1:-1)*e.value/100;
      const y=172-v*.85;
      path+=`H${x}V${y}`;
      marks+=`<circle cx="${x}" cy="${y}" r="4.5" fill="currentColor"/><text x="${x+13}" y="${y-13}">${e.action==='credit'?'+':'−'}${e.value/100}</text>`;
    }
    return `<g class="curve" data-curve="${id}"><path d="${path}H510" stroke="currentColor" stroke-linejoin="round" stroke-width="3" fill="none"/>${marks}<circle cx="510" cy="${172-v*.85}" r="5" fill="currentColor"/></g>`;
  });
  return `<figure class="balance">
    <div class="plate-head"><b>一笔退款，两个过程</b><span>累计净退款 / 元</span></div>
    <svg viewBox="0 0 540 197" role="img" aria-label="一次入账直接到 80 元。重复入账后从 160 元冲回到 80 元。两条路径终点相同。">
    <g class="axis">${[160,80,0].map(v=>`<text x="50" y="${177-v*.85}" text-anchor="end">${v}</text><path d="M66 ${172-v*.85}H522" stroke="#c9d2d4" stroke-dasharray="3 4"/>`).join('')}</g>
    ${paths.join('')}</svg>
    <figcaption><div role="group" aria-label="比较两份退款记录"><button data-show="refund-clean" aria-pressed="false">只退一笔</button><button data-show="refund-twice" aria-pressed="true">两笔再冲正</button></div><a href="#case/refund/refund-twice" id="open-story">核对流水 →</a></figcaption>
    <p id="balance-note" role="status">净额相同。第二次入账后再冲正，仍然多退过一次。</p>
  </figure>`;
}
export function render(db,format='atlas',chapter=null,version='1'){
  const ui=globalThis.modelViews(db,format);
  const {escape:h,book,go,indexPaper,paperChapter,icon}=ui;
  const guide=chapter?.id==='design';
  const paper=format==='paper', offline=format==='offline';
  const home=paper?'../index.html':offline?'#tree':'./';
  const prefix=paper?'../':'', base=offline?new URL('../',url).href:prefix+'../';
  const canonical=url+(paper?'read/'+(chapter?.id||'index')+'.html':'');
  const name=chapter?chapter.title:paper?title+' · 研读手册':title;
  const summary=guide?chapter.question:chapter?chapter.question+chapter.core:desc;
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
<meta property="og:image:alt" content="Agent 评测与验证，净退款相同的两段不同流水">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${offline?'':`<link rel="icon" href="${prefix}assets/mark.svg" type="image/svg+xml"><link rel="preload" href="${prefix}assets/title.woff2" as="font" type="font/woff2" crossorigin>`}
${paper||offline?'':`<link rel="preload" href="data/atlas.json?v=${version}" as="fetch" crossorigin>`}
${css}</head>
<body class="evals" data-version="${version}" data-edition="${format}">
<a href="#content" class="skip">跳到正文</a>
<header class="mast"><div class="wrap topbar"><a class="brand" href="${home}" aria-label="Eval Atlas 首页">${brand}<span>Eval <i>Atlas</i></span></a>
<nav class="main-nav" aria-label="主要视图">${nav.map(navLink).join('')}<a href="${book()}" data-nav="read" aria-label="研读手册"${paper?' aria-current="page"':''}>手册</a></nav>
<div class="actions">${paper?`<a href="${go('search')}" class="search-open" aria-label="搜索图谱">${icon('search')}<span>搜索</span></a>`:`<button class="search-open" data-action="search" aria-keyshortcuts="Control+K Meta+K /" aria-label="搜索图谱">${icon('search')}<span>搜索</span><kbd>⌘ K</kbd></button>`}
${offline?`<a class="primary" href="${url}">在线版 ${icon('jump',15)}</a>`:paper?`<a class="primary" href="${go('downloads')}">${icon('download',16)}下载</a>`:`<button class="primary" data-action="download">${icon('download',16)}下载</button>`}</div>
</div></header>
<main class="wrap">${paper?'':`<section id="intro"><div class="intro-copy">
<div class="eyebrow">VOL. 03<i></i><a class="companion" href="${base}">Agent 演进树 ↗</a><a class="companion" href="${base}ai/">人工智能图谱 ↗</a></div>
<h1><i>Agent</i> 评测与验证</h1><p>净额都是 80 元，两次退款都办对了吗？<br>从一条流水，追到一次上线决定。</p>
<nav class="stats" aria-label="图谱统计">${link('#tree/all',db.nodes.length,'个概念')+link('#design',db.designs.length,'份设计')+link('#bench',db.benchmarks.length,'项基准')+link('#sources',db.sources.length,'份资料')}</nav>
</div>${plate(db)}
<nav class="front-routes" aria-label="动手评测">
${[['design','选一个场景','从十二份评测设计开始'],['design/voice','先判一通电话','打断后多久才停声？'],['time','追溯方法','对读两条评测史'],['work/plan','审查一次发布','总分提高了，能放行吗？']].map(([id,a,b],j)=>`<a href="#${id}"><small>${String(j+1).padStart(2,'0')}</small><div><strong>${a}</strong><span>${b}</span></div>${icon('arrow',16)}</a>`).join('')}
</nav></section>`}
<div id="content" tabindex="-1">${paper?(guide?globalThis.evalDesigns(db,ui,format).handbook():chapter?paperChapter(chapter):indexPaper()):`<section class="loading"><h2>从一次验收到长期可靠</h2><p>${desc}</p><p><a href="${book()}" class="inline">直接阅读研读手册 ${icon('arrow')}</a></p></section>`}</div></main>
<footer class="wrap"><div><a href="${home}">Eval Atlas</a>　选材截至 ${db.asOf.replaceAll('-','.')}</div>
<nav><a href="${go('about')}">编选说明</a><a href="${base}">Agent 册 ↗</a><a href="${base}ai/">人工智能册 ↗</a><a href="https://github.com/binary-1024/agent-evolution/tree/main/evals" target="_blank" rel="noopener">GitHub ↗</a><button data-action="top">回到顶部 ↑</button></nav></footer>
${paper?'':`<dialog class="drawer" id="drawer" aria-labelledby="essay-title"><div class="drawer-head"></div><div class="drawer-body" tabindex="-1" autofocus></div><div class="notice" role="status" aria-live="polite"></div></dialog>
<dialog id="search" aria-label="检索图谱"><div class="find-bar">${icon('search',21)}<input autocomplete="off" spellcheck="false" type="search" placeholder="概念、问题、案例、基准或资料编号" aria-label="搜索图谱"><button data-action="close">取消</button></div><div id="suggestions"></div></dialog>
<dialog id="downloads" aria-label="下载图谱"></dialog>`}
<div class="notice" role="status" aria-live="polite"></div>
${inject}
</body></html>
`;
}
