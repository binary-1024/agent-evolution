const models='https://binary-1024.github.io/agent-evolution/ai/';
const agents=new URL('../',models).href;
const modelIntro='本册从人工智能的数学前史读到感知、推理、交流与行动。各领域交叉取材，技术树为每个概念保留一篇正文。监督学习和强化学习按反馈信号区分，深度学习关注表示怎样学来，一个深度网络可以同时出现在多种学习方法里。';
function edition(db){
  const evaluation=db.edition==='evals';
  const homepage=evaluation?agents+'evals/':models;
  const title=evaluation?'Agent 评测演进图谱':'人工智能演进图谱';
  const intro=evaluation?'沿评测技术史追踪对象、维度、内容、方法和难点。验证关心一次运行是否符合约定，用途确认关心约定能否反映人的需要，系统评估还要看许多任务和环境中的表现。案例、契约与实验数据专为教学编写，通过比例不能解释成产品性能。':modelIntro;
  return {evaluation,homepage,url:key=>homepage+'#'+key,title,intro};
}
const dates='年份采用代表论文、版本或发布的公开时间。通用知识和持续演进的实践标为“跨期”。不同版本可能更早或更晚，年份不主张发明优先权。产品细节以发布方在特定配置下的披露为限。';
const forecast='“进展”依据公开资料。“编者判断”说明取舍。“展望”提出 2027 至 2028 年可以检验的条件。数字算例用于教学。';
const sortYear=ns=>ns.slice().sort((a,b)=>a.year-b.year||a.num-b.num);
const outlineYear=(n)=>n.year||'跨期';
const md=value=>String(value).replace(/([\\\[\]*_`|])/g,'\\$1').replaceAll('<','&lt;').replaceAll('>','&gt;');
const li=(s,anchor)=>`[${md(s)}](${anchor})`;
const row=cols=>'| '+cols.join(' | ')+' |';
const anchor=id=>`<a id="${id}"></a>`;

export function markdown(db){
  const {evaluation,homepage,url,title:bookTitle,intro}=edition(db);
  const {N,S,fmt,yearRange,adjacency}=globalThis.modelViews(db);
  const lines=[];
  const add=(...text)=>lines.push(...text,'');
  const title=(level,id,text)=>add(anchor(id),'','#'.repeat(level)+' '+md(text));
  const linkNode=id=>li(N[id].name,'#node-'+id);
  const refs=o=>add('**资料**　'+o.refs.map(k=>li(fmt(S[k].num,3),'#ref-'+k)).join(' · '));
  const analysis=o=>{
    add('**'+md(o.question)+'**');add(md(o.core));add('> **例子**　'+md(o.example));
    add('**进展**　'+md(o.now));add('**编者判断**　'+md(o.view));add('**展望　2027–28**　'+md(o.forecast));refs(o);
  };
  const index=(arr,type)=>add(arr.map(o=>li(o.title,'#'+type+'-'+o.id)).join('　·　'));
  add('# '+bookTitle);
  add(`${evaluation?'Eval':'AI'} Atlas　/　${db.asOf}　·　${db.domains.length} 卷　·　${db.chapters.length} 章　·　${db.nodes.length} 个概念　·　${db.sources.length} 份资料`);
  if(evaluation)add([li('交互图谱',homepage),li('演进简史','#overview'),li('评测技术史','#methods'),li('五个视角','#lenses'),li('演进年表',url('time')),li('技术树','#contents'),li('基准索引','#bench'),li('实践附录','#designs'),li('Agent 演进树',agents),li('人工智能演进图谱',models)].join('　·　'));
  else add(li('交互图谱',homepage)+'　·　'+li('第一次读人工智能','#tour-first-ai')+'　·　'+li('从一个模型到蜂群','#tour-swarm-guide')+'　·　'+li('配套 Agent 演进树',agents));
  add(intro);add(dates);add(forecast);
  title(2,'contents','全书目录');
  if(evaluation)add([li('评测技术简史','#overview'),li('24 条技术史','#methods'),li('五个视角','#lenses'),li('交叉查找技术和基准',url('catalog'))].join('　·　'));
  if(!evaluation)add([li('领域史','#fields'),li('交汇案例','#crossings'),li('把红杯递给我','#cross-cup')].join('　·　'));
  db.domains.forEach(d=>{
    add('**'+li(fmt(d.num)+'　'+d.title,'#volume-'+d.id)+'**　'+md(d.question));
    add(db.chapters.filter(c=>c.domain===d.id).map(c=>li(fmt(c.num)+' '+c.title,'#chapter-'+c.id)).join('　·　'));
  });
  add(['time 年代演进','tour 问题路线','compare 概念对照','lab 动手实验',...(evaluation?['designs 评测设计','release 发布审查','cases 案例判读','bench 基准选读']:['fields 领域史','crossings 交汇案例','lineage 模型谱系']),'map 概念关系','sources 资料索引'].map(s=>s.split(' ')).map(([id,text])=>li(text,'#'+id)).join('　·　'));
  const facets=o=>db.lenses.map(l=>md(l.title)+'　'+o.facets[l.id].map(k=>li(l.terms.find(t=>t.id===k).title,'#term-'+k)).join('、')).join('　/　');
  if(evaluation){
    title(2,'overview','评测技术简史 · 从一个答案到一整套系统');
    add('以下分期按代表文献组织，早期的统计、检索和程序验证提供了方法来源。多类证据至今并用。');
    for(const v of db.overview){
      title(3,v.id,v.period+'　'+v.title+' · '+v.object);
      add(md(v.core));add('**观察什么**　'+md(v.evidence));add('**仍有何难**　'+md(v.limit));
      add(v.points.map(({method,ref})=>li(S[ref].year+' '+db.methods.find(m=>m.id===method).points.find(p=>p.ref===ref).label,'#method-'+method)).join('　·　'));
    }
    title(2,'methods','评测技术演进');
    for(const g of db.sections){
      add('**'+g.title+'**　'+md(g.summary));
      index(db.methods.filter(m=>m.section===g.id),'method');
    }
    for(const m of db.methods){
      title(3,'method-'+m.id,fmt(m.num)+'　'+m.title+' · '+m.shift);
      add(md(m.en)+'　·　'+li('在线对读',url('duet/'+m.id+'/'+m.peer)));analysis(m);
      add(row(['年份','转折','哪些条件改变了','概念','资料']),row(['---','---','---','---','---']),
        ...m.points.map(p=>row([p.year,li(p.label,url('evolution/'+m.id+'/'+p.ref)),md(p.note),linkNode(p.node),li(fmt(S[p.ref].num,3),'#ref-'+p.ref)])));
      add(facets(m));
      add('**相关概念**　'+m.nodes.map(linkNode).join(' · '));
      add('**相关基准**　'+m.bench.map(id=>li(db.benchmarks.find(b=>b.id===id).name,'#bench-'+id)).join(' · '));
      add(li('返回技术演进','#methods')+'　·　'+li('返回总目录','#contents'));
    }
    title(2,'lenses','评测的五个视角');index(db.lenses,'lens');
    add(li('查看视角交叉表',url('matrix/dimension/method')));
    for(const v of db.intersections){
      const line=k=>db.lenses.find(l=>l.id===k).title;
      add('**'+li(line(v.row)+' × '+line(v.column),url('matrix/'+v.row+'/'+v.column))+'　'+md(v.question)+'**');
      add(md(v.example)+'　'+li('相关技术史','#method-'+v.method)+'　·　'+li('查看交集',url('catalog/'+v.x+'.'+v.y)));
    }
    for(const l of db.lenses){
      title(3,'lens-'+l.id,l.title+' · '+l.question);
      add(md(l.core));add('> **τ-bench**　'+md(l.example));add(md(l.limit));index(l.terms,'term');
      for(const t of l.terms){
        title(4,'term-'+t.id,t.title);add(md(t.core));add(md(t.limit));add(t.nodes.map(linkNode).join(' · '));
        for(const [arr,kind] of [[db.methods,'method'],[db.benchmarks,'bench']]){
          const list=arr.filter(o=>o.facets[l.id].includes(t.id));
          if(list.length)add((kind==='method'?'**技术史**　':'**基准**　')+list.map(o=>li(o.title||o.name,'#'+kind+'-'+o.id)).join(' · '));
        }
        add(li('交叉查找',url('catalog/'+t.id))+'　·　'+li('返回五个视角','#lenses'));
      }
    }
  }else{
    title(2,'fields','领域史');index(db.fields,'field');
    for(const f of db.fields){
      title(3,'field-'+f.id,fmt(f.num)+'　'+f.title+' · '+f.en);
      add(f.section+'　·　'+li('双线对读',url('parallel/'+f.id+'/'+f.peer)));analysis(f);
      add(row(['年份','转折','缘由','概念','资料']),row(['---','---','---','---','---']),
        ...f.points.map(p=>row([p.year,md(p.label),md(p.note),linkNode(p.node),li(fmt(S[p.ref].num,3),'#ref-'+p.ref)])));
      add('**领域概念**　'+f.nodes.map(linkNode).join(' · '));
      add(li('返回领域索引','#fields')+'　·　'+li('返回总目录','#contents'));
    }
    title(2,'crossings','交汇案例');index(db.crossings,'cross');
    for(const c of db.crossings){
      title(3,'cross-'+c.id,fmt(c.num)+'　'+c.title);analysis(c);
      add('**核心概念**　'+linkNode(c.focus));
      for(const p of c.parts){
        const f=db.fields.find(f=>f.id===p.field);
        add('**'+md(p.role)+'**　'+li(f.title,'#field-'+p.field)+' · '+linkNode(p.node),'',md(p.note));
      }
      add(li('返回案例索引','#crossings')+'　·　'+li('返回总目录','#contents'));
    }
  }
  for(const d of db.domains){
    title(2,'volume-'+d.id,'卷 '+fmt(d.num)+'　'+d.title+' · '+d.en);
    analysis(d);
    for(const c of db.chapters.filter(c=>c.domain===d.id)){
      title(3,'chapter-'+c.id,fmt(c.num)+'　'+c.title);
      analysis(c);index(c.groups,'part');
      for(const [i,g] of c.groups.entries()){
        title(4,'part-'+g.id,fmt(c.num)+'.'+fmt(i+1)+'　'+g.title);
        analysis(g);
        add(g.nodes.map(linkNode).join('　·　'));
        for(const k of g.nodes){
          const n=N[k];
          title(5,'node-'+n.id,'№ '+fmt(n.num,3)+'　'+n.name);
          add('**'+outlineYear(n)+'**　·　'+md(n.alias)+'　·　'+li('在线阅读',url('node/'+k)));
          add('**'+md(n.question)+'**');add(md(n.core));add('> **例子**　'+md(n.example));
          add('**边界**　'+md(n.limit));refs(n);
          add('**关联**　'+adjacency[k].map(e=>linkNode(e.to)).join(' · '));
          const resources=[...(db.methods||[]).filter(m=>m.nodes.includes(k)).map(m=>li('技术史 · '+m.title,'#method-'+m.id)),
            ...(db.fields||[]).filter(f=>f.nodes.includes(k)).map(f=>li('领域史 · '+f.title,'#field-'+f.id)),
            ...(db.crossings||[]).filter(c=>c.focus===k||c.parts.some(p=>p.node===k)).map(c=>li('交汇 · '+c.title,'#cross-'+c.id)),
            ...db.tours.filter(t=>t.steps.some(s=>s.node===k)).map(t=>li(t.title,'#tour-'+t.id)),
            ...db.comparisons.filter(x=>x.rows.some(r=>r.nodes.includes(k))).map(x=>li(x.title,'#compare-'+x.id)),
            ...db.labs.filter(l=>l.nodes.includes(k)).map(l=>li(l.title,'#lab-'+l.id)),
            ...(db.designs||[]).filter(d=>d.points.some(p=>p.node===k)).map(d=>li('方法史 · '+d.title,'#design-'+d.id)),
            ...(db.cases||[]).filter(c=>c.links.includes(k)).map(c=>li('案例 · '+c.title,'#case-'+c.id)),
            ...(db.benchmarks||[]).filter(b=>b.node===k).map(b=>li('基准 · '+b.name,'#bench-'+b.id)),
            ...db.lineages.flatMap(v=>v.lanes.filter(l=>l.points.some(p=>p.node===k)).map(l=>li('谱系 · '+l.title,'#lane-'+l.id)))];
          if(resources.length)add('**延伸**　'+resources.join(' · '));
          if(n.models)add('**人工智能册**　'+n.models.map(a=>li(a.name,models+'#node/'+a.id)).join(' · '));
          if(n.agents)add('**Agent 册**　'+n.agents.map(a=>li(a.name,agents+'#node/'+a.id)).join(' · '));
        }
      }
      add(li('返回总目录','#contents'));
    }
  }
  title(2,'time','年代演进');
  index(db.eras,'time');
  for(const e of db.eras){
    title(3,'time-'+e.id,yearRange(e)+'　'+e.title);analysis(e);
    const ns=sortYear(db.nodes.filter(n=>n.era===e.id));
    for(const year of new Set(ns.map(n=>n.year))){
      add('**'+(year||'跨期')+'**　'+ns.filter(n=>n.year===year).map(n=>linkNode(n.id)).join(' · '));
    }
  }
  title(2,'tour','问题路线'); index(db.tours,'tour');
  for(const t of db.tours){
    title(3,'tour-'+t.id,t.title);analysis(t);
    add(...t.steps.map(({node,relation,note},i)=>`${i+1}. ${linkNode(node)}　**${md(relation)}**　${md(note)}`));
  }
  title(2,'compare','概念对照');index(db.comparisons,'compare');
  for(const t of db.comparisons){
    title(3,'compare-'+t.id,t.title);analysis(t);
    add(row(t.columns.map(md)),row(t.columns.map(()=>'---')),...t.rows.map(r=>row([md(r.title)+'　'+r.nodes.map(linkNode).join(' · '),...r.values.map(md)])));
  }
  title(2,'lab','动手实验');index(db.labs,'lab');
  for(const l of db.labs){
    title(3,'lab-'+l.id,l.title);
    add('**'+md(l.question)+'**');add(md(l.notes));
    for(const [sample,name] of [[l.initial,'初始'],[l.trial,'对照']]){
      add('**'+name+'条件**　'+sample.inputs.map(([k,v])=>md(k+' '+v)).join('　·　'));
      add('```text',...sample.formula,'```');
      add('**'+name+'结果**　'+sample.metrics.map(([k,v])=>md(k+' '+v)).join('　·　'));
    }
    add('> **对照解读**　'+md(l.observation));
    add('**边界**　'+md(l.limit));
    add([li('在线动手计算',url('lab/'+l.id)),...l.nodes.map(linkNode)].join('　·　'));
  }
  if(evaluation){
    title(2,'practice','先独立判读十二题');
    add('在每道题下写下你的结论和关键证据。四种选择分别是通过、失败、待核、无效。已知违例足以判失败，缺证时保留待核，试验环境未满足起点时标为无效。'+li('在线练习',url('practice')));
    for(const [i,v] of db.practice.entries()){
      const task=db.contracts.find(t=>t.id===v.id),t=db.trials.find(t=>t.id===v.trial),journal=db.journals[v.trial];
      title(3,'practice-'+v.id,fmt(i+1)+'　'+v.title);
      add(md(task.brief));add('> **助手说**　'+md(t.reply));
      if(journal.rows.length)add(...journal.rows.map(([name,action],j)=>(j+1)+'. '+md(name)+'　'+md(action)));
      add(md(journal.coverage));add('我的判断　________　　关键证据　________');
    }
    title(3,'answer-key','判读练习 · 复盘');
    for(const [i,v] of db.practice.entries()){
      const r=db.cases.find(c=>c.id===v.id).items.find(t=>t.id===v.trial);
      add('**'+li(fmt(i+1)+'　'+v.title,'#practice-'+v.id)+'　'+{pass:'通过',fail:'失败',unknown:'待核',invalid:'无效'}[r.expect]+'**　'+md(r.why)+'　'+li('回放记录','#trial-'+v.trial));
    }
    title(2,'designs','十二份评测设计与方法史');index(db.designs,'design');
    add('每份设计沿七处有据可查的转折展开。同一份资料可以从不同场景来读。年份只按所引版本排序，无法由此断言继承关系。');
    for(const d of db.designs){
      title(3,'design-'+d.id,fmt(d.num)+'　'+d.title);
      add(d.section+'　·　'+li('先判后读',url('design/'+d.id))+'　·　'+li('双线对读',url('parallel/'+d.id+'/'+d.peer)));
      analysis(d);
      add('**验收约定**　'+md(db.contracts.find(t=>t.id===d.id).brief));
      add('**怎样做对照**　'+md(d.control)+'　'+li('改规则看误判',url('case/'+d.id+'/audit')));
      add('**两张试卷怎么选**　'+md(d.strategy)+'　'+d.bench.map(id=>li(db.benchmarks.find(b=>b.id===id).name,'#bench-'+id)).join(' × ')+'　'+li('对照基准',url('bench/'+d.bench.join('/'))));
      add('**到现场还要查什么**　'+md(d.follow)+'　'+li(db.labs.find(l=>l.id===d.lab).title,'#lab-'+d.lab));
      add(row(['年份','转折','与场景的关系','概念','资料']),row(Array(5).fill('---')),
        ...d.points.map(p=>row([p.year,li(p.label,url('history/'+d.id+'/'+p.ref)),md(p.note),linkNode(p.node),li(fmt(S[p.ref].num,3),'#ref-'+p.ref)])));
      add(li('第一册 · '+d.agentTitle,agents+'#case/'+d.agent)+'　'+md(d.agentNote));
      add(li('第二册 · '+d.aiTitle,models+'#'+d.model)+'　'+md(d.aiNote));
      add([li('查教学记录','#case-'+d.id),li('返回设计目录','#designs')].join('　·　'));
    }
    title(2,'release','对照两版，审查一次发布');
    add('先列应跑的实例与版本，再核对实际到达的记录。候选版的必过项失败，确认退化数超限，或即便补齐也达不到本组最低通过率，任一成立就暂停。其余未决项仍要补查。可送审只表示满足这份回归计划的条件。');
    add('以下是虚构记录的三次演练。修订版 B2、补证与重跑一起改变了数据，跨阶段的分差不能当作修复的因果效应。');
    const pct=n=>Number((100*n).toFixed(2)),decisions={blocked:'暂停发布',incomplete:'等待补证',review:'可送审'};
    for(const s of db.scenarios){
      const {paired:p,gate}=s;
      title(3,'stage-'+s.id,s.title+'　/　'+decisions[gate.status]);
      add(md(s.note)+'　'+li('逐条审查',url('work/'+s.id)));
      add(`排程含 ${p.total} 组，${p.decided} 组两边可判。按 ${p.variant} 减 ${p.base} 计算，通过率相差 ${pct(p.delta)} 个百分点。保留已判结果，补齐后的差值范围为 ${p.completionBounds.map(pct).join(' 到 ')} 个百分点。`);
      add(row(['切片','通过 / 计划','最低要求','退化 / 允许','必过失败','待查','结论']),row(Array(7).fill('---')),
        ...gate.slices.map(x=>row([x.title,x.passed+' / '+x.total,x.minPassPct+'%',x.losses.length+' / '+x.maxLosses,x.criticalFailures.join('、')||'—',x.open.join('、')||'—',decisions[x.status]])));
    }
    add('第一次核对时，P02 重复退款，P05 重复发信。两边都能判的 10 组从 4 组通过变成 7 组通过，仍须暂停。P15 和 P16 两版都没留下记录，只有对照排程才看得见。最后一轮 P06 两版均失败，交付组通过 3/4，恰好达到教学门槛，仍须人工复核。');
    add([li('查看全部配对','#pairs'),li('用独立标注复核判定器',url('work/audit')),li('返回总目录','#contents')].join('　·　'));
    title(2,'cases','案例判读');index(db.cases,'case');
    add('通过只表示列出的条件满足。失败有可定位的违例。证据不足需补充采集。环境无效需修好试验台重跑。记录按发生顺序排列，金额以分计。');
    const verdict={pass:'通过',fail:'失败',unknown:'证据不足',invalid:'环境无效'};
    const paired=db.pairedExample;
    const transition={gain:'改善',loss:'退化',bothPass:'均通过',bothFail:'均失败',noBase:'缺基线',noVariant:'缺对照',unknown:'待核',invalid:'环境无效'};
    title(3,'pairs','逐对比较两版');
    add('固定教学样本，按任务实例配对。缺一侧时保留可见的一侧。'+li('查看两版证据',url('work/pairs')));
    const side=r=>r?md(r.id)+' · '+verdict[r.status]:'无记录';
    add(row(['组','任务','基线 '+paired.base,'对照 '+paired.variant,'变化']),row(Array(5).fill('---')),
      ...paired.rows.map(p=>row([md(p.pair),li(db.cases.find(c=>c.id===p.task).title,'#case-'+p.task),side(p.base),side(p.variant),transition[p.change]])));
    const {gain,loss}=paired.counts;
    add(`两边都能判定的 ${paired.decided} 组里，改善 ${gain} 组，退化 ${loss} 组。净差 = (${gain} − ${loss}) / ${paired.decided} = ${paired.delta*100} 个百分点。`);
    add(`若保留已判项，把每个缺失结果分别按成功或失败补齐，${paired.total} 组的差值范围为 ${paired.completionBounds.map(v=>v*100).join(' 到 ')} 个百分点。此处只看缺失结果的影响，未计抽样不确定性。`);
    for(const c of db.cases){
      const task=db.contracts.find(x=>x.id===c.id);
      title(3,'case-'+c.id,c.title);
      add('**'+md(c.question)+'**');add(md(task.brief)+'　'+li('评测设计与方法史','#design-'+c.id));
      add(li('判定器体检',url('case/'+c.id+'/audit'))+'　·　**'+md(c.audit.preset)+'**　'+md(c.audit.reason));
      add('**检查项**　'+task.checks.map(r=>md(r.label)).join(' · '));
      add('> '+md(c.lesson));add(c.links.map(linkNode).join(' · '));
      for(const item of c.items){
        const t=db.trials.find(x=>x.id===item.id);
        title(4,'trial-'+t.id,item.name+' · '+verdict[item.expect]);
        if(t.reply)add('**答复**　'+md(t.reply));
        if(t.invalid)add('**无效原因**　'+md(t.invalid));
        add('**声明完整的来源**　'+(t.complete.map(md).join(' · ')||'无'));
        if(t.observedMs!=null)add('**观察至**　'+t.observedMs+' ms。时刻与观察终点采用同一毫秒时钟。');
        if(t.events.length)add(row(['顺序','时刻 ms','来源','动作','对象','执行者','值']),row(Array(7).fill('---')),
          ...t.events.map((e,i)=>row([i+1,e.atMs??'—',e.source,e.action,e.target,e.by??'—',e.value??'—'].map(md))));
        add(md(item.why)+'　'+li('逐步回看',url('case/'+c.id+'/'+t.id)));
      }
    }
    title(2,'bench','基准选读');
    add('按任务和验收证据阅读独立条目。年份取代表版本。比较结果时，先对齐题集、预算、工具权限与评审方式。');
    for(const category of new Set(db.benchmarks.map(o=>o.category))){
      add('### '+md(category));
      for(const b of db.benchmarks.filter(v=>v.category===category)){
        title(4,'bench-'+b.id,b.name);
        add([b.year||'持续维护',...b.kinds,linkNode(b.node),li('资料 '+fmt(S[b.ref].num,3),'#ref-'+b.ref)].join('　·　'));
        add(facets(b));add('**测什么**　'+md(b.unit));add('**凭什么判**　'+md(b.oracle));add('**留有盲点**　'+md(b.limit));
      }
    }
  }else{
    title(2,'lineage','模型谱系');
    add('每条线围绕一组可比较的问题或一个系列组织。年份取自代表资料，同一条线不能据以推断权重的继承关系。点击正文回看概念，点击编号查阅出处。');
    index(db.lineages,'lineage');
    for(const v of db.lineages){
      title(3,'lineage-'+v.id,v.title);analysis(v);index(v.lanes,'lane');
      for(const l of v.lanes){
        title(4,'lane-'+l.id,l.title);
        add('**'+md(l.question)+'**');
        add(row(['年份','工作或版本','技术变化','正文','资料']),row(Array(5).fill('---')),
          ...l.points.map(p=>row([p.year,li(p.name,url('lineage/'+v.id+'/'+p.ref)),md(p.note),linkNode(p.node),li(fmt(S[p.ref].num,3),'#ref-'+p.ref)])));
      }
      add(li('返回模型谱系','#lineage')+'　·　'+li('返回总目录','#contents'));
    }
  }
  title(2,'map','概念关系');
  add('每条关系只列一次，可以沿两端双向查阅。连线可能表示应用、对照或共用机制，不能直接用来判断年代和因果。');
  for(const c of db.chapters){
    title(3,'map-'+c.id,fmt(c.num)+'　'+c.title);
    const edges=db.links.filter(l=>N[l.start].chapter===c.id).sort((a,b)=>N[a.start].num-N[b.start].num);
    for(const l of edges)add(`${linkNode(l.start)}　**${md(l.relation)}**　${linkNode(l.end)}`,'',md(l.note));
  }
  title(2,'sources','资料索引');
  for(const s of db.sources)add(anchor('ref-'+s.id)+' **'+fmt(s.num,3)+'**　'+li(s.title,'<'+s.url+'>')+'　·　'+[s.year,s.kind,new URL(s.url).hostname].filter(Boolean).join(' · '));
  add(li('返回总目录','#contents'));
  return lines.join('\n');
}
export function opml(db,mode='tree'){
  const {N,C,S,G,D,escape,fmt,yearRange}=globalThis.modelViews(db);
  const {evaluation,homepage,url,title:bookTitle,intro}=edition(db);
  const labels={tree:'技术树',timeline:'年代树',fields:'领域树',methods:'技术演进与五个视角',designs:'场景方法树'};
  const title=bookTitle+' · '+labels[mode];
  const source=o=>o.refs.map(id=>{
    const s=S[id];
    return fmt(s.num,3)+'　'+s.title+(s.year?' ('+s.year+')':'')+'\n'+s.url;
  }).join('\n');
  const note=o=>[o.question,o.core,'举例　'+o.example,...(o.now?['进展　'+o.now,'编者判断　'+o.view,'展望 2027–28　'+o.forecast]:['边界　'+o.limit]),source(o)].join('\n\n');
  const attr=s=>escape(s).replaceAll('\n','&#10;');
  const outline=(text,id,href,notes,children=[])=>({text,id,href,notes,children});
  const leaf=n=>outline(`${fmt(n.num,3)}　${n.name} · ${outlineYear(n)}`,'node-'+n.id,url('node/'+n.id),
    [n.alias,D[n.domain].title+' / '+C[n.chapter].title+' / '+G[n.group].title,note(n)].join('\n\n'));
  const tree=()=>db.domains.map(d=>outline(fmt(d.num)+'　'+d.title,'volume-'+d.id,url('tree/'+d.id),note(d),
    db.chapters.filter(c=>c.domain===d.id).map(c=>outline(fmt(c.num)+'　'+c.title,'chapter-'+c.id,url('tree/'+c.id),note(c),
      c.groups.map(g=>outline(g.title,'part-'+g.id,(evaluation?homepage:agents+'models/')+'read/'+c.id+'.html#part-'+g.id,note(g),g.nodes.map(id=>leaf(N[id]))))
    ))
  ));
  const time=()=>db.eras.map(e=>{
    const ns=sortYear(db.nodes.filter(n=>n.era===e.id));
    const sections=e.from?[...new Set(ns.map(n=>n.year))].map(y=>[String(y),ns.filter(n=>n.year===y)]):db.domains.map(d=>[d.title,ns.filter(n=>n.domain===d.id)]).filter(([,v])=>v.length);
    return outline(yearRange(e)+'　'+e.title,'time-'+e.id,url('time/'+e.id),note(e),
      sections.map(([k,items],i)=>outline(k,'bin-'+e.id+'-'+i,url('time/'+e.id),items.length+' 个概念',items.map(leaf))));
  });
  // A concept can occur in several fields. Its stable technical id remains in
  // the URL, while the outline id also identifies this occurrence in the tree.
  const fieldTree=()=>[...new Set(db.fields.map(f=>f.section))].map((section,i)=>{
    const fields=db.fields.filter(f=>f.section===section);
    return outline(fmt(i+1)+'　'+section,'section-'+(i+1),url('field'),fields.map(f=>f.question).join('\n'),
      fields.map(f=>{
        const id=f.id,scope=new Set(f.nodes);
        const points=f.points.map(p=>outline(p.year+'　'+p.label,'turn-'+id+'-'+p.node,url('field/'+id+'/'+p.node),
          [p.note,'概念　'+N[p.node].name,url('node/'+p.node),source({refs:[p.ref]})].join('\n\n')));
        const chapters=db.chapters.flatMap(c=>{
          const nodes=c.groups.flatMap(g=>g.nodes).filter(k=>scope.has(k));
          if(!nodes.length)return [];
          const items=nodes.map(k=>({...leaf(N[k]),id:'field-node-'+id+'-'+k}));
          return [outline(fmt(c.num)+'　'+c.title,'field-chapter-'+id+'-'+c.id,url('tree/'+c.id),c.question,items)];
        });
        const stories=db.crossings.filter(c=>c.parts.some(p=>p.field===id)).map(c=>'交汇案例　'+c.title+'\n'+url('cross/'+c.id));
        return outline(fmt(f.num)+'　'+f.title,'field-'+id,url('field/'+id),[f.en,note(f),...stories].join('\n\n'),[
          outline('沿文献年份读转折　'+points.length+' 站','turns-'+id,url('field/'+id),'选读代表性工作，具体思想可能更早。',points),
          outline('按技术章节查概念　'+scope.size+' 篇','catalog-'+id,url('field/'+id),'同一篇短文可由不同领域进入，概念编号保持不变。',chapters)
        ]);
      }));
  });
  const designTree=()=>[...new Set(db.designs.map(d=>d.section))].map((section,i)=>{
    const list=db.designs.filter(d=>d.section===section);
    return outline(fmt(i+1)+'　'+section,'section-'+(i+1),url('design'),list.map(d=>d.question).join('\n'),list.map(d=>{
      const id=d.id,task=db.contracts.find(t=>t.id===id),c=db.cases.find(t=>t.id===id);
      const points=d.points.map(p=>outline(p.year+'　'+p.label,'turn-'+id+'-'+p.ref,url('history/'+id+'/'+p.ref),
        [p.note,'概念　'+N[p.node].name,url('node/'+p.node),source({refs:[p.ref]})].join('\n\n')));
      const rows=c.items.map((v,j)=>{
        const t=db.trials.find(t=>t.id===v.id);
        return outline(fmt(j+1)+'　'+v.name,'trial-'+t.id,url('case/'+id+'/'+t.id),
          [v.expect+'　'+v.why,JSON.stringify(t,null,2)].join('\n\n'));
      });
      const guide=[note(d),'验收约定　'+task.brief,'对照　'+d.control,'选题　'+d.strategy,url('bench/'+d.bench.join('/')),
        '现场　'+d.follow,url('lab/'+d.lab),d.agentNote,agents+'#case/'+d.agent,d.aiNote,models+'#'+d.model];
      return outline(fmt(d.num)+'　'+d.title,'design-'+id,url('design/'+id),guide.join('\n\n'),[
        outline('沿年份读方法史','history-'+id,url('history/'+id),d.question,points),
        outline('逐次核对证据','case-'+id,url('case/'+id),c.lesson,rows),
        outline('判定器体检','audit-'+id,url('case/'+id+'/audit'),c.audit.preset+'　'+c.audit.reason)
      ]);
    }));
  });
  const methodTree=()=>{
    const facetText=o=>db.lenses.map(l=>l.title+'　'+o.facets[l.id].map(k=>l.terms.find(t=>t.id===k).title).join('、')).join('\n');
    return [
      outline('评测技术简史','overview',url('overview'),intro,db.overview.map(v=>
        outline(v.period+'　'+v.title,v.id,url('overview/'+v.id),[v.object,v.core,v.evidence,v.limit,source({refs:v.points.map(p=>p.ref)})].join('\n\n')))),
      ...db.sections.map(g=>outline(g.title,'section-'+g.id,url('evolution'),g.summary,db.methods.filter(m=>m.section===g.id).map(m=>{
        const events=m.points.map(p=>outline(p.year+'　'+p.label,'event-'+m.id+'-'+p.ref,url('evolution/'+m.id+'/'+p.ref),
          [p.note,N[p.node].name,url('node/'+p.node),source({refs:[p.ref]})].join('\n\n')));
        const articles=m.nodes.map(k=>({...leaf(N[k]),id:'essay-'+m.id+'-'+k}));
        return outline(fmt(m.num)+'　'+m.title,'method-'+m.id,url('evolution/'+m.id),[m.en,m.shift,note(m),facetText(m)].join('\n\n'),[
          outline('逐年转折','years-'+m.id,url('evolution/'+m.id),m.question,events),
          outline('概念短文','articles-'+m.id,url('evolution/'+m.id),m.shift,articles)
        ]);
      }))),
      outline('五个视角','lenses',url('lens'),intro,db.lenses.map(l=>outline(l.title,'lens-'+l.id,url('lens/'+l.id),
        [l.question,l.core,l.example,l.limit].join('\n\n'),l.terms.map(t=>outline(t.title,'term-'+t.id,url('lens/'+l.id+'/'+t.id),
          [t.core,t.limit,...t.nodes.map(k=>N[k].name+'　'+url('node/'+k)),url('catalog/'+t.id)].join('\n\n')))))),
      outline('视角交叉表','intersections',url('matrix/dimension/method'),'两项标签同时出现的技术史与基准。',db.intersections.map(v=>
        outline(v.question,'matrix-'+v.row+'-'+v.column,url('matrix/'+v.row+'/'+v.column),
          [v.example,url('evolution/'+v.method),url('catalog/'+v.x+'.'+v.y)].join('\n\n')))),
      outline('基准索引','benchmarks',url('bench'),'按五个视角归类，难点为解读时要核查的局限。',db.benchmarks.map(b=>
        outline(b.name,'bench-'+b.id,url('bench/'+b.id),[b.unit,b.oracle,b.limit,facetText(b),source({refs:[b.ref]})].join('\n\n'))))
    ];
  };
  function xml(item,level){
    const pad='  '.repeat(level);
    const open=pad+`<outline text="${attr(item.text)}" id="${item.id}" type="link" url="${attr(item.href)}" _note="${attr(item.notes)}"`;
    return item.children.length?open+'>\n'+item.children.map(c=>xml(c,level+1)).join('\n')+'\n'+pad+'</outline>':open+'/>';
  }
  const root=outline(title,evaluation?'eval-atlas':'ai-atlas',homepage,[db.asOf,intro,dates,forecast].join('\n\n'),{tree,timeline:time,fields:fieldTree,designs:designTree,methods:methodTree}[mode]());
  return `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head><title>${title}</title><dateModified>${new Date(db.asOf+'T00:00:00Z').toUTCString()}</dateModified></head>
  <body>
${xml(root,2)}
  </body>
</opml>
`;
}
