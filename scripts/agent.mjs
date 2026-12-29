// Build first-volume exports without network requests or a bundler dependency.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {catalogue,seq,dateRange} from '../assets/model.js';
import {labs,runLab} from '../assets/experiments.js';
import {plate} from '../assets/plates.js';
import {canopy} from '../assets/canopy.js';
import {companions} from '../assets/companions.js';

const root=new URL('../',import.meta.url);
const site='https://binary-1024.github.io/agent-evolution/';
const read=(file,enc='utf8')=>readFileSync(new URL(file,root),enc);
const json=f=>JSON.parse(read(f));
const db=json('data/atlas.json'),lib=catalogue(db);
const {N,S,F}=lib;
const tracks=Object.values(lib.tracks);
const essays=Object.fromEntries(lib.families.map(f=>[f.id,json('data/essays/'+f.id+'.json')]));
const entry=k=>essays[N[k].family].entries[k];
const each=(arr,fn)=>arr.map(fn).join('');
const refs=k=>N[k].refs.map(id=>S[id]);
const textEscape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll('\n','&#10;');
const docTitle='AI Agent 演进图谱';
const write=(f,body)=>{
  if(process.argv.includes('--check'))assert.ok(read(f)===body,'Rebuild '+f);
  else writeFileSync(new URL(f,root),body);
};
function outlines(timeline){
  function section(depth,id,title,url,note,children=''){
    const pad='  '.repeat(depth);
    const line=`${pad}<outline id="${id}" text="${textEscape(title)}" url="${site}${url}" _note="${textEscape(note)}"`;
    return children?`${line}>\n${children}${pad}</outline>\n`:line+'/>\n';
  }
  function node(k){
    const n=N[k],e=entry(k);
    const note=[e.title,e.idea,'例子　'+e.example,'核心机制　'+n.how,'适用边界　'+n.limit,
      ...lib.pairings[k].map(b=>b.type+' · '+N[b.to].name+'　'+b.explain),...refs(k).map(r=>'['+seq(r.num,3)+'] '+r.title+' '+r.url)].join('\n');
    return section(5,'node-'+k,n.date+'　'+n.name,'#node/'+k,note);
  }
  const tree=timeline?each(db.eras,e=>section(3,'era-'+e.id,dateRange(e)+'　'+e.title,'#era/'+e.id,
    [e.question,e.change,e.limit].join('\n'),each(db.periods[e.id].groups,(g,i)=>
      section(4,'period-'+e.id+'-'+i,g.title,'#era/'+e.id,g.explain,each(g.nodes,node))))):
    each(tracks,t=>section(3,'track-'+t.id,seq(t.index+1)+'　'+t.name,'#tree/'+t.id,
      [t.title,t.idea,t.example,t.now,'编者判断　'+t.verdict,'预测　'+t.outlook].join('\n'),
      each(t.groups,g=>section(4,'group-'+g.chapter+'-'+g.number,g.title,'read/'+g.chapter+'.html#group-'+g.chapter+'-'+g.number,g.explain,each(g.nodes,node)))));
  const title=docTitle+' · '+(timeline?'年代':'十二条主线');
  return `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head><title>${title}</title></head>
  <body>
${section(2,'root',title,timeline?'#time/all':'#tree/all','资料截至 '+db.date,tree)}  </body>
</opml>
`;
}
function markdown(){
  const ref=r=>`[${seq(r.num,3)}](${r.url})`;
  const node=k=>`[${N[k].name}](${site}#node/${k})`;
  const docs=[];
  const h=(d,s)=>docs.push('#'.repeat(d)+' '+s);
  const p=(...s)=>docs.push(...s);
  h(1,docTitle);
  p(`[交互树](${site})　·　[研读手册](${site}read/)　·　[年表](${site}#time/all)　·　[资料索引](${site}#sources/all)`,
    `资料截至 ${db.date}。沿十二条主线收录 426 篇短文、100 个转折点与 12 个教学案例。日期代表所选资料时间，可能晚于概念的首次提出。编者判断与 2027–2028 年预测用于讨论。`);
  p(tracks.map(t=>`- [${seq(t.index+1)}　${t.name}](#track-${t.id})　${t.title}`).join('\n'));
  for(const t of tracks){
    p(`<a id="track-${t.id}"></a>`);
    h(2,seq(t.index+1)+'　'+t.name);
    p('**'+t.title+'**',t.idea,'**举个例子**　'+t.example,'**近期进展**　'+t.now,'**编者判断**　'+t.verdict,
      '**观察指标 · 2027–2028 年预测**　'+t.outlook);
    h(3,'文献转折点');
    p(t.points.map(o=>`- ${N[o.node].date}　${node(o.node)} · ${o.label}　${o.note} ${ref(refs(o.node)[0])}`).join('\n'));
    const c=lib.cases[t.case];
    h(3,'案例 · '+c.title);
    p(c.brief,c.condition,'**'+c.prompt+'**');
    c.choices.forEach((o,i)=>p(`**${'ABC'[i]}　${o.option}**　${o.result}${o.lesson}`));
    p(c.steps.map((s,i)=>`${i+1}. ${node(s.node)}　${s.act}${s.signal}`).join('\n'));
    p(`[动手实验 · ${labs[c.id].title}](${site}#lab/${c.id})　·　[跨读人工智能](${site}ai/#${c.ai})　·　[跨读评测与验证](${site}evals/#${c.evaluation})`);
    for(const g of t.groups){
      h(3,g.title);
      p(g.explain+` [本组分析](${site}read/${g.chapter}.html#group-${g.chapter}-${g.number})`);
      for(const k of g.nodes){
        const n=N[k],e=entry(k);
        h(4,n.date+'　'+node(k));
        p('**'+e.title+'**　'+e.idea,'**例子**　'+e.example,'**核心机制**　'+n.how,'**边界**　'+n.limit,
          `[看谱系](${site}#lineage/${k})　·　资料 ${refs(k).map(ref).join('　')}`);
      }
    }
  }
  h(2,'年代回看');
  for(const e of db.eras){
    h(3,`[${dateRange(e)}　${e.title}](${site}#era/${e.id})`);
    p(e.question,e.change,e.limit,db.periods[e.id].groups.map(g=>'- '+g.title+'　'+g.nodes.map(node).join(' · ')).join('\n'));
  }
  h(2,'概念对照');
  for(const r of db.routes){
    h(3,`[${r.title}](${site}#compare/${r.id})`);
    p(r.question,r.groups.map(g=>'- '+g.title+'　'+g.explain+'　'+g.nodes.map(node).join(' · ')).join('\n'));
  }
  h(2,'技术之间的联系');
  p('“接续”的箭头表示顺序。其余联系供双向对照，分类和阅读路径本身不证明继承关系。');
  for(const kind of ['接续','实现','重现','互补','对照']){
    h(3,kind);
    p(db.bridges.filter(b=>b.type===kind).map(b=>`- ${node(b.start)} ${kind==='接续'?'→':'·'} ${node(b.end)}　**${b.relation}**　${b.explain}`).join('\n'));
  }
  h(2,'参考资料');
  p(lib.references.map(r=>`- ${ref(r)}　${r.title}　·　${r.site}${r.sections?'　·　手册增补':''}`).join('\n'));
  return docs.join('\n\n')+'\n';
}
function interactive(){
  const mark='data:image/svg+xml;base64,'+read('assets/emblem.svg','base64');
  const license=['newsreader','notoserifsc'].map(name=>read('assets/fonts/'+name+'-OFL.txt').trim().replace(/[ \t]+$/gm,'')).join('\n\n');
  const css='/*\n'+license+'\n*/\n'+['atlas','journeys'].map(id=>read('assets/'+id+'.css')).join('\n')
    .replace(/url\(fonts\/([a-z0-9.-]+)\)/g,(_,name)=>'url(data:font/woff2;base64,'+read('assets/fonts/'+name,'base64')+')');
  // These files use only named exports and single-line imports. Wrap private
  // helpers so identically named functions in two modules stay independent.
  const files=['model','model-links','eval-links','companions','canopy','plates','experiments','journeys','atlas'];
  const program=files.map(name=>{
    const input=read('assets/'+name+'.js');
    const names=Array.from(input.matchAll(/^export (?:const|function) (\w+)/gm),m=>m[1]).join(',');
    const source=input.replace(/^import .*;\n/gm,'').replace(/^export /gm,'');
    const publish=names?'const {'+names+'}=':'';
    return `// ${name}\n${publish}(()=>{\n${source}\nreturn {${names}};\n})();`;
  }).join('\n');
  const data=JSON.stringify({db,essays}).replaceAll('<','\\u003c');
  const script=`'use strict';
globalThis.agentArchive=JSON.parse(document.getElementById('agent-data').textContent);
const publicBase='${site}';
function onlineLinks(node){
  if(!node.querySelectorAll)return;
  for(const a of [node,...node.querySelectorAll('a[href]')]){
    if(!a.matches?.('a[href]'))continue;
    const link=a.getAttribute('href');
    if(!link||link.startsWith('#')||link.startsWith('https:')||link==='./')continue;
    a.href=publicBase+link;
  }
}
onlineLinks(document);
new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(onlineLinks))).observe(document.body,{childList:true,subtree:true});
${program}`;
  new Script(script);
  return read('index.html').replace(/  <link rel="preload".*?\n/g,'')
    .replace(/  <link rel="stylesheet".*?\n/g,'').replace(/  <script type="module".*?\n/g,'')
    .replaceAll('assets/emblem.svg',mark).replace('</head>',()=>'<style>\n'+css+'</style>\n</head>')
    .replace('>下载</span>','>在线下载</span>')
    .replace('</body>',()=>`<script type="application/json" id="agent-data">${data}</script>
<script>${script.replace(/<\/script/gi,'<\\/script')}</script>
</body>`);
}
if(process.argv.includes('--print-data')){
  const exercises=Object.fromEntries(db.cases.map(c=>{
    const l=labs[c.id];
    const rows=[['起始条件',...l.initial],...l.presets].map(([name,...values])=>{
      const result=runLab(c.id,values);
      return {name,values,settings:l.controls.map((q,i)=>[q.label,q.options?q.options[values[i]]:values[i]+' '+q.unit]),
        ...result,svg:plate(c.id,result)};
    });
    return [c.id,{...l,rows,companions:companions.entries[c.id]}];
  }));
  process.stdout.write(JSON.stringify({tree:canopy(db,false),exercises}));
}else{
  write('agent-evolution.html',interactive());
  write('agent-evolution.md',markdown());
  write('agent-evolution.opml',outlines(false));
  write('agent-evolution-timeline.opml',outlines(true));
  console.log('Agent Atlas · standalone app, Markdown, thematic and chronological OPML');
}
