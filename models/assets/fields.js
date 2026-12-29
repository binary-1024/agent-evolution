// A field is a reading path across the technical tree. No concept text is duplicated.
globalThis.atlasExtension=(db,ui,offline)=>{
  'use strict';
  const {fields,crossings}=db;
  const {N,C,S,fmt,escape:h,icon,analysis,book,go,readNode,saveLink,tag}=ui;
  const sections=[...new Set(fields.map(f=>f.section))];
  const F=new Map(fields.map(f=>[f.id,f])),K=new Map(crossings.map(k=>[k.id,k]));
  const exhibits=f=>crossings.filter(k=>k.parts.some(p=>p.field===f.id));
  const arrow=icon('arrow',15);
  const years=f=>f.points[0].year+'–'+f.points.at(-1).year;
  const orient=(f,g)=>go('parallel/'+f.id+'/'+(g?.id||f.peer));
  const topic=id=>go('field/'+id),example=id=>go('cross/'+id);
  const nodeUrl=(id,print)=>print?readNode(N[id]):go('node/'+id);
  const intro=(badge,title,q)=>`<div class="heading"><div><div class="kicker">${badge}</div><h2>${h(title)}</h2><p>${h(q)}</p></div>${saveLink('')}</div>`;
  const rest=(v,title)=>`<section class="reading-after"><h3>${title}</h3>${analysis(v).replace(`<p>${h(v.core)}</p>`,'')}</section>`;
  const navRow=(href,caption,extra='')=>`<a href="${href}"><b>${h(caption)}</b>${h(extra)} ${arrow}</a>`;
  const rail=(list,here,cases=false)=>`<aside class="rail"><div class="rail-inner"><h2>${cases?'交汇案例':'领域史'}</h2>
    <nav><a class="rail-link" href="${go(cases?'cross':'field')}">${icon('back',16)} <span>${cases?'全部案例':'领域全景'}</span></a>${list.map(v=>
      `<a class="rail-link" style="--tone:${v.color||'var(--rust)'}" href="${cases?example(v.id):topic(v.id)}"${here===v?' aria-current="page"':''}><b>${fmt(v.num)}</b><span>${h(v.title)}</span>${cases?'':`<small>${v.nodes.length}</small>`}</a>`).join('')}</nav>
    <p class="rail-foot"><a href="${go(cases?'field':'parallel')}">${cases?'沿领域阅读':'两条线并排读'} ${arrow}</a></p></div></aside>`;
  const fieldLink=(f,print=false)=>print?book('fields','field-'+f.id):topic(f.id);
  const crossingLink=(c,print=false)=>print?book('crossings','cross-'+c.id):example(c.id);

  // Each small track has its own year scale. Stack same-year works instead of hiding them.
  const track=f=>{
    const first=f.points[0].year,duration=f.points.at(-1).year-first;
    const ends=[];
    const points=f.points.map(p=>{
      const x=(p.year-first)/duration*140+4;
      let level=ends.findIndex(last=>x-last>=4.4);
      if(level<0)level=ends.length;
      ends[level]=x;
      return {x,level};
    });
    const y=2.4+4.5*(Math.max(3,ends.length)-1);
    return `<svg class="date-thread" viewBox="0 0 148 ${y+4}" aria-hidden="true"><path d="M4 ${y}H144" stroke="currentColor" stroke-width=".8" opacity=".45"/>${points.map(({x,level})=>
      `<circle cx="${x.toFixed(1)}" cy="${(y-4.5*level).toFixed(1)}" r="2.1" fill="currentColor"/>`).join('')}</svg>`;
  };
  const fieldCell=f=>`<a href="${topic(f.id)}" class="field-cell" style="--tone:${f.color}">
    <div><small>${fmt(f.num)}</small><h4>${h(f.title)}</h4></div>
    <div class="date-range"><time>${years(f)}</time>${track(f)}</div>
    <p>${h(f.question)}</p><span class="cell-foot">${f.points.length} 站　·　${f.nodes.length} 个概念 ${arrow}</span></a>`;
  const caseCell=c=>`<a class="case-cell" href="${example(c.id)}"><small>案例 ${fmt(c.num)}　/　${c.parts.length} 个领域</small><h3>${h(c.title)} ${arrow}</h3><p>${h(c.question)}</p></a>`;
  function overview(){
    return ['',`<section class="field-index">
      <div class="index-head"><h2>领域索引</h2><p>圆点标出文献年份。每条线按自己的时间跨度展开，同一概念可跨领域。</p>
      <nav><a href="#time">演进年表 ${arrow}</a><a href="${go('parallel')}">两条线并排读 ${arrow}</a><a href="${go('tree')}">看技术树 ${arrow}</a></nav></div>
      ${sections.map((s,i)=>`<section class="field-shelf">
        <h3><span>${fmt(i+1)}</span>${s}</h3>${fields.filter(f=>f.section===s).map(fieldCell).join('')}</section>`).join('')}
      <div class="index-head"><h2>交汇案例</h2><p>从一次具体的成败，找出几条技术线各自承担的工作。</p><nav><a href="${go('cross')}">全部 ${crossings.length} 篇 ${arrow}</a></nav></div>
      <div class="case-index">${[K.get('cup'),K.get('swarm'),K.get('rain')].map(caseCell).join('')}</div>
      <nav class="index-foot"><a href="${go('time')}">查看全景年表</a><a href="${go('map')}">找两个概念之间的路径</a><a href="${go('lineage')}">查模型与版本谱系</a><a href="${go('about')}">编选说明</a></nav>
      </section>`,''];
  }
  function point(p,f,print=false,selected=false){
    const s=S[p.ref];
    return `<li class="field-point" style="--tone:${f.color}"${selected?' aria-current="step"':''}>
      <time>${p.year}</time><div><a class="point-link" data-read="${p.node}" href="${nodeUrl(p.node,print)}"><strong>${h(p.label)}</strong>${arrow}</a>
      <p>${h(p.note)}</p><div class="point-links"><a href="${nodeUrl(p.node,print)}">${h(N[p.node].name)}</a>
      <a title="${h(s.title)}" href="${go('sources/'+p.ref)}">文献 ${fmt(s.num,3)}</a></div></div></li>`;
  }
  function catalog(f,print=false){
    const ids=new Set(f.nodes);
    return `<section class="field-catalog"><h3>领域概念索引 <small>${ids.size}</small></h3>
    ${db.chapters.flatMap(c=>{
      const ks=c.groups.flatMap(g=>g.nodes).filter(k=>ids.has(k));
      if(!ks.length)return [];
      return `<details class="field-chapter"><summary><b>${fmt(c.num)}</b>${h(c.title)} <small>${ks.length}</small></summary>
      <div class="tags">${ks.map(k=>tag(N[k],print)).join('')}<a class="inline" href="${book(c.id)}">连读第 ${c.num} 章 ${arrow}</a></div></details>`;
    }).join('')}</section>`;
  }
  function fieldBody(f,at='',print=false){
    const peer=F.get(f.peer),stories=exhibits(f);
    const anchored=db.labs.filter(lab=>lab.nodes.some(id=>f.points.some(p=>p.node===id)));
    const labs=anchored.length?anchored:db.labs.filter(lab=>lab.nodes.some(id=>f.nodes.includes(id))).slice(0,3);
    return `<div style="--tone:${f.color}" class="field-reading">
${print?'':intro(`<a href="#field">领域 ${fmt(f.num)}</a>　/　${h(f.section)}　/　${h(f.en)}`,f.title,f.question)}
      <p class="field-lead">${h(f.core)}</p>
      <nav class="next-links"><a href="${orient(f,peer)}">与「${peer.title}」并排读 ${arrow}</a>${print?'':`<a href="${book('fields','field-'+f.id)}">${icon('book',16)} 手册连读</a>`}</nav>
      <div class="field-rule"><h3>${f.points.length} 个转折</h3><span>年份取所引资料，点标题读原理与例子</span></div>
      <ol class="field-points">${f.points.map(p=>point(p,f,print,at===p.node)).join('')}</ol>
      ${rest(f,'从这段历史看今天')}
      <nav class="crossrefs">${stories.map(c=>navRow(crossingLink(c,print),'交汇案例',c.title)).join('')}${labs.map(l=>navRow(go('lab/'+l.id),'实验',l.title)).join('')}</nav>
      ${catalog(f,print)}
      </div>`;
  }
  function field(id,at){
    const f=F.get(id);
    if(!f)return overview();
    return [rail(fields,f),fieldBody(f,at),f.title+' · 领域史'];
  }
  function crossingBody(c,print=false){
    const labIds={cup:'servo',meeting:'ctc-repeat',umbrella:'edit-mask',screen:'drift',swarm:'trail',rain:'weather',proofreader:'rule-chain',board:'search-width',release:'cost',detour:'simpson',museum:'paired-images',benchtest:'interval'};
    const lab=db.labs.find(l=>l.id===labIds[c.id]);
    return `<article class="cross-reading" style="--tone:var(--rust)">
${print?'':intro(`<a href="#cross">交汇案例 ${fmt(c.num)}</a>　/　${c.parts.length} 个领域`,c.title,c.question)}
    <p class="field-lead">${h(c.core)}</p>
    <nav class="next-links"><a href="${nodeUrl(c.focus,print)}" data-read="${c.focus}">核心概念　${h(N[c.focus].name)} ${arrow}</a>
    ${print?'':`<a href="${book('crossings','cross-'+c.id)}">${icon('book',16)} 手册连读</a>`}</nav>
    <ol class="case-steps">${c.parts.map((p,i)=>{
      const f=F.get(p.field);
      return `<li style="--tone:${f.color}"><a class="step-field" href="${fieldLink(f,print)}"><small>${fmt(i+1)}</small>${h(f.title)}</a><div>
        <a class="point-link" data-read="${p.node}" href="${nodeUrl(p.node,print)}"><strong>${h(p.role)}</strong> ${arrow}</a><p>${h(p.note)}</p><a class="minor" href="${nodeUrl(p.node,print)}">${h(N[p.node].name)}</a></div></li>`;
    }).join('')}</ol>
    ${rest(c,'怎样检验这次协作')}
    <nav class="crossrefs">${navRow(go('lab/'+lab.id),'动手实验',lab.title)}${navRow(orient(F.get(c.parts[0].field),F.get(c.parts[1].field)),'双线','并排读前两个领域')}
    ${navRow(go('map/'+c.focus+'/'+c.parts.at(-1).node),'关联图','在技术树中找连接')}${ui.evaluationDesigns('cross/'+c.id).map(row=>navRow(...row)).join('')}
    ${navRow(crossingLink(crossings[c.num%crossings.length],print),'下一篇',crossings[c.num%crossings.length].title)}</nav></article>`;
  }
  function cross(id){
    const c=K.get(id);
    if(!c)return ['',`<section class="case-listing">${intro('FIELD NOTES　/　'+crossings.length+' 篇','交汇案例','从具体任务看多个领域如何协作。案例为教学设定，文献支持其中的方法。')}
      <div class="case-index">${crossings.map(caseCell).join('')}</div></section>`,'交汇案例'];
    return [rail(crossings,c,true),crossingBody(c),c.title];
  }

  function compareFields(a,b){
    const left=new Set(a.nodes),right=new Set(b.nodes);
    const common=a.nodes.filter(id=>right.has(id));
    const edges=db.links.flatMap(({start:x,end:y,relation,note})=>{
      // Only exclusive endpoints count here. Membership overlap is listed separately.
      if(left.has(x)&&right.has(y)&&!left.has(y)&&!right.has(x))return [{x,y,relation,note}];
      if(left.has(y)&&right.has(x)&&!left.has(x)&&!right.has(y))return [{x:y,y:x,relation,note}];
      return [];
    });
    const rows=[...new Set([...a.points,...b.points].map(p=>p.year))].sort((x,y)=>x-y)
      .map(year=>({year,columns:[a,b].map(f=>f.points.filter(p=>p.year===year))}));
    return {common,edges,rows};
  }
  function parallel(id,other){
    const a=F.get(id)||F.get('vision');
    const b=F.get(other)&&other!==a.id?F.get(other):F.get(a.peer);
    const {common,edges,rows}=compareFields(a,b);
    const options=(f,exclude)=>sections.map(s=>`<optgroup label="${s}">${fields.filter(x=>x.section===s&&x!==exclude).map(g=>`<option value="${g.id}"${g===f?' selected':''}>${h(g.title)}</option>`).join('')}</optgroup>`).join('');
    const control=(f,g,side)=>`<div style="--tone:${f.color}" class="parallel-choice">
      <select aria-label="${side}侧领域" data-compare>${options(f,g)}</select>
      <a class="minor" href="${topic(f.id)}">单独读这条线 ${arrow}</a></div>`;
    const cell=(ps,f)=>`<div style="--tone:${f.color}">${ps.map(p=>`<article><a class="point-link" data-read="${p.node}" href="${nodeUrl(p.node)}"><strong>${h(p.label)}</strong>${arrow}</a><p>${h(p.note)}</p>
       <a href="${go('field/'+f.id+'/'+p.node)}" class="minor">回到领域史 · ${p.year}</a></article>`).join('')}</div>`;
    const pair=(x,y,label)=>`<a href="${orient(F.get(x),F.get(y))}">${label}</a>`;
    const stories=exhibits(a).filter(c=>c.parts.some(p=>p.field===b.id));
    return ['',`<section class="duet">
      ${intro('PARALLEL HISTORIES　/　'+fields.length+' 个领域','两条线并排读','任选两个领域。只列出两边选读的文献年份，留白表示这一年未选入代表作。')}
      <nav class="couples">${pair('vision','language','视觉 × 语言')}${pair('multimodal','embodied','多模态 × 具身')}${pair('video','worlds','视频 × 世界模型')}${pair('planning','rl','规划 × 强化学习')}</nav>
      <div class="parallel-controls">${control(a,b,'左')}<a class="swap" aria-label="交换左右两侧" href="${orient(b,a)}">⇄</a>${control(b,a,'右')}</div>
      <section class="common-read">
      ${common.length?`<details><summary>共同收录的 ${common.length} 个概念</summary><div class="tags">${common.map(k=>tag(N[k])).join('')}</div></details>`:''}
      ${edges.length?`<details><summary>两边独有概念间的 ${edges.length} 条关联</summary><div class="edge-list">${edges.map(e=>`<a href="${go('map/'+e.x+'/'+e.y)}"><b>${h(N[e.x].name)} · ${h(N[e.y].name)}</b><p>${h(e.note)}</p></a>`).join('')}</div></details>`:''}
      ${!common.length&&!edges.length?`<p>两边未收录共同概念或直接连线。<a class="inline" href="${go('map/'+a.points.at(-1).node+'/'+b.points.at(-1).node)}">在关联图中查间接路径 ${arrow}</a></p>`:''}
      ${stories.length?`<nav class="next-links">${stories.map(c=>`<a href="${example(c.id)}">交汇 · ${h(c.title)} ${arrow}</a>`).join('')}</nav>`:''}
      </section>
      <ol class="parallel-rows">${rows.map(r=>`<li>${cell(r.columns[0],a)}<time>${r.year}</time>${cell(r.columns[1],b)}</li>`).join('')}</ol>
      <nav class="next-links"><a href="${topic(a.id)}">读完「${a.title}」 ${arrow}</a><a href="${topic(b.id)}">读完「${b.title}」 ${arrow}</a></nav>
      </section>`,a.title+' × '+b.title];
  }
  const periods=db.eras.filter(e=>e.from);
  const slots=fields.map(f=>periods.map(e=>f.points.filter(p=>p.year>=e.from&&p.year<=e.to)));
  let lastCell=null;
  const toEra=(e,f)=>go('time/'+e.id+(f?'/'+f.id:''));
  const range=e=>e.from===e.to?e.from:e.from+'–'+e.to;
  const eraMark=e=>`<b>${e.from}</b>${e.to===e.from?'':`<small>–${e.to}</small>`}`;
  const stageSummary=(f,e,ps)=>`<span>${h(f.title)}　/　${range(e)}</span> ${ps.map(p=>h(p.label)+'（'+p.year+'）').join('、')}`;
  function matrix(){
    const count=fields.reduce((size,f)=>size+f.points.length,0);
    const caption=`点圆点看转折，点年份读时代，点行名读领域史。`;
    return ['',`<section class="constellation">
      ${intro('TIMELINE　/　'+periods.length+' 个时期','人工智能演进年表',fields.length+' 个领域，'+count+' 个转折。同一列代表同一时期，各列的年数不同。空白表示这次没有选入文献。')}
      <nav class="next-links"><a href="${toEra(periods[0])}">按年代顺读 ${arrow}</a><a href="${go('time/era-cross')}">跨期概念 ${arrow}</a><a href="${go('parallel')}">选两个领域细读 ${arrow}</a></nav>
      <div class="period-caption" aria-live="polite" data-guide>${caption}</div>
      <div class="period-jumps" aria-label="快速定位年份" role="group">跳到${[0,periods.findIndex(e=>e.from===2000),periods.findIndex(e=>e.from===2020),periods.length-1].map(i=>`<button type="button" data-column="${i}">${periods[i].from}</button>`).join('')}</div>
      <div class="period-window">
        <table class="period-grid"><caption>${caption} 圆点内的数字表示多项转折。</caption>
          <thead><tr><th scope="col">领域　/　年代</th>${periods.map((e,i)=>`<th scope="col"><a data-era="${i}" aria-label="${range(e)} ${h(e.title)}" href="${toEra(e)}">${eraMark(e)}</a></th>`).join('')}</tr></thead>
          <tbody>${fields.map((f,i)=>`<tr style="--tone:${f.color}"><th scope="row"><a href="${topic(f.id)}">${h(f.title)}</a></th>${slots[i].map((ps,j)=>{
            const e=periods[j];
            const name=f.title+'，'+range(e)+'，'+ps.map(p=>p.label).join('，');
            return `<td>${ps.length?`<a class="period-spot" data-row="${i}" data-era="${j}" href="${toEra(e,f)}" aria-label="${h(name)}"><span>${ps.length>1?ps.length:''}</span></a>`:''}</td>`;
          }).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="period-foot">一个小点代表一项转折，数字代表多项。同一文献可入选多个领域。<span>左右滑动查看各年代。</span>聚焦表格内的链接后，可用方向键移动。</p>
      </section>`,'人工智能演进年表'];
  }
  function mountGrid(root){
    const wrap=root.querySelector('.period-window'),guide=root.querySelector('[data-guide]');
    const old=guide.textContent;
    const cols=[...wrap.querySelectorAll('thead [data-era]')];
    let focus=null;
    function pointAt(target){
      if(focus===target)return;
      if(focus)cols[focus.dataset.era].classList.remove('on');
      focus=target;
      if(target){
        const j=Number(target.dataset.era),i=Number(target.dataset.row),e=periods[j];
        cols[j].classList.add('on');
        guide.innerHTML=fields[i]?stageSummary(fields[i],e,slots[i][j]):`<span>${range(e)}</span>　${h(e.title)}`;
      }else guide.textContent=old;
    }
    const table=wrap.querySelector('table');
    const pick=(r,c)=>table.rows[r]?.cells[c]?.querySelector('a');
    // Skip empty years on the current row, and empty fields in the current column.
    table.addEventListener('keydown',event=>{
      if(event.metaKey||event.altKey||event.ctrlKey||event.shiftKey)return;
      const move={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowDown:[1,0],ArrowUp:[-1,0]}[event.key];
      const cell=event.target.closest('td,th');
      if(!move||!cell)return;
      event.preventDefault();
      let r=cell.parentElement.rowIndex,c=cell.cellIndex;
      while(table.rows[r+=move[0]]?.cells[c+=move[1]]){
        const item=pick(r,c);
        if(item){
          item.focus({preventScroll:true});
          item.scrollIntoView({block:'nearest',inline:'nearest'});
          break;
        }
      }
    });
    const jumps=root.querySelector('.period-jumps');
    for(const button of jumps.querySelectorAll('button')){
      button.addEventListener('click',()=>{
        const col=cols[Number(button.dataset.column)];
        wrap.scrollLeft=col.parentElement.offsetLeft-table.rows[0].cells[0].offsetWidth;
        col.focus({preventScroll:true});
      });
    }
    wrap.addEventListener('click',e=>{
      const a=e.target.closest('a');
      if(a)lastCell={x:wrap.scrollLeft,y:wrap.scrollTop,top:wrap.getBoundingClientRect().top,hash:a.hash,keyboard:e.detail===0};
    });
    for(const name of ['mouseover','focusin'])wrap.addEventListener(name,e=>pointAt(e.target.closest('a[data-era]')));
    for(const name of ['mouseleave','focusout'])wrap.addEventListener(name,()=>pointAt(null));
    if(lastCell){
      wrap.scrollLeft=lastCell.x;
      wrap.scrollTop=lastCell.y;

      const spot=[...wrap.querySelectorAll('a')].find(a=>a.hash===lastCell.hash);
      spot?.classList.add('seen');
      if(spot?.hasAttribute('data-era'))pointAt(spot);
      if(lastCell.keyboard)spot?.focus({preventScroll:true});
      // Captions wrap on narrow screens. Keep the table at its previous screen position.
      scrollBy(0,wrap.getBoundingClientRect().top-lastCell.top);
      lastCell=null;
    }
  }
  function eraDetail(e,id){
    const f=F.get(id),ps=f&&slots[fields.indexOf(f)][periods.indexOf(e)];
    const start=`<nav class="era-crumb"><a href="#time">${icon('back',16)} 演进年表</a> <span>${range(e)}</span> ${ps?.length?`<a href="${topic(f.id)}">${h(f.title)} ${arrow}</a>`:''}</nav>`;
    if(!e.from)return '<nav class="era-crumb"><a href="#time">演进年表</a>跨期概念</nav>';
    if(!ps?.length)return start;
    return start+`<section class="selected-period" style="--tone:${f.color}"><h3>${h(f.title)} · 当期转折</h3><ol class="field-points">${ps.map(p=>point(p,f)).join('')}</ol></section>`;
  }
  const pages=[
    {id:'fields',title:'领域史',question:'沿文献年份读懂各领域的技术转折。',items:fields,kind:'field'},
    {id:'crossings',title:'交汇案例',question:'从具体问题看不同技术各自承担的工作。案例为教学设定。',items:crossings,kind:'cross'}
  ];
  function handbook({title,id,items,question,kind}){
    const link=item=>book(id,kind+'-'+item.id);
    return `<div class="reader-grid"><aside><nav class="toc">
      <a class="back" href="${book()}">${icon('back',16)} 手册总目录</a>
      <a class="toc-title" href="${book(id)}">${title}</a>
      ${items.map(i=>`<a class="toc-sub" href="${link(i)}">${fmt(i.num)}　${h(i.title)}</a>`).join('')}
      </nav></aside><section class="paper">
      <div class="kicker">AI ATLAS　<i></i>　研读手册</div>
      <h1>${title}</h1><p class="problem">${h(question)}</p>
      ${items.map(i=>`<section class="part" id="${kind}-${i.id}" style="--tone:${i.color||'var(--rust)'}">
        <div class="kicker"><a href="${go(kind+'/'+i.id)}">${fmt(i.num)} / ${h(i.section||'看交互版')} ${arrow}</a> ${saveLink(kind+'-'+i.id)}</div>
        <h2>${h(i.title)}</h2><p class="problem">${h(i.question)}</p>
        ${kind==='field'?fieldBody(i,'',true):crossingBody(i,true)}</section>`).join('')}</section></div>`;
  }
  const references=fields.flatMap(f=>f.points.map(p=>({
    title:f.title+' · '+p.label,refs:[p.ref],href:go('field/'+f.id+'/'+p.node)
  })));
  return {
    url:'https://binary-1024.github.io/agent-evolution/ai/',title:'人工智能演进图谱 · AI Atlas',
    defaultTab:'field',views:{field,cross,parallel},F,K,compareFields,pages,handbook,references,
    matrix,eraDetail,slots,
    fullWidth:(tab,id)=>tab==='time'&&!id||tab==='parallel'||tab==='field'&&!F.has(id)||tab==='cross'&&!K.has(id),
    heading:'技术全景',
    start:`<nav class="start-tools"><a class="inline" href="#field">领域索引 ${arrow}</a><a class="inline" href="#cross">交汇案例 ${arrow}</a><a class="inline" href="#map">探索关联 ${arrow}</a></nav>`,
    searchTip:'可查领域、案例、概念、年份和文献编号。试试“具身智能”“蜂群”“1956”或“#012”。',
    mount(tab,id,at,root){
      if(tab==='time'&&!id)mountGrid(root);
      root.querySelectorAll('[data-compare]').forEach(el=>el.addEventListener('change',()=>{
        const vals=[...root.querySelectorAll('[data-compare]')].map(item=>item.value);
        location.hash='parallel/'+vals.join('/');
      }));
    }
  };
};
