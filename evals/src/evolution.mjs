import assert from 'node:assert/strict';

// The conceptual hierarchy, chronology and cross-index have different units.
// Links to a concept and publication stay independently checkable.
export function evolution(db,get){
  const rows=file=>get('src/'+file+'.txt').toString().trim().split(/\r?\n/)
    .filter(s=>s&&!s.startsWith('//')).map(s=>s.split('|').map(v=>v.trim()));
  const keys=text=>text.split(/\s+/);
  const index=arr=>new Map(arr.map(v=>[v.id,v]));
  const nodes=index(db.nodes),sources=index(db.sources),bench=index(db.benchmarks);
  const checkKeys=(ids,lookup,label)=>{
    assert(ids.length&&ids.length===new Set(ids).size,label);
    for(const k of ids)assert(lookup.has(k),label+' → '+k);
    return ids;
  };
  const lenses=db.lenses=[];
  for(const [key,title,...rest] of rows('lenses')){
    if(key.startsWith('@')){
      assert.equal(rest.length,4,key);
      const [question,core,example,limit]=rest;
      lenses.push({id:key.slice(1),title,question,core,example,limit,terms:[]});
    }else{
      const [core,limit,links]=rest;
      assert.equal(rest.length,3,key);
      lenses.at(-1).terms.push({id:key,title,core,limit,nodes:checkKeys(keys(links),nodes,key)});
    }
  }
  assert.deepEqual(lenses.map(l=>l.id),['object','dimension','content','method','challenge']);
  const terms=lenses.flatMap(l=>l.terms);
  assert.equal(index(terms).size,terms.length);
  const tags=(cols,id)=>{
    assert.equal(cols.length,lenses.length,id);
    return Object.fromEntries(lenses.map((l,i)=>[l.id,checkKeys(keys(cols[i]),index(l.terms),id+' / '+l.id)]));
  };
  for(const [key,...cols] of rows('benchmark-lenses')){
    assert(bench.has(key)&&!bench.get(key).facets,key);
    bench.get(key).facets=tags(cols,key);
  }
  for(const b of bench.values())assert(b.facets,b.id);
  const methods=db.methods=[];
  const sections=db.sections=[];
  for(const [key,...cols] of rows('methods')){
    if(key.startsWith('#')){
      const [title,color,summary]=cols;
      assert.equal(cols.length,3,key);
      sections.push({id:key.slice(1),num:sections.length+1,title,color,summary});
    }else if(key.startsWith('@')){
      const [title,en,shift,question,peer,chapters,baselines]=cols;
      assert.equal(cols.length,7,key);
      const section=sections.at(-1).id;
      methods.push({id:key.slice(1),num:methods.length+1,section,title,en,shift,question,peer,
        chapters:checkKeys(keys(chapters),index(db.chapters),key),
        bench:checkKeys(keys(baselines),bench,key),points:[],refs:[]});
    }else{
      const m=methods.at(-1);
      if(key==='A'){
        assert.equal(cols.length,5,m.id);
        [m.core,m.example,m.now,m.view,m.forecast]=cols;
      }else if(key==='F'){
        m.facets=tags(cols,m.id);
      }else{
        const [node,label,note]=cols;
        assert.equal(cols.length,3,key);
        const year=sources.get(key)?.year;
        assert(Number.isInteger(year)&&year>=(m.points.at(-1)?.year??0),m.id+' / '+key+' date');
        assert(nodes.get(node)?.refs.includes(key),m.id+' / '+key+' → '+node);
        assert(!m.refs.includes(key),key);
        m.points.push({ref:key,node,year,label,note});
        m.refs.push(key);
      }
    }
  }
  const byId=index(methods);
  assert.equal(byId.size,methods.length);
  for(const m of methods){
    assert(m.view&&m.facets&&m.points.length>=6&&m.points.length<=9,m.id);
    assert(m.peer!==m.id&&byId.get(m.peer)?.peer===m.id,m.id+' peer '+m.peer);
    m.nodes=[...new Set([...m.points.map(p=>p.node),...db.nodes.filter(n=>m.chapters.includes(n.chapter)).map(n=>n.id)])];
  }
  for(const l of lenses)for(const t of l.terms){
    assert([...methods,...bench.values()].some(m=>m.facets[l.id].includes(t.id)),t.id);
  }
  for(const b of bench.values())assert(methods.some(m=>m.bench.includes(b.id)),b.id+' has no method');
  const pairs=new Set();
  db.intersections=rows('intersections').map(([row,column,x,y,question,example,method,...extra])=>{
    const selected=byId.get(method);
    const pair=[row,column].sort().join('/');
    assert(row!==column&&!pairs.has(pair)&&!extra.length&&question&&example,pair);
    assert(selected?.facets[row]?.includes(x)&&selected.facets[column]?.includes(y),method+' / '+pair);
    pairs.add(pair);
    return {row,column,x,y,question,example,method};
  });
  assert.equal(pairs.size,lenses.length*(lenses.length-1)/2);
  db.overview=rows('overview').map(([period,object,title,core,evidence,limit,links],i)=>{
    const [from,to]=period.split('–').map(Number);
    const points=keys(links).map(link=>{
      const [method,ref]=link.split('/');
      const p=byId.get(method)?.points.find(p=>p.ref===ref);
      assert(p&&p.year>=from&&p.year<=(to||from),link);
      return {method,ref};
    });
    return {id:'stage-'+(i+1),period,object,title,core,evidence,limit,points};
  });
  for(const n of nodes.values())assert(methods.some(m=>m.nodes.includes(n.id)),n.id+' has no method');
}
