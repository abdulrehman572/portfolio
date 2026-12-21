(()=>{
'use strict';
const body=document.body, hero=document.querySelector('.identity-hero'), stage=document.getElementById('portrait-stage'), toggle=document.getElementById('hero-motion');
if(!body.classList.contains('motion-edition')||!hero||!stage||!toggle)return;
const media=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const ring=document.querySelector('.cursor-orbit'),aura=document.querySelector('.cursor-aura'),typed=document.getElementById('role-typed');
const motionTarget='.project-preview,.service,.contact-panel', magneticTarget='.button,.text-button,.story-chapters button';
const actionTarget='a,button,summary,input,textarea,select,[role=button]';
let paused=false,heroVisible=true,px=0,py=0,fx=0,fy=0,hasPointer=false,cursorFrame=0,card=null,magnet=null;
let typer=0,phrase=0,chars=0,erasing=false;
const words=['Creative developer','Web & app developer','AI systems developer'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pointerOkay=()=>!paused&&fine.matches;
function clearTarget(el,keys){if(el)for(const key of keys)el.style.removeProperty(key)}
function clearCard(){clearTarget(card,['--local-x','--local-y','--tilt-x','--tilt-y','--grid-x','--grid-y']);card=null}
function clearMagnet(){clearTarget(magnet,['--mag-x','--mag-y']);magnet=null}
function hidePointer(){hasPointer=false;body.classList.remove('has-pointer','pointer-action','pointer-down');hero.classList.remove('motion-inside');clearCard();clearMagnet();if(cursorFrame){cancelAnimationFrame(cursorFrame);cursorFrame=0}}
function cursorLoop(){
  cursorFrame=0;
  if(!hasPointer||!pointerOkay())return;
  fx+=(px-fx)*.19;fy+=(py-fy)*.19;
  ring.style.transform='translate3d('+fx+'px,'+fy+'px,0)';
  aura.style.transform='translate3d('+fx+'px,'+fy+'px,0)';
  if(Math.abs(fx-px)+Math.abs(fy-py)>.3)cursorFrame=requestAnimationFrame(cursorLoop);
}
function updatePointer(e){
  if(!pointerOkay()||e.pointerType==='touch')return;
  px=e.clientX;py=e.clientY;
  if(!hasPointer){fx=px;fy=py;hasPointer=true;body.classList.add('has-pointer')}
  if(!cursorFrame)cursorFrame=requestAnimationFrame(cursorLoop);
  const target=e.target instanceof Element?e.target:null;
  body.classList.toggle('pointer-action',!!target?.closest(actionTarget));
  const inHero=!!target?.closest('.identity-hero');hero.classList.toggle('motion-inside',inHero);
  if(inHero){const r=hero.getBoundingClientRect();hero.style.setProperty('--hero-x',(px-r.left)+'px');hero.style.setProperty('--hero-y',(py-r.top)+'px')}
  const nextCard=target?.closest(motionTarget)||null;
  if(nextCard!==card){clearCard();card=nextCard}
  if(card){
    const r=card.getBoundingClientRect(),x=clamp((px-r.left)/Math.max(r.width,1),0,1),y=clamp((py-r.top)/Math.max(r.height,1),0,1);
    card.style.setProperty('--local-x',100*x+'%');card.style.setProperty('--local-y',100*y+'%');
    card.style.setProperty('--tilt-x',((.5-y)*9)+'deg');card.style.setProperty('--tilt-y',((x-.5)*12)+'deg');
    card.style.setProperty('--grid-x',((x-.5)*12)+'px');card.style.setProperty('--grid-y',((y-.5)*12)+'px');
  }
  const nextMag=target?.closest(magneticTarget)||null;
  if(nextMag!==magnet){clearMagnet();magnet=nextMag}
  if(magnet&&!magnet.closest('dialog')){
    const r=magnet.getBoundingClientRect();
    magnet.style.setProperty('--mag-x',clamp((px-r.left-r.width/2)*.11,-5,5)+'px');
    magnet.style.setProperty('--mag-y',clamp((py-r.top-r.height/2)*.13,-4,4)+'px');
  }
}
document.addEventListener('pointermove',updatePointer,{passive:true});
document.addEventListener('pointerleave',hidePointer);
window.addEventListener('blur',hidePointer);
window.addEventListener('scroll',()=>{clearCard();clearMagnet();hero.classList.remove('motion-inside')},{passive:true});
document.addEventListener('pointerdown',()=>{if(pointerOkay())body.classList.add('pointer-down')},{passive:true});
document.addEventListener('pointerup',()=>body.classList.remove('pointer-down'),{passive:true});
document.addEventListener('pointercancel',()=>body.classList.remove('pointer-down'),{passive:true});
fine.addEventListener('change',()=>{if(!fine.matches)hidePointer()});
function stopTyping(){clearTimeout(typer);typer=0;typed.textContent=words[0];phrase=0;chars=words[0].length;erasing=true}
function typingTick(){
  typer=0;if(paused||!heroVisible||document.hidden)return;
  const word=words[phrase];
  chars+=erasing?-1:1;chars=clamp(chars,0,word.length);typed.textContent=word.slice(0,chars);
  let wait=erasing?33:66;
  if(!erasing&&chars===word.length){erasing=true;wait=2600}
  else if(erasing&&chars===0){phrase=(phrase+1)%words.length;erasing=false;wait=270}
  typer=setTimeout(typingTick,wait);
}
function startTyping(){if(typer||paused||!heroVisible||document.hidden)return;chars=words[0].length;phrase=0;erasing=true;typed.textContent=words[0];typer=setTimeout(typingTick,2500)}
// Fine-grained typography stays readable; only the role rotates. Headline is never retyped.
const canvas=document.getElementById('hero-particles'),ctx=canvas?.getContext('2d');
let w=0,h=0,dpr=1,dots=[],particleFrame=0,last=0;
function resizeParticles(){
  if(!ctx)return;const b=hero.getBoundingClientRect();w=b.width;h=b.height;dpr=Math.min(devicePixelRatio||1,1.5);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const count=Math.max(13,Math.min(54,Math.floor(w*h/18000)));
  dots=Array.from({length:count},(_,i)=>({x:Math.random()*w,y:Math.random()*h,r:(i%5===0?1.6:.75)+Math.random()*.5,vx:(Math.random()-.5)*.23,vy:(Math.random()-.5)*.2,phase:Math.random()*6.28}));
}
function drawParticles(t){
  particleFrame=0;if(!ctx||paused||!heroVisible||document.hidden)return;
  if(t-last<26){particleFrame=requestAnimationFrame(drawParticles);return}
  const step=Math.min(2,(t-last)/26||1);last=t;ctx.clearRect(0,0,w,h);
  const r=hero.getBoundingClientRect(),mx=px-r.left,my=py-r.top,inHero=hasPointer&&mx>=0&&mx<=w&&my>=0&&my<=h;
  for(const d of dots){
    d.x=(d.x+d.vx*step+w)%w;d.y=(d.y+d.vy*step+h)%h;
    const dist=inHero?Math.hypot(d.x-mx,d.y-my):Infinity,near=dist<155?1-dist/155:0;
    const alpha=.1+.19*(.5+.5*Math.sin(t*.001+d.phase))+near*.43;
    if(near>.12){ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(mx,my);ctx.strokeStyle='rgba(113,189,255,'+(near*.12)+')';ctx.lineWidth=.6;ctx.stroke()}
    ctx.beginPath();ctx.arc(d.x,d.y,d.r+near*.8,0,Math.PI*2);ctx.fillStyle='rgba(156,211,255,'+alpha+')';ctx.fill();
    if(d.r>1.6&&near>.25){ctx.beginPath();ctx.arc(d.x,d.y,4+near*2,0,Math.PI*2);ctx.strokeStyle='rgba(142,202,255,'+near*.18+')';ctx.stroke()}
  }
  particleFrame=requestAnimationFrame(drawParticles);
}
function startParticles(){if(ctx&&!particleFrame&&!paused&&heroVisible&&!document.hidden){last=0;particleFrame=requestAnimationFrame(drawParticles)}}
function stopParticles(){if(particleFrame)cancelAnimationFrame(particleFrame);particleFrame=0;ctx?.clearRect(0,0,w,h)}
if(ctx){resizeParticles();new ResizeObserver(()=>{resizeParticles();startParticles()}).observe(hero)}
function syncPause(){
  paused=stage.classList.contains('paused')||media.matches;
  body.classList.toggle('motion-paused',paused);
  toggle.disabled=media.matches;toggle.setAttribute('aria-label',media.matches?'Animations reduced by system preference':paused?'Resume site animations':'Pause site animations');toggle.title=toggle.getAttribute('aria-label');
  if(paused){hidePointer();stopTyping();stopParticles();document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'))}
  else{startTyping();startParticles()}
}
new MutationObserver(syncPause).observe(stage,{attributes:true,attributeFilter:['class']});
media.addEventListener('change',syncPause);
new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;if(heroVisible){startTyping();startParticles()}else{stopTyping();stopParticles()}},{threshold:0.04}).observe(hero);
document.addEventListener('visibilitychange',()=>{if(document.hidden){hidePointer();stopTyping();stopParticles()}else{startTyping();startParticles()}});
syncPause();
// Highlight the appropriate navigation link based on the current reading position.
const links=[...document.querySelectorAll('#site-nav a[href^="#"]')],sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
let scrolling=false;
function navUpdate(){scrolling=false;const line=innerHeight*.37;let current=null;for(const s of sections){const r=s.getBoundingClientRect();if(r.top<=line&&r.bottom>line)current=s.id}links.forEach(link=>{const active=link.hash==='#'+current;link.classList.toggle('active-section',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})}
function queueNav(){if(!scrolling){scrolling=true;requestAnimationFrame(navUpdate)}}
addEventListener('scroll',queueNav,{passive:true});addEventListener('resize',queueNav);queueNav();
})();
