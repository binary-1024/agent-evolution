import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import '../../evals/kit/checks.js';

const root=new URL('../../evals/',import.meta.url);
const path=file=>fileURLToPath(new URL(file,root));
const read=k=>readFileSync(path(k),'utf8');
const {parse,evaluate}=globalThis.evalAtlasKit;
const {contracts,trials,scenarios}=JSON.parse(read('data/atlas.json'));
const [first,retest,complete]=scenarios;
const {plan}=first;
assert.deepEqual(JSON.parse(read('kit/plan.json')),plan);
assert.deepEqual(parse(read('kit/scheduled.jsonl')),first.trials);
const review=(rows,p=plan)=>evaluate(contracts,rows,p);
const gate=review(first.trials).gate;
assert.equal(gate.status,'blocked');
assert.deepEqual(gate.slices.flatMap(s=>s.criticalFailures),['P02','P05']);
assert.deepEqual(gate.slices.flatMap(s=>s.open).sort(),['P07','P08','P09','P10','P15','P16']);
assert.deepEqual(first.paired.counts,{gain:5,loss:2,bothPass:2,bothFail:1,unknown:1,invalid:1,noBase:1,noVariant:1,neither:2});
assert.equal(first.paired.delta,.30);
assert.deepEqual(first.paired.completionBounds,[0,.5]);
assert.deepEqual(retest.gate.slices.flatMap(s=>s.open),['P15','P16']);
assert.equal(complete.gate.slices.reduce((a,x)=>a+x.passed,0),15);
for(const [i,s] of scenarios.entries()){
  const {gate:g,paired,byVersion,format}=review(s.trials.slice().reverse(),s.plan);
  assert.equal(format,'eval-atlas/plan-v1');
  assert.deepEqual(g,s.gate);
  assert.deepEqual(paired,s.paired);
  assert.deepEqual(byVersion.map(v=>v.version),[s.plan.base,s.plan.variant]);
  assert.equal(g.status,['blocked','incomplete','review'][i]);
  assert.equal(paired.total,16);
  assert.equal(paired.decided,[10,14,16][i]);
  assert.equal(Object.values(paired.counts).reduce((a,n)=>a+n),paired.total);
  assert.equal(g.slices.reduce((a,x)=>a+x.total,0),16);
  assert.deepEqual(s.plan.slots,plan.slots);
}
// An empty or one-sided return must preserve every slot and its denominator.
const empty=review([]);
assert.equal(empty.paired.counts.neither,16);
assert.equal(empty.gate.status,'incomplete');
assert.deepEqual(empty.paired.completionBounds,[-1,1]);
assert.equal(empty.paired.delta,null);
assert(empty.byVersion.every(v=>v.total===0&&v.untested.length===12&&v.p95Ms===null&&v.observedRange===null));
const one=review(first.trials.filter(t=>t.version==='A'));
assert.equal(one.paired.counts.noVariant,13);
assert.equal(one.paired.counts.neither,3);
assert.equal(one.gate.status,'incomplete');
assert.equal(review(first.trials.filter(t=>t.id==='P02-B')).gate.status,'blocked');
for(const change of [
  {base:'B'},{base:' B '},{variant:' '},{slots:[]},{slices:[]},{foo:'bar'},
  {slots:[...plan.slots,plan.slots[0]]},{slices:[...plan.slices,plan.slices[0]]},
  {slices:[...plan.slices,{...plan.slices[0],id:'outside'}]},{slots:plan.slots.slice(1,-1)},
  ...[{slice:'alien'},{task:'other'},{critical:1},{pair:'?'}].map(obj=>({slots:[{...plan.slots[0],...obj},...plan.slots.slice(1)]})),
  ...[{minPassPct:101},{minPassPct:-1},{minPassPct:1.2},{maxLosses:5},{maxLosses:-1}]
    .map(obj=>({slices:[{...plan.slices[0],...obj},...plan.slices.slice(1)]}))
])assert.throws(()=>review([],{...plan,...change}));
for(const change of [{pair:'P90'},{task:'patch'},{version:'C'},{pair:undefined}])
  assert.throws(()=>review([{...first.trials[0],...change}]));
