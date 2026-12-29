export const hashes = {
  tree:'#tree/all',time:'#time/all',lineage:'#lineage/swarm',case:'#case/swarm',lab:'#lab/swarm',
  era: '#era/origins', topics: '#topics/all', compare: '#compare/swarm', sources: '#sources/all'
};
export const eraNames={
  origins:'反馈与规划',distributed:'自治与群体',policy:'分散决策与学习',pretrain:'预训练与检索',
  reason:'行动循环',agents:'工具调用',society:'多角色协作',state:'状态与环境',
  connect:'调用与交接',services:'跨系统协作',context:'上下文与技能',scaling:'并行与长任务',
  managed:'托管与记忆',shared:'通用实践'
};
export const topicsText={
  swarm:'看谁拆分任务、谁选择下一步，以及谁来判断工作完成，就能区分局部涌现、串行交接与集中调度。',
  decide:'预设流程、模型选路、委派与交接可以同时出现在一个系统中。顺着控制权的去向读，最容易理解各自的责任。',
  plan:'给出步骤清单、探索候选路径和在真实环境中试错，对状态与反馈的要求不同。',
  knowledge:'检索决定从外面取回什么，记忆决定长期留下什么，上下文管理决定此刻交给模型什么。',
  interfaces:'工具提供可执行动作，协议约定连接和交换方式，技能保存可复用的操作知识。',
  coding:'从生成代码到交付一项改动，智能体需要理解仓库、隔离执行、观察测试结果，并在必要时回退。',
  learning:'将行为变化追溯到提示、经验或参数，才能判断效果会延续多久，以及需要哪些新数据。',
  runtime:'任务可以中断，但已经发生的外部操作仍然有效。恢复设计需要同时考虑状态和副作用。',
  embody:'先分清观察来自网页结构、屏幕像素还是传感器，再看动作怎样传给环境。',
  measure:'比较结果之前，先对齐任务分布、试次、预算、执行环境和验收规则。'
};
export const aliases={
  swarm:'Swarm 蜂群 OpenAI handoff', autoswarm:'蜂群 AutoGen', langswarm:'蜂群 LangGraph',parl:'蜂群 Agent Swarm Kimi 调度者',
  boids:'swarm intelligence 蜂群 鸟群',ant:'swarm intelligence 蚂蚁算法 ant colony',pso:'swarm intelligence particle swarm',
  stigmergy:'蜂群 间接协作',quorum:'蜂群 选址',stop:'蜂群 负反馈',sdk:'agents sdk OpenAI',moe:'mixture of experts 混合专家',
  skill:'skills 技能包 SKILL.md',hitl:'human in the loop 人类参与',cot:'chain of thought',react:'Reason and Act 推理 行动',
  harness:'智能体脚手架 agent harness',manager:'orchestrator supervisor 管理者 调度器',graph:'状态机 LangGraph',
  acp:'agent client protocol',checkpoint:'检查点 断点续跑',rag:'retrieval augmented generation',a2a:'agent to agent 代理间通信',
  mcp:'model context protocol 模型上下文协议',agentapi:'OpenAI 托管服务'
};
export const picks=['swarm','parl','react','mcp','rag','graph','a2a','skill','harness','openclaw'];
const direct={aiagent:'rational',swarm:'swarm',智能体:'rational',蜂群:'swarm',kimi:'parl',mcp:'mcp',cot:'cot',react:'react',rag:'rag',a2a:'a2a',skills:'skill',skill:'skill',agentssdk:'sdk',harness:'harness',moe:'moe',rlhf:'instruct'};
export const simplify=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
export const dateRange=era=>era.range.replace(' - ','–');
export const seq=(i,n=2)=>String(i).padStart(n,'0');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const byId=rows=>Object.fromEntries(rows.map(r=>[r.id,r]));
export const familyPath=f=>'#topics/'+f.domain+'/'+f.id;
export const relations={
  '接续':'同一研究系列、规范或项目有可核对的后续工作。箭头表示先后，未列出所有中间版本。',
  '实现':'一种想法如何落在具体方法、系统或数据集上。',
  '重现':'相近的问题在另一种技术条件下再次出现。',
  '对照':'比较不同方案的选择、假设或容易混淆的名称。',
  '互补':'两个机制可以分别处理同一任务中的不同环节。'
};
export function sectionURL(section){
  const [id,n]=section.split('/');
  return 'read/'+id+'.html#'+(n?'group-'+id+'-'+n:'chapter-'+id);
}
// The tree and the static reader share chapter and group identifiers.
export function readerTarget(view,group,index){
  const {tab,id,family}=view;
  if(tab==='tree'&&!group)return ['index',id==='all'||id==='nodes'?'#tracks':'#track-'+id];
  const chapter=tab==='era'||tab==='compare'?tab+'-'+id:
    tab==='topics'&&id!=='all'&&id!=='nodes'?family||id:'index';
  if(!group)return [chapter,''];
  if(group.href)return [group.href.split('/').at(-1),''];
  const key=group.chapter||chapter;
  return [key,'#group-'+key+'-'+(group.number??index+1)];
}
const allTerms=groups=>groups.flatMap(g=>g.nodes);
export function catalogue(db){
  const {nodes:N,families:F,periods:P,sources:S}=db;
  const domains=byId(db.domains),eras=byId(db.eras),routes=byId(db.routes);
  const families=db.domains.flatMap(d=>d.families.map(id=>F[id]));
  const cases=byId(db.cases),trackOf={},trackForCase={};
  const tracks=byId(db.tracks.map((t,i)=>{
    const groups=t.groups.map(([id,j])=>({...F[id].groups[j],chapter:id,number:j+1,domain:F[id].domain}));
    const track={...t,index:i,groups,nodes:allTerms(groups)};
    for(const id of track.nodes)trackOf[id]=track;
    trackForCase[t.case]=track;
    return track;
  }));
  const landmarks=db.tracks.flatMap(t=>t.points.map(p=>({...p,track:t.id,date:N[p.node].date})))
    .sort((a,b)=>a.date.localeCompare(b.date));
  const allNodes=Object.values(N);
  const pairings=Object.fromEntries(allNodes.map(n=>[n.id,[]]));
  const comparisons=Object.fromEntries(allNodes.map(n=>[n.id,[]]));
  const uses=Object.fromEntries(Object.keys(S).map(id=>[id,[]]));
  for(const b of db.bridges){
    pairings[b.start].push({...b,to:b.end});
    pairings[b.end].push({...b,to:b.start});
  }
  for(const r of db.routes)for(const k of new Set(allTerms(r.groups)))comparisons[k].push(r);
  for(const n of allNodes)for(const r of n.refs)uses[r].push(n.id);
  const references=Object.values(S).map(s=>{
    const cited=N[uses[s.id][0]];
    const chapter=s.sections?.[0].split('/')[0];
    const domain=cited?F[cited.family].domain:domains[chapter]?.id||F[chapter]?.domain||
      (chapter?.startsWith('compare-')?F[N[routes[chapter.slice(8)].groups[0].nodes[0]].family].domain:P[chapter.slice(4)].groups[0].domain);
    return {...s,uses:uses[s.id],domain};
  }).sort((a,b)=>a.num-b.num);
  // The graph is navigable in both directions. A reading path makes no causal claim.
  function passage(start,end,type=''){
    if(!own(N,start)||!own(N,end))return null;
    const queue=[start],seen=new Map([[start,null]]);
    for(let i=0;i<queue.length;i++){
      const from=queue[i];
      if(from===end){
        const steps=[];
        for(let key=end;key!==start;key=seen.get(key).from)steps.unshift(seen.get(key));
        return steps;
      }
      for(const edge of pairings[from]){
        if((type&&edge.type!==type)||seen.has(edge.to))continue;
        seen.set(edge.to,{...edge,from});
        queue.push(edge.to);
      }
    }
    return null;
  }
  const searchIndex=allNodes.map(n=>{
    const f=F[n.family], g=f.groups[n.group],refs=n.refs.map(id=>S[id]);
    return {id:n.id,name:simplify(n.name),alias:simplify(n.alias+' '+(aliases[n.id]||'')),kind:n.kind,date:simplify(n.date),
      subject:simplify(f.title+g.title+domains[f.domain].name+trackOf[n.id].name),summary:simplify(n.how+' '+n.limit),
      sources:simplify(refs.map(s=>s.title+' '+s.site).join(' ')),nums:refs.map(s=>s.num)};
  });
  function search(input){
    const raw=input.normalize('NFKC').trim(), term=simplify(raw),parts=raw.split(/[\s,，]+/u).map(simplify).filter(Boolean);
    if(!raw)return picks;
    if(!term||!parts.length)return [];
    const wantRef=raw.match(/^(?:#|来源\s*|资料\s*|\[)(\d{1,3})\]?$/u);
    const wantDate=/^\d{4}(\d{2})?$/.test(term);
    const results=[];
    for(const row of searchIndex){
      const {id,name,alias,kind,date,subject,summary,sources,nums}=row;
      if(wantRef){if(nums.includes(Number(wantRef[1])))results.push([id,200]);continue}
      if(wantDate){if(date.startsWith(term))results.push([id,100]);continue}
      function weight(p){
        return name===p?155:name.startsWith(p)?125:name.includes(p)?111:alias.includes(p)?92:
          date.startsWith(p)?80:kind===p?78:subject.includes(p)?62:summary.includes(p)?44:sources.includes(p)?31:0;
      }
      let rank=weight(term);
      const sub=parts.map(weight);
      if(sub.every(Boolean))rank=Math.max(rank,sub.reduce((a,b)=>a+b,0)/sub.length);
      if(id===direct[term])rank+=75;
      if(id==='parl'&&(term==='swarm'||term==='蜂群'))rank+=51;
      if(/^\d{1,3}$/.test(raw)&&nums.includes(+raw))rank=175;
      if(rank)results.push([id,rank]);
    }
    return results.sort((a,b)=>b[1]-a[1]).map(result=>result[0]);
  }
  function filterReferences(input,domain='all'){
    const raw=input.normalize('NFKC').trim();
    const num=raw.match(/^(?:#|来源|资料|\[)?\s*(\d{1,3})\]?$/u);
    const q=simplify(raw);
    return references.filter(r=>{
      if(domain!=='all'&&r.domain!==domain)return false;
      if(num)return r.num===Number(num[1]);
      if(!q)return true;
      return simplify(r.title+' '+r.site+' '+r.uses.map(k=>N[k].name).join(' ')).includes(q);
    });
  }
  function parse(hash){
    const [tab,key,topic,detail]=String(hash).replace(/^#/,'').split('/');
    if(['family','route','map','era'].includes(tab)&&own(N,topic))return parse('#node/'+topic);
    if(tab==='map')return parse('#topics/nodes');
    if(tab==='family'&&own(F,key))return parse(familyPath(F[key]));
    if(tab==='route'&&own(routes,key))return parse('#compare/'+key);
    if(tab==='tree'||tab==='time'){
      const id=own(tracks,key)||tab==='tree'&&key==='nodes'?key:'all';
      const other=tab==='time'&&id!=='all'&&topic!==id&&own(tracks,topic)?topic:'';
      const at=tab==='time'&&topic==='at'&&own(eras,detail)&&landmarks.some(p=>p.track===id&&N[p.node].era===detail)?detail:'';
      return {tab,id,other,at,path:'#'+tab+'/'+id+(other?'/'+other:at?'/at/'+at:'')};
    }
    if(tab==='lineage'){
      const id=own(N,key)?key:'swarm',other=own(N,topic)&&topic!==id?topic:'';
      const type=Object.keys(relations)[Number(detail)-1]||'';
      return {tab,id,other,type,path:'#lineage/'+id+(other||type?'/'+(other||'-'):'')+(type?'/'+(Object.keys(relations).indexOf(type)+1):'')};
    }
    if(tab==='case'||tab==='lab'){
      const id=own(cases,key)?key:'swarm';
      const selection=(tab==='case'?/^[abc]$/:/^\d{1,5}(?:-\d{1,5}){1,4}$/).test(topic)?topic:'';
      return {tab,id,selection,path:'#'+tab+'/'+id+(selection?'/'+selection:'')};
    }
    if(tab==='node'&&own(N,key))return {tab,id:key,path:'#node/'+key};
    if(tab==='topics'&&key==='nodes')return {tab,id:key,path:'#topics/nodes'};
    if(tab==='topics'&&own(domains,key)){
      const family=domains[key].families.includes(topic)?topic:null;
      return {tab,id:key,family,path:family?familyPath(F[family]):'#topics/'+key};
    }
    if(tab==='topics')return {tab,id:'all',path:hashes.topics};
    if(tab==='compare'){
      const id=own(routes,key)?key:db.routes[0].id;
      return {tab,id,path:'#compare/'+id};
    }
    if(tab==='sources'){
      const id=own(domains,key)?key:'all';
      return {tab,id,path:'#sources/'+id};
    }
    if(tab==='era'&&own(eras,key))return {tab,id:key,path:'#era/'+key};
    return {tab:'tree',id:'all',other:'',path:hashes.tree};
  }
  function chapter(view){
    const {tab,id,family}=view;
    if(tab==='tree'){
      const t=tracks[id];
      return {title:t?.name||(id==='nodes'?'全部技术节点':'十二条主线'),groups:t?.groups||Object.values(tracks).flatMap(t=>t.groups),
        sections:db.tracks.map(t=>({path:'#tree/'+t.id,label:t.name})),track:t,journey:true};
    }
    if(tab==='time'||tab==='lineage'||tab==='case'||tab==='lab'){
      const title=tab==='time'?'演进年表'+(tracks[id]?' · '+tracks[id].name+(view.other?' × '+tracks[view.other].name:''):''):
        tab==='lineage'?'技术谱系 · '+N[id].name:(tab==='lab'?'实验 · ':'案例 · ')+cases[id].title;
      return {title,journey:true,groups:[],sections:[]};
    }
    if(tab==='era'){
      const era=eras[id];
      return {title:era.title,question:era.question,summary:era.change,caveat:era.limit,caption:dateRange(era),groups:P[id].groups,
        sections:db.eras.map(e=>({label:dateRange(e)+' · '+e.title,path:'#era/'+e.id}))};
    }
    if(tab==='compare'){
      const r=routes[id];
      return {title:r.title,question:r.question,summary:topicsText[id],caption:'概念对照',showNotes:true,
        groups:r.groups.map(g=>({...g,domain:F[N[g.nodes[0]].family].domain})),
        sections:db.routes.map(r=>({label:r.title,path:'#compare/'+r.id}))};
    }
    if(tab==='topics'&&id==='nodes'){
      const groups=families.flatMap(f=>f.groups.map(g=>({...g,domain:f.domain})));
      return {title:'完整技术树',full:true,summary:'沿着五条主干浏览全部节点。点主干标题可收起整组，点技术名称可查阅机制、局限和资料。',caption:'技术分支',
        groups,sections:[]};
    }
    if(tab==='topics'&&family){
      const f=F[family];
      return {title:f.title,question:f.question,summary:f.change,caption:domains[id].name,showNotes:true,
        groups:f.groups.map(g=>({...g,domain:id})),sections:families.map(t=>({label:t.title,path:familyPath(t)}))};
    }
    if(tab==='topics'){
      const overview=id==='all';
      const groups=overview?db.domains.map(d=>({title:d.name,explain:d.subtitle,domain:d.id,nodes:d.families,href:'#topics/'+d.id})):
        domains[id].families.map(fid=>({title:F[fid].title,explain:F[fid].question,nodes:F[fid].nodes,domain:id,href:familyPath(F[fid])}));
      return {title:overview?'智能体技术谱系':domains[id].name,question:'',caption:'技术分支',groups,overview,showNotes:true,
        summary:overview?'从五条主干进入具体技术。每个节点只在技术树上收录一次，相关方法可以跨分支对照。':domains[id].subtitle+'？',
        sections:[{label:'全部分支',path:hashes.topics},...db.domains.map(d=>({label:d.name,path:'#topics/'+d.id}))]};
    }
    return {title:id==='all'?'资料索引':domains[id].name,question:'',caption:'参考资料',groups:[],sections:[]};
  }
  return {N,F,S,P,eras,domains,routes,families,pairings,comparisons,references,search,filterReferences,parse,chapter,
    tracks,trackOf,cases,trackForCase,landmarks,passage};
}
