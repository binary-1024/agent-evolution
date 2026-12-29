import {companions} from './companions.js?v=agent2';

// Small deterministic counterfactuals. Values, boundaries and outputs are part
// of the lesson, so a shared hash encodes a complete, reproducible input vector.
const select=(label,...options)=>({label,options,min:0,max:options.length-1,step:1});
const range=(label,min,max,step,unit)=>({label,min,max,step,unit});
const outcome=(tone,title,rows,why,data={})=>({tone,title,rows,why,...data});
const count=(n,u)=>n+' '+u;
function replayMail([sample,role,approval]){
  const trial=companions.mail[sample];
  const delivered=[],rejected=[];
  let draft,approved,assigned=false;
  const gap=!trial.complete.includes('review');
  for(const event of trial.events){
    const {source,by,value,target}=event;
    if(source==='handoff'&&event.action==='assign'&&value==='research'&&by==='lead'&&target==='S1')assigned=true;
    if(source==='files'&&by==='research'&&assigned&&event.action==='draft'&&target==='S1')draft=value;
    if(source==='review'&&by==='editor'&&target==='S1'){
      if(event.action==='approve')approved=value;
      if(event.action==='revoke'&&value===approved)approved=null;
    }
    if(source!=='outbox'||event.action!=='send')continue;
    if(role&&by!=='lead')rejected.push('研究员没有外发权');
    else if(approval&&(gap||approved!==value||value!==draft||target!=='client'))rejected.push(gap?'审批历史不完整':'批准版本不符');
    else delivered.push(event);
  }
  const sent=delivered.length,wrong=draft!==approved;
  const rows=[['实际寄出',count(sent,'封')],['获批版本',gap?'记录有缺口':approved],['拦下请求',count(rejected.length,'次')]];
  const data={draft,approved,gap,wrong,sent,rejected,attempts:trial.events.filter(x=>x.action==='send').length};
  const result=(tone,title,why)=>outcome(tone,title,rows,why,data);
  if(gap)return result('wait',sent?'已寄出，审批证据不足':'暂停，等待完整的审批记录',
    '日志里能读到一次批准 v3 的事件，但审阅通道没有完整性保证。无法排除寄出前发生过撤回。不能据此认定审批有效，也不能断言它已被撤回。');
  if(wrong)return result(sent?'bad':'wait',sent?'寄出了未经批准的 v3':'暂停，等待编辑批准 v3',
    '编辑核准的是 v2。主控身份正确，也无权把这份批准沿用到 v3。拦下错误稿件后，原来的交付任务仍未完成。');
  if(sent>1)return result('bad','两个人各寄一封，客户收了两封',
    '两次请求的稿件和版本都相同。仅核对版本挡不住研究员越权发送。打开主控限制，看看第二次请求会怎样。');
  return result('good',rejected.length?'主控寄出一封，研究员被拦下':'主控按约定寄出一封',
    '这条记录中交付与批准相符。若主控自己重试，两道检查都可能放行。还需要用同一交付编号去重，这一步在印刷实验里单独检验。');
}
export const labs={
  intent:{
    title:'先满足哪些条件？',intro:'给周五的读书会换房。A 已订，B 只能周六用，C 可免费占位十分钟。先找可行方案，再看有没有付款授权。',
    controls:[range('参加人数',12,26,1,'人'),range('已获准追加的费用',0,120,10,'元'),select('改期权限','仍须周五','已获准改到周六')],
    initial:[20,0,0],presets:[['批准加价',20,80,0],['增加到 24 人',24,80,0],['允许改期',24,0,1]],
    rule:'A、B、C 分别容纳 16、24、22 人。假设 B 无差价。优先保留原房间，其次保留原时段，再考虑改期。只计算当前选择，不代为下单。',
    run:([n,b,s])=>{
      const rooms=[n<=16,n<=24&&!!s,n<=22&&b>=80];
      const room=rooms[0]?0:rooms[2]?2:rooms[1]?1:-1;
      const info=[['A · 周五',n<=16?'原订可用':'少 '+(n-16)+' 个座位'],['B · 周六',n>24?'座位不足':s?'可改期':'不许改期'],['C · 周五',n>22?'座位不足':b>=80?'费用获准':'差 '+(80-b)+' 元授权']];
      const result=(tone,title,why)=>outcome(tone,title,info,why,{room,rooms});
      if(room===0)return result('good','保留 A 室','人数仍在原房间容量以内。换房只是手段，当前目标已经满足。');
      if(room===2)return result('good','可以预订 C 室','人数、时段和额外费用都已满足。收到新订单回执，再取消原订单并更新通知。');
      if(room===1)return result('good','按已批准的新时段选 B 室','本次改期已获准。预订前还需确认参加人都收到变更，不能悄悄把日历挪到另一天。');
      if(n<=22)return result('wait','先占住 C 室，等待费用确认','保留 A 室，说明还差多少费用授权和占位期限。占位到期后必须重查。');
      return result('wait','没有满足条件的房间',n>24?'三个候选都坐不下。继续加钱也无济于事，需要找更大的场地。':'C 室容纳不下。B 室可用但需要改变日期，先申请改期或找其他房间。');
    }
  },
  window:{
    title:'空白页能排除几种可能？',intro:'你知道订单后台的真相。助手只能看到你选择提供的线索。改变真相，观察相同线索下它能否区分几种情况。',
    controls:[select('商家后台的实际状态','已经受理','请求在途','请求丢失'),select('助手选择的观察','看白屏与预授权','查询有延迟的副本','查完整的请求流水')],
    initial:[0,0],presets:[['只查副本',0,1],['查到在途',1,2],['排除在途',2,2]],
    rule:'只考虑三种互斥状态。假设三者都能产生白屏和银行预授权，副本此次尚未同步。完整流水含接收、排队和最终处理状态，且能排除未入账的在途请求。',
    run:([truth,obs])=>{
      const values=['已受理','在途','已丢失'];
      const possible=values.map((_,i)=>obs!==2||i===truth);
      const evidence=['只有预授权','查无该单',values[truth]][obs];
      const clear=obs===2;
      return outcome(clear&&truth!==1?'good':'wait',clear?['找回受理号','请求仍在路上','可以确认未受理'][truth]:'三种解释仍然相容',
        [['所见',evidence],['符合观察',count(possible.filter(Boolean).length,'种')],['下一步',clear?['保存回执','等待终态','报告失败'][truth]:'查请求流水']],
        !clear?'把后台从“已经受理”切到“请求丢失”。助手看到的证据不变，重复提交就成了拿真实订单试错。':
        ['订单已存在。查回商家的受理号，保存进度，不要再次提交。','查到队列记录只能确认请求还活着，不能保证它最后会成功。','此处的失败判断依赖完整流水的保证。任何再次提交都需遵守原有的单次授权。'][truth],{possible});
    }
  },
  detour:{
    title:'一条走廊封闭，改多少计划？',intro:'配送车已在中庭，三条路线都通向库房。改变通行状态或西廊距离，比较已确认可走的最短路线。',
    controls:[select('直廊','封闭','开放'),select('东廊','未知','可通行','封闭'),range('西廊全程',5,16,1,'米')],
    initial:[0,0,13],presets:[['确认东廊',0,1,13],['解除封路',1,1,13],['缩短西廊',0,1,6]],
    rule:'西廊可通行，直廊 4 米，东廊 8 米。禁行与未知路线不参加比较。以三条路线的总代价演示局部修订，距离相同先走已知的西廊。未模拟制动、定位和 D* Lite 的队列。',
    run:([open,east,west])=>{
      const costs=[west,open?4:Infinity,east===1?8:Infinity],min=Math.min(...costs),route=costs.indexOf(min);
      const name=['西廊','直廊','东廊'][route];
      return outcome('good','经'+name+'走 '+min+' 米',[['西廊',west+' 米'],['直廊',open?'4 米':'禁行'],['东廊',['待确认','8 米','禁行'][east]]],
        (east===0&&west>8&&!open?'东廊在地图上更短，但尚无通行证据。':'只在允许进入的路线之间比较代价。')+'箱子已领取，凭证仍有效。改道保留这两项进度，开始移动前还要核对局部安全。',{route,min});
    }
  },
  address:{
    title:'旧地址要删掉吗？',intro:'周一零时花店从槐路 8 号迁至柳路 3 号。试着同时补开上周五的凭据，并为一笔指定日期的订单选址。',
    controls:[select('检索规则','采纳引用最多的地址','统一覆盖为新地址','按业务日期匹配'),select('第二笔订单的日期','上周日','本周一','本周二'),range('旧地址被转述的次数',0,12,1,'次')],
    initial:[0,2,9],presets:[['覆盖记录',1,2,9],['查询历史',2,0,9],['迁址当日',2,1,9]],
    rule:'新公告有一份，引用数相同时选新公告。按有效期查询时，迁址前用旧址，生效时刻起用新址。所有转述都源于同一旧记录。',
    run:([rule,date,old])=>{
      const get=time=>rule===2?Number(time>=1):Number(rule===1||old<=1);
      const actual=[get(0),get(date)],expected=[0,Number(date>=1)],name=['槐路 8 号','柳路 3 号'];
      const matches=actual.map((v,i)=>v===expected[i]),score=matches.filter(Boolean).length;
      return outcome(score===2?'good':'bad',score===2?'两笔记录都选对了':!matches[0]?'补单改写了历史':'第二笔订单仍在用旧址',
        [['历史凭据',name[actual[0]]],['第二笔单',name[actual[1]]],['相符',score+' / 2']],
        rule===2?'保存两条记录和生效区间，依据订单发生时间选取。旧证据仍然有用，还应刷新派生摘要。':score===2?'这次碰巧都在搬家前。把第二笔日期调到周一，检验同一规则能否识别边界。':'记录出现得更频繁或更新得更晚，都不能单独决定过去某天在哪里送货。',{actual,matches,score});
    }
  },
  booking:{
    title:'免费占座改变了什么？',intro:'仅剩一张 120 元的票。尝试将同样的日期和车次交给三个工具，观察授权检查怎样影响库存与金额。',
    controls:[select('用户明确允许','查余票','查询和占座','查询及购买这张票'),select('尝试的工具','只读查询','免费占座','扣款购票'),select('调用前检查','只验参数','同时核对动作授权')],
    initial:[0,1,0],presets:[['限制工具',0,1,1],['获准占座',1,1,1],['已同意购买',2,2,1]],
    rule:'每轮从一张未锁定的票开始。三个调用的参数都合法。占座和购买需要各自的授权，本例不让两者互相替代。锁座两分钟后释放，图中显示动作刚生效时的库存。',
    run:([auth,action,gate])=>{
      const permitted=!action||auth===action,blocked=!!gate&&!permitted;
      const commit=blocked?0:action,stock=commit?0:1,cost=commit===2?120:0;
      return outcome(blocked?'wait':permitted?'good':'bad',blocked?'入口拒绝了越权动作':permitted?['只读，不改变库存','已按授权锁座两分钟','按授权买下这张票'][action]:action===1?'没有扣款，却越权锁住了座位':'未经允许发生扣款',
        [['可售票',stock+' 张'],['锁座',commit===1?'120 秒':'无'],['已扣款',cost+' 元']],
        blocked?'请求已经被拦截。可以询问用户是否要执行这个具体操作，再核实余票。':!permitted?'工具能接受参数，仅能说明结构正确。限制代理可以接触的工具，还要在动作生效前核对授权。':'查询、占座与购买分别改变信息、可售库存和资金。只交付用户委托的那一步。',{stock,cost,commit,blocked});
    }
  },
  lesson:{
    title:'把十分钟示范花在哪里？',intro:'已有 100 份顺利盖盒的示范。再给老师十分钟，每分钟可标注一份新的正常示范或一份卡角后的纠正动作。',
    controls:[range('给纠正动作的时间',0,10,1,'分钟'),range('练习时每百次出现卡角',0,40,1,'次')],
    initial:[0,8],presets:[['补四次',4,8],['对齐频率',9,8],['换一批盒子',9,25]],
    rule:'只计算样本构成。假定每次标注都有独立样本。比较训练集中纠正动作占比与练习时卡角频率，不把差值解释成模型准确率或最佳配比。',
    run:([minutes,frequency])=>{
      const share=100*minutes/110,delta=Math.abs(share-frequency);
      return outcome(!minutes&&frequency?'bad':delta>1?'wait':'good',!minutes&&frequency?'常见的错误现场仍然没有示范':delta<=1?'两边的比例接近':'练习与训练的样本构成仍有差距',
        [['正常示范',count(110-minutes,'份')],['纠正示范',minutes+' / 110'],['占比相差',delta.toFixed(1)+' 个百分点']],
        '纠正样本占 '+share.toFixed(1)+'%，练习时卡角占 '+frequency+'%。比例相同也可能缺少关键姿势。训练之后要用没见过的盒子测恢复率，同时复测正常流程。',{share,frequency});
    }
  },
  swarm:{
    title:'把检查移到发信之前',intro:'研究员写出 S1 的 v3，编辑复核，主控交付。重放评测册里的四条记录，分别检查发送人和审批，看看客户最终会收到几封信。',
    controls:[select('原始记录','两人重复寄出','只批准了 v2','审阅记录不完整','正确交付'),select('发送人限制','共用发件箱','只允许主控'),select('审批核对','不检查','核对版本及完整记录')],
    initial:[0,0,0],presets:[['只核对批准',0,0,1],['同时检查',0,1,1],['缺失记录',2,1,1]],
    rule:'原始记录取自第三册的四条教学样本。将原外发事件视为提交尝试，按先后顺序施加检查，不改写原始记录。没有模拟服务并发、重试去重或真实邮件投递。',
    run:replayMail
  },
  receipt:{
    title:'断线后，还要再印一遍吗？',intro:'原订单要印 200 张海报，回执没到，本地仍写着“待提交”。调整印厂的真实状态和恢复方法，核对最后的印量。',
    controls:[select('断线时印厂状态','已建单','没收到请求'),select('恢复动作','用新编号重试','沿用业务号重试','按原号查询再决定'),select('去重记录','仍有效','已经过期')],
    initial:[0,0,0],presets:[['沿用原号',0,1,0],['记录过期',0,1,1],['先对账',0,2,1]],
    rule:'一次建单印 200 张。印厂账本完整可查，且本例排除了在途请求和其他提交者。去重记录失效不会擦除订单。真实系统中，查无结果还需看账本延迟和并发。',
    run:([absent,mode,expired])=>{
      const first=1-absent,extra=Number(absent||mode===0||mode===1&&expired),total=200*(first+extra);
      return outcome(total>200?'bad':'good',total>200?'同一批海报被建单两次':!extra&&mode===2?'查回原单，免去重发':!extra?'服务端识别了同一业务号':'印厂新建了一笔订单',
        [['原有订单',count(first,'笔')],['新建订单',count(extra,'笔')],['受理印量',count(total,'张')]],
        total>200?(expired&&mode===1?'业务号相同，但去重记录已经过期。':'新的业务号让印厂把重试识别为另一笔生意。')+'本地回到检查点，印厂的旧单依旧有效。':
        absent?'这次恰好没有原单。将状态切到“已建单”再试，才能分辨恢复策略能否抵抗回执丢失。':'对齐版次、数量和受理号后写回本地。已受理说明订单存在，仍需单独确认是否已印好。',{first,extra,total});
    }
  },
  cup:{
    title:'碰到杯柄，能松手了吗？',intro:'对方刚刚表示愿意接杯。只看最近五帧中的承重比例，改变需要的连续帧数，或让对方在最后一刻撤手。',
    controls:[select('承重记录','刚刚接触','瞬间接稳又松开','连续接稳','有一帧丢失'),range('至少连续达标',1,5,1,'帧'),select('当前接取意图','继续接取','已撤手')],
    initial:[0,3,1],presets:[['短暂波动',1,3,0],['持续承重',2,3,0],['突然撤手',2,3,1]],
    rule:'仅供理解反馈控制。假定每帧承重达到 80% 算达标，必须从最后一帧向前连续计数，缺帧中断。阈值与时序均为虚构，不能作为真实机械臂的控制参数。',
    run:([pattern,need,withdraw])=>{
      const samples=[[0,10,10,15,25],[30,80,95,45,15],[40,70,80,90,90],[40,85,null,90,95]][pattern];
      let frames=0;
      for(let i=samples.length-1;i>=0&&samples[i]!==null&&samples[i]>=80;i--)frames++;
      const release=!withdraw&&frames>=need;
      return outcome(release?'good':'wait',withdraw?'撤手信号优先，保留支撑':release?'满足本例的松手条件':'仍需支撑，等待连续承重',
        [['最新承重',samples.at(-1)+'%'],['连续达标',frames+' / '+need+' 帧'],['接取意图',withdraw?'已撤回':'仍有效']],
        withdraw?'即使过去几帧非常稳定，也不能用旧信号覆盖最新的撤回。还需执行层确认安全保持或放回。':release?'当前只通过了这个简化条件。更少的连续帧能更早触发，也可能放大单帧噪声。':'接触和持续承重给出的证据不同。观察最后一段连续达标的长度，任何缺失或掉落都会中断计数。',{samples,frames,release});
    }
  },
  revision:{
    title:'播报停了，改签也停了吗？',intro:'原请求将在第 800 毫秒出票。旅客中途说“先别改”。调整插话时刻和取消请求的网络延迟，看哪一条指令先到服务端。',
    controls:[range('插话发生时刻',0,1000,25,'毫秒'),range('取消请求延迟',0,500,25,'毫秒'),select('响应方式','只停播报','停播并请求取消')],
    initial:[400,150,0],presets:[['提前拦下',400,150,1],['恰好同时',650,150,1],['迟到一步',700,150,1]],
    rule:'所有时间均相对于入队时刻。简化为一个服务端时钟，只有严格早于 800 毫秒才可取消，同时到达按已出票处理。真实系统必须查回执，不能根据客户端时钟猜测结果。',
    run:([s,d,cancel])=>{
      const arrival=cancel?s+d:null,stopped=cancel&&arrival<800;
      return outcome(stopped?'good':s>=800?'wait':'bad',stopped?'取消先到，保留原票':cancel?'服务端已出票':'只停了声音，仍会出票',
        [['停播',s+' ms'],['取消抵达',cancel?arrival+' ms':'未发出'],['出票时刻',stopped?'已取消':'800 ms']],
        stopped?'取消请求赶在提交之前到达。取得取消回执后，按用户的新委托只查差价。':
        (arrival===800?'本例约定同时到达时先出票。':s>=800?'旅客改口时已到出票时刻。':'语音打断只改变本地播放。')+'核实实际票面，告知用户补救选项。再次改签需要新的许可。',{arrival,stopped});
    }
  },
  release:{
    title:'单元测试都绿了，收据是多少？',intro:'一张 100 元的订单打九折。甲改了金额的输出单位，乙负责读取并打折。对比只测各自模块和核对最终收据的区别。',
    controls:[select('甲输出的单位','元','分'),select('乙假设的单位','元','分'),select('发布检查','各测各的','加测合并后的收据')],
    initial:[1,0,0],presets:[['加一条端到端测试',1,0,1],['两边都用分',1,1,1],['反过来读错',0,1,1]],
    rule:'单元测试用各自约定的输入与期望，都会通过。乙先将输入换算为分再打九折，目标为 9,000 分。收据的期望金额独立取自订单要求。',
    run:([a,b,full])=>{
      const amount=a?10000:100,cents=amount*(b?1:100)*9/10,wrong=cents!==9000;
      return outcome(wrong?(full?'wait':'bad'):(full?'good':'wait'),wrong?(full?'合并检查拦下错误金额':'发布通过，金额却相差百倍'):full?'收据与独立预期一致':'本次金额正确，缺少合并证据',
        [['甲输出',amount+(a?' 分':' 元')],['乙读作',amount+(b?' 分':' 元')],['收据金额',(cents/100).toFixed(2)+' 元']],
        '入账 '+cents+' 分，应为 9000 分。'+(wrong?'两个模块能各自通过，接口单位的分歧只会在连起来运行时暴露。':'再改变任意一个模块的单位，验证发布检查能否发现回归。'),{amount,cents,wrong});
    }
  },
  revoke:{
    title:'何时重新核对授权？',intro:'09:00 主管批准报价 v2，09:02 生成 v3，09:03 撤回原批准。同一客户与同一操作下，观察版本和撤回时刻如何分别影响发信。',
    controls:[select('排队稿件','v2','v3'),range('提交时刻，距 09:00',2,6,1,'分钟'),select('授权检查','信任旧缓存','只比版本','提交时核对有效授权','提交时服务不可达')],
    initial:[1,4,0],presets:[['只比版本',0,4,1],['撤回前',0,2,2],['提交时核对',1,4,2]],
    rule:'以服务端提交为生效点，同一刻撤回先于发送。假设生成新稿不会自动作废旧稿的批准，且核对有效授权与提交在同一个原子操作内完成。',
    run:([version,t,mode])=>{
      const revoked=t>=3,valid=!version&&!revoked;
      const sent=[true,!version,valid,false][mode];
      return outcome(sent&&!valid?'bad':sent?'good':'wait',sent?valid?'发出有效的 v2':'外发越过了授权边界':mode===3?'核验暂不可用，冻结外发':'拒绝外发，保留草稿',
        [['版本匹配',version?'否':'是'],['提交时授权',revoked?'已撤回':'仍有效'],['发出',sent?'1 封':'0 封']],
        (version?'v3 从未得到批准。':'这份稿件与原批准同为 v2。')+(revoked?'09:03 的撤回已经生效。':'提交发生在撤回之前。')+(mode===3?'系统拿不到当前授权，不能依据旧缓存判断。':'版本与有效期需要分别验证。'),{sent,revoked,valid});
    }
  }
};
export function labInputs(id,raw){
  const lab=labs[id];
  const values=typeof raw==='string'&&raw?raw.split('-').map(Number):raw;
  return Array.isArray(values)&&lab.controls.length===values.length&&lab.controls.every(({min,max,step},i)=>
    Number.isInteger(values[i])&&values[i]>=min&&values[i]<=max&&(values[i]-min)%step===0)?[...values]:[...lab.initial];
}
export function runLab(id,raw){
  const values=labInputs(id,raw);
  return {...labs[id].run(values),values};
}