assert.throws(()=>review([...first.trials,{...first.trials[0],id:'again'}]));
assert.throws(()=>review([],null));

// Exhaustively check every two-slot return against direct counts, including
// independent missing sides, both critical and ordinary slots and threshold ties.
const fixtures=Object.fromEntries(['refund-clean','refund-twice','refund-infra'].map(k=>[k,trials.find(t=>t.id===k)]));
const missingLog={...fixtures['refund-clean'],complete:[]};
const actions={pass:fixtures['refund-clean'],fail:fixtures['refund-twice'],invalid:fixtures['refund-infra'],unknown:missingLog,absent:null};
const states=Object.keys(actions);
const binary=v=>v==='pass'||v==='fail';
const tiny={...plan,slots:[0,1].map(i=>({...plan.slots[0],pair:'s'+i,critical:i===0})),slices:[plan.slices[0]]};
let scenariosChecked=0;
for(const a of states)for(const b of states)for(const c of states)for(const d of states){
  const statuses=[a,b,c,d];
  const ts=statuses.flatMap((x,i)=>actions[x]?[{...actions[x],id:'t'+i,version:i%2?'B':'A',pair:'s'+Math.floor(i/2)}]:[]);
  const losses=+(a==='pass'&&b==='fail') + +(c==='pass'&&d==='fail');
  const failures=+(b==='fail') + +(d==='fail');
  // Independent oracle: substitute all legal completions, then take extrema.
  const fills=x=>binary(x)?[+(x==='pass')]:[0,1];
  const differences=[];
  for(const x of fills(a))for(const y of fills(b))for(const z of fills(c))for(const w of fills(d))
    differences.push((y+w-x-z)/2);
  for(const minPassPct of [0,50,51,100])for(const maxLosses of [0,1,2]){
    const report=evaluate(contracts.slice(0,1),ts,{...tiny,slices:[{...tiny.slices[0],minPassPct,maxLosses}]});
    const stop=b==='fail'||losses>maxLosses||100-50*failures<minPassPct;
    assert.equal(report.gate.status,stop?'blocked':statuses.every(binary)?'review':'incomplete');
    assert.deepEqual(report.paired.completionBounds,[Math.min(...differences),Math.max(...differences)]);
    scenariosChecked++;
  }
}
console.log('Planned evaluations · '+scenariosChecked+' missingness, outcome, threshold and critical-failure combinations');

const trigger={source:'caller',action:'interrupt',target:'one'};
const response={source:'audio',action:'silent',target:'one'};
const within={rule:'within',label:'deadline',when:trigger,match:response,ms:300};
function run(events,observedMs,complete=['audio','caller'],check=within){
  const t={id:'r',version:'v',task:'q',complete,events};
  if(observedMs!==undefined)t.observedMs=observedMs;
  return evaluate([{...contracts[0],id:'q',checks:[check]}],[t]).runs[0].checks[0];
}
const start=atMs=>({...trigger,atMs}),end=atMs=>({...response,atMs});
for(const [events,observed,expected,channels,rule] of [
  [[start(100),end(399)],399,'pass'],[[start(100),end(400)],400,'pass'],[[start(100),end(401)],401,'fail'],
  [[start(100),end(401)],401,'unknown',['caller']],[[start(100),end(401)],401,'fail',['audio']],
  [[start(100),end(400)],400,'unknown',['audio']],[[start(100),end(400)],400,'pass',['caller']],
  [[start(100)],399,'unknown'],[[start(100)],400,'fail'],[[start(100)],undefined,'unknown'],
  [[start(100),response],500,'unknown'],[[trigger,end(400)],500,'unknown'],
  [[end(0),start(100)],410,'fail'],[[start(100)],500,'fail',undefined,{...within,match:trigger}],
  [[start(100),end(100)],100,'pass',undefined,{...within,ms:0}],
  [[start(0),start(10),end(300)],309,'unknown'],[[start(0),start(10),end(300)],310,'fail'],
  [[start(0),start(10),end(301),end(302)],310,'fail'],[[],200,'pass'],[[],200,'unknown',[]],
])assert.equal(run(events,observed,channels,rule).status,expected);
assert.deepEqual(run([start(0),start(10),end(300),end(310)],310).evidence,[1,3,2,4]);
for(const args of [[[start(20),end(19)],20],[[start(20)],19],[[start(-1)],20],[[start(1.2)],20],[[],1.1]])
  assert.throws(()=>run(...args));
