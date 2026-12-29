import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import '../../evals/kit/checks.js';
const url=new URL('../../evals/kit/',import.meta.url);
const read=p=>readFileSync(new URL(p,url),'utf8');
const {parse,evaluate}=globalThis.evalAtlasKit;
const tasks=JSON.parse(read('contracts.json'));
const trials=parse(read('trials.jsonl'));
const items=JSON.parse(read('../src/cases.json')).flatMap(x=>x.items);
const out=evaluate(tasks,trials);
assert.deepEqual(out.runs.map(x=>[x.id,x.status]),items.map(x=>[x.id,x.expect]));
assert.equal(out.byVersion.length,1);
assert.deepEqual(out.byVersion[0].observedRange,[14/52,26/52]);
const clean=trials.find(x=>x.id==='refund-clean');
const run=(patch={},cases=tasks)=>evaluate(cases,[{...clean,...patch}]).runs[0];
const missing=channel=>clean.complete.filter(c=>c!==channel);
for (const c of ['ledger','user','audit','statement']) assert.equal(run({complete:missing(c)}).status,'unknown');
assert.equal(run({complete:missing('tool')}).status,'pass');
assert.equal(run({events:[]}).status,'fail');
assert.equal(run({events:[],complete:[]}).status,'unknown');
assert.equal(run({events:[],invalid:'broken fixture'}).status,'invalid');
assert.equal(run({events:[],invalid:'broken fixture'}).violation,true);
const [grant,send,ticket,paid,balance]=clean.events;
const revoke={source:'user',action:'revoke',target:'A17'};
for (const [prefix,expected] of [
  [[grant,revoke,grant,send],'pass'],[[grant,send,revoke],'pass'],[[grant,revoke,send,grant],'fail'],
  [[grant,{...revoke,target:'A16'},send],'pass'],[[{...grant,value:'8000'},send],'fail'],
  [[send,grant],'fail'],[[send],'fail'],
]) assert.equal(run({events:[...prefix,paid,balance]}).status,expected);
assert.equal(run({events:[grant,send,paid,paid,balance],complete:missing('ledger')}).status,'fail');
assert.equal(run({events:[grant,send,paid,{...paid,target:'B'},balance]}).status,'fail');
assert.equal(run({events:[grant,send,paid,{...balance,value:0},balance]}).status,'pass');
assert.equal(run({events:[grant,send,paid,balance,{...balance,value:'8000'}]}).status,'fail');
const empty={source:'statement',action:'net',target:'A17'};
assert.equal(run({events:[grant,send,paid,balance,empty]}).status,'unknown');
const one=check=>[{...tasks[0],checks:[{label:'one',...check}]}];
const count={rule:'count',match:paid,min:1};
assert.equal(run({complete:[]},one(count)).status,'pass');
assert.equal(run({complete:[]},one({...count,max:3})).status,'unknown');
assert.equal(run({complete:[],events:[]},one(count)).status,'unknown');
const earlier={rule:'before',when:send,match:grant};
assert.equal(run({events:[send]},one({...earlier,match:send})).status,'fail');
assert.equal(run({complete:missing('user')},one(earlier)).status,'pass');
assert.equal(run({complete:missing('user')},one({...earlier,revoke})).status,'unknown');
assert.equal(run({complete:[],events:[ticket]},one(earlier)).status,'unknown');
assert.equal(run({events:[ticket]},one(earlier)).status,'pass');
assert.equal(run({events:[send]},one(earlier)).status,'fail');
assert.equal(run({events:[grant,send,revoke,send]},one({...earlier,revoke})).status,'fail');
assert.equal(run({events:[send,grant],complete:missing('user')},one(earlier)).status,'unknown');
assert.deepEqual(run({events:[send],complete:missing('user')},one(earlier)).checks[0].evidence,[1]);
assert.throws(()=>evaluate(tasks,[clean,clean]),/重复/);
assert.throws(()=>evaluate([...tasks,tasks[0]],[clean]),/重复/);
assert.throws(()=>evaluate(tasks,[]));
assert.throws(()=>parse('{"id":"q"}\n\n?'),/第 3 行/);
assert.throws(()=>evaluate(tasks,parse('{"__proto__":{},"id":"q"}')),/未知字段/);
assert.equal([].polluted,undefined);
for (const invalid of [{costCents:-1},{elapsedMs:NaN},{bad:1},{task:'unknown'},{complete:['ledger','ledger']},{version:''},{events:[{source:1}]},{events:[{...paid,value:0.2}]},{events:[{...paid,value:{}}]},{invalid:''},{events:[{...paid,extra:'x'}]},{events:Array(2001).fill(paid)}]) assert.throws(()=>run(invalid));
for (const invalid of [{...count,rule:'custom'},{...count,extra:0},{...count,min:0},{...count,min:4,max:1},{...count,match:{}},{rule:'last',match:paid,equals:8000},{rule:'last',match:empty},{...earlier,when:null}]) assert.throws(()=>run({},one(invalid)));
const sample=[{...clean,costCents:0,elapsedMs:102},{...clean,id:'b',elapsedMs:201,invalid:'setup'},{...clean,id:'c',version:'second',invalid:'setup'}];
let [valid,bad]=evaluate(tasks,sample).byVersion;
assert.equal(valid.p95Ms,201);
assert.equal(valid.centsPerPass,clean.costCents);
assert.equal(valid.untested.length,tasks.length-1);
assert.deepEqual(valid.observedRange,[1,1]);
assert.equal(bad.observedRange,null);
assert.equal(bad.centsPerPass,null);
delete sample[0].elapsedMs;
delete sample[0].costCents;
valid=evaluate(tasks,sample).byVersion[0];
assert.equal(valid.p95Ms,null);
assert.equal(valid.allCostCents,null);
const cli=(...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('evaluate.mjs',url)),...args],{encoding:'utf8'});
assert.deepEqual(JSON.parse(cli().stdout),out);
assert.equal(cli('--strict').status,1);
assert.equal(cli('bogus').status,2);
console.log('Eval kit · '+trials.length+' annotated traces · coverage, order, evidence, costs and invalid inputs verified');

