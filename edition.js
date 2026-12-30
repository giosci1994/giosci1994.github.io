for(const panel of document.querySelectorAll('.side,.page-hero')){
 panel.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const r=panel.getBoundingClientRect();
 panel.style.setProperty('--x',((e.clientX-r.left)/r.width-.5)*3+'%');
 panel.style.setProperty('--y',((e.clientY-r.top)/r.height-.5)*3+'%');
 });
}
const chef=document.querySelector('.chef-page .page-hero');
if(chef){
 const shots=document.createElement('div');shots.className='shots';
 const buttons=['01','10','18'].map((number,i)=>{
 const b=document.createElement('button');b.textContent='0'+(i+1);
 b.setAttribute('aria-pressed',String(!i));
 b.onclick=()=>{
 const art=chef.querySelector('.art');
 art.style.setProperty('--dish','url(assets/piatti/'+number+'.webp)');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)art.animate([{opacity:.25},{opacity:1}],{duration:420});
 buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
 };
 shots.append(b);return b;
 });
 function labels(){buttons.forEach((b,i)=>b.setAttribute('aria-label',(document.documentElement.lang==='en'?'Dish ':'Piatto ')+(i+1)))}
 labels();document.addEventListener('langchange',labels);chef.append(shots)
}

// Ambienza locale. Il contesto audio nasce soltanto dopo un clic.
(()=>{
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 const bar=document.querySelector('.lang-switch');
 if(!AudioEngine||!bar)return;
 const toggle=document.createElement('button');
 toggle.className='ambience';toggle.type='button';
 toggle.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9H7L12 5V19L7 15H3Z"/><path class="wave" d="M16 8Q20 12 16 16M19 5Q25 12 19 19"/><path class="slash" d="M16 10L21 15M21 10L16 15"/></svg><span>Audio</span>';
 bar.prepend(toggle);
 let ctx,volume,filter,enabled=false;
 let kitchen=document.body.dataset.page!=='dev';
 function label(){
   const en=document.documentElement.lang==='en';
   toggle.setAttribute('aria-pressed',String(enabled));
   toggle.title=en?'Ambient sound':'Suono ambientale';
   toggle.setAttribute('aria-label',toggle.title);
   document.querySelectorAll('.side').forEach((a,i)=>a.setAttribute('aria-label',i?(en?'Dev · Homelab and projects':'Dev · Homelab e progetti'):(en?'Chef · Experience and dishes':'Chef · Esperienza e piatti')));
 }
 function mix(){
   if(!ctx)return;
   const now=ctx.currentTime;
   filter.frequency.setTargetAtTime(kitchen?2600:155,now,.18);
   volume.gain.setTargetAtTime(enabled&&!document.hidden?(kitchen?.032:.09):0,now,.08);
 }
 function create(){
   ctx=new AudioEngine();
   const noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
   const data=noise.getChannelData(0);
   let ember=0;
   for(let i=0;i<data.length;i++){
     if(Math.random()<.00055)ember=.7;
     data[i]=(Math.random()*2-1)*(.32+ember);
     ember*=.989;
   }
   const source=ctx.createBufferSource();
   source.buffer=noise;source.loop=true;
   filter=ctx.createBiquadFilter();filter.type='lowpass';
   volume=ctx.createGain();volume.gain.value=0;
   source.connect(filter).connect(volume).connect(ctx.destination);source.start();
 }
 toggle.onclick=async()=>{
   try{
     if(!ctx)create();
     enabled=!enabled;label();mix();
     if(enabled)await ctx.resume();
     else setTimeout(()=>{if(!enabled)ctx.suspend()},450);
   }catch{enabled=false;mix();label();toggle.disabled=true}
 };
 for(const a of document.querySelectorAll('.side')){
   const select=()=>{kitchen=a.classList.contains('side-chef');mix()};
   a.addEventListener('pointerenter',select);a.addEventListener('focus',select);
 }
 document.addEventListener('visibilitychange',mix);
 document.addEventListener('langchange',label);label();
 window.addEventListener('pagehide',()=>{enabled=false;mix();label();if(ctx)ctx.suspend()});
})();
