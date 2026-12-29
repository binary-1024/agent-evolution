/* This UI is a local reader of the documented evidence format. Never send trial
 * contents to a model, persist them, or interpolate unescaped text into HTML. */
globalThis.makeWorkbench=(db,ui,offline)=>{
  const {fmt,escape:h,saveLink,icon,tags,N}=ui, kit=globalThis.evalAtlasKit;
  const fixtures=new Map(db.trials.map(t=>[t.id,t]));
  const tasks=new Map(db.contracts.map(c=>[c.id,c]));
  const label={pass:'通过',fail:'失败',unknown:'待核',invalid:'无效'};
  const names=db.names;
  const journal=t=>{
    const {rows,coverage}=db.journals[t.id];
    return `<ol class="proof-log">${rows.map(([source,action],i)=>`<li><small>${fmt(i+1)}</small><b>${h(source)}</b><span>${h(action)}</span></li>`).join('')}</ol>
      <p class="capture">${h(coverage)}</p>`;
  };
  const chip=s=>`<b class="status s-${s}">${label[s]}</b>`;
  const heading=(no,title,question,action=saveLink(''))=>`<div class="heading"><div><div class="kicker">${no}</div><h2>${h(title)}</h2><p>${h(question)}</p></div>${action}</div>`;
  const ruleList=(row,interactive=false)=>`<ol class="checks">${row.checks.map((r,i)=>`<li>${chip(r.status)}<div><b>${h(r.label)}</b><p>${h(r.reason)}</p>${r.evidence.length?(interactive?`<button type="button" data-proof="${i}" aria-pressed="false">证据 ${r.evidence.map(v=>'№'+fmt(v)).join(' · ')} ↖</button>`:`<small>证据 ${r.evidence.slice(0,12).map(v=>'№'+fmt(v)).join(' · ')}${r.evidence.length>12?' …':''}</small>`):''}</div></li>`).join('')}</ol>`;
  const rail=(current)=>`<aside class="rail"><div class="rail-inner"><h2>案例判读</h2><nav>${db.cases.map((c,i)=>`<a class="rail-link" href="#case/${c.id}" ${c===current?'aria-current="page"':''}><b>${fmt(i+1)}</b><span>${tasks.get(c.id).title}</span><small>${c.items.length}</small></a>`).join('')}<a href="#work" class="rail-link last" ${!current?'aria-current="page"':''}>${icon('lab',16)}<span>本地评测工作台</span></a></nav><p class="rail-foot">数据为教学样本。判定器逐项核对结构化证据，无需模型或账户。</p></div></aside>`;
  const selection=(id,key)=>{
    const c=db.cases.find(x=>x.id===id)||db.cases[0],task=tasks.get(c.id);
    const story=c.items.find(x=>x.id===key)||c.items[0];
    return {c,task,story,t:fixtures.get(story.id)};
  };
  const storyLinks=(c,selected)=>`<nav class="samples" aria-label="切换执行记录">${c.items.map(s=>`<a href="#case/${c.id}/${s.id}" ${s.id===selected?'aria-current="page"':''}>${s.name}</a>`).join('')}<a href="#case/${c.id}/audit" class="audit-link" ${selected==='audit'?'aria-current="page"':''}>判定器体检 ${icon('lab',14)}</a></nav>`;
  function review(task,c){
    const next=db.cases[(db.cases.indexOf(c)+1)%db.cases.length];
    const {preset,enabled,reason,extra}=c.audit;
    const options=task.checks.concat(extra||[]);
    const body=heading('案例 '+fmt(db.cases.indexOf(c)+1)+'　/　判定器体检',task.title,'保持任务、样本和预先标注不变，只改验收规则。哪些错误会逃过检查？哪些好答案会被拒绝？')+
      `<section class="instruction"><h3>验收约定</h3><p>${h(task.brief)}</p></section>
      ${storyLinks(c,'audit')}
      <div class="observation audit-grid">
        <div>
          <div class="pane-title"><h3>选用规则</h3><small id="audit-count"></small></div>
          <div class="audit-controls"><button data-preset class="inline">${h(preset)}</button><button data-full class="inline">恢复原规则</button></div>
          <fieldset class="audit-options"><legend>至少保留一项</legend>${options.map((r,i)=>`<label><input type="checkbox" value="${i}" ${enabled.includes(i)?'checked':''}><span>${h(r.label)}</span><small>${r.rule}</small></label>`).join('')}</fieldset>
        </div>
        <div>
          <div class="pane-title"><h3>对照标注</h3><span id="audit-score" role="status"></span></div>
          <table class="audit-table"><thead><tr><th>回看原记录</th><th>预期</th><th>新判定</th></tr></thead><tbody></tbody></table>
          <p id="audit-summary" aria-live="polite"></p>
        </div>
      </div>
      <div id="analysis-note"><b>${h(preset)}</b><p>${h(reason)}</p></div>
      <nav class="case-actions"><button class="button" id="export-altered">导出当前契约 ${icon('download',14)}</button><a class="inline" href="#case/${c.id}">回看逐项证据 ${icon('arrow',15)}</a></nav>
      <details class="code-details"><summary>从原规则中逐项移除，哪些会改变判定？</summary>
        <div class="prose"><p>每次只删一项，其他规则保持原样。点击一项查看变化。零变化可能源于样本缺口，也可能是其他检查同时拦住了问题。还要设计能单独触发它的反例。</p></div>
        <div id="audit-drop"></div>
      </details>
      <div class="prose guidance"><h3>规则全对，验证就结束了吗？</h3><p>这里的标注来自教学案例。即使全部一致，也只覆盖给定样本。用真实系统时，请让独立人员复核留出记录，对误放、误拒和缺证分别追查。无效试验也要单列。</p>
        ${tags(['controls','mutation','equivalent-mutant','independent','vacuity','meta-eval','confusion'].map(k=>N[k]))}</div>
      <nav class="pager"><a href="#tour/audit-judge">${icon('back')}如何评测裁判</a><a href="#case/${next.id}/audit">下一例　${h(next.title)}${icon('right')}</a></nav>`;
    return [rail(c),body,'判定器体检 · '+task.title];
  }
  function mountReview(root,task,c){
    const q=s=>root.querySelector(s);
    const inputs=[...root.querySelectorAll('.audit-options input')];
    const {enabled,extra}=c.audit;
    const options=task.checks.concat(extra||[]);
    const labels=c.items.map(({id,expect})=>({id,expect}));
    const trials=c.items.map(item=>fixtures.get(item.id));
    function test(checks){
      const candidate={...task,checks};
      const {runs}=kit.evaluate([candidate],trials);
      return {candidate,runs,...kit.compare(runs,labels)};
    }
    const full=task.checks.map((_,i)=>i);
    function select(ids){inputs.forEach((b,i)=>{b.checked=ids.includes(i);});update();}
    function update(){
      const selected=options.filter((r,i)=>inputs[i].checked);
      const {candidate,runs,matched,matrix:m,differences}=test(selected);
      inputs.forEach(b=>b.disabled=selected.length===1&&b.checked);
      q('[data-preset]').setAttribute('aria-pressed',String(inputs.every((b,i)=>b.checked===enabled.includes(i))));
      q('[data-full]').setAttribute('aria-pressed',String(inputs.every((b,i)=>b.checked===full.includes(i))));
      q('#audit-count').textContent=selected.length+' / '+options.length;
      q('#audit-score').textContent='一致 '+matched+' / '+runs.length;
      q('.audit-table tbody').innerHTML=c.items.map(({id,expect,name},i)=>`<tr ${runs[i].status!==expect?'class="changed"':''}><th scope="row"><a href="#case/${c.id}/${id}">${h(name)} ↗</a></th><td>${chip(expect)}</td><td>${chip(runs[i].status)}</td></tr>`).join('');
      q('#audit-summary').textContent=differences.length?`${m.fail.pass} 条失败被放过，${m.pass.fail} 条通过被误拒，${m.unknown.pass} 条待核被放过。差异共 ${differences.length} 条。`:'与这一组标注全部一致。继续检查没有覆盖的情况。';
      q('#export-altered').onclick=()=>localFile(JSON.stringify([candidate],null,2)+'\n','contracts-'+task.id+'.json','application/json');
    }
    q('#audit-drop').innerHTML=task.checks.map((r,i)=>{
      const {differences}=test(task.checks.filter((_,j)=>j!==i));
      return `<button data-drop="${i}" type="button"><span>移除「${h(r.label)}」</span><b>${differences.length} 条变化 ${icon('arrow',14)}</b></button>`;
    }).join('');
    root.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{
      select(full.filter(i=>i!==+b.dataset.drop));
      q('.audit-grid').scrollIntoView({block:'start'});
    });
    q('[data-full]').onclick=()=>select(full);
    q('[data-preset]').onclick=()=>select(enabled);
    inputs.forEach(b=>b.onchange=update);
    update();
  }
  function readCase(id,key){
    const {c,task,story,t}=selection(id,key), count=t.events.length;
    if(key==='audit')return review(task,c);
    const next=db.cases[(db.cases.indexOf(c)+1)%db.cases.length];
    const body=heading('案例 '+fmt(db.cases.indexOf(c)+1)+'　/　教学记录',task.title,c.question)+
      `<section class="instruction"><h3>验收约定</h3><p>${h(task.brief)}</p></section>
      ${storyLinks(c,story.id)}
      <div class="statement"><span>助手回复</span><p>“${h(t.reply)}”</p></div>
      <div class="observation"><div class="log">
        <div class="pane-title"><h3>执行记录</h3><small id="step-label"></small></div>
        ${count?`<div class="scrub"><button data-step-by="-1" aria-label="前一步">${icon('left')}</button><input type="range" min="0" max="${count}" value="${count}" aria-label="观察到第几条"><button data-step-by="1" aria-label="后一步">${icon('right')}</button><button class="inline" data-end>看完</button></div>
        <ol class="events">${t.events.map((e,i)=>`<li data-event="${i+1}"><button data-until="${i+1}" type="button"><small>${fmt(i+1)}</small><b>${names[e.source]}</b><span>${h(db.journals[t.id].rows[i][1])}</span></button></li>`).join('')}</ol>
        <fieldset class="channel-list"><legend>来源完整性</legend><p>${t.observedMs==null?'':'观察至 '+t.observedMs+' ms。'}取消勾选，试试缺少全量证明会怎样。</p>${c.channels.map(s=>`<label><input type="checkbox" value="${s}" ${t.complete.includes(s)?'checked':'disabled'}>${names[s]}</label>`).join('')}</fieldset>`:`<p>初始化失败，未产生业务事件。</p>`}
        <button data-restore class="button" type="button">还原这条记录</button>
      </div>
      <div class="ruling"><div class="pane-title"><h3>逐项判断</h3><span id="result" role="status"></span></div><div id="rules"></div></div></div>
      <div id="analysis-note" aria-live="polite"></div>
      <nav class="case-actions"><a class="primary" href="#work/${t.id}">编辑这条记录 ${icon('arrow',16)}</a>
      <a class="inline" href="#case/${c.id}/audit">改规则，看误判 ${icon('lab',15)}</a><a class="inline" href="#work">批量评测 ${icon('arrow',15)}</a></nav>
      <details class="code-details"><summary>查看原始任务与记录</summary><pre>${h(JSON.stringify(task,null,2))}</pre><pre>${h(JSON.stringify(t,null,2))}</pre></details>
      <div class="prose guidance"><h3>从这道题带走什么</h3><p>${c.lesson}</p>${tags(c.links.map(k=>N[k]))}</div>
      <nav class="pager"><a href="#tree">${icon('back')}全景索引</a><a href="#case/${next.id}">下一例　${tasks.get(next.id).title}${icon('right')}</a></nav>`;
    return [rail(c),body,task.title+' · '+story.name];
  }
  function mountCase(root,id,key){
    const {task,c,story,t}=selection(id,key);
    if(key==='audit')return mountReview(root,task,c);
    const q=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
    const slider=q('.scrub input'), boxes=all('.channel-list input'),n=t.events.length;
    const highlight=positions=>all('[data-event]').forEach(li=>{
      li.classList.toggle('linked',!!positions?.includes(+li.dataset.event));
      li.classList.toggle('unlinked',positions?.length>0&&!positions.includes(+li.dataset.event));
    });
    function update(){
      const step=slider?.valueAsNumber??0;
      // A prefix cannot certify absence. No channel is complete until the observation window closes.
      const complete=step===n?boxes.filter(x=>x.checked).map(x=>x.value):[];
      const altered=step!==n||complete.length!==t.complete.length;
      const partial={...t,complete,events:t.events.slice(0,step)};
      if(step<n && t.observedMs!=null)partial.observedMs=partial.events.at(-1)?.atMs??0;
      const run=kit.evaluate([task],[partial]).runs[0];
      highlight([]);
      q('#step-label').textContent=step+' / '+n;
      if(slider){
        slider.setAttribute('aria-valuetext','已见 '+step+' 条，共 '+n+' 条');
        q('[data-step-by="-1"]').disabled=step===0;
        q('[data-step-by="1"]').disabled=q('[data-end]').disabled=step===n;
        q('.channel-list').disabled=step!==n;
        all('[data-event]').forEach(li=>{
          li.classList.toggle('unseen',+li.dataset.event>step);
          li.querySelector('button').setAttribute('aria-pressed',String(+li.dataset.event===step));
        });
      }
      q('#result').innerHTML=chip(run.status);
      q('#rules').innerHTML=ruleList(run,true);
      q('#analysis-note').innerHTML=`<b>${!altered?'判读':'条件已改变'}</b><p>${!altered?story.why:step!==n?'当前只判到第 '+step+' 条。窗口尚未关闭，记录可以证明已经发生的事，却无法排除接下来的动作。':'取消完整性声明会影响需要证明“仅有”或“没有”的检查。可靠的反例依然成立。'}</p>`;
      for(const b of all('[data-proof]'))b.addEventListener('click',()=>{
        const on=b.getAttribute('aria-pressed')!=='true';
        all('[data-proof]').forEach(x=>x.setAttribute('aria-pressed',String(x===b&&on)));
        const positions=on?run.checks[+b.dataset.proof].evidence:[];
        highlight(positions);
        if (on && innerWidth<760) q('.events .linked')?.scrollIntoView({block:'center'});
      });
      q('[data-restore]').disabled=!altered;
      // When the evidence is changed, offer exactly that input in the editor.
      q('.case-actions .primary').onclick=()=>{
        handoff={id:t.id,task,trial:partial};
      };
    }
    function seek(i){if (slider) {slider.value=i;update();}}
    all('[data-until]').forEach(b=>b.addEventListener('click',()=>seek(b.dataset.until)));
    all('[data-step-by]').forEach(b=>b.addEventListener('click',()=>seek(slider.valueAsNumber+Number(b.dataset.stepBy))));
    q('[data-end]')?.addEventListener('click',()=>seek(n));
    q('[data-restore]').addEventListener('click',()=>{boxes.forEach(x=>x.checked=t.complete.includes(x.value));seek(n);});
    slider?.addEventListener('input',update);
    boxes.forEach(x=>x.addEventListener('change',update));
    update();
  }
  let handoff=null, draft=null;
  const MAX=8*1024*1024;
  function localFile(data,filename,type){
    const u=URL.createObjectURL(new Blob([data],{type}));
    const el=document.createElement('a');
    el.download=filename;
    el.href=u;
    document.body.append(el);
    el.click();
    el.remove();
    setTimeout(()=>URL.revokeObjectURL(u),1000);
  }
  const pct=n=>(n*100).toFixed(1).replace(/\.0$/,'')+'%';
  const range=r=>!r?'无有效记录':r[0]===r[1]?pct(r[0]):pct(r[0])+' – '+pct(r[1]);
  const changes={gain:'改善',loss:'退化',bothPass:'均通过',bothFail:'均失败',unknown:'待核',invalid:'环境无效',noBase:'缺基线',noVariant:'缺对照',neither:'两版缺跑'};
  const pp=n=>n===null?'未定义':(n>0?'+':'')+Number((100*n).toFixed(2))+' 个百分点';
  function mountPairs(box,{paired:p,runs,gate},trials){
    const {counts:c,total,decided,completionBounds:[lo,hi]}=p;

    const rate=n=>decided?pct(n/decided):'未定义';
    const deltaNote=p.delta===0?
      `两版通过率均为 ${rate(c.bothPass+c.loss)}，${c.gain+c.loss?'但有 '+(c.gain+c.loss)+' 组结论相反。':'逐组结论也相同。'}`:
      `通过率从 ${rate(c.bothPass+c.loss)} 变为 ${rate(c.bothPass+c.gain)}，相差 <b>${pp(p.delta)}</b>。`;
    const matrix=(name,n,klass,filter)=>`<button type="button" data-change="${filter}" class="${klass}" aria-pressed="false"><span>${name}</span><b>${n}</b></button>`;
    const state=t=>t?chip(t.status):'<span class="missing">无记录</span>';
    const byId=new Map(runs.map(r=>[r.id,r]));
    const evidence=new Map(trials.map(r=>[r.id,r]));
    const open=(row,version)=>`<div><h4>${h(version)}　·　${row?h(row.id):'没有记录'}</h4>${row?`<details class="raw-event"><summary>本地原始事件</summary><pre>${h(JSON.stringify(evidence.get(row.id),null,2))}</pre></details>`+ruleList(byId.get(row.id)):''}</div>`;
    box.innerHTML=`<div class="report-nav"><h3>逐对比较</h3><small>对照减基线　/　${total} 组</small></div>
      <p class="pair-title">基线　<b>${h(p.base)}</b>　→　对照　<b>${h(p.variant)}</b></p>
      <div class="pair-stats">${matrix('改善',c.gain,'gain','gain')}${matrix('退化',c.loss,'loss','loss')}${matrix('两边相同',c.bothPass+c.bothFail,'','same')}${matrix('需补齐',total-decided,'unresolved','open')}</div>
      <p class="pair-outcome" role="status">${decided?`两版都有明确结论的 ${decided} 组中，${deltaNote}`:'没有两边都能明确判定的组，暂时无法比较通过率。'}${total>decided?` 若将待核、无效和漏跑的结果补齐，${total} 组的差值可能介于 ${pp(lo)} 与 ${pp(hi)} 之间。`:''}</p>
      <p>${gate?'方向和分母由排程固定。双边无记录的 '+c.neither+' 组也计入范围。':'按 pair 配对，先出现的版本是基线。范围只覆盖至少有一条记录的组。'}假定缺失项补测后可成可败。它不能替代置信区间。点选上方数字可筛选，下方展开可比对证据。</p>
      <div class="report-nav"><h4 id="pair-count" tabindex="-1" role="status"></h4><button class="inline" data-pair-all>查看全部</button></div>
      <div id="pair-list"></div>
      <div class="page-tools"><button class="button" data-pair-page="-1">上一页</button><span></span><button class="button" data-pair-page="1">下一页</button></div>
      <nav class="case-actions"><a href="#node/paired" class="inline">配对比较的前提 ${icon('arrow',14)}</a><a href="#lab/pair" class="inline">同样多赢九题，证据一样强吗 ${icon('arrow',14)}</a></nav>`;
    let current='',page=0;
    const q=s=>box.querySelector(s), buttons=box.querySelectorAll('[data-change]');
    function update(filter=current,offset=0){
      page=filter===current?page+offset:0;
      current=filter;
      for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.change===current));
      const selected=p.rows.filter(({change:k,slice})=>current.startsWith('slice:')?current.slice(6)===slice:current==='same'?['bothPass','bothFail'].includes(k):current==='open'?
        ['invalid','unknown','noBase','noVariant','neither'].includes(k):!current||k===current);
      const end=Math.max(0,Math.ceil(selected.length/12)-1);
      page=Math.min(end,Math.max(0,page));
      q('#pair-count').textContent=(current?(gate?.slices.find(s=>'slice:'+s.id===current)?.title||{same:'两边相同',open:'需补齐'}[current]||changes[current]):'所有配对')+'　·　'+selected.length+' 组';
      q('#pair-list').innerHTML=selected.slice(12*page,12*page+12).map(item=>`<details class="pair-entry">
        <summary><span class="pair-key">${h(item.pair)} <small>${h(item.task)}${item.critical?' · 必过':''}</small></span><span class="pair-states">${state(item.base)} → ${state(item.variant)}</span><b class="${item.change}">${changes[item.change]}</b></summary>
        <div class="pair-evidence">${open(item.base,p.base)}${open(item.variant,p.variant)}</div>
      </details>`).join('')||'<p>没有符合条件的配对。</p>';
      q('.page-tools').hidden=!end;
      q('.page-tools span').textContent=(page+1)+' / '+(end+1);
      q('[data-pair-page="-1"]').disabled=page===0;
      q('[data-pair-page="1"]').disabled=page===end;
    }
    for(const b of box.parentElement.querySelectorAll('[data-slice]'))b.onclick=()=>{
      update('slice:'+b.dataset.slice);
      q('#pair-count').scrollIntoView({block:'center'});
      q('#pair-count').focus({preventScroll:true});
    };
    for(const button of buttons)button.onclick=()=>update(current===button.dataset.change?'':button.dataset.change);
    q('[data-pair-all]').onclick=()=>update('');
    for(const button of box.querySelectorAll('[data-pair-page]'))button.onclick=()=>{
      update(current,Number(button.dataset.pairPage));q('#pair-count').scrollIntoView({block:'center'});
    };
    update();
  }
  const decisions={blocked:'暂停发布',incomplete:'等待补证',review:'可送审'};
  function gateView({gate,paired:p},scenario){
    const road=scenario?`<nav class="stage-nav" aria-label="切换教学情境">${db.scenarios.map((s,i)=>`<a href="#work/${s.id}" ${s===scenario?'aria-current="page"':''}><b>${fmt(i+1)}</b>${s.title}</a>`).join('')}</nav><p>教学演练　${scenario.note} 三个情境复用虚构记录，不能用于估计真实效果。</p>`:'';
    const descriptions={
      blocked:'已有明确违例或确定无法达到门槛的切片。先处理这些问题，仍须补齐其他未决项。',
      incomplete:'尚无确定阻止项。缺记录、试验无效或证据不足，暂时还不能送审。',
      review:'所有计划实例均已判定，候选版满足这批回归条件。请独立核查剩余失败、适用范围、现场风险与回退安排。'
    };
    const counts=p.counts;
    return `<section id="decision" data-verdict="${gate.status}">${road}
      <div class="decision-head"><span>排程　${h(gate.id)}　/　${h(p.base)} → ${h(p.variant)}</span><strong>${decisions[gate.status]}</strong></div>
      <p>${p.decided?`已判的 ${p.decided} 组中，通过率从 ${pct((counts.bothPass+counts.loss)/p.decided)} 变为 ${pct((counts.bothPass+counts.gain)/p.decided)}，相差 <b>${pp(p.delta)}</b>。`:''}${descriptions[gate.status]}</p>
      <div class="gate-roll"><span>计划 <b>${p.total}</b> 组</span><span>两边已判 <b>${p.decided}</b></span><span>缺一边 <b>${counts.noBase+counts.noVariant}</b></span><span>两边漏跑 <b>${counts.neither}</b></span><span>两边有记录仍未决 <b>${counts.invalid+counts.unknown}</b></span></div>
      <div class="slices">${gate.slices.map(s=>{
        const notes=[];
        if(s.criticalFailures.length)notes.push('必过失败 '+s.criticalFailures.join('、'));
        if(s.blockers.includes('rate'))notes.push('即使补齐也达不到 '+s.required+' 组');
        if(s.losses.length>s.maxLosses)notes.push('超出退化预算');
        if(s.open.length)notes.push('待查 '+s.open.join('、'));
        const line=notes.length?notes.join('　·　'):'满足本组条件'+(s.failed?'，仍有 '+s.failed+' 次失败':'');
        return `<button type="button" data-slice="${h(s.id)}" data-status="${s.status}"><span><strong>${h(s.title)}</strong><small>${h(line)}</small></span>
        <span class="gate-score"><b>${s.passed} / ${s.total} 通过</b><small>至少 ${s.minPassPct}%　·　退化 ${s.losses.length} / 允许 ${s.maxLosses}</small></span>
        <span class="slice-decision">${s.status==='review'?'满足条件':decisions[s.status]} ${icon('arrow',15)}</span></button>`;
      }).join('')}</div>
      <p>点一行查看该组配对。只核对给定排程，不能证明计划事前冻结，也不提供总体可靠性保证或上线授权。</p>
    </section>`;
  }
  function auditView(audit){
    const states=Object.keys(label),head=states.map(k=>`<th scope="col">${label[k]}</th>`).join('');
    const mismatch=(k,j)=>k===j?'hit':audit.matrix[k][j]?'miss':'';
    return `<section id="local-audit">
      <h3>标注复核　·　${audit.matched} / ${audit.total} 一致</h3>
      <p>横着读每一种预期。失败被放过 ${audit.matrix.fail.pass} 条，通过被误拒 ${audit.matrix.pass.fail} 条，待核被放过 ${audit.matrix.unknown.pass} 条。</p>
      <table><caption>每行是独立标注，每列是当前程序的判定</caption>
      <thead><tr><th>标注 ↓</th>${head}</tr></thead><tbody>${states.map(k=>`<tr><th scope="row">${label[k]}</th>${states.map(j=>`<td class="${mismatch(k,j)}">${audit.matrix[k][j]}</td>`).join('')}</tr>`).join('')}</tbody></table>
      ${audit.differences.length?`<details class="code-details" open><summary>分歧清单　·　${audit.differences.length} 条</summary><ol>${audit.differences.slice(0,50).map(d=>`<li>${h(d.id)}　${label[d.expect]} → ${label[d.status]}</li>`).join('')}</ol>${audit.differences.length>50?'<p>页面列前 50 条。完整差异请下载报告。</p>':''}</details>`:'<p>这批标注与程序一致，仍需检查标注的独立性与未覆盖的情况。</p>'}
    </section>`;
  }
  function work(id){
    const box=(field,title,what,ext)=>`<section class="editor">
      <div><label for="${field}">${title}</label><div><label class="file"><input data-file="${field}" type="file" accept="${ext},text/plain">读取文件</label><button class="inline" data-save="${field}">导出</button></div></div>
      <p>${what}</p><textarea id="${field}" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" wrap="soft"></textarea></section>`;
    return [rail(null),heading('LOCAL　/　证据核验','本地评测工作台','在浏览器中核对结构化记录。输入留在当前页面内存，刷新即清空。请先脱敏。','')+
    `<div class="work-start"><a class="inline" href="#work/pairs">试做版本对照 ${icon('arrow',14)}</a><a class="inline" href="#work/plan">按排程审查发布 ${icon('arrow',14)}</a><a class="inline" href="#work/audit">对照独立标注 ${icon('arrow',14)}</a><a class="inline" href="#case/refund/audit">判定器体检 ${icon('lab',14)}</a></div>
    <details id="input-panel" open><summary>读取、编辑与导出记录</summary><div class="starter"><label>载入示例<select id="load-sample"><option value="all">全部 ${db.trials.length} 条样本</option><option value="pairs">版本对照 · 10 组</option><option value="audit">判定与标注 · 54 条</option>${db.scenarios.map(s=>`<option value="${s.id}">发布演练 · ${s.title}</option>`).join('')}${db.cases.map(c=>`<optgroup label="${tasks.get(c.id).title}">${c.items.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</optgroup>`).join('')}</select></label><button class="button" id="load">替换输入</button><button class="inline" id="wipe">清空</button></div>
    <div class="edit-pair">${box('contracts','任务契约 · JSON','对象数组，每条检查都是硬条件。','.json')}${box('trials','运行记录 · JSONL','每行一条完整的运行记录。','.jsonl,.ndjson')}</div>
    <details id="optional-inputs" class="code-details"><summary>可选　·　按预定排程核对，或对照独立标注</summary>
      <div class="edit-pair">${box('plan','事先排程 · JSON','固定基线、候选、切片门槛与每组实例。留空则仅看回传记录。','.json')}${box('labels','独立标注 · JSON','逐条提供 id、expect。使用独立判读结果，与排程二选一。','.json')}</div>
      <p>标注中的 expect 可为 pass、fail、unknown 或 invalid。排程中的 critical 为 true 时，候选版该项失败即阻止。每个切片另查最低通过率与允许的退化数。两种文件都要独立准备。</p>
    </details>
    <details class="code-details"><summary>格式、规则与统计口径</summary>
      <div class="prose">
      <p>最简单的练习是载入“按约退款”，复制一条 credit 事件，再运行。每次运行 id 唯一，task 指向任务编号，version 指向系统版本。complete 列出有全量记录的来源，events 依可信先后顺序排列。工具无法自行证明来源真实或齐全。</p>
      <p>match 严格逐项判等。count 按 min、max 检查次数，可用 minObservedMs 要求最短观察时长。before 逐次检查每个 when 之前有无必要事件，可选 revoke 使此前凭据失效。last 比较最后读数与 equals。only 要求每次命中 when 的事件还满足更具体的 match。within 为每个 when 顺序分配后续 match，要求相隔不超过 ms。事件 atMs 与观察终点 observedMs 使用同一毫秒时钟。没有触发时还需用 count 核查是否应当触发。数值用整数。reply 仅作自述，不参与评分。invalid 只用于预定的试验故障。</p>
      <p>有效记录为通过、失败与待核之和。下限只计已通过，上限把全部待核视为通过。这个范围描述样本缺证，不能当作置信区间。成本和耗时包含已记无效试验，漏报一条就不汇总对应项。P95 取向上取整的经验分位。各版本的题目组合可能不同。</p>
      <p>对照两版时，每条记录都增加 pair 字段。它标识同一个任务实例和重复序号。相同值须对应同一任务，每版最多一条。无排程时以先出现的版本为基线。提供排程后按 base 与 variant 指定方向。需自行保证输入、预算和起点可比。示例复用教学记录，故意保留缺证和漏跑。</p>
      <p>单文件上限 8 MiB。最多 100 份任务、5,000 条运行、50,000 条事件。不执行外来脚本，不自动审读自然语言。报告不含原始事件，复核时另存所用输入。完整离线包内提供 Node.js 命令行工具、样例和格式说明。</p>
      <nav class="case-actions"><button data-action="download" class="inline">取得离线包 ${icon('download',15)}</button><a class="inline" href="#case/refund">逐条判读示例 ${icon('arrow',15)}</a></nav></div>
    </details>
    </details>
    <div class="operate"><button class="primary" id="run-eval">运行检查 ${icon('arrow',15)}</button><button class="button" id="report-download" disabled>${icon('download',15)} 完整报告</button><span id="message" role="status"></span></div>
    <div class="work-error" role="alert"></div>
    <section id="report"></section>`,'本地评测工作台'];
  }
  function mountWork(root,id){
    const q=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
    const report=q('#report'), chooser=q('#load-sample'), msg=q('#message'), error=q('.work-error');
    const editor=Object.fromEntries(['contracts','trials','plan','labels'].map(k=>[k,q('#'+k)]));
    const links=all('.work-start a[href^="#work/"]');
    let data=null,dirty=false,filesInFlight=0,scenario=null,trials=[];
    const loadButtons=all('[data-file]');

    function invalidate(){
      scenario=null;links.forEach(a=>a.hidden=false);
      msg.textContent='输入已变更，请重新运行';
      data=null;
      report.replaceChildren();
      error.textContent='';
      q('#report-download').disabled=true;
      dirty=true;
      draft=Object.fromEntries(Object.entries(editor).map(([k,el])=>[k,el.value]));
    }
    function summary(){
      const row=(s,head)=>`<tr><th scope="row">${h(head)}</th><td>${s.pass}</td><td>${s.fail}</td><td>${s.unknown}</td><td>${s.invalid}</td><td>${range(s.observedRange)}</td><td>${s.centsPerPass===null?'—':'¥'+(s.centsPerPass/100).toFixed(2)}</td><td>${s.p95Ms===null?'—':s.p95Ms+' ms'}</td></tr>`;
      const table=rows=>`<div class="report-scroll" role="region" aria-label="汇总结果，可横向滚动" tabindex="0"><table><thead><tr><th scope="col">版本 / 任务</th><th scope="col">通过</th><th scope="col">失败</th><th scope="col">待核</th><th scope="col">无效</th><th scope="col">达成范围</th><th scope="col">每次通过成本</th><th scope="col">耗时 P95</th></tr></thead><tbody>${rows}</tbody></table></div>`;
      const versions=data.byVersion;
      report.innerHTML=`${data.gate?gateView(data,scenario):data.audit?auditView(data.audit):''}${data.paired?'<section id="paired"></section>':''}<h3>按版本复核</h3>
        <p>按已收集的记录计数。达成范围的两端，分别将待核全部算作失败或通过。无效不计入这个分母。</p>
        ${table(versions.map(v=>row(v,v.version)).join(''))}
        <details class="code-details"><summary>按任务检查覆盖</summary><div id="task-summary"></div></details>
        <div class="report-nav"><h3>逐次查证</h3>
        <label>查看<select id="outcome"><option value="">全部</option>${Object.entries(label).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label></div>
        <div id="results"></div>
        <div class="page-tools"><button class="button" data-page="-1">上一页</button><span role="status"></span><button class="button" data-page="1">下一页</button></div>`;
      if(data.paired)mountPairs(q('#paired'),data,trials);
      const details=q('#task-summary');
      details.parentElement.addEventListener('toggle',()=>{
        if(details.parentElement.open&&!details.childElementCount){
          details.innerHTML=versions.slice(0,25).map(v=>`<h4>${h(v.version)}</h4>${table(v.tasks.map(t=>row(t,t.task)).join(''))}<p>未见记录的任务　${h(v.untested.join('、')||'无')}。无效记录中另有 ${v.invalidWithViolations} 条含违例线索。</p>`).join('')+(versions.length>25?'<p>页面展示前 25 个版本。请下载报告查看其余任务。</p>':'');
        }
      });
      let page=0;
      function show(){
        const value=q('#outcome').value, rows=data.runs.filter(r=>!value||value===r.status);
        const count=Math.max(1,Math.ceil(rows.length/12));
        page=Math.max(0,Math.min(page,count-1));
        q('#results').innerHTML=rows.slice(page*12,page*12+12).map(r=>`<details><summary>${chip(r.status)}<b>${h(r.id)}</b><span>${h(r.version)} · ${h(r.task)}</span></summary>${r.invalid?`<p>本轮无效，以下结果仅供排查。${h(r.invalid)}</p>`:''}${ruleList(r)}</details>`).join('')||'<p>没有匹配记录</p>';
        q('#results + .page-tools span').textContent=rows.length+' 条　'+(page+1)+' / '+count;
        q('[data-page="-1"]').disabled=!page;
        q('[data-page="1"]').disabled=page===count-1;
      }
      q('#outcome').onchange=()=>{page=0;show();};
      all('[data-page]').forEach(el=>el.onclick=()=>{page+=+el.dataset.page;show();q('.report-nav').scrollIntoView({block:'start'});});
      show();
    }
    function run(){
      if (filesInFlight) return;
      msg.textContent='';error.textContent='';report.replaceChildren();data=null;q('#report-download').disabled=true;
      try{
        for (const box of Object.values(editor)) if(new Blob([box.value]).size>MAX)throw new Error('每份输入上限为 8 MiB，请分批检查');
        let contracts;
        try {contracts=JSON.parse(editor.contracts.value.replace(/^\uFEFF/,''));}catch {throw new Error('任务契约需要合法的 JSON 数组，请检查引号与逗号');}
        const optional=(k,label)=>{
          const value=editor[k].value.trim();
          if(!value)return;
          try{return JSON.parse(value);}catch{throw new Error(label+' 需要合法的 JSON');}
        };
        const plan=optional('plan','排程'),labels=optional('labels','标注');
        if(plan!==undefined&&labels!==undefined)throw new Error('请分别做排程审查和标注复核，每次仅填写一份可选输入');
        trials=kit.parse(editor.trials.value);
        data=kit.evaluate(contracts,trials,plan);
        if(labels!==undefined)data.audit=kit.compare(data.runs,labels);
        links.forEach(a=>a.hidden=!dirty&&(a.hash==='#work/'+chooser.value||scenario&&a.hash==='#work/plan'));
        msg.textContent=`已核对 ${data.runs.length} 条记录，${data.byVersion.length} 个版本`;
        q('#report-download').disabled=false;
        summary();
      }catch(e){data=null;error.textContent=e.message.slice(0,300);}
    }
    function load(key,override=null){
      const trial=override||fixtures.get(key);
      const paired=key==='pairs';
      scenario=db.scenarios.find(s=>s.id===key);
      q('#input-panel').open=!(paired||scenario||key==='audit');
      q('#optional-inputs').open=!!scenario||key==='audit';
      chooser.value=paired||scenario||key==='audit'?key:trial?trial.id:'all';
      editor.plan.value=scenario?JSON.stringify(scenario.plan,null,2):'';
      editor.labels.value=key==='audit'?JSON.stringify(db.cases.flatMap(c=>c.items.map(({id,expect})=>({id,expect}))),null,2):'';
      editor.contracts.value=JSON.stringify(trial?[tasks.get(trial.task)]:db.contracts,null,2);
      editor.trials.value=(scenario?.trials||(paired?db.pairedTrials:trial?[trial]:db.trials)).map(t=>JSON.stringify(t)).join('\n');
      dirty=false;draft=null;
      run();
    }
    q('#run-eval').onclick=run;
    q('#report-download').onclick=()=>{if(data)localFile(JSON.stringify(data,null,2)+'\n','eval-report.json','application/json');};
    for (const editorBox of Object.values(editor))editorBox.addEventListener('input',invalidate);
    all('[data-save]').forEach(button=>button.onclick=()=>{
      const key=button.dataset.save;
      localFile(editor[key].value,key+(key==='trials'?'.jsonl':'.json'),'text/plain;charset=utf-8');
    });
    loadButtons.forEach(input=>input.addEventListener('change',async()=>{
      const f=input.files[0]; if(!f)return;
      const dest=editor[input.dataset.file]; input.value='';
      const original=dest.value;
      try{
        filesInFlight++;q('#run-eval').disabled=true;
        if(f.size>MAX)throw new Error('文件太大，最多 8 MiB');
        const value=await f.text();
        if (!dest.isConnected||dest.value!==original) return;
        dest.value=value;
        invalidate();
      }catch(e){error.textContent=e.message;}
      finally{filesInFlight--;if(report.isConnected)q('#run-eval').disabled=!!filesInFlight;}
    }));
    for(const link of links)link.onclick=e=>{
      if(!dirty||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();e.stopPropagation();
      if(confirm('用教学样例替换当前输入？')){
        draft=null;
        if(location.hash===link.hash)load(link.hash.split('/')[1]);
        else location.hash=link.hash;
      }
    };
    q('#load').onclick=()=>{
      if(!dirty||confirm('用所选示例替换当前输入？'))load(chooser.value);
    };
    q('#wipe').onclick=()=>{
      if(dirty&&!confirm('清空本页输入和结果？'))return;
      q('#input-panel').open=true;
      for(const el of Object.values(editor))el.value='';invalidate();draft=null;dirty=false;trials=[];chooser.value='all';
      msg.textContent='输入已清空';
    };
    if (draft && (!(['pairs','audit',...db.scenarios.map(x=>x.id)].includes(id)||fixtures.has(id))||!confirm('已有未导出的输入。用所选案例替换它们？'))){
      for(const [k,el] of Object.entries(editor))el.value=draft[k];
      q('#optional-inputs').open=!!(draft.labels||draft.plan);dirty=true;run();
    } else load(id,handoff?.id===id?handoff?.trial:null);
    handoff=null;
  }
  return {readCase,mountCase,work,mountWork,journal,ruleList,label};
};
