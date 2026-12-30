(()=>{
 const nav=document.querySelector('.route');
 if(nav){
  const sections=[...nav.querySelectorAll('a')].map(a=>[a,document.querySelector(a.hash)]);
  const stage=document.querySelector('.journey,.lab');
  document.addEventListener('click',e=>{
   const link=e.target.closest('a');
   if(!link||link.getAttribute('href')!=='#'+stage.id||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey)return;
   stage.tabIndex=-1;
   stage.focus({preventScroll:true});
   if(stage.id==='journey'&&stage.classList.contains('gl-on')){
    e.preventDefault();
    const first=(stage.offsetHeight-innerHeight)/(stage.querySelectorAll('.stop').length+1);
    scrollTo({top:stage.getBoundingClientRect().top+scrollY+first,behavior:'instant'});
   }
  });
  let scheduled=false;
  function paint(){
   scheduled=false;
   const box=stage.getBoundingClientRect();
   const hide=box.top<50 && box.bottom>innerHeight-4 && (stage.classList.contains('live') || stage.classList.contains('gl-on'));
   nav.classList.toggle('immersive',hide);
   const max=document.documentElement.scrollHeight-innerHeight;
   nav.style.setProperty('--progress', Math.min(1,Math.max(0,scrollY/(max||1))));
   const current=scrollY>=max-1?sections.at(-1):sections.filter(([,el])=>el&&el.getBoundingClientRect().top<=innerHeight*.34).pop();
   for(const pair of sections){
    if(pair===current)pair[0].setAttribute('aria-current','location');
    else pair[0].removeAttribute('aria-current');
   }
  }
  function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(paint)}}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);paint();
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 for(const side of document.querySelectorAll('.split .side')){
  side.addEventListener('click',ev=>{
   if(reduced.matches||ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey)return;
   if(window.parent===window&&'onpageswap' in window)return;
   ev.preventDefault();
   side.classList.add('side-enter');
   setTimeout(()=>{
    if(parent!==window && window.frameElement?.hasAttribute('data-preview'))parent.openPage(side.getAttribute('href').split('.')[0]);
    else location.assign(side.href);
   },300);
  });
 }
 addEventListener('pageshow',()=>document.querySelector('.side-enter')?.classList.remove('side-enter'));
})();
