// Live illustrations for the twelve experiments. All strings are from local
// constants or validated numerical controls. Equivalent readings follow in text.
const ink='#254f42',edge='#759086',faint='#d5dfd3',paper='#fffef7',wash='#e5ece2',red='#ae4828',gold='#876016';
const path=(d,stroke=ink,width=1.5,fill='none',dash='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" stroke-dasharray="${dash}"/>`;
const line=(a,b,c,d,color=edge,w=1.2,dash='')=>path(`M${a} ${b}L${c} ${d}`,color,w,'none',dash);
const dot=(x,y,r=4,color=ink,fill=paper,w=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" stroke-width="${w}" fill="${fill}"/>`;
const text=(x,y,s,fill=ink,size=15,anchor='middle')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
const group=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
const arrow=(x,y,w,color=edge)=>path(`M${x} ${y}h${w}m-6 -5 6 5-6 5`,color,1.6);
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function sheet(x,y,w,h,lines,fill=paper){
  return `<g transform="matrix(1 .21 -.53 .72 ${x} ${y})">`+
    path(`M0 ${h}h${w}l2 4H2Z M${w} 0l2 4v${h}l-2 -4Z`,edge,1,wash)+
    path(`M0 0H${w}V${h}H0Z`,ink,1.25,fill)+lines+'</g>';
}
function mail(s,c){
  const draft=sheet(61,25,67,90,path('M10 13h31',ink,3)+path('M10 24h45M10 31h39M10 38h45M10 45h28M10 57h42M10 64h38M10 71h20',edge))+
    path('M113 42l6 4-33 48-9 6 2-11Z',ink,1.1,paper)+path('M108 49l6 4-28 41-6-5Z',ink,1,ink);
  const hue=s.wrong?red:s.gap?gold:ink;
  const review=sheet(220,25,67,90,path('M10 13h32',ink,3)+times(3,i=>group(10,25+14*i,
    path('M0 0h7v7h-7Z M13 3h30',edge)+((i!==2||!s.gap)?path('M0 2l3 4 6-9',ink,2):'')))+
    path('M10 72h24',edge)+dot(50,68,14,hue,paper,1.8)+path(s.wrong?'M45 63l10 10M55 63l-10 10':s.gap?'M46 65q3-7 8-2t-4 7m0 4v.5':'M44 68l4 4 9-11',hue,2.4));
  const env=(dx,dy,col)=>sheet(353+dx,44+dy,86,53,path('M0 53L34 25 M86 53L50 25',edge)+path('M0 0L43 32L86 0Z',ink,1.3,wash)+dot(43,30,5,col,col));
  const out=s.sent===2?env(6,-11,ink)+env(-6,12,red):s.sent?env(0,0,c):
    path('M352 44l86 18-28 38-86-18z M352 44l26 33 60-15',edge,1.3,'none','4 4')+
    dot(394,86,14,gold,paper)+path('M391 80v12 M397 80v12',gold,2.6);
  return draft+review+out+arrow(138,71,31)+(s.sent?arrow(292,71,29,c):path('M288 71h25m0 -6v12',gold,1.6))+
    text(76,141,'起草 '+s.draft)+text(231,141,s.gap?'审批有缺口':'批准 '+s.approved,hue)+text(383,141,'寄出 '+s.sent+' 封',c);
}
function floorPlan([n],s){
  return times(3,i=>{
    const cap=[16,24,22][i],hue=i===s.room?ink:s.rooms[i]?edge:n>cap?red:gold;
    return group(18+148*i,15,path('M39 101H0V0H126V101H78',hue,2,i===s.room?wash:paper)+
      path('M39 101v-25q39 0 39 25',edge,1,'none','3 3')+
      times(cap,j=>dot(13+(j%6)*20,15+Math.floor(j/6)*17,4.25,hue,j<n?hue:paper,1))+
      text(63,127,['A','B','C'][i]+' · '+cap+' 席',hue));
  });
}
function observe([truth],s){
  return path('M25 44h108v67H25z',ink,1.6,paper)+path('M25 58h108',edge)+dot(35,51,2,edge)+
    text(79,89,'白屏',edge)+text(79,139,'前端观察')+times(3,i=>{
      const y=33+i*46,h=s.possible[i]?ink:faint;
      return path(`M133 80C205 80 192 ${y} 260 ${y}`,h,1.5,'none',s.possible[i]?'':'4 5')+
        dot(260,y,6,h,i===truth?ink:paper)+text(277,y+5,['已受理','在途','丢失'][i],s.possible[i]?ink:edge,15,'start')+
        text(425,y+5,i===truth?'真实状态':s.possible[i]?'仍有可能':'已排除',i===truth?red:edge,14,'end');
    });
}
function roads([open,east,west],s){
  const color=i=>s.route===i?ink:i===1&&!open||i===2&&east===2?red:edge;
  return ['M55 82L118 28H326L405 82','M55 82H405','M55 82L133 134H332L405 82'].map((d,i)=>
    path(d,color(i),s.route===i?4:1.4,'none',s.route===i?'':'4 4')+
    group(230,[28,82,134][i],path('M-61-14h122v28h-122Z','none',0,paper)+
      text(0,5,['西廊 '+west+' 米',open?'直廊 4 米':'直廊封闭',['东廊未知','东廊 8 米','东廊封闭'][east]][i],color(i)))).join('')+
    dot(55,82,8,ink,ink)+dot(405,82,8,ink,paper,2)+text(47,113,'中庭')+text(415,113,'库房');
}
function calendar([,day],s){
  const at=[74,[186,298,380][day]];
  return line(36,82,252,82,edge,3)+line(252,82,421,82,ink,3)+line(252,29,252,147,red,1,'3 4')+
    text(124,32,'槐路 8 号')+text(347,32,'柳路 3 号')+text(249,18,'迁址',red,14)+
    times(2,i=>dot(at[i],82,7,s.matches[i]?ink:red,s.matches[i]?ink:paper,2)+
      text(at[i],65,i?'配送单':'补单',s.matches[i]?ink:red)+
      text(at[i],111,i?['周日','周一','周二'][day]:'上周五')+text(at[i],139,s.actual[i]?'取新址':'取旧址',s.matches[i]?ink:red,14));
}
function ticket(s,c){
  return path('M39 30H418V69a12 12 0 0 0 0 24v40H39V93a12 12 0 0 0 0-24Z',ink,1.55,paper)+
    path('M303 31v101',edge,1.3,'none','3 4')+text(66,59,'FRI   /   周五',edge,14,'start')+
    text(65,104,'¥ '+s.cost,c,29,'start')+text(357,64,'余票')+text(357,107,String(s.stock),c,30)+
    group(232,81,dot(0,0,35,c,'none',2)+dot(0,0,30,c)+text(0,5,s.blocked?'拒绝':['查询','锁座','购买'][s.commit],c));
}
function teaching(s){
  return [s.share,s.frequency].map((pct,i)=>{
    const y=54+i*67;
    return text(35,y-13,i?'练习时卡角的频率':'示范中纠正动作的占比',ink,15,'start')+
      text(424,y-13,pct.toFixed(1)+'%',i?red:ink,16,'end')+
      line(35,y,425,y,faint,10)+(pct?line(35,y,35+3.9*pct,y,i?red:ink,10):'')+
      times(11,k=>line(35+39*k,y+8,35+39*k,y+12,edge,1));
  }).join('');
}
function prints(s,c){
  const stack=(x,n,hue)=>n?times(4,i=>sheet(x,52-8*i,78,79,i===3?
    path('M12 12h45M12 19h30',hue,2.5)+path('M10 68l25-32 9 12 9-7 13 27Z',hue,1,wash)+dot(55,30,6,hue,hue):'')):
    path(`M${x} 52l78 16-42 57-78-16Z`,edge,1,'none','3 4');
  return stack(58,s.first,ink)+stack(217,s.extra,c)+text(149,89,'+',edge,28)+text(302,89,'=',edge,28)+
    text(382,90,s.total+' 张',c,25)+text(76,147,'原单 '+(s.first*200))+text(236,147,'新单 '+(s.extra*200));
}
function cup([,need,withdraw],s,c){
  return path('M49 46h79l-9 72q-30 13-61 0Z',ink,2,paper)+path('M52 68q14-7 34 0t38 0l-6 49q-30 11-59 0Z',edge,1,wash)+
    path('M127 60C168 47 157 109 122 100',ink,4)+path('M29 107v22q57 26 108 0v-13',edge,5)+
    (withdraw?arrow(146,85,25,red):path('M167 112l-15-7-4-27m3 14 16 2',ink,3))+
    line(204,121,432,121,edge)+line(204,57,432,57,gold,1.1,'4 4')+text(205,23,'对方承担的杯重',ink,14,'start')+
    text(430,46,'80%',gold,13,'end')+s.samples.map((value,i)=>{
      const x=224+42*i,y=121-.8*value;
      return value===null?text(x,111,'?',gold,21):path(`M${x-10} 121V${y}h20V121`,'none',0,i>=5-s.frames?c:faint)+dot(x,y,3,c,c);
    }).join('')+text(316,147,'最近五帧 · 目标连续 '+need+' 帧');
}
function interrupts([t],s,c){
  const x=n=>108+304*n/1500;
  return line(x(800),20,x(800),143,red,1.25,'3 5')+
    times(3,i=>{
      const y=39+i*46,a=[t,s.arrival,800][i],h=[ink,c,red][i];
      return text(24,y+5,['停播','取消','出票'][i],ink,15,'start')+line(108,y,411,y,faint,1.4)+
        (a===null?text(165,y-8,'未发出',gold):line(108,y,x(a),y,h,3)+dot(x(a),y,5,h,paper,2)+
          text(Math.min(410,x(a)),y-11,i===2&&s.stopped?'已取消':a+' ms',h,14));
    });
}
function units(s,c){
  return times(3,i=>group(78+152*i,76,
    path('M-55-43H39l16 16v72H-55Z M39-43v16h16',i===2?c:ink,1.3,paper)+
    text(0,-10,['甲写入','乙读取','收据'][i],edge,14)+
    text(0,20,[s.amount+(s.values[0]?' 分':' 元'),s.amount+(s.values[1]?' 分':' 元'),'¥ '+s.cents/100][i],i===2?c:ink,18)+
    (i<2?arrow(65,0,20):'')));
}
function permission([v,t],s,c){
  const x=i=>44+i*62;
  return line(44,82,x(6),82,faint,4)+line(44,82,x(3),82,ink,4)+
    times(7,i=>dot(x(i),82,4,i<3?ink:edge,paper)+text(x(i),109,'09:0'+i,edge,13))+
    text(37,51,'批准 v2',ink,14,'start')+text(x(3),51,'撤回',red)+line(x(3),57,x(3),80,red,1.2,'3 4')+
    line(x(t),59,x(t),84,c,1.2)+dot(x(t),82,8,c,paper,2)+text(Math.min(394,x(t)),141,'提交 v'+(2+v),c,15);
}
export function plate(id,s){
  const c={bad:red,good:ink,wait:gold}[s.tone];
  const body={
    intent:()=>floorPlan(s.values,s),window:()=>observe(s.values,s),detour:()=>roads(s.values,s),
    address:()=>calendar(s.values,s),booking:()=>ticket(s,c),lesson:()=>teaching(s),
    swarm:()=>mail(s,c),receipt:()=>prints(s,c),cup:()=>cup(s.values,s,c),
    revision:()=>interrupts(s.values,s,c),release:()=>units(s,c),revoke:()=>permission(s.values,s,c)
  }[id]();
  return `<svg viewBox="0 0 460 165" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
}
