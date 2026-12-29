import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalogue, familyPath, readerTarget } from '../assets/model.js';

const root=fileURLToPath(new URL('..',import.meta.url));
const read=p=>readFileSync(resolve(root,p),'utf8');
const db=JSON.parse(read('data/atlas.json'));
const lib=catalogue(db);
const supplement=JSON.parse(read('data/reading-sources.json'));
const expected=new Map([
  ['prelude',[]],...db.domains.map(d=>[d.id,[]]),
  ...lib.families.map(f=>[f.id,f.groups]),
  ...db.eras.map(e=>['era-'+e.id,db.periods[e.id].groups]),
  ...db.routes.map(r=>['compare-'+r.id,r.groups])
]);
const sorted=values=>[...values].sort();
const files=(dir,ext)=>sorted(readdirSync(resolve(root,dir)).filter(p=>p.endsWith(ext)));
assert.equal(expected.size,55);
assert.deepEqual(files('data/essays','.json'),sorted([...expected.keys()].map(k=>k+'.json')));
const pageOf=k=>'read/'+(k==='prelude'?'index':k)+'.html';
const pages=[...expected.keys()].map(pageOf);
assert.deepEqual(files('read','.html'),sorted(pages.map(p=>p.slice(5))));
const book='output/agent-atlas-reader.html';
const pagesByPath=new Map([...pages,book].map(p=>[p,read(p)]));
const html=pagesByPath.get(book);
const sections=new Set();
const entries=new Set();
const fields=new Map();
const refs=new Set();
let totalChars=0;
let tables=0;
const plain=s=>s.replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"');
function content(id,doc,page,key,min){
  const value=doc[key];
  assert.ok(typeof value==='string'&&value.trim().length>=min,id+' · '+key);
  assert.doesNotMatch(value,/TODO|FIXME|待撰写|待补充内容|待完成文章|lorem ipsum|�/i);
  if(!fields.has(key))fields.set(key,new Set());
  const bucket=fields.get(key);
  assert.ok(!bucket.has(value),id+' repeated '+key);
  bucket.add(value);
  assert.ok(plain(page).includes(value),id+' missing '+key);
  totalChars+=value.length;
}
function analysis(id,a,page,group){
  assert.ok(!sections.has(id),id);
  sections.add(id);
  content(id,a,page,'title',7);
  for(const item of ['idea','example','now','verdict','outlook'])content(id,a,page,item,12);
  assert.ok(a.links.length>=2&&new Set(a.links).size===a.links.length,id+' references');
  for(const key of a.links)assert.ok(lib.N[key],key);
  if(group)assert.ok(group.nodes.some(k=>a.links.includes(k)),id+' not linked to its subject');
}
for(const [id,groups] of expected){
  const a=JSON.parse(read('data/essays/'+id+'.json'));
  const page=pagesByPath.get(pageOf(id));
  assert.equal((a.groups||[]).length,groups.length,id);
  analysis(id,a,page);
  if(id.startsWith('compare-')){
    const {head,rows}=a.matrix;
    assert.equal(head.length,3);
    assert.deepEqual(sorted(new Set(rows.map(r=>r.section))),groups.map((_,i)=>i+1));
    for(const r of rows)assert.ok(r.cells.length===3&&r.cells.every(c=>plain(page).includes(c)));
    tables++;
  }
  for(const [i,g] of groups.entries()){
    assert.ok(page.includes('id="group-'+id+'-'+(i+1)+'"'),id);
    analysis(id+'/'+(i+1),a.groups[i],page,g);
  }
  const wanted=lib.F[id]?.nodes||[];
  assert.deepEqual(sorted(Object.keys(a.entries||{})),sorted(wanted));
  for(const key of wanted){
    const n=lib.N[key],entry=a.entries[key];
    assert.ok(!entries.has(key),key);
    entries.add(key);
    content(key,entry,page,'title',7);
    content(key,entry,page,'idea',50);
    content(key,entry,page,'example',45);
    const article=page.split('<article class="note" id="node-'+key+'"')[1]?.split('</article>')[0];
    assert.ok(article,key);
    for(const t of [entry.title,entry.idea,entry.example,n.how,n.limit])assert.ok(plain(article).includes(t),key);
    assert.ok((entry.idea+entry.example+n.how+n.limit).length>=165,key+' short entry');
    totalChars+=n.how.length+n.limit.length;
    for(const k of n.refs){
      assert.ok(plain(article).includes(lib.S[k].url),key+' · '+k);
      refs.add(k);
    }
  }
}
assert.equal(tables,10);
assert.equal(sections.size,260);
for(const t of db.tracks){
  const page=pagesByPath.get('read/index.html');
  analysis('track-'+t.id,t,page);
  for(const p of t.points)for(const v of [p.label,p.note])assert.ok(plain(page).includes(v)&&plain(html).includes(v),v);
  const c=lib.cases[t.case];
  for(const v of [c.brief,c.condition,c.prompt,...c.choices.flatMap(i=>[i.option,i.result,i.lesson]),...c.steps.flatMap(i=>[i.label,i.act,i.signal])]){
    assert.ok(plain(page).includes(v)&&plain(html).includes(v),v);
  }
}
assert.equal(sections.size,272);
assert.deepEqual(sorted(entries),sorted(Object.keys(db.nodes)));
assert.equal(refs.size,484);
const urls=new Set([...refs].map(k=>db.sources[k].url));
for(const [idx,s] of supplement.entries()){
  assert.equal(s.num,433+idx);
  assert.deepEqual(db.sources[s.id],s);
  assert.equal(new URL(s.url).protocol,'https:');
  assert.ok(!urls.has(s.url)&&!refs.has(s.id),s.id);
  assert.ok(s.sections.length,s.id);
  for(const section of s.sections){
    assert.ok(sections.has(section),section);
    assert.ok(plain(pagesByPath.get(pageOf(section.split('/')[0]))).includes(s.url),s.id);
  }
  refs.add(s.id);
  urls.add(s.url);
}
assert.equal(refs.size,494);
assert.deepEqual(sorted(refs),sorted(Object.keys(db.sources)));
assert.ok(html.includes('SIL OPEN FONT LICENSE')&&html.includes('data:font/woff2;base64,'));
assert.doesNotMatch(html,/<script[^>]+src=|<link rel="stylesheet"|url\(fonts\/|<img[^>]* src="(?!data:)/);
assert.equal((html.match(/<article class="note"/g)||[]).length,entries.size);
assert.equal((html.match(/<div class="analysis"/g)||[]).length,sections.size);
assert.equal((html.match(/<table class="matrix"/g)||[]).length,tables);
assert.equal((html.match(/<li data-key="/g)||[]).length,entries.size);
const anchors=new Map();
for(const [p,page] of pagesByPath){
  const ids=[...page.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,p+' duplicate id');
  anchors.set(p,new Set(ids));
}
for(const folder of ['models/read','evals/read'])for(const name of files(folder,'.html')){
  const path=folder+'/'+name;
  anchors.set(path,new Set([...read(path).matchAll(/ id="([^"]+)"/g)].map(m=>m[1])));
}
let links=0;
const prefix='https://binary-1024.github.io/agent-evolution/';
function checkLink(from,href){
  const u=new URL(plain(href),prefix+from);
  links++;
  if(!u.href.startsWith(prefix)){
    assert.equal(u.protocol,'https:',u.href);
    return;
  }
  const target=u.pathname.slice(new URL(prefix).pathname.length);
  if(!target){
    if(u.hash)assert.equal(lib.parse(u.hash).path,u.hash,href);
    return;
  }
  assert.ok(existsSync(resolve(root,target)),from+' → '+href);
  if(u.hash&&['ai/','evals/'].includes(target)){
    const book=JSON.parse(read((target==='ai/'?'models': 'evals')+'/data/atlas.json'));
    const [type,id]=u.hash.slice(1).split('/');
    assert.ok(({node:book.nodes,case:book.cases,cross:book.crossings})[type].some(x=>x.id===id),href);
  }else if(u.hash)assert.ok(anchors.get(target)?.has(u.hash.slice(1)),from+' → '+href);
}
for(const [from,body] of pagesByPath){
  for(const m of body.matchAll(/<(?:a|img|link|script)\b[^>]*? (?:href|src)="([^"]+)"/g)){
    if(m[1].startsWith('data:'))continue;
    if(from===book)assert.match(m[1],/^(?:#|https:)/,m[1]);
    checkLink(from,m[1]);
  }
}
// Exercise the atlas helper that supplies links for the summary, detailed and full-tree views.
const targets=[...db.tracks.map(t=>'#tree/'+t.id),'#topics/all','#topics/nodes',...lib.families.map(familyPath),
  ...db.domains.map(d=>'#topics/'+d.id),...db.eras.map(e=>'#era/'+e.id),
  ...db.routes.map(r=>'#compare/'+r.id)];
for(const route of targets){
  const view=lib.parse(route);
  const part=lib.chapter(view);
  function check(section,i){
    const [page,fragment]=readerTarget(view,section,i);
    checkLink('index.html',pageOf(page)+fragment);
  }
  check();
  if(part.full)for(const f of lib.families)f.groups.forEach((g,i)=>check({...g,chapter:f.id,number:i+1},i));
  else part.groups.forEach(check);
}
for(const n of Object.values(db.nodes)){
  checkLink('index.html',pageOf(n.family)+'#node-'+n.id);
  checkLink('index.html',pageOf(n.family)+'#group-'+n.family+'-'+(n.group+1));
}
console.log('OK · '+entries.size+' essays · '+sections.size+' analyses incl. preface · '+tables+' tables · '+refs.size+' references');
console.log('OK · '+pages.length+' reading pages and offline edition · '+links+' links checked · '+totalChars+' characters');
