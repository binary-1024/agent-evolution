import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {readdirSync,readFileSync,existsSync} from 'node:fs';
import '../assets/eval-links.js';
import '../models/assets/views.js';
import '../models/assets/graph.js';
import '../evals/kit/checks.js';
import '../evals/assets/workbench.js';
import '../evals/assets/designs.js';

const root=new URL('../',import.meta.url);
const get=path=>readFileSync(new URL(path,root),'utf8');
const json=file=>JSON.parse(get(file));
const pages=folder=>readdirSync(new URL(folder,root)).filter(n=>n.endsWith('.html')).map(n=>folder+'/'+n);
const db=json('evals/data/atlas.json');
const {nodes:agents,cases:agentCases}=json('data/atlas.json');
const aiCross=json('models/data/atlas.json').crossings;
const models=new Map(json('models/data/atlas.json').nodes.map(n=>[n.id,n]));
const {N,S,adjacency,escape:h}=globalThis.modelViews(db);
const {nodes,domains,chapters,tours,eras,comparisons,links,sources,benchmarks,labs,cases,trials,designs,scenarios}=db;
const groups=chapters.flatMap(c=>c.groups), analyses=[...groups,...domains,...chapters,...eras,...comparisons,...tours,...designs];
const ids=arr=>arr.map(o=>o.id);
const unique=(arr,label)=>assert.equal(arr.length,new Set(arr).size,label);
const equalSet=(arr,other,label)=>assert.deepEqual(arr.slice().sort(),other.slice().sort(),label);
for(const script of readdirSync(new URL('evals/assets/',root)).filter(n=>n.endsWith('.js')))new Script(get('evals/assets/'+script),{filename:script});
assert.equal(db.edition,'evals');
assert.deepEqual([domains,chapters,groups,nodes,eras,tours,comparisons,links,sources,benchmarks,labs,cases,trials].map(a=>a.length),
  [10,41,123,373,10,17,18,588,333,77,24,12,54]);
assert.equal(new Set(benchmarks.map(b=>b.category)).size,8);
assert.deepEqual(groups.flatMap(g=>g.nodes),ids(nodes));
assert.deepEqual(chapters.map(c=>c.num),Array.from({length:41},(_,i)=>i+1));
for(const rows of [domains,chapters,nodes,groups,tours,comparisons,sources,benchmarks,eras,cases,trials,labs,designs,scenarios]){
  unique(ids(rows),'ids');
  for(const r of rows)assert.match(r.id,/^[a-z0-9-]+$/);
}
for(const [rows,fields,min] of [[nodes,['question','core','example','limit'],135],[analyses,['question','core','example','now','view','forecast'],165]]){
  for(const f of fields)unique(rows.map(r=>r[f]),f);
  for(const row of rows){
    const text=fields.map(f=>row[f]);
    assert(text.every(x=>typeof x==='string'&&x.trim().length>5),row.id);
    assert(text.join('').length>=min,row.id);
    assert.doesNotMatch(text.join(''),/待补充|TODO|undefined|�/);
    assert(row.refs.length&&row.refs.every(id=>S[id]),row.id);
  }
}
for(const n of nodes){
  const c=chapters.find(c=>c.id===n.chapter);
  assert(c?.groups.some(g=>g.id===n.group&&g.nodes.includes(n.id))&&n.domain===c.domain);
  assert.equal(n.num,nodes.indexOf(n)+1);
  assert.equal(n.year||0,n.year?S[n.refs[0]].year:0);
  assert(eras.some(e=>e.id===n.era&&n.year>=e.from&&n.year<=e.to));
  assert(adjacency[n.id].length>=2,n.id);
}
for(const s of sources){
  assert(s.title&&s.kind&&s.num===sources.indexOf(s)+1);
  assert.equal(new URL(s.url).protocol,'https:');
  assert(!s.year||s.year<=+db.asOf.slice(0,4));
}
for(const b of benchmarks)assert(N[b.node].refs.includes(b.ref)&&b.year==S[b.ref].year&&b.kinds.length&&b.unit&&b.oracle&&b.limit,b.id);
for(const o of [...labs,...cases])for(const k of o.nodes||o.links)assert(N[k],k);
for(const t of tours)unique(t.steps.map(s=>s.node),t.id);
for(const id of db.suggestions)assert(N[id]);
for(const c of cases){
  const records=trials.filter(t=>t.task===c.id);
  assert.deepEqual(ids(records),ids(c.items));
  assert.equal(c.title,db.contracts.find(t=>t.id===c.id).title);
  unique(c.channels,c.id);
  for(const t of records)assert([...t.complete,...t.events.map(e=>e.source)].every(k=>c.channels.includes(k)),t.id);
}
equalSet(ids(designs),ids(cases),'case studies');
assert.equal(new Set(designs.flatMap(d=>d.refs)).size,76);
unique(designs.flatMap(d=>d.points.map(p=>p.note)),'turn notes');
for(const d of designs){
  assert.equal(d.points.length,7);
  assert.deepEqual(d.points.map(p=>p.ref),d.refs);
  assert(d.bench.length===2&&d.bench.every(b=>ids(benchmarks).includes(b)));
  for(const [i,p] of d.points.entries()){
    assert(p.year===S[p.ref].year&&p.year>=(d.points[i-1]?.year||0)&&N[p.node].refs.includes(p.ref));
    assert(eras.some(e=>e.from&&p.year>=e.from&&p.year<=e.to));
  }
}
assert.deepEqual(ids(scenarios),['plan','retest','complete']);
assert.deepEqual(ids(sources),get('evals/src/source-order.txt').trim().split(/\s+/));
const graph=globalThis.modelGraph(db,globalThis.modelViews(db));
unique(links.map(l=>[l.start,l.end].sort().join('/')),'edges');
for(const l of links)for(const [a,b] of [[l.start,l.end],[l.end,l.start]])
  assert(adjacency[a].some(t=>t.to===b&&t.r===l.relation&&t.text===l.note));
