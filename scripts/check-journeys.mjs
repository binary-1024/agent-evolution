import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalogue,relations} from '../assets/model.js';
import {companions} from '../assets/companions.js';
import {labs,labInputs,runLab} from '../assets/experiments.js';
import {plate} from '../assets/plates.js';
import {journeys} from '../assets/journeys.js';
const data=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url)));
const db=data('data/atlas.json'),lib=catalogue(db),{N,F,parse,chapter}=lib;
const keys=Object.keys(N);
const equal=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort());
const distinct=a=>assert.equal(a.length,new Set(a).size);
const guide=journeys(db,lib,{icon:()=>'',navControls:()=>'',guideLink:()=>'',woods:()=>''});
const ai=data('models/data/atlas.json'),ev=data('evals/data/atlas.json');
assert.equal(db.tracks.length,12);
assert.equal(db.cases.length,12);
equal(Object.keys(labs),db.cases.map(c=>c.id));
equal(Object.keys(labs),db.tracks.map(t=>t.case));
equal(keys,Object.keys(lib.trackOf));
equal(keys,Object.values(lib.tracks).flatMap(t=>t.nodes));
equal(keys,guide.keys(parse('#tree/nodes')));
assert.equal(lib.landmarks.length,100);
distinct(lib.landmarks.map(x=>x.node));
distinct(lib.landmarks.map(x=>x.note));
assert.equal(db.eras.find(t=>t.id==='policy').nodes.length,30);
assert.equal(lib.landmarks.at(0).date,'1943');
assert.match(lib.landmarks.at(-1).date,/^2026/);
const uniqueFields=['url','num','id'];
for(const field of uniqueFields)distinct(lib.references.map(r=>r[field]));
assert.equal(lib.references.filter(r=>r.sections).length,10);
for(const r of lib.references)assert.notEqual(!!r.sections,!!r.uses.length);
const readPath=p=>{
  const v=parse(p);
  assert.equal(v.path,p);
  const html=guide.render(v)+guide.menu(v);
  assert.doesNotMatch(html,/undefined|NaN|\\uFFFD|�|TODO/,p);
  for(const [,href] of html.matchAll(/href="(#[^"]+)"/g))assert.equal(parse(href).path,href);
  return html;
};
readPath('#tree/all');readPath('#tree/nodes');
for(const t of Object.values(lib.tracks)){
  const p=chapter(parse('#tree/'+t.id));
  assert.deepEqual(p.groups.flatMap(g=>g.nodes),t.nodes);
  assert.ok(t.points.length>=8);
  for(const [i,point] of t.points.entries()){
    assert.equal(lib.trackOf[point.node],t);
    assert.ok(N[point.node].date!=='跨期'&&point.note.length>=18&&point.label.length>=5);
    if(i)assert.ok(N[t.points[i-1].node].date<=N[point.node].date);
  }
  for(const key of t.links.concat(t.roots))assert.ok(N[key]);
  readPath('#tree/'+t.id);
  for(const g of t.groups)assert.deepEqual(g.nodes,F[g.chapter].groups[g.number-1].nodes);
  const c=lib.cases[t.case];
  assert.equal(c.steps.length,4);
  assert.equal(c.choices.length,3);
  equal(c.choices.map(o=>o.status),['+','-','~']);
  assert.ok(new Set(c.steps.map(s=>lib.trackOf[s.node].id)).size>1,c.id);
  for(const s of c.steps)assert.ok(N[s.node]&&s.act.length>=12&&s.signal.length>=9);
  for(const [k,id] of Object.entries({ai:c.ai,evaluation:c.evaluation})){
    const book=k==='ai'?ai:ev,[type,code]=id.split('/');
    const item=({node:book.nodes,cross:book.crossings,case:book.cases})[type].find(i=>i.id===code);
    assert.equal(companions.entries[c.id][k],item.name||item.title);
  }
  for(const code of 'abc')assert.ok(readPath('#case/'+c.id+'/'+code).includes(c.choices['abc'.indexOf(code)].result));
  readPath('#lab/'+c.id);
  for(const other of ['',...Object.keys(lib.tracks).filter(k=>k!==t.id)]){
    const html=readPath('#time/'+t.id+(other?'/'+other:''));
    const expected=t.points.length+(other?lib.tracks[other].points.length:0);
    assert.equal(html.match(/class="moment"/g).length,expected);
  }
}
const chronology=readPath('#time/all');
assert.equal(chronology.match(/class="moment"/g).length,100);
const slots=[...chronology.matchAll(/data-turn-count="(\d+)" href="(#time\/([a-z]+)\/at\/([a-z]+))"/g)];
assert.equal(slots.length,67);
distinct(slots.map(m=>m[2]));
const selected=[];
for(const [,count,href,id,era] of slots){
  const points=lib.tracks[id].points.filter(p=>N[p.node].era===era);
  assert.equal(points.length,+count);
  const page=readPath(href);
  assert.equal(parse(href).at,era);
  const at=page.split('class="period at-period" id="period-'+era+'"')[1].split('</section>')[0];
  assert.equal(at.match(/class="moment"/g).length,points.length);
  for(const p of points){
    selected.push(p.node);
    assert.ok(at.includes(p.note)&&at.includes(lib.S[N[p.node].refs[0]].url),p.node);
  }
}
equal(selected,lib.landmarks.map(o=>o.node));
assert.equal(parse('#time/team/at/managed').path,'#time/team');
for(const t of ['#node/constructor','#lab/__proto__','#case/__proto__','#time/constructor','#lineage/<img>','#tree/unknown']){
  const v=parse(t);assert.ok(v.path!==t);readPath(v.path);
}
assert.equal(parse('#map').path,'#topics/nodes');
assert.equal(parse('#family/agent').path,'#topics/base/agent');
assert.equal(parse('#route/swarm').path,'#compare/swarm');
for(const key of keys){
  const n=N[key];
  for(const group of ['#era/'+n.era,'#map/'+n.family,'#family/'+n.family])assert.equal(parse(group+'/'+key).path,'#node/'+key);
  assert.ok(lib.pairings[key].length>=2);
  readPath('#lineage/'+key);
  const path=lib.passage(key,'swarm');
  assert.ok(path,'disconnected '+key);
  let at=key;
  for(const e of path){assert.equal(e.from,at);at=e.to}
  assert.equal(at,'swarm');
}
distinct(db.bridges.map(b=>b.explain));
distinct(db.bridges.map(b=>[b.start,b.end].sort().join('|')));
for(const {start,end,type} of db.bridges){
  assert.ok(relations[type]);assert.notEqual(start,end);
  for(const [a,b] of [[start,end],[end,start]])assert.equal(lib.passage(a,b,type).length,1);
}
for(let i=1;i<=5;i++)readPath('#lineage/swarm/sdk/'+i);
assert.equal(lib.passage('swarm','sdk','对照'),null);
assert.ok(readPath('#lineage/sdk/swarm/1').includes('接续 ←'));
assert.ok(readPath('#lineage/swarm/sdk/1').includes('接续 →'));
assert.deepEqual(guide.suggestions('swarm').map(x=>x.url),['#case/swarm','#lab/swarm']);
console.log('OK · 12 tracks, 100 milestones in 67 matrix links, all 132 ordered pairs, 554 typed links in one component, 36 decisions');
let total=0;
for(const [id,l] of Object.entries(labs)){
  const enumerate=values=>{
    if(values.length<l.controls.length){
      const {min,max,step}=l.controls[values.length];
      for(let n=min;n<=max;n+=step)enumerate([...values,n]);
      return;
    }
    total++;
    const url='#lab/'+id+'/'+values.join('-'),result=runLab(id,values);
    assert.deepEqual(result.values,values);
    assert.deepEqual(runLab(id,parse(url).selection),result);
    assert.ok(result.title&&result.why&&['good','wait','bad'].includes(result.tone));
    assert.equal(result.rows.length,3);
    assert.doesNotMatch(plate(id,result)+JSON.stringify(result.rows),/undefined|NaN|Infinity|�/);
  };
  enumerate([]);
  assert.deepEqual(labInputs(id,'-4-1.2'),l.initial);
  assert.deepEqual(labInputs(id,'99999-99999-99999'),l.initial);
  for(const [, ...v] of l.presets){
    assert.deepEqual(labInputs(id,v),v);
    readPath('#lab/'+id+'/'+v.join('-'));
  }
}
const run=(id,...v)=>runLab(id,v);
assert.equal(run('intent',20,70,0).room,-1);
assert.equal(run('intent',20,80,0).room,2);
assert.equal(run('intent',24,80,1).room,1);
assert.equal(run('intent',25,80,1).room,-1);
for(const t of [0,1,2]){
  assert.deepEqual(run('window',t,1).possible,[true,true,true]);
  assert.deepEqual(run('window',t,2).possible,[0,1,2].map(i=>i===t));
}
assert.equal(run('detour',0,0,13).min,13);
assert.equal(run('detour',0,1,13).min,8);
assert.equal(run('detour',1,1,13).min,4);
assert.deepEqual(run('address',2,1,12).actual,[0,1]);
assert.deepEqual(run('address',2,0,12).actual,[0,0]);
assert.equal(run('booking',0,1,0).stock,0);
assert.equal(run('booking',0,1,1).stock,1);
assert.equal(run('booking',1,2,1).cost,0);
assert.equal(run('lesson',10,8).share,1000/110);
const sends=(r,c)=>[0,1,2,3].map(i=>run('swarm',i,r,c).sent);
assert.deepEqual(sends(0,0),[2,1,1,1]);
assert.deepEqual(sends(0,1),[2,0,0,1]);
assert.deepEqual(sends(1,0),[1,1,1,1]);
assert.deepEqual(sends(1,1),[1,0,0,1]);
assert.equal(run('swarm',2,0,0).tone,'wait');
assert.equal(run('swarm',1,0,0).tone,'bad');
assert.equal(run('receipt',0,0,0).total,400);
assert.equal(run('receipt',0,1,0).total,200);
assert.equal(run('receipt',0,1,1).total,400);
assert.equal(run('receipt',0,2,1).total,200);
assert.equal(run('cup',2,3,0).release,true);
assert.equal(run('cup',3,3,0).release,false);
assert.equal(run('cup',2,3,1).release,false);
assert.equal(run('revision',625,150,1).stopped,true);
assert.equal(run('revision',650,150,1).stopped,false);
assert.equal(run('release',1,0,1).cents,900000);
assert.equal(run('release',1,1,1).cents,9000);
assert.equal(run('revoke',0,2,2).sent,true);
assert.equal(run('revoke',0,3,2).sent,false);
assert.equal(run('revoke',1,2,2).sent,false);
assert.equal(run('revoke',0,2,3).sent,false);
console.log('OK · '+total+' reproducible parameter combinations with diagrams, boundary checks and four shared evaluation traces');
