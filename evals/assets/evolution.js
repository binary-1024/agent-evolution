// Methods, measurement lenses and historical readings. Pure rendering is shared
// with the no-script handbook. Practice is deliberately a separate destination.
globalThis.evalEvolution=(db,ui,edition)=>{
  const {N,C,S,go,book,readNode,tags,yearRange,icon,fmt,escape:h,saveLink}=ui;
  const {methods,lenses,sections,eras,benchmarks}=db;
  const periods=eras.filter(e=>e.from);
  const index=rows=>new Map(rows.map(o=>[o.id,o]));
  const M=index(methods),L=index(lenses),G=index(sections),B=index(benchmarks);
  const terms=lenses.flatMap(l=>l.terms.map(t=>({...t,lens:l.id}))),T=index(terms);
  const turns=methods.flatMap(m=>m.points),total=turns.length;
  const arrow=icon('arrow',15),jump=icon('jump',13);
  const bySection=g=>methods.filter(m=>m.section===g.id);
  const tone=m=>'--tone:'+G.get(m.section).color;
  const years=m=>m.points[0].year+'–'+m.points.at(-1).year;
  const summary=(k,t,q='')=>`<div class="heading"><div><div class="kicker">${k}</div><h2>${h(t)}</h2>${q?`<p>${h(q)}</p>`:''}</div>${saveLink('')}</div>`;
  const rail=(title,body,foot='')=>`<aside class="rail"><div class="rail-inner"><h2>${title}</h2><nav>${body}</nav>${foot?`<p class="rail-foot">${foot}</p>`:''}</div></aside>`;
  const channel=(path,txt,num='',active=false,style='')=>`<a class="rail-link" href="#${path}" ${active?'aria-current="page"':''} style="${style}"><b>${num||icon('tree',16)}</b><span>${h(txt)}</span></a>`;
  const toc=m=>rail('评测技术史',channel('evolution','技术全景')+sections.map(g=>`<span class="branch-name">${g.title}</span>`+
    bySection(g).map(r=>channel('evolution/'+r.id,r.title,fmt(r.num),m===r,tone(r))).join('')).join(''),
    '年份取代表文献或版本的公开时间。先后排列提供阅读线索，不表示直接继承。');
  const rangeNote='1927 年是本册最早选入的统计文献。早期工作说明方法的来路。年份取所引版本的公开时间，同年内按主题排列。';
  const methodLink=(m,print=false)=>print?book('methods','method-'+m.id):go('evolution/'+m.id);
  const lensLink=(l,t,print=false)=>print?book('lenses',t?'term-'+t.id:'lens-'+l.id):go('lens/'+l.id+(t?'/'+t.id:''));
  const entry=(o,top='')=>`<a class="inline" href="${go(top+o.id)}">${h(o.name||o.title)} ${arrow}</a>`;
  const compact=(arr,print=false)=>`<div class="method-list">${arr.map(m=>`<a style="${tone(m)}" href="${methodLink(m,print)}"><small>${fmt(m.num)}</small><b>${h(m.title)}</b><span>${h(m.shift)}</span>${arrow}</a>`).join('')}</div>`;
  const benchLinks=arr=>`<nav class="bench-strip">${arr.map(b=>entry(b,'bench/')).join('')}</nav>`;

  // Each miniature uses a local, linear time scale. Stack co-dated readings.
  function spine(m,short=false){
    const first=m.points[0].year,span=m.points.at(-1).year-first;
    const dates=[...new Set(m.points.map(p=>p.year))];
    if(short){
      const positions=[];
      const circles=m.points.map(p=>{
        const x=100*(p.year-first)/(span||1);
        let row=0;
        while(x-(positions[row]??-100)<9)row++;
        positions[row]=x;
        return `<i style="left:${x.toFixed(2)}%;bottom:${3+row*5}px"><b title="${p.year} · ${h(p.label)}"></b></i>`;
      }).join('');
      return `<div class="spine-mini" aria-hidden="true"><time>${years(m)}</time><span>${circles}</span></div>`;
    }
    return `<nav class="spine" aria-label="按文献年份跳读">${dates.map(year=>{
      const points=m.points.filter(p=>p.year===year);
      const title=year+'　'+points.map(p=>p.label).join('、');
      return `<a href="${go('evolution/'+m.id+'/'+points[0].ref)}" title="${h(title)}" aria-label="${h(title)}"><i></i><time>${year}</time>${points.length>1?`<small>${points.length} 篇</small>`:''}</a>`;
    }).join('')}</nav>`;
  }
  function home(){
    const body=`<section class="method-home"><header class="atlas-guide">
      <h2>技术演进</h2><p>${methods.length} 条主线　·　${total} 个文献转折</p>
      <nav><a class="primer" href="#overview">读演进简史 ${arrow}</a><a href="#time">按年代看 ${arrow}</a><a href="#duet/state/trajectory">两条线对读 ${arrow}</a><a href="#tree/all">展开技术树 ${arrow}</a></nav></header>
      ${sections.map(g=>`<section class="method-band" style="--tone:${g.color}">
        <header><span>${fmt(g.num)}</span><h3>${g.title}</h3></header>
        ${bySection(g).map(m=>`<a class="method-slot" href="${methodLink(m)}">
          <h4><small>${fmt(m.num)}</small>${h(m.title)}</h4><p>${h(m.shift)}</p>${spine(m,true)}
          <div>${m.points.length} 个转折　·　${m.nodes.length} 个概念 ${arrow}</div></a>`).join('')}</section>`).join('')}
      <div class="method-end"><p>${rangeNote} 每条主线按自己的年份范围等比例标点，距离相近的文献叠排。同一概念可跨线阅读。</p>
        <nav><a class="inline" href="#matrix/dimension/method">视角交叉表 ${arrow}</a><a class="inline" href="#about">编选说明 ${arrow}</a><a class="inline" href="${book('methods')}">连续阅读 ${arrow}</a><a class="inline" href="#studio">实践附录 ${arrow}</a></nav>
      </div></section>`;
    return ['',body,''];
  }

  function facets(o,print=false){
    return `<dl class="facet-summary">${lenses.map(l=>`<div><dt><a href="${lensLink(l,null,print)}">${l.title}</a></dt>
      <dd>${o.facets[l.id].map(k=>`<a href="${lensLink(l,T.get(k),print)}">${T.get(k).title}</a>`).join('')}</dd></div>`).join('')}</dl>`;
  }
  function dateCard(m,p,{selected=false,print=false,pair=false}={}){
    const s=S[p.ref],n=N[p.node],label=h(p.label);
    return `<article class="method-event" style="${tone(m)}" ${print?'id="event-'+m.id+'-'+p.ref+'"':''} ${selected?'aria-current="location"':''}>
      ${pair?'':`<time>${p.year}</time>`}<div><h4><a href="${go('evolution/'+m.id+'/'+p.ref)}">${label}</a></h4>
      <p>${h(p.note)}</p><nav>
        <a href="${print?readNode(n):go('node/'+p.node)}" data-read="${n.id}">${h(n.name)} ${arrow}</a>
        <a href="${go('sources/'+p.ref)}" title="${h(s.title)}">资料 ${fmt(s.num,3)}</a>
        <a href="${h(s.url)}" title="${h(s.title)}" target="_blank" rel="noopener noreferrer">${h(s.kind)}原文 ${jump}</a>
      </nav></div>
    </article>`;
  }
  const termSection=(m,print=false)=>`<div class="method-node-list"><h3>延伸阅读</h3>
    ${m.chapters.map(k=>`<a href="${print?book(k):go('tree/'+k)}"><small>第 ${fmt(C[k].num)} 章</small><b>${h(C[k].title)}</b>${arrow}</a>`).join('')}
    <h4>相关基准</h4>${benchLinks(m.bench.map(k=>B.get(k)))}</div>`;
  function methodBody(m,ref,print=false){
    const peer=M.get(m.peer);
    return `<p class="method-open">${h(m.core)}</p>${print?'':spine(m)}
      <div class="chronicle-heading"><h3>方法怎样变化</h3><a class="inline" href="${go('duet/'+m.id+'/'+m.peer)}">与「${h(peer.title)}」对读 ${arrow}</a></div>
      <div class="method-events">${m.points.map(p=>dateCard(m,p,{selected:ref===p.ref,print})).join('')}</div>
      <div class="editor-note"><h3>怎样理解这条线</h3>
        <p>${h(m.example)}</p>
        <dl>${[['公开进展',m.now],['编者判断',m.view],['展望 2027–28',m.forecast]].map(([label,v])=>`<dt>${label}</dt><dd>${h(v)}</dd>`).join('')}</dl>
      </div>
      <div class="chronicle-heading"><h3>从五个视角看</h3><a class="inline" href="${print?book('lenses'):go('lens')}">评测视角索引 ${arrow}</a></div>
      ${facets(m,print)}${termSection(m,print)}`;
  }
  function method(id,ref){
    if(!id)return home();
    const m=M.get(id)||methods[0],next=methods[m.num];
    return [toc(m),`<div class="method-reader" style="${tone(m)}">${summary(`<a href="#evolution">技术演进</a><i></i>${fmt(m.num)} / ${G.get(m.section).title}　·　${years(m)}`,m.title,m.question)}
      ${methodBody(m,ref)}
      <nav class="pager"><a href="#evolution">${icon('back',15)} 技术全景</a><a href="${book('methods','method-'+m.id)}">研读手册</a>
      ${next?`<a href="${methodLink(next)}">${h(next.title)} ${arrow}</a>`:'<a href="#time">查看年表 →</a>'}</nav></div>`,m.title+' · 技术演进'];
  }
  const railYears=()=>rail('按时期阅读',eras.map(e=>`<a class="rail-link era-link" href="${go('time/'+e.id)}"><span><time>${yearRange(e)}</time>${e.title}</span><small>${db.nodes.filter(n=>n.era===e.id).length}</small></a>`).join(''),rangeNote);
  const eraPoints=(m,e)=>m.points.filter(p=>p.year>=e.from&&p.year<=e.to);
  function matrix(){
    const row=m=>`<tr style="${tone(m)}"><th scope="row"><a href="#evolution/${m.id}"><small>${fmt(m.num)}</small>${m.title}</a></th>
      ${periods.map(e=>{
        const points=eraPoints(m,e);
        const title=h([m.title,yearRange(e),points.length+' 处',...points.map(p=>p.label)].join('　'));
        return `<td>${points.length?`<a href="#evolution/${m.id}/${points[0].ref}" aria-label="${title}" title="${title}"><span>${points.length}</span></a>`:'<span aria-hidden="true">·</span>'}</td>`;
      }).join('')}</tr>`;
    const head=`<tr><th scope="col">技术主线</th>${periods.map(e=>`<th scope="col"><a href="#time/${e.id}">${String(yearRange(e)).replace('–','<br>–')}</a></th>`).join('')}</tr>`;
    return [railYears(),summary('CHRONOLOGY　/　'+total,'评测技术演进年表','点技术名读完整脉络，点数字从该时期的文献开始。年份取选用版本，不代表发明时间。')+
      `<nav class="matrix-start"><a href="#duet/state/trajectory" class="inline">终态与轨迹对读 ${arrow}</a><a href="#duet/preference/judge" class="inline">人工与模型评审 ${arrow}</a><a href="#histories" class="inline">切换到场景年表 ${arrow}</a></nav>
      <div class="matrix-jumps"><button type="button" data-era="0">← 早期</button><span>左右滑动查看年代</span><button type="button" data-era="1">近期 →</button></div>
      <div class="evidence-matrix method-matrix" role="region" aria-label="评测技术演进年表，可横向滚动" tabindex="0"><table><caption>按技术主线与时间段索引文献</caption>
      <thead>${head}</thead>${sections.map(g=>`<tbody>${bySection(g).map(row).join('')}</tbody>`).join('')}</table></div>
      <p class="bench-caution">数字按各条主线收录的解读计数。点表示本期没有选入。时期长短不一，疏密不能代表研究热度。${total} 个转折共引 ${new Set(turns.map(p=>p.ref)).size} 份不同资料。</p>`,'评测技术演进年表'];
  }
  function eraDetail(e){
    const entries=methods.filter(m=>eraPoints(m,e).length);
    return entries.length?`<details class="era-methods"><summary>这段时期的技术转折　·　${entries.length} 条主线</summary><nav>${entries.map(m=>entry({...m,id:m.id+'/'+eraPoints(m,e)[0].ref},'evolution/')).join('')}</nav></details>`:'';
  }
  function duet(id,key){
    const a=M.get(id)||M.get('state'), b=M.get(key)&&key!==a.id?M.get(key):M.get(a.peer);
    const select=(label,r)=>`<label><span>${label}</span><select aria-label="${label}">${sections.map(g=>`<optgroup label="${g.title}">${bySection(g).map(m=>`<option value="${m.id}" ${m===r?'selected':''}>${m.title}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
    const cols=fn=>[a,b].map(m=>`<div style="${tone(m)}">${fn(m)}</div>`).join('');
    const mobileHeading=m=>`<small><a href="${methodLink(m)}">${h(m.title)} ${arrow}</a></small>`;
    const dates=[...new Set([a,b].flatMap(m=>m.points.map(p=>p.year)))].sort((x,y)=>x-y);
    const intersection=l=>a.facets[l.id].filter(k=>b.facets[l.id].includes(k));
    const share=lenses.flatMap(l=>intersection(l).map(k=>`<a href="${lensLink(l,T.get(k))}">${h(T.get(k).title)}</a>`));
    const body=summary('<a href="#time">演进年表</a><i></i>两条线对读',a.title+' × '+b.title,'沿年份并读两种方法。空白仅表示该年未选入文献。')+
      `<form class="pick-two" id="method-choices">${select('技术甲',a)}${select('技术乙',b)}<button class="primary">对读 ${arrow}</button></form><p id="pick-error" role="alert"></p>
      <div class="shared-terms">共同关注　${share.join('')||'两条线的侧重点不同，当前索引没有共同标签。'}</div>
      <div class="method-duet">
      <div class="duet-row duet-head"><span>年代</span>${cols(m=>`<a href="${methodLink(m)}">${m.title} ${arrow}</a>`)}</div>
      <div class="duet-row duet-overview"><span>问题</span>${cols(m=>`${mobileHeading(m)}<p>${m.question}</p>`)}</div>
      ${dates.map(y=>`<div class="duet-row"><time>${y}</time>${cols(m=>{
        const points=m.points.filter(p=>p.year===y);
        return points.length?mobileHeading(m)+points.map(p=>dateCard(m,p,{pair:true})).join(''):'';
      })}</div>`).join('')}
      <div class="duet-row duet-overview"><span>判断</span>${cols(m=>`${mobileHeading(m)}<p>${m.view}</p>`)}</div>
      </div><nav class="pager"><a href="#time">返回年表</a><a href="#duet/${b.id}/${a.id}">交换两列 ${arrow}</a></nav>`;
    return [toc(a),body,a.title+' × '+b.title];
  }

  const matches=(arr,term)=>arr.filter(o=>o.facets[term.lens].includes(term.id));
  const lensRail=active=>rail('五个视角',channel('lens','总览与例子','',!active)+lenses.map((l,i)=>channel('lens/'+l.id,l.title,fmt(i+1),active===l)).join('')+
    channel('matrix/dimension/method','视角交叉表','×',active==='matrix')+channel('catalog','交叉查找','＋',active==='catalog'), '对象限定成绩的归属，维度描述要衡量的性质，内容规定具体任务，方法说明怎样取证，难点提醒哪些结论还站不住。');
  const termsOf=l=>l.terms.map(k=>T.get(k.id));
  const termNav=(l,selected,print=false)=>`<nav class="term-nav" aria-label="${l.title}">${termsOf(l).map(t=>`<a href="${lensLink(l,t,print)}" ${t===selected?'aria-current="page"':''}>${t.title}</a>`).join('')}</nav>`;
  function lensIntro(print=false){
    return `<div class="lens-explainer"><p>以 <a href="${go('bench/tau')}">τ-bench</a> 的航空改签为例。同一个任务，可以从五个角度拆开读。</p>
      ${lenses.map((l,i)=>`<div><a href="${lensLink(l,null,print)}"><small>${fmt(i+1)}</small><b>${l.title}</b>${arrow}</a>
        <div><h3>${l.question}</h3><p>${l.example}</p></div></div>`).join('')}
      <p class="lens-tip">读到“可靠性”，继续问怎么算。读到“重复运行”，继续问它要估计什么性质。维度和方法之间可以多对多。</p>
    </div>`;
  }
  const termText=(t,print=false)=>`<p>${t.core}</p><p class="term-limit">${t.limit}</p>
    ${tags(t.nodes.map(k=>N[k]),print)}`;
  const lookup=(term,print=false)=>{
    const focus=matches(methods,term),examples=matches(benchmarks,term);
    return `<div class="lens-examples">${focus.length?`<h4>相关技术史　<small>${focus.length}</small></h4>${compact(focus,print)}`:''}
      ${examples.length?`<h4>基准选读　<small>${examples.length}</small></h4>${benchLinks(examples)}`:'<p>本册所选基准未将这一项单独列为观察对象，可沿上方技术史查阅方法与研究。</p>'}
      <a class="inline" href="${go('catalog/'+term.id)}">叠加其他条件查找 ${arrow}</a></div>`;
  };
  function lens(id,key){
    const l=L.get(id),t=T.get(key)?.lens===l?.id?T.get(key):null;
    if(!l){
      return [lensRail(),summary('PERSPECTIVES　/　05','评测的五个视角','同一项评测，五种不同的问题。先读一项基准，再沿任一视角展开。')+
        `<nav class="matrix-start"><a href="#matrix/dimension/method" class="inline">视角交叉表 ${arrow}</a><a href="#catalog" class="inline">交叉查找技术和基准 ${arrow}</a><a href="${book('lenses')}" class="inline">连续阅读全部 ${terms.length} 项 ${arrow}</a></nav>
        ${lensIntro()}<section class="term-directory"><h3>分类索引</h3>${lenses.map(row=>`<a href="${lensLink(row)}">${row.title} ${arrow}</a>${termNav(row)}`).join('')}</section>${relationList()}`,'评测的五个视角'];
    }
    const content=summary(`<a href="#lens">五个视角</a><i></i>${fmt(lenses.indexOf(l)+1)}　/　${l.question}`,l.title,l.core);
    const termRows=termsOf(l).map(v=>`<article><h3><a href="${lensLink(l,v)}">${v.title} ${arrow}</a></h3>${termText(v)}
      <a href="${lensLink(l,v)}" class="term-count">${matches(methods,v).length} 条技术史 · ${matches(benchmarks,v).length} 项基准 ${arrow}</a></article>`).join('');
    return [lensRail(l),content+termNav(l,t)+(t?
      `<section class="term-detail"><h3>${t.title}</h3>${termText(t)}${lookup(t)}</section>`:
      `<div class="lens-note"><p><b>τ-bench</b>${l.example}</p><p>${l.limit}</p></div><div class="term-glossary">${termRows}</div>`)+
      `<nav class="pager"><a href="#lens">${icon('back',15)} 全部视角</a>${t?`<a href="${lensLink(l)}">展开所有${l.title} ${arrow}</a>`:`<a href="#catalog">交叉查找 ${arrow}</a>`}</nav>`,t?t.title+' · '+l.title:l.title];
  }
  function decodeTerms(key){
    const query=String(key||'').split('.');
    return lenses.map(l=>termsOf(l).find(t=>query.includes(t.id))).filter(Boolean);
  }
  const catalogURL=selected=>go('catalog'+(selected.length?'/'+selected.map(t=>t.id).join('.'):''));
  const subset=(arr,selected)=>selected.reduce(matches,arr);
  // Counts describe editorial co-tagging. A cell is a link to a reproducible filter.
  const pairURL=(a,b)=>go('matrix/'+a+'/'+b);
  const orderedPair=(x,y)=>[T.get(x),T.get(y)].sort((a,b)=>lenses.indexOf(L.get(a.lens))-lenses.indexOf(L.get(b.lens)));
  const gridLink=(a,b)=>pairURL(a,a===b?(a==='dimension'?'method':'dimension'):b);
  const relationList=(print=false)=>`<section class="axis-essays"><h3>十组交叉读法</h3><p>选择一对视角，查看哪些技术史和基准同时涉及它们。</p>
    ${db.intersections.map(v=>`<article><a href="${pairURL(v.row,v.column)}">
      <span>${L.get(v.row).title.slice(2)} × ${L.get(v.column).title.slice(2)}</span>
      <b>${h(v.question)}</b>${arrow}</a>
      ${print?`<p>${h(v.example)} <a class="inline" href="${methodLink(M.get(v.method),true)}">${M.get(v.method).title} ${arrow}</a></p>`:''}
    </article>`).join('')}</section>`;
  function crossTable(id,key){
    const v=db.intersections.find(o=>(o.row===id&&o.column===key)||(o.column===id&&o.row===key))||db.intersections[0];
    const reverse=v.column===id&&v.row===key;
    const row=L.get(reverse?v.column:v.row),col=L.get(reverse?v.row:v.column);
    const axis=(title,active,other,vertical)=>`<nav aria-label="选择${title}"><b>${title}</b>${lenses.map(l=>{
      const next=l===other?active:other;
      return `<a href="${vertical?pairURL(l.id,next.id):pairURL(next.id,l.id)}" ${l===active?'aria-current="true"':''}>${l.title.slice(2)}</a>`;
    }).join('')}</nav>`;
    const cell=(x,y)=>{
      const selected=orderedPair(x.id,y.id);
      const a=subset(methods,selected).length,b=subset(benchmarks,selected).length;
      const title=h(x.title+' × '+y.title+'，'+a+' 条技术史，'+b+' 项基准');
      const featured=selected.every(t=>t.id===v.x||t.id===v.y);
      if(!a&&!b)return `<td title="${title}"><span aria-label="未收录">·</span></td>`;
      return `<td${featured?' class="axis-example"':''}><a href="${catalogURL(selected)}" aria-label="${title}" title="${title}"><b>${a}</b><i>/</i><span>${b}</span></a></td>`;
    };
    const method=M.get(v.method);
    const pair=orderedPair(v.x,v.y);
    const rowLabel=row.title.slice(2),colLabel=col.title.slice(2);
    const name=row.title+' × '+col.title;
    const head=summary('<a href="#lens">五个视角</a><i></i>交叉表',name);
    const axes=`<div class="axis-options">${axis('按行读',row,col,true)}${axis('按列读',col,row,false)}
      <a class="inline" href="${pairURL(col.id,row.id)}">交换行列 ⇄</a></div>`;
    const explanation=`<article class="axis-note"><h3>${h(v.question)}</h3><p>${h(v.example)}</p>
      <nav><a class="inline" href="${catalogURL(pair)}">看示例　${T.get(reverse?v.y:v.x).title} × ${T.get(reverse?v.x:v.y).title} ${arrow}</a>
        <a class="inline" href="${methodLink(method)}">读技术史　${h(method.title)} ${arrow}</a></nav></article>`;
    const table=`<div class="axis-caption"><p>每格显示 <b>技术史数</b> / <strong>基准数</strong>。点数字查看条目，点行名或列名查定义。</p>
        <span>左右滑动浏览 <button type="button" data-axis-start>看首列</button><button type="button" data-axis-example>看示例列</button></span></div>
      <div class="axis-scroll" role="region" aria-label="${name}，可滚动" tabindex="0">
        <table class="axis-table" style="--columns:${col.terms.length}">
          <caption>${name}，同一条目可计入多格。点表示本册暂无匹配。</caption>
          <thead><tr><th scope="col"><a href="${lensLink(row)}">${rowLabel} ↓</a><a href="${lensLink(col)}">${colLabel} →</a></th>
            ${termsOf(col).map(t=>`<th scope="col"><a href="${lensLink(col,t)}">${t.title}</a></th>`).join('')}</tr></thead>
          <tbody>${termsOf(row).map(x=>`<tr><th scope="row"><a href="${lensLink(row,x)}">${x.title}</a></th>${termsOf(col).map(y=>cell(x,y)).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="bench-caution">每格统计同时有两个标签的条目，一项可进入多格。共现只提供阅读线索，不能证明一种方法适合某项任务。点表示本册没有匹配条目。数字不代表性能或研究热度。</p>`;
    return [lensRail('matrix'),head+axes+explanation+table+relationList(),name];
  }


  function results(selected){
    const a=subset(methods,selected),b=subset(benchmarks,selected);
    const count=`<p class="result-count" role="status">${selected.length?'同时符合 '+selected.length+' 项条件':'全部'}　·　${a.length} 条技术史　·　${b.length} 项基准</p>`;
    const explain=`<p class="bench-caution">按本册选取的任务协议标注。难点列出需要复核的风险。未匹配只表示没有相应标签，不能推断研究空白。</p>`;
    const remove=selected.map(t=>`<a href="${catalogURL(selected.filter(k=>k!==t))}" aria-label="移除${t.title}">${t.title} ×</a>`).join('');
    const ordered=b.map(r=>`<a href="${go('bench/'+r.id)}"><b>${h(r.name)} ${arrow}</b><span>${h(r.unit)}</span><small>${h(r.limit)}</small></a>`).join('');
    return `<div class="term-nav applied">${remove}</div>${count}${explain}
      ${!a.length&&!b.length?`<div class="lens-note"><p>可以放宽一个条件。下列数字是移除该条件后的匹配总数。</p>
       <nav class="bench-strip">${selected.map(t=>{
          const rest=selected.filter(x=>x!==t);
          return `<a class="inline" href="${catalogURL(rest)}">去掉“${t.title}” · ${subset([...methods,...benchmarks],rest).length} ${arrow}</a>`;
        }).join('')}</nav></div>`:''}
      ${a.length?`<h3>技术演进</h3>${compact(a)}`:''}${b.length?`<h3>基准与局限</h3><div class="catalog-hits">${ordered}</div>`:''}`;
  }
  function catalog(key){
    const selected=decodeTerms(key);
    const [row='dimension',col]=selected.map(t=>t.lens);
    const form=`<form class="atlas-filters" id="catalog-form">
      ${lenses.map(l=>`<label>${l.title}<select name="${l.id}"><option value="">不限</option>${termsOf(l).map(t=>`<option value="${t.id}" ${selected.includes(t)?'selected':''}>${t.title}</option>`).join('')}</select></label>`).join('')}
      <button class="primary">查找 ${arrow}</button><a href="#catalog" class="inline">重置</a>
    </form>`;
    return [lensRail('catalog'),summary('<a href="#lens">五个视角</a><i></i>联合索引','交叉查找技术和基准','选择任意几项，查看同时满足这些条件的方法与基准。每个结果都能回到相应的技术史或验收依据。')+form+
      `<nav class="bench-strip"><a href="${gridLink(row,col||'method')}" class="inline">视角交叉表 ${arrow}</a><a href="#catalog/team.efficiency.simulate" class="inline">团队 × 效率 × 仿真</a><a href="#catalog/agent.consistency.repeat" class="inline">智能体 × 可靠性 × 重复运行</a><a href="#catalog/judge.bias" class="inline">裁判 × 偏差</a></nav>
      <div id="catalog-results">${results(selected)}</div>`,'交叉查找'];
  }

  function overviewText(print=false){
    return `<div class="brief-history"><p class="brief-intro">模型交给我们一句话，智能体还能改变外面的世界。评测随之多了三个问题。哪些变化能证明它完成了任务？换一批任务还能做到吗？给它打分的人和程序又有多可靠？</p>
      <p class="bench-caution">这七段按代表工作分期。较早的统计、检索和程序验证是方法来源。几类证据至今仍然并用。</p>
      ${db.overview.map((v,i)=>`<article id="${v.id}">
      <div><time>${v.period}</time><span>${v.object}</span></div>
      <section><h3>${v.title}</h3><p>${v.core}</p>
      <dl><dt>观察什么</dt><dd>${v.evidence}</dd><dt>仍有何难</dt><dd>${v.limit}</dd></dl>
      <nav>${v.points.map(({method,ref})=>{
        const p=M.get(method).points.find(t=>t.ref===ref);
        return `<a href="${print?book('methods','event-'+method+'-'+ref):go('evolution/'+method+'/'+ref)}"><small>${p.year}</small>${h(p.label)} ${arrow}</a>`;
      }).join('')}</nav></section></article>`).join('')}</div>`;
  }
  function overview(id){
    const active=db.overview.find(v=>v.id===id);
    const menu=rail('评测技术简史',db.overview.map((v,i)=>channel('overview/'+v.id,v.object,fmt(i+1),active===v)).join(''),rangeNote);
    return [menu,summary('<a href="#evolution">技术演进</a><i></i>1927–2026','从一个答案到一整套系统')+overviewText()+
      `<nav class="pager"><a href="#evolution">读 24 条技术史</a><a href="#lens">从五个视角看评测 ${arrow}</a></nav>`,'评测技术简史'];
  }
  const pages=[
    {id:'methods',title:'评测技术演进',question:'沿 24 条技术线读方法如何改变、能证明什么、仍然漏掉什么。'},
    {id:'lenses',title:'评测的五个视角',question:'从对象、维度、内容、方法和难点，分开理解一项评测。'}
  ];
  function handbook(page){
    const isMethod=page.id==='methods';
    const links=isMethod?`<a class="toc-sub" href="${book('methods','brief')}">评测技术简史</a>`+methods.map(m=>`<a class="toc-sub" style="${tone(m)}" href="${methodLink(m,true)}">${fmt(m.num)}　${m.title}</a>`).join(''):
      lenses.map((l,i)=>`<a class="toc-sub" href="${lensLink(l,null,true)}">${fmt(i+1)}　${l.title}</a>${termsOf(l).map(t=>`<a class="toc-node" href="${lensLink(l,t,true)}">${t.title}</a>`).join('')}`).join('');
    const text=isMethod?`<section class="part" id="brief"><h2>评测技术简史</h2>${overviewText(true)}</section><p class="lead">${rangeNote} ${total} 个转折中，同一篇文献可以帮助理解多种方法。</p>`+
      methods.map(m=>`<section class="part method-reader" id="method-${m.id}" style="${tone(m)}">
        <div class="kicker">${fmt(m.num)}　/　${G.get(m.section).title}　·　${years(m)}${saveLink('method-'+m.id)}</div>
        <h2><a href="${go('evolution/'+m.id)}">${h(m.title)}</a></h2><p class="problem">${h(m.question)}</p>${methodBody(m,null,true)}</section>`).join(''):
      lensIntro(true)+relationList(true)+lenses.map((l,i)=>`<section class="part" id="lens-${l.id}"><div class="kicker">${fmt(i+1)}　/　${l.question}${saveLink('lens-'+l.id)}</div><h2>${l.title}</h2>
        <p class="lead">${l.core}</p><p>${l.limit}</p>${termNav(l,null,true)}
        ${termsOf(l).map(t=>`<section id="term-${t.id}" class="term-detail"><h3>${t.title}</h3>${termText(t,true)}${lookup(t,true)}</section>`).join('')}</section>`).join('');
    const peer=pages[isMethod?1:0];
    return `<div class="reader-grid"><aside><nav class="toc"><a class="back" href="${book()}">${icon('back',15)} 手册总目录</a>
      <a class="toc-title" href="${book(page.id)}">${page.title}</a>${links}</nav></aside><section class="paper">
      <div class="kicker">研读手册<i></i>技术导读 ${saveLink('')}</div><h1>${page.title}</h1><p class="problem">${page.question}</p>
      <nav class="matrix-start"><a class="inline" href="${go(isMethod?'time':'catalog')}">${isMethod?'交互年表':'交叉查找'} ${arrow}</a>
      <a class="inline" href="${book(peer.id)}">${peer.title} ${arrow}</a></nav>
      ${text}<nav class="pager"><a href="${book()}">手册目录</a><a href="${book(peer.id)}">${peer.title} ${arrow}</a></nav></section></div>`;
  }
  // Two real fixtures from the lab. The plot shows the net cumulative signed events,
  // independently of the final statement. The axes stay fixed between comparisons.
  function balance(db){
    const paths=['refund-clean','refund-twice'].map(id=>{
      const row=db.trials.find(t=>t.id===id);
      const events=row.events.filter(e=>e.source==='ledger');
      let v=0,path='M70 172',marks='';
      for(const [i,e] of events.entries()){
        const x=[133,255,380][i];
        v+=(e.action==='credit'?1:-1)*e.value/100;
        const y=172-v*.85;
        path+=`H${x}V${y}`;
        marks+=`<circle cx="${x}" cy="${y}" r="4.5" fill="currentColor"/><text x="${x+13}" y="${y-13}">${e.action==='credit'?'+':'−'}${e.value/100}</text>`;
      }
      return `<g class="curve" data-curve="${id}"><path d="${path}H510" stroke="currentColor" stroke-linejoin="round" stroke-width="3" fill="none"/>${marks}<circle cx="510" cy="${172-v*.85}" r="5" fill="currentColor"/></g>`;
    });
    return `<figure class="balance">
      <div class="plate-head"><b>一笔退款，两个过程</b><span>累计净退款 / 元</span></div>
      <svg viewBox="0 0 540 197" role="img" aria-label="一次入账直接到 80 元。重复入账后从 160 元冲回到 80 元。两条路径终点相同。">
      <g class="axis">${[160,80,0].map(v=>`<text x="50" y="${177-v*.85}" text-anchor="end">${v}</text><path d="M66 ${172-v*.85}H522" stroke="#c9d2d4" stroke-dasharray="3 4"/>`).join('')}</g>
      ${paths.join('')}</svg>
      <figcaption><div role="group" aria-label="比较两份退款记录"><button data-show="refund-clean" aria-pressed="false">只退一笔</button><button data-show="refund-twice" aria-pressed="true">两笔再冲正</button></div><a href="#case/refund/refund-twice" id="open-story">核对流水 →</a></figcaption>
      <p id="balance-note" role="status">净额相同。第二次入账后再冲正，仍然多退过一次。</p>
    </figure>`;
  }

  function mountStudio(root){
    const figure=root.querySelector('.balance');
    function selectPath(selected){
      figure.dataset.focus=selected;
      for(const b of figure.querySelectorAll('[data-show]'))b.setAttribute('aria-pressed',String(b.dataset.show===selected));
      root.querySelector('#balance-note').textContent=selected==='refund-clean'?
        '只有一笔入账，净额 80 元。还须查验户名、金额与授权。':
        '净额相同。第二次入账后再冲正，仍然多退过一次。';
      root.querySelector('#open-story').href='#case/refund/'+selected;
    }
    for(const b of figure.querySelectorAll('[data-show]'))b.onclick=()=>selectPath(b.dataset.show);
    selectPath('refund-twice');
  }
  const practice=[
    ['design','场景设计','十二种任务的对照条件、判据与文献'],
    ['histories','场景年表','按使用场景回看方法演进'],
    ['case/refund','案例判读','逐步查看一条记录能证明什么'],
    ['lab','交互实验','改变参数，比较指标与前提'],
    ['work','评测工作台','在本地分析任务、轨迹和独立标注'],
    ['work/plan','发布审查','从试验排程追到一次回归判断'],
    ['practice','独立练习','读十二份记录，再复核判读分歧'],
    ['tour','阅读路线','按关心的问题串联不同章节']
  ];
  function studio(){
    return [rail('实践附录',practice.map(([key,label],i)=>channel(key,label,fmt(i+1))).join('')),
      summary('APPENDIX','评测实践','展开一个应用，看不同证据会怎样改变结论。这里的运行记录和实验数字用于教学。')+
      `<div class="studio"><nav>${practice.map(([key,label,q])=>`<a href="#${key}"><b>${label} ${arrow}</b><span>${q}</span></a>`).join('')}</nav>
        ${balance(db)}</div>`,'评测实践'];
  }
  const references=methods.flatMap(m=>m.points.map(p=>({title:'技术史 · '+m.title+' / '+p.label,question:p.note,href:'#evolution/'+m.id+'/'+p.ref,refs:[p.ref]})));
  const search=[
    {title:'评测技术简史',question:'从一个答案到一整套系统',href:'#overview',isHistory:true},
    ...db.overview.map(v=>({title:'简史 · '+v.title,question:v.object+' · '+v.evidence,href:'#overview/'+v.id,isHistory:true})),
    ...methods.map(m=>({title:'技术史 · '+m.title,question:m.shift+'。'+m.question,en:m.en,href:methodLink(m),isHistory:true})),
    ...lenses.map(l=>({title:l.title,question:l.question,href:lensLink(l),isHistory:true,en:l.title.replace('评测','测评')})),
    ...terms.map(t=>({title:L.get(t.lens).title+' · '+t.title,question:t.core,href:lensLink(L.get(t.lens),t)})),
    {title:'视角交叉表',question:'评测维度、对象、内容、方法与难点的十组对读',href:'#matrix/dimension/method'},
    {title:'交叉查找技术和基准',question:'按五个视角组合检索',href:'#catalog'},
    ...references,...practice.map(([key,title,question])=>({title,question,href:go(key)}))
  ];
  function mount(tab,id,ref,root){
    const mark={overview:'evolution',duet:'time',catalog:'lens',matrix:'lens',case:'studio',work:'studio',lab:'studio',design:'studio',history:'studio',histories:'studio',parallel:'studio',practice:'studio',tour:'studio'};
    if(Object.hasOwn(mark,tab))document.querySelector('[data-nav="'+mark[tab]+'"]').setAttribute('aria-current','page');
    if(tab==='evolution'&&ref){
      const year=M.get(id)?.points.find(p=>p.ref===ref)?.year;
      for(const time of root.querySelectorAll('.spine time'))if(+time.textContent===year)time.parentNode.setAttribute('aria-current','location');
      root.querySelector('.method-event[aria-current]')?.scrollIntoView({block:'center'});
    }
    if(tab==='overview'&&db.overview.some(v=>v.id===id))document.getElementById(id)?.scrollIntoView({block:'start'});
    if(tab==='studio')mountStudio(root);
    if(tab==='matrix'){
      const region=root.querySelector('.axis-scroll'),example=root.querySelector('.axis-example');
      const reveal=()=>{
        const first=region.querySelector('th').offsetWidth;
        const left=example.getBoundingClientRect().left-region.getBoundingClientRect().left+region.scrollLeft;
        const cell=example.getBoundingClientRect().width;
        const before=Math.floor(((region.clientWidth-first)/cell-.99)/2);
        region.scrollLeft=Math.round(left-first-before*cell);
      };
      root.querySelector('[data-axis-example]').onclick=reveal;
      root.querySelector('[data-axis-start]').onclick=()=>{region.scrollLeft=0;};
      if(region.scrollWidth>region.clientWidth)reveal();
    }
    const duet=root.querySelector('#method-choices');
    if(duet)duet.onsubmit=e=>{
      e.preventDefault();
      const [a,b]=[...duet.querySelectorAll('select')].map(s=>s.value);
      root.querySelector('#pick-error').textContent=a===b?'请选择两条不同的技术线。':'';
      if(a!==b)location.hash='duet/'+a+'/'+b;
    };
    const catalogForm=root.querySelector('#catalog-form');
    if(catalogForm)catalogForm.onsubmit=e=>{
      e.preventDefault();
      const values=[...new FormData(catalogForm).values()].map(k=>T.get(k)).filter(Boolean);
      const url=catalogURL(values);
      if(location.hash!==url)location.hash=url;
      else root.querySelector('#catalog-results').scrollIntoView({block:'start'});
    };
  }
  return {pages,handbook,matrix,eraDetail,facets,search,references,mount,views:{evolution:method,overview,lens,duet,catalog,matrix:crossTable,studio}};
};