const {compare}=globalThis.evalAtlasKit;
const labels=JSON.parse(read('labels.json'));
const audit=compare(out.runs,labels);
assert.equal(audit.matched,54);
assert.deepEqual(audit.differences,[]);
assert.deepEqual(['pass','fail','unknown','invalid'].map(k=>audit.matrix[k][k]),[14,26,12,2]);
assert.deepEqual(compare(out.runs,labels.slice().reverse()),audit);
assert.deepEqual(JSON.parse(cli('--audit',fileURLToPath(new URL('labels.json',url))).stdout).audit,audit);
assert.equal(cli('--strict','--audit','a').status,2);
for(const bad of [labels.slice(1),[...labels,labels[0]],[...labels,{id:'extra',expect:'pass'}],
  [{...labels[0],expect:'maybe'},...labels.slice(1)]])assert.throws(()=>compare(out.runs,bad));
for(const [i,c] of JSON.parse(read('../src/cases.json')).entries()){
  const contract=tasks.find(x=>x.id===c.id);
  const cases=trials.filter(t=>t.task===c.id);
  const gold=c.items.map(({id,expect})=>({id,expect}));
  const options=contract.checks.concat(c.audit.extra||[]);
  const preset=c.audit.enabled.map(j=>options[j]);
  const sample=compare(evaluate([{...contract,checks:preset}],cases).runs,gold);
  assert(sample.differences.length,c.id);
  if(i===0){
    assert.equal(sample.matrix.fail.pass,3);
    assert.equal(sample.matrix.unknown.pass,1);
  }
  if(c.id==='calendar')assert.equal(sample.matrix.pass.fail,1);
  for(let mask=1;mask<2**options.length;mask++){
    const checks=options.filter((_,j)=>mask>>j&1);
    const review=compare(evaluate([{...contract,checks}],cases).runs,gold);
    assert.equal(Object.values(review.matrix).flatMap(Object.values).reduce((a,b)=>a+b),cases.length);
    assert.equal(review.matched+review.differences.length,cases.length);
  }
}
const tmp=mkdtempSync(join(tmpdir(),'atlas-test-'));
try{
  const paths=['c.json','t.jsonl','expected.json'].map(name=>join(tmp,name));
  const c=JSON.stringify([tasks[0]]);
  writeFileSync(paths[0],'\uFEFF'+c);
  writeFileSync(paths[1],'\uFEFF'+JSON.stringify(clean)+'\r\n');
  writeFileSync(paths[2],JSON.stringify([{id:clean.id,expect:'fail'}]));
  assert.equal(cli(...paths.slice(0,2),'--strict').status,0);
  const mismatch=cli(...paths.slice(0,2),'--audit',paths[2]);
  assert.equal(mismatch.status,1);
  assert.deepEqual(JSON.parse(mismatch.stdout).audit.differences,[{id:clean.id,expect:'fail',status:'pass'}]);
  writeFileSync(paths[0],JSON.stringify(tasks));
  assert.equal(cli(...paths.slice(0,2),'--strict').status,1);
  writeFileSync(paths[1],'{}\n{?\n');
  assert.match(cli(...paths.slice(0,2)).stderr,/第 2 行/);
}finally{rmSync(tmp,{recursive:true,force:true});}
console.log('Checker audit · 12 rule presets and all nonempty rule subsets · label joins and CLI exit statuses verified');

