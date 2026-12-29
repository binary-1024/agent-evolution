import {dateRange,seq,relations,simplify} from './model.js?v=agent2';
import {labs,runLab,labInputs} from './experiments.js?v=agent2';
import {companions} from './companions.js?v=agent2';
import {plate} from './plates.js?v=agent2';

const map=(items,fn)=>items.map(fn).join('');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(hash,text,attrs='')=>`<a href="${hash}" ${attrs}>${esc(text)}</a>`;
const headline=s=>map(s.split('，'),(part,i,a)=>`<span>${esc(part)}${i<a.length-1?'，':''}</span>`);
const linePath=(start,end,type)=>'#lineage/'+start+(end||type?'/'+(end||'-'):'')+(type?'/'+(Object.keys(relations).indexOf(type)+1):'');
const current=(a,b)=>a===b?' aria-current="true"':'';
const selectOptions=(options,active)=>map(options,([id,label])=>`<option value="${id}"${active===id?' selected':''}>${esc(label)}</option>`);
const number=t=>seq(t.index+1);
const stamp=(label,caption='')=>`<div class="chapter-mark">${label}<i class="mark-line"></i>${esc(caption)}</div>`;
const marker=(t,label)=>stamp(`<span class="ord">${number(t)}</span>`,label);
const tonal=t=>`data-tone="${t.tone}"`;

