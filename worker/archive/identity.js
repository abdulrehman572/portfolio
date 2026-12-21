(()=>{
const stage=document.getElementById('portrait-stage'),toggle=document.getElementById('hero-motion'),media=matchMedia('(prefers-reduced-motion: reduce)');
let paused=media.matches,rx=0,ry=0,tx=0,ty=0,visible=true;
function motionLabel(){stage.classList.toggle('paused',paused);toggle.textContent=paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',paused?'Resume portrait movement':'Pause portrait movement');toggle.title=toggle.getAttribute('aria-label')}
motionLabel();toggle.addEventListener('click',()=>{paused=!paused;tx=ty=0;motionLabel()});media.addEventListener('change',()=>{paused=media.matches;motionLabel()});
const pointerArea=document.body.classList.contains('motion-edition')?document.querySelector('.identity-hero'):stage;
pointerArea.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=pointerArea.getBoundingClientRect();tx=(e.clientY-r.top-r.height*.5)/r.height*-12;ty=(e.clientX-r.left-r.width*.5)/r.width*16});
pointerArea.addEventListener('pointerleave',()=>{tx=ty=0});new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(stage);
function frame(){if(visible){rx+=(tx-rx)*.07;ry+=(ty-ry)*.07;stage.style.setProperty('--rx',rx+'deg');stage.style.setProperty('--ry',ry+'deg')}requestAnimationFrame(frame)}requestAnimationFrame(frame);
const story=document.getElementById('story'),title=document.getElementById('story-title'),desc=document.getElementById('story-desc'),count=document.getElementById('story-count'),meter=document.getElementById('story-meter'),scenes=[...document.querySelectorAll('.story-scene')],chapters=[...document.querySelectorAll('[data-chapter]')],copy=document.querySelector('.story-copy-inner');
const steps=[
{title:'Think beyond the brief.',desc:'Every strong product starts with understanding the real problem, defining the experience and turning complexity into a clear plan.'},
{title:'Build with precision.',desc:'I bring the plan to life through code, interface design and careful engineering. Every part has a purpose, and every interaction matters.'},
{title:'Deliver real value.',desc:'I focus on usable, reliable software and a thoughtful final experience — from first interaction to the work it helps people accomplish.'}
];let active=0,ticking=false;
function select(i){i=Math.max(0,Math.min(2,i));if(i===active)return;active=i;title.textContent=steps[i].title;desc.textContent=steps[i].desc;count.textContent='0'+(i+1);scenes.forEach((s,n)=>s.classList.toggle('active',n===i));chapters.forEach((c,n)=>{if(n===i)c.setAttribute('aria-current','step');else c.removeAttribute('aria-current')});copy.classList.remove('change');void copy.offsetWidth;copy.classList.add('change')}
function scrollUpdate(){ticking=false;const hero=document.querySelector('.identity-hero');let progress=Math.max(0,Math.min(1,-hero.getBoundingClientRect().top/hero.offsetHeight));stage.style.setProperty('--scroll',paused?0:progress);
if(media.matches)return;const r=story.getBoundingClientRect(),distance=Math.max(1,r.height-innerHeight),p=Math.max(0,Math.min(1,-r.top/distance));select(Math.min(2,Math.floor(p*3)));meter.style.width=(100*p)+'%';story.style.setProperty('--story-motion',p)}
function queue(){if(!ticking){ticking=true;requestAnimationFrame(scrollUpdate)}}addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);queue();
chapters.forEach((button,i)=>button.addEventListener('click',()=>{if(media.matches){select(i);meter.style.width=((i+1)/3*100)+'%';return}const start=story.getBoundingClientRect().top+scrollY,travel=story.offsetHeight-innerHeight;window.scrollTo({top:start+travel*((i+.34)/3),behavior:'smooth'})}));
})();
