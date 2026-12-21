import {projectsView} from './projects.mjs?v=9';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,header=$('header'),menu=$('.menu'),bar=$('nav'),hero=$('.hero'),motion=$('.motion'),cursor=$('.pointer');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const config=JSON.parse($('#config').textContent);
let paused=reduced.matches||config.animation==='Still';
try{const saved=localStorage.getItem('ar-motion');if(saved!==null&&!reduced.matches&&config.animation!=='Still')paused=saved==='off'}catch{}
const icons={
 message:'<path d="M20.7 10.9a8.7 8.7 0 0 1-9.1 8.4 10 10 0 0 1-3.6-.7L3 20l1.5-4.6A8.2 8.2 0 0 1 3.1 11a8.5 8.5 0 0 1 8.8-8.3c4.9 0 8.8 3.7 8.8 8.2Z"/><path d="M8 11h.1m3.8 0h.1m3.8 0h.1" stroke-width="2.5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 github:'<path fill="currentColor" stroke="none" d="M12 .9C5.8.9.8 6 .8 12.2c0 5 3.2 9.2 7.6 10.7.6.1.8-.2.8-.6v-2.1c-3.1.7-3.8-1.4-3.8-1.4-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.6 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-3 0 0 .9-.3 3.1 1.2 1.8-.5 3.9-.5 5.7 0C17 5.2 18 5.5 18 5.5c.6 1.6.2 2.7.1 3 .7.8 1.1 1.8 1.1 3 0 4.4-2.7 5.3-5.1 5.6.4.3.7 1 .7 2.1v3.1c0 .4.2.7.8.6a11.3 11.3 0 0 0 7.6-10.7C23.2 6 18.2.9 12 .9Z"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M2.5 12h19"/>',
 plus:'<path d="M4.5 12h15M12 4.5v15"/>',chart:'<path d="M4 4v16h16M9 16v-5m5 5V5m5 11V9"/>',
 focus:'<path d="M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6"/><circle cx="12" cy="12" r="4.5"/>',
 blocks:'<rect x="3" y="12" width="9" height="9" rx="1"/><rect x="12" y="12" width="9" height="9" rx="1"/><rect x="7.5" y="3" width="9" height="9" rx="1"/>'
};
$$('[data-icon]').forEach(i=>{i.setAttribute('aria-hidden','true');i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+icons[i.dataset.icon]+'</svg>'});
projectsView(config);
if(config.preview)document.addEventListener('click',event=>{
 const anchor=event.target.closest('a[href^="#"]')
 if(!anchor)return
 const target=document.getElementById(anchor.getAttribute('href').slice(1))
 if(target){event.preventDefault();expand(anchor.getAttribute('href'));target.scrollIntoView({block:'start'})}
})
function mobile(open){if(open)requestAnimationFrame(()=>bar.querySelector('a')?.focus({preventScroll:true}));header.classList.toggle('expanded',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')}
menu.onclick=()=>mobile(!header.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('header a'))mobile(false)});
matchMedia('(max-width:700px)').addEventListener('change',()=>mobile(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){mobile(false);menu.focus()}});
header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))mobile(false)});
const links=Array.from(header.querySelectorAll('nav a,.nav-contact')).sort((a,b)=>$(a.hash).compareDocumentPosition($(b.hash))&4?-1:1),chapters=$$('.chapters button'),story=$('#story'),assembly=$('.assembly'),photo=$('.photo'),stage=$('.display-stage');
const stages=config.steps;
let active=0;
function select(i){
 if(i===active)return;
 active=i;
 const words=stages[i].title.split(' '),em=document.createElement('em');em.textContent=words.pop();$('#step-title').replaceChildren(words.join(' ')+' ',em);
 $('#step-p').textContent=stages[i].text;
 assembly.dataset.step=i;
 chapters.forEach((b,n)=>{if(n===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 const text=$('.step-text');text.classList.remove('change');void text.offsetWidth;text.classList.add('change');
}
const limit=(n,m=0,M=1)=>Math.max(m,Math.min(M,n));
const staticStory=()=>!story||story.offsetHeight<=innerHeight+3||getComputedStyle($('.pin')).position!=='sticky';
chapters.forEach((b,i)=>b.onclick=()=>{
 if(staticStory()){select(i);story.style.setProperty('--meter',(i+1)/3);return}
 const top=story.getBoundingClientRect().top+scrollY;
 scrollTo({top:top+(story.offsetHeight-innerHeight)*(.1+.4*i),behavior:paused?'instant':'smooth'});
});
const expand=hash=>{const item=document.getElementById(hash.slice(1));if(item?.matches('details'))item.open=true};
$$('.satellite').forEach(a=>a.addEventListener('click',()=>{expand(a.hash);requestAnimationFrame(()=>{document.getElementById(a.hash.slice(1))?.querySelector('summary')?.focus({preventScroll:true})})}));
expand(location.hash);addEventListener('hashchange',()=>expand(location.hash));
const time=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'Asia/Karachi'});
function setTime(){$('#clock').textContent=time.format(new Date()).toUpperCase()}if(hero){setTime();setInterval(setTime,15000)}
// Keep the accessible name intact while individual glyphs respond to a passing pointer.
const nameLines=document.querySelectorAll('h1>span');
nameLines.forEach((line,n)=>{
 const text=line.textContent;
 line.replaceChildren();
 Array.from(text).forEach((ch,i)=>{
   const glyph=document.createElement('span');glyph.className='letter';glyph.textContent=ch;glyph.style.setProperty('--pos',i/Math.max(1,text.length-1)*100+'%');
   glyph.addEventListener('pointerenter',e=>{
     if(paused||e.pointerType==='touch'||!glyph.animate)return;
     glyph.getAnimations().forEach(a=>a.cancel());
     glyph.animate([{transform:'translateY(0)'},{transform:'translateY(-.067em)',offset:.29},{transform:'translateY(.012em)',offset:.72},{transform:'translateY(0)'}],{duration:485,easing:'ease-out'});
   });
   line.appendChild(glyph);
 });
});
const title=$('#type'),roles=config.roles;
let timer,role=0,characters=roles[0].length,erase=true,visible=!!hero,raf=0,ms=0,prev=0,tx=0,ty=0,x=0,y=0,progress=0,framePending=false,updateScene=()=>{};
const screen=$('.portrait-space'),face=$('.portrait');
function typing(){
 if(paused||!visible||document.hidden)return;
 const word=roles[role];characters+=erase?-1:1;
 title.textContent=word.slice(0,characters);
 let delay=erase?45:83;
 if(!erase&&characters===word.length){erase=true;delay=3000}
 if(characters===0){role=(role+1)%roles.length;erase=false;delay=45}
 timer=setTimeout(typing,delay);
}
function draw(t){
 raf=0;if(paused||!visible||document.hidden)return;
 const delta=Math.min(50,t-prev);prev=t;ms+=delta*(config.animation==='Gentle'?.48:1);
 const damp=1-Math.exp(-delta/140);
 x+=(tx-x)*damp;y+=(ty-y)*damp;
 screen.style.setProperty('--px',(x*6).toFixed(2)+'px');
 screen.style.setProperty('--py',(y*3+progress*25).toFixed(2)+'px');
 face.style.setProperty('--scale',1+progress*.041);
 updateScene(ms,x,y,progress);
 raf=requestAnimationFrame(draw);
}
function sync(){
 clearTimeout(timer);cancelAnimationFrame(raf);raf=0;prev=performance.now();
 if(!hero)return;
 if(paused||!visible||document.hidden){title.textContent=roles[0];role=0;characters=roles[0].length;erase=true;return}
 if(config.typing&&roles.length>1)timer=setTimeout(typing,3300);raf=requestAnimationFrame(draw);
}
function motionState(){
 root.classList.toggle('calm',paused);root.classList.toggle('opt-in',!paused);
 if(!hero){measure();return}
 motion.setAttribute('aria-pressed',!paused);motion.setAttribute('aria-label',paused?'Resume animations':'Pause animations');
 $('#motion-label').textContent=paused?'Motion off':'Motion on';
 if(paused){clearMouse();screen.removeAttribute('style');face.removeAttribute('style');updateScene(0,0,0,0,true);root.classList.remove('intro-run')}
 sync();measure();
}
if(motion)motion.onclick=()=>{paused=!paused;try{localStorage.setItem('ar-motion',paused?'off':'on')}catch{}motionState()};
reduced.addEventListener('change',()=>{paused=reduced.matches;motionState()});
document.addEventListener('visibilitychange',sync);
if(hero)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(hero);
const revealObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('seen');revealObserver.unobserve(e.target)}},{threshold:.065});
$$('.reveal').forEach(e=>revealObserver.observe(e));
root.classList.add('js');
if(!paused&&scrollY<50&&!location.hash){root.classList.add('intro-run');setTimeout(()=>root.classList.remove('intro-run'),1350)}
let hover=null,curFrame=0,fx=0,fy=0,mx=0,my=0;
function follow(){
 fx+=(mx-fx)*.24;fy+=(my-fy)*.24;cursor.style.translate=fx+'px '+fy+'px';
 curFrame=Math.abs(mx-fx)+Math.abs(my-fy)>.45?requestAnimationFrame(follow):0
}
function clearPill(){if(hover){hover.removeAttribute('style');hover=null}}
function clearMouse(){tx=ty=0;clearPill();cursor.classList.remove('show','action');stage?.removeAttribute('style');hero?.style.removeProperty('--x');hero?.style.removeProperty('--y')}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||!fine.matches||paused)return;
 mx=e.clientX;my=e.clientY;
 const target=e.target,active=target.closest('a,button,summary');
 if(!cursor.classList.contains('show')){fx=mx;fy=my}
 cursor.classList.toggle('show',!target.closest('dialog,input,select,textarea,.portrait,.portrait-space'));cursor.classList.toggle('action',!!active);
 if(!curFrame)curFrame=requestAnimationFrame(follow);
 const pill=target.closest('.pill');
 if(hover!==pill){clearPill();hover=pill}
 if(pill){const r=pill.getBoundingClientRect();pill.style.setProperty('--mx',limit((mx-r.left-r.width/2)*.083,-5,5)+'px');pill.style.setProperty('--my',limit((my-r.top-r.height/2)*.12,-3,3)+'px')}
 if(visible){
  const r=hero.getBoundingClientRect();tx=limit((mx-r.left)/r.width)*2-1;ty=limit((my-r.top)/r.height)*2-1;
  hero.style.setProperty('--x',mx-r.left+'px');hero.style.setProperty('--y',my-r.top+'px');
  hero.style.setProperty('--shine',limit(mx/(innerWidth*.45))*100+'%');
 }
},{passive:true});
document.addEventListener('pointerleave',clearMouse);window.addEventListener('blur',clearMouse);
stage?.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||paused)return;
 const r=stage.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width,dy=(e.clientY-r.top)/r.height;
 for(let [key,n] of Object.entries({x:dx*100+'%',y:dy*100+'%',rx:(.5-dy)*19+'deg',ry:(dx-.5)*24+'deg'}))stage.style.setProperty('--'+key,n);
});
stage?.addEventListener('pointerleave',()=>stage?.removeAttribute('style'));
const progressBar=$('.progress');
function measure(){
 framePending=false;
 const distance=document.documentElement.scrollHeight-innerHeight;
 progressBar.style.transform='scaleX('+limit(scrollY/Math.max(1,distance))+')';header.classList.toggle('scrolled',scrollY>12);
 const line=Math.min(innerHeight*.45,header.getBoundingClientRect().bottom+Math.min(110,innerHeight*.15));
 let here=links[0];
 for(const a of links){if($(a.hash).getBoundingClientRect().top<=line)here=a}
 if(scrollY>=distance-3&&distance>0)here=links[links.length-1];
 links.forEach(a=>{if(a===here){if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')}else if(a.hasAttribute('aria-current'))a.removeAttribute('aria-current')});
 progress=hero?limit(-hero.getBoundingClientRect().top/hero.offsetHeight):0;
 const r=story?.getBoundingClientRect();
 if(!staticStory()){
   const p=limit(-r.top/(r.height-innerHeight));select(Math.min(2,Math.floor(p*3)));story.style.setProperty('--meter',.09+p*.91)
 }
 if(!photo)return;const ph=photo.getBoundingClientRect();
 if(!paused&&ph.bottom>0&&ph.top<innerHeight)photo.style.setProperty('--shift',((.5-(ph.top+ph.height/2)/innerHeight)*6)+'%')
}
function scrollUpdate(){clearPill();if(!framePending){framePending=true;requestAnimationFrame(measure)}}
addEventListener('resize',scrollUpdate);addEventListener('scroll',scrollUpdate,{passive:true});
motionState();
if(hero)import('./scene.mjs?v=9').then(mod=>{updateScene=mod.updateScene;if(paused)updateScene(0,0,0,0,true)}).catch(()=>{});
function adjustCopy(){
 const h=$('h1')
 if(!h)return
 h.style.removeProperty('font-size')
 const max=h.parentElement.clientWidth
 const width=Math.max(...Array.from(nameLines,l=>l.scrollWidth))
 if(width>max)h.style.fontSize=Math.floor(parseFloat(getComputedStyle(h).fontSize)*max/width)+'px'
}
document.fonts.ready.then(adjustCopy);addEventListener('resize',adjustCopy)
if(story){
 const pin=story.querySelector('.pin'),steps=pin.querySelector('.steps')
 const fitStory=()=>pin.classList.toggle('needs-room',getComputedStyle(pin).position==='sticky'&&steps.offsetHeight+parseFloat(getComputedStyle(pin).paddingTop)>pin.clientHeight+2)
 const sizeWatch=new ResizeObserver(fitStory);sizeWatch.observe(steps);sizeWatch.observe(pin)
}
