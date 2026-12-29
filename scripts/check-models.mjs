import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {modelLinks} from '../assets/model-links.js';
import '../models/assets/plate.js';
import '../models/assets/views.js';
import '../assets/eval-links.js';
import '../models/assets/lab.js';
import '../models/assets/graph.js';
import '../models/assets/lineage.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=f=>readFileSync(join(root,f),'utf8');
for(const file of readdirSync(join(root,'models/assets')).filter(f=>f.endsWith('.js'))){
  new Script(read('models/assets/'+file),{filename:file});
}
const db=JSON.parse(read('models/data/atlas.json'));
const agents=JSON.parse(read('data/atlas.json')).nodes;
const {domains,chapters,nodes,links,eras,tours,sources,labs,comparisons,lineages}=db;
const groups=chapters.flatMap(c=>c.groups);
const analyses=[...domains,...chapters,...groups,...eras,...tours,...comparisons,...lineages];
const ui=globalThis.modelViews(db);
const {D,C,G,N,S,adjacency,escape,fmt}=ui;
const graph=globalThis.modelGraph(db,ui);
const families=globalThis.modelLineage(db,ui);
const sorted=arr=>[...arr].sort();
const sameSet=(a,b)=>assert.deepEqual(sorted(a),sorted(b));
const unique=(arr,label)=>assert.equal(new Set(arr).size,arr.length,label);
const ids=arr=>arr.map(a=>a.id);
const files=readdirSync(join(root,'models/read')).filter(f=>f.endsWith('.html'));
sameSet(files,['index.html',...chapters.map(c=>c.id+'.html')]);
assert.deepEqual([domains,chapters,groups,nodes,eras,tours,comparisons,labs,links,sources].map(a=>a.length),[9,48,157,673,17,20,24,22,895,852]);
assert.deepEqual([lineages.length,families.lanes.length,families.points.length],[8,36,182]);
assert.equal(analyses.length,283);
unique(families.points.map(p=>p.ref),'repeated publication');
unique(families.points.map(p=>p.note),'repeated description');
const outlines=new Map(families.points.map(p=>[p.ref,p.area.id]));
for(const l of families.lanes){
  assert(l.title&&l.question&&l.points.length>1);
  for(const [i,p] of l.points.entries()){
    assert(p.note&&p.name&&N[p.node].refs.includes(p.ref));
    assert.equal(p.year,S[p.ref].year);
    assert(p.year>=2017&&p.year<=Number(db.asOf.slice(0,4))&&(!i||l.points[i-1].year<=p.year));
  }
}
console.log('Lineage · 8 analyses · 36 lines · 182 dated publications mapped to their cited essays');
assert.equal(nodes.filter(n=>!n.year).length,108);
assert.equal(tours.flatMap(t=>t.steps).length,204);
sameSet(groups.flatMap(g=>g.nodes),ids(nodes));
sameSet([...globalThis.modelPlate(db).matchAll(/data-tip="([^"]+)"/g)].map(m=>m[1]),ids(nodes));
for(const arr of [nodes,analyses])for(const field of ['question','core','example',...(arr===nodes?['limit']:['now','view','forecast'])]){
  unique(arr.map(v=>v[field]),field);
  for(const item of arr)assert(item[field].trim().length>=7 && !/TODO|待补充|undefined/.test(item[field]),item.id+' '+field);
}
for(const arr of [nodes,chapters,domains,sources])assert(arr.every((n,i)=>n.num===i+1));
for(const [i,e] of eras.slice(0,-1).entries()){
  assert(e.from===(!i?1763:eras[i-1].to+1)&&e.to>=e.from);
  assert(nodes.some(n=>n.era===e.id));
}
assert.equal(eras.at(-2).to,Number(db.asOf.slice(0,4)));
for(const s of sources){
  const u=new URL(s.url);
  assert.equal(u.protocol,'https:',s.id);
  assert(s.title.trim()&&s.kind.trim()&&!u.username&&!u.password,s.id);
}
sameSet(new Set([...nodes,...analyses].flatMap(n=>n.refs)),ids(sources));
for(const c of chapters){
  const d=D[c.domain]; assert(c.num>=d.from&&c.num<=d.to&&c.groups.length>=3);
  for(const g of c.groups)assert(g.nodes.length>=3 && g.nodes.every(id=>N[id].group===g.id&&N[id].chapter===c.id&&N[id].domain===d.id));
}
for(const n of nodes){
  assert(n.alias&&n.core.length>=43&&n.example.length>=35&&n.limit.length>=29,n.id);
  if(n.year)assert.equal(n.year,S[n.refs[0]].year,n.id);
  const match=eras.filter(e=>Number(n.year)>=e.from&&Number(n.year)<=e.to);
  assert.equal(match.length,1);assert.equal(n.era,match[0].id);
  assert(adjacency[n.id].length>=2,n.id);
  for(const a of n.agents||[]){
    assert.equal(agents[a.id].name,a.name);
    assert(modelLinks[a.id].some(s=>s.id===n.id&&s.name===n.name&&s.chapter===n.chapter));
  }
}
assert.equal(nodes.filter(n=>n.agents).length,106);
assert.equal(Object.keys(modelLinks).length,111);
assert.equal(Object.values(modelLinks).flat().length,120);
for(const [key,list] of Object.entries(modelLinks)){
  const page=read('read/'+agents[key].family+'.html').split('<article class="note" id="node-'+key+'"')[1].split('</article>')[0];
  for(const o of list)assert(page.includes('models/read/'+o.chapter+'.html#node-'+o.id),key);
}
unique(links.map(l=>[l.start,l.end].sort().join('/')),'repeated graph link');
for(const l of links){
  for(const [a,b] of [[l.start,l.end],[l.end,l.start]]){
    assert(adjacency[a].some(e=>e.to===b&&e.r===l.relation&&e.text===l.note));
  }
}
for(const t of tours)unique(t.steps.map(s=>s.node),t.id);
for(const [a,b] of graph.examples){
  const path=graph.path(a,b);
  assert.equal(path[0],a,a);assert.equal(path.at(-1),b,b);
  assert.deepEqual(path,graph.path(b,a).reverse());
  assert(!/NaN|undefined/.test(graph.view(a,b)[1]),a);
}
let diameter=0;
for(const n of nodes){
  const dist=new Map([[n.id,0]]);
  for(const [src,len] of dist) for(const edge of adjacency[src]){
    if(!dist.has(edge.to))dist.set(edge.to,len+1);
  }
  assert.equal(dist.size,nodes.length,n.id);
  const far=[...dist].at(-1);
  diameter=Math.max(diameter,far[1]);
  assert.equal(graph.path(n.id,far[0]).length,far[1]+1);
  const figure=graph.view(n.id)[1];
  const points=[...figure.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="11.6"/g)].map(m=>[+m[1],+m[2]]);
  assert.equal(points.length,adjacency[n.id].length+1,n.id);
  for(const [i,[x,y]] of points.entries())for(const [u,v] of points.slice(0,i))assert(Math.hypot(x-u,y-v)>23.2,'overlap '+n.id);
}
console.log(`Graph · ${nodes.length} nodes · ${links.length} bilateral relations · diameter ${diameter} · ${analyses.length} analyses · 120 inter-volume connections`);

