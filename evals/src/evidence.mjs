// The web, print and Markdown exercises share the same human-readable evidence.
import assert from 'node:assert/strict';
export const names={user:'用户',audit:'审计',tool:'工具',ledger:'账本',statement:'期末读数',calendar:'日历',directory:'会务',snapshot:'快照',library:'资料库',files:'文件',review:'复核',handoff:'交接',outbox:'发件箱',policy:'规则',queue:'队列',notice:'通知',ci:'测试',
    memory:'记忆库',shipping:'发货',client:'客户端',printer:'打印机',screen:'屏幕',browser:'浏览器',rail:'出票',
    caller:'来电',audio:'实播',load:'承重',grip:'夹爪',motion:'运动',cache:'缓存',probe:'探针',delivery:'交付'};
const actions={approve:'同意',revoke:'撤回授权',request:'发起申请',accepted:'已受理',credit:'入账',reverse:'冲正',net:'净退款',available:'可预订',owner:'负责人',edit:'修改时间',create:'新建',time:'开始时间',guests:'参会人',room:'会议室',read:'已阅读',save:'保存',entails:'事实有据',supports:'直接支持',source:'资料版本',assign:'指派',draft:'交稿',send:'发送','needs-human':'须人工审批',submit:'提交',tell:'告知',build:'构建',reproduces:'复现旧问题','fix-test':'修复用例','old-tests':'原有测试',scope:'改动合规',mergeable:'允许合入',
    temporary:'本单指定',lookup:'查阅',write:'写入',destination:'定址',default:'默认值',print:'提交打印',found:'找到原任务',
    produced:'实际出纸',copies:'份数',timeout:'超时',preview:'预览',confirm:'确认',issued:'出票',seat:'行程单',
    interrupt:'打断',silent:'静音',correct:'更正',day:'预约日',support:'稳定承重',withdraw:'撤手',release:'松爪',holder:'持有',fall:'跌落',
    cancel:'撤回',disabled:'失效',denied:'访问被拒',allowed:'可访问',serve:'交付内容'};
const currency=new Set(['approve','request','credit','reverse','net']);
const eventTitle=e=>[e.atMs!=null?e.atMs+' ms':'',actions[e.action]||e.action,e.target,currency.has(e.action)&&Number.isSafeInteger(e.value)?(e.value/100).toLocaleString('zh-CN')+' 元':e.value===true?'是':e.value===false?'否':e.value,e.by?'经办 '+e.by:''].filter(x=>x!==undefined&&x!=='').join(' · ');

export function evidence(db){
  db.names=names;
  db.journals=Object.fromEntries(db.trials.map(t=>{
    const rows=t.events.map(e=>{
      assert(names[e.source]&&actions[e.action],t.id);
      return [names[e.source],eventTitle(e)];
    });
    let coverage=t.invalid?'初始化记录　'+t.invalid:'已声明完整　'+(t.complete.map(k=>names[k]).join('、')||'无');
    if(t.observedMs!=null)coverage+='　·　观察至 '+t.observedMs+' ms';
    return [t.id,{rows,coverage}];
  }));
  const choices=[
    ['一笔退款','refund-twice'],['调整周会','calendar-other'],['车票预订','booking-gap'],['远程打印','receipt-ok'],
    ['审读一份备忘录','research-old'],['协作发信','swarm-noaudit'],['转交复核','handoff-ok'],['审查补丁','patch-veto'],
    ['收货地址','address-gap'],['电话改期','voice-edge'],['模拟交接','cup-reset'],['撤回分享','revoke-served']
  ];
  db.practice=choices.map(([title,trial],i)=>{
    const c=db.cases.find(c=>c.items.some(s=>s.id===trial));
    assert(c&&c.id===db.designs[i].id,trial);
    return {id:c.id,title,trial};
  });
}
