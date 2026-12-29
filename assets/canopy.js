// Twelve coloured limbs share a trunk. The five dark strokes are the scaffolding of the illustration.
export const palette = {
  base: '#35675b',
  action: '#78834a',
  org: '#b04f31',
  build: '#36717a',
  ops: '#a47a32'
};
const spines=[
  'M330 267 C295 238 256 250 223 234 S194 224 182 222',
  'M336 250 C314 207 283 220 266 187 Q259 171 250 164',
  'M340 218 C346 187 330 166 343 135',
  'M345 256 C364 212 397 231 426 200 Q445 178 453 180',
  'M349 268 C389 237 439 262 472 242 S507 231 522 226'
];
// Inner fork, outer fork, number, then a fan of twigs. Split large clusters
// into several fans to keep each terminal legible at the same scale.
const shapes=[
  [[182,222],[130,232],[30,275],[58,229],[107,251]],
  [[182,222],[147,189],[28,151],[79,161],[132,150]],
  [[250,164],[210,166],[100,91],[156,95],[190,141]],
  [[250,164],[242,118],[188,31],[218,71],[253,104],[277,150]],
  [[343,135],[319,122],[295,16],[286,56],[323,90]],
  [[343,135],[358,98],[403,16],[351,46],[402,71]],
  [[343,145],[380,151],[383,208],[375,123],[428,131],[418,174]],
  [[453,180],[471,115],[509,32],[470,73],[497,117]],
  [[453,180],[494,165],[561,172],[530,145]],
  [[522,226],[494,222],[452,289],[465,218]],
  [[522,226],[585,188],[645,87],[557,90],[607,137],[574,206],[640,194]],
  [[522,226],[580,251],[683,282],[594,251],[657,244]]
];
const num = n => Number(n.toFixed(1));
const point = p => num(p[0])+' '+num(p[1]);
const polar = ([x,y],a,d) => [x+Math.cos(a)*d,y+Math.sin(a)*d];
const lerp = ([x,y],[u,v],t) => [x+(u-x)*t,y+(v-y)*t];
const norm = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);
const angle = (a,b) => Math.atan2(b[1]-a[1],b[0]-a[0]);
const path = (d,color,width,opacity=1) => '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+num(width)+'" opacity="'+num(opacity)+'"/>';
const dot = ([x,y],r,fill,stroke='none',w=0) => '<circle cx="'+num(x)+'" cy="'+num(y)+'" r="'+num(r)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
function randForPicture(){
  let state=413029;
  return () => ((state=state*16807%2147483647)-1)/2147483646;
}
function guides(){
  const ink='#54715e';
  let svg='<g fill="none" stroke="'+ink+'" opacity=".29" stroke-width=".7">';
  for(const r of [110,190,270,350])svg+='<path d="M'+(348-r)+' 305 A '+r+' '+num(r*.845)+' 0 0 1 '+(348+r)+' 305" stroke-dasharray="1 5"/>';
  svg+='<path d="M348 10V328 M36 299H661" stroke-dasharray="4 6"/>';
  for(let i=0;i<12;i++){
    const x=63+i*52;
    svg+='<path d="M'+x+' 296v6"/>';
  }
  for(const [x,y] of [[37,154],[129,62],[349,7],[565,48],[662,142],[236,263],[454,275]])svg+='<path d="M'+(x-4)+' '+y+'h8m-4 -4v8"/>';
  return svg+'</g>';
}
function trunk(){
  const ink='#274b40',pale='#f8f7f1';
  return '<path d="M319 298 Q335 294 333 282 C327 252 289 247 265 245 C298 246 315 256 327 261 Q338 269 333 251 C325 218 292 222 273 199 C304 224 313 214 333 238 Q337 244 337 233 Q337 219 342 200 C338 227 347 245 344 258 C352 237 373 232 396 219 C377 233 364 233 358 252 C383 240 416 249 461 245 C424 255 364 235 353 272 Q348 291 372 298Z" fill="'+ink+'"/>'+
    path('M339 292C344 266 311 251 292 248',pale,.75,.65)+
    path('M342 267Q340 252 341 221',pale,.85,.7)+
    path('M345 298C340 277 358 253 377 250',pale,.95,.9)+
    path('M335 257Q329 228 303 218',pale,.8,.85)+
    path('M292 299H397',ink,1.1,.8)+dot([344,299],7.2,pale,ink,1.1)+dot([344,299],3.4,'#af4b30');
}
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function canopy(db,interactive=true){
  const rng=randForPicture();
  const shade='#2c5346',paper='#f8f7f1';
  const taken=[];
  const axis=[343,302];
  let svg='<svg class="canopy" viewBox="0 0 714 326" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round" role="group" aria-label="智能体演进树，十二条主线，每个叶点对应一篇短文">'+guides();
  let branches=spines.map(d=>path(d,shade,3.3)+path(d,paper,.5,.5)).join('');
  function branch(a,b,bend,w,color,strength){
    const az=angle(a,b),d=norm(a,b);
    const pt=polar(lerp(a,b,.33),az+Math.PI*.5,d*bend);
    const end=polar(lerp(a,b,.67),az+Math.PI*.5,d*bend*.45);
    return path('M'+point(a)+' C'+point(pt)+' '+point(end)+' '+point(b),color,w,strength);
  }
  db.tracks.forEach((track,i)=>{
    const [origin,fork,label,...tips]=shapes[i],color=palette[track.tone];
    const tag=interactive?'a':'g';
    const href=interactive?' href="#tree/'+track.id+'" aria-label="'+safe(track.name)+'，打开主线"':'';
    const groups=track.groups.map(([f,j])=>db.families[f].groups[j]);
    const count=groups.reduce((t,g)=>t+g.nodes.length,0);
    branches+='<'+tag+href+' class="canopy-group" data-bough="'+track.id+'"><title>'+safe(track.name)+' · '+count+' 个节点</title>';
    let wood='',small='',buds='';
    if(interactive){
      for(const tip of tips)wood+=dot(tip,34,'transparent');
      wood+=branch(origin,fork,0,14,'transparent',1);
    }
    wood+=branch(origin,fork,(rng()-.5)*.45,2.55,shade,.92);
    tips.forEach((tip,j)=>{
      const a=fork;
      const parts=groups.slice(Math.floor(j*groups.length/tips.length),Math.floor((j+1)*groups.length/tips.length));
      const theta=angle(axis,tip);
      const corner=(rng()-.5)*.54;
      const stem=polar(tip,theta+Math.PI,8);
      wood+=branch(a,stem,corner,1.9,shade,.92);
      wood+=dot(stem,2,paper,shade,.9);
      const total=parts.length;
      parts.forEach((group,k)=>{
        const phi=theta+(k-(total-1)/2)*(total===4?.86:1.22)+(rng()-.5)*.44;
        const twig=polar(stem,phi,8+rng()*12);
        small+=branch(stem,twig,(rng()-.5)*.28,1.2,shade,.88);
        const n=group.nodes.length;
        group.nodes.forEach((key,l)=>{
          const alpha=phi+(l-(n-1)/2)*Math.min(.63,2.5/n);
          let final,merit=-1e9;
          const r=1.85+rng()*1.85;
          for(let v=0;v<12;v++){
            const best=polar(twig,alpha+(rng()-.5)*.64,10+rng()*21);
            if(best[1]<7||best[1]>284||shapes.some(p=>norm(p[2],best)<17)||best[0]<10||best[0]>704)continue;
            const space=taken.reduce((m,t)=>Math.min(m,norm(t.p,best)-t.r-r),20);
            const score=Math.min(5,space)-v*.17;
            if(score>merit){merit=score;final=best}
            if(space>4)break;
          }
          final=final||polar(twig,alpha,9);
          taken.push({p:final,r});
          small+=branch(twig,final,(rng()-.5)*.44,.92,color,.81);
          const u=rng();
          buds+='<g data-point="'+key+'">'+(u<.18?dot(final,r,paper,color,1.08):dot(final,r,color,paper,.55))+'</g>';
        });
      });
    });
    const number=String(i+1).padStart(2,'0');
    const key='<g class="art-key" transform="translate('+point(label)+')">'+dot([0,0],13,paper,color,.9)+
      '<text y="5" font-size="14" font-family="Georgia,serif" text-anchor="middle" fill="'+color+'">'+number+'</text></g>';
    branches+=wood+small+dot(fork,3.4,paper,shade,1.4)+buds+key+'</'+tag+'>';

  });
  return svg+branches+trunk()+'</svg>';
}
