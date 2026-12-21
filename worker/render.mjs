import {publishedView,options} from './content.mjs'
const e=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const title=s=>{const a=s.split(' '),last=a.pop();return e(a.join(' '))+' <em>'+e(last)+'</em>'}
const status=s=>s?' <div class="available"><span></span>'+e(s)+'</div>':''
const icon=(name)=>`<i data-icon="${name}"></i>`
const asset={Code:0,Stack:1,Vision:2}
const external='rel="noopener noreferrer" target="_blank"'
export function render(doc,preview=false){
 const d=publishedView(doc),all=d.sections,get=id=>all.find(s=>s.id===id),contact=get('contact'),top=get('top'),work=get('work'),story=get('story'),skills=get('expertise')?.skills||[];
 const go=href=>href.startsWith('#')&&!get(href.slice(1))?(contact?'#contact':d.github):href;
 const link=(href,label,cls='quiet',ico='')=>href&&label?`<a href="${e(go(href))}" class="${cls}" ${go(href).startsWith('https:')?external:''}>${ico?icon(ico):''}${e(label)}</a>`:'';
 const nav=all.filter(s=>s.menu&&s!==contact);
 const home='#'+all[0].id;
 const conf={animation:d.animation,roles:options(top?.specialties||'Web'),typing:top?.typing,projects:work?.projects,steps:story?.steps,preview,success:contact?.success};
 const sid=i=>['web','vision','apps'][i]||'service-'+i;
 function section(s){
 switch(s.id){
 case 'top':return `<section class="hero ${s.orbits?'':'plain'}" id="top" aria-labelledby="hero-title">
 <div class="backlight"></div><div class="spot"></div>
 <div class="wrap intro"><div class="hero-copy">${status(s.status)}
 <h1 id="hero-title" aria-label="${e(s.first+' '+s.last)}"><span>${e(s.first)}</span> <span class="gradient">${e(s.last)}.</span></h1>
 <div class="role"><span class="steady">${e(s.role)}</span><span class="divider">/</span><span id="type" aria-hidden="true">${e(conf.roles[0]||'')}</span><span class="caret" aria-hidden="true"></span></div>
 <p>${e(s.intro)}</p>
 <div class="actions">${link(s.link,s.cta,'pill primary','grid')}${link(d.github,s.secondary,'pill','github')}</div></div>
 <div class="portrait-space"><div class="bloom"></div><canvas class="sky" aria-hidden="true"></canvas>
 <img class="portrait" width="1199" height="1312" src="${e(s.image)}" alt="${e(s.alt)}" fetchpriority="high">
 <canvas class="streak" aria-hidden="true"></canvas>
 ${s.models?['code','stack','knot'].map((cls,k)=>{
  let i=skills.findIndex(a=>asset[a.icon]===k),name=i<0?(work?.nav||'GitHub'):skills[i].title;
  return `<a class="satellite ${cls}" href="${i<0?e(go('#work')):'#'+sid(i)}" aria-label="Explore ${e(name)}"><span><img src="/studio/${k}.png" alt=""><canvas width="288" height="288" aria-hidden="true"></canvas></span><b>${e(name)}</b></a>`
 }).join(''):''}</div></div>
 <div class="wrap hero-foot">${all.length>1?`<a href="#${(all[all.indexOf(s)+1]||all[0]).id}" class="scroll"><i class="mouse"></i>${e(s.scrollLabel)}</a>`:''}
 <div class="foot-rule"></div><div class="where">${icon('globe')}${e(s.location)}<span id="clock"></span></div>
 <button class="motion" aria-label="Pause animations" aria-pressed="true" type="button"><span class="sound"><i></i><i></i><i></i><i></i><i></i></span><span id="motion-label">Motion on</span></button></div></section>`
 case 'work':return `<section class="section wrap" id="work"><div class="head reveal"><h2>${title(s.title)}</h2>${link(d.github,s.more,'quiet','github')}</div>
 <div class="gallery reveal"><div class="choices" aria-label="Choose a project">${s.projects.map((p,i)=>`<button class="choice" aria-pressed="${i===0}" data-project="${i}"><span><b>${String(i+1).padStart(2,'0')}</b>${e(p.category)}</span><strong>${e(p.title)}</strong>${icon(({logic:'blocks',pos:'chart',sentinel:'focus'})[p.demo]||'grid')}</button>`).join('')}</div>
 <div id="preview"><div class="display-stage"><div class="device"><div class="lid"><div class="lens"></div><div class="screen" aria-hidden="true"></div></div><div class="keyboard"><div></div></div></div>
 <span class="mock-caption">Interactive preview</span></div>
 <div class="project-summary"><div aria-live="polite"><h3 id="project-title">${e(s.projects[0].title)}</h3><p id="project-intro">${e(s.projects[0].intro)}</p></div><button class="pill small details">${e(s.button)} ${icon('plus')}</button></div></div></div>
 <dialog aria-labelledby="modal-title"><div class="dialog-inner"><div class="dialog-top"><span class="eyebrow">Project details</span><button aria-label="Close project" class="dismiss">${icon('plus')}</button></div>
 <div id="project-data"></div>${contact?`<a class="pill primary" href="#contact" id="discuss">${e(s.discuss)}</a>`:''}</div></dialog></section>`
 case 'expertise':return `<section class="section wrap" id="expertise"><div class="head reveal"><h2>${title(s.title)}</h2></div>
 <div class="services">${skills.map((a,i)=>`<details class="reveal" id="${sid(i)}" name="services" ${i?'':'open'}><summary><img src="/studio/${asset[a.icon]}.png" alt="" loading="lazy"><h3>${e(a.title)}</h3><span>${e(a.tools)}</span>${icon('plus')}</summary><div class="service-body"><p>${e(a.text)}</p>${link(a.link,a.label)}</div></details>`).join('')}</div></section>`
 case 'story':return `<section id="story" aria-label="${e(s.caption)}"><div class="pin"><div class="wrap steps"><div class="step-copy"><div class="eyebrow">${e(s.caption)}</div><div class="step-text"><h2 id="step-title">${title(s.steps[0].title)}</h2><p id="step-p">${e(s.steps[0].text)}</p></div><div class="chapters">${s.steps.map((x,i)=>`<button ${i?'':'aria-current="step"'}>${e(x.label)}</button>`).join('')}</div><div class="meter"><i></i></div></div>
 <div class="assembly" aria-hidden="true" data-step="0"><div class="platform"></div><div class="workbench"><div class="board foundation"></div><div class="board framework"><div></div><div></div><div></div><div></div><div></div></div><div class="board solution"></div></div><div class="assembly-stages"><span>Discover</span><span>Build</span><span>Deliver</span></div></div></div></div></section>`
 case 'about':return `<section class="section wrap" id="about"><div class="about reveal"><div class="photo"><img width="1254" height="1254" src="${e(s.image)}" loading="lazy" alt="${e(s.alt)}"></div><div><div class="eyebrow">${e(s.caption)}</div><h2>${title(s.title)}</h2><p>${e(s.bio)}</p><p>${e(s.text)}</p>${link(s.link,s.cta,'pill')}</div></div></section>`
 case 'contact':return `<section class="contact" id="contact"><div class="wrap inquiry"><div class="reveal">${status(s.status)}<h2>${title(s.title)}</h2><p>${e(s.text)}</p>${link(d.github,d.github.replace('https://',''),'quiet','github')}</div>
 ${s.form?`<form id="brief" method="post" action="/api/contact" class="reveal">
 <label>${e(s.nameLabel)}<input required maxlength="100" name="name" autocomplete="name" placeholder="Name"></label>
 <label>${e(s.emailLabel)}<input type="email" required maxlength="254" name="email" autocomplete="email" placeholder="you@example.com"></label>
 <label>${e(s.topicLabel)}<select name="type">${options(s.topics).map(x=>`<option>${e(x)}</option>`).join('')}</select></label>
 <label>${e(s.detailsLabel)}<textarea name="details" required maxlength="4000" placeholder="${e(s.placeholder)}" rows="4"></textarea></label>
 <div class="sr" aria-hidden="true"><input tabindex="-1" name="website" autocomplete="off" aria-label="Leave this empty"></div>
 <small>Your details go to my private inbox for this inquiry. Messages leave my inbox after 90 days and are deleted on the next cleanup. Please leave out passwords and sensitive information.</small>
 <button class="pill primary">${e(s.submit)} ${icon('message')}</button><div role="status" id="receipt"></div></form>`:''}</div></section>`
 default:return `<section id="${s.id}" class="section wrap custom ${s.layout}"><div class="head reveal"><h2>${title(s.title)}</h2></div><p>${e(s.intro)}</p><div class="collection">${s.items.map(a=>{
 let body=`${a.image?`<img loading="lazy" src="${e(a.image)}" alt="${e(a.title)}">`:''}<div><p>${e(a.text)}</p>${link(a.link,a.label)}</div>`
 return s.layout==='FAQ'?`<details><summary><h3>${e(a.title)}</h3>${icon('plus')}</summary>${body}</details>`:`<article class="reveal"><h3>${e(a.title)}</h3>${body}</article>`
 }).join('')}</div>${s.layout==='Swipe'&&s.items.length>1?'<div class="pager"><button>Previous</button><button>Next</button></div>':''}</section>`
 }}
 return `<!doctype html><html lang="en" data-theme="${d.theme}" data-font="${d.font}" data-spacing="${d.spacing}"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#060911"><title>${e(d.title)}</title>
 <meta name="description" content="${e(d.description)}"><meta property="og:title" content="${e(d.title)}"><meta property="og:description" content="${e(d.description)}">
 ${top?`<link rel="preload" href="${e(top.image)}" as="image"><meta property="og:image" content="${e(top.image)}">`:''}
 <link rel="icon" href="/studio/0.png"><link rel="preload" href="/type/display.woff" as="font" type="font/woff" crossorigin><link rel="stylesheet" href="/portfolio.css?v=9"></head>
 <body><a class="skip" href="#main">Skip to content</a><div class="progress"></div><div class="pointer" aria-hidden="true"></div>
 <header class="${nav.length>5||nav.map(x=>x.nav).join('').length>32||Math.max(d.brand.length,d.subbrand.length)>9||contact?.nav.length>11?'many':''}"><div class="wrap bar">
 <a href="${home}" class="brand" aria-label="Home page"><span class="mark"><i></i></span><span>${e(d.brand)}<small>${e(d.subbrand)}</small></span></a>
 <nav id="navigation" aria-label="Main">${nav.map(a=>link('#'+a.id,a.nav,'')).join('')}</nav>
 <div class="bar-right">${contact?.menu?link('#contact',contact.nav,'pill nav-contact','message'):''}${nav.length?'<button type="button" class="menu" aria-expanded="false" aria-controls="navigation" aria-label="Open navigation"><i></i></button>':'<button class="menu" hidden></button>'}</div>
 </div></header>
 <main id="main">${all.map(section).join('')}</main><footer class="wrap"><span>© ${new Date().getFullYear()} ${e(d.footer)}</span><a href="${home}">${e(d.back)}</a></footer>
 <script type="application/json" id="config">${JSON.stringify(conf).replace(/</g,'\\u003c')}</script><script type="module" src="/portfolio.mjs?v=9"></script></body></html>`
}

