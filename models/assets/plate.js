// A fan-shaped dendrogram. Every tip belongs to one concept, every fork to a section or chapter.
globalThis.modelPlate = function modelPlate(db) {
  const {sin,cos,PI}=Math;
  const f=(x)=>Number(x.toFixed(2));
  const xy=(a,r)=>[f(370-1.21*r*cos(a)),f(288-r*sin(a))].join(' ');
  const arc=(r)=>`M${xy(0,r)}A${f(r*1.21)} ${r} 0 0 1 ${xy(PI,r)}`;
  const path=(d,w,opacity)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-opacity="${opacity}"/>`;
  const dot=(a,r,s)=>`<circle cx="${f(370-1.21*r*cos(a))}" cy="${f(288-r*sin(a))}" r="${s}"/>`;
  const curve=(a,r,b,t)=>`M${xy(a,r)}C${xy(a,r+(t-r)*.56)} ${xy(b,t-(t-r)*.56)} ${xy(b,t)}`;
  let mesh='';
  for(const radius of [51,101,154,196,242]) mesh+=path(arc(radius),.65,.19);
  for(let i=0;i<=180;i++) {
    const a=i*PI/180;
    mesh+=path(`M${xy(a,i%20===0?44:242)}L${xy(a,i%10===0?248:245)}`,i%10===0?1:.68,i%20===0?.25:.36);
  }
  const counts=db.domains.map(d=>Math.sqrt(db.nodes.filter(n=>n.domain===d.id).length));
  const scale=PI/counts.reduce((a,b)=>a+b,0);
  let offset=0;
  const fan=db.domains.map((d,i)=>{
    const chapters=db.chapters.filter(ch=>ch.domain===d.id);
    const delta=counts[i]*scale,begin=offset,c=begin+delta/2;
    offset+=delta;
    const label=[f(370-342*cos(c)),f(288-267*sin(c))];
    let n=0, branches=path(curve(c*.56+.22*PI,19,c,86),1.9,.9)+dot(c,86,3.25);
    chapters.forEach((ch,j)=>{
      const da=delta*.915/chapters.length,a=c+da*(j-(chapters.length-1)*.5);
      branches+=path(curve(c,86,a,148),1.18,.88)+dot(a,148,1.95);
      ch.groups.forEach((g,k)=>{
        const db=da*.94/ch.groups.length,b=a+db*(k-(ch.groups.length-1)*.5);
        const r=182+(j+k)%3*4;
        branches+=path(curve(a,148,b,r),.84,.8)+dot(b,r,1.23);
        g.nodes.forEach((id,m)=>{
          const t=b+db*.98/g.nodes.length*(m-(g.nodes.length-1)*.5);
          const h=207+((m*17+j*13+k*7+i*11)%31);
          branches+=path(curve(b,r,t,h),.72,.77)+dot(t,h,1.43).replace('<circle',`<circle data-tip="${id}"`);
          n++;
        });
      });
    });
    return `<a href="#tree/${d.id}" role="link" style="color:${d.color}" aria-label="${d.title}，${n} 个概念"><title>${d.title} · ${n} 个概念</title>
      <path d="M${xy(begin,24)}L${xy(begin,265)}A320.65 265 0 0 1 ${xy(offset,265)}L${xy(offset,24)}Z" fill="transparent"/>
      <g fill="currentColor">${branches}<text x="${label[0]}" y="${+label[1]+4}" text-anchor="middle">${d.short}</text></g>
      </a>`;
  }).join('');
  return `<svg viewBox="0 0 740 302" xmlns="http://www.w3.org/2000/svg" class="plate" aria-label="${db.domains.length} 条主线的技术树，每个末梢是一篇概念短文">
    <g style="color:#506985">${mesh}${path('M64 288H676',.9,.42)}${path(arc(19),1.6,.65)}</g>
    <g class="fan">${fan}</g><circle cx="370" cy="288" r="6.3" fill="#a44c32"/>
    </svg>`;
};
