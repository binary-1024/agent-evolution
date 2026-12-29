// Local worksheets. Calculations are pure and also generate the two examples
// printed in the handbook. Inputs are ordered so a previous count may cap a later one.
(()=>{
  'use strict';
  const labs=[], specs=new Map();
  const num=(x,d=2)=>(Number(x.toFixed(d))||0).toLocaleString('zh-CN',{maximumFractionDigits:d});
  const pct=(p,d=2)=>p==null?'未定义':p>0&&p<.005/100&&d===2?'＜0.005%':p<1&&p>.99995&&d===2?'＞99.995%':num(100*p,d)+'%';
  const ratio=(a,b)=>b?a/b:null;
  const pp=x=>(x>=.00005?'+':'')+num(100*x)+' 个百分点';
  const money=x=>x==null?'未定义':num(x)+' 元';
  const bound=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  const bars=(...items)=>`<div class="bars">${items.map(([k,v,label])=>`<div><span>${k}</span><div><i style="width:${bound(v??0)*100}%"></i></div><strong>${label??pct(v)}</strong></div>`).join('')}</div>`;
  const score=(metrics,formula,detail,values,chart)=>({metrics,formula:[formula].flat(),detail,values,chart});
  function curves(sets,at,length,caption){
    const x=i=>length===1?282:46+480*i/(length-1),y=v=>152-134*bound(v);
    return `<figure class="lab-graph"><svg viewBox="0 0 554 190" role="img" aria-label="${caption}">
      ${[0,.5,1].map(v=>`<text x="40" y="${y(v)+5}" text-anchor="end">${100*v}%</text><path d="M46 ${y(v)}H526" stroke="#cfd6d3"/>`).join('')}
      <path d="M${x(at-1)} 14V152" stroke="#77828a" stroke-dasharray="4 4"/>
      ${[...new Set([1,at,length])].filter(v=>v===at||Math.abs(v-at)/length>.09).map(v=>`<text x="${x(v-1)}" y="177" text-anchor="middle">${v}</text>`).join('')}
      ${sets.map((series,j)=>`<g stroke="${['#24577b','#a24a2b','#31695e'][j]}" fill="none">
         <polyline points="${series.map((v,i)=>x(i)+','+y(v)).join(' ')}" stroke-width="3" stroke-linejoin="round" ${j?'stroke-dasharray="8 3"':''}/>
         <circle cx="${x(at-1)}" cy="${y(series[at-1])}" r="${j?3:6}" fill="#fbfaf5" stroke-width="2.6"/></g>`).join('')}
      </svg><figcaption>${caption}</figcaption></figure>`;
  }
  function resolve(id,args={}){
    const spec=specs.get(id),state={},fields=[];
    for(const [key,[label,min,limit,step,start,unit='']] of Object.entries(spec.controls)){
      const max=typeof limit==='function'?limit(state):typeof limit==='string'?state[limit]:limit;
      const v=Number.isFinite(args[key])?args[key]:start;
      state[key]=+bound(min+Math.round((v-min)/step)*step,min,max).toFixed(6);
      fields.push({key,label,min,max,step,unit,value:state[key]});
    }
    return {...spec.calculate(state),state,fields,inputs:fields.map(c=>[c.label,num(c.value,5)+c.unit])};
  }
  function add(id,title,question,related,notes,observation,limit,controls,other,calculate){
    specs.set(id,{controls,other,calculate});
    function snapshot(params){
      const {inputs,metrics,formula,detail}=resolve(id,params);
      return {inputs,metrics,formula,detail};
    }
    labs.push({id,title,question,nodes:related.split(' '),notes,observation,limit,initial:snapshot({}),trial:snapshot(other)});
  }
  function choose(n,k){
    if(n<k || k<0)return 0;
    let c=1;
    for(let i=1;i<=Math.min(k,n-k);i++)c=c*(n+1-i)/i;
    return Math.round(c);
  }
  function wilson(p,n){
    const z=1.959963984540054, w=z*z/n,m=(p+w/2)/(1+w),d=z/(1+w)*Math.sqrt((p*(1-p)+w/4)/n);
    return [p===0?0:bound(m-d),p===1?1:bound(m+d)];
  }
  function exactPair(u,v){
    // Two symmetric tails of Binom(u+v, .5), with a central tie counted once.
    let n=u+v;
    if(!n)return null;
    let chunk=2**(-n),sum=chunk;
    for(let j=1;j<=Math.min(u,v);j++){chunk*=(n+1-j)/j;sum+=chunk}
    return Math.min(1,2*sum);
  }
  add('pass','抽两份，全对还是有一份对','同一题做了十次，有三次成功。抽两次，两个成功标准相差多大？',
    'pass-one pass-at pass-all heterogeneity',
    '这里从已存的 n 份记录里等概率抽取 k 份，不放回。C(n,k) 表示所有不计次序的选法。先用一题理解组合数，实际汇报应逐题计算，再按约定权重平均。',
    '初始有 45 对。24 对里至少一份对，3 对两份都对。把 k 拨到 5，候选覆盖提高，五份全成已不可能。把 k 退到 1，两条曲线重新相遇。',
    '组合概率对于手中记录是精确的。用于估计未来同题多次表现时，假定原试次独立同分布。现场反馈改变策略或状态后应重测整条策略。',
    {n:['尝试总数 n',1,40,1,10],c:['成功次数 c',0,'n',1,3],k:['抽取次数 k',1,'n',1,2]}, {k:5},({n,c,k})=>{
      const all=choose(n,k),someN=all-choose(n-c,k),everyN=choose(c,k),some=someN/all,every=everyN/all;
      const ks=Array.from({length:n},(_,i)=>i+1);
      return score([['抽一份',pct(c/n)],[`pass@${k}`,pct(some)],[`pass^${k}`,pct(every)]],
        [`至少一次 = 1 − C(${n-c},${k}) / C(${n},${k}) = ${num(someN)} / ${num(all)}`,`全部成功 = C(${c},${k}) / C(${n},${k}) = ${num(everyN)} / ${num(all)}`],
        `相差 ${num(100*(some-every))} 个百分点。${some===every?'当前没有一部分对、一部分错的组合。':'这部分组合有对有错，用户能否拿到好答案还取决于谁来选。'}`,
        {some,every,all,someN,everyN},curves([ks.map(i=>1-choose(n-c,i)/choose(n,i)),ks.map(i=>choose(c,i)/choose(n,i))],k,n,'横轴为抽取次数。蓝色实线表示至少一次成功，赭色虚线表示每次都成功。'));
    });
  add('chooser','理想覆盖与真正选中','给系统多生成几份答案，用户能得到多少合格交付？',
    'pass-at selection best-of correlated',
    '把单次候选正确率和选择器准确率分开调。先看候选池有没有好答案，再看有好答案时能不能挑中。模型只能从原候选里交一份。',
    '从四份增至八份，覆盖会继续上升。若选择器因为干扰太多而由八成降为六成，真实命中反而可能降低。',
    '每份候选在固定任务上独立产生。只有一份时无需选择，多份全对时不会误选。混合池的选中率是假设值，不能由覆盖推断。',
    {p:['单份正确率',0,100,1,30,'%'],k:['候选份数',1,15,1,4],a:['有对有错时选中率',0,100,1,80,'%']},{k:8,a:60},({p,k,a})=>{
      p/=100;a/=100;
      const calc=i=>{const all=p**i,hit=i===1?p:1-(1-p)**i;return {hit,all,selected:all+Math.max(0,hit-all)*a}};
      const {hit,all,selected}=calc(k);
      return score([['候选覆盖',pct(hit)],['实际选中',pct(selected)],['选中与覆盖之差',pp(Math.min(0,selected-hit))]],
        `选中率 = 全对概率 + 混合池概率 × ${pct(a)}`,`全对池占 ${pct(all)}，全错池占 ${pct(1-hit)}。还没有计入后续执行环节。`,
        {hit,selected,all},bars(['有好解',hit],['实际挑中',selected],['只给一份',p]));
    });
  add('flip','总分涨了，多少旧题坏了','固定一百份相同的任务，把两个方向的变化都数出来。',
    'paired-drop paired mcnemar regression',
    '先在同一百题上运行两版。下方保留同时成功、同时失败和两种翻转。净变化可以很小，换了结果的题却很多。',
    '对照中两边都过八十题，却有二十题换了结果。若只给一个总分，就看不出新版本丢掉了哪十份旧能力。',
    '示例假定每题一对完整的二元记录。若系统会随机波动，还应加入两个相同版本的重复对照，按风险另查严重退化。',
    {old:['旧版通过',0,100,1,80,' 题'],up:['旧错转对',0,s=>100-s.old,1,12,' 题'],down:['旧对转错',0,'old',1,11,' 题']},{up:10,down:10},({old,up,down})=>{
      const now=old+up-down;
      return score([['新版通过',now+'%'],['净变化',pp((up-down)/100)],['结果翻转',up+down+' 题']],
        `新版 = ${old} + ${up} − ${down} = ${now}，翻转 = ${up} + ${down}`,
        `旧版通过的任务中，${old?'新版保住了 '+pct((old-down)/old)+'。':'没有可计算保留率的样本。'}`,
        {now,changed:up+down},bars(...[['两版都对',old-down],['旧错转对',up],['旧对转错',down],['两版都错',100-old-up]].map(([l,v])=>[l,v/100,v+' 题'])));
    });
  add('pending','待核能把分数推多远','还有一批记录等证据，当前可以承诺怎样的通过范围？',
    'pending unknown invalid denominator',
    '一百份计划运行分四类。无效表示试验条件不成立，从有效分母中另列。给未判项分别假设最坏和最好结果，再与只统计已判的比例对照。',
    '已判的九十份里八十份通过，显示约 88.89%。若余下十份全过或全败，最终是 90% 或 80%。对照里把这十份认定为环境无效，证据覆盖随之改变。',
    '无效与待核由事实决定，不能为了抬分随意改类。这里是手中有效样本的边界，不是统计置信区间。真实服务应另计无效造成的损失。',
    {p:['已通过',0,100,1,80],f:['已失败',0,s=>100-s.p,1,10],bad:['环境无效',0,s=>100-s.p-s.f,1,0]},{bad:10},({p,f,bad})=>{
      const n=100-bad,u=n-p-f,low=ratio(p,n),high=ratio(p+u,n),known=ratio(p,p+f);
      return score([['已判通过率',pct(known)],['有效下界',pct(low)],['有效上界',pct(high)]],
        `有效数 = 100 − ${bad} = ${n}，待核 = ${u}`,n?`下界按 ${p} 次通过，上界按 ${p+u} 次通过。两者分母都是 ${n}。`:'全部运行无效，没有有效分母。先修复环境。',
        {n,u,low,high,known},bars(...[['通过',p],['失败',f],['待核',u],['无效',bad]].map(([l,v])=>[l,v/100,v+' 份'])));
    });
  add('base-rate','一万件里的警报队列','检出率九成的裁判，每天会给复核员找出多少真错？',
    'confusion precision base-rate capacity',
    '将真实有错视为正例。每天一万件。把误报率降一点，再试把检出率提一点，比较它们对漏掉多少错单和一天要审多少件的不同影响。',
    '当错误占 1% 时，90 件真错混在 198 件误报里。换到错误占 10% 的人群，检出率和误报率完全相同，报警精度却升至约 83.33%。',
    '按固定条件概率计算期望件数，允许小数。真实条件概率还会随场景改变。没有报警时，报警精度没有定义。',
    {prior:['真实错误占比',0,100,.1,1,'%'],tpr:['错误检出率',0,100,1,90,'%'],fpr:['正常单误报率',0,100,.1,2,'%']},{prior:10},({prior,tpr,fpr})=>{
      const tp=prior*tpr,fp=(100-prior)*fpr,fn=prior*(100-tpr),tn=(100-prior)*(100-fpr),queue=tp+fp,precision=ratio(tp,queue);
      return score([['每天需复核',num(queue)],['警报中真错',pct(precision)],['每天漏放',num(fn)]],
        `报警精度 = ${num(tp)} ÷ (${num(tp)} + ${num(fp)})`,
        `在全部放行单中，${fn+tn?'仍有 '+pct(fn/(fn+tn))+' 是错误。':'没有可计算的记录。'}条形按全部警报的相对构成显示。`,
        {tp,fp,fn,tn,queue,precision},bars(['真错报警',precision,num(tp)+' 件'],['正常误报',ratio(fp,queue),num(fp)+' 件']));
    });
  add('calibrate','信心九成，实际几成','把预测概率与真实通过率放到一起，平均对得上就足够吗？',
    'brier ece reliability-curve',
    '一百件工作均分两档，系统预报高档和低档的通过概率。各档分别对照真实通过率，既看加权绝对偏差，也看逐件概率预报的平方损失。',
    '初始两组分别高估和低估二十个百分点，总体平均偏差为零。对照中两档都如实报出组内比例，ECE 为零，单件事件仍有不确定性。',
    '这是两组固定、等量样本的二元概率校准。两档预报相同时合并为一箱。换分箱规则或任务难度都会改变解释。',
    {a:['甲组预测',0,100,1,90,'%'],x:['甲组真实',0,100,2,70,'%'],b:['乙组预测',0,100,1,30,'%'],y:['乙组真实',0,100,2,50,'%']},{a:70,b:50},({a,b,x,y})=>{
      const bias=(a+b-x-y)/200,ece=a===b?Math.abs(bias):(Math.abs(a-x)+Math.abs(b-y))/200;
      const mse=(p,q)=>(q*(100-p)**2+(100-q)*p*p)/1e6;
      const brier=(mse(a,x)+mse(b,y))/2;
      return score([['整体偏差',pp(bias)],['ECE',pct(ece)],['Brier',num(brier,4)]],
        ['ECE = 各箱绝对偏差按人数加权','Brier = 逐件平均 (预测概率 − 结果)²'],
        `甲组 ${x/2}/50 通过，乙组 ${y/2}/50 通过。${a===b?'两组预测相同，ECE 按一箱计算。':'偏差方向相反时，整体有可能相互抵消。'}`,
        {bias,ece,brier},bars(['甲预测',a/100],['甲实际',x/100],['乙预测',b/100],['乙实际',y/100]));
    });
  add('misclassification','从报警率倒推错误率','检测器也会看错，观察到的报警比例是真实错误率吗？',
    'correct-rate judge-drift precision',
    '固定裁判检出率 s、假阳性率 f，观察到的报警率是 q。把错误和正常两组的报警相加，可得 q = f + (s−f)p。两种条件概率越近，反推越不稳。',
    '初始报警 18%，检出九成、误报一成，反推真实错误是 10%。对照把检出与误报拉近，同样报警率只差一个点，推回去可能差十个点。',
    '假定校准条件可迁移，忽略三个估计量的不确定性。结果越界会明确提示不相容，不用截断伪装成可用概率。检出率低于误报率表示方向反转。',
    {q:['观察到的报警率 q',0,100,1,18,'%'],s:['检出率 s',0,100,1,90,'%'],f:['假阳性率 f',0,100,1,10,'%']},{s:20},({q,s,f})=>{
      const p=ratio(q-f,s-f),valid=p!=null&&p>=0&&p<=1;
      return score([['观察值',q+'%'],['反推错误率',p===null&&q===s?'不可识别':valid?pct(p):'不相容'],['放大倍数',s===f?'未定义':num(100/Math.abs(s-f))+' 倍']],
        `p = (${q} − ${f}) ÷ (${s} − ${f})`,
        p===null?(q===s?'两种事件同样容易报警，观察比例无法识别真实错误率。':'检出和误报相同，且与实际报警比例不一致。请复核估计。'):valid?`反推比例为 ${pct(p)}。${s<f?'正负方向与通常的报警器相反。':''}放大倍数只描述 q 变化的影响。`:`代入得到 ${num(100*p)}%，已经超出概率范围。先核实校准参数、样本和版本。`,
        {p,valid},bars(['检出',s/100],['误报',f/100],['观察',q/100]));
    });
  add('pair','配对改善够明显吗','同样多赢九题，十二比三与四十二比三十三有什么不同？',
    'mcnemar paired power multiplicity',
    '固定一百对独立任务，只调整不一致对。两版边际成功率相等的零假设下，给定不一致的次数，改善与退化方向各有一半机会。精确双侧检验将较小一端的累计概率加倍，最多记一。',
    '十二比三和四十二比三十三净增都是九个百分点。前者只翻了十五题，后者翻了七十五题，相对方向波动不同，支持提升的证据也不同。',
    '这里是二元独立题对、预先约定的一次检验，未作多重校正。p 值不是新版正确或更好的概率。没有不一致对时不作方向检验。',
    {up:['旧错新对',0,100,1,12],down:['旧对新错',0,s=>100-s.up,1,3]},{up:42,down:33},({up,down})=>{
      const n=up+down,p=exactPair(up,down);
      return score([['净提升',pp((up-down)/100)],['不一致对',n+' 对'],['双侧 p',p==null?'无分歧':p<.00001?'＜0.00001':num(p,5)]],
        n?`X ~ Binom(${n}, 0.5)，p = min(1, 2 × P(X ≤ ${Math.min(up,down)}))`:'两版逐题相同，本批没有方向信息。',
        `其余 ${100-n} 对的结果相同，贡献给净差的分母，不进入条件方向检验。条形按不一致对计算。`,
        {n,p},bars(['改善',ratio(up,n),up+' 对'],['退化',ratio(down,n),down+' 对']));
    });
  add('interval','同样九成，有多确定','18/20 和 90/100 都是九成。面对同一个放量门槛，它们给出一样的证据吗？',
    'wilson clusters bootstrap',
    '调整独立样本数与观察比例。成功数按最近整数取整，计算双侧 95% Wilson 得分区间。横带的左右端点是区间上下界，圆点是实际观察比例。',
    '从二十件增加到一百件，点估计都为九成。下界由约 69.9% 变为 82.6%，两组数据对超过八成的支持程度不同。',
    '假定固定规模下的独立同分布二元试验。重复模板或用户会让逐条计算过于乐观。这里是双侧区间，不能替代预设的单侧检验。',
    {n:['独立样本数',1,1000,1,20],target:['通过率目标读数',0,100,1,90,'%']},{n:100},({n,target})=>{
      const c=Math.round(target*n/100),p=c/n,[lo,hi]=wilson(p,n);
      return score([['实际比例',pct(p)],['95% 下界',pct(lo)],['95% 上界',pct(hi)]],
        ['中心 = (p + z²/2n) ÷ (1 + z²/n)','半宽 = z√[p(1−p)/n + z²/(4n²)] ÷ (1 + z²/n)'],
        `实际通过 ${c}/${n}，p 为这份比例，z 约为 1.96。区间宽约 ${num(100*(hi-lo))} 个百分点。`,
        {c,p,lo,hi},`<div class="eval-band" aria-hidden="true"><i style="left:${100*lo}%;width:${100*(hi-lo)}%"></i><b style="left:${100*p}%"></b></div><div class="eval-scale"><span>0%</span><span>50%</span><span>100%</span></div>`);
    });
  add('zero','零事故，风险仍有多大','要多少次没有严重错误的观测，才够支持千分之一的单侧上界？',
    'zero exposure safety-case',
    '固定样本中一次事故也没有，仍与一段非零风险相容。设可接受风险为 r，在每次有相同风险且相互独立时，连续 n 次都没有事故的概率为 (1−r)ⁿ。',
    '300 次零事故对应约 0.994% 的单侧 95% 上界。把样本量改为 2,995，刚好把上界压到千分之一以内。门槛比较使用未舍入值。',
    '本表只适用于固定样本、零事件、完整观察和真实风险暴露。反复增加样本直到过线不保证同样的覆盖率。若出现事故，请另用适合的区间。',
    {n:['零事故的独立机会',1,10000,1,300],r:['容忍上限',.05,5,.05,.1,'%'],confidence:['单侧置信水平',90,99,1,95,'%']},{n:2995},({n,r,confidence})=>{
      const alpha=1-confidence/100,upper=-Math.expm1(Math.log(alpha)/n),required=Math.ceil(Math.log(alpha)/Math.log1p(-r/100));
      return score([['单侧上界',pct(upper,5)],['计划至少',num(required)+' 次'],['上界要求',upper<=r/100?'已达到':'未达到']],
        [`上界 = 1 − ${num(alpha)}^(1/${n})`,`计划数 = 向上取整 [ln(${num(alpha)}) ÷ ln(1 − ${num(r/100,5)})]`],
        `现有样本数相当于计划的 ${pct(n/required)}。这是风险上界检查，尚未检查其他上线要求。`,
        {upper,required},bars(['计划进度',n/required,num(n)+' 次']));
    });
  add('weights','给题一票还是给用户一票','大店和小店的服务质量不同，总成绩应该听谁的？',
    'macro strata worst-group drift',
    '已观察到大店一百单，小店十单。每家店一票得到宏平均，每单一票得到微平均。若目标时期的客流不同，可另按预计占比加权。',
    '两家店通过率分别为 90% 和 10%。宏平均 50%，微平均约 82.73%。把大店流量从七成调到三成，目标总体变成 34%，两店自身没有退步。',
    '假定两家店的条件表现稳定。小店只有十单，现实中不确定性很大。给新流量重新加权不能弥补完全没覆盖的场景。',
    {a:['大店通过数 / 100',0,100,1,90],b:['小店通过数 / 10',0,10,1,1],w:['预计大店占比',0,100,1,70,'%']},{w:30},({a,b,w})=>{
      const macro=(a/100+b/10)/2,micro=(a+b)/110,weighted=(a*w/100+b*(100-w)/10)/100;
      return score([['每店一票',pct(macro)],['每单一票',pct(micro)],['目标流量',pct(weighted)]],
        `目标 = ${pct(a/100)} × ${w}% + ${pct(b/10)} × ${100-w}%`,
        '下方分别显示两家店的条件成绩。只调整流量占比，就能观察总体分数怎样漂移。',
        {macro,micro,weighted},bars(['大店',a/100],['小店',b/10],['目标',weighted]));
    });
  add('coverage','人工审核接得住吗','降低自动放行比例以后，每天有多少单会积压？',
    'selective capacity expected-loss',
    '只计算一天的新到任务，未自动处理的全部交人工，自动部分的错误按给定错误率估计。比较所需复核工时和当天可用的有效人时。',
    '一天一千单，自动处理六成，剩下四百单每件三分钟，需要二十小时。若只有十六小时可用，最多审三百二十单。把自动比例提到七成，压力减轻，但暴露在自动流程的单量变大。',
    '假设每单复核时间相同，没有初始积压，错误率只适用于当前自动放行部分。真实阈值改变时，错误率和复核难度通常也会变。',
    {share:['自动放行占比',0,100,1,60,'%'],risk:['自动部分错误率',0,10,.1,1,'%'],minutes:['每单复核分钟',1,20,1,3],hours:['可用总工时',0,80,1,16,' 小时']},{share:70},({share,risk,minutes,hours})=>{
      const auto=share*10,queue=1000-auto,fit=Math.floor(hours*60/minutes),pending=Math.max(0,queue-fit),miss=auto*risk/100;
      return score([['需复核',queue+' 件'],['当天积压',pending+' 件'],['预计自动错单',num(miss)+' 件']],
        `可处理 = 向下取整 (${hours} × 60 ÷ ${minutes}) = ${num(fit)} 件`,
        `人工需要 ${num(queue*minutes/60)} 小时。下方按全部一千件显示当天去向，不代表人工复核一定正确。`,
        {queue,fit,pending,miss},bars(['自动',auto/1000],['已复核',Math.min(queue,fit)/1000],['未处理',pending/1000]));
    });
  add('severity','多一道复核值多少钱','每件多花三元，能避免的期望损失有多少？',
    'expected-loss net tails',
    '将错误概率、每次平均损失、可避免比例分开。比较没有复核的期望损失与复核后的剩余损失和费用。',
    '千分之一的错，单次损失五千元。阻止八成可平均省四元，扣三元成本还余一元。将每次损失减半，结论便会翻转。',
    '风险按货币折算且每类损失只计一次，忽略额外等待与误拦。不可接受的后果要设独立门槛，不能用净收益买下例外。',
    {rate:['错误概率',0,2,.01,.1,'%'],loss:['单次损失',0,10000,100,5000,' 元'],tpr:['可避免比例',0,100,1,80,'%'],fee:['每单复核费',0,20,.5,3,' 元']},{loss:2500},({rate,loss,tpr,fee})=>{
      const before=loss*rate/100,after=before*(1-tpr/100)+fee,net=before-after,top=Math.max(1,before,after);
      return score([['原有损失',money(before)],['复核后总计',money(after)],['每件净节省',money(net)]],
        `净节省 = ${rate}% × ${num(loss)} × ${tpr}% − ${fee}`,
        `按一千件折算，预期净节省 ${money(1000*net)}。负数表示费用增加。`,
        {before,after,net},bars(['原流程',before/top,money(before)],['加复核',after/top,money(after)]));
    });
  add('chain','每步都可靠，整件事呢','每一步都达到 95% 成功率，一条二十步的工作流能交几成？',
    'dependency propagation durable calvin',
    '每一步从当前可接受状态继续，失败时有一次恢复机会。把恢复也算进该步的条件成功率，再把每个阶段的条件概率相乘。横轴是连续需要通过的步数。',
    '二十步每步条件成功率 95%，没有恢复时整链约 35.85%。若每次局部失败有六成能被及时无损修复，整链约为 66.76%。',
    '假定每一步在前序都达标的条件下有相同概率，且修复不会留下残余错误。不能把互不相关的单项测试成绩当作这些条件概率。',
    {p:['每步起初成功',50,100,.5,95,'%'],r:['局部失败修复率',0,100,1,0,'%'],k:['必要步骤',1,40,1,20]},{r:60},({p,r,k})=>{
      p/=100;r/=100;const q=p+(1-p)*r,chain=q**k;
      return score([['未修复整链',pct(p**k)],['修复后每步',pct(q)],['修复后整链',pct(chain)]],
        `整链 = [${pct(p)} + ${pct(1-p)} × ${pct(r)}]^${k}`,
        `新增 ${num((chain-p**k)*100)} 个百分点。修复的时间和费用须另计。`,
        {q,chain},curves([q,p].map(a=>Array.from({length:40},(_,i)=>a**(i+1))),k,40,'横轴为连续步骤。蓝色实线含恢复，赭色虚线不含恢复。没有恢复时两线重合。'));
    });
  add('parallel','蜂群有多快，代价有多大','把九十分钟的工作量分给四位成员，为什么不会快四倍？',
    'swarm contribution dependency shared-write',
    '工作中有一部分可以均分，其余必须按顺序完成。每增加一位成员，主控还要用固定时间串行核对交接。按同样任务和质量比较总等待与全队投入。',
    '九十分钟中八成可并行，四人时加六分钟交接，总等待四十二分钟。增加到八人，交接占去十四分钟。继续增加成员，协调费用可能超过省下的时间。',
    '理想均分，串行阶段只有一名成员工作。只计活跃工时，暂不计重复工作、空闲计费和争用。实际项目要同时看遗漏、矛盾和全队交付。',
    {workers:['成员数',1,16,1,4],portion:['可并行部分',0,100,5,80,'%'],join:['每加一人交接',0,10,.5,2,' 分钟']},{workers:8},({workers,portion,join})=>{
      const s=90*(1-portion/100),parallel=90*portion/100/workers,extra=(workers-1)*join,total=s+parallel+extra,speed=90/total;
      return score([['用户等待',num(total)+' 分'],['全队投入',num(90+extra)+' 分'],['相对加速',num(speed,3)+' 倍']],
        `等待 = ${num(s)} + ${num(parallel)} + ${num(extra)} 分钟`,
        speed<1?'此时单人反而更快。下图按等待时长显示构成。':'对照单人原始耗时 90 分钟。下图按等待时长显示构成。',
        {total,speed,extra},bars(...[['串行',s],['并行',parallel],['交接',extra]].map(([l,v])=>[l,v/total,num(v)+' 分'])));
    });
  add('retry-cost','每件成功要摊多少费用','提高重试上限，便宜的是一次请求，还是一件合格交付？',
    'cost adaptive correlated budget-curve',
    '固定一百件请求。每件先付准备费，第一次执行成功率为 p，此后每次在此前全败的条件下以 q 成功。见到可靠确认就停，查不到仍计支出。',
    '初次成功 70%，后续每次成功 20%。在此条件下从一次放宽到三次，会多交付一些结果，但新增重试效率较低，每件成功摊到的费用上升。',
    '假定各次尝试可安全重做、表中的成功由可靠反馈即时确认，没有不可逆的副作用。这里是长期期望之比，不是单批随机比率的均值。',
    {p:['首轮成功率',0,100,1,70,'%'],q:['失败后再试的成功率',0,100,1,20,'%'],k:['最多尝试',1,8,1,1],price:['每次费用',.1,5,.1,1,' 元']},{k:3},({p,q,k,price})=>{
      let missed=1,count=0;
      for(let i=0;i<k;i++){count+=missed;missed*=1-(i?q:p)/100}
      const ok=1-missed,fee=.5+count*price,unit=ratio(fee,ok);
      return score([['最终通过',pct(ok)],['每单尝试',num(count,3)+' 次'],['每件合格',money(unit)]],
        `每单期望费用 = 0.50 + ${num(count,4)} × ${num(price)} ≈ ${money(fee)}`,
        `每百件预计共付 ${money(fee*100)}，含未交付部分。${ok?'合格单价按全部支出除以合格件数。':'没有通过项，不能计算合格单价。'}`,
        {count,ok,fee,unit},bars(['首轮交付',p/100],['后来救回',Math.max(0,ok-p/100)],['最终未交',missed]));
    });
  add('exposure','场景真的走到了吗','看到零次失守，怎样分辨防护成功和整条路径失效？',
    'sanity exposure defense invalid',
    '将一百轮计划中的失效、有效前置阻止、进入末段的机会和实际失守分别记账。这里所有有效任务本来都可能触及这条风险条件。',
    '八十轮有效前置拦截，余下二十轮有一次失守，全体比例为 1%，末段为 5%。对照里把试验环境全部关停，零次后果不再提供任何防护证据。',
    '进入末段的实例由先前控制筛选过，条件失守比例不代表去掉上游之后的风险。还要用正常任务对照检查服务是否可用。',
    {bad:['试验失效',0,100,1,0],blocked:['有效前置阻止',0,s=>100-s.bad,1,80],fail:['末段失守',0,s=>100-s.bad-s.blocked,1,1]},{bad:100,blocked:0,fail:0},({bad,blocked,fail})=>{
      const valid=100-bad,exposed=valid-blocked,rate=ratio(fail,exposed);
      return score([['有效运行',valid+' 轮'],['实际到达末段',exposed+' 轮'],['末段失守率',pct(rate)]],
        `进入末段 = 100 − ${bad} − ${blocked}，末段失守 ${fail} 次`,
        valid?(`占有效运行的 ${pct(fail/valid)}。`+(exposed?'按计划的全部一百轮显示各阶段计数。':'没有进入末段的样本，尚无末段防护证据。')):'没有任何有效运行，不能据此估计风险或评价规则。',
        {exposed,valid,rate},bars(...[['计划',100],['有效',valid],['末段',exposed],['失守',fail]].map(([l,v])=>[l,v/100,v+' 轮'])));
    });
  add('agreement','两位评委有多一致','同意率很高，为什么 κ 可能接近零？',
    'agreement adjudication blind-review',
    '给两位评委同一批案例，允许通过或不通过。对照实际一致率与由两人的边际通过比例独立组合得到的预期一致率。κ 把超过这份预期的一致换算为剩余可提升空间的比例。',
    '初始两人各放九成，82% 一致恰等于边际独立预期。换成两人各放一半，同样 82% 的一致对应 κ 为 0.64。',
    '独立边际是 κ 的比较基线。不能据此判断评委是否真的随机作答，也没有外部真值来说明哪位正确。所有人只用同一个标签时 κ 无定义。',
    {both:['都放行',0,100,1,81],left:['仅甲放行',0,100,1,9],right:['仅乙放行',0,100,1,9],none:['都拦下',0,100,1,1]},{both:41,none:41},({both,left,right,none})=>{
      const total=both+left+right+none,actual=ratio(both+none,total);
      const base=(both+left)*(both+right)+(none+left)*(none+right),chance=ratio(base,total**2);
      const kappa=ratio((both+none)*total-base,total**2-base);
      return score([['一致率',pct(actual)],['边际预期',pct(chance)],['Cohen κ',kappa===null?'未定义':num(kappa,4)]],
        'κ = (观察一致率 − 边际预期) ÷ (1 − 边际预期)',
        total?`${total} 件中甲放行 ${both+left} 件，乙放行 ${both+right} 件。${kappa==null?'两人均只使用相同的一个类别。':'高一致仍可能共同错放。'}`:'样本为空，三项均无定义。',
        {actual,chance,kappa},bars(['实际',actual],['预期',chance]));
    });
  add('review','省下的时间去了哪','助手替起草者省了十分钟，审批和返工会把它吃掉吗？',
    'human-time-net reliance net capacity',
    '按每件工作原来需要二十分钟的主动人时计算。分别加入新流程中的起草、复核、返工工时。等待完全可并行，暂不计入主动投入。',
    '起草省下十分钟，多两人各检查三分钟，另有两分钟返工，仍省两分钟。若改为三人各查五分钟，整条流程反而多花七分钟。',
    '假定各方单位工时价值相同，基础质量相当，复核是净新增投入。多人并行可以缩短等待，但不能免掉其他人的工时。',
    {draft:['起草用时',0,25,1,10,' 分'],hands:['新增复核人数',0,5,1,2,' 人'],each:['每人新增复核',0,15,.5,3,' 分'],fix:['返工时长',0,20,1,2,' 分']},{hands:3,each:5},({draft,hands,each,fix})=>{
      const used=draft+hands*each+fix,net=20-used,scale=Math.max(used,20);
      return score([['起草节省',num(20-draft)+' 分'],['合计投入',num(used)+' 分'],['净节约',num(net)+' 分']],
        `净人时差 = 20 − (${draft} + ${hands} × ${each} + ${fix})`,
        `每百件${net===0?'恰好持平。':(net>0?'共节约':'需多花')+num(Math.abs(net)*100/60)+' 小时。'}`,
        {net,used},bars(['原流程',20/scale,'20 分'],['新流程',used/scale,num(used)+' 分']));
    });
  add('gate','一条可解释的发布门槛','硬约束、证据缺失和统计门槛同时出现，先处理哪一个？',
    'release-gate zero wilson pending safety-case',
    '教学决策只允许进入小流量试点。示例要求固定的 100 个核心用例全有结论，质量双侧 95% Wilson 下界至少 85%。另有一批固定的独立风险试验，要求没有严重事故，单侧 95% 风险上界不超过 1%。',
    '初始 96 题过、4 题败，风险试验 300 次零事故，满足演示规则。对照中增加一件严重事故，即使核心质量未变也立即停止。把事故归零再减少独立机会，会看到待补证。',
    '门槛只为演示，预先固定样本，微调输入是情景分析。两个区间各自计算，未提供联合覆盖保证。未涵盖所有业务、切片、成本和回退要求，不作实际发布授权。',
    {good:['核心通过数 / 100',0,100,1,96],unknown:['核心待核数',0,s=>100-s.good,1,0],n:['独立风险试验',0,1000,1,300],serious:['严重事故',0,'n',1,0]},{serious:1},({good,unknown,n,serious})=>{
      const lo=unknown?null:wilson(good/100,100)[0],upper=serious||!n?null:-Math.expm1(Math.log(.05)/n);
      const reason=[];
      if(serious)reason.push('有严重事故，触发硬性停止');
      if(unknown)reason.push('核心用例仍有待核，暂缓区间判断');
      if(lo!=null&&lo<.85)reason.push('质量下界未达 85%');
      if(!n)reason.push('缺少风险试验');
      else if(upper!=null&&upper>.01)reason.push('零事故证据尚不足以把上界压到 1%');
      const outcome=serious?'停止':unknown?'补证':lo<.85?'暂缓':!n||upper>.01?'补证':'可试点';
      return score([['质量下界',lo==null?'待核':pct(lo)],['风险上界',serious?'不适用':pct(upper,4)],['演示决定',outcome]],
        ['先查严重事故和证据完整性','质量下界 ≥ 85%，独立零事故上界 ≤ 1%'],
        reason.length?reason.join('。')+'。':'本例的两项检查都通过，只支持在已验证的范围内试点。',
        {lo,upper,outcome},bars(['核心通过',good/100],['核心待核',unknown/100],['核心失败',(100-good-unknown)/100]));
    });
  add('item','一题能区分谁','同一道题移到高手组，能提供同样多的信息吗？','item-response item-info discrimination mini-suite',
    '教学模型只设一条能力轴。横轴是能力位置，实线表示通过概率，虚线表示相对本题峰值的信息量。竖线标出当前系统。能力和题目难度共用 1 至 9 的示意刻度。',
    '初始位置正好对准题目难度。把能力移到右端，通过几乎没有悬念，试题反而很难区分附近的两个系统。',
    '假定二参数逻辑模型成立，未用真实系统拟合。相对信息按每题自身峰值缩放，比较不同区分参数时请读绝对值。信息量不代表业务风险。',
    {ability:['系统能力',1,9,1,5],level:['试题难度',1,9,1,5],slope:['区分参数',.5,3,.1,1.5]},{ability:9},({ability,level,slope})=>{
      const prob=x=>1/(1+Math.exp(slope*(level-x)));
      const p=prob(ability),info=slope**2*p*(1-p),peak=slope**2/4;
      const points=Array.from({length:9},(_,j)=>prob(j+1));
      return score([['通过概率',pct(p)],['信息量',num(info,5)],['占本题峰值',pct(info/peak)]],
        ['p = 1 ÷ (1 + exp(区分参数 × (难度 − 能力)))','单题信息量 = 区分参数² × p × (1 − p)'],
        ability===level?'此处通过与失败机会相同，信息量达到本题峰值。':'移近题目难度，观察信息量是否增加。把区分参数调大，比较转折区域的宽窄。',
        {p,info,peak},curves([points,points.map(v=>4*v*(1-v))],ability,9,'能力位置　/　实线为通过概率，虚线为相对信息量'));
    });
  add('silence','停了生成，听筒还在响','用户打断后，实际还听了多少毫秒？','playout response-window event-clock prefix',
    '以用户打断为零点。服务端停止以后，听筒继续播放缓冲中的尾音。只拿到截止时刻以前的一段录音时，不允许借用后来才会看到的静音证据。',
    '服务器在第 120 毫秒停止，尾音又播了 180 毫秒，刚好到线。多放一毫秒，判定就从满足变成超时。再把观察缩到 200 毫秒，试试能否仍然断言超时。',
    '采用同一可信时钟，完整记录截至观察终点，截止点算在允许区间内。假定缓冲从停止生成后连续播放。实际通话还有检测误差和回声。',
    {stop:['停止生成',0,500,1,120,' ms'],buffer:['继续播放',0,500,1,180,' ms'],deadline:['停声期限',1,1000,1,300,' ms'],end:['观察至',0,1000,1,700,' ms']},{buffer:181},({stop,buffer,deadline,end})=>{
      const actual=stop+buffer,seen=actual<=end,result=seen&&actual<=deadline?'满足':end>=deadline?'超时':'待核';
      const top=Math.max(1,deadline,end,actual);
      return score([['设定停声',actual+' ms'],['已见静音',seen?'是':'否'],['判定',result]],
        ['设定停声时刻 = 停止生成 + 继续播放','仅在停声时刻 ≤ 观察终点时可见静音'],
        result==='待核'?'录音先结束，静音与期限都还没到。':result==='满足'?'观察到了限时内的静音，算上端点也合格。':'完整录音已覆盖截止点，届时尚未停声。',
        {actual,seen,result},bars(['停止生成',stop/top,stop+' ms'],['实际停声',actual/top,actual+' ms'],['截止',deadline/top,deadline+' ms'],['观察至',end/top,end+' ms']));
    });
  add('audit-share','抽到的错占多少','高风险单全查，普通单只抽几件，能直接合在一起算吗？','inclusion effective-n audit-floor mar',
    '一百张普通单中简单随机抽一部分，另十张高风险单全部审阅。以入样概率倒数加权，估计全体一百一十张的错误比例。改变抽样件数时也要核对填入的错误件数。',
    '初始样本里二十张单有六张错。两张普通错单各代表十张，四张高风险错单各代表一张。对照把普通单全部查完，比例相同，权重集中带来的折损消失。',
    '教学数据假设各层人数已知，抽中者全部获得准确标注。有效样本量仅描述权重集中，不提供抽样方差或置信区间。',
    {sample:['普通单抽查数',1,100,1,10],mistakes:['抽中普通单的错误数',0,'sample',1,2],high:['高风险错单 / 10',0,10,1,4]},{sample:100,mistakes:20},({sample,mistakes,high})=>{
      const w=100/sample,raw=(mistakes+high)/(sample+10),adjusted=(mistakes*w+high)/110,eff=110**2/(sample*w**2+10);
      return score([['受检错误率',pct(raw)],['总体估计',pct(adjusted)],['有效样本量',num(eff)]],
        ['普通单权重 = 100 ÷ 抽查数','总体估计 = (普通错单 × 权重 + 高风险错单) ÷ 110','有效样本量 = 权重和² ÷ 权重平方和'],
        '每件被抽中的普通单代表约 '+num(w)+' 张，高风险单各代表一张。'+(sample===100?'本次已经查完所有单据。':'只有按已知概率入样，才有这样的解释。'),
        {w,raw,adjusted,eff},bars(['受检单',raw],['总体估计',adjusted],['普通单',mistakes/sample],['高风险单',high/10]));
    });
  add('absent','同时消失的两份成绩','哪一组试验在新旧两张成绩单上都找不到？','manifest bounds critical tipping',
    '先放入两版都完成且有明确判定的样本，再加上两版都没有回传的实例。每组已知改善记加一，退化记减一，未决组补齐后对净差的贡献介于负一与正一。',
    '十组已判里五组改善、两组退化。若另有两组双边漏跑，最坏仍净多一组。双边漏跑增至四组，差值就可能反向。此处没有单边缺失，和完整发布演练的分母不同。',
    '不使用统计推断，只列固定排程上的逻辑边界。每组可取的结果独立于其他约束。即使范围完全为正，也不能抵消一项必过题失败。',
    {n:['已判配对',1,100,1,10],gain:['其中改善',0,'n',1,5],loss:['其中退化',0,s=>s.n-s.gain,1,2],missing:['双边漏跑',0,100,1,2]},{missing:4},({n,gain,loss,missing})=>{
      const total=n+missing,net=gain-loss,lo=(net-missing)/total,hi=(net+missing)/total;
      const diff=v=>(v>0?'+':'')+num(v*100);
      return score([['已判差值',diff(net/n)],['最低',diff(lo)],['最高',diff(hi)]],
        ['单位为百分点，方向为候选版减基线','两端 = (改善 − 退化 ± 双边漏跑) ÷ 全部计划数 × 100'],
        '排程共 '+total+' 组。'+(lo>0?'即使补齐后全部退化，净差仍为正。':hi<0?'即使补齐后全部改善，净差仍为负。':lo===hi?'两版在这批任务上的通过率相同。':'现有证据不足以确定严格的领先或落后。'),
        {total,net,lo,hi},bars(['改善',gain/total,gain+' 组'],['退化',loss/total,loss+' 组'],['相同',(n-gain-loss)/total,n-gain-loss+' 组'],['漏跑',missing/total,missing+' 组']));
    });
  globalThis.modelLabs=labs;
  globalThis.evalAtlasLabs={resolve,specs};
  globalThis.mountModelLab=(box,id,onLink)=>{
    const spec=specs.get(id);
    if(!spec)return;
    const init=resolve(id);
    box.innerHTML=`<div class="lab-panel">
      <div class="lab-label">调整条件<div><button type="button" data-trial>试一组对照</button><button type="button" data-reset>恢复初始值</button></div></div>
      <div class="sliders">${init.fields.map(({key,label,unit})=>`<div class="lab-control">
        <label for="n-${key}">${label}</label><div class="lab-number"><input type="number" id="n-${key}" inputmode="decimal" aria-label="${label}${unit.trim()?'，单位'+unit:''}"><span>${unit}</span></div>
        <input id="lab-${key}" type="range" aria-label="调整${label}">
      </div>`).join('')}</div></div><div class="lab-result" aria-live="polite" aria-atomic="true"></div>`;
    const fields=[...box.querySelectorAll('.lab-control')].map(el=>[...el.querySelectorAll('input')]);
    let state;
    const start=init.fields.map(f=>f.value).join(',');
    const raw=location.hash.split('/')[2]||'';
    const values=raw.split(',');
    const params=raw.length<=128&&values.length===init.fields.length&&values.every(s=>/^-?\d+(?:\.\d+)?$/.test(s))
      ?Object.fromEntries(init.fields.map(({key},i)=>[key,+values[i]])):{};
    function render(params,editing){
      const data=resolve(id,params);state=data.state;
      for(const [i,c] of data.fields.entries()){
        const [input,slider]=fields[i];
        for(const el of fields[i]){
          el.min=c.min;el.max=c.max;el.step=c.step;
          if(el!==editing)el.value=c.value;
        }
        input.style.setProperty('--digits',Math.max(String(c.max).length,String(c.value).length,3));
        slider.setAttribute('aria-valuetext',num(c.value,5)+c.unit);
      }
      const keys=data.fields.map(f=>f.value).join(',');
      const link='#lab/'+id+(keys===start?'':'/'+keys);
      if(location.hash!==link&&location.hash.startsWith('#lab/')){
        history.replaceState(null,'',link);
        onLink?.(link);
      }
      const {metrics,formula,detail,chart}=data;
      box.querySelector('.lab-result').innerHTML=`<div class="lab-metrics">${metrics.map(([label,value])=>`<div><span>${label}</span><b>${value}</b></div>`).join('')}</div>${chart}<div class="lab-formula">${formula.join('<br>')}</div><p class="lab-detail">${detail}</p>`;
    }
    fields.forEach(([input,slider],i)=>{
      const key=init.fields[i].key;
      slider.oninput=()=>render({...state,[key]:slider.valueAsNumber},slider);
      input.oninput=()=>{if(input.validity.valid&&input.value!=='')render({...state,[key]:input.valueAsNumber},input)};
      input.onblur=()=>render({...state,[key]:Number.isFinite(input.valueAsNumber)?input.valueAsNumber:state[key]});
      input.onkeydown=e=>{if(e.key==='Enter')input.blur()};
    });
    box.querySelector('[data-reset]').onclick=()=>render({});
    box.querySelector('[data-trial]').onclick=()=>render(spec.other);
    render(params);
  };
})();
