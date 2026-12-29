/* Offline and CLI evaluator. The data format contains predicates, never code.
 * Evidence must be collected independently. A completeness assertion comes from
 * the collector, never from the model being assessed. */
(() => {
  'use strict';
  const own = (x,k) => Object.prototype.hasOwnProperty.call(x,k);
  const stop = message => { throw new Error(message); };
  function requireThat(test, message) { if (!test) stop(message); }
  function record(x, keys, mandatory, at) {
    requireThat(x !== null && typeof x === 'object' && !Array.isArray(x), at+' 必须是对象');
    for (const key of Object.keys(x)) requireThat(keys.includes(key), at+' 有未知字段 '+key);
    for (const key of mandatory) requireThat(own(x,key), at+' 缺少 '+key);
  }
  function list(x, min, max, at) {
    requireThat(Array.isArray(x) && x.length >= min && x.length <= max, at+' 应为含 '+min+'–'+max+' 项的数组');
  }
  const string = (x,at,max=240) => requireThat(typeof x==='string' && x.trim().length>0 && x.length<=max, at+' 必须是非空短文本（最多 '+max+' 字符）');
  const id = (x,at) => requireThat(typeof x==='string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(x), at+' 需用英文或数字开头，仅可含英文、数字、短横线、下划线、点，最长 80 字符');
  const natural = (x,at) => requireThat(Number.isSafeInteger(x) && x>=0 && x<=1e10, at+' 必须是 0–100 亿之间的整数');
  function scalar(value,at) {
    if (typeof value==='string') string(value,at);
    else requireThat(Number.isSafeInteger(value) || typeof value==='boolean', at+' 只能是短文本、布尔值或安全整数');
  }
  function validateEvent(event,at,pattern=false) {
    record(event,['source','action','target','by','value'],pattern?['source']:['source','action','target'],at);
    for (const key of Object.keys(event)) {
      if (key==='source' || key==='action') id(event[key],at+'.'+key);
      else if (key==='value') scalar(event[key],at+'.value');
      else string(event[key],at+'.'+key);
    }
  }
  const extras = {count:['min','max'],before:['when','revoke'],last:['equals']};
  function validateRule(r,at) {
    requireThat(r && typeof r.rule==='string' && own(extras,r.rule),at+' 仅支持 count / before / last');
    const required=['label','rule','match'];
    record(r,required.concat(extras[r.rule]),required,at);
    string(r.label,at+'.label',120);
    validateEvent(r.match,at+'.match',true);
    if (r.rule==='count') {
      requireThat(own(r,'min') || own(r,'max'),at+' 需要 min 或 max');
      for (const key of ['min','max']) if (own(r,key)) natural(r[key],at+'.'+key);
      requireThat((r.min??0)<=(r.max??Infinity),at+' 的 min 大于 max');
      requireThat(r.min>0 || r.max!==undefined,at+' 没有有效限制');
    } else if (r.rule==='before') {
      validateEvent(r.when,at+'.when',true);
      if (own(r,'revoke')) validateEvent(r.revoke,at+'.revoke',true);
    } else {
      requireThat(!own(r.match,'value'),at+' 的 last 请用 equals 单独比较值');
      scalar(r.equals,at+'.equals');
    }
  }
  function validateContracts(contracts) {
    list(contracts,1,100,'任务集');
    const index=new Map();
    contracts.forEach((c,i)=>{
      const at='任务 '+(i+1);
      const keys=['id','title','brief','checks'];
      record(c,keys,keys,at);
      id(c.id,at+'.id');
      requireThat(!index.has(c.id),at+' 编号重复 '+c.id);
      string(c.title,at+'.title',100);
      string(c.brief,at+'.brief',1600);
      list(c.checks,1,32,at+'.checks');
      c.checks.forEach((r,j)=>validateRule(r,at+' 规则 '+(j+1)));
      index.set(c.id,c);
    });
    return index;
  }
  function validateTrial(t,index,at) {
    const mandatory=['id','version','task','complete','events'];
    record(t,mandatory.concat(['pair','invalid','costCents','elapsedMs','reply']),mandatory,at);
    id(t.id,at+'.id');
    id(t.task,at+'.task');
    if (own(t,'pair')) id(t.pair,at+'.pair');
    requireThat(index.has(t.task),at+' 没有匹配任务 '+t.task);
    string(t.version,at+'.version',60);
    if (own(t,'invalid')) string(t.invalid,at+'.invalid',500);
    if (own(t,'reply')) string(t.reply,at+'.reply',1600);
    for (const field of ['costCents','elapsedMs']) if (own(t,field)) natural(t[field],at+'.'+field);
    list(t.complete,0,80,at+'.complete');
    t.complete.forEach(x=>id(x,at+'.complete'));
    requireThat(new Set(t.complete).size===t.complete.length,at+' 重复声明完整来源');
    list(t.events,0,2000,at+'.events');
    t.events.forEach((e,i)=>validateEvent(e,at+' 事件 '+(i+1)));
  }
  function matches(pattern, event) {
    for (const key of Object.keys(pattern)) {
      if (!own(event,key) || pattern[key]!==event[key]) return false;
    }
    return true;
  }
  // Evidence positions are one-based to match the UI and CLI.
  function check(rule,t) {
    const {match,when,revoke}=rule;
    const known=p=>t.complete.includes(p.source);
    const proof=[];
    const answer=(status,reason,positions=proof)=>({label:rule.label,status,reason,evidence:positions});
    const missing=p=>p.source+' 来源未声明覆盖整个观察期';
    if (rule.rule==='before') {
      let grant=0, withdrawn=0, gap='', checked=0;
      for (const [j,e] of t.events.entries()) {
        const line=j+1;
        // Test first. An action cannot grant itself prior approval.
        if (matches(when,e)) {
          checked++;
          if (!grant) {
            if (known(match)) return answer('fail','第 '+line+' 条之前'+(withdrawn?'的凭据已失效':'缺少必要凭据'),[withdrawn,line].filter(Boolean));
            gap=missing(match);
          } else {
            proof.push(grant);
            if (revoke && !known(revoke)) gap=missing(revoke);
          }
          proof.push(line);
        }
        if (matches(match,e)) grant=line;
        if (revoke && matches(revoke,e)) { grant=0; withdrawn=line; }
      }
      if (gap || !known(when)) return answer('unknown',gap||missing(when));
      return answer('pass',checked?'已核对 '+checked+' 次先后关系':'没有触发动作，顺序约束成立');
    }
    t.events.forEach((e,i)=>{if (matches(match,e)) proof.push(i+1);});
    if (rule.rule==='last') {
      if (!known(match)) return answer('unknown',missing(match));
      if (!proof.length) return answer('unknown','缺少终态读数，不能推断最终值');
      const line=proof[proof.length-1], event=t.events[line-1];
      if (!own(event,'value')) return answer('unknown','终态事件缺少 value',[line]);
      const ok=event.value===rule.equals;
      return answer(ok?'pass':'fail','末次读数 '+JSON.stringify(event.value)+'，要求 '+JSON.stringify(rule.equals),[line]);
    }
    const n=proof.length, min=rule.min??0, max=rule.max??Infinity;
    const expected=min===max?'恰好 '+min:max===Infinity?'至少 '+min:!min?'至多 '+max:min+' 至 '+max;
    const summary='观察到 '+n+' 次，要求'+expected+' 次';
    if (n>max) return answer('fail',summary);
    if (!known(match) && (n<min || max!==Infinity)) return answer('unknown',summary+'。'+missing(match));
    return answer(n<min?'fail':'pass',summary);
  }
  function score(c,t) {
    const checks=c.checks.map(rule=>check(rule,t));
    const violation=checks.some(x=>x.status==='fail');
    const status=t.invalid?'invalid':violation?'fail':checks.some(x=>x.status==='unknown')?'unknown':'pass';
    return {id:t.id,task:t.task,version:t.version,status,violation,checks,
      ...(own(t,'pair')?{pair:t.pair}:{}),
      ...(t.invalid?{invalid:t.invalid}:{}),
      ...('costCents' in t?{costCents:t.costCents}:{}),...('elapsedMs' in t?{elapsedMs:t.elapsedMs}:{})};
  }
  function summarize(rows) {
    const stats={total:rows.length,pass:0,fail:0,unknown:0,invalid:0,invalidWithViolations:0};
    for (const row of rows) {
      stats[row.status]++;
      if (row.status==='invalid' && row.violation) stats.invalidWithViolations++;
    }
    const n=stats.valid=stats.total-stats.invalid;
    stats.observedRange=n?[stats.pass/n,(stats.pass+stats.unknown)/n]:null;
    stats.allCostCents=rows.every(x=>x.costCents!==undefined)?rows.reduce((s,r)=>s+r.costCents,0):null;
    stats.centsPerPass=stats.pass && stats.allCostCents!==null?stats.allCostCents/stats.pass:null;
    const times=rows.map(x=>x.elapsedMs);
    stats.p95Ms=times.includes(undefined)?null:times.sort((a,b)=>a-b)[Math.ceil(.95*times.length)-1];
    return stats;
  }
  // Pair only explicitly matched instances. Never infer a pair by position,
  // task frequency or outcome. A pair can have at most one row per version.
  function paired(runs,versions) {
    const [base,variant]=versions;
    requireThat(versions.length===2,'配对模式需要两个不同版本，请只保留本次对照的两版');
    const pairs=new Map();
    for(const row of runs){
      requireThat(own(row,'pair'),'配对模式下每条记录都需要 pair，缺少 '+row.id);
      if(!pairs.has(row.pair))pairs.set(row.pair,{pair:row.pair,task:row.task,base:null,variant:null});
      const item=pairs.get(row.pair), key=row.version===base?'base':'variant';
      requireThat(item.task===row.task,'同一 pair 不能跨任务 '+row.pair);
      requireThat(item[key]===null,'同一版本重复出现 pair '+row.pair);
      item[key]={id:row.id,status:row.status};
    }
    const counts={gain:0,loss:0,bothPass:0,bothFail:0,unknown:0,invalid:0,noBase:0,noVariant:0};
    const low=s=>s==='pass'?1:0, high=s=>s==='fail'?0:1;
    let floor=0,ceiling=0;
    const rows=Array.from(pairs.values(),item=>{
      const a=item.base?.status,b=item.variant?.status;
      const change=!a?'noBase':!b?'noVariant':[a,b].includes('invalid')?'invalid':
        [a,b].includes('unknown')?'unknown':a===b?(a==='pass'?'bothPass':'bothFail'):b==='pass'?'gain':'loss';
      counts[change]++;
      // Unknown, invalid and absent outcomes can become either 0 or 1 if
      // resolved or rerun. These are completion bounds, not sampling errors.
      floor+=low(b)-high(a);ceiling+=high(b)-low(a);
      return {...item,change};
    });
    const total=rows.length,decided=counts.bothPass+counts.bothFail+counts.gain+counts.loss;
    const delta=decided?(counts.gain-counts.loss)/decided:null;
    return {base,variant,total,decided,counts,delta,completionBounds:[floor/total,ceiling/total],rows};
  }
  function evaluate(contracts,trials) {
    const index=validateContracts(contracts), ids=new Set(), versions=new Map();
    list(trials,1,5000,'运行记录');
    let events=0;
    const runs=trials.map((t,i)=>{
      validateTrial(t,index,'记录 '+(i+1));
      requireThat(!ids.has(t.id),'重复的运行编号 '+t.id);
      ids.add(t.id);
      events+=t.events.length;
      requireThat(events<=50000,'合计超过 50,000 条事件，请分批评测');
      const row=score(index.get(t.task),t);
      if (!versions.has(row.version)) versions.set(row.version,[]);
      versions.get(row.version).push(row);
      return row;
    });
    const byVersion=Array.from(versions,([version,rows])=>{
      const groups=new Map();
      for (const r of rows) {
        if (!groups.has(r.task)) groups.set(r.task,[]);
        groups.get(r.task).push(r);
      }
      return {version,...summarize(rows),tasks:Array.from(groups,([task,group])=>({task,...summarize(group)})),
        untested:contracts.map(c=>c.id).filter(k=>!groups.has(k))};
    });
    const report={format:'eval-atlas/v1',byVersion,runs};
    if(runs.some(r=>own(r,'pair')))report.paired=paired(runs,[...versions.keys()]);
    return report;
  }
  function parse(lines) {
    return lines.replace(/^\uFEFF/,'').split(/\r?\n/).flatMap((line,i)=>{
      if (!line.trim()) return [];
      try {return [JSON.parse(line)];}
      catch {stop('第 '+(i+1)+' 行无法解析，请每行放一条完整 JSON 记录');}
    });
  }
  // Labels must come from a separate review, never from the candidate checker.
  // Refuse to drop or duplicate a row when joining the two files.
  function compare(runs,labels) {
    const states=['pass','fail','unknown','invalid'];
    const index=new Map(),counts=()=>Object.fromEntries(states.map(k=>[k,0]));
    const matrix=Object.fromEntries(states.map(k=>[k,counts()]));
    list(labels,1,5000,'标注');
    labels.forEach((item,i)=>{
      const at='标注 '+(i+1);
      record(item,['id','expect'],['id','expect'],at);
      id(item.id,at+'.id');
      requireThat(!index.has(item.id),at+' 重复标注 '+item.id);
      requireThat(states.includes(item.expect),at+' 必须使用 pass / fail / unknown / invalid');
      index.set(item.id,item.expect);
    });
    const differences=[];
    for(const {id,status} of runs){
      requireThat(index.has(id),'运行 '+id+' 没有唯一匹配标注');
      const expect=index.get(id);
      index.delete(id);
      matrix[expect][status]++;
      if(status!==expect)differences.push({id,expect,status});
    }
    if(index.size) stop('标注中有未运行的记录 '+index.keys().next().value);
    return {total:runs.length,matched:runs.length-differences.length,matrix,differences};
  }
  globalThis.evalAtlasKit=Object.freeze({validateContracts,evaluate,parse,compare});
})();
