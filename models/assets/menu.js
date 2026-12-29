// Both handbook editions and the interactive views use this compact table of contents.
globalThis.mountModelMenu = (() => {
  let previous;
  return (root) => {
    previous?.abort();
    previous=new AbortController();
    const {signal}=previous;
    const pane=root.querySelector('.rail-inner,.reader-grid aside');
    const nav=pane?.querySelector('nav');
    if(!nav?.children.length)return;
    const toc=nav.classList.contains('toc');
    const toggle=document.createElement('button');
    toggle.className='rail-toggle';toggle.type='button';
    toggle.innerHTML='<span>目录</span><svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" viewBox="0 0 24 24"><path d="M6 4v12q0 3 3 3h11M6 11h14"/></svg>';
    nav.id='active-menu';
    toggle.setAttribute('aria-controls',nav.id);
    nav.before(toggle);
    const narrow=matchMedia('(max-width:860px)');
    function reveal(){
      const active=nav.querySelector('[aria-current]');
      if(!active||pane.classList.contains('menu-open')&&narrow.matches)return;
      const area=narrow.matches||toc?nav:pane;
      if(narrow.matches){
        const selected=active.offsetWidth?active:active.closest('nav')?.querySelector('.section-active');
        if(selected)area.scrollLeft=selected.offsetLeft-2;
      }else if(active.offsetTop<area.scrollTop||active.offsetTop+64>area.scrollTop+area.clientHeight){
        area.scrollTop=active.offsetTop-area.clientHeight*.36;
      }
    }
    function menu(open){
      pane.classList.toggle('menu-open',open);
      toggle.setAttribute('aria-expanded',String(open));
      toggle.firstElementChild.textContent=open?'收起':'目录';
      if(!open)reveal();
    }
    toggle.addEventListener('click',()=>menu(!pane.classList.contains('menu-open')));
    nav.addEventListener('click',e=>{if(e.target.closest('a')&&pane.classList.contains('menu-open'))menu(false)});
    narrow.addEventListener('change',()=>menu(false),{signal});
    if(toc){
      let group=null,current=null;
      const sections=[...nav.querySelectorAll('a[href*="#"]')].flatMap(a=>{
        const id=a.hash.split('/').at(-1).replace(/^#/,'');
        const el=document.getElementById(id);
        if(a.classList.contains('toc-sub'))group=a;
        return el?[{a,el,group}]:[];
      });
      function track(){
        const top=document.querySelector('.mast').offsetHeight+64;
        let next=null;
        for(const item of sections)if(item.el.getBoundingClientRect().top<=top)next=item;
        if(current===next)return;
        current?.a.removeAttribute('aria-current');
        current?.group?.classList.remove('section-active');
        next?.a.setAttribute('aria-current','location');
        next?.group?.classList.add('section-active');
        current=next;
        reveal();
      }
      window.addEventListener('scroll',track,{passive:true,signal});
      track();
    }
    menu(false);
  };
})();
