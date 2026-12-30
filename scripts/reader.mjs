import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { catalogue, seq, dateRange, familyPath, aliases } from '../assets/model.js';
import { modelLinks } from '../assets/model-links.js';
import '../assets/eval-links.js';
const evalLinks=globalThis.evalLinks.agents;
import { companions } from '../assets/companions.js';
import { labs,runLab } from '../assets/experiments.js';
import { canopy } from '../assets/canopy.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = path => readFileSync(resolve(root, path), 'utf8');
const save = (path, body) => writeFileSync(resolve(root, path), body);
const encode = path => readFileSync(resolve(root, path)).toString('base64');
const url = 'https://binary-1024.github.io/agent-evolution/';
const db = JSON.parse(read('data/atlas.json'));
const lib = catalogue(db);
const supplement = Object.values(lib.S).filter(s=>s.sections);
const sourceById = {...lib.S, ...Object.fromEntries(supplement.map(s=>[s.id,s]))};
const check = process.argv.includes('--check');
const docs = new Map();
const familyIds = lib.families.map(f => f.id);
const specs = [
  {id:'prelude', name:'从反馈到协作', kind:'卷首', link:''},
  ...db.domains.flatMap((d,i) => [
    {id:d.id, name:d.name, kind:'主干 '+seq(i+1), tone:d.id, domain:d, link:'#topics/'+d.id},
    ...d.families.map(k=>({id:k, name:lib.F[k].title, kind:'分支 '+seq(familyIds.indexOf(k)+1),
      tone:d.id, family:lib.F[k], groups:lib.F[k].groups, link:familyPath(lib.F[k])}))
  ]),
  ...db.eras.map((e,i)=>({id:'era-'+e.id, name:e.title, kind:'年代 '+seq(i+1)+' · '+dateRange(e), groups:lib.P[e.id].groups,link:'#era/'+e.id})),
  ...db.routes.map((r,i)=>({id:'compare-'+r.id, name:r.title, kind:'对照 '+seq(i+1), groups:r.groups,link:'#compare/'+r.id,tone:'org'}))
];
for (const spec of specs) {
  const path = 'data/essays/'+spec.id+'.json';
  const data = JSON.parse(read(path));
  if((data.groups?.length||0)!==(spec.groups?.length||0)) throw Error(spec.id+' group count mismatch');
  docs.set(spec.id,{...spec, data});
}
const preface=docs.get('prelude');
const titles=[...docs.values()];
const esc=text=>String(text??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const each=(array, render)=>array.map(render).join('');
const chapterTag=id=>'chapter-'+id;
const groupTag=(id,i)=>'group-'+id+'-'+(i+1);
const entryTag=k=>'node-'+k;
const name=k=>lib.N[k].name;
const folio=(id,i,j)=>seq(familyIds.indexOf(id)+1)+'.'+(i+1)+'.'+seq(j+1);
const embeddedMark='data:image/svg+xml;base64,'+encode('assets/emblem.svg');
const css=read('assets/reader.css');
const js=read('assets/reader.js');
const licenses=['newsreader','notoserifsc'].map(name=>read('assets/fonts/'+name+'-OFL.txt').trim().replace(/[ \t]+$/gm,'')).join('\n\n');
const offlineCSS='/*\n'+licenses+'\n*/\n'+css.replace(/url\(fonts\/([a-z0-9.-]+)\)/g,(_,file)=>'url(data:font/woff2;base64,'+encode('assets/fonts/'+file)+')');
function output(file,body){
  if (check) {
    if(!existsSync(resolve(root,file)) || read(file)!==body)throw Error('Rebuild '+file+' with npm run build');
  } else save(file, body);
}

function edition(offline) {
  const brand=offline?embeddedMark:'../assets/emblem.svg';
  const atlas=offline?url:'../';
  const models=atlas+'models/read/';
  const evals=atlas+'evals/read/';
  const dir=offline?'#contents':'index.html';
  const path=(id,fragment='')=>{
    if(!docs.has(id)) throw Error('Unknown chapter '+id);
    if(offline) return '#'+(fragment||chapterTag(id));
    if(id==='prelude') return 'index.html#'+chapterTag(id);
    return id+'.html'+(fragment?'#'+fragment:'');
  };
  const nodeURL=k=>path(lib.N[k].family,entryTag(k));
  const nodeLink=k=>`<a href="${nodeURL(k)}">${esc(name(k))}</a>`;
  const cite=(refs,summary='原始资料')=>`<details class="references"><summary>${summary}<span>${refs.length}</span></summary><ol>${each(refs,k=>{
    const s=sourceById[k];
    return `<li><i>${seq(s.num,3)}</i><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} <small>${s.date?esc(s.date)+' · ':''}${esc(s.site)} ↗</small></a></li>`;
  })}</ol></details>`;
  function comparison(a,id) {
    if(!a.matrix)return '';
    const {head,rows}=a.matrix;
    return `<table class="matrix">
      <caption>速查表 <small>点第一列跳到对应分析</small></caption>
      <thead><tr>${each(head,t=>`<th scope="col">${esc(t)}</th>`)}</tr></thead>
      <tbody>${each(rows,({section,cells:[label,method,check]})=>`<tr>
        <th scope="row"><a href="#${groupTag(id,section-1)}">${esc(label)}</a></th>
        <td>${esc(method)}</td><td>${esc(check)}</td></tr>`)}</tbody>
    </table>`;
  }
  function analysis(a,level,id) {
    const extras=supplement.filter(s=>s.sections.includes(id)).map(s=>s.id);
    const refs=[...new Set([...extras,...a.links.flatMap(k=>lib.N[k].refs)])];
    return `<div class="analysis">
      <h${level} class="essay-title">${esc(a.title)}</h${level}>
      <p>${esc(a.idea)}</p>${comparison(a,id)}
      <div class="scene"><h${level+1}>举个例子</h${level+1}><p>${esc(a.example)}</p></div>
      <h${level+1}>近期进展</h${level+1}><p>${esc(a.now)}</p>
      <div class="further">${each(a.links,nodeLink)}</div>
      <h${level+1}>我的判断</h${level+1}><p>${esc(a.verdict)}</p>
      <h${level+1}>接下来观察什么 <small>2027–2028 · 预测</small></h${level+1}><p>${esc(a.outlook)}</p>
      ${cite(refs,'延伸资料')}
    </div>`;
  }
  function entry(s,k,i,j) {
    const a=s.data.entries[k],n=lib.N[k];
    const index=folio(s.id,i,j);
    const href='#'+entryTag(k);
    return `<article class="note" id="${entryTag(k)}" data-listing>
      <div class="mark"><a href="${href}" aria-label="本篇链接 · ${esc(n.name)}">${index}</a><i></i>${esc(n.date)} · ${esc(n.kind)}<button type="button" aria-label="复制${esc(n.name)}的链接" data-copy="${href}">复制链接</button></div>
      <h3><a href="${href}">${esc(n.name)}</a></h3>
      <h4 class="essay-title">${esc(a.title)}</h4>
      <p>${esc(a.idea)}</p>
      <div class="scene"><h5>举个例子</h5><p>${esc(a.example)}</p></div>
      <dl><dt>核心机制</dt><dd>${esc(n.how)}</dd><dt>适用边界</dt><dd>${esc(n.limit)}</dd></dl>
      ${n.related.length?`<aside class="related"><span>接着读</span>${each(n.related,nodeLink)}</aside>`:''}${modelLinks[k]?`
      <aside class="related"><span>人工智能册</span>${each(modelLinks[k],m=>`<a href="${models}${m.chapter}.html#node-${m.id}">${esc(m.name)} ↗</a>`)}</aside>`:''}${evalLinks[k]?`
      <aside class="related"><span>评测册</span>${each(evalLinks[k],m=>`<a href="${evals}${m.chapter}.html#node-${m.id}">${esc(m.name)} ↗</a>`)}</aside>`:''}
      <aside class="related"><span>所在主线</span><a href="${dir.replace('#contents','')}#track-${lib.trackOf[k].id}">${esc(lib.trackOf[k].name)}</a>
      <a href="${atlas}#lineage/${k}">技术谱系 ↗</a><a href="${atlas}#case/${lib.trackOf[k].case}">案例 ↗</a><a href="${atlas}#lab/${lib.trackOf[k].case}">实验 ↗</a></aside>
      ${cite(n.refs)}
      <div class="cross"><a href="${atlas}#node/${k}">在图谱看关系 ↗</a><a href="#${groupTag(s.id,i)}">回看分支分析 ↑</a></div>
    </article>`;
  }
  function leafList(g) {
    return `<ul class="leaves">${each(g.nodes,k=>`<li><a href="${nodeURL(k)}"><span>${esc(name(k))}</span><time>${esc(lib.N[k].date)}</time></a></li>`)}</ul>`;
  }
  function group(s,g,i) {
    const anchor=groupTag(s.id,i);
    return `<section id="${anchor}" class="sub" data-listing>
      <div class="mark"><a href="#${anchor}" aria-label="本组链接 · ${esc(g.title)}">${seq(i+1)}</a><i></i>${g.nodes.length} 个节点</div>
      <h2>${esc(g.title)}</h2>
      ${analysis(s.data.groups[i],3,s.id+'/'+(i+1))}
      ${s.family?each(g.nodes,(k,j)=>entry(s,k,i,j)):leafList(g)}
    </section>`;
  }
  function listRows(items) {
    return `<div class="rows">${each(items.filter(Boolean),s=>`<a href="${path(s.id)}" data-tone="${s.tone||'base'}">
      <span>${esc(s.kind)}</span><div><b>${esc(s.name)}</b><small>${esc(s.data.title)}</small></div><em>↗</em></a>`)}</div>`;
  }
  function localTOC(s){
    const perGroup=s.groups?each(s.groups,(g,i)=>`<a class="group-link" href="#${groupTag(s.id,i)}">${seq(i+1)}　${esc(g.title)}</a>`+
      (s.family?each(g.nodes,k=>`<a class="note-link" href="#${entryTag(k)}">${esc(name(k))}</a>`):'')):
      each(s.domain?.families||[],id=>`<a class="group-link" href="${path(id)}">${esc(lib.F[id].title)}</a>`);
    return `<a href="#${chapterTag(s.id)}">${esc(s.name)}</a>${perGroup}`;
  }
  function menu(s) {
    const items=localTOC(s);
    return `<aside class="local" aria-label="章节索引">
      <details class="compact"><summary>本章目录</summary><nav>${items}</nav></details>
      <div class="wide"><a class="back" href="${dir}">←　研读目录</a><nav>${items}</nav></div>
    </aside>`;
  }
  function chapter(s,i) {
    const links=[titles[i-1],titles[i+1]];
    const back=s.family&&docs.has(s.tone)?`<a href="${path(s.tone)}">${esc(lib.domains[s.tone].name)}</a>`:'';
    return `<div class="spread" data-tone="${s.tone||'base'}">${menu(s)}
      <div class="column"><header id="${chapterTag(s.id)}" class="chapter" data-listing>
        <div class="mark">${esc(s.kind)}<i aria-hidden="true"></i>${back}<a class="source-map" href="${atlas}${s.link}">查看原树 ↗</a></div>
        <h1>${esc(s.name)}</h1>
        <div class="dateline"><span>资料截至 2026.12.28</span><span>示例用于教学，判断与展望为编者分析</span></div>
        ${analysis(s.data,2,s.id)}
      </header>${s.groups?each(s.groups,(g,j)=>group(s,g,j)):listRows(s.domain.families.map(id=>docs.get(id)))}
      <nav class="sequence" aria-label="章节翻页">${each(links,(n,j)=>n?`<a href="${path(n.id)}"><small>${j?'下一章 →':'← 上一章'}</small>${esc(n.name)}</a>`:'<span></span>')}</nav>
      </div></div>`;
  }
  function field(t){
    const c=lib.cases[t.case],x=companions.entries[c.id],lab=labs[c.id];
    const trackLink='#track-'+t.id;
    const row=(inputs,title)=>{
      const result=runLab(c.id,inputs);
      return `<li><b>${esc(title)} · ${esc(result.title)}</b>
        <small>${esc(lab.controls.map((q,i)=>q.label+' '+(q.options?q.options[inputs[i]]:inputs[i]+q.unit)).join('　'))}</small>
        <p>${esc(result.rows.map(([label,val])=>label+' '+val).join('　'))}</p>
        <a href="${atlas}#lab/${c.id}/${inputs.join('-')}">用这一组参数试验 ↗</a></li>`;
    };
    const data=lib.tracks[t.id];
    return `<section class="sub field" data-tone="${t.tone}" id="track-${t.id}">
      <div class="mark"><a href="${trackLink}">主线 ${seq(data.index+1)}</a><i></i>${data.nodes.length} 篇
        <a class="source-map" href="${atlas}#tree/${t.id}">展开技术树 ↗</a></div>
      <h2>${esc(t.name)}</h2>${analysis(t,3,'track-'+t.id)}
      <h3>技术转折点</h3><ol class="turns">${each(t.points,p=>{
        const n=lib.N[p.node],source=lib.S[n.refs[0]];
        return `<li><time>${esc(n.date)}</time><div><b>${esc(p.label)}</b>
          <p>${esc(p.note)}</p>${nodeLink(p.node)}　<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">[${seq(source.num,3)}] ↗</a></div></li>`;
      })}</ol>
      <div class="further"><a href="${atlas}#time/${t.id}">与另一条主线并读 ↗</a>
        <a href="${atlas}#lineage/${t.roots[0]}">查看技术联系 ↗</a></div>
      <h3>案例 · ${esc(c.title)}</h3>
      <p>${esc(c.brief)}</p><div class="scene"><h4>题目约定</h4><p>${esc(c.condition)}</p></div>
      <h4>${esc(c.prompt)}</h4>
      ${each(c.choices,(o,i)=>`<details class="decision-note"><summary>${'ABC'[i]}　${esc(o.option)}</summary><p>${esc(o.result)}</p><p>${esc(o.lesson)}</p></details>`)}
      <h4>分步复盘</h4><ol class="turns">${each(c.steps,(step,i)=>`<li><time>${seq(i+1)}</time><div>
        <b>${esc(step.label)}</b><p>${esc(step.act)}${esc(step.signal)}</p>${nodeLink(step.node)}</div></li>`)}</ol>
      <h3>实验 · ${esc(lab.title)}</h3><p>${esc(lab.intro)}</p>
      <ul class="snapshots">${row(lab.initial,'起始条件')}${row(lab.presets[0].slice(1),lab.presets[0][0])}</ul>
      <div class="colophon"><b>演算条件</b><p>${esc(lab.rule)}</p></div>
      <div class="further"><a href="${atlas}#case/${c.id}">重做案例 ↗</a><a href="${atlas}#lab/${c.id}">动手实验 ↗</a></div>
      <h4>跨册延伸</h4><div class="further">
        <a href="${atlas}ai/#${c.ai}">人工智能 · ${esc(x.ai)} ↗</a><a href="${atlas}evals/#${c.evaluation}">评测 · ${esc(x.evaluation)} ↗</a>
        ${each(globalThis.evalReadings.filter(d=>d.agent===c.id),d=>`<a href="${atlas}evals/read/design.html#design-${d.id}">评测设计 · ${esc(d.title)} ↗</a>`)}</div>
      <h4>本线各组分析</h4><div class="further">${each(data.groups,g=>`<a href="${path(g.chapter,groupTag(g.chapter,g.number-1))}">${esc(g.title)}</a>`)}</div>
      <a class="read-on" href="#tracks">十二条主线 ↑</a>
    </section>`;
  }
  function overview() {
    const all=titles.filter(s=>s.family).flatMap(s=>s.family.nodes);
    const families=each(db.domains,d=>{
      const rows=d.families.map(id=>docs.get(id)).filter(Boolean);
      if(!rows.length)return '';
      return `<section class="cluster" data-tone="${d.id}" id="catalog-${d.id}">
        <h3><a href="${path(d.id)}">${esc(d.name)} ↗</a></h3>
        ${listRows(rows)}
      </section>`;
    });
    const periods=listRows(titles.filter(s=>s.id.startsWith('era-')));
    const topics=listRows(titles.filter(s=>s.id.startsWith('compare-')));
    const terms=each(all,k=>{
      const n=lib.N[k],s=docs.get(n.family),a=s.data.entries[k];
      const keys=[n.alias,aliases[k],n.date,n.kind,s.name,lib.trackOf[k].name,s.groups[n.group].title].filter(Boolean).join(' ');
      return `<li data-key="${k}" data-tags="${esc(keys)}" data-prose="${esc(a.idea+a.example+n.how+n.limit)}">
        <a href="${nodeURL(k)}"><b>${esc(name(k))}</b><small>${esc(a.title)}</small></a></li>`;
    });
    const additions=each(supplement,s=>{
      const first=s.sections.find(k=>!k.includes('/'))||s.sections[0];
      const [id,section]=first.split('/');
      const label=docs.get(id).name;
      const jump=path(id,section?groupTag(id,Number(section)-1):'');
      return `<li><i>${s.num}</i><div><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>
        <small>${s.date?esc(s.date)+' · ':''}${esc(s.site)}　<a href="${jump}">${esc(label)} →</a></small></div></li>`;
    });
    const art=canopy(db,false).replace('role="group"','role="img"');
    return `<div class="opening"><div><div class="mark">1943 <i></i> 2026</div><h1>AI Agent <em>研读手册</em></h1>
    <p>${all.length} 篇概念短文，从十二条主线理解智能体的原理与边界。附 100 个转折点、12 个决策案例与实验。</p>
    <div class="open-actions"><a class="read-on" href="#chapter-prelude">读卷首分析 ↓</a><a class="read-on" href="${path('compare-swarm')}">看蜂群对照表 →</a><a class="read-on" href="${models}index.html">人工智能手册 ↗</a><a class="read-on" href="${atlas}evals/">Agent 评测演进 ↗</a></div></div>${art}</div>
    <div class="directory" id="contents">
      <nav class="sidemenu" aria-label="手册分卷"><b>研读目录</b><a href="#tracks">十二条主线</a>
      ${each(db.domains,d=>`<a data-tone="${d.id}" href="#catalog-${d.id}">${esc(d.name)}</a>`)}
      <a href="#by-era">年代回看</a><a href="#by-compare">概念对照</a><a href="#chapter-prelude">卷首分析</a><a href="#supplement">增补资料</a></nav>
      <div class="column">
      <details class="lookup"><summary>查找概念 <span>${all.length} 篇</span></summary>
      <input type="search" placeholder="搜索名称、别名或例子里的词语" aria-label="查找概念"><output aria-live="polite"></output><ul>${terms}</ul></details>
      <section class="cluster" id="tracks"><h3>十二条主线</h3>
        <div class="rows">${each(db.tracks,(t,i)=>`<a href="#track-${t.id}" data-tone="${t.tone}">
          <span>主线 ${seq(i+1)}</span><div><b>${esc(t.name)}</b><small>${esc(t.title)}</small></div><em>↗</em></a>`)}</div>
      </section>
      ${families}
      <section class="cluster" id="by-era"><h3>年代回看</h3>${periods}</section>
      <section class="cluster" id="by-compare"><h3>概念对照</h3>${topics}</section>
      <section id="chapter-prelude" class="cluster prelude"><div class="mark">卷首分析 <i></i> 2026.12.28</div><h2>${preface.name}</h2>
        ${analysis(preface.data,3,'prelude')}
        <div class="colophon"><b>阅读说明</b><p>全书按技术问题组织，节点日期指向代表性资料。分类不表示直接继承。案例、比喻和数字演算用于解释原理，产品能力和研究进展可查各节原始资料。资料编号 001–432 沿用原图册，433–442 为手册增补，443–494 为此次扩编补入的文献。下载全书后可离线阅读正文和目录，原始资料和图谱链接需联网查看。判断与 2027–2028 年预测是编者的分析，未获验证。</p></div>
        <a class="read-on" href="${path('base')}">从决策与模型基础开始 →</a>
      </section>
      <section class="cluster additions" id="supplement"><h3>手册增补资料</h3>
        <p>001–432、443–494 号资料可在各篇下方查阅，也可前往<a href="${atlas}#sources/all">图谱资料索引 ↗</a>。以下是为本册近期进展增补的原始资料。</p>
        <ol class="references">${additions}</ol>
      </section>
      ${each(db.tracks,field)}</div></div>`;
  }
  function documentHTML(s,main) {
    const title=esc(s?s.name+' · Agent Atlas 研读手册':'AI Agent 研读手册 · Agent Atlas');
    const summary=esc((s||preface).data.title+' '+(s||preface).data.idea.slice(0,93)+'…');
    const self=url+'read/'+(s?s.id+'.html':'');
    const emblem=`<img width="31" height="31" src="${brand}" alt="">`;
    return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${summary}"><meta name="theme-color" content="#f8f7f1">
<link rel="canonical" href="${self}"><meta property="og:title" content="${title}"><meta property="og:description" content="${summary}">
<meta property="og:image" content="${url}assets/cover.png"><meta property="og:url" content="${self}"><meta property="og:type" content="article"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${brand}">
${offline?'<style>'+offlineCSS+'</style>':'<link rel="stylesheet" href="../assets/reader.css?v=home1"><script defer src="../assets/reader.js"></script>'}
</head><body class="${offline?'offline':'web'}">
<a class="skip" href="#main">跳到正文</a>
<header class="masthead"><nav class="wrap"><a href="${atlas}" class="logo">${emblem}<span>Agent Atlas</span></a>
<a class="library-home" href="https://binary-1024.github.io/library/" aria-label="返回书房，人工智能书房" title="返回人工智能书房"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3.5 10.5 12 3l8.5 7.5V21H15v-7H9v7H3.5Z"/></svg>返回书房</a>
<a href="${dir}">研读目录</a><a class="atlas-link" href="${atlas}">演进树</a>${offline?'':`<a class="download" href="../output/agent-atlas-reader.html" download>下载<span>全书 ↓</span></a>`}</nav></header>
<main class="wrap" id="main">${main}</main>
<footer class="wrap"><span>Agent Atlas　·　${db.edition}</span><a href="${models}index.html">人工智能册 ↗</a><a href="${evals}index.html">评测册 ↗</a><a href="${dir}">研读目录 ↑</a><a href="https://github.com/binary-1024/agent-evolution">GitHub ↗</a></footer>
${offline?'<script>'+js+'</script>':''}
</body></html>
`;
  }
  if(offline) {
    output('output/agent-atlas-reader.html',documentHTML(null,overview()+titles.slice(1).map((s,i)=>chapter(s,i+1)).join('')));
  } else {
    output('read/index.html',documentHTML(null,overview()));
    for(const [i,s] of titles.entries()) if(i) output('read/'+s.id+'.html',documentHTML(s,chapter(s,i)));
  }
}
if(!check) mkdirSync(resolve(root,'read'), {recursive:true});
edition(false);
edition(true);
console.log((check?'Verified':'Built')+' · '+titles.length+' pages · '+titles.reduce((s,d)=>s+(d.family?.nodes.length||0),0)+' entries');
