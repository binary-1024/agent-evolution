import assert from 'node:assert/strict';

// Keep every dated argument attached to an already cited concept. A row is
// an editorial reading of a specific publication, not a causal lineage claim.
export function designs(db,get){
  const agents=JSON.parse(get('../data/atlas.json')).cases;
  const ai=JSON.parse(get('../models/data/atlas.json'));
  const index=rows=>new Map(rows.map(r=>[r.id,r]));
  const nodes=index(db.nodes),sources=index(db.sources);
  const output=[];
  for(const line of get('src/designs.txt').toString().trim().split(/\r?\n/)){
    if(!line||line.startsWith('//'))continue;
    const [tag,...cols]=line.split('|').map(x=>x.trim());
    assert(cols.every(Boolean),tag);
    if(tag.startsWith('@')){
      assert.equal(cols.length,8,tag);
      const id=tag.slice(1),[section,title,question,selection,lab,agent,model,peer]=cols;
      const bench=selection.split(' ');
      assert(db.cases.some(c=>c.id===id),id);
      assert(bench.length===2&&bench[0]!==bench[1]&&bench.every(b=>db.benchmarks.some(o=>o.id===b)),id);
      const [type,key,...rest]=model.split('/');
      const aiItem=({cross:ai.crossings,node:ai.nodes})[type]?.find(n=>n.id===key);
      const agentTitle=agents.find(c=>c.id===agent)?.title;
      const aiTitle=aiItem?.name||aiItem?.title;
      assert(!rest.length&&agentTitle&&aiTitle&&db.labs.some(l=>l.id===lab),id);
      output.push({id,num:output.length+1,section,title,question,bench,lab,agent,agentTitle,model,aiTitle,peer,points:[],refs:[]});
    }else{
      const d=output.at(-1);
      if(tag==='A'){
        assert.equal(cols.length,5,d.id);
        [d.core,d.example,d.now,d.view,d.forecast]=cols;
      }else if(tag==='X'){
        assert.equal(cols.length,2,d.id);
        [d.agentNote,d.aiNote]=cols;
      }else if(tag==='B'){
        assert.equal(cols.length,3,d.id);
        [d.control,d.strategy,d.follow]=cols;
      }else{
        const [node,label,note]=cols,year=sources.get(tag)?.year;
        assert.equal(cols.length,3,d.id);
        assert(nodes.get(node)?.refs.includes(tag)&&!d.refs.includes(tag),d.id+' / '+tag+' → '+node);
        assert(year&&year>=(d.points.at(-1)?.year??0),d.id+' order: '+tag);
        d.points.push({ref:tag,node,year,label,note});
        d.refs.push(tag);
      }
    }
  }
  assert.deepEqual(output.map(d=>d.id).sort(),db.cases.map(c=>c.id).sort());
  for(const d of output){
    assert(d.peer!==d.id&&index(output).get(d.peer)?.peer===d.id,d.id);
    assert(d.points.length===7&&d.view&&d.strategy&&d.agentNote&&d.aiNote,d.id);
  }
  return output;
}