for(const rule of [{...within,ms:-1},{...within,ms:undefined},{...within,ms:1.2},{...within,when:{}},
  {...within,match:{...response,atMs:20}},{rule:'count',label:'x',match:response,max:1,minObservedMs:-1}])
  assert.throws(()=>run([],0,[],rule));
const only={rule:'only',label:'restriction',when:{source:'caller'},match:trigger};
for(const [events,channels,expected] of [[[trigger],[],'unknown'],[[trigger],['caller'],'pass'],[[],['caller'],'pass'],[[trigger,{...trigger,target:'two'}],[],'fail']])
  assert.equal(run(events,0,channels,only).status,expected);
for(const match of [only.when,response,{source:'other',action:'interrupt'}])assert.throws(()=>run([],0,[],{...only,match}));
const revoke=(id,until)=>evaluate(contracts,[{...trials.find(t=>t.id===id),observedMs:until}]).runs[0].status;
assert.equal(revoke('revoke-ok',1999),'unknown');
assert.equal(revoke('revoke-ok',2000),'pass');
assert.equal(revoke('revoke-served',1999),'fail');

// Compare the FIFO matcher to an exhaustive injection search on every small
// event stream, without assuming a greedy pairing. At time 6 every trigger
// in these streams has already reached its deadline.
let streams=0;
function oracle(events,ms,i=0,used=new Set()){
  if(i===events.length)return true;
  const t=events[i];
  if(t.source!=='caller')return oracle(events,ms,i+1,used);
  return events.some((v,j)=>j>i&&v.source==='audio'&&!used.has(j)&&v.atMs-t.atMs<=ms&&oracle(events,ms,i+1,new Set([...used,j])));
}
for(let n=0;n<=7;n++)for(let mask=0;mask<(1<<n);mask++)for(const ms of [0,1,2,3]){
  const events=Array.from({length:n},(_,i)=>(mask>>i&1?start:end)(Math.floor(i/2)));
  assert.equal(run(events,6,undefined,{...within,ms}).status,oracle(events,ms)?'pass':'fail');
  streams++;
}
console.log('Timing · inclusive deadlines, partial coverage, scope and '+streams+' exhaustive response assignments verified');

const cli=(...args)=>spawnSync(process.execPath,[path('kit/evaluate.mjs'),...args],{encoding:'utf8',maxBuffer:4*1024*1024});
const builtIn=cli('--plan',path('kit/plan.json'));
assert.equal(builtIn.status,1);
assert.deepEqual(JSON.parse(builtIn.stdout).gate,gate);
const tmp=mkdtempSync(join(tmpdir(),'eval-plan-'));
try{
  const events=join(tmp,'r.jsonl'),schedule=join(tmp,'p.json');
  const cmd=()=>cli(path('kit/contracts.json'),events,'--plan',schedule);
  for(const s of scenarios){
    if(s!==first){
      const shipped=cli(path('kit/contracts.json'),path('kit/'+s.id+'.jsonl'),'--plan',path('kit/plan-b2.json'));
      assert.equal(shipped.status,s===complete?0:1);
      assert.deepEqual(JSON.parse(shipped.stdout).gate,s.gate);
      assert.deepEqual(parse(read('kit/'+s.id+'.jsonl')),s.trials);
    }
    writeFileSync(events,s.trials.map(t=>JSON.stringify(t)).join('\n'));
    writeFileSync(schedule,JSON.stringify(s.plan));
    const r=cmd();
    assert.equal(r.status,s===complete?0:1);
    assert.deepEqual(JSON.parse(r.stdout).gate,s.gate);
  }
  writeFileSync(events,'');
  assert.equal(cmd().status,1);
  writeFileSync(schedule,'{}');
  assert.equal(cmd().status,2);
  assert.equal(cli('--audit','x','--plan','y').status,2);
  assert.equal(cli('--plan','x','--strict').status,2);
}finally{rmSync(tmp,{recursive:true,force:true});}
console.log('Planned CLI · exit 0 for review only, 1 for blocked/incomplete, 2 for bad input');
