// All teaching answers use the actual verifier. Neither choices nor imported
// reports are stored by the atlas. Only stable case and turn numbers appear in links.
globalThis.evalDesigns=(db,ui,edition,work)=>{
  const {N,S,book,go,readNode,yearRange,fmt,icon,analysis,escape:h,saveLink}=ui;
  const paper=edition==='paper',offline=edition==='offline';
  const home=offline?'https://binary-1024.github.io/agent-evolution/':paper?'../../':'../';
  const entries=db.designs,index=rows=>new Map(rows.map(r=>[r.id,r]));
  const D=index(entries),C=index(db.cases),T=index(db.contracts),R=index(db.trials),B=index(db.benchmarks),L=index(db.labs);
  const count=entries.reduce((n,d)=>n+d.points.length,0);
  const sections=[...new Set(entries.map(d=>d.section))];
  const colors=['#235d82','#286b61','#9c4b29'];
  const ink=d=>colors[sections.indexOf(d.section)];
  const group=d=>'--tone:'+ink(d);
  const arrow=icon('arrow',15);
  const header=(k,t,q,copy=true)=>`<div class="heading"><div><div class="kicker">${k}</div><h2>${h(t)}</h2><p>${h(q)}</p></div>${copy?saveLink(''):''}</div>`;
  const companion=d=>`<nav class="cross-reading"><a href="${home}#case/${d.agent}"><small>第一册　·　如何行动</small>${h(d.agentTitle)} ↗<span>${h(d.agentNote)}</span></a><a href="${home}ai/#${d.model}"><small>第二册　·　相关原理</small>${h(d.aiTitle)} ↗<span>${h(d.aiNote)}</span></a></nav>`;
  const path=d=>'bench/'+d.bench.join('/');
  const relation=(d,label)=>`<a class="inline" href="${go('parallel/'+d.id+'/'+d.peer)}">${label||'与「'+h(D.get(d.peer).title)+'」对读'} ${arrow}</a>`;
  const reading=d=>`<div class="evidence-sheet" style="${group(d)}">
    <h3>怎样设计这组评测</h3>
    ${[['对照怎么设',d.control,'case/'+d.id+'/audit','改规则，看误判'],
       ['两张试卷怎么选',d.strategy,path(d),d.bench.map(k=>B.get(k).name).join(' × ')],
       ['到现场还要查什么',d.follow,'lab/'+d.lab,L.get(d.lab).title]].map(([label,text,link,action])=>
        `<section><h4>${label}</h4><div><p>${h(text)}</p><a class="inline" href="${go(link)}">${h(action)} ${arrow}</a></div></section>`).join('')}</div>`;
  const rail=(active,base='design')=>`<aside class="rail"><div class="rail-inner"><h2>${base==='design'?'评测设计':'按场景读方法史'}</h2><nav>
    <a class="rail-link" href="${base==='design'?'#design':'#histories'}" ${!active?'aria-current="page"':''}>${icon('tree',17)}<span>${base==='design'?'十二个场景':'场景年表'}</span></a>
    ${entries.map(d=>`<a class="rail-link" href="#${base}/${d.id}" style="${group(d)}" ${active===d?'aria-current="page"':''}><b>${fmt(d.num)}</b><span>${h(d.title)}</span><small>${base==='design'?C.get(d.id).items.length:d.points.length}</small></a>`).join('')}
    <a class="rail-link last" href="#practice">${icon('book',16)}<span>十二题判读练习</span></a>
    <a class="rail-link" href="#work/plan">${icon('lab',16)}<span>审查一次发布</span></a></nav><p class="rail-foot">场景与记录用于教学。方法史按所引资料的公开年份排列，连在一起读不意味着相互继承。</p></div></aside>`;
  // Small ink studies for the twelve questions. Colour marks the evidence
  // that is missing when only the last frame of a task is scored.
  const plates={
    refund:['M5 41H23V25H47V8H70V25H93','M5 41H23V25H93','M18 9h10m-5-5v10M77 15h10'],
    calendar:['M9 10H39V39H9ZM57 10H87V39H57ZM9 19H39M57 19H87M17 6V14M30 6V14M65 6V14M78 6V14','M41 26h14m-5-5 5 5-5 5','M16 27h7v6h-7ZM73 27h7v6h-7Z'],
    booking:['M7 13H89V20a6 6 0 0 0 0 12v7H7v-7a6 6 0 0 0 0-12ZM65 13v4m0 4v4m0 4v4m0 4v2','M17 22h26m-26 7h12m6 0h16','M71 25l4 4 8-9'],
    receipt:['M16 34H7V16H57V34H49M17 16V6h31v10M17 26H48V42H17Z','M24 32h17m-17 5h12M50 22h2','M67 24a11 11 0 1 1 3 8m-3-15v7h7'],
    research:['M8 6H39L48 15V42H8ZM38 6v10h10M16 22h21M16 28h14M16 34h21M60 12h28M60 19h20M60 26h27','M50 22h6M50 28h6','M59 32h8m4 0h15m-27 5h15'],
    swarm:['M13 9L42 24 13 39M44 24H64M64 15H91V34H64ZM64 15l13.5 11L91 15','M13 9Q43-2 78 10M13 39Q43 50 78 39','M9 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M9 39a4 4 0 1 0 8 0a4 4 0 1 0-8 0M39 24a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
    handoff:['M7 17H34V36H7ZM7 17l13.5 10L34 17M62 7H88V42H62ZM68 15h13m-13 7h13m-13 7h8','M40 26h16l-5-6m5 6-5 6','M71 35l4 4 7-8'],
    patch:['M18 11V39M18 18Q18 25 30 25H45Q52 25 52 17V11M70 12H89V37H70Z','M13 9a5 5 0 1 0 10 0a5 5 0 1 0-10 0M47 9a5 5 0 1 0 10 0a5 5 0 1 0-10 0M13 39a5 5 0 1 0 10 0a5 5 0 1 0-10 0','M53 30l4 4 8-9M75 19h9m-9 6h9m-9 6h6'],
    address:['M5 25l16-15 16 15M10 21v17h22V21M17 38V27h8v11M60 25l16-15 16 15M65 21v17h22V21M72 38V27h8v11','M40 18h15l-4-4m4 4-4 4','M55 31H40l4-4m-4 4 4 4'],
    voice:['M5 24h8l4-9 4 19 5-25 4 32 4-20 4 6 4-4h47','M45 7V41M69 7V41','M47 31h5l3-13 4 19 4-15 3 9h10'],
    cup:['M25 12h37l-4 29H29ZM61 16h6c10 0 10 14-6 14M32 7h20','M31 24q7-3 13 0t13 0','M5 17l12 6v11L6 39M91 17l-12 6v11l12 5'],
    revoke:['M35 18H20a9 9 0 0 0 0 18h15q7 0 9-6M61 30H77a9 9 0 0 0 0-18H61q-7 0-9 6M26 27H39M57 21H71','M55 5 41 43','M33 7l6 5m18 24 6 5']
  };
  const glyph=d=>`<svg viewBox="0 0 96 48" class="ink-study" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${plates[d.id].map((p,i)=>`<path d="${p}" stroke="${['currentColor','var(--green)','var(--rust)'][i]}"/>`).join('')}</svg>`;
  function directory(){
    const grid=sections.map((title,j)=>`<section class="case-shelf" style="--tone:${colors[j]}"><h3><small>0${j+1}</small>${title}</h3><div>
      ${entries.filter(d=>d.section===title).map(d=>`<a href="#design/${d.id}">${glyph(d)}<strong>${h(d.title)}</strong><span>${h(d.question)}</span><small>${C.get(d.id).items.length} 份记录　${arrow}</small></a>`).join('')}</div></section>`).join('');
    return [rail(null),header('EVALUATION DESIGN　/　12','你会签下这份验收单吗？','先看任务和原始记录，自己判一次。再核对证据，改一条规则，看看哪种错误从此查不出来。')+
      `<a class="inline practice-entry" href="#practice">独立判完十二题，再看分歧 ${arrow}</a>`+grid+
      `<nav class="case-actions"><a class="primary" href="#work/plan">做一次发布审查 ${arrow}</a><a class="inline" href="${book('design')}">连读十二份设计 ${arrow}</a></nav>`,'评测设计'];
  }
  const stateNotes={pass:'写明的条件都得到支持',fail:'至少有一项确定违例',unknown:'证据不足，仍须补查',invalid:'试验起点或环境不成立'};
  const sample=(d,number)=>{
    const c=C.get(d.id),task=T.get(d.id);
    const i=Number.isInteger(+number)&&+number>0&&+number<=c.items.length?+number-1:0;
    const story=c.items[i],t=R.get(story.id);
    return {c,task,i,story,t};
  };
  function design(id,number){
    const d=D.get(id);
    if(!d)return directory();
    const {c,task,i,t}=sample(d,number);
    const next=entries[d.num%entries.length];
    const body=`<div class="design-detail" style="${group(d)}">${header('<a href="#design">评测设计</a>　/　'+fmt(d.num),d.title,d.question)}
    <section class="contract-slip"><div>${glyph(d)}<h3>验收约定</h3></div><p>${h(task.brief)}</p></section>
    <section class="blind-run">
    <div class="pane-title"><h3>先判一份记录</h3><nav aria-label="教学记录">${c.items.map((s,j)=>`<a href="#design/${d.id}/${j+1}" aria-label="记录 ${j+1}" ${i===j?'aria-current="page"':''}>${fmt(j+1)}</a>`).join('')}</nav></div>
    <p class="reported">助手说　“${h(t.reply)}”</p>${work.journal(t)}
    <p class="exercise-note">教学记录　·　只依据上面的约定和采集结果判读。</p>
    <div class="answer-options" role="group" aria-label="给这次运行下判定">${Object.entries(stateNotes).map(([key,text])=>`<button data-guess="${key}" aria-pressed="false"><b>${work.label[key]}</b><span>${text}</span></button>`).join('')}</div>
    <div id="blind-answer" role="status" tabindex="-1"></div></section>
    ${reading(d)}<section class="design-prose"><h3>为什么这样测</h3>${analysis(d)}</section>
    ${companion(d)}<nav class="case-actions"><a class="primary" href="#history/${d.id}">沿方法史读七个转折 ${arrow}</a>${relation(d)}</nav>
    <nav class="pager"><a href="#design">${icon('back',15)} 所有评测设计</a><a href="#design/${next.id}">下一例　${next.title} ${arrow}</a></nav></div>`;
    return [rail(d),body,d.title+' · 先判后读'];
  }
  function mountBlind(d,number,root){
    const {task,t,story,c,i}=sample(d,number);
    const box=root.querySelector('#blind-answer'),buttons=root.querySelectorAll('[data-guess]');
    const next=i+1<c.items.length?d.id+'/'+(i+2):entries[d.num%entries.length].id;
    buttons.forEach(b=>b.onclick=()=>{
      const row=globalThis.evalAtlasKit.evaluate([task],[t]).runs[0];
      const correct=b.dataset.guess===story.expect;
      buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      box.innerHTML=`<h4>${correct?'判断一致':'再看看这条证据'}　·　预期${work.label[story.expect]}</h4><p>${h(story.why)}</p>
        <details class="code-details"><summary>展开 ${task.checks.length} 条程序检查　·　${work.label[row.status]}</summary>
        ${row.invalid?'<p>试验无效，以下检查只供排障。</p>':''}${work.ruleList(row)}</details>
        <nav class="case-actions"><a class="inline" href="#case/${d.id}/${t.id}">逐步重放这份记录 ${arrow}</a><a class="inline" href="#design/${next}">再判一份 ${arrow}</a></nav>`;
      box.focus({preventScroll:true});
      if(box.getBoundingClientRect().bottom>innerHeight-20)box.scrollIntoView({block:'center'});
    });
  }
  // Each choice stays in this page's closure. No answers in the URL or storage.
  const sheets=db.practice,answers=new Map();
  let cursor=0,finished=false;
  function practice(){
    const lead=header('PRACTICE　/　12','轮到你验收','每个场景一题。先核对约定和记录，留意哪些来源覆盖了整个观察期。可回头改判，交卷后统一核对。选择仅在本页暂存，刷新即清空。');
    return [rail(null),lead+'<section id="practice-sheet"></section>','十二题判读练习'];
  }
  function mountPractice(root){
    const box=root.querySelector('#practice-sheet');
    const statuses=Object.keys(stateNotes);
    const story=v=>C.get(v.id).items.find(t=>t.id===v.trial);
    const done=()=>answers.size===sheets.length;
    function result(){
      const gold=sheets.map(v=>({id:v.trial,expect:story(v).expect}));
      const runs=sheets.map(v=>({id:v.trial,status:answers.get(v.id)}));
      const {matrix:m,matched}=globalThis.evalAtlasKit.compare(runs,gold);
      const tally=statuses.map(k=>`<tr><th scope="row">${work.label[k]}</th>${statuses.map(j=>`<td class="${k===j?'hit':m[k][j]?'miss':''}">${m[k][j]}</td>`).join('')}</tr>`).join('');
      box.innerHTML=`<div class="practice-review" tabindex="-1">
        <div class="pane-title"><h3>与教学标注一致　${matched} / ${sheets.length}</h3><button type="button" class="inline" data-restart>重新判读</button></div>
        <p>失败被放过 ${m.fail.pass} 条，通过被误拒 ${m.pass.fail} 条，待核被放过 ${m.unknown.pass} 条。小样本的分歧可以提示复查方向。这里没有给人或模型估计真实准确率。</p>
        <table><caption>横向读每种教学标注，纵列为你的选择</caption><thead><tr><th scope="col">标注 ↓</th>${statuses.map(k=>`<th scope="col">${work.label[k]}</th>`).join('')}</tr></thead><tbody>${tally}</tbody></table>
        <h3>逐题复盘</h3>${sheets.map((v,i)=>{
          const {expect,why}=story(v),mine=answers.get(v.id),hit=expect===mine;
          return `<details ${hit?'':'open'} class="answer-row ${hit?'':'miss'}"><summary><b>${fmt(i+1)}　${h(v.title)}</b><span>${hit?'一致 · '+work.label[mine]:'你选'+work.label[mine]+'　标注'+work.label[expect]}</span></summary><p>${h(why)}</p>
            <nav class="matrix-start"><a class="inline" href="#case/${v.id}/${v.trial}">逐条回放 ${arrow}</a><a class="inline" href="#design/${v.id}">读评测设计 ${arrow}</a></nav></details>`;
        }).join('')}
        <nav class="case-actions"><a href="#case/refund/audit" class="primary">让判定器做题 ${arrow}</a><a href="#work/audit" class="inline">导入自己的标注 ${arrow}</a></nav></div>`;
      box.querySelector('[data-restart]').onclick=()=>{cursor=0;answers.clear();finished=false;draw(true);};
    }
    function draw(focus=false){
      if(finished)result();
      else{
        const v=sheets[cursor],t=R.get(v.trial),d=D.get(v.id);
        box.innerHTML=`<div class="quiz-card" style="${group(d)}" tabindex="-1">
          <nav class="question-index" aria-label="跳到练习题">${sheets.map((q,i)=>`<button data-number="${i}" aria-label="第 ${i+1} 题，${answers.has(q.id)?'已答':'未答'}" ${cursor===i?'aria-current="step"':''} class="${answers.has(q.id)?'answered':''}">${fmt(i+1)}</button>`).join('')}</nav>
          <div class="pane-title"><h3>${fmt(cursor+1)}　${h(v.title)}</h3><span id="answer-count" role="status"></span></div>
          <section class="contract-slip"><div>${glyph(d)}<h3>验收约定</h3></div><p>${h(T.get(v.id).brief)}</p></section>
          <p class="reported">助手说　“${h(t.reply)}”</p>${work.journal(t)}
          <div class="answer-options" role="group" aria-label="判读选择">${statuses.map(k=>`<button data-vote="${k}" type="button"><b>${work.label[k]}</b><span>${h(stateNotes[k])}</span></button>`).join('')}</div>
          <div class="practice-actions"><button data-prev class="inline" ${cursor?'':'disabled'}>${icon('back',15)} 上一题</button><button data-next class="primary"></button></div>
          </div>`;
        const next=box.querySelector('[data-next]');
        function update(){
          const picked=answers.get(v.id);
          box.querySelector('#answer-count').textContent='已判 '+answers.size+' / '+sheets.length;
          const item=box.querySelector('[aria-current=step]');
          item.classList.toggle('answered',!!picked);
          item.setAttribute('aria-label','第 '+(cursor+1)+' 题，'+(picked?'已答':'未答'));
          for(const el of box.querySelectorAll('[data-vote]'))el.setAttribute('aria-pressed',String(el.dataset.vote===picked));
          next.disabled=!picked;
          next.innerHTML=(done()?'交卷并复盘':cursor===sheets.length-1?'下一道未答题':'下一题')+' '+arrow;
        }
        box.querySelectorAll('[data-vote]').forEach(el=>el.onclick=()=>{answers.set(v.id,el.dataset.vote);update();});
        box.querySelectorAll('[data-number]').forEach(el=>el.onclick=()=>{cursor=+el.dataset.number;draw(true);});
        box.querySelector('[data-prev]').onclick=()=>{cursor--;draw(true);};
        next.onclick=()=>{
          if(done())finished=true;
          else cursor=cursor===sheets.length-1?sheets.findIndex(q=>!answers.has(q.id)):cursor+1;
          draw(true);
        };
        update();
      }
      if(focus){
        box.firstElementChild.focus({preventScroll:true});
        box.scrollIntoView({block:'start'});
      }
    }
    draw();
  }
  const times=db.eras.filter(e=>e.from);
  const period=year=>times.find(e=>e.from<=year&&year<=e.to);
  function matrix(){
    const columns=times.map(e=>`<th scope="col"><a href="#time/${e.id}" title="${h(e.title)}">${String(yearRange(e)).replace('–','<br>–')}</a></th>`).join('');
    const rows=entries.map(d=>`<tr style="${group(d)}"><th scope="row"><a href="#history/${d.id}"><small>${fmt(d.num)}</small>${h(d.title)}</a></th>${times.map(e=>{
      const list=d.points.filter(p=>period(p.year)===e);
      const title=[d.title,yearRange(e),list.length+' 处',...list.map(p=>p.label)].join('　');
      return `<td>${list.length?`<a href="#history/${d.id}/${list[0].ref}" aria-label="${h(title)}" title="${h(title)}"><span>${list.length}</span></a>`:'<span aria-hidden="true">·</span>'}</td>`;
    }).join('')}</tr>`).join('');
    const booklets=db.eras.map(r=>`<a class="rail-link era-link" href="#time/${r.id}"><span><time>${yearRange(r)}</time>${r.title}</span><small>${db.nodes.filter(n=>n.era===r.id).length}</small></a>`).join('');
    return [`<aside class="rail"><div class="rail-inner"><h2>完整年代树</h2><nav>${booklets}</nav>
      <p class="rail-foot">左侧为全体概念的代表年份。右侧按场景挑选文献，同一份资料可以从不同问题读起。</p></div></aside>`,
      header('HISTORIES　/　'+count,'十二个应用场景中的方法史','点行名读一条方法史，点数字从那个时期开始。每行各选七个转折，按发表时间排列。')+
      `<nav class="matrix-start"><a class="inline" href="#time">技术演进年表 →</a>${relation(D.get('voice'),'语音与递杯对读')}${relation(D.get('swarm'),'蜂群与转交对读')}<a class="inline" href="#time/roots">从 1927 年顺读 ${arrow}</a></nav>
      <div class="matrix-jumps"><button type="button" data-era="0">← 早期</button><span>左右滑动查看年代</span><button type="button" data-era="1">近期 →</button></div>
      <div class="evidence-matrix" role="region" aria-label="评测演进年表，可横向滚动" tabindex="0"><table><caption>十二个场景中的代表文献</caption><thead><tr><th scope="col">方法史</th>${columns}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="bench-caution">数字是各期选入的解读数。点表示本期未选入。年份区间宽窄不一，疏密不能代表研究热度或发明先后。各期完整目录另含跨期条目。</p>`,'场景方法年表'];
  }
  const point=(d,p,active,dual=false,print=false)=>`<article class="turn-note" style="${group(d)}" ${active?'aria-current="location"':''}>
    ${dual?'':`<time>${p.year}</time>`}<div>
    <h4>${print?h(p.label):`<a href="#history/${d.id}/${p.ref}">${h(p.label)}</a>`}</h4>
    <p>${h(p.note)}</p>
    <nav><a href="${print?readNode(N[p.node]):'#node/'+p.node}" data-read="${p.node}">${h(N[p.node].name)} →</a>
     <a href="${go('sources/'+p.ref)}" title="${h(S[p.ref].title)}">资料 ${fmt(S[p.ref].num,3)}</a>
     <a target="_blank" rel="noopener noreferrer" href="${h(S[p.ref].url)}">${h(S[p.ref].kind)} ↗</a></nav>
    </div></article>`;
  const intro=(d,label)=>`<nav class="matrix-start"><a class="inline" href="#design/${d.id}">先判一份记录 ${arrow}</a>
    ${relation(d,label)}<a class="inline" href="#histories">回到年表 ${arrow}</a></nav>`;
  function historyView(id,ref){
    const d=D.get(id)||entries[0];
    const body=header('方法史　/　'+fmt(d.num),d.title,d.question)+intro(d)+
      `<div class="history-notes">${d.points.map(p=>point(d,p,p.ref===ref)).join('')}</div>
      <div class="design-prose"><h3>把这些变化放在一起</h3>${analysis(d)}</div>
      ${companion(d)}${intro(d)}`;
    return [rail(d,'history'),body,d.title+' · 方法史'];
  }
  const selector=(side,selected)=>`<label><span>方法史${side}</span><select aria-label="方法史${side}">${entries.map(d=>`<option value="${d.id}" ${d===selected?'selected':''}>${fmt(d.num)}　${h(d.title)}</option>`).join('')}</select></label>`;
  function parallel(id,peer){
    const a=D.get(id)||entries[0],b=D.get(peer)&&peer!==a.id?D.get(peer):D.get(a.peer);
    const years=[...new Set([...a.points,...b.points].map(p=>p.year))].sort((x,y)=>x-y);
    const columns=fn=>[a,b].map(fn).join('');
    const body=header('PARALLEL　/　双线对读','同一年，评测在查什么？','按年份对齐两条方法史。留白表示该年未选入材料，不能由时间相邻推断继承关系。')+
      `<form class="pick-two" id="history-choices">${selector('甲',a)}${selector('乙',b)}<button class="primary">对读 ${arrow}</button></form><p id="pick-error" role="alert"></p>
       <div class="year-split">
       <div class="year-row year-key"><a href="#histories">年表</a>${columns(d=>`<a style="${group(d)}" href="#history/${d.id}">${h(d.title)} →</a>`)}</div>
       ${years.map(year=>`<section class="year-row"><h3>${year}</h3>${columns(d=>{
         const list=d.points.filter(p=>p.year===year);
         return list.length?`<div><strong class="mobile-sub" style="${group(d)}">${h(d.title)}</strong>${list.map(p=>point(d,p,false,true)).join('')}</div>`:'<div class="year-empty" aria-hidden="true">·</div>';
       })}</section>`).join('')}</div><div class="pair-conclusion">
       ${columns(d=>`<section style="${group(d)}"><h3>${h(d.title)}　·　编者判断</h3><p>${h(d.view)}</p><a class="inline" href="#design/${d.id}">查看评测设计 ${arrow}</a></section>`)}</div>
       <nav class="case-actions"><a class="inline" href="#histories">年表</a><a class="inline" href="#parallel/${b.id}/${a.id}">交换两条线</a></nav>`;
    return [rail(a,'history'),body,a.title+' × '+b.title];
  }
  const page={id:'design',title:'十二份评测设计',question:'先选一个场景，查证据，做对照，再考虑上线。'};
  function handbook(){
    return `<div class="reader-grid"><aside><nav class="toc"><a class="back" href="${book()}">${icon('back',16)} 手册总目录</a>
     <a class="toc-title" href="${book('design')}">${page.title}</a>
     ${entries.map(d=>`<a class="toc-sub" href="${book('design','design-'+d.id)}" style="${group(d)}">${fmt(d.num)}　${h(d.title)}</a>`).join('')}
     <a class="back light" href="${go('design')}">试判教学记录 ${arrow}</a></nav></aside>
     <section class="paper"><div class="kicker">EVAL ATLAS　<i></i>　场景研读</div><h1>${page.title}</h1>
     <p class="lead">${page.question} 每份设计附七个文献转折。时间取所引版本的年份，场景为教学设定，同一文献可以回答多个问题。</p>
     ${entries.map(d=>`<section id="design-${d.id}" class="part" style="${group(d)}">
       <div class="kicker">${fmt(d.num)}　/　${h(d.section)}${saveLink('design-'+d.id)}</div>
       <h2>${h(d.title)}</h2><p class="problem">${h(d.question)}</p>${analysis(d)}
       <div class="instruction strategy"><h3>验收约定</h3><p>${h(T.get(d.id).brief)}</p><a class="inline" href="${go('design/'+d.id)}">先判一份教学记录 ${arrow}</a></div>
       ${reading(d)}<h3>文献转折</h3><div class="history-notes">${d.points.map(p=>point(d,p,false,false,true)).join('')}</div>
       ${companion(d)}</section>`).join('')}
       <nav class="matrix-start"><a class="inline" href="${go('practice')}">十二题判读练习 ${arrow}</a></nav><nav class="pager"><a href="${book()}">手册总目录</a><a href="${go('work/plan')}">审查一次发布 ${arrow}</a></nav></section></div>`;
  }
  function mount(tab,id,anchor,root){
    if(tab==='practice'){
      mountPractice(root);
      document.querySelector('[data-nav=studio]').setAttribute('aria-current','page');
      root.querySelector('.rail-link[aria-current]')?.removeAttribute('aria-current');
      root.querySelector('.rail-link[href="#practice"]').setAttribute('aria-current','page');
    }
    if(tab==='design'&&D.has(id))mountBlind(D.get(id),anchor,root);
    if(tab==='history'&&anchor)root.querySelector('.turn-note[aria-current]')?.scrollIntoView({block:'center'});
    if(tab==='histories'||tab==='time'&&!id){
      const table=root.querySelector('.evidence-matrix');
      for(const b of root.querySelectorAll('[data-era]'))b.onclick=()=>{table.scrollLeft=+b.dataset.era*table.scrollWidth;};
      if(table)table.onkeydown=e=>{
        if(e.target!==table||!['Home','End'].includes(e.key))return;
        e.preventDefault();
        table.scrollLeft=e.key==='Home'?0:table.scrollWidth;
      };
    }
    if(tab==='time'&&id){
      for(const wrap of root.querySelectorAll('.rail-inner>nav')){
        wrap.insertAdjacentHTML('afterbegin','<a href="#time" class="rail-link">← 技术演进年表</a>');
      }
    }
    if(tab==='parallel'||tab==='history'){
      document.querySelector('[data-nav=studio]').setAttribute('aria-current','page');
      const form=root.querySelector('#history-choices');
      if(form)form.onsubmit=e=>{
        e.preventDefault();
        const [a,b]=[...form.querySelectorAll('select')].map(el=>el.value);
        root.querySelector('#pick-error').textContent=a===b?'请选择两个不同场景。':'';
        if(a!==b)location.hash='parallel/'+a+'/'+b;
      };
    }
    if(tab==='case'){
      const d=D.get(id)||entries[0];
      root.querySelector('.guidance')?.insertAdjacentHTML('beforeend',`<nav class="case-actions">
        <a class="inline" href="#design/${d.id}">读评测设计 ${arrow}</a><a class="inline" href="#history/${d.id}">方法史 ${arrow}</a><a class="inline" href="#${path(d)}">比较两张试卷 ${arrow}</a></nav>`);
    }
  }
  const references=entries.flatMap(d=>d.points.map(p=>({title:d.title+' · '+p.label,question:p.note,href:'#history/'+d.id+'/'+p.ref,refs:[p.ref]})));
  const search=entries.map(d=>({title:'评测设计 · '+d.title,question:d.question,href:'#design/'+d.id})).concat(references);
  return {page,handbook,mount,design,historyView,parallel,matrix,practice,search,references};
};
