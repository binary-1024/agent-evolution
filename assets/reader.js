// Reading is fully available without JavaScript. This file adds small conveniences.
(() => {
  const normalize = t => t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const lookup = document.querySelector('.lookup');
  if (lookup) {
    const input=lookup.querySelector('input');
    const list=lookup.querySelector('ul');
    const items=Array.from(list.querySelectorAll('li'),(li,i)=>({
      li,i,name:normalize(li.querySelector('b').textContent),key:li.dataset.key,
      extra:normalize(li.dataset.tags+' '+li.querySelector('small').textContent),text:normalize(li.dataset.prose)
    }));
    const count=lookup.querySelector('output');
    function filter(){
      const parts=input.value.split(/\s+/).map(normalize).filter(Boolean);
      const results=[];
      for(const item of items){
        const rank=p=>item.name===p?6:item.name.startsWith(p)?5:item.name.includes(p)?4:
          item.key==='swarm'&&p==='蜂群'?3:item.extra.includes(p)?2:item.text.includes(p)?1:0;
        const ranks=parts.map(rank);
        item.li.hidden=ranks.includes(0);
        if(!item.li.hidden) results.push([item,ranks.reduce((sum,n)=>sum+n,0)]);
      }
      results.sort(([a,x],[b,y])=>y-x||a.i-b.i);
      list.prepend(...results.map(([item])=>item.li));
      list.scrollTop=0;
      count.value=results.length?'找到 '+results.length+' 篇':'暂无匹配，可换用别名或缩写。';
    }
    input.addEventListener('input',filter);
    lookup.addEventListener('toggle',()=>{if(lookup.open)input.focus({preventScroll:true})});
    input.addEventListener('keydown',e=>{
      if(!e.isComposing&&e.key==='Enter')lookup.querySelector('li:not([hidden]) a')?.click();
    });
    filter();
  }
  document.addEventListener('click',async e=>{
    const link=e.target.closest('a');
    if(link?.closest('.compact'))link.closest('.compact').open=false;
    const b=e.target.closest('[data-copy]');
    if(!b)return;
    const dest=new URL(b.dataset.copy,location.href).href;
    if(location.protocol==='file:'){location.hash=b.dataset.copy;return}
    try {
      await navigator.clipboard.writeText(dest);
      b.textContent='已复制';
      setTimeout(()=>{b.textContent='复制链接'},2000);
    } catch {
      location.hash=b.dataset.copy;
      b.textContent='请复制地址栏';
    }
  });
  const sections=[...document.querySelectorAll('[data-listing]')];
  if(sections.length&&'IntersectionObserver' in window){
    const anchors=new Map([...document.querySelectorAll('.wide nav a')].map(a=>[a.hash,a]));
    const mobile=new Map([...document.querySelectorAll('.compact nav a')].map(a=>[a.hash,a]));
    let prev;
    const active=new Map();
    const mark=records=>{
      for(const r of records){
        if(r.isIntersecting)active.set(r.target.id,r.target);
        else active.delete(r.target.id);
      }
      const current=[...active.values()].sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top)[0];
      if(!current)return;
      const item=anchors.get('#'+current.id);
      if(!item||prev===item)return;
      prev?.removeAttribute('aria-current');
      mobile.get(prev?.hash)?.removeAttribute('aria-current');
      item.setAttribute('aria-current','location');
      mobile.get(item.hash)?.setAttribute('aria-current','location');
      prev=item;
      const rail=item.closest('.local');
      if(!rail?.clientHeight||!item.getClientRects().length)return;
      const box=rail.getBoundingClientRect(),link=item.getBoundingClientRect();
      if(link.bottom>box.bottom-20||link.top<box.top+20)rail.scrollTop+=link.top-box.top-rail.clientHeight*.45;
    };
    let observer;
    function align(){
      const h=document.documentElement.clientHeight;
      observer?.disconnect();
      active.clear();
      observer=new IntersectionObserver(mark,{rootMargin:'-'+Math.min(160,Math.round(h*.21))+'px 0px -'+Math.round(h*.6)+'px'});
      sections.forEach(el=>observer.observe(el));
    }
    align();
    window.addEventListener('resize',align);
  }
})();
