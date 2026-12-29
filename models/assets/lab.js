/* Small, deterministic models. Everything runs locally. Each experiment exposes the assumptions
   and the arithmetic as well as the result, so it is usable with a screen reader or without SVG. */
(()=>{
  const labs=[],models={};
  const n=(v,d=2)=>Number(v.toFixed(d)).toLocaleString('zh-CN',{maximumFractionDigits:d});
  const pct=v=>n(100*v,2)+'%';
  const sum=ns=>ns.reduce((a,b)=>a+b,0);
  const norm=a=>{const z=sum(a);return a.map(v=>v/z)};
  const softmax=(a,t=1)=>{const m=Math.max(...a);return norm(a.map(v=>Math.exp((v-m)/t)))};
  const register=(id,title,question,nodes,notes,limit,controls,compute,render)=>{
    labs.push({id,title,question,nodes:nodes.split(' '),notes,limit});
    models[id]={controls,compute,render};
  };
  const ctrl=(key,label,min,max,step,initial,format='')=>({key,label,min,max,step,initial,format});
  const rows=items=>`<div class="lab-metrics">${items.map(([label,value])=>`<div><span>${label}</span><b>${value}</b></div>`).join('')}</div>`;
  const bars=items=>`<div class="bars">${items.map(([label,value,text,accent])=>`<div><span>${label}</span><div><i class="${accent?'alt':''}" style="width:${Math.max(0,Math.min(100,value*100))}%"></i></div><strong>${text}</strong></div>`).join('')}</div>`;
  const calc=(formula,detail)=>`<div class="lab-formula">${formula}</div><p class="lab-detail">${detail}</p>`;
  const graph=(paths,points,lo,hi,x0,x1,note,guides=[])=>{
    const x=v=>25+(v-x0)/(x1-x0)*565,y=v=>175-(v-lo)/(hi-lo)*150,pair=([u,v])=>x(u).toFixed(1)+','+y(v).toFixed(1);
    const colors=['#305e82','#aa4e35','#377069'];
    return `<figure class="lab-graph"><svg viewBox="0 0 618 208" role="img" aria-label="${note}">${[0,.25,.5,.75,1].map(f=>`<path d="M25 ${25+150*f}H590" stroke="#dce0e0"/>`).join('')}
      ${guides.map(([v,name])=>`<path stroke="#708087" d="M${x(v)} 18V175" stroke-dasharray="4 3"/><text x="${x(v)}" y="196" text-anchor="middle">${name}</text>`).join('')}
      ${paths.map((ps,i)=>`<polyline stroke="${colors[i]}" fill="none" points="${ps.map(pair).join(' ')}" stroke-width="${i===1?3.5:2.5}" stroke-linejoin="round"/>`).join('')}
      ${points.map(([u,v,i=1])=>`<circle cx="${x(u)}" cy="${y(v)}" r="5.4" stroke="#fff" stroke-width="1.5" fill="${colors[i]}"/>`).join('')}
      </svg><figcaption>${note}</figcaption></figure>`;
  };
  register('bayes','警报有多可信','一万件货里，听到警报的那一件有多大概率真是次品？','bayes conditional naive',
    '先把次品比例从 1% 提到 10%，观察真警报如何挤过误报。再恢复初始条件，把误报率从 5% 降到 1%。在低基准率场景里，这个改动可能比把检出率再提高一些更有价值。',
    '图中是固定条件概率下的期望件数，允许小数。用在新工厂前，需重新测量两种条件概率。没有警报时，对警报的条件概率无定义。',
    [ctrl('prior','次品占比',.1,50,.1,1,'%'),ctrl('recall','次品检出率',0,100,1,90,'%'),ctrl('fpr','合格品误报率',0,25,.1,5,'%')],
    ({prior,recall,fpr})=>{
      const tp=prior*recall,fp=(100-prior)*fpr;
      return {tp,fp,rate:tp+fp?tp/(tp+fp):null,miss:prior*(100-recall)};
    },
    ({tp,fp,rate,miss})=>rows([['警报总数',n(tp+fp)],['其中真次品',rate===null?'无警报':pct(rate)],['漏检件数',n(miss)]])+
      bars([['真警报',rate||0,n(tp)+' 件'],['误报',rate===null?0:1-rate,n(fp)+' 件',true]])+
      calc(`P(次品｜响铃) = ${n(tp)} ÷ (${n(tp)} + ${n(fp)})`,rate===null?'目前没有警报。请提高检出率或误报率。':`每收到 100 次警报，平均约 ${n(rate*100,1)} 次来自次品。条形长度按警报总数计算。`));
  register('gradient','梯度下降的步子','同一条抛物线，为什么有人越走越近，有人反而越走越远？','gradient sgd backprop',
    '损失函数是 L(w) = (w − 3)²。把学习率调到 0.5，一步就能到达最低点。改成 0.9 会来回逼近，改成 1 会等幅摆动。更大的学习率会让这个例子发散。',
    '这是无噪声的一元二次函数。在线图中的纵轴表示参数，范围随轨迹自动变化。真实网络的曲率因方向而异，不能照抄这里的学习率。',
    [ctrl('start','起始参数',-3,9,.5,1),ctrl('lr','学习率',0,1.2,.05,.1),ctrl('steps','更新次数',1,16,1,6)],
    ({start,lr,steps})=>{
      const weights=[start];
      for(let i=0;i<steps;i++)weights.push(weights[i]-lr*2*(weights[i]-3));
      const last=weights.at(-1);
      return {last,loss:(last-3)**2,weights,steps};
    },
    ({weights:w,last,loss,steps})=>rows([['第一步',n(w[1],4)],['最后参数',n(last,4)],['最终损失',n(loss,5)]])+
      graph([w.map((v,i)=>[i,v]),[[0,3],[steps,3]]],w.map((v,i)=>[i,v,0]),Math.min(...w,3)-.3,Math.max(...w,3)+.3,0,steps,'横轴为更新次数。蓝点是参数，红线是目标 w = 3。',[[0,'0'],[steps,steps]])+
      calc('w 下一步 = w − 学习率 × 2 × (w − 3)',`起点 ${n(w[0])}，初始损失 ${n((w[0]-3)**2)}。每一步对比红线两侧的距离。`));
  register('return','现在四分，还是以后六分','如果要多走几步才拿到奖励，你会怎么选？','return value bellman',
    '单独改变折扣和等待步数，找到远期奖励跌破 4 的位置。折扣为 1 时，等待多久都不改变这项计算。折扣较低时，即使远期奖励很高也可能让位于眼前收益。',
    '假设结果确定，途中不另给分，两种选择领到奖励便结束。若行动会影响后续机会，必须把余下价值也计算在内。',
    [ctrl('gamma','每步折扣 γ',0,1,.01,.9),ctrl('delay','等待步数',1,15,1,2),ctrl('later','远期奖励',1,20,1,6,' 分')],
    ({gamma,delay,later})=>({gamma,delay,later,value:gamma**delay*later}),
    ({gamma,delay,later,value})=>rows([['现在领',4],['等一等',n(value,3)],['按回报选择',Math.abs(value-4)<1e-8?'持平':value>4?'等待':'现在']])+
      bars([['立即',4/Math.max(4,later),'4 分'],['折现后',value/Math.max(4,later),n(value,3)+' 分',true]])+
      calc(`延迟回报 = ${later} × ${gamma}^${delay} = ${n(value,4)}`,`等待 ${delay} 步时，每一步至少保留 ${pct((4/later)**(1/delay))} 的价值，延迟方案才能与 4 分持平。${later<4?'在给定范围内无法达到。':''}`));
  register('ppo','PPO 裁剪了什么','同一个概率比率，优势为正或为负，裁剪结果一样吗？','ppo advantage importance',
    '旧策略给这个动作 40% 的概率。新策略提高到 60% 时，比率为 1.5。正优势下，超过 1.2 的部分在本项不再多得分。把优势调到 −1，过量提高坏动作的概率仍会被惩罚。',
    '展示一个已采样动作的 PPO-Clip 最大化目标。图中没有价值损失、熵奖励或其他动作的耦合。裁剪不会把真实概率强制改写到给定区间。',
    [ctrl('prob','新动作概率',0,100,1,60,'%'),ctrl('adv','优势 A',-3,3,.25,1),ctrl('eps','裁剪幅度 ε',.05,.45,.05,.2)],
    ({prob,adv,eps})=>{
      const r=prob/40,clip=x=>Math.min(1+eps,Math.max(1-eps,x)),score=x=>Math.min(x*adv,clip(x)*adv);
      const xs=[0,1-eps,1+eps,2.5];
      return {r,raw:r*adv,term:clip(r)*adv,val:score(r),traces:[xs.map(x=>[x,x*adv]),xs.map(x=>[x,score(x)])],adv,eps};
    },
    ({r,raw,term,val,traces,adv,eps})=>rows([['新旧概率比',n(r,3)],['原目标',n(raw,4)],['取小值后',n(val,4)]])+
      graph(traces,[[r,val]],Math.min(0,2.5*adv)-.15,Math.max(0,2.5*adv)+.15,0,2.5,'横轴为概率比。蓝线表示原目标，红线表示取小值后的目标，圆点是当前设置。',[[0,'0'],[1-eps,eps<.1?'':n(1-eps)],[1+eps,eps<.1?'':n(1+eps)],[2.5,'2.5']])+
      calc(`min(r × A, clip(r) × A) = min(${n(raw,4)}, ${n(term,4)}) = ${n(val,4)}`,raw>val?'此处裁剪项生效。继续朝这个方向移动，当前样本的这一项不会再增加。':'原目标决定本项的数值。试着切换优势的正负。'));
  register('bpe','把字合成词元','同一小段文字，合并规则会怎样改变它占用的位置数？','bpe token wordpiece unigram',
    '从左到右看每轮最常出现的相邻对，选出一个，合并它所有不重叠的出现位置。遇到并列时按首次出现顺序决定。先改变“低温预警”的样本数，再重跑合并，看看同一条测试语句会怎样分词。',
    '教学模型从单个汉字起步，忽略特殊符号、字节编码与预切分。测试句只应用学好的合并顺序，不用测试句重新数频率。它不能预测特定厂商分词器的实际费用。',
    [ctrl('repeat','“低温预警”份数',1,9,1,5),ctrl('steps','合并轮数',0,6,1,3)],
    ({repeat,steps})=>{
      let texts=[...Array(repeat).fill('低温预警'),...Array(3).fill('高温预警'),...Array(3).fill('高温天气'),'天气预报'].map(s=>Array.from(s));
      const input=Array.from('低温天气高温预警');let test=input,history=[];
      for(let t=0;t<steps;t++){
        const counts=new Map();
        for(const row of texts) for(let i=1;i<row.length;i++){
          const key=row[i-1]+' '+row[i]; counts.set(key,(counts.get(key)||0)+1);
        }
        if(!counts.size)break;
        const [key,count]=[...counts].sort((a,b)=>b[1]-a[1])[0], [a,b]=key.split(' ');
        const merge=row=>{
          const out=[];
          for(let i=0;i<row.length;i++){
            if(row[i]===a&&row[i+1]===b){out.push(a+b);i++}else out.push(row[i]);
          }
          return out;
        };
        texts=texts.map(merge);test=merge(test);history.push({a,b,count});
      }
      return {input,test,history,repeat};
    },
    ({input,test,history,repeat})=>rows([['原始字数',input.length],['学到的合并',history.length],['切分后词元',test.length]])+
      `<p class="lab-detail">训练片段　低温预警 × ${repeat}　高温预警 × 3　高温天气 × 3　天气预报 × 1</p>
        <div class="token-line">${test.map(t=>`<b>${t}</b>`).join('')}</div>`+
      calc(history.map(({a,b,count},i)=>`${i+1}. ${a} + ${b} → ${a+b}　（${count} 次）`).join('<br>')||'尚未合并，保持逐字输入。','彩色块表示测试句“低温天气高温预警”的切分。训练集里常见的搭配，可能根本没在测试句中出现。'));
  register('attention','一次注意力计算','改变查询与键的匹配分数，最后读回的数怎样变化？','qkv attention softmax mask',
    '把键维数设为 4，缩放时每个点积除以 2。先将两项分数都调为 0，再提高第二项。分母也随之增大，所以第一项即使没动，权重仍会下降。打开遮罩会把第二项完全排除。',
    '这是一个头、一个查询、两个键和标量值的教学切片。输入是已经完成的点积，实际模型常有多个头、向量值、输出投影与残差。两项的权重只反映这一次读取。',
    [ctrl('first','与键甲的点积',-8,8,.1,0),ctrl('second','与键乙的点积',-8,8,.1,2.2),ctrl('mask','遮住乙',0,1,1,0,x=>x?'是':'否')],
    ({first,second,mask})=>{
      const p=mask?[1,0]:softmax([first,second],2);return {first,second,mask,p,value:2*p[0]+10*p[1]};
    },
    ({first,second,mask,p,value})=>rows([['键甲的值',2],['键乙的值',10],['加权读取',n(value,4)]])+
      bars([['甲权重',p[0],pct(p[0])],['乙权重',p[1],pct(p[1]),true]])+
      calc(`Softmax([${n(first/2)}, ${mask?'−∞':n(second/2)}]) → [${n(p[0],4)}, ${n(p[1],4)}]<br>${n(p[0],4)} × 2 + ${n(p[1],4)} × 10 ≈ ${n(value,4)}`,mask?'乙不可见，点积再高也不会分到权重。':'试试把两个点积一起增加相同的数。只要差值不变，两个权重就不变。'));
  register('compute','训练要算多久','如果参数与数据都翻倍，计算量会增加到几倍？','flops tokens scaling chinchilla inferenceopt',
    '先把参数从 1B 调成 2B，再把训练词元从 20B 调成 40B。算术工作量变成四倍。保持前两项乘积不变，比较不同方案需要保存的权重和每个参数读到的词元数。',
    '仅用稠密训练 6ND 粗估。B 是十亿，PFLOP/s 是每秒一千万亿次浮点运算。输入是整个集群的持续有效速度，未额外估算长序列、故障、优化器、采购或空闲开销。',
    [ctrl('params','参与计算的参数',1,100,1,1,' B'),ctrl('tokens','训练词元数',10,2000,10,20,' B'),ctrl('rate','持续有效速度',1,100,1,1,' PFLOP/s')],
    ({params,tokens,rate})=>({params,tokens,rate,work:6*params*tokens*1e18,hours:6*params*tokens*1e3/rate/3600}),
    ({params,tokens,rate,work,hours})=>rows([['每参数词元',n(tokens/params,1)],['16 位权重',n(params*2)+' GB'],['理想耗时',hours<72?n(hours,1)+' h':n(hours/24,1)+' 天']])+
      calc(`6 × ${params} × 10⁹ × ${tokens} × 10⁹ = ${work.toExponential(3)} FLOPs<br>除以 ${rate} × 10¹⁵ 次/秒，约 ${n(hours,1)} 小时`,'相同运算量下，数据质量、模型容量和配方还会改变结果。'));
  register('moe','多少专家同时工作','总权重相同，增加每次选中的专家会发生什么？','moe router ep parameters',
    '模型设有一部分每次都要读取的共享参数，以及若干大小相同的独立专家。改变选中的数量，整套权重的大小不变。扩大专家池，则总量上升而单个词元的路径可以保持不变。',
    '假设每个专家 0.5B 参数，按整网等效分组计算，没有另计路由、词嵌入与通信。给出的激活比例不是显存占用率，也不能直接换算成加速比。',
    [ctrl('experts','专家总数',8,128,8,32),ctrl('top','每次选中',1,8,1,2),ctrl('common','始终激活的参数',1,15,1,4,' B')],
    ({experts,top,common})=>({experts,top,common,total:common+experts*.5,active:common+top*.5}),
    ({total,active,top,common,experts})=>rows([['总量',n(total)+' B'],['每词元激活',n(active)+' B'],['激活比例',pct(active/total)]])+
      bars([['共享部分',common/total,n(common)+' B'],['路由激活',.5*top/total,n(.5*top)+' B',true],['其余专家',(total-active)/total,n(total-active)+' B']])+
      calc(`总参数 = ${common} + ${experts} × 0.5<br>激活参数 = ${common} + ${top} × 0.5`,'每条横线以总参数为分母。多个词元同时推理时，它们可能选择不同的专家。'));
  const mem=v=>v<1024**2?n(v/1024)+' KiB':v>=2**40?n(v/(2**40),2)+' TiB':v>=2**30?n(v/(2**30),2)+' GiB':n(v/(2**20),2)+' MiB';
  register('kv','历史记录占多少显存','把多头注意力改成分组查询，KV 缓存能省多少？','kv gqa flash mla kivi',
    '固定 32 个查询头、头维度 128。把 KV 头数从 32 调到 8，再调到 1，对应 MHA、一个 GQA 配置和 MQA。增加上下文长度或并发数，观察历史缓存怎样线性增长。',
    '按全层都保留完整历史、各请求等长、K 和 V 宽度相同估算。未计模型权重、页面碎片、共享前缀、量化尺度和临时缓冲。MLA、滑窗、混合层不能照搬同一公式。',
    [ctrl('length','每条词元数',10,20,1,13,v=>n(2**v,0)),ctrl('heads','KV 头数',0,5,1,3,v=>2**v),ctrl('layers','层数',8,96,8,32),ctrl('requests','并发序列',1,32,1,1),ctrl('bytes','每元素字节',1,2,1,2,' B')],
    ({length,heads,layers,requests,bytes})=>{
      const len=2**length,kv=2**heads,one=2*len*layers*128*kv*bytes;
      return {len,kv,layers,requests,bytes,one,all:one*requests,full:one*requests*32/kv};
    },
    ({len,kv,layers,requests,bytes,one,all,full})=>rows([['单请求',mem(one)],['合计缓存',mem(all)],['相对 MHA 节省',pct(1-all/full)]])+
      bars([['32 组 KV',1,mem(full)],['当前配置',all/full,mem(all),true]])+
      calc(`K 和 V × 层数 × 词元 × KV 头 × 头宽 × 字节 × 并发<br>2 × ${layers} × ${n(len)} × ${kv} × 128 × ${bytes} × ${requests} = ${n(all)} 字节`,`每 ${32/kv} 个查询头共用一组 KV。每条请求追加一个词元，理想缓存增加 ${n(one/len/1024)} KiB。`));
  register('dpo','偏好改变了多少','两份答案的概率都下降，为什么 DPO 损失反而能变小？','dpo bt ipo klcontrol',
    '固定参考模型对甲、乙两稿的概率为 20%、10%，优选甲稿。调整新模型的概率，观察赔率变化对损失的影响。把两项概率同比例缩小，损失保持不变。',
    '教学例子只有一对候选，剩余概率属于其他回答。此处用整段概率计算标准 DPO 损失，不做长度归一化。图中的相对胜率来自指定偏好模型，并非实测人类投票。',
    [ctrl('good','甲稿概率',1,45,1,12,'%'),ctrl('bad','乙稿概率',1,45,1,3,'%'),ctrl('beta','比例系数 β',.1,2,.1,1)],
    ({good,bad,beta})=>{
      const delta=beta*Math.log(good/bad/2),win=1/(1+Math.exp(-delta));
      return {good,bad,beta,win,loss:-Math.log(win)};
    },
    ({good,bad,beta,win,loss})=>rows([['新模型甲乙比',n(good/bad,3)+' ∶ 1'],['隐含甲胜率',pct(win)],['单对损失',n(loss,4)]])+
      bars([['参考甲',.2,'20%'],['当前甲',good/100,good+'%',true],['参考乙',.1,'10%'],['当前乙',bad/100,bad+'%',true]])+
      calc(`Δ = ${beta} × ln[(${good} ÷ ${bad}) ÷ 2]<br>损失 = ln(1 + exp(−Δ)) = ${n(loss,4)}`,good===2*bad?'相对赔率保持不变。无论 β 多大，隐含胜率都为 50%。':(good>2*bad?'相对赔率比原先更有利于甲稿。':'甲稿的相对优势减弱。')+'这两份回答总共占新模型概率的 '+(good+bad)+'%。'));
  register('grpo','组内谁值得鼓励','同一题的四份答卷都得满分，学习信号还有多少？','grpo drgrpo rlvr gspo',
    '把四份成绩逐一调成 1，观察组内差异消失。接着让一份得 0，另外三份仍得 1。再比较只差一小点的情况，看看除以组内标准差会怎样放大微小的评分差异。',
    '这里只计算结果奖励版 GRPO 的组内优势。按总体标准差归一化，标准差为零时将相对优势置零。实际实现也会使用样本标准差、小常数或其他缩放，还要计算策略比与正则项。',
    ['甲','乙','丙','丁'].map((name,i)=>ctrl('s'+i,name+'卷得分',0,1,.05,[1,0,0,1][i])).concat(ctrl('scale','除以标准差',0,1,1,1,v=>v?'是':'否')),
    ({s0,s1,s2,s3,scale})=>{
      const scores=[s0,s1,s2,s3],mean=sum(scores)/4,sd=Math.sqrt(sum(scores.map(x=>(x-mean)**2))/4);
      return {scores,mean,sd,scale,adv:scores.map(v=>sd<1e-10?0:(v-mean)/(scale?sd:1))};
    },
    ({scores,mean,sd,adv,scale})=>rows([['组均值',n(mean,4)],['总体标准差',n(sd,4)],['正优势数',adv.filter(x=>x>1e-10).length]])+
      bars(adv.map((v,i)=>[['甲','乙','丙','丁'][i]+' · '+n(scores[i]),Math.abs(v)/Math.sqrt(3),(v>1e-10?'+':'')+n(Math.abs(v)<1e-10?0:v,4),v<0]))+
      calc(`优势 = 得分 − 均值${scale?'，再除以标准差':''}`,sd<1e-10?'四份同分，组内相对信号为零。全对与全错都会如此。':'条长表示优势的绝对值，蓝色为正，赭色为负。四个优势的和为零。优势是相对量，正优势的答案也可能不完美。'));
  register('lora','一层矩阵要改多少参数','让两个瘦矩阵相乘，适配开销会减少到什么程度？','lora qlora dora adapters',
    '从 4096 × 4096、秩 8 开始。增大秩时，两份小矩阵的参数量随之线性增加。把输入和输出都设成 256，秩改成 128，观察可训练参数何时追上全量更新。',
    '只核算一层不带偏置的线性变换。基础权重仍要存放，梯度、优化器状态和激活另占空间。可训练参数降幅不能直接换算为总显存或耗时的降幅。',
    [ctrl('x','输入宽度',8,15,1,12,v=>n(2**v)),ctrl('y','输出宽度',8,15,1,12,v=>n(2**v)),ctrl('r','适配秩',0,8,1,3,v=>2**v)],
    ({x,y,r})=>({x:2**x,y:2**y,r:2**r,full:2**(x+y),extra:(2**x+2**y)*2**r}),
    ({x,y,r,full,extra})=>rows([['原矩阵参数',n(full)],['适配参数',n(extra)],['可训练量占比',pct(extra/full)]])+
      bars([['全量',full/Math.max(full,extra),mem(full*2)],['适配',extra/Math.max(full,extra),mem(extra*2),true]])+
      calc(`原矩阵 ${n(y)} × ${n(x)}<br>低秩增量 ${n(y)} × ${r} + ${r} × ${n(x)} = ${n(extra)}`,'横条比较 16 位可训练权重的存储量。'+(extra>=full?'这组尺寸下，低秩适配已没有参数量优势。':`这两份小矩阵的参数量是全量更新的约 1/${n(full/extra,1)}。`)));
  register('sampling','下一个词选谁','调高温度再缩小 Top-p，最后留下几个词？','temperature topk topp minp sample',
    '假设“傍晚开始下……”后四个候选的初始概率依次为 60%、20%、15%、5%。先只调温度，观察排序与分布。再逐一加入截断，观察被移除的候选与保留项的概率。',
    '采用固定顺序。先用正温度缩放对数概率，依次做 Top-k、Min-p，再在保留项中重新归一化后做 Top-p。始终留一项，最后再归一化。各类库的顺序可能不同。抽签位置只是一个固定随机数示例，不能当作实际天气概率。',
    [ctrl('t','温度 T',.1,2,.05,1),ctrl('k','Top-k',1,4,1,4),ctrl('min','Min-p',0,1,.01,0),ctrl('top','Top-p',.05,1,.01,.9),ctrl('rand','抽签位置',0,.999,.001,.72)],
    ({t,k,min,top,rand})=>{
      const base=[.6,.2,.15,.05],names=['雨','雪','冰雹','霜'];
      const scaled=softmax(base.map(Math.log),t);
      const prior=norm(scaled.map((v,i)=>i<k && v>=scaled[0]*min-1e-12?v:0));
      let c=0;
      const truncated=prior.map((v,i)=>{const keep=i===0||c<top-1e-12;c+=v;return keep?v:0});
      let x=0;
      const final=norm(truncated),pick=final.findIndex(v=>(x+=v)>rand);
      return {names,base,scaled,prior,final,pick,rand,kept:sum(scaled.filter((_,i)=>final[i]>0))};
    },
    ({names,scaled,prior,final,pick,rand,kept})=>rows([['合计保留',final.filter(x=>x>0).length+' 项'],['温度调整后保留质量',pct(kept)],['本次抽到',names[pick]]])+
      bars(names.map((name,i)=>[name,final[i],pct(final[i]),i===pick]))+
      calc(`温度后　${scaled.map(pct).join(' / ')}<br>前两轮筛选后　${prior.map(pct).join(' / ')}<br>Top-p 后　${final.map(pct).join(' / ')}`,`按上图从上往下分配区间，${n(rand,3)} 落在“${names[pick]}”的范围。新词一旦选定，下一步的条件分布也会变化。`));
  register('reliability','至少一次与每次都对','单次成功率不变，为什么试得越多，两种指标离得越远？','passk passall boundary bestn',
    '固定每次成功概率为 90%，把尝试次数由 1 拉到 5。比较“是否出现过可行答案”和“所有交付是否都可靠”。再将概率降到 50%，观察两条曲线靠近边界的速度。',
    '独立、同分布、相同难度的理想试验。横轴从 1 到 20 次，纵轴从 0 到 100%。候选里有正确答案不表示系统一定选中。图中已知单次概率，有限测试集可参照 pass@k 条目的组合数估计。',
    [ctrl('rate','单次成功概率',0,100,1,90,'%'),ctrl('k','独立尝试 k',1,20,1,5)],
    ({rate,k})=>{
      const p=rate/100,atLeast=i=>1-(1-p)**i,always=i=>p**i,trace=fn=>Array.from({length:20},(_,j)=>[j+1,fn(j+1)]);
      return {rate,k,one:atLeast(k),all:always(k),series:[trace(atLeast),trace(always)]};
    },
    ({rate,k,one,all,series})=>rows([['至少一次成功',one<1&&one>.99995?'> 99.99%':n(100*one,4)+'%'],['全部成功',all>0&&all<.00005?'< 0.01%':pct(all)],['预计成功次数',n(rate*k/100)]])+
      graph(series,[[k,one,0],[k,all,1]],0,1,1,20,'横轴为尝试次数。蓝线为至少一次成功，红线为每次都成功。纵轴每格 25 个百分点。',[[1,'1'],[5,'5'],[10,'10'],[15,'15'],[20,'20']])+
      calc(`至少一次 = 1 − (1 − ${n(rate/100)})^${k}<br>每次都对 = ${n(rate/100)}^${k}`,k===1?'一次尝试时两种指标相同。':'两种概率的差值对应“有成功也有失败”，约占 '+pct(one-all)+'。'));
  register('interval','两个百分点可靠吗','同样答对八成，十道题和一千道题告诉你的信息一样多吗？','interval calibration split',
    '把正确率设为 80%，只改变题目数量。观察 95% Wilson 区间怎样收窄。再设为 100%，看看只有十次测试且次次通过，是否就能保证下次一定成功。',
    '每题独立、服从相同成功概率的二项模型。把目标正确率四舍五入成整数题数。若题目之间重复、分布变化或反复用本套题选模型，这个区间无法反映相应偏差。比较两套模型还应保留逐题配对结果。',
    [ctrl('total','题目数量',0,8,1,4,v=>n([10,20,50,100,200,500,1000,2000,10000][v])),ctrl('target','目标答对率',0,100,1,80,'%')],
    ({total,target})=>{
      const m=[10,20,50,100,200,500,1000,2000,10000][total],correct=Math.round(target*m/100),p=correct/m,z=1.95996398454;
      const center=(p+z*z/(2*m))/(1+z*z/m),half=z*Math.sqrt(p*(1-p)/m+z*z/(4*m*m))/(1+z*z/m);
      return {m,p,correct,lo:Math.max(0,center-half),hi:Math.min(1,center+half)};
    },
    ({m,p,correct,lo,hi})=>rows([['答对题数',n(correct)+' / '+n(m)],['区间下限',pct(lo)],['区间上限',pct(hi)]])+
      bars([['下限',lo,pct(lo)],['样本率',p,pct(p),true],['上限',hi,pct(hi)]])+
      calc(`p̂ = ${correct} ÷ ${m}，z ≈ 1.96<br>(p̂ + z²/2n ± z √(p̂(1−p̂)/n + z²/4n²)) / (1 + z²/n)`,'若反复按同样方式独立抽题并构造区间，约 95% 的区间会覆盖真实成功率。单个区间的宽度约为 '+n(100*(hi-lo))+' 个百分点。'));
  register('threshold','错拦还是漏过','同一批包裹，为什么提高准确率反而可能花更多钱？','confusion precision roc selective',
    '十二件货各有一个异常分数，里面有四件真次品。把阈值从 80 降到 41，再逐步调高。记录成本最低的阈值和准确率最高的阈值是否相同。',
    '分数越高越可疑，达到阈值就拦下。真阳性和真阴性不计费。此处把同一批数据用于演示与比较，实际选阈值要用验证集，再在独立样本上验收。没有拦下任何货时精确率无定义。',
    [ctrl('t','拦截阈值',0,100,1,80),ctrl('miss','每次漏检的代价',1,50,1,15,' 元'),ctrl('falseCost','每次错拦的代价',1,10,1,2,' 元')],
    ({t,miss,falseCost})=>{
      const items=[98,93,88,80,73,65,56,48,41,33,17,5].map((score,i)=>({score,bad:[0,2,3,8].includes(i),flag:score>=t}));
      const tp=items.filter(x=>x.bad&&x.flag).length,fp=items.filter(x=>!x.bad&&x.flag).length,fn=4-tp,tn=8-fp;
      return {tp,fp,fn,tn,items,t,miss,falseCost,cost:fn*miss+fp*falseCost};
    },
    ({tp,fp,fn,tn,items,miss,falseCost,cost})=>rows([['准确率',pct((tp+tn)/12)],['精确率',tp+fp?pct(tp/(tp+fp)):'无定义'],['召回率',pct(tp/4)]])+
      `<div class="token-line decisions">${items.map(x=>`<b class="${x.flag?'flag':''}">${x.score} ${x.bad?'次':'良'}${x.flag?' · 拦':''}</b>`).join('')}</div>`+
      calc(`错拦 ${fp} × ${falseCost} + 漏检 ${fn} × ${miss} = ${cost} 元`,`真阳性 ${tp}，假阳性 ${fp}，真阴性 ${tn}，假阴性 ${fn}。上行每格依次标注分数、真实类别和是否被拦。`));
  register('loss','猜对一次值几比特','两套模型次次都选同一个字，训练损失为什么差这么多？','entropy ce ppl mle clm',
    '把三个位置上给原文的概率先全部调成 50%，再把最后一个调到 1%。对照逐项损失和几何平均概率。恢复后试试把 90% 改成 60%，看排名不变时损失会怎样变。',
    '示意每步只有两个候选，按原文前缀计算，不让模型自己生成。底数取 2，故交叉熵以比特表示。困惑度相当于平均有效分支数，可以超过 2。比较前要统一分词、文本和计分范围。',
    ['春','风','起'].map((s,i)=>ctrl('p'+i,'给“'+s+'”的概率',1,100,1,[80,60,90][i],'%')),
    ({p0,p1,p2})=>{
      const probs=[p0,p1,p2].map(p=>p/100),losses=probs.map(p=>-Math.log2(p)),loss=sum(losses)/3;
      return {probs,losses,loss,ppl:2**loss,gm:2**(-loss)};
    },
    ({losses,loss,ppl,gm})=>rows([['交叉熵',n(loss,3)+' 比特'],['困惑度',n(ppl,3)],['几何平均概率',pct(gm)]])+
      bars(losses.map((v,i)=>[['春','风','起'][i],v/Math.log2(100),n(v,3)+' 比特',v===Math.max(...losses)]))+
      calc(`平均损失 = (${losses.map(v=>n(v,3)).join(' + ')}) ÷ 3<br>困惑度 = 2 的 ${n(loss,3)} 次方 ≈ ${n(ppl,3)}`,'各条长度按 1% 概率对应的损失归一化。若给真答案的概率继续趋近于零，这一项损失会继续增长。'));
  register('episode','录像停止，比赛结束了吗','同一个终点画面，为什么用不同的停止信号会学出两种价值？','episode td0 return environment',
    '先把停止原因设为“自然终止”，再改成“外部截断”。让未来价值 V 从正变负，看看哪一种情况下丢掉后续项反而过于乐观。',
    '这里计算一条转移的一步 TD 目标。仅有外部截断时用真实末帧估值，假定任务仍可继续。若时限本来就是任务规则的一部分，走到时限可算自然终止。两种情况重开时都要重置环境。',
    [ctrl('done','停止原因',0,1,1,0,v=>v?'自然终止':'外部截断'),ctrl('reward','这一步的奖励',-5,5,1,1),ctrl('gamma','折扣 γ',0,1,.01,.9),ctrl('next','末帧的未来价值 V',-10,10,.5,5)],
    ({done,reward,gamma,next})=>({done,reward,gamma,next,boot:(1-done)*gamma*next,target:reward+(1-done)*gamma*next}),
    ({done,reward,gamma,next,boot,target})=>rows([['即时奖励',n(reward)],['计入未来',n(boot,3)],['学习目标',n(target,3)]])+
      calc(`奖励 + (1 − 终止标记) × γ × V<br>${reward} + (1 − ${done}) × ${gamma} × (${next}) = ${n(target,3)}`,done?'任务消失在这里，再高的末帧预测都不进入这次目标。':`若误作自然终止，这个目标会${boot>0?'少算 '+n(boot,3)+' 分':boot<0?'多算 '+n(-boot,3)+' 分':'碰巧不变'}。`));
  register('quant','一颗离群值的代价','只有一个数特别大，其余小数如何一起丢失精度？','quant ptq outlier smoothquant',
    '看同一组数 −1、−0.5、0.25、0.75 和一个正数。保持 4 位，把最后一项从 1 调到 32。再把保留上限改成 2，比较前四项和全组的误差。',
    '采用逐组、有符号、对称的均匀量化，用正负同样多的整数档位，保留零。绝对值恰好位于中点时向远离零的方向舍入。只演示数值重建，不模拟实际内核速度或模型质量。',
    [ctrl('bits','每个数的位宽',2,8,1,4,' bit'),ctrl('max','第五个数',1,32,1,16),ctrl('clip','保留上限',1,32,1,32)],
    ({bits,max,clip})=>{
      const a=[-1,-.5,.25,.75,max],q=2**(bits-1)-1,scale=Math.min(clip,max)/q;
      const ints=a.map(v=>Math.sign(v)*Math.min(q,Math.round(Math.abs(v)/scale))),decoded=ints.map(i=>i*scale);
      const errors=decoded.map((v,i)=>Math.abs(v-a[i]));
      return {a,ints,decoded,scale,q,avg:sum(errors)/a.length,small:sum(errors.slice(0,4))/4};
    },
    ({a,ints,decoded,scale,q,avg,small})=>rows([['量化步长',n(scale,4)],['前四项平均绝对误差',n(small,4)],['全组平均绝对误差',n(avg,4)]])+
      calc(`原值　${a.join('　')}<br>编码　${ints.map(v=>n(v)).join('　')}<br>还原　${decoded.map(x=>n(x,4)).join('　')}`,`整数范围 −${q} 到 ${q}。原值除以步长后舍入并截断，再乘步长还原。当上限低于最大值时，大数会受损，小数可能更准。`));
  register('rrf','让两份检索榜单合流','只知道两份榜单的名次，怎么比较关键词搜索与语义搜索？','rrf bm25 dpr rerank',
    '关键词榜前三名为甲、乙、丙，向量榜前三名为丁、乙、甲。先让两榜等权，再把向量权重加倍。观察两份榜单上都排第二的乙，什么时候能超过只有一边特别强的结果。',
    '只读每份榜单的前三项，未出现的文档贡献为零。把向量项乘以权重是这里的扩展，设为 1 时回到等权 RRF。数值是排序分，不能当作相关概率。并列按甲乙丙丁排列。',
    [ctrl('smooth','平滑常数 k',0,100,1,2),ctrl('weight','向量结果权重',0,3,.05,1),ctrl('swap','交换向量榜前两名',0,1,1,0,v=>v?'交换':'不交换')],
    ({smooth,weight,swap})=>{
      const lex=['甲','乙','丙'],dense=swap?['乙','丁','甲']:['丁','乙','甲'];
      const scores=['甲','乙','丙','丁'].map(name=>{
        const a=lex.indexOf(name)+1,b=dense.indexOf(name)+1;
        return {name,a,b,score:(a?1/(smooth+a):0)+(b?weight/(smooth+b):0)};
      }).sort((a,b)=>b.score-a.score);
      return {lex,dense,smooth,weight,scores};
    },
    ({lex,dense,smooth,weight,scores:s})=>rows([['关键词榜',lex.join(' · ')],['向量榜',dense.join(' · ')],['融合第一',s[0].name]])+
      bars(s.map(({name,a,b,score},i)=>[name+'　'+(a||'–')+' / '+(b||'–'),score/s[0].score,n(score,5),!i]))+
      calc(`得分 = 1 / (${smooth} + 词项排名) + ${weight} / (${smooth} + 向量排名)`,'横条按最高分缩放。标签依次标出两榜排名，缺席以短横线表示，对应分数项直接取零。'));
  register('cost','每份合格交付花多少','单次调用便宜一半，为什么合格成果的成本可能更高？','cost reviewtime feedbackloop passk budgetcurve',
    '给每个任务设独立的开工成本，每次尝试都计模型和复核费用。先把重试上限设成一次，再增至三次。接着把固定成本归零，看看提高重试上限是否仍会改变每份合格交付的均摊成本。',
    '假设每次成功概率恒定、相互独立，复核总能识别错误且成功即停。最后仍未完成的任务也消耗预算。现实中的相关失败、漏判、排队、人工兜底和错误代价都应另计。',
    [ctrl('rate','单次通过率',0,100,1,60,'%'),ctrl('k','每任务最多尝试',1,10,1,3,' 次'),ctrl('fixed','每任务准备费用',0,30,.5,3,' 元'),ctrl('call','每次模型费用',.1,8,.1,1,' 元'),ctrl('review','每次复核费用',0,20,.5,2,' 元')],
    ({rate,k,fixed,call,review})=>{
      const p=rate/100,success=1-(1-p)**k,tries=p?success/p:k;
      const spend=fixed+tries*(call+review);
      return {k,p,success,tries,spend,unit:success?spend/success:null,fixed,call,review};
    },
    ({k,p,success,tries,spend,unit,fixed,call,review})=>rows([['最终通过率',pct(success)],['每任务平均尝试',n(tries,3)],['每份合格交付',unit===null?'无合格件':n(unit,2)+' 元']])+
      bars([['准备',fixed/spend,n(fixed)+' 元'],['模型',tries*call/spend,n(tries*call,3)+' 元'],['复核',tries*review/spend,n(tries*review,3)+' 元',true]])+
      calc(`通过率 = 1 − (1 − ${n(p)})^${k}<br>每任务平均支出 = ${fixed} + ${n(tries,3)} × (${call} + ${review}) ≈ ${n(spend,3)} 元`,unit===null?'没有任务能通过，无法定义合格交付成本。':`长期按 100 个任务折算，支出约 ${n(100*spend)} 元，合格约 ${n(100*success)} 份。二者相除包括了失败任务的花费。`));
  register('patches','一张图要读多少步','图片边长翻倍，为什么全局注意力中的位置配对可能变成十六倍？','vit dynamicres videotime attention',
    '假设我们用不重叠的正方形图块表示方形图片，始终保留原图比例。把 224 像素换成 448，数一数图块，再改为 32 像素的大块。增加视频帧数后，比较每帧独立读取和整段一起读。',
    '示意图只画第一帧，每边最多显示 16 格，实际格数列在下方。每个图块变成一个位置，不含额外词元、重叠、降采样、图块合并或时空压缩。配对数描述全注意力的一部分计算，不代表模型总开销或收费词元数。',
    [ctrl('edge','图像边长',1,4,1,1,v=>224*v+' px'),ctrl('tile','每块边长',0,2,1,1,v=>8*2**v+' px'),ctrl('frames','总帧数',1,32,1,1),ctrl('joint','跨帧连接',0,1,1,1,v=>v?'全连接':'逐帧独立')],
    ({edge,tile,frames,joint})=>{
      const side=224*edge/(8*2**tile),count=side**2,total=count*frames;
      return {side,frames,count,total,joint,pairs:joint?total**2:frames*count**2};
    },
    ({side,frames,count,total,joint,pairs})=>rows([['每帧图块',n(count)],['全部位置',n(total)],['配对数',n(pairs)]])+
      `<figure class="patch-figure"><div class="patch-grid" style="--units:${Math.min(side,16)}" aria-hidden="true"></div><figcaption>首帧 · ${side} × ${side} 格${side>16?'，图中仅画左上 16 × 16 格':''}<br>${joint?'任意两帧的图块可直接相连':'每帧只能连接内部的图块'}</figcaption></figure>`+
      calc(`每帧 ${side}² = ${n(count)} 个位置，合计 ${frames} 帧<br>${joint?`${n(total)}²`:`${frames} × ${n(count)}²`} = ${n(pairs)} 对`,'按有方向的位置对计数，包含每个位置与自身的配对。逐帧计算还需其他机制整合时间信息。'));
  // Perception, feedback and collective decisions, each paired with a printable worked example.
  const drawing=(svg,note)=>`<figure class="lab-graph"><svg viewBox="0 0 618 208" aria-label="${note}" role="img">${svg}</svg><figcaption>${note}</figcaption></figure>`;
  register('overlap-box','偏五格算不算找对','同样偏移五个像素，为什么小物体更容易被判成定位错误？','detect coco maskrcnn opendet',
    '蓝框代表目标位置，红框代表预测，两框边长相同。先把目标边长从 20 改到 10，再让偏移量逐渐追上边长。阴影面积表示两个框共同覆盖的位置。',
    '连续平面坐标，不额外计入端点像素。这里只有一对方框，示例阈值取交并比至少 0.5。多目标评测还要看置信度、匹配顺序、漏检与不同阈值。',
    [ctrl('side','目标边长',5,40,1,20,' px'),ctrl('dx','横向偏差',0,35,1,5,' px'),ctrl('dy','纵向偏差',0,25,1,0,' px')],
    ({side,dx,dy})=>{
      const w=Math.max(0,side-dx),h=Math.max(0,side-dy),inter=w*h,union=2*side**2-inter;
      return {side,dx,dy,w,h,inter,union,iou:inter/union};
    },
    ({side,dx,dy,w,h,inter,union,iou})=>{
      const k=Math.min(178/(side+dy),558/(side+dx)),x=309-k*(side+dx)/2;
      const rect=(u,v,width,height,stroke,fill)=>`<rect x="${x+u*k}" y="${14+v*k}" width="${width*k}" height="${height*k}" stroke="${stroke}" stroke-width="2.5" fill="${fill}"/>`;
      return rows([['相交面积',n(inter)],['合并面积',n(union)],['交并比',pct(iou)]])+
        drawing(rect(0,0,side,side,'#315c7e','#315c7e15')+rect(dx,dy,side,side,'#a04a31','#a04a3115')+rect(dx,dy,w,h,'none','#4d777e75'),'蓝框为目标，红框为预测。图按可用空间缩放，面积单位为平方像素。')+
        calc(`交并比 = ${inter} ÷ (2 × ${side}² − ${inter}) ≈ ${n(iou,4)}`,iou>=.5?'通过了示例中的 0.5 定位阈值。':'未达到示例中的 0.5 定位阈值。');
    });
  register('stereo-depth','两眼之间有多远','同样看错一个像素，远处物体的距离误差为什么更大？','stereo epipolar pinhole visualservo',
    '先保持焦距与相机间距不变，减小同一点在左右图像上的水平位置差。距离随视差的倒数增长，少量像素误差会在远处放大。再试着增加两台相机的间距。',
    '采用经过校正的平行针孔相机。距离沿光轴测量，焦距以像素给出。图中误差上下界只改变匹配位置一像素，不包括标定、畸变、遮挡或匹错物体。',
    [ctrl('baseline','相机间距',3,25,1,12,' cm'),ctrl('focal','像素焦距',200,1200,50,600,' px'),ctrl('disp','水平视差',2,100,1,36,' px')],
    ({baseline,focal,disp})=>{
      const c=baseline*focal/100,at=d=>c/d;
      return {focal,baseline,disp,z:at(disp),near:at(disp+1),far:at(disp-1),curve:Array.from({length:101},(_,j)=>[disp/2+j*disp*.015,at(disp/2+j*disp*.015)])};
    },
    ({z,near,far,disp,baseline,focal,curve})=>rows([['估计距离',n(z,3)+' m'],['视差多一格',n(near,3)+' m'],['视差少一格',n(far,3)+' m']])+
      graph([curve],[[disp,z],[disp+1,near,2],[disp-1,far,2]],0,2.12*z,disp/2,disp*2,'横轴为视差，蓝线为距离。红点是本次测量，绿点是两种一像素偏差。',[[disp/2,n(disp/2)],[disp,disp],[disp*2,disp*2]])+
      calc(`距离 = ${focal} × ${n(baseline/100)} ÷ ${disp} = ${n(z,4)} 米`,`少一格时，距离会高估约 ${n((far-z)*100,2)} 厘米。此处只计算深度，不包含从相机到手臂的坐标变换。`));
  register('sample-event','那一秒拍到了吗','一段短动作发生在两帧之间，增加总片长为什么没用？','videotime agentvideo slowfast tracking',
    '红色带是一个短暂事件，竖线是固定间隔的采样。保持事件长度不变，滑动采样起点，用同一套模型也会得到不同证据。再缩短采样间隔，找到每次都能拍到的临界位置。',
    '假设事件起点相对采样网格的相位均匀，观测瞬时完成，左端计入、右端不计。理论命中率是随机相位下至少取到一帧的概率，不能代表看懂了动作。',
    [ctrl('duration','事件时长',50,800,10,150,' ms'),ctrl('period','采样间隔',50,800,10,500,' ms'),ctrl('phase','采样相位',0,99,1,50,'%')],
    ({duration,period,phase})=>{
      const offset=phase*period/100,times=[];
      for(let i=-20;i<=20;i++){
        const t=offset+i*period;
        if(t>=-800&&t<=1000)times.push(t);
      }
      const hits=times.filter(t=>t>=0&&t<duration);
      return {duration,period,hits,times,p:Math.min(1,duration/period)};
    },
    ({duration,period,hits,times,p})=>rows([['这次拍到',hits.length+' 帧'],['随机相位命中率',pct(p)],['随机相位漏拍率',pct(1-p)]])+
      drawing(`<rect x="278" y="61" width="${duration*.31}" height="77" fill="#ac4d3235"/><path d="M30 138H588" stroke="#284e65"/><text x="278" y="177" text-anchor="middle">0 ms</text>`+
        times.map(t=>`<path d="M${278+.31*t} 54v88" stroke="${hits.includes(t)?'#a0442d':'#315c7e'}" stroke-width="${hits.includes(t)?4:2}"/>`).join(''),'事件从 0 毫秒开始。横轴只截取附近的时段，红线是落在事件内的采样。')+
      calc(`随机相位命中率 = min(1, ${duration} ÷ ${period})`,hits.length?`第一帧在事件开始后 ${n(hits[0])} 毫秒取得。要识别运动方向通常还要多帧。`:'当前相位下，事件结束时下一帧还没到。'));
  register('filter-gain','定位该信谁','轮子推算走了十米，相机说是十四米，机器人应该信哪边？','kalman slam covariance visualservo',
    '蓝条表示预测的权重，红条表示相机读数的权重。把相机测量的标准差从一米提高到四米，比较更新后的位置。再把两种标准差一起加倍，检查位置和剩余不确定性各自怎样变。',
    '这里只做一次一维线性高斯测量更新，假定两个误差独立、无系统偏差，观测与状态同单位。连续使用同一测量不会带来这些独立信息。',
    [ctrl('prior','预测标准差',.5,6,.5,2,' m'),ctrl('sensor','测量标准差',.5,6,.5,1,' m'),ctrl('value','相机读数',6,18,.5,14,' m')],
    ({prior,sensor,value})=>{
      const gain=prior**2/(prior**2+sensor**2);
      return {prior,sensor,value,gain,x:10+gain*(value-10),sd:Math.sqrt((1-gain)*prior**2)};
    },
    ({prior,sensor,value,gain,x,sd})=>rows([['测量权重',pct(gain)],['更新后位置',n(x,3)+' m'],['剩余标准差',n(sd,3)+' m']])+
      bars([['预测',1-gain,pct(1-gain)],['相机',gain,pct(gain),true]])+
      calc(`增益 = ${prior}² ÷ (${prior}² + ${sensor}²)<br>位置 = 10 + ${n(gain,5)} × (${value} − 10)`,'标准差先平方得到方差。测量越不稳定，更新应越谨慎。'));
  register('servo','夹爪为什么来回摆','每次都朝目标靠近，为什么最后反而离得更远？','feedback pid stability visualservo',
    '从零开始靠近位置 10。每轮移动剩余距离的一定比例。比例小于一时逐步逼近，大于一时可能越过目标，恰好等于二时在两边等幅来回。继续增加比例，观察误差如何扩大。',
    '这是一个无惯性、无延迟的一维离散比例控制示例。没有积分、微分、速度上限和碰撞约束。稳定区间只适用于这里的更新式，不能用来整定真实机械臂。',
    [ctrl('gain','每步修正比例',0,2.3,.05,.6),ctrl('steps','反馈轮数',2,18,1,8)],
    ({gain,steps})=>{
      const positions=[[0,0]];
      for(let i=1;i<=steps;i++){const x=positions.at(-1)[1];positions.push([i,x+gain*(10-x)])}
      const ys=positions.map(p=>p[1]),x=ys.at(-1);
      return {gain,steps,positions,x,error:Math.abs(x-10),peak:Math.max(...ys,10)-10,lo:Math.min(...ys)-1,hi:Math.max(10,...ys)+1};
    },
    ({gain,steps,positions,x,error,peak,lo,hi})=>rows([['末次位置',n(x,3)],['最大过冲',n(peak,3)],['末次绝对误差',n(error,4)]])+
      graph([positions,[[0,10],[steps,10]]],positions.map(([i,y])=>[i,y,0]),lo,hi,0,steps,'横轴为反馈次数。红线是目标位置，蓝点是每次动作后的实际位置。',[[0,'0'],[steps,steps]])+
      calc(`下一轮误差 = (1 − ${gain}) × 本轮误差`,gain===0?'没有执行修正。':gain<2?'误差绝对值会逐渐缩小，或一步归零。':gain===2?'误差左右反转，大小不变。':'误差大小逐轮放大，曲线纵轴会随轨迹缩放。'));
  register('drift','世界模型能想多远','每一步都只错两厘米，为什么十步后的误差不一定是二十厘米？','world pets mbpo mpc',
    '红线是一次预测到底的偏差，蓝线会定期回到真实观测。调整误差放大系数，比较每步都把旧误差放大、保留和缩小三种情况。试着增加重观测间隔，看看中途最大偏差怎样变化。',
    '简化为单方向的确定性误差，假设新偏差始终同号，重观测能无代价地消除旧偏差。曲线记录每一步校正前的误差。真实误差有正有负，传感器本身也可能失准。',
    [ctrl('bias','新增偏差',.5,5,.5,2,' cm'),ctrl('growth','旧误差倍率',.5,1.3,.05,1),ctrl('period','每几步重观测',1,10,1,5)],
    ({bias,growth,period})=>{
      const run=reset=>{const ps=[[0,0]];for(let i=1;i<=10;i++)ps.push([i,bias+growth*((i-1)%reset===0?0:ps.at(-1)[1])]);return ps};
      const direct=run(10),closed=run(period);
      return {bias,growth,period,direct,closed,peak:Math.max(...closed.map(p=>p[1])),end:direct.at(-1)[1]};
    },
    ({bias,growth,period,direct,closed,peak,end})=>rows([['全程推演末偏差',n(end,1)+' cm'],['重观测前最大值',n(peak,1)+' cm'],['中途重观测',Math.floor(9/period)+' 次']])+
      graph([closed,direct],closed.map(([x,y])=>[x,y,0]),0,end*1.1,0,10,'横轴是推演步数。蓝点定期清除旧误差再继续，红线始终接着上一步预测。',[[0,'0'],[5,'5'],[10,'10']])+
      calc(`新误差 = ${growth} × 旧误差 + ${bias} 厘米`,`每 ${period} 步更新一次。第十步后任务结束，不再计入观测次数。`));
  register('simpson','分组都赢，总分却输了','两种难度里甲都更准，合起来怎么会是乙更准？','simpson do shift equalopp',
    '甲在简单题和难题上分别有 90% 和 60% 的通过率，乙对应为 80% 和 50%。两边最初拿到的难题比例不同。把两者的难题比例调成一样，再检查排名。',
    '这里固定各组的条件成功率，只改变混合比例。标准化时假设两类任务各半。真实评估要先确定目标人群和分配机制，并检查是否还有未测的混杂因素。',
    [ctrl('hardA','甲的难题占比',0,100,5,80,'%'),ctrl('hardB','乙的难题占比',0,100,5,20,'%')],
    ({hardA,hardB})=>({hardA,hardB,a:.9-.3*hardA/100,b:.8-.3*hardB/100}),
    ({hardA,hardB,a,b})=>rows([['甲的总通过率',pct(a)],['乙的总通过率',pct(b)],['各半时甲领先','10 个百分点']])+
      bars([['实际甲',a,pct(a)],['实际乙',b,pct(b),true],['各半甲',.75,'75%'],['各半乙',.65,'65%',true]])+
      calc(`甲 = 90% × ${100-hardA}% + 60% × ${hardA}%<br>乙 = 80% × ${100-hardB}% + 50% × ${hardB}%`,Math.abs(a-b)<1e-9?'两者的总通过率相同。':a<b?'两项分组都领先的甲，在汇总后排到了后面。':'按当前混合比例，甲在分组和总体中都领先。'));
  register('trail','蜂群多久能忘掉旧路','旧出口突然关闭，为什么保留太多经验会拖慢改道？','aco boids pso swarm',
    '关闭旧路时，旧路标记为 12，新路为 1。每轮让两边旧标记按同一比例衰减，新路另加一份成功反馈。把蒸发率从 10% 调到 40%，比较旧路线索被超过的时间。',
    '教学模型假定每轮总有探路者在新路成功一次，选择概率仅按标记比例计算。没有距离、拥堵、随机发现和最小探索率，因此只能解释记忆更新，不能外推真实蜂群效率。',
    [ctrl('fade','每轮蒸发比例',0,90,5,10,'%'),ctrl('reward','每轮新路增量',.5,4,.5,1),ctrl('rounds','经过轮次',1,30,1,5)],
    ({fade,reward,rounds})=>{
      const k=1-fade/100,curve=[[0,1/13]];let old=12,next=1;
      for(let i=1;i<=30;i++){old*=k;next=next*k+reward;curve.push([i,next/(next+old)])}
      return {fade,reward,rounds,curve,p:curve[rounds][1],first:curve.find(([i,p])=>p>.5+1e-12)?.[0]||null};
    },
    ({fade,reward,rounds,curve,p,first})=>rows([['新路占比',pct(p)],['旧路占比',pct(1-p)],['新路首次过半',first?'第 '+first+' 轮':'超过 30 轮']])+
      graph([curve,[[0,.5],[30,.5]]],[curve[rounds]],0,1,0,30,'蓝线是选择新路的概率，水平线为一半。圆点标出所选轮次。',[[0,'0'],[15,'15'],[30,'30']])+
      calc(`新路标记 = 上轮标记 × ${100-fade}% + ${reward}<br>旧路标记 = 上轮标记 × ${100-fade}%`,'两条路线各自的标记除以当轮标记总量，就得到图中的选择概率。'));
  register('weather','预报太有把握了吗','两位预报员都猜对七天，为何一个人反而输给每天都报七成的人？','brier calibration crps gencast',
    '十天中有七天下雨。预报员每天给出同一个概率。先把预报从七成调到九成，二者按过半就报雨的规则都猜对七天。比较雨天和晴天各自贡献的平方误差。',
    '只考察二元事件，Brier 分数取十天的平均平方误差，越低越好。固定概率忽略了每天的差别。真实预报还应检查地区分布、区分能力与不同天气造成的实际损失。',
    [ctrl('p','每天报雨的概率',0,100,5,70,'%'),ctrl('wet','十天中的雨天',0,10,1,7,' 天')],
    ({p,wet})=>{
      const q=p/100,score=r=>(wet*(1-r)**2+(10-wet)*r**2)/10;
      return {q,wet,val:score(q),best:score(wet/10),curve:Array.from({length:101},(_,i)=>[i,score(i/100)])};
    },
    ({q,wet,val,best,curve})=>rows([['按过半猜对',q>.5?wet+' 天':10-wet+' 天'],['平均平方误差',n(val,4)],['最优固定误差',n(best,4)]])+
      graph([curve],[[100*q,val],[10*wet,best,2]],0,1.05,0,100,'横轴是报雨概率，纵轴为误差。红点是当前选择，绿点是这批数据最好的固定概率。',[[0,'0'],[50,'50%'],[100,'100%']])+
      calc(`分数 = [${wet} × (1 − ${q})² + ${10-wet} × ${q}²] ÷ 10`,`固定报告 ${wet*10}% 能得到本批最低误差。看过答案再选择的概率不代表下一批天气。`));
  register('search-width','搜索为什么很快用完预算','每一步只多留一个候选，完整检查所有路径要多算多少？','heuristic astar minimaxgame alphabeta mcts',
    '令每个中间状态都能走到同样多的新状态，画出每深一层增加的数量。先把每层分支从三增到四，再多看两步，观察预算足以完成的最深层次。',
    '假设一棵没有重复状态的完整树，根也算一次评估。只示意最朴素的逐层枚举。现实的图搜索会去重、剪枝或提前结束，每个状态的成本也不一样。',
    [ctrl('branch','每处可选动作',1,8,1,3),ctrl('depth','向前看几步',1,8,1,6),ctrl('budget','最多查多少状态',100,5000,100,1500)],
    ({branch,depth,budget})=>{
      const counts=Array.from({length:depth+1},(_,i)=>branch**i);
      const full=counts.map((count,i)=>sum(counts.slice(0,i+1)));
      return {branch,depth,budget,counts,all:full.at(-1),afford:full.filter(n=>n<=budget).length-1};
    },
    ({branch,depth,budget,counts,all,afford})=>rows([['末层路径数',n(counts.at(-1))],['总状态数',n(all)],['能完整查到',afford+' 步']])+
      bars(counts.map((v,i)=>['第 '+i+' 层',v/counts.at(-1),n(v),i>afford]))+
      calc(`总数 = ${counts.map(x=>n(x)).join(' + ')}`,`每层数量乘 ${branch}。${all>budget?'遍历全树还差 '+n(all-budget)+' 次检查。':'完成后还剩 '+n(budget-all)+' 次检查。'}`));
  register('ctc-repeat','“好”和“好好”','三个时刻都听到了“好”，为什么转写结果可能只有一个字？','ctc deepspeech conformer',
    '只有“好”和空白两种标签。先把连续的同一标签合并，再删掉空白。“好好好”得到“好”，“好·好”得到“好好”。让首尾两帧共享一个出字概率，只改中间一帧，看看哪些路径会合到同一条转写。',
    '这是给定录音后的三帧 CTC 教学模型。每条路径的概率按各帧标签概率相乘。空白是对齐符号，未必对应声学静音。真实识别还有更多音节、时间步和解码选择。',
    [ctrl('edge','首尾各帧出字概率',0,100,5,80,'%'),ctrl('middle','中间帧出字概率',0,100,5,90,'%')],
    ({edge,middle})=>{
      const totals=[0,0,0],p=[edge/100,middle/100,edge/100];
      const paths=Array.from({length:8},(_,i)=>{
        const bits=p.map((_,j)=>(i>>(2-j))&1);
        const label=bits.map(b=>b?'好':'·').join('');
        const length=bits.filter((b,j)=>b&&!bits[j-1]).length;
        const prob=bits.reduce((v,b,j)=>v*(b?p[j]:1-p[j]),1);
        totals[length]+=prob;
        return {label,length,prob};
      }).sort((a,b)=>a.length-b.length);
      return {edge,middle,totals,paths};
    },
    ({edge,middle,totals,paths})=>rows([['空串',pct(totals[0])],['好',pct(totals[1])],['好好',pct(totals[2])]])+
      bars(paths.map(p=>[p.label,p.prob,pct(p.prob),p.length!==1]))+
      calc(`P(好好) = ${edge}% × ${100-middle}% × ${edge}% = ${pct(totals[2])}<br>P(好) = 1 − P(空串) − P(好好)`,'圆点代表空白。蓝色的六条路径都只产生一个“好”，它们的概率要相加。注意两端各有一个“好”时，中间放空白才会保留两次。'));
  register('edit-mask','只改伞面，怎样算对','一笔也没改，为什么整张图还能拿到九十分？','instructpix promptedit lpips sam',
    '把一张照片简化成 200 格。其中 20 格伞面要染成黄色，其余 180 格应当保持原样。先试一次完全不动的编辑，再提高伞面命中数、加入几格误涂。把三项分数分开看。',
    '已知精确掩码，单格只有达标或不达标两种状态。色差、纹理和人的感知不会这么整齐。若改坏的是人脸或签名，一小格也可能无法接受。',
    [ctrl('hit','改对的伞面',0,20,1,0,' 格'),ctrl('stray','误涂的背景',0,180,1,0,' 格')],
    ({hit,stray})=>({hit,stray,inside:hit/20,outside:(180-stray)/180,score:(hit+180-stray)/200}),
    ({hit,stray,inside,outside,score})=>{
      let target=0,other=0;
      const cells=Array.from({length:200},(_,i)=>{
        const x=i%20,y=Math.floor(i/20),inner=x>=7&&x<12&&y>=3&&y<7;
        const color=inner?(target++<hit?'#c28319':'#325e7d'):(other++<stray?'#a54934':'#dfe5e6');
        return `<rect x="${109+x*20}" y="${4+y*20}" width="18" height="18" fill="${color}"/>`;
      });
      return rows([['全图正确',pct(score)],['伞面改对',pct(inside)],['背景保留',pct(outside)]])+
        drawing(cells.join(''),'中央蓝格是待改的伞面，黄格是已改对的部分。外围灰格应保留，红格是误涂。')+
        calc(`全图正确率 = (${hit} + 180 − ${stray}) ÷ 200 = ${pct(score)}`,`伞面漏了 ${20-hit} 格，背景误涂 ${stray} 格。全图分数对两种错误一视同仁，它们对这次委托的意义却很不同。`);
    });
  register('paired-images','究竟是谁追谁','把两张图和两句说明交叉配对，能否查出模型只偏爱一句话？','winoground vqa clevr clip',
    '甲图中猫追狗，乙图中狗追猫。句一是“猫追狗”，句二是“狗追猫”。模型给每对图文各打一个相似度分。先固定图片比较两句，再固定句子比较两图。试着只调高乙图和句二的匹配分。',
    '仿照双图双句组合测试，正确项必须严格高于同一行与同一列的错误项，平分不通过。四个数是教学设定，分数无需归一化。一组通过仍可能靠背景或构图猜对。',
    [ctrl('a1','甲图与句一',0,100,1,80),ctrl('a2','甲图与句二',0,100,1,60),ctrl('b1','乙图与句一',0,100,1,70),ctrl('b2','乙图与句二',0,100,1,50)],
    ({a1,a2,b1,b2})=>{
      const texts=Number(a1>a2)+Number(b2>b1),images=Number(a1>b1)+Number(b2>a2);
      return {a1,a2,b1,b2,texts,images,margin:Math.min(a1,b2)-Math.max(a2,b1)};
    },
    ({a1,a2,b1,b2,texts,images,margin})=>rows([['给图选句',texts+' / 2'],['给句选图',images+' / 2'],['整组',margin>0?'通过':'未通过']])+
      bars([['甲与一',a1/100,a1],['甲与二',a2/100,a2,true],['乙与一',b1/100,b1,true],['乙与二',b2/100,b2]])+
      calc(`最小分差 = min(${a1}, ${b2}) − max(${a2}, ${b1}) = ${margin}`,'蓝条是正确配对，红条是交换主语和宾语后的配对。最短的蓝条必须比最长的红条更长，四次判断才全对。'));
  register('rule-chain','缺一段记录，还能推出吗','一本只记直达线路的时刻表，怎样回答换乘后能否到达？','logicprogram predicate ontology',
    '从 A 出发，时刻表依次记有 A 到 B、B 到 C，一直到 E 到 F 的单向线路。规则很简单，若已知能到某站，该站的直达终点也能到。每一轮只使用上一轮结束时已有的事实。抽走一条记录，再增加推理轮数。',
    '采用开放世界假设。表里没写的车次仍可能存在。程序只证明按这些记录能到哪里，不能由证明失败推出实际没有线路。没有考虑时刻、票价或换乘时间。',
    [ctrl('rounds','推理轮数',0,7,1,5),ctrl('gap','抽走哪一段',0,5,1,0,v=>v?'第 '+v+' 段':'不抽走')],
    ({rounds,gap})=>{
      const stations=Array.from('ABCDEF'),seen=new Set(['A']);
      for(let i=0;i<rounds;i++){
        const known=new Set(seen);
        for(let j=1;j<stations.length;j++)if(j!==gap&&known.has(stations[j-1]))seen.add(stations[j]);
      }
      return {stations,gap,hits:[...seen]};
    },
    ({stations,gap,hits})=>{
      const lines=stations.slice(1).map((k,i)=>`<path d="M${76+i*104} 99h51l-9 -7m9 7l-9 7" fill="none" stroke="${gap===i+1?'#a54934':'#586d7b'}" stroke-width="3" ${gap===i+1?'stroke-dasharray="4 4"':''}/>`);
      const dots=stations.map((k,i)=>`<circle cx="${49+i*104}" cy="99" r="23" fill="${hits.includes(k)?'#315c7e':'#e3e7e6'}"/><text x="${49+i*104}" y="106" text-anchor="middle" style="fill:${hits.includes(k)?'white':'#364f60'};font-size:22px">${k}</text>`);
      return rows([['新增可达站',hits.length-1],['最远可证',hits.at(-1)],['能到 F 吗',hits.includes('F')?'可证':'未知']])+
        drawing(lines.join('')+dots.join(''),'蓝色是已有证据可达的站点，灰色尚未证实。红色虚线表示缺失的记录。')+
        calc(`能到 X 且有 X 到 Y 的车，则能到 Y。<br>已证可达 = { ${hits.join(', ')} }`,hits.includes('F')?'每次换乘都有一段记录支持。':hits.length===gap?'可达范围已经不再扩大。需要新证据才能继续。':'再增加一轮，看看哪一个站点会加入。');
    });
  const order='bayes threshold loss gradient return episode ppo bpe attention compute moe kv dpo grpo lora patches sampling quant rrf reliability interval cost overlap-box stereo-depth sample-event filter-gain servo drift simpson trail weather search-width ctc-repeat edit-mask paired-images rule-chain'.split(' ');
  labs.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  globalThis.modelLabs=labs;
  globalThis.evaluateLab=(id,params={})=>{
    const spec=models[id];
    const args=Object.fromEntries(spec.controls.map(c=>[c.key,c.initial]));
    return spec.compute({...args,...params});
  };
  // Each comparison starts from the defaults to isolate a change in the question.
  const trials={
    bayes:{prior:10},threshold:{t:41},loss:{p2:60},gradient:{lr:.5},return:{delay:4},
    episode:{done:1},ppo:{adv:-1},bpe:{steps:0},attention:{mask:1},compute:{params:2,tokens:40},
    moe:{top:8},kv:{heads:5},dpo:{good:8,bad:1},grpo:{s1:1,s2:1},lora:{r:6},
    patches:{edge:2},sampling:{t:.4},quant:{clip:2},rrf:{weight:2},reliability:{k:1},
    interval:{total:0},cost:{k:1},'overlap-box':{side:10},'stereo-depth':{disp:12},'sample-event':{period:100},
    'filter-gain':{sensor:4},servo:{gain:1.6},drift:{growth:1.2},simpson:{hardA:50,hardB:50},
    trail:{fade:40},weather:{p:90},'search-width':{branch:4},
    'ctc-repeat':{middle:10},'edit-mask':{hit:18,stray:4},'paired-images':{b2:90},'rule-chain':{gap:3}
  };
  const display=(c,v)=>String(typeof c.format==='function'?c.format(v):n(v,5)+c.format);
  globalThis.modelLabSpec=id=>{
    const {controls,render}=models[id];
    return {controls,trial:trials[id],display,html:params=>render(globalThis.evaluateLab(id,params))};
  };
  globalThis.mountModelLab=(box,id)=>{
    const {controls,compute,render}=models[id];
    box.innerHTML=`<div class="lab-panel"><div class="lab-label">调整条件 <div><button type="button" data-trial>试一组对照</button><button type="button" data-reset>恢复初始值</button></div></div>
      <div class="sliders">${controls.map(c=>`<label><span>${c.label}</span><output for="lab-${c.key}"></output><input id="lab-${c.key}" type="range" aria-label="${c.label}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.initial}"></label>`).join('')}</div></div>
      <div class="lab-result" aria-live="polite" aria-atomic="true"></div>`;
    const inputs=[...box.querySelectorAll('input')];
    function refresh(){
      const state={};
      inputs.forEach((el,i)=>{
        const c=controls[i],v=el.valueAsNumber;state[c.key]=v;
        const value=display(c,v);
        el.setAttribute('aria-valuetext',value);
        el.previousElementSibling.value=value;
      });
      box.querySelector('.lab-result').innerHTML=render(compute(state));
    }
    box.addEventListener('input',refresh);
    const apply=overrides=>{
      inputs.forEach((el,i)=>el.value=overrides[controls[i].key]??controls[i].initial);
      refresh();
    };
    box.querySelector('[data-reset]').addEventListener('click',()=>apply({}));
    box.querySelector('[data-trial]').addEventListener('click',()=>apply(trials[id]));
    refresh();
  };
})();
