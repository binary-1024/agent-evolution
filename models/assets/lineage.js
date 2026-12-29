// Dots count selected publications. A shared row is an editorial comparison,
// never a claim that the later model inherited a specific checkpoint.
globalThis.modelLineage=(db,ui)=>{
  const {escape:h,N,S,fmt,icon,saveLink,analysis,tag,go}=ui;
  const items=db.lineages;
  const lanes=items.flatMap(v=>v.lanes);
  const points=items.flatMap(area=>area.lanes.flatMap(lane=>lane.points.map(p=>({...p,lane,area,path:'lineage/'+area.id+'/'+p.ref}))));
  const byRef=Object.fromEntries(points.map(p=>[p.ref,p]));
  const years=Array.from({length:Number(db.asOf.slice(0,4))-2016},(_,i)=>2017+i);
  const tone=i=>db.domains[[3,0,4,5,7,8,1,6][i]].color;
  const href=p=>go(byRef[p.ref].path);
  const iconRight=icon('right',15);
  const section=(v,i)=>`<a href="#lineage/${v.id}" class="line-title" style="--tone:${tone(i)}"><b>${fmt(i+1)}</b><h3>${h(v.title)}</h3>${icon('arrow',16)}</a>`;
  function menu(active){
    const row=(i,title,href,selected,prefix='')=>`<a class="rail-link" href="${href}" ${selected?'aria-current="page"':''} style="--tone:${i===-1?'var(--blue)':tone(i)}">${prefix}<span>${h(title)}</span></a>`;
    return `<aside class="rail"><div class="rail-inner"><h2>模型谱系</h2><nav>${row(-1,'年份总览','#lineage',!active,icon('tree',16))}${items.map((v,i)=>row(i,v.title,'#lineage/'+v.id,active===v,'<b>'+fmt(i+1)+'</b>')).join('')}</nav><p class="rail-foot">时间取自所引资料。<br>同一行可包含不同团队的工作。<br><a href="#time">回到概念年代 ${icon('arrow',15)}</a></p></div></aside>`;
  }
  function track(lane){
    const cells=years.map(y=>{
      const ps=lane.points.filter(p=>p.year===y);
      const label=h(lane.title+'　'+y+' · '+ps.map(p=>p.name).join('、'));
      return ps.length?`<a href="${href(ps[0])}" class="stamp" aria-label="${label}" title="${label}"><span>${ps.length===1?'':ps.length}</span></a>`:'<i></i>';
    });
    return `<div class="lane"><a class="lane-name" href="${href(lane.points[0])}" title="${h(lane.question)}">${h(lane.title)} ${iconRight}</a>${cells.join('')}</div>`;
  }
  function overview(){
    const body=`<div class="heading"><div><h2>模型谱系</h2><p>沿 ${lanes.length} 条路线，横向比较 ${points.length} 份代表资料。</p></div>${saveLink('')}</div>
      <p class="line-note">一个圆点代表一份资料，数字表示同年有多份。点选圆点看具体版本、技术变化和出处。同一行按问题或系列组织，不能由此推断权重继承关系。</p>
      <div class="chronicle" style="--years:${years.length}">
      <div class="lane years"><span>技术 / 系列</span>${years.map(y=>`<time datetime="${y}"><span>20</span>${y%100}</time>`).join('')}</div>
      ${items.map((v,i)=>`<section style="--tone:${tone(i)}">${section(v,i)}${v.lanes.map(track).join('')}</section>`).join('')}</div>
      <p class="line-note">空白年份表示本页未选入对应资料。模型或产品可能在报告发表前就已提供。相同系列也可能有互不兼容的模型规格、接口或许可。</p>`;
    return [menu(),body,'模型谱系'];
  }
  function view(id,ref){
    const current=items.find(v=>v.id===id);
    if(!current)return overview();
    const idx=items.indexOf(current);
    const list=current.lanes.map(lane=>`<section class="release-group">
      <h3>${h(lane.title)}</h3><p>${h(lane.question)}</p>
      <ol>${lane.points.map(p=>{
        const s=S[p.ref],n=N[p.node];
        return `<li class="milestone" ${ref===p.ref?'aria-current="location"':''}>
          <a href="${href(p)}" class="release-year" aria-label="定位 ${h(p.name)}"><time>${p.year}</time><i></i></a>
          <div>${ref===p.ref?`<div class="release-label"><a href="#lineage">${h(lane.title)} · 年份总览 ${icon('back',13)}</a>${saveLink(href(p))}</div>`:''}<h4><a href="${href(p)}">${h(p.name)}</a></h4>
            <p>${h(p.note)}</p>
            <nav>${tag(n)}<a class="release-source" href="${h(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="查阅${h(s.title)}" title="${h(s.title)}">${h(s.kind)} ${fmt(s.num,3)} ${icon('jump',14)}</a></nav>
          </div></li>`;
      }).join('')}</ol></section>`).join('');
    const body=`<article style="--tone:${tone(idx)}">
      <div class="crumb"><a href="#lineage">模型谱系</a> / 第 ${fmt(idx+1)} 组</div>
      <div class="heading"><div><h2>${h(current.title)}</h2><p>${h(current.question)}</p></div>${saveLink('#lineage/'+current.id)}</div>
      <details class="expansion"><summary>这一组的分析与展望</summary>${analysis(current)}</details>
      <p class="line-note">年份按代表资料排列，可点击概念查原理，或从资料编号打开原文。</p>
      <div class="tags lanes-links">${current.lanes.map(l=>`<a class="tag" href="${href(l.points[0])}">${h(l.title)} ${icon('down',14)}</a>`).join('')}</div>
      ${list}<nav class="pager"><a href="#lineage">${icon('back',16)} 年份总览</a>${idx<items.length-1?`<a href="#lineage/${items[idx+1].id}">${h(items[idx+1].title)} ${iconRight}</a>`:'<a href="#time">概念年代 '+iconRight+'</a>'}</nav>
    </article>`;
    return [menu(current),body,(byRef[ref]?.area===current?byRef[ref].lane.title+' / '+byRef[ref].name+' · ':'')+current.title+' · 模型谱系'];
  }
  return {view,points,lanes};
};
