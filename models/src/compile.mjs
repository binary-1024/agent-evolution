import {compileFields} from './fields.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const list = phrase => phrase.trim().split(/\s+/).filter(Boolean);
function splitRows(read,file) {
  return read(file).trim().split(/\r?\n/).filter(row => row && !row.startsWith('//')).map(line => {
    const row=line.split('|').map(x=>x.trim());
    assert(row.every(Boolean),'Blank field: '+file+' · '+row[0]);
    return row;
  });
}
const unique = (items,key='id') => {
  const index = Object.create(null);
  for(const i of items) {
    assert.match(i[key],/^[a-z0-9-]+$/);
    assert(!Object.hasOwn(index,i[key]),'Duplicate '+i[key]);
    index[i[key]]=i;
  }
  return index;
};
function analysis(fields) {
  const [question,core,example,now,view,forecast,refs]=fields;
  assert.equal(fields.length,7,question);
  return {question,core,example,now,view,forecast,refs:list(refs)};
}
// The AI and evaluation volumes share the same checked editorial format.
export function compile({directory=new URL('./',import.meta.url), evaluation=false}={}) {
  const root=fileURLToPath(directory);
  const read=file=>readFileSync(new URL(file,directory),'utf8');
  const rows=file=>splitRows(read,file);
  const sources=JSON.parse(read('sources.json'));
  const db={asOf:'2026-12-29',domains:[],chapters:[],nodes:[],eras:[],lineages:[],comparisons:[],tours:[],links:[],sources:[]};
  db.domains=rows('domains.txt').map(([id,title,short,en,color,start,end,...a],i)=>({
    id,title,short,en,color,num:i+1,from:+start,to:+end,...analysis(a)
  }));
  for(const file of readdirSync(root).filter(x=>/^\d\d-.*\.txt$/.test(x)).sort()){
    const num=Number(file.slice(0,2));
    const domain=db.domains.find(d=>num>=d.from && num<=d.to).id;
    const [[head,title,...a],...body]=rows(file);
    assert.equal(file,String(num).padStart(2,'0')+'-'+head.slice(1)+'.txt');
    const ch={id:head.slice(1),title,num,domain,...analysis(a),groups:[]};
    db.chapters.push(ch);
    for(const [id,...fields] of body) {
      if(id.startsWith('#')){
        ch.groups.push({id:ch.id+'-'+(ch.groups.length+1),title:id.slice(1),...analysis(fields),nodes:[]});
        continue;
      }
      const [name,alias,anchor,refs,question,core,example,limit]=fields;
      assert.equal(fields.length,8,id+' in '+file);
      const group=ch.groups.at(-1);
      const sourceIDs=list(refs);
      assert(['–','='].includes(anchor),'Use first source year or mark as shared: '+id);
      const year=anchor==='–'?null:sources[sourceIDs[0]]?.year;
      if(year!==null) assert(Number.isInteger(year)&&year>=1763 && year<=2026,id+' missing year for '+sourceIDs[0]);
      db.nodes.push({id,name,alias,year,chapter:ch.id,domain,group:group.id,num:db.nodes.length+1,question,core,example,limit,refs:sourceIDs});
      group.nodes.push(id);
    }
  }
  for (const [id,title,from,to,...a] of rows('eras.txt')){
    db.eras.push({id,title,from:+from,to:+to,...analysis(a)});
  }
  const nodes=unique(db.nodes);
  const agents=JSON.parse(read('../../data/atlas.json')).nodes;
  for(const [id,keys,...extra] of rows('agents.txt')){
    assert(!extra.length && nodes[id] && !nodes[id].agents,'Invalid cross-volume row: '+id);
    nodes[id].agents=list(keys).map(key=>{
      assert(Object.hasOwn(agents,key),'Unknown Agent ID: '+key);
      return {id:key,name:agents[key].name};
    });
    unique(nodes[id].agents);
  }
  if(evaluation){
    const models=unique(compile().nodes);
    for(const [id,keys,...extra] of rows('models.txt')){
      assert(!extra.length && nodes[id] && !nodes[id].models,'Invalid model reference: '+id);
      nodes[id].models=list(keys).map(key=>{
        assert(Object.hasOwn(models,key),'Unknown Model ID: '+key);
        return {id:key,name:models[key].name};
      });
      unique(nodes[id].models);
    }
    db.edition='evals';
  }
  for(const n of db.nodes) {
    const matches=db.eras.filter(e=>Number(n.year)>=e.from&&Number(n.year)<=e.to);
    assert.equal(matches.length,1,n.id+' era');
    n.era=matches[0].id;
  }
  for(const [head,...fields] of rows('compare.txt')){
    if(head.startsWith('@')){
      const [title,columns,...a]=fields;
      db.comparisons.push({id:head.slice(1),title,columns:columns.split('/'),...analysis(a),rows:[]});
    }else{
      const [nodes,...values]=fields;
      db.comparisons.at(-1).rows.push({title:head,nodes:list(nodes),values});
    }
  }
  for(const [head,...fields] of rows('tour.txt')){
    if(head.startsWith('@')){
      const [title,...a]=fields;
      db.tours.push({id:head.slice(1),title,...analysis(a),steps:[]});
    }else{
      const [relation,note]=fields;
      assert.equal(fields.length,2,head);
      db.tours.at(-1).steps.push({node:head,relation,note});
    }
  }
  // A milestone is a dated reading of a cited work, not a new concept or a claim of direct descent.
  for(const [head,...fields] of (evaluation?[]:rows('lineages.txt'))){
    if(head.startsWith('@')){
      const [title,...a]=fields;
      db.lineages.push({id:head.slice(1),title,...analysis(a),lanes:[]});
    }else if(head.startsWith('#')){
      const [title,question]=fields;
      assert.equal(fields.length,2,head);
      db.lineages.at(-1).lanes.push({id:head.slice(1),title,question,points:[]});
    }else{
      const [node,name,note]=fields,ref=head,year=sources[ref]?.year;
      assert.equal(fields.length,3,name);
      assert(nodes[node]?.refs.includes(ref),ref+' must occur in '+node);
      const points=db.lineages.at(-1).lanes.at(-1).points;
      assert(Number.isInteger(year)&&year>=2017&&year<=(+db.asOf.slice(0,4))&&year>=(points.at(-1)?.year??0),ref+' must be dated and sorted');
      points.push({ref,node,name,note,year});
    }
  }
  const lines=db.lineages.flatMap(v=>v.lanes);
  unique(lines);
  unique(lines.flatMap(l=>l.points),'ref');
  const pairs=new Set();
  const link=(start,end,relation,note,tour)=>{
    const key=[start,end].sort().join(' ');
    assert(start!==end && !pairs.has(key),'Repeated relation: '+key);
    pairs.add(key);
    db.links.push({start,end,relation,note,...(tour?{tour}:{})});
  };
  for(const row of rows('links.txt')){
    assert.equal(row.length,4,row[0]);
    link(...row);
  }
  for(const t of db.tours)t.steps.slice(1).forEach(({node,relation,note},i)=>link(t.steps[i].node,node,relation,note,t.id));
  if(!evaluation)compileFields(db,{rows,analysis,nodes,sources,list,unique});
  const uses=new Set();
  for(const item of [ ...db.nodes, ...db.chapters, ...db.chapters.flatMap(c=>c.groups), ...db.domains, ...db.eras, ...db.comparisons, ...db.tours, ...db.lineages, ...db.fields||[], ...db.crossings||[] ]) {
    assert(item.refs.length && item.refs.length===new Set(item.refs).size,'Missing or repeated sources for '+item.id);
    for(const id of item.refs) {
      assert(Object.hasOwn(sources,id),'Unknown source '+id+' in '+item.id);
      uses.add(id);
    }
  }
  // A source can move from a thematic essay to a chapter or a new field.
  // Keep published reference numbers stable regardless of first use.
  const published=evaluation?[]:list(read('source-order.txt'));
  for(const id of published)assert(uses.has(id),'Published reference was removed: '+id);
  assert.equal(published.length,new Set(published).size,'Repeated published reference');
  db.sources=Array.from(new Set([...published,...uses]),(id,index)=>({id,num:index+1,...sources[id]}));
  unique([...db.domains,...db.chapters,...db.eras,...db.tours,...db.comparisons,...db.lineages]);
  assert.equal(uses.size,Object.keys(sources).length,'Remove unused sources');
  unique(db.sources);
  assert.equal(new Set(db.sources.map(s=>new URL(s.url).href)).size,db.sources.length,'Repeated reference URL');
  for(const r of db.comparisons) for(const row of r.rows) {
    assert.equal(row.values.length,r.columns.length-1,r.id+' '+row.title);
    for(const id of row.nodes) assert(Object.hasOwn(nodes,id),r.id+' '+id);
  }
  for(const r of db.tours) for(const s of r.steps)assert(Object.hasOwn(nodes,s.node),r.id+' '+s.node);
  for(const l of db.links)for(const id of [l.start,l.end]) assert(Object.hasOwn(nodes,id),id);
  return db;
}