export function journeys(db,lib,{woods,navControls,icon,guideLink}){
  const T=Object.values(lib.tracks),C=db.cases,N=lib.N;
  const node=k=>link('#node/'+k,N[k].name);
  const toSource=k=>{
    const ref=lib.S[N[k].refs[0]];
    return `<a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer" title="${esc(ref.title)}" aria-label="查看资料 ${ref.num}，${esc(ref.title)}" class="original">[${seq(ref.num,3)}] ↗</a>`;
  };
  const jump=(href,label,cls='')=>`<a class="jump ${cls}" href="${href}">${esc(label)}${icon('arrow')}</a>`;
  const share=(label,note='')=>`<div class="share-row">
    <button class="text-button" data-action="share" data-label="${label}">${icon('copy')}${label}</button>
    ${note?`<p class="reading-count">${note}</p>`:''}<label hidden><input type="text" aria-label="公开链接" readonly></label></div>`;
  const root=t=>t.id==='team'?'swarm':t.roots[0];
  function menu(v){
    const {tab,id}=v,items=[];
    const scene=tab==='lab'||tab==='case',time=tab==='time',tree=tab==='tree',net=tab==='lineage';
    const selected=scene?lib.trackForCase[id]:net?lib.trackOf[id]:lib.tracks[id];
    let active=selected?.id||id;
    if(tree)items.push(['#tree/all','主线总览','all'],['#tree/nodes','全部技术节点','nodes',Object.keys(N).length]);
    if(time)items.push(['#time/all','全部转折点','all',lib.landmarks.length]);
    for(const t of T){
      const key=scene?t.case:net?root(t):t.id;
      const path=net&&t===selected?v.path:'#'+tab+'/'+key;
      items.push([path,scene?t.short:t.name,t.id,tree?t.nodes.length:time?t.points.length:'',number(t)]);
    }
    const heading=({tree:'十二条主线',time:'按主线看年表',lineage:'谱系起点',case:'案例研读',lab:'交互实验'})[tab];
    const extra=tree?[['#topics/all','按五类查找'],['#topics/nodes','传统技术树']]:time?[['#era/origins','按时期展开'],['#era/shared','跨期实践']]:
      net?[['#lineage/boids/parl','鸟群与调度者'],['#lineage/swarm/sdk','Swarm 与 SDK']]:
      [[(tab==='lab'?'#case/':'#lab/')+id,tab==='lab'?'回到决策案例':'打开对应实验']];
    const nav=map(items,([href,title,k,count,n])=>`<a class="nav-option" href="${href}"${current(k,active)}>${n?`<span class="idxnum">${n}</span>`:''}<b>${esc(title)}</b>${count?`<small>${count}</small>`:''}</a>`);
    return `<div class="index-desktop"><div class="aside-head"><h2>${heading}</h2><small>${scene?'12 题':time?'100 项':tree?'426 篇':'426 点'}</small></div>
      <nav aria-label="${heading}">${nav}<div class="track-extra">${map(extra,([href,label])=>jump(href,label))}</div></nav>
      <button type="button" class="notes-link" data-action="about">${icon('book')}编选说明</button></div>
      <div class="index-select">${icon('panel')}<select id="select-index" aria-label="${heading}">${selectOptions(
        [...items.map(([href,title,k,,n])=>[href,(n?n+'　':'')+title]),...extra],items.find(row=>row[2]===active)?.[0])}</select>${icon('down')}</div>`;
  }
  function cross(t,tab){
    const rows=[['tree',t.id,'主线 · '+t.name],['time',t.id,'年表'],['lineage',root(t),'谱系'],['case',t.case,'案例'],['lab',t.case,'实验']];
    return `<nav class="cross-nav" aria-label="同一主线的读法">${map(rows.filter(([mode])=>mode!==tab),([mode,id,label])=>link('#'+mode+'/'+id,label+' ↗'))}</nav>`;
  }
  function end(t,tab){
    const next=T[(t.index+1)%T.length];
    const url=tab==='case'||tab==='lab'?next.case:next.id;
    return `<nav class="chapter-end" aria-label="接着读">${link('#tree/all','← 主线总览')}${jump('#'+tab+'/'+url,(t.index===T.length-1?'回到第一节':'下一节')+' · '+(url===next.id?next.name:next.short))}</nav>`;
  }
  function home(){
    return `<article class="journey opening">
      <div class="chapter-top">${stamp('FIELD GUIDE','从一次交接读起')}${jump('#tree/nodes','展开完整树')}</div>
      <section class="invitation" data-tone="org">
        <div><h2>${link('#case/swarm',lib.cases.swarm.title)}</h2>
        <p>研究员写稿，编辑复核，主控发件。三个人都完成了任务，客户却收到两封信。哪一步出了问题？</p>
        <nav>${jump('#case/swarm','试着做决定','solid')}${jump('#lab/swarm','重放四次交付')}</nav></div>
        <a class="invitation-art" href="#lab/swarm" aria-label="打开蜂群发信实验">${plate('swarm',runLab('swarm'))}</a>
      </section>
      <div class="spread-head"><h2>十二条主线</h2>${jump('#topics/all','按原来的五类查找')}</div>
      <div class="trail-list">${map(T,t=>`<section ${tonal(t)} class="trail-summary" data-track="${t.id}">
        <h3><a href="#tree/${t.id}"><i>${number(t)}</i><b>${esc(t.name)}</b><small>${t.nodes.length} 篇</small>${icon('upRight')}</a></h3>
        <p>${link('#tree/'+t.id,t.title)}</p><nav>${link('#case/'+t.case,t.short+' →')}${link('#time/'+t.id,'年表')}${link('#lab/'+t.case,'实验')}</nav></section>`)}</div>
      <div class="afterword"><h3>这棵树怎样分枝？</h3><p>同一个任务会碰到好几个问题。递杯子既用到感知，也用到动作控制和人机协作。每篇短文在主线树只放一次，跨线联系留给谱系。想按学科或工程组件查找，还可以沿原有的五类、25 个分支阅读。</p>
      <nav class="further-links">${guideLink('index','#tracks','去研读手册读主线分析')}${jump('#era/origins','从 1943 年读起')}${jump('#compare/swarm','辨析三种 Swarm')}</nav></div>
    </article>`;
  }
  function full(){
    return `<article class="journey"><div class="chapter-top">${stamp('INDEX','全部节点')}${navControls(true)}</div>
      <h2>十二条主线，426 篇短文</h2><p class="lede">选择主线标题收起或展开分组。切到详读，可以按机制浏览并打开每组的完整分析。</p>
      <button class="text-button fold-tree" data-action="fold">收起全部主线</button>
      <div class="full-tree">${map(T,t=>`<details open ${tonal(t)}><summary><span>${number(t)}</span><b>${esc(t.name)}</b><small>${t.nodes.length} 个节点</small>${icon('down')}</summary>
        <div class="full-branch">${jump('#tree/'+t.id,t.title)}${woods(t.groups)}</div></details>`)}</div></article>`;
  }
  function track(t){
    return `<article ${tonal(t)} class="journey track-page">
      <div class="chapter-top">${marker(t,t.name+' · '+t.nodes.length+' 篇')}${navControls()}</div>
      <h2>${esc(t.title)}</h2><p class="lede">${esc(t.idea)}</p>
      <div class="field-example"><b>举个例子</b><p>${esc(t.example)}</p>${jump('#case/'+t.case,'试一试 · '+t.short)}</div>
      ${cross(t,'tree')}
      <div class="track-reading">
        <div><h3>近期进展</h3><p>${esc(t.now)}</p></div>
        <div><h3>编者判断</h3><p>${esc(t.verdict)}</p></div>
        <div><h3>观察指标 <small>2027–2028 · 预测</small></h3><p>${esc(t.outlook)}</p></div>
      </div>
      <details class="reading-basis"><summary>延伸阅读与资料 · ${t.links.length} 个概念</summary>
      ${map(t.links,k=>`<div>${node(k)}${toSource(k)}</div>`)}${guideLink('index','#track-'+t.id,'在手册中连读')}</details>
      <div class="spread-head"><h3>${esc(t.name)}的技术树</h3><small>${t.groups.length} 组</small></div>
      ${woods(t.groups)}${end(t,'tree')}</article>`;
  }
  function matrix(eras){
    const wide=globalThis.matchMedia?.('(min-width:1100px)').matches;
    const date=e=>{
      const [a,b]=e.range.replace(' - ',' ').split(' ');
      return `<th scope="col"><a href="#era/${e.id}" aria-label="${esc(dateRange(e))} · ${esc(e.title)}" title="${esc(e.title)}">${a}<small>${b?.includes('半年')?b:b?'–'+b:'全年'}</small></a></th>`;
    };
    const row=t=>`<tr ${tonal(t)}><th scope="row">${link('#time/'+t.id,t.name)}</th>${map(eras,e=>{
      const picks=t.points.filter(p=>N[p.node].era===e.id),n=picks.length;
      if(!n)return '<td><span aria-hidden="true">·</span></td>';
      const label=t.name+'　'+dateRange(e)+'　'+n+' 项，'+picks.map(p=>p.label).join('、');
      return `<td><a data-turn-count="${n}" href="#time/${t.id}/at/${e.id}" aria-label="${esc(label)}" title="${esc(label)}">${n}</a></td>`;
    })}</tr>`;
    return `<details class="time-sheet" ${wide?'open':''}><summary>主线与时期对照　<small>12 × 13</small></summary>
      <p>点圆圈查看转折点，方向键可在表中移动。空格表示该期没有选录。分期长短不同，篇数不能用来衡量研究热度。</p>
      <nav class="turn-shift" aria-label="横向移动年表"><button class="text-button" data-column="first">← 最早时期</button><button class="text-button" data-column="last">最近时期 →</button></nav>
      <div class="turn-scroll" tabindex="0" role="region" aria-label="各期转折点，窄屏可横向滚动"><table>
      <caption class="sr-only">按主线与时期列出的文献转折点数量</caption>
      <thead><tr><th scope="col">主线 / 时期</th>${map(eras,date)}</tr></thead>
      <tbody>${map(T,row)}</tbody></table></div></details>`;
  }
  function timeline(view){
    const {id,other}=view,all=id==='all';
    const ids=all?T.map(t=>t.id):[id,...(other?[other]:[])];
    const points=lib.landmarks.filter(p=>ids.includes(p.track));
    const options=T.map(t=>[t.id,t.name]);
    const marks=db.eras.filter(e=>e.id!=='shared');
    const item=p=>{
      const t=lib.tracks[p.track];
      return `<div class="moment" ${tonal(t)}>
        <div><time>${p.date}</time>${link('#tree/'+t.id,t.name)}${toSource(p.node)}</div>
        <h4>${link('#node/'+p.node,p.label)}</h4><p>${esc(p.note)}</p><nav>${node(p.node)}${link('#lineage/'+p.node,'看谱系 ↗')}</nav></div>`;
    };
    const byEra=marks.map(e=>({e,items:points.filter(p=>N[p.node].era===e.id)})).filter(row=>row.items.length);
    return `<article class="journey"><div class="chapter-top">${stamp('CHRONOLOGY','1943 — 2026')}${jump('#era/origins','完整年代树')}</div>
      <h2>${all?'一百个技术转折点':esc(lib.tracks[id].name)+(other?' × '+esc(lib.tracks[other].name):'的演进')}</h2>
      <p class="lede">选一条主线，或把两条并排读。点编号查原文。日期取自所引资料，概念可能更早出现。</p>
      <div class="time-fields">
        <label>主线<select id="time-a">${selectOptions([['all','全部主线'],...options],id)}</select></label>
        <label>并读<select id="time-b">${selectOptions([['',all?'选一条主线开始':'单线阅读'],...options.filter(([k])=>k!==id)],other)}</select></label>
        ${all?jump('#time/team/trust','示例 · 协作与治理'):jump('#time/all','看全部转折点')}
      </div>
      ${all?matrix(marks):''}
      <div class="period-rail" aria-label="跳到选中时期">${map(byEra,({e,items})=>`<button type="button" data-period="${e.id}" title="${esc(e.title)} · ${items.length} 处">${esc(dateRange(e))}</button>`)}</div>
      <p class="reading-count">所选 ${points.length} 项 · 另有 ${link('#era/shared','61 个跨期概念 ↗')}。${other?'左右两列按时期并排，空白表示该期未选入条目。':'选择时期标题可展开同时期的全部节点。'}</p>
      ${!all?share(other?'复制并读链接':'复制年表链接'):''}
      ${!all&&!other?cross(lib.tracks[id],'time'):''}
      ${map(byEra,({e,items})=>`<section class="period${view.at===e.id?' at-period':''}" id="period-${e.id}" tabindex="-1">
        <h3><a href="#era/${e.id}"><span>${esc(dateRange(e))}</span>${esc(e.title)}${icon('upRight')}</a></h3>
        <div class="moments ${other?'double':''}">${other?map(ids,k=>`<section ${tonal(lib.tracks[k])}><b>${esc(lib.tracks[k].name)}</b>${map(items.filter(p=>p.track===k),item)||'<p class="no-mark">本期未选录</p>'}</section>`):map(items,item)}</div>
        </section>`)}
      <nav class="chapter-end">${jump('#era/shared','跨期概念与工程实践')}<button class="text-button" data-jump-top>回到年表 ↑</button></nav></article>`;
  }

  function pickerResults(q,v,side){
    const ids=q?lib.search(q):T.flatMap(t=>[root(t)]);
    const hits=ids.filter(k=>side==='start'||k!==v.id).slice(0,36);
    return hits.length?map(hits,k=>`<a href="${side==='start'?linePath(k,k===v.other?'':v.other,v.type):linePath(v.id,k,v.type)}"><b>${esc(N[k].name)}</b><small>${esc(N[k].date)} · ${esc(lib.trackOf[k].name)}</small></a>`):
      '<p>没有找到其他概念。可以换个缩写，或按资料编号查找。</p>';
  }
  function lineage(v){
    const {id,other,type}=v,track=lib.trackOf[id];
    const neighbors=lib.pairings[id].filter(e=>!type||e.type===type);
    const steps=other?lib.passage(id,other,type):[];
    function picker(side,key,label){
      return `<details class="picker" data-side="${side}"><summary><small>${label}</small><span>${key?esc(N[key].name):'选择另一概念'}</span>${icon('down')}</summary>
        <div class="pick-body"><input type="search" aria-label="查找${label}" placeholder="输入名称、缩写或 #资料编号" autocomplete="off">
        <div class="pick-options">${pickerResults('',v,side)}</div></div></details>`;
    }
    const arrow=e=>e.type!=='接续'?'':e.start===e.to?' ←':' →';
    const label=e=>`<span class="tie-label" data-kind="${e.type}">${e.type}${arrow(e)}</span>`;
    const explanation=e=>`<p>${esc(e.explain)}</p>`;
    function loc(k){
      return `<div class="landmark" ${tonal(lib.trackOf[k])}><small>${esc(N[k].date)} · ${esc(lib.trackOf[k].name)}</small>
        <h3>${node(k)}</h3><p>${esc(N[k].how)}</p><nav>${jump('#lineage/'+k,'以此为起点')}${toSource(k)}</nav></div>`;
    }
    const noPath=`<p class="field-example">在当前关系类型下没有${other?'连通路径':'相邻节点'}。${link(linePath(id,other),'清除筛选 →')}</p>`;
    const result=other?(steps?`<div class="chain">${loc(id)}${map(steps,e=>`<div class="connection">${label(e)}<b>${esc(e.relation)}</b>${explanation(e)}</div>${loc(e.to)}`)}</div>`:noPath):
      !neighbors.length?noPath:`<div class="neighbors">
        <div class="centre" ${tonal(track)}><small>${esc(track.name)} · ${esc(N[id].date)}</small><h3>${node(id)}</h3><p>${esc(N[id].how)}</p>
          <nav>${jump('#node/'+id,'阅读短文')}${toSource(id)}</nav></div>
        <ol>${map(neighbors,e=>`<li ${tonal(lib.trackOf[e.to])}>
          <div>${label(e)}<small>${esc(e.relation)}</small>${toSource(e.to)}</div>
          <h3>${link('#lineage/'+e.to,N[e.to].name)} ${icon('upRight')}</h3>
          ${explanation(e)}<nav>${link('#node/'+e.to,'读短文')}${link(linePath(id,e.to),'看两点关系')}${link('#lineage/'+e.to,'从这里走 →')}</nav>
        </li>`)}</ol></div>`;
    return `<article class="journey lineage">
      <div class="chapter-top">${stamp('LINEAGE','技术谱系')}${jump('#tree/'+track.id,track.name)}</div>
      <h2>${other?'两种技术怎样联系起来？':'从一个概念走向另一个'}</h2>
      <p class="lede">从 426 个概念中选起点，顺着有解释的联系逐步走，或再选终点找一条最短阅读路径。只有“接续”的箭头表示演进方向，其余关系可以双向阅读。</p>
      <div class="line-fields">${picker('start',id,'起点')}
        ${other?`<a class="swap" aria-label="交换起点与终点" href="${linePath(other,id,type)}">⇄</a>`:'<span class="swap">＋</span>'}
        ${picker('end',other,'终点（可选）')}</div>
      <nav class="tie-kinds" aria-label="关系类型">${map(['',...Object.keys(relations)],k=>link(linePath(id,other,k),k||'全部',current(k,type)+` title="${esc(relations[k]||'查看所有关系')}"`))}</nav>
      ${type?`<p class="reading-count">${esc(relations[type])}</p>`:`<details class="kind-key"><summary>五种关系怎么读？</summary>${map(Object.entries(relations),([k,d])=>`<p><b>${k}</b>　${esc(d)}</p>`)}</details>`}
      <div class="spread-head"><h3>${other?steps?steps.length+' 步阅读路径':'没有匹配路径':neighbors.length+' 个相邻概念'}</h3>${other?jump('#lineage/'+id,'只看起点'):jump('#lineage/boids/parl','示例 · 鸟群与调度者')}</div>
      ${other?'<p class="reading-count">按联系条数最少选取一条，允许逆向阅读。同样短的路径可能有多条，先后顺序不证明因果。</p>':''}
      ${result}
      ${share('复制谱系链接')}
      <div class="afterword"><h3>顺着问题继续读</h3>${cross(track,'lineage')}</div></article>`;
  }
  function related(c){
    const x=companions.entries[c.id];
    return `<div class="across"><h3>跨册延伸</h3><p>换一个问题看同一种机制。</p>
      <nav><a href="ai/#${c.ai}"><small>第二册　人工智能 · 原理</small><b>${esc(x.ai)} ↗</b></a>
      ${map((globalThis.evalReadings||[]).filter(v=>v.agent===c.id),v=>`<a href="evals/#design/${v.id}"><small>第三册　动手验收</small><b>${esc(v.title)} ↗</b></a>`)}
      <a href="evals/#${c.evaluation}"><small>第三册　评测与验证 · 证据</small><b>${esc(x.evaluation)} ↗</b></a></nav></div>`;
  }
  function feedback(c,k){
    if(!k)return '<p class="reading-count">先选一个做法，再看它会改变什么。三个选项可以反复比较。</p>';
    const item=c.choices['abc'.indexOf(k)];
    const [tone,title]={'+':['good','符合本题条件'],'-':['bad','没有守住约束'],'~':['wait','还要再检查一步']}[item.status];
    return `<div class="consequence" data-result="${tone}"><h4>${title}</h4>
      <p>${esc(item.result)}</p><p><b>由此可见</b>　${esc(item.lesson)}</p></div>`;
  }
  function scene(v){
    const c=lib.cases[v.id],t=lib.trackForCase[c.id];
    return `<article class="journey scenario" ${tonal(t)}><div class="chapter-top">${marker(t,'案例 · '+t.name)}${jump('#lab/'+c.id,'动手实验')}</div>
      <h2>${headline(c.title)}</h2><p class="lede">${esc(c.brief)}</p><div class="field-example"><b>题目约定</b><p>${esc(c.condition)}</p></div>
      <section class="decision"><h3>${esc(c.prompt)}</h3><div role="group" aria-label="选择做法">${map(c.choices,(opt,i)=>`<button data-choice="${'abc'[i]}" aria-pressed="${v.selection==='abc'[i]}"><i>${'ABC'[i]}</i><span>${esc(opt.option)}</span>${icon('right')}</button>`)}</div>
        <div id="consequence" aria-live="polite">${feedback(c,v.selection)}</div></section>
      <div class="spread-head"><h3>把决定拆成四步</h3><small>沿概念回读</small></div>
      <ol class="scene-steps">${map(c.steps,(s,i)=>`<li ${tonal(lib.trackOf[s.node])}><i>${seq(i+1)}</i>
        <div><h4>${esc(s.label)}</h4><p>${esc(s.act)}</p><p class="signal">${esc(s.signal)}</p>
        <nav>${node(s.node)}${link('#tree/'+lib.trackOf[s.node].id,lib.trackOf[s.node].name+' ↗')}</nav></div></li>`)}</ol>
      <div class="try-now">${jump('#lab/'+c.id,'实验 · '+labs[c.id].title,'solid')}${jump('#tree/'+t.id,'回到主线')}</div>
      ${share('复制案例链接','链接会保留你的选择。')}
      ${related(c)}${end(t,'case')}</article>`;
  }
  function control(q,i,a){
    const name='dial-'+i;
    return `<div class="dial"><label for="${name}">${esc(q.label)}</label>${q.options?
      `<select id="${name}" data-dial="${i}">${selectOptions(q.options.map((title,k)=>[k,title]),a)}</select>`:
      `<output for="${name}">${a} ${q.unit}</output><input type="range" id="${name}" data-dial="${i}" min="${q.min}" max="${q.max}" step="${q.step}" value="${a}" aria-valuetext="${a} ${q.unit}">`}</div>`;
  }
  function labResult(id,values){
    const result=runLab(id,values);
    return `<figure class="experiment-plate">${plate(id,result)}</figure><div data-result="${result.tone}" class="report" role="status">
      <h3>${esc(result.title)}</h3><dl>${map(result.rows,([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)}</dl>
      <p>${esc(result.why)}</p></div>`;
  }
  function mailTable(values){
    const lab=labs.swarm;
    return `<section class="record"><h3>用当前规则重放四条记录</h3><table>
      <thead><tr><th scope="col">选择记录</th><th scope="col">原始</th><th scope="col">重放</th><th scope="col">判读</th></tr></thead>
      <tbody>${map(companions.mail,(_,i)=>{
        const r=runLab('swarm',[i,...values.slice(1)]);
        return `<tr data-result="${r.tone}"><th scope="row"><button data-sample="${i}" aria-pressed="${i===values[0]}">${lab.controls[0].options[i]}</button></th>
          <td>${r.attempts} 封</td><td>${r.sent} 封</td><td>${r.gap?'证据不足':r.wrong?r.sent?'版本不符':'等待复核':r.sent>1?'重复寄出':'符合约定'}</td></tr>`;
      })}</tbody></table>
      <p>拦住不合要求的请求可以避免错误外发。寄出零封时，仍欠客户一次合规交付。</p>${jump('#lab/receipt','继续试验主控自己重试会怎样')}</section>`;
  }
  function experiment(v){
    const {id}=v,c=lib.cases[id],t=lib.trackForCase[id],lab=labs[id],values=labInputs(id,v.selection);
    return `<article class="journey experiment" ${tonal(t)}>
      <div class="chapter-top">${marker(t,'实验 · '+t.name)}${jump('#case/'+id,'读题目')}</div>
      <h2>${esc(lab.title)}</h2><p class="lede">${esc(lab.intro)}</p>
      <div class="preset-bar"><b>教学模拟</b>${map(lab.presets,([label],i)=>`<button data-preset="${i}">${esc(label)}</button>`)}<button data-preset="reset">重置 ↺</button></div>
      <div class="lab-bench"><div class="dials">${map(lab.controls,(q,i)=>control(q,i,values[i]))}</div>
        <div id="lab-result">${labResult(id,values)}</div></div>
      <div class="method"><b>演算条件</b><p>${esc(lab.rule)}</p></div>
      ${share('复制实验链接','链接会保留参数。演算只在浏览器内完成，不调用模型或外部工具。')}
      ${id==='swarm'?`<div id="mail-table">${mailTable(values)}</div>`:''}
      <div class="afterword"><h3>回到原理</h3><nav class="underlying">${map(c.steps,s=>node(s.node))}</nav>${cross(t,'lab')}</div>
      ${related(c)}${end(t,'lab')}</article>`;
  }
  function render(v){
    if(v.tab==='tree')return v.id==='all'?home():v.id==='nodes'?full():track(lib.tracks[v.id]);
    if(v.tab==='time')return timeline(v);
    if(v.tab==='lineage')return lineage(v);
    if(v.tab==='case')return scene(v);
    return experiment(v);
  }

  function keys(v){
    if(v.tab==='tree')return (lib.tracks[v.id]?[lib.tracks[v.id]]:T).flatMap(t=>t.nodes);
    if(v.tab==='time')return lib.landmarks.filter(p=>v.id==='all'||[v.id,v.other].includes(p.track)).map(p=>p.node);
    if(v.tab==='lineage'){
      const list=v.other?lib.passage(v.id,v.other,v.type):lib.pairings[v.id].filter(e=>!v.type||e.type===v.type);
      return [v.id,...(list||[]).map(e=>e.to)];
    }
    return lib.cases[v.id].steps.map(s=>s.node);
  }
  function suggestions(input){
    const query=simplify(input);
    if(!query||/^\d+$/.test(query))return [];
    const list=[];
    const match=(url,name,kind,terms)=>{
      if(simplify([name,...terms].join(' ')).includes(query))list.push({url,name,kind});
    };
    for(const t of T){
      const c=lib.cases[t.case],lab=labs[t.case];
      match('#tree/'+t.id,t.name,'主线',[t.title]);
      match('#case/'+c.id,c.title,'案例',[t.short,c.id,c.brief,t.name]);
      match('#lab/'+c.id,lab.title,'实验',[c.id,t.short,lab.intro,t.name]);
    }
    return list;
  }
  function wire(container,get,go,replace,top){
    const $=s=>container.querySelector(s);
    function changeLab(values){
      const id=get().id;
      const lab=labs[id],next=labInputs(id,values);
      replace('#lab/'+id+'/'+next.join('-'));
      const focus=document.activeElement?.dataset?.sample;
      for(const [i,n] of next.entries()){
        const el=$('#dial-'+i);
        el.value=n;
        if(!lab.controls[i].options){
          const caption=n+' '+lab.controls[i].unit;
          el.setAttribute('aria-valuetext',caption);
          el.parentNode.querySelector('output').value=caption;
        }
      }
      $('#lab-result').innerHTML=labResult(id,next);
      if(id==='swarm'){
        $('#mail-table').innerHTML=mailTable(next);
        if(focus!==undefined)$('[data-sample="'+focus+'"]').focus({preventScroll:true});
      }
    }
    container.addEventListener('click',e=>{
      const el=e.target.closest('button');
      if(!el)return;
      const {choice,preset,sample,period,jumpTop}=el.dataset;
      const {id,selection}=get();
      if(el.dataset.column){
        const last=el.dataset.column==='last',box=$('.turn-scroll');
        box.scrollLeft=last?box.scrollWidth:0;
        $('.time-sheet thead th:'+(last?'last-child':'nth-child(2)')+' a').focus({preventScroll:true});
      }
      if(choice){
        const selected=choice===selection?'':choice;
        replace('#case/'+id+(selected?'/'+selected:''));
        for(const b of container.querySelectorAll('[data-choice]'))b.setAttribute('aria-pressed',b.dataset.choice===selected);
        $('#consequence').innerHTML=feedback(lib.cases[id],selected);
        if(selected&&$('#consequence').getBoundingClientRect().bottom>window.innerHeight)$('#consequence').scrollIntoView({block:'nearest'});
      }
      if(preset!==undefined){
        const values=preset==='reset'?labs[id].initial:labs[id].presets[preset].slice(1);
        // The two policy switches act on the currently selected trace.
        if(id==='swarm'&&(preset==='0'||preset==='1'))values[0]=labInputs(id,selection)[0];
        changeLab(values);
      }
      if(sample!==undefined)changeLab([Number(sample),...labInputs(id,selection).slice(1)]);
      if(period){const s=$('#period-'+period);s.focus({preventScroll:true});s.scrollIntoView({block:'start'})}
      if(jumpTop!==undefined){top();$('#time-a').focus({preventScroll:true})}
    });
    document.addEventListener('click',e=>{
      const opened=$('.picker[open]');
      if(opened&&!opened.contains(e.target))opened.open=false;
    });
    container.addEventListener('toggle',e=>{
      const el=e.target;
      if(el.matches('.picker[open]')){
        for(const other of container.querySelectorAll('.picker[open]'))if(el!==other)other.open=false;
        el.querySelector('input').focus();
      }
    },true);
    container.addEventListener('keydown',e=>{
      const cell=e.target.closest('.time-sheet th,.time-sheet td');
      if(cell&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
        const delta={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
        if(!delta)return;
        e.preventDefault();
        let row=cell.parentNode.rowIndex,col=cell.cellIndex;
        const table=cell.closest('table');
        while(true){
          row+=delta[0];col+=delta[1];
          const next=table.rows[row]?.cells[col];
          if(!next)return;
          const a=next.querySelector('a');
          if(a){
            if(col===0)$('.turn-scroll').scrollLeft=0;
            a.focus({preventScroll:true});
            a.scrollIntoView({block:'nearest',inline:'nearest'});
            return;
          }
        }
      }
      const pick=e.target.closest('.picker[open]');
      if(!pick)return;
      if(e.key==='Escape'){e.preventDefault();pick.open=false;pick.querySelector('summary').focus()}
      if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();pick.querySelector('a')?.click()}
      if(['ArrowDown','ArrowUp'].includes(e.key)){
        e.preventDefault();
        const all=Array.from(pick.querySelectorAll('input,a'));
        all[Math.max(0,Math.min(all.length-1,all.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)))].focus();
      }
    });
    container.addEventListener('input',e=>{
      const el=e.target;
      if(el.matches('.picker input')){
        const target=el.closest('.picker');
        target.querySelector('.pick-options').innerHTML=pickerResults(el.value,get(),target.dataset.side);
      }
      if(el.hasAttribute('data-dial'))changeLab([...container.querySelectorAll('[data-dial]')].map(x=>Number(x.value)));
    });
    container.addEventListener('change',e=>{
      if(!['time-a','time-b'].includes(e.target.id))return;
      let a=$('#time-a').value,b=$('#time-b').value;
      if(a==='all'&&e.target.id==='time-b'){a=b;b=''}
      go('#time/'+a+(a!=='all'&&b!==a&&b?'/'+b:''));
      $('#'+e.target.id).focus({preventScroll:true});
    });
  }
  return {render,menu,keys,suggestions,wire};
}
