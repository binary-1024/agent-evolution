import assert from 'node:assert/strict';

// Each concept has one technical home but can appear in several histories.
// Scope tokens expand to an existing chapter (+id), thematic group (+id-n)
// or individual concept. An optional @source picks a specific version.
export function compileFields(db,{rows,analysis,nodes,sources,list,unique}){
  const groups=new Map();
  for(const chapter of db.chapters){
    groups.set(chapter.id,chapter.groups.flatMap(g=>g.nodes));
    for(const group of chapter.groups)groups.set(group.id,group.nodes);
  }
  const fields=db.fields=[],crossings=db.crossings=[];
  for(const [head,...values] of rows('fields.txt')){
    if(head.startsWith('@')){
      const [title,en,section,color,peer,scope,...text]=values;
      const id=head.slice(1);
      const keys=list(scope).flatMap(key=>{
        if(!key.startsWith('+'))return [key];
        assert(groups.has(key.slice(1)),id+' contains unknown scope '+key);
        return groups.get(key.slice(1));
      });
      assert.equal(keys.length,new Set(keys).size,'Duplicate concept in '+id);
      for(const key of keys)assert(Object.hasOwn(nodes,key),id+' missing '+key);
      assert.match(color,/^#[a-f0-9]{6}$/);
      fields.push({id,title,en,section,color,peer,num:fields.length+1,nodes:keys,...analysis(text),points:[]});
    }else{
      const item=fields.at(-1), [node,source]=head.split('@'),ref=source||nodes[node]?.refs[0];
      const year=sources[ref]?.year;
      assert.equal(values.length,2,head);
      assert(item.nodes.includes(node)&&nodes[node]?.refs.includes(ref),item.id+' → '+head);
      assert(Number.isInteger(year)&&year>=(item.points.at(-1)?.year||1763)&&year<=+db.asOf.slice(0,4),head+' year '+year);
      assert(source||nodes[node].year,head+' needs a dated reference');
      const [label,note]=values;
      item.points.push({node,ref,year,label,note});
    }
  }
  const lookup=unique(fields);
  for(const f of fields){
    assert(f.peer!==f.id&&Object.hasOwn(lookup,f.peer),f.id+' peer');
    unique(f.points,'node');
    assert(f.points.length>=6,f.id+' lacks milestones');
  }
  const indexed=new Set(fields.flatMap(f=>f.nodes));
  assert(db.nodes.every(n=>indexed.has(n.id)),'Missing field for '+db.nodes.filter(n=>!indexed.has(n.id)).map(n=>n.id).join(' '));
  for(const [head,...values] of rows('crossings.txt')){
    if(head.startsWith('@')){
      const [title,focus,...text]=values;
      assert(Object.hasOwn(nodes,focus),focus);
      crossings.push({id:head.slice(1),num:crossings.length+1,title,focus,...analysis(text),parts:[]});
    }else{
      const [field,node,role,note]=[head,...values];
      assert.equal(values.length,3,field);
      assert(lookup[field]?.nodes.includes(node),crossings.at(-1).id+' missing '+field+' → '+node);
      crossings.at(-1).parts.push({field,node,role,note});
    }
  }
  unique(crossings);
  for(const item of crossings){
    unique(item.parts,'field');
    unique(item.parts,'node');
    assert(item.parts.length>=3&&!item.parts.some(p=>p.node===item.focus),item.id);
  }
  for(const f of fields)assert(crossings.some(c=>c.parts.some(p=>p.field===f.id)),f.id+' has no crossing');
}
