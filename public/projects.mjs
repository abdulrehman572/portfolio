const $=s=>document.querySelector(s);
const POS='<div class="product"><div class="product-head"><strong>Khubaib <b>POS</b></strong><span>Overview</span><span>Inventory</span><span>Reports</span><i>AR</i></div><div class="product-main"><strong>Sales overview</strong><div class="sales"><label>Today’s revenue</label><strong>PKR 48,250</strong><div class="graph">'+[31,50,43,72,47,67,86,64,58,79,72,96].map((h,i)=>'<i style="--h:'+h+'%;--d:'+i*.04+'s"></i>').join('')+'</div></div><div class="orders"><b>Recent orders</b>'+[42,41,40,39].map(n=>'<span>#00'+n+' <i>Paid</i></span>').join('')+'</div></div></div>';
const projects={
 pos:{title:'Khubaib POS Pro',intro:'A retail workspace for checkout, inventory and sales reporting.',desc:'A cashier needs to see the total as each item is added. A shop owner needs to know how sales are changing. This project brings those two views of a transaction into one system.',tech:'Full-stack web development',art:POS,exercise:'Try a sample checkout',prompt:'Add items to a sample order. All prices are illustrative.',buttons:['Pen · Rs 80','Notebook · Rs 250','Reset'],start:'0 items · Rs 0'},
 sentinel:{title:'Cyber Sentinel Pro',intro:'A desktop monitor for live camera feeds and human detection.',desc:'Monitoring several feeds can mean switching between windows to configure each camera. This desktop project brings camera selection, live previews and detection controls together.',tech:'Python, PyQt, OpenCV and YOLO',art:'<div class="product monitor"><div class="product-head"><strong>Cyber <b>Sentinel</b></strong><span>Overview</span><span>Live feeds</span><span>Events</span><i></i></div><div class="monitor-map"><div class="floor"><i class="room"></i><i class="room"></i><i class="room"></i><i class="room"></i><i class="radar"></i></div><div class="camera-list"><b>Camera status</b><div>Front desk</div><div>Lobby</div><div>Hallway</div><div>Storage</div></div></div></div>',exercise:'Explore sample events',prompt:'Choose a camera to see a simulated detection log. No cameras are connected.',buttons:['Front desk','Lobby','Hallway'],start:'Front desk · Person detected at 10:24'},
 logic:{title:'Little Logic Heroes',intro:'A playful learning project where children can practise solving puzzles.',desc:'A learner should be able to try a puzzle, get feedback and try again. I designed this interactive learning project around small challenges and a clear next step.',tech:'TypeScript and interactive interface design',art:'<div class="product puzzle"><header>Little Logic Heroes</header><strong>Ready,<br>hero?</strong><span>Find the next pattern.</span><i>Start learning</i><div class="toy"></div></div>',exercise:'Try a pattern puzzle',prompt:'Which number comes next? 2, 4, 8, 16, …',buttons:['18','24','32'],start:'Choose your answer.'}
};
function el(tag,text,cls){
 const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n
}
export function projectsView(config){
 const form=$('#brief')
 if(form){
  const receipt=$('#receipt'),send=form.querySelector('button')
  let id=crypto.randomUUID()
  form.oninput=()=>{receipt.textContent='';id=crypto.randomUUID()}
  form.onsubmit=async event=>{
   event.preventDefault()
   if(config.preview){receipt.textContent='Preview only. No inquiry sent.';return}
   if(send.disabled)return
   const body=JSON.stringify({...Object.fromEntries(new FormData(form)),id})
   send.disabled=true;receipt.textContent='Sending…'
   try{
    const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json','X-Portfolio':'1'},body,signal:AbortSignal.timeout(12000)})
    const x=await r.json()
    if(r.ok&&x.ok){receipt.textContent=config.success;form.reset();id=crypto.randomUUID()}
    else receipt.textContent=x.error||'Your message could not be saved. Please try again.'
   }catch{receipt.textContent='Delivery could not be confirmed. Retry to check without sending twice.'}
   finally{send.disabled=false}
  }
 }
 document.querySelectorAll('.Swipe').forEach(s=>{
   const track=s.querySelector('.collection')
   track.tabIndex=0
   s.querySelectorAll('.pager button').forEach((b,i)=>b.onclick=()=>{
    const end=track.scrollWidth-track.clientWidth
    track.scrollTo({left:i?(track.scrollLeft>=end-2?0:track.scrollLeft+track.firstElementChild.offsetWidth+20):(track.scrollLeft<2?end:track.scrollLeft-track.firstElementChild.offsetWidth-20),behavior:document.documentElement.classList.contains('calm')?'instant':'smooth'})
   })
 })
 if($('.solution'))$('.solution').innerHTML=POS
 if(!config.projects)return
 const list=config.projects,choices=[...document.querySelectorAll('.choice')],dialog=$('dialog'),preview=$('#preview'),stage=$('.display-stage'),screen=$('.screen')
 let current=0,opener
 const dots=el('div','','dots');stage.after(dots)
 const bar=el('div','','project-switch')
 const prev=el('button'),next=el('button'),category=el('div','','project-kind'),count=el('span')
 prev.setAttribute('aria-label','Previous project');next.setAttribute('aria-label','Next project')
 prev.onclick=()=>select(current-1);next.onclick=()=>select(current+1)
 bar.append(category,count,prev,next)
 if(list.length>1)stage.before(bar)
 else dots.hidden=true
 if(list.length>7)dots.hidden=true
 const markers=list.map((p,i)=>{const b=el('button');b.setAttribute('aria-label','Show '+p.title);b.onclick=()=>select(i);dots.append(b);return b})
 function select(i,animate=true){
  i=(i+list.length)%list.length
  const p=list[i];current=i
  category.textContent=p.category
  count.textContent=String(i+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0')
  stage.setAttribute('aria-label', 'Open '+p.title+'. Use arrow keys to switch projects.')
  choices.forEach((a,k)=>{a.setAttribute('aria-pressed',i===k);markers[k].setAttribute('aria-pressed',i===k)})
  preview.dataset.mode=p.demo
  if(p.image){const img=el('img');img.src=p.image;img.alt='';screen.replaceChildren(img)}
  else if(p.demo==='custom')screen.replaceChildren(el('strong',p.title,'custom-screen'))
  else screen.innerHTML=projects[p.demo].art
  $('.mock-caption').textContent=p.image||p.demo==='custom'?'View details ↗':({pos:'Try the till ↗',sentinel:'Review alerts ↗',logic:'Play a puzzle ↗'})[p.demo]
  $('#project-title').textContent=p.title;$('#project-intro').textContent=p.intro
  preview.classList.remove('swap');if(animate){void preview.offsetWidth;preview.classList.add('swap')}
  if(animate&&choices[0].parentElement.scrollHeight>choices[0].parentElement.clientHeight+3){
   const box=choices[0].parentElement,btn=choices[i]
   box.scrollTop+=btn.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight/2+btn.offsetHeight/2
  }
 }
 select(0,false)
 choices.forEach((c,i)=>c.onclick=()=>select(i))
 let from
 stage.tabIndex=0;stage.setAttribute('role','button')
 stage.onpointerdown=e=>{from=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)}
 stage.onpointercancel=()=>from=null
 stage.onpointerup=e=>{
  if(!from)return
  const x=e.clientX-from[0],y=e.clientY-from[1];from=null
  if(Math.abs(x)>44&&Math.abs(x)>Math.abs(y)*1.2)select(current+(x<0?1:-1))
  else if(Math.hypot(x,y)<9)open(stage)
 }
 stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();if(e.key.startsWith('Arrow'))select(current+(e.key==='ArrowLeft'?-1:1));else open(stage)}}
 $('.details').onclick=e=>open(e.currentTarget)
 function open(trigger){
   opener=trigger
   const p=list[current],demo=projects[p.demo],block=$('#project-data'),head=el('h2',p.title)
   head.id='modal-title';block.replaceChildren(head,el('p',p.desc))
   if(p.image){const img=el('img');img.src=p.image;img.alt=p.title;block.append(img)}
   block.append(el('div',p.tech,'tools'))
   if(p.result)block.append(el('p',p.result))
   if(demo){
    const copy=[...block.children].slice(1);block.replaceChildren(head)
    const card=el('div','','demo'),out=el('output',demo.start);out.setAttribute('aria-live','polite')
    card.append(el('h3',demo.exercise),el('p',demo.prompt))
    const quantities=[0,0]
    if(p.demo==='pos'){
     card.classList.add('receipt')
     card.querySelector('h3').textContent='Khubaib Stationery'
     card.querySelector('p').textContent='Sample sale · Adjust quantities to try the checkout.'
     const costs=[80,250]
     const update=()=>{
      const total=quantities[0]*costs[0]+quantities[1]*costs[1]
      const n=quantities[0]+quantities[1]
      out.textContent=n+' item'+(n===1?'':'s')+' · Rs '+total.toLocaleString('en-US')
      quantities.forEach((v,i)=>{
       const line=card.querySelectorAll('.register-line')[i]
       line.querySelector('span').textContent=v
       line.querySelector('strong').textContent='Rs '+(v*costs[i]).toLocaleString('en-US')
       line.querySelector('button').disabled=!v
       line.querySelector('button:last-of-type').disabled=v>=99
      })
     }
     for(const [i,name] of ['Pen','Notebook'].entries()){
      const row=el('div','','register-line'),col=el('div',name)
      col.append(el('small','Rs '+costs[i]+' each'))
      const minus=el('button','−'),plus=el('button','+')
      minus.setAttribute('aria-label','Remove one '+name.toLowerCase());plus.setAttribute('aria-label','Add one '+name.toLowerCase())
      minus.onclick=()=>{if(quantities[i]>0)quantities[i]--;update()}
      plus.onclick=()=>{if(quantities[i]<99)quantities[i]++;update()}
      row.append(col,minus,el('span','0'),plus,el('strong','Rs 0'));card.append(row)
     }
     const bottom=el('div','','register-total'),reset=el('button','Clear sale')
     reset.onclick=()=>{quantities.fill(0);update()}
     bottom.append(reset,out);card.append(bottom);update()
    }else{
    card.classList.add(p.demo+'-sample')
    demo.buttons.forEach((label,i)=>{
     const b=el('button',label);card.append(b)
     b.onclick=()=>{
      for(const other of card.querySelectorAll('button'))other.setAttribute('aria-pressed',other===b)
      if(p.demo==='sentinel')out.textContent=[demo.start,'Lobby · No detections at 10:25','Hallway · Person detected at 10:26'][i]
      else out.textContent=i===2?'Correct! Each number doubles.' :i===0?'Adding 2 works for the first pair. What takes 4 to 8?':'The last jump was 8. Look at how the jumps grow from 2 to 4 to 8.'
     }
    })
    card.append(out)
    }
    block.append(card,...copy)
   }
   if(p.link){const b=el('a',p.link.startsWith('https://github.com/')?'View source on GitHub':'Visit project','quiet');b.href=p.link;b.rel='noopener noreferrer';b.target='_blank';block.append(b)}
   dialog.showModal();dialog.scrollTop=0
 }
 $('.dismiss').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onclose=()=>opener?.focus({preventScroll:true})
 if($('#discuss'))$('#discuss').onclick=()=>{
   opener=null;dialog.close()
   if(form){const field=form.elements.details;if(!field.value)field.value='I’d like to discuss a project similar to '+list[current].title+'. '}
 }
}