const {evaluateLab:calc,modelLabSpec:spec}=globalThis;
const near=(a,b)=>assert(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),a+' ≠ '+b);
let cases=0;
function numbers(value){
  if(typeof value==='number')assert(Number.isFinite(value),'nonfinite lab result');
  if(typeof value==='object'&&value)Object.values(value).forEach(numbers);
}
for(const l of labs){
  assert(l.nodes.every(k=>N[k])&&l.notes&&l.observation&&l.limit);
  const {controls,trial,html}=spec(l.id);
  const scenarios=[{},trial];
  for(const c of controls){
    assert(c.initial>=c.min&&c.initial<=c.max&&c.step>0);
    if(c.key in trial)assert(trial[c.key]>=c.min&&trial[c.key]<=c.max);
  }
  for(let i=0;i<(1<<controls.length);i++){
    scenarios.push(Object.fromEntries(controls.map((c,j)=>[c.key,i&(1<<j)?c.max:c.min])));
  }
  for(const params of scenarios){
    numbers(calc(l.id,params));
    assert(!/NaN|undefined|Infinity/.test(html(params)),l.id);
    cases++;
  }
  assert.notDeepEqual(l.initial.metrics,l.trial.metrics,l.id);
  assert.equal(l.initial.metrics.length,3);
}
near(calc('bayes').rate,90/585);
assert.equal(calc('bayes',{recall:0,fpr:0}).rate,null);
assert.equal(calc('threshold').cost,17);
assert.equal(calc('threshold',{t:41}).cost,10);
near(calc('loss',{p0:50,p1:50,p2:50}).ppl,2);
near(calc('gradient',{lr:.5}).last,3);
near(calc('return').value,4.86);
near(calc('episode').target,5.5);near(calc('episode',{done:1}).target,1);
near(calc('ppo').val,1.2);near(calc('ppo',{adv:-1}).val,-1.5);
assert.deepEqual(calc('bpe').test,['低','温','天','气','高','温预警']);
near(calc('attention',{mask:1}).value,2);near(calc('attention',{second:0}).value,6);
near(calc('compute').hours,100/3);near(calc('compute',{params:2,tokens:40}).hours,400/3);
near(calc('moe').active,5);near(calc('moe').total,20);
near(calc('kv').one,2**30);near(calc('kv',{heads:5}).all,4*2**30);
near(calc('dpo').win,2/3);near(calc('dpo',{good:20,bad:10}).loss,Math.log(2));
assert.deepEqual(calc('grpo').adv,[1,-1,-1,1]);
assert.deepEqual(calc('grpo',{s1:1,s2:1}).adv,[0,0,0,0]);
near(calc('lora').extra,65536);near(calc('patches',{edge:2}).pairs,16*calc('patches').pairs);
near(calc('sampling').final.reduce((x,y)=>x+y),1);
assert.equal(calc('sampling',{top:.05}).pick,0);
near(calc('quant').small,.625);near(calc('quant',{clip:2}).decoded[4],2);
assert.equal(calc('rrf',{weight:2}).scores[0].name,'乙');
near(calc('reliability').all,.9**5);near(calc('reliability').one,.99999);
near(calc('interval',{total:0}).lo,.490162471536642);
near(calc('cost').success,.936);near(calc('cost').spend,7.68);
assert.equal(calc('cost',{rate:0}).unit,null);
console.log(`Labs · ${labs.length} experiments · ${cases} settings and independent arithmetic checks`);
// Walk links in both the static handbook and representative, dynamically rendered views.
const base='https://binary-1024.github.io/agent-evolution/';
const htmlPaths=['models/index.html',...files.map(f=>'models/read/'+f)];
const pages=new Map(htmlPaths.map(f=>[f,read(f)]));
const anchors=new Map();
let countLinks=0;
for(const [file,html] of pages){
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  unique(ids,file);
  anchors.set(file,new Set(ids));
  assert(html.includes('lang="zh-CN"')&&html.includes('<link rel="canonical"'),file);
}
const hashKeys={
  tree:new Set([...ids(domains),...ids(chapters),'all']),
  time:new Set(ids(eras)),compare:new Set(ids(comparisons)),tour:new Set(ids(tours)),
  node:new Set(ids(nodes)),lab:new Set(ids(labs)),sources:new Set(ids(sources)),
  map:new Set(ids(nodes)),lineage:new Set(ids(lineages)),read:new Set(['index',...ids(chapters)])
};
const evalIds=new Set(ids(JSON.parse(read('evals/data/atlas.json')).nodes));
for(const f of readdirSync(join(root,'evals/read')).filter(f=>f.endsWith('.html'))){
  const file='evals/read/'+f;
  anchors.set(file,new Set([...read(file).matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])));
}
function checkAnchor(hash,from){
  if(!hash)return;
  const [tab,id,end,...rest]=hash.split('/');
  assert.equal(rest.length,0,from+' → '+hash);
  assert(Object.hasOwn(hashKeys,tab)||['about','downloads','content','search'].includes(tab),from+' → '+hash);
  if(id)assert(hashKeys[tab].has(id),from+' → '+hash);
  if(tab==='read'&&end)assert(anchors.get('models/read/'+id+'.html').has(end),hash);
  if(tab==='map'&&end)assert(N[end],hash);
  if(tab==='lineage'&&end)assert.equal(outlines.get(end),id,hash);
  if(end)assert(['map','read','lineage'].includes(tab),hash);
}
function inspect(from,html,offline=false){
  for(const [,link] of html.matchAll(/<(?:a|link|img|script)\b[^>]*?\s(?:href|src)="([^"]*)"/g)){
    countLinks++;
    if(link.startsWith('data:'))continue;
    const url=new URL(link.replaceAll('&amp;','&'),base+from);
    assert.equal(url.protocol,'https:',link);
    if(offline)assert(link.startsWith('#')||link.startsWith('https:'),link);
    if(!url.href.startsWith(base))continue;
    const path=url.pathname.slice(new URL(base).pathname.length);
    const hash=url.hash.slice(1);
    if(!path || path==='index.html'){
      if(hash)assert(agents[hash.split('/')[1]],from+' → '+link);
    }else if(path==='evals/'||path==='evals/index.html'){
      if(hash)assert(hash.startsWith('node/')&&evalIds.has(hash.slice(5)),from+' → '+link);
    }else if(['models/','models/index.html'].includes(path)||offline&&link[0]==='#'){
      checkAnchor(hash,from);
    }else{
      assert(existsSync(join(root,path)),from+' → '+link);
      if(hash)assert(anchors.get(path)?.has(hash),from+' → '+link);
    }
  }
}
for(const [file,html] of pages)inspect(file,html);
const idsInBook=[...pages.values()].flatMap(html=>[...html.matchAll(/class="essay" id="node-([a-z0-9-]+)"/g)].map(m=>m[1]));
sameSet(idsInBook,ids(nodes));
for(const n of nodes){
  const page=pages.get('models/read/'+n.chapter+'.html');
  const body=page.split('id="node-'+n.id+'"')[1].split('</article>')[0];
  for(const t of [n.name,n.alias,n.core,n.example,n.limit,n.question,...n.refs.map(k=>S[k].url)])assert(body.includes(escape(t)),n.id);
  for(const a of n.agents||[])assert(body.includes('#node/'+a.id),a.id);
}
const offline=read('models/downloads/atlas.html');
assert.doesNotMatch(offline,/<script[^>]+src=|<link rel="(?:preload|stylesheet)"|<img[^>]+src="(?!data:)|url\((?!data:|https:)/);
assert.equal((offline.match(/data:font\/woff2;base64,/g)||[]).length,3);
assert(offline.includes('SIL OPEN FONT LICENSE'));
const embedded=JSON.parse(offline.match(/<script id="offline-db" type="application\/json">(.*?)<\/script>/s)[1]);
assert.deepEqual(embedded,db);
const liveOff=globalThis.modelViews(db,'offline');
for(const html of [liveOff.indexPaper(),...chapters.map(c=>liveOff.paperChapter(c))])inspect('models/downloads/atlas.html',html,true);
for(const edition of ['atlas','offline']){
  const fam=globalThis.modelLineage(db,globalThis.modelViews(db,edition));
  const offline=edition==='offline',file=offline?'models/downloads/atlas.html':'models/index.html';
  for(const group of [null,...lineages]){
    const parts=fam.view(group?.id,group?.lanes.at(-1).points.at(-1).ref);
    inspect(file,parts.slice(0,2).join(''),offline);
    if(group){
      const body=parts[1];
      for(const p of group.lanes.flatMap(l=>l.points)){
        assert(body.includes(escape(p.note)) && body.includes(escape(S[p.ref].url)) && body.includes('#node/'+p.node),p.ref);
      }
    }
  }
}
const md=read('models/downloads/atlas.md');
const mdIds=[...md.matchAll(/<a id="([^"]+)"><\/a>/g)].map(m=>m[1]);
unique(mdIds,'Markdown ids');
const mdSet=new Set(mdIds);
for(const [,id] of md.matchAll(/\]\(#([-a-z0-9]+)\)/g))assert(mdSet.has(id),id);
for(const n of nodes)assert(mdSet.has('node-'+n.id));
for(const l of links)assert(md.includes(l.note.replace(/([\\\[\]*_`|])/g,'\\$1')),l.note);
for(const p of families.points){
  assert(mdSet.has('lane-'+p.lane.id)&&mdSet.has('lineage-'+p.area.id));
  assert(md.includes('#'+p.path+')')&&md.includes(p.note.replace(/([\\\[\]*_`|])/g,'\\$1')),p.ref);
}
for(const s of sources)assert(md.includes('<'+s.url+'>'),s.id);
console.log(`Handbook · ${pages.size-1} HTML pages · ${countLinks} link checks · ${mdSet.size} Markdown anchors · self-contained offline data and fonts`);
