import assert from 'node:assert/strict';

// Three illustrated scenarios share one frozen schedule. Fixture references are
// expanded at build time so the importable CLI data and the site stay identical.
export function schedule(db,get,evaluate){
  const slices=JSON.parse(get('src/slices.json'));
  const fixtures=new Map(db.trials.map(r=>[r.id,r]));
  const lines=get('src/schedule.txt').toString().trim().split(/\r?\n/).filter(l=>l&&!l.startsWith('//'));
  const records=lines.map(line=>{
    const [pair,task,slice,critical,a,b,c,d,...rest]=line.split('|');
    assert(!rest.length&&[a,b,c,d].every(Boolean)&&/^[01]$/.test(critical),line);
    return {slot:{pair,task,slice,critical:critical==='1'},initial:[a,b],filled:[c,d]};
  });
  const slots=records.map(r=>r.slot);
  const stages=[
    ['plan','第一次核对','先看两边都能判的记录，再查看必过题和两边都缺的试验。','blocked'],
    ['retest','换用修订版','用另一组教学样本模拟修复、补证与重跑。必过题中的已知失败已解决，仍有两组未采集。','incomplete'],
    ['complete','补齐排程','补齐递杯和撤权。查看哪一项仍失败，以及为什么只能送交人工审议。','review']
  ];
  return stages.map(([key,title,note,expected],i)=>{
    const plan={id:'pilot-01',base:'A',variant:i?'B2':'B',slices,slots};
    const trials=records.flatMap(({slot,initial,filled})=>{
      const keys=i===0||(i===1&&initial.every(k=>k==='-'))?initial:filled;
      return keys.flatMap((k,j)=>{
        if(k==='-')return [];
        const row=fixtures.get(k), version=j?plan.variant:plan.base;
        assert(row?.task===slot.task,k);
        return [{...row,id:slot.pair+'-'+version,pair:slot.pair,version}];
      });
    });
    const {paired,gate}=evaluate(db.contracts,trials,plan);
    assert.equal(gate.status,expected);
    return {id:key,title,note,plan,trials,gate,paired};
  });
}