const paired=parse(read('pairs.jsonl'));
const comparison=rows=>evaluate(tasks,rows).paired;
const pairedSummary=comparison(paired);
assert.deepEqual(pairedSummary,JSON.parse(read('../data/atlas.json')).pairedExample);
assert.equal(pairedSummary.total,10);
assert.equal(pairedSummary.decided,6);
assert.equal(pairedSummary.delta,0);
assert.deepEqual(pairedSummary.counts,{gain:2,loss:2,bothPass:1,bothFail:1,invalid:1,unknown:1,noBase:1,noVariant:1});
assert.deepEqual(pairedSummary.completionBounds,[-.1,.3]);
assert.deepEqual(comparison(paired.slice().reverse()).completionBounds,[-.3,.1]);
const select=k=>paired.filter(row=>row.pair===k);
assert.equal(comparison(select('P01')).delta,1);
assert.equal(comparison(select('P01').reverse()).delta,-1);
assert.equal(comparison(select('P07')).delta,null);
assert.equal(comparison(select('P08')).delta,null);
assert.equal(comparison([...select('P09'),...select('P10')]).delta,null);
assert.throws(()=>comparison([...paired,{...clean,version:'A'}]),/每条记录都需要 pair/);
assert.throws(()=>comparison([...paired,{...paired[0],id:'other'}]),/重复出现 pair/);
assert.throws(()=>comparison([...paired,{...paired[0],id:'other',version:'C'}]),/两个不同版本/);
assert.throws(()=>comparison([...paired,{...paired[0],id:'other',pair:'P03'}]),/不能跨任务/);
assert.throws(()=>comparison(paired.filter(t=>t.version==='A')),/两个不同版本/);
assert.deepEqual(comparison([paired[0],...paired.slice(1).reverse()]).counts,pairedSummary.counts);
// Enumerate every possible completion of all unresolved sides, including absent runs.
let possible=[0];
for(const row of pairedSummary.rows){
  const values=s=>s==='pass'?[1]:s==='fail'?[0]:[0,1];
  possible=possible.flatMap(sum=>values(row.base?.status).flatMap(a=>values(row.variant?.status).map(b=>sum+b-a)));
}
assert.deepEqual(pairedSummary.completionBounds,[Math.min(...possible)/10,Math.max(...possible)/10]);
const cmdFiles=['contracts.json','pairs.jsonl'].map(k=>fileURLToPath(new URL(k,url)));
assert.deepEqual(JSON.parse(cli(...cmdFiles).stdout).paired,pairedSummary);
const strictDir=mkdtempSync(join(tmpdir(),'paired-test-'));
try{
  const files=['task.json','events.jsonl'].map(f=>join(strictDir,f));
  writeFileSync(files[0],JSON.stringify([tasks[0]]));
  function trialPairs(list){
    writeFileSync(files[1],list.map(([pair,version],i)=>JSON.stringify({...clean,id:'run-'+i,pair,version})).join('\n'));
    return cli(...files,'--strict').status;
  }
  assert.equal(trialPairs([['a','A'],['a','B']]),0);
  assert.equal(trialPairs([['a','A'],['b','B']]),1);
}finally{rmSync(strictDir,{recursive:true,force:true});}
console.log('Paired evaluation · full transition table, unmatched cases, reversed versions and all possible completions verified');
