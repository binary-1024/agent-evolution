globalThis.atlasExtension=(db,ui,offline)=>{
  const {N,S,fmt,icon,saveLink,go,escape:h,tags,source}=ui;
  const bench=db.benchmarks, cases=globalThis.makeWorkbench(db,ui,offline);
  const designs=globalThis.evalDesigns(db,ui,offline?'offline':'atlas',cases);
  const history=globalThis.evalEvolution(db,ui,offline?'offline':'atlas');
  const categories=[...new Set(bench.map(r=>r.category))];
  const kinds=[...new Set(bench.flatMap(r=>r.kinds))];
  let filters={query:'',category:'',kind:''};
  const facts=r=>`<dl class="bench-facts"><dt>测什么</dt><dd>${h(r.unit)}</dd><dt>凭什么判</dt><dd>${h(r.oracle)}</dd><dt>留有盲点</dt><dd>${h(r.limit)}</dd></dl>`;
  const badge=r=>`<small>${r.kinds.join(' · ')}　/　${r.year||'持续维护'}</small>`;
  const row=r=>`<section class="benchmark"><div class="bench-title"><a href="#bench/${r.id}">${h(r.name)} ${icon('arrow',16)}</a>${badge(r)}</div>${facts(r)}<div class="bench-links"><a class="inline" href="${pairHref(r)}">并排比较</a><a class="inline" href="#node/${r.node}">读懂 ${h(N[r.node].name)} ${icon('book',15)}</a><a class="inline" target="_blank" rel="noopener noreferrer" href="${h(S[r.ref].url)}">原文 ${icon('jump',14)}</a></div></section>`;
  function benchPair(a,b){
    const select=(name,row)=>`<label><span>${name}</span><select aria-label="${name}">${categories.map(group=>`<optgroup label="${group}">${bench.filter(o=>o.category===group).map(o=>`<option value="${o.id}" ${o===row?'selected':''}>${h(o.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
    const pairs=(db.designs||[]).filter(d=>[a,b].every(item=>d.bench.includes(item.id)));
    const common=a.kinds.filter(k=>b.kinds.includes(k));
    const tag=(item,k)=>`<span class="${common.includes(k)?'in-both':''}">${h(k)}</span>`;
    const each=fn=>[a,b].map((item,i)=>`<td data-head="${i?'乙':'甲'} · ${h(item.name)}">${fn(item)}</td>`).join('');
    const line=(name,fn)=>`<tr><th scope="row">${name}</th>${each(fn)}</tr>`;
    const side=`<aside class="rail"><div class="rail-inner"><h2>成对选读</h2><nav>${(db.designs||[]).map((d,i)=>`<a class="rail-link" ${pairs.includes(d)?'aria-current="page"':''} href="#bench/${d.bench.join('/')}"><b>${fmt(i+1)}</b><span>${d.title}</span></a>`).join('')}<a class="rail-link last" href="#bench">全部基准</a></nav><p class="rail-foot">对照任务与判据。不同论文的百分数不构成直接排名。</p></div></aside>`;
    const body=`<div class="heading"><div><div class="kicker"><a href="#bench">基准选读</a><i></i>双栏对读</div><h2>两项基准，各能证明什么？</h2></div>${saveLink('')}</div>
    <form class="pick-two" id="bench-choices">${select('基准甲',a)}${select('基准乙',b)}<button class="primary">对照 ${icon('arrow',14)}</button></form>
    <p id="pick-error" role="alert"></p>
    <div class="duo"><table><caption>${h(a.name)}　×　${h(b.name)}</caption>
    <thead><tr><th scope="col">对照项</th>${[a,b].map(r=>`<th scope="col"><a href="#bench/${r.id}">${h(r.name)} ↗</a><small>${r.category}　/　${r.year||'持续维护'}</small></th>`).join('')}</tr></thead>
    <tbody>${line('测什么',r=>h(r.unit))}${line('证据',r=>r.kinds.map(k=>tag(r,k)).join(''))}${line('如何验收',r=>h(r.oracle))}${line('可能漏掉',r=>h(r.limit))}${db.lenses.map(l=>line(l.title,r=>r.facets[l.id].map(k=>`<a href="#lens/${l.id}/${k}">${l.terms.find(t=>t.id===k).title}</a>`).join(' '))).join('')}${line('回查',r=>`<a href="#node/${r.node}">${h(N[r.node].name)} →</a><a href="${h(S[r.ref].url)}" target="_blank" rel="noopener noreferrer">原文　${fmt(S[r.ref].num,3)} ↗</a>`)}</tbody></table></div>
    <p class="bench-caution">${common.length?'底色标出两边都用的证据类型。类别相同，不保证细则、任务难度和误判率相同。':'按本册的标签，两项没有共同的证据类型。比较前先明确要回答的业务问题。'}要比较系统表现，请分别固定任务、工具权限、版本、预算与评分者。</p>
    ${pairs.map(d=>`<div class="instruction strategy"><h3>放在“${h(d.title)}”中怎么选</h3><p>${h(d.strategy)}</p><a class="inline" href="#design/${d.id}">查看这份评测设计 →</a></div>`).join('')}
    <nav class="case-actions"><a class="inline" href="#bench/${b.id}/${a.id}">交换两列</a><a class="inline" href="#bench">筛选全部基准</a></nav>`;
    return [side,body,a.name+' × '+b.name];
  }
  const pairHref=b=>{
    const ids=db.designs?.find(d=>d.bench.includes(b.id))?.bench;
    const peer=bench.find(o=>o!==b&&ids?.includes(o.id))||bench.find(o=>o!==b&&o.category===b.category);
    return '#bench/'+b.id+'/'+peer.id;
  };
  function benchView(id,second){
    const item=bench.find(b=>b.id===id), category=categories.find(c=>encodeURIComponent(c)===id)||null;
    const peer=bench.find(b=>b.id===second);
    if(item&&peer&&item!==peer)return benchPair(item,peer);
    const active=item?.category||category;
    const side=`<aside class="rail"><div class="rail-inner"><h2>按工作场景</h2><nav>${['',...categories].map((name,i)=>`<a class="rail-link" href="#bench${name?'/'+name:''}" ${(active||'')===name?'aria-current="page"':''}><b>${i?fmt(i):icon('tree',15)}</b><span>${name||'所有场景'}</span><small>${bench.filter(r=>!name||r.category===name).length}</small></a>`).join('')}</nav><p class="rail-foot">按代表版本解读。不同工具权限、试验预算与裁判版本，不能直接比名次。</p></div></aside>`;
    if(item){
      const others=bench.filter(b=>b.category===item.category&&b!==item);
      return [side,`<div class="heading"><div><div class="kicker"><a href="#bench/${item.category}">${item.category}</a><i></i>基准选读</div><h2>${h(item.name)}</h2></div>${saveLink('')}</div>${badge(item)}${facts(item)}
      <div class="bench-source">${source(S[item.ref])}</div>
      <div class="chronicle-heading"><h3>五个视角</h3><a class="inline" href="#catalog">交叉查找 →</a></div>${history.facets(item)}
      <nav class="bench-strip">${db.methods.filter(m=>m.bench.includes(item.id)).map(m=>`<a class="inline" href="#evolution/${m.id}">技术史 · ${m.title} →</a>`).join('')}</nav><div class="case-actions"><a class="primary" href="#node/${item.node}">${N[item.node].name} ${icon('arrow',15)}</a><a class="inline" href="${pairHref(item)}">并排比较 →</a><a href="#bench" class="inline">回到全部基准</a></div>
      <div class="prose guidance"><h3>同场景，换个判法</h3></div>${others.map(row).join('')}`,item.name+' · 基准选读'];
    }
    if(filters.category!==(category||''))filters={query:'',kind:'',category:category||''};
    return [side,`<div class="heading"><div><div class="kicker">BENCHMARKS　/　${bench.length}</div><h2>基准索引</h2><p>先选工作场景，再看验收证据。每个条目都写明能查什么、还要补测什么。</p></div>${saveLink('')}</div>
    <nav class="bench-entry"><a href="#catalog">按五个视角交叉查找 →</a><a href="#bench/tau/tau2">并排比较两项基准 →</a><a href="#bench/swe-bench/swe-verified">代码修复</a><a href="#bench/longmem/memforget">长期记忆</a><a href="#bench/duplex/nextduplex">语音交互</a></nav>
    <div class="bench-controls"><label class="filter">${icon('search')}<input type="search" aria-label="筛选基准" id="bench-search" placeholder="基准名、任务或局限"></label>
    <label class="select-kind">证据<select id="kind"><option value="">全部</option>${kinds.map(k=>`<option>${k}</option>`).join('')}</select></label><button class="inline" id="clear-bench">重置</button></div>
    <p class="result-count" id="bench-count" role="status"></p><div id="bench-list"></div>`,'基准选读'];
  }
  const normalize=s=>s.normalize('NFKC').replace(/[\s_：·\-²]/gu,'').toLowerCase().replaceAll('τ','tau');
  function mountBench(root){
    const form=root.querySelector('#bench-choices');
    if(form)form.onsubmit=e=>{
      e.preventDefault();
      const [a,b]=[...form.querySelectorAll('select')].map(el=>el.value);
      root.querySelector('#pick-error').textContent=a===b?'请选择两项不同的基准。':'';
      if(a!==b)location.hash='bench/'+a+'/'+b;
    };
    const search=root.querySelector('#bench-search');
    if(!search)return;
    const kind=root.querySelector('#kind');
    kind.value=filters.kind;search.value=filters.query;
    function update(){
      filters.kind=kind.value;filters.query=search.value;
      const term=normalize(search.value);
      const results=bench.filter(r=>(!kind.value||r.kinds.includes(kind.value))&&(!filters.category||r.category===filters.category)
        &&normalize([r.name,r.unit,r.limit,r.oracle,r.category,N[r.node].alias,r.year].join(' ')).includes(term));
      root.querySelector('#bench-count').textContent=(filters.category||'全部场景')+'　·　匹配 '+results.length+' 项';
      root.querySelector('#bench-list').innerHTML=results.map(row).join('')||'<p>没有符合条件的条目。可更换关键词或重置筛选。</p>';
    }
    kind.onchange=search.oninput=update;
    root.querySelector('#clear-bench').onclick=()=>{kind.value='';search.value='';update();};
    update();
  }
  const references=bench.map(r=>({title:'基准 · '+r.name,question:r.unit,href:'#bench/'+r.id,refs:[r.ref]})).concat(designs.references);
  const search=[...history.search,...designs.search.slice(0,db.designs.length),...references,{title:'基准对照',question:'比较两项基准的任务、证据与局限',href:'#bench/tau/tau2'},
    {title:'十二题判读练习',question:'独立作答，再检查误放、误拒和证据不足',href:'#practice'},
    {title:'发布演练',question:'先看排程，核对双边漏跑、关键退化和送审条件',href:'#work/plan'},
    {title:'标注复核',question:'导入独立判读，对照误放与误拒矩阵',href:'#work/audit'},{title:'版本对照',question:'逐对检查改善、退化、漏跑和缺失结果',href:'#work/pairs'},{title:'判定器体检',question:'修改验收规则，比较误放与误拒',href:'#case/refund/audit'},{title:'本地评测工作台',question:'读取 JSONL 记录，运行规则并导出结果',href:'#work'},
    ...db.cases.flatMap(c=>[{title:'案例 · '+db.contracts.find(x=>x.id===c.id).title,question:c.question,href:go('case/'+c.id)},
      ...c.items.map(s=>({title:s.name,question:s.why,href:go('case/'+c.id+'/'+s.id)}))])];
  const start=`<nav class="start-tools"><a class="inline" href="#tour/start">阅读路线 ${icon('arrow',15)}</a><a class="inline" href="#evolution">技术演进 ${icon('arrow',15)}</a><a class="inline" href="#tree/all">展开整棵树 ${icon('arrow',15)}</a></nav>`;
  const about=`<div class="prose about">
    <h3>把三个问题分开</h3><p>验证检查一次运行是否满足明确约定。用途确认检查约定能否反映使用者的需要。系统评估还要研究许多任务、版本和环境中的表现与风险。这是本册的工作定义，具体论文的用词可能不同。</p>
    <h3>怎样读技术史</h3><p>24 条技术史追踪可执行测试、轨迹验证、模型裁判等方法的变化。1927 年是本册选入的最早统计文献，早期的测量、程序逻辑和检索研究为后来的智能体评测提供了方法。各条线按问题选材，文献并列不意味着存在直接继承关系。同年内的顺序便于阅读。</p>
    <h3>五个视角怎样用</h3><p>对象是成绩的归属，维度是关心的性质，内容是要完成的任务，方法是取证与判分的办法，难点是可能让结论失真的条件。标签按本册解读标注，可交叉。难点提示需要追问的风险，不表示某篇研究已经发现或消除了该风险。</p>
    <h3>实践附录</h3><p>十二份评测设计各配一组先判后读的记录、两项可比较的基准、七处文献转折和一个动手实验。多条方法史可复用同一项研究。第一册的案例与第二册的原理提供相邻问题，情境不一定完全相同。</p><h3>选材与时间</h3><p>选材截至 ${db.asOf}。按任务设计、程序检验、评审与上线使用归类，年份取代表性资料的公开时间。树的层级表示归类，关联图说明方法如何一起用、如何区分。年份不代表发明优先权，连线也不能证明因果。持续演进的方法标为“跨期”。</p>
    <h3>读研究，也读局限</h3><p>来源包括论文、预印本、工程说明、规范与项目文档。预印本的结论仍待复核，产品数据只适用于披露的版本与配置。基准选读聚焦任务和判据，不提供实时排行榜。不同论文中的结果需先对齐试题、预算、运行环境与评分程序。</p>
    <h3>怎样验证本册的判断</h3><p>每个分支把公开进展、编者判断和 2027–2028 年展望分列。案例和实验数字为教学设定，不代表真实事故或实测性能。工作台可核对排程与独立标注，只计算可见的结构化条件，无法确认外部数据是否完整真实。样本刻意多放反例，不能拿通过比例估计真实风险。</p>
    <h3>使用方法</h3><p>按 / 或 ⌘ / Ctrl + K 检索。概念页可以用左右键翻篇，Esc 返回。下载离线包可在本地打开交互图谱和命令行工具，查阅外部原文与其他两册需联网。</p>
    <div class="tags"><a class="tag" href="#sources">资料索引</a><a class="tag" href="#work">验证示例</a><a class="tag" href="https://github.com/binary-1024/agent-evolution/issues/new">提交勘误 ↗</a></div></div>`;
  const downloads=[
    ['downloads/eval-atlas.zip','完整资料包','离线图谱、评测工具、印刷版、长图、OPML、Markdown 与 JSON'],
    ['downloads/atlas.html','离线交互图谱','可独立打开，含技术史、五个视角、基准索引、手册与实践'],
    ['../output/pdf/eval-atlas.pdf','印刷图册','技术史、五个视角、概念全文、实践附录与资料链接'],
    ['downloads/methods.png','评测技术演进长图','逐列看 24 条技术史与 181 个文献转折'],
    ['downloads/tree.png','评测树长图','按主线、章节和专题展开'],
    ['downloads/timeline.png','评测年代长图','按代表资料的发表年份与跨期实践排列'],
    ['downloads/methods.opml','评测技术演进 OPML','24 条技术史、五个视角、基准分项与文献链接'],
    ['downloads/tree.opml','评测树 OPML','每篇短文和来源都保留在节点笔记'],
    ['downloads/timeline.opml','年代树 OPML','按代表年份归类'],
    ['downloads/designs.opml','场景方法树 OPML','12 份评测设计、84 条文献解读与 54 份判读记录'],
    ['downloads/atlas.md','全书 Markdown','导入笔记软件或文本阅读器'],
    ['downloads/eval-kit.zip','本地评测工具','12 份任务契约、54 条教学记录、排程、判定程序和接入说明'],
    ['data/atlas.json','图谱数据 JSON','可机读的概念、关系、案例、实验和资料索引']
  ];
  return {defaultTab:'evolution',introTab:'evolution',fullWidth:(tab,id)=>tab==='evolution'&&!id, title:'Agent 评测演进图谱 · Eval Atlas',url:'https://binary-1024.github.io/agent-evolution/evals/',heading:'评测全景',
    search,references:[...history.references,...references],searchTip:'试试模型裁判、评测对象、轨迹验证、SWE-bench、pass^k、2026 或 #012。',start,about,downloads,
    matrix:history.matrix,eraDetail:history.eraDetail,pages:[...history.pages,designs.page],handbook:page=>page.id===designs.page.id?designs.handbook():history.handbook(page),
    views:{...history.views,histories:designs.matrix,design:designs.design,practice:designs.practice,history:designs.historyView,parallel:designs.parallel,case:cases.readCase,work:cases.work,bench:benchView},
    mount(tab,id,anchor,root){
      if(tab==='case')cases.mountCase(root,id,anchor);
      if(tab==='work')cases.mountWork(root,id);
      if(tab==='bench')mountBench(root);
      designs.mount(tab,id,anchor,root);
      history.mount(tab,id,anchor,root);
    }
  };
};
