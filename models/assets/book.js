(()=>{
  globalThis.mountModelMenu(document.getElementById('content'));
  let timer;
  document.addEventListener('click',async e=>{
    if(e.target.closest('[data-action="top"]'))scrollTo(0,0);
    const copy=e.target.closest('[data-copy]');if(!copy)return;
    const url=new URL(location.href);url.hash=copy.dataset.copy;
    try{
      await navigator.clipboard.writeText(url.href);
      const status=document.querySelector('.notice');status.textContent='已复制本节链接';
      clearTimeout(timer);timer=setTimeout(()=>status.textContent='',1700);
    }catch{prompt('复制本节链接',url.href)}
  });
})();
