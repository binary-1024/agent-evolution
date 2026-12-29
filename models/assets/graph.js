// The route is undirected. Resolve ties in a stable order so reversing the ends
// traverses the same set of explanations, even when shortest paths are tied.
globalThis.modelGraph=(db,ui)=>{
  const {D,C,N,adjacency,escape:h,fmt,icon,saveLink,readNode,tag}=ui;
  const {PI,sin,cos}=Math, tau=2*PI,center=280;
  const keys=Object.keys(N);
  function path(a,b){
    if(!(Object.hasOwn(N,a)&&Object.hasOwn(N,b)))return [];
    const flip=a>b;
    if(flip)[a,b]=[b,a];
    const queue=[a],parent=new Map([[a,null]]);
    for(let i=0;i<queue.length&&!parent.has(b);i++){
      const k=queue[i];
      for(const {to} of adjacency[k]){
        if(parent.has(to))continue;
        queue.push(to);parent.set(to,k);
      }
    }
    if(!parent.has(b))return [];
    const ids=[];
    for(let k=b;k;k=parent.get(k))ids.push(k);
    return flip?ids:ids.reverse();
  }
  const examples=db.mapExamples||[
    ['ml','swarm','机器学习与蜂群'],['mdp','r1','决策过程与推理模型'],['mle','dpo','最大似然与偏好训练'],
    ['logictheorist','prover','从逻辑理论家到自动证明'],['feedback','rt2','控制与具身智能'],['boids','parl','群体运动与并行调度'],
    ['conv','rt2','卷积与机器人'],['entropy','hallucination','信息熵与幻觉'],['transformer','seedance','注意力架构与视频'],
    ['spectro','duplex','声谱图与全双工交谈'],['summer','sam','视觉计划与图像分割'],['nwp','gencast','从数值预报到概率天气']
  ];
  const pos=Object.create(null);
  const radius=173,point=(a,r=radius)=>[center+r*cos(a),center+r*sin(a)].map(x=>+x.toFixed(2)).join(' ');
  const pointAttr=(a,r)=>{const [x,y]=point(a,r).split(' ');return `cx="${x}" cy="${y}"`};
  const arc=(a,b,r)=>`M${point(a,r)}A${r} ${r} 0 0 1 ${point(b,r)}`;
  function chord(a,b,positions=pos,size=radius){
    const u=positions[a],v=positions[b],span=Math.abs(u-v),r=size*(1-.95*Math.sin(span/2)**.74);
    return `M${point(u,size)}C${point(u,r)} ${point(v,r)} ${point(v,size)}`;
  }
  // Numbered stops occupy a separate ring. Cut at the largest gap, then pool
  // overlapping runs to minimize displacement subject to a minimum separation.
  function spread(keys){
    const sorted=keys.slice().sort((a,b)=>pos[a]-pos[b]);
    const gaps=sorted.map((k,i)=>pos[k]-(i?pos[sorted[i-1]]:pos[sorted.at(-1)]-tau));
    const cut=gaps.indexOf(Math.max(...gaps)),gap=Math.min(.175,tau/sorted.length);
    const runs=[],moved=Object.create(null);
    const order=sorted.slice(cut).concat(sorted.slice(0,cut));
    for(const [i,k] of order.entries()){
      runs.push({start:i,end:i+1,value:pos[k]+(i+cut>=keys.length?tau:0)-i*gap});
      while(runs.length>1&&runs.at(-1).value<runs.at(-2).value){
        const right=runs.pop(),left=runs.at(-1);
        left.value=(left.value*(left.end-left.start)+right.value*(right.end-right.start))/(right.end-left.start);
        left.end=right.end;
      }
    }
    for(const {start,end,value} of runs)for(let i=start;i<end;i++)moved[order[i]]=value+i*gap;
    return moved;
  }
  let frame='';
  function backdrop(){
    if(frame)return frame;
    let ticks='',labels='',points='',offset=0;
    db.domains.forEach(d=>{
      const ns=db.nodes.filter(n=>n.domain===d.id);
      const gap=.044,unit=(tau-gap*db.domains.length)/keys.length;
      const a0=-PI/2+offset+gap*.5,a1=a0+unit*ns.length,mid=(a0+a1)/2;
      offset+=unit*ns.length+gap;
      ticks+=`<path fill="none" stroke="${d.color}" stroke-width="6" d="${arc(a0,a1,185)}"/>`;
      let last;
      for(const [i,n] of ns.entries()){
        const a=pos[n.id]=a0+unit*(i+.5);
        if(last!==n.chapter)ticks+=`<path stroke="${d.color}" stroke-width=".8" d="M${point(a-unit/2,190)}L${point(a-unit/2,195)}"/>`;
        last=n.chapter;
        points+=`<circle r="1.16" ${pointAttr(a)} fill="${d.color}"/>`;
      }
      const x=center+245*cos(mid),y=center+222*sin(mid);
      labels+=`<a href="#tree/${d.id}" aria-label="${h(d.title)}，${ns.length} 个概念" fill="${d.color}" class="net-label">
        <text text-anchor="middle" x="${x}" y="${y}" dy="5">${d.short}</text></a>`;
    });
    const strands=db.links.map(({start:a,end:b})=>`<path stroke="${D[N[a].domain].color}" d="${chord(a,b)}"/>`).join('');
    frame=`<g class="spider" fill="none" stroke-width=".73" stroke-opacity=".108" aria-hidden="true">${strands}</g><g opacity=".75">${points}</g>${ticks}${labels}`;
    return frame;
  }
  function diagram(ids,star){
    const bg=backdrop();
    const ns=star?[ids[0],...adjacency[ids[0]].map(d=>d.to)]:ids;
    const moved=spread(ns),size=148;
    let edges='',dots='',leaders='';
    ns.forEach((k,i)=>{
      const a=moved[k],prev=ns[star?0:i-1],tone=D[N[k].domain].color;
      if(i)edges+=`<path data-wire="${i}" stroke="${star?tone:'#a04c31'}" fill="none" stroke-linecap="round" stroke-width="${star?2.25:2.9}" d="${chord(prev,k,moved,size)}"/>`;
      leaders+=`<path d="M${point(pos[k],radius)} L${point(a,size)}" stroke="${tone}" stroke-width="1.3" opacity=".68"/><circle ${pointAttr(pos[k])} r="2.6" fill="${tone}"/>`;
      dots+=`<a href="#node/${k}" data-point="${i}" aria-label="${h(N[k].name)}"><title>${h(N[k].name)}</title>
        <circle ${pointAttr(a,size)} r="11.6" fill="${tone}" stroke="#fffefa" stroke-width="1.8"/>
        <text transform="translate(${point(a,size)})" dy="4.8" fill="white" text-anchor="middle">${i+1}</text></a>`;
    });
    return `<figure class="net"><svg viewBox="0 0 560 560" role="group" aria-label="${db.domains.length} 条主线的关系分布，外圈每个点表示一个概念。内圈编号与列表相对应">${bg}${leaders}${edges}${dots}</svg><figcaption>${db.nodes.length} 个概念　·　${db.links.length} 条关系<br>${star?'彩线连接直接相关的概念':'赭色线标出本次阅读路径'}，编号对应阅读顺序</figcaption></figure>`;
  }
  function ends(a,b){
    return `<div class="endpoints">${[a,b].map((k,i)=>`${i?b?`<a href="#map/${b}/${a}" aria-label="交换起点与终点" class="reverse" title="交换起点与终点">${icon('arrow',20)}${icon('back',20)}</a>`:`<span class="reverse">${icon('arrow',19)}</span>`:''}<button type="button" data-pick="${i}" style="--tone:${k?D[N[k].domain].color:'var(--muted)'}"><small>${i?'终点':'起点'} ${icon('search',14)}</small><b>${k?h(N[k].name):'搜索一个概念'}</b></button>`).join('')}</div>`;
  }
  function view(first,last){
    const a=Object.hasOwn(N,first)?first:examples[0][0];
    const b=!first?examples[0][1]:Object.hasOwn(N,last)&&a!==last?last:'';
    const ids=b?path(a,b):[a],star=!b;
    const list=star?[a,...adjacency[a].map(e=>e.to)]:ids;
    const rail=`<aside class="rail"><div class="rail-inner"><h2>试试这两端</h2><nav>${examples.map(([u,v,name],i)=>`<a class="rail-link" ${(a===u&&b===v)||(a===v&&b===u)?'aria-current="page"':''} href="#map/${u}/${v}"><b>${fmt(i+1)}</b><span>${h(name)}</span></a>`).join('')}</nav>
      <p class="rail-foot">${icon('tree',15)}　每条关系可以双向阅读。<br>路径长短不代表年代或因果。</p></div></aside>`;
    const summary=`<div class="path-index"><div class="kicker">${b?`沿途 ${ids.length} 个概念`:`与起点直接相连 · ${list.length-1} 条`}</div><ol>${list.map((k,i)=>`<li style="--tone:${D[N[k].domain].color}"><a href="#node/${k}" data-step="${i}"><b>${fmt(i+1)}</b> ${h(N[k].name)} ${icon('right',15)}</a></li>`).join('')}</ol></div>`;
    const heading=`<div class="heading"><div><h2>概念关联图</h2><p>选一个起点看邻近概念，再选终点找出一条最短阅读路径。</p></div>${saveLink('')}</div>`;
    const steps=`<div class="path-explain"><div class="controls"><span>${star?'直接关联':'沿途关系'}　·　${list.length-1} 条</span>${star?'':`<a class="inline" href="#map/${a}">只看起点的邻近概念 ${icon('arrow',15)}</a>`}</div>${list.slice(1).map((k,i)=>{
      const previous=star?a:list[i],edge=adjacency[previous].find(e=>e.to===k);
      return `<section><div>${tag(N[previous])}<span>${h(edge.r)}</span>${tag(N[k])}</div>
        <p>${h(edge.text)}</p><nav><a href="${readNode(N[k])}">${C[N[k].chapter].title}　·　研读 ${icon('book',14)}</a><a href="#map/${k}">从这里出发 ${icon('arrow',15)}</a></nav></section>`;
    }).join('')}</div>`;
    return [rail,`<section data-endpoints="${a}/${b}">${heading}${ends(a,b)}<div class="net-layout">${diagram(ids,star)}${summary}</div><p class="map-note">每步都有对应说明，点击概念名查阅原文和出处。路径按连接数计算，等长时展示其中一条。这里的关联包含对照、应用与共用机制，不能据此推断直接继承。</p>${steps}</section>`,h(N[a].name)+(b?' 与 '+h(N[b].name):'')+' · 关联图'];
  }
  return {view,path,examples};
};