for(const [a,b] of graph.examples){
  const path=graph.path(a,b);
  assert(path.length>1&&path[0]===a&&path.at(-1)===b);
  assert.deepEqual(graph.path(b,a),path.reverse());
}
let diameter=0;
for(const n of nodes){
  const dist=new Map([[n.id,0]]);
  for(const [k,d] of dist)for(const edge of adjacency[k])if(!dist.has(edge.to))dist.set(edge.to,d+1);
  assert.equal(dist.size,nodes.length,n.id);
  const [farthest,d]=Array.from(dist).at(-1);
  diameter=Math.max(diameter,d);
  assert.equal(graph.path(n.id,farthest).length,d+1);
  const shape=graph.view(n.id)[1];
  assert.doesNotMatch(shape,/NaN|undefined/);
  const points=Array.from(shape.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="11.6"/g),m=>[+m[1],+m[2]]);
  assert.equal(points.length,adjacency[n.id].length+1);
  points.forEach(([x,y],i)=>{for(const [a,b] of points.slice(i+1))assert(Math.hypot(a-x,b-y)>23.2,n.id);});
}
console.log(`Eval graph · ${nodes.length} essays · ${analyses.length} analyses · ${links.length} connections · diameter ${diameter}`);

const base='https://binary-1024.github.io/agent-evolution/';
const htmlPaths=['evals/index.html',...pages('evals/read')];
const html=new Map(htmlPaths.map(f=>[f,get(f)]));
const anchors=new Map();
assert.equal(htmlPaths.length,chapters.length+3);
for(const [file,s] of html){
  const list=Array.from(s.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
  unique(list,file);anchors.set(file,new Set(list));
  assert(s.includes('lang="zh-CN"')&&s.includes('<link rel="canonical"'),file);
}
const targets=Object.fromEntries(Object.entries({tree:[...domains,...chapters,{id:'all'}],node:nodes,map:nodes,lab:labs,compare:comparisons,tour:tours,time:eras,read:[...chapters,{id:'index'},{id:'design'}],design:designs,parallel:designs,history:designs,case:cases,work:[...trials,...scenarios,{id:'pairs'},{id:'audit'}],bench:benchmarks,sources}).map(([k,v])=>[k,new Set(ids(v))]));
for(const b of benchmarks)targets.bench.add(b.category);
for(const key of ['content','search','downloads','about','practice'])targets[key]=new Set();
function route(hash,from){
  if(!hash)return;
  const [tab,id,anchor,...rest]=decodeURIComponent(hash).split('/');
  const detail=from+' → '+hash;
  assert(!rest.length&&Object.hasOwn(targets,tab),detail);
  if(id)assert(targets[tab].has(id),detail);
  if(anchor){
    if(tab==='read')assert(anchors.get('evals/read/'+id+'.html').has(anchor),detail);
    else if(tab==='map')assert(N[anchor],detail);
    else if(tab==='parallel')assert(id!==anchor&&targets.design.has(anchor),detail);
    else if(tab==='history')assert(designs.find(d=>d.id===id)?.refs.includes(anchor),detail);
    else if(tab==='design')assert(/^[1-9][0-9]*$/.test(anchor)&&+anchor<=cases.find(c=>c.id===id).items.length,detail);
    else if(tab==='bench')assert(id!==anchor&&[id,anchor].every(k=>ids(benchmarks).includes(k)),detail);
    else if(tab==='lab')assert(/^-?\d+(?:\.\d+)?(?:,-?\d+(?:\.\d+)?)*$/.test(anchor),detail);
    else if(tab==='case')assert(anchor==='audit'||cases.find(c=>c.id===id).items.some(t=>t.id===anchor),detail);
    else assert.fail(detail);
  }
}
let count=0;
function inspect(from,s,offline=false){
  for(const [,link] of s.matchAll(/<(?:a|img|script|link)\b[^>]*?\s(?:href|src)="([^"]*)"/g)){
    if(link.startsWith('data:'))continue;
    count++;
    const url=new URL(link.replaceAll('&amp;','&'),base+from);
    if(offline)assert(link.startsWith('#')||link.startsWith('https:'),link);
    assert.equal(url.protocol,'https:',link);
    if(!url.href.startsWith(base))continue;
    const file=url.pathname.slice(new URL(base).pathname.length),hash=url.hash.slice(1);
    if(file===''||file==='index.html'){
      if(hash)assert(hash.startsWith('node/')&&agents[hash.slice(5)]||agentCases.some(c=>hash==='case/'+c.id),hash);
    }else if(['models/','models/index.html','ai/','ai/index.html'].includes(file)){
      if(hash)assert(hash.startsWith('node/')&&models.has(hash.slice(5))||aiCross.some(c=>hash==='cross/'+c.id),hash);
    }else if(file==='evals/'||file==='evals/index.html'||offline&&link.startsWith('#')){
      route(hash,from);
    }else{
      assert(existsSync(new URL(file,root)),from+' → '+link);
      if(hash)assert(anchors.get(file)?.has(hash),from+' → '+link);
    }
  }
}
for(const [path,s] of html)inspect(path,s);
for(const doc of ['README.md','evals/README.md','evals/kit/README.md','scripts/evals/kit.md']){
  for(const [,link] of get(doc).matchAll(/\]\((https:\/\/binary-1024\.github\.io\/agent-evolution\/evals\/[^)]*)\)/g))inspect(doc,'<a href="'+link+'">');
}
let back=0;
for(const n of nodes){
  const article=html.get('evals/read/'+n.chapter+'.html').split('id="node-'+n.id+'"')[1].split('</article>')[0];
  for(const t of [n.name,n.alias,n.question,n.core,n.example,n.limit,...n.refs.map(k=>S[k].url)])
    assert(article.includes(h(t)),n.id);
  for(const key of ['agents','models']){
    for(const other of n[key]||[]){
      const original=key==='agents'?agents[other.id]:models.get(other.id);
      assert.equal(original.name,other.name);
      assert(article.includes('#node/'+other.id));
      assert(globalThis.evalLinks[key][other.id].some(v=>v.id===n.id&&v.name===n.name&&v.chapter===n.chapter));
      const page=key==='agents'?get('read/'+original.family+'.html'):get('models/read/'+original.chapter+'.html');
      const section=page.split('id="node-'+other.id+'"')[1].split('</article>')[0];
      assert(section.includes('evals/read/'+n.chapter+'.html#node-'+n.id),n.id);
      back++;
    }
  }
}
for(const file of ['index.html','read/index.html','ai/index.html','models/index.html','models/read/index.html'])assert(get(file).includes('evals/'),file);
assert.equal(back,Object.values(globalThis.evalLinks).flatMap(x=>Object.values(x).flat()).length);
const offlineName='evals/downloads/atlas.html',offline=get(offlineName);
assert.doesNotMatch(offline,/<script[^>]+src=|<link rel="(?:preload|stylesheet)"|<img[^>]+src="(?!data:)|url\((?!data:|https:)/);
assert.equal((offline.match(/data:font\/woff2;base64,/g)||[]).length,3);
assert(offline.includes('SIL OPEN FONT LICENSE'));
assert.deepEqual(JSON.parse(offline.match(/<script id="offline-db" type="application\/json">(.*?)<\/script>/s)[1]),db);
const view=globalThis.modelViews(db,'offline');
for(const s of [view.indexPaper(),...chapters.map(c=>view.paperChapter(c))])inspect(offlineName,s,true);
const work=globalThis.makeWorkbench(db,view,true);
for(const c of cases)for(const {id} of [...c.items,{id:'audit'}]){
  const body=work.readCase(c.id,id).slice(0,2).join('');
  assert.doesNotMatch(body,/undefined|NaN/);
  inspect(offlineName,body,true);
}
const atelier=globalThis.evalDesigns(db,view,'offline',work);
const review=s=>{
  assert.doesNotMatch(s,/undefined|NaN/);
  inspect(offlineName,s,true);
};
review(atelier.handbook());
review(atelier.matrix().join(''));
review(atelier.practice().join(''));
assert.deepEqual(ids(db.practice),ids(db.designs));
assert.deepEqual(Object.keys(db.journals),ids(trials));
for(const t of trials){
  assert.equal(db.journals[t.id].rows.length,t.events.length);
  assert(db.journals[t.id].coverage);
  for(const [i,e] of t.events.entries()){
    const [name,action]=db.journals[t.id].rows[i];
    assert.equal(name,db.names[e.source]);
    assert(action.includes(e.target));
    if(e.atMs!=null)assert(action.includes(e.atMs+' ms'));
  }
}
review(atelier.design().join(''));
for(const d of designs){
  const chapter=html.get('evals/read/design.html').split('id="design-'+d.id+'"')[1].split('<section id="design-')[0];
  const backToDesign='evals/read/design.html#design-'+d.id;
  const modelPage=d.model.startsWith('cross/')?'crossings':models.get(d.model.slice(5)).chapter;
  assert(get('models/read/'+modelPage+'.html').includes(backToDesign),d.id);
  assert(get('read/index.html').includes(backToDesign),d.id);
  for(const t of [d.core,d.now,d.view,d.forecast,d.example,d.control,d.strategy,d.follow,d.agentNote,d.aiNote,...d.points.flatMap(p=>[p.label,p.note,S[p.ref].url])])
    assert(chapter.includes(h(t)),d.id+' · '+t);
  for(const [i,t] of cases.find(c=>c.id===d.id).items.entries()){
    const s=atelier.design(d.id,i+1).join('');
    assert(!s.includes(t.why));
    review(s);
  }
  for(const p of d.points)review(atelier.historyView(d.id,p.ref).join(''));
  for(const b of designs)if(d!==b)review(atelier.parallel(d.id,b.id).join(''));
}
const md=get('evals/downloads/atlas.md');
const mdIds=Array.from(md.matchAll(/<a id="([^"]+)"><\/a>/g),m=>m[1]);
unique(mdIds,'Markdown');
const lookup=new Set(mdIds);
for(const [,id] of md.matchAll(/\]\(#([-a-z0-9]+)\)/g))assert(lookup.has(id),id);
for(const [type,items] of Object.entries({design:designs,stage:scenarios,node:nodes,chapter:chapters,volume:domains,part:groups,ref:sources,bench:benchmarks,case:cases,trial:trials,lab:labs,time:eras,tour:tours,compare:comparisons}))
  for(const item of items)assert(lookup.has(type+'-'+item.id),item.id);
equalSet([...html.values()].flatMap(s=>Array.from(s.matchAll(/class="essay" id="node-([a-z0-9-]+)"/g),m=>m[1])),ids(nodes));
console.log(`Eval reader · ${html.size-1} static pages · ${count} link checks · ${back} two-way cross-volume references · ${mdIds.length} Markdown anchors`);
