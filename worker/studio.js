const $=q=>document.querySelector(q),main=$('#content'),nav=$('nav'),frame=$('iframe'),status=$('#saving');
let doc,historyRows,version,live,current='top',dirty=false,busy=false,size=matchMedia('(max-width:680px)').matches?'phone':'desktop',timer,serial=0,undo=[],redo=[],messagePage=0
const labels={top:'Hero',work:'Selected work',expertise:'Expertise',story:'Process',about:'About',contact:'Contact'}
const names={brand:'Brand name',subbrand:'Brand subtitle',title:'Heading',github:'Profile URL',description:'Search description',footer:'Copyright credit',back:'Back to top label',nav:'Navigation label',menu:'Show in navigation',visible:'Show section',first:'First line of name',last:'Second line of name',role:'Professional title',specialties:'Rotating specialties',intro:'Introduction',status:'Availability text',cta:'Main button',secondary:'Profile button',location:'Location',models:'Show interactive 3D models',orbits:'Show orbit trails',typing:'Animate specialties',alt:'Image description',scrollLabel:'Scroll prompt',more:'Profile link label',button:'Project button',discuss:'Inquiry button',tech:'Built with',result:'What to try or outcome',desc:'Case study',demo:'Interactive demo',tools:'Tools & technologies',caption:'Section label',bio:'Biography',topics:'Inquiry types',submit:'Send button',success:'Confirmation message',nameLabel:'Name field label',emailLabel:'Email field label',topicLabel:'Service field label',detailsLabel:'Details field label',form:'Accept inquiries',link:'Destination',label:'Link label',image:'Image',text:'Body text',animation:'Motion style',font:'Display font',layout:'Layout',spacing:'Section spacing'}
const tips={topics:'Separate choices with commas. Up to 12.',specialties:'Separate titles with commas. Keep each under 14 characters for phones.',link:'Use https:// or a section ID such as #work or #contact.',image:'JPEG, PNG or WebP. Images are resized before upload.',location:'The local clock uses Pakistan time.',models:'Each model links to the skill with the matching icon.',typing:'The first specialty stays visible when typing is off.',status:'Leave empty to hide this line.',result:'Include only results you can document.'}
const selections={theme:['Cobalt','Arctic','Violet','Mint'],font:['Manrope','Inter'],spacing:['Airy','Compact'],animation:['Cinematic','Gentle','Still'],icon:['Code','Stack','Vision'],demo:['custom','pos','sentinel','logic'],layout:['Feature','Cards','Swipe','FAQ','Text']}
const buttonNames={pos:'Retail checkout',sentinel:'Camera events',logic:'Pattern puzzle',custom:'Image or title'}
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n}
const group=(...children)=>{const n=el('div','','group');n.append(...children);return n}
function button(txt,fn,cls){const b=el('button',txt,cls);b.type='button';b.onclick=async()=>{try{await fn()}catch(e){notify(e.message)}};return b}
function row(...nodes){let n=el('div','','row');n.append(...nodes);return n}
function link(s,url){let a=el('a',s);a.href=url;return a}
function notify(msg){const t=$('#toast');clearTimeout(t.timer);t.hidden=false;t.textContent=msg;t.timer=setTimeout(()=>t.hidden=true,5300)}
const ask=(q,h,yes)=>new Promise(resolve=>{const d=$('dialog');$('#question').textContent=q;$('#hint').textContent=h;$('#yes').textContent=yes;d.returnValue='cancel';d.onclose=()=>resolve(d.returnValue==='ok');d.showModal()})
async function api(path,value){
 const options=value?{method:'POST',headers:{'Content-Type':value instanceof Blob?value.type:'application/json','X-Portfolio':'1'},body:value instanceof Blob?value:JSON.stringify(value)}:{}
 for(let i=0;i<2;i++){
  let res
  try{res=await fetch('/admin/'+path,{...options,cache:'no-store',signal:AbortSignal.timeout(15000)})}
  catch{if(i===0&&path!=='upload'){await new Promise(r=>setTimeout(r,450));continue}throw Error('Connection lost. Keep this tab open and retry.')}
  if(res.status===403)throw Error('Owner sign-in required. Open /admin in another tab to sign in again.')
  let info=await res.json().catch(()=>({error:'Unable to read the response. Please sign in again.'}))
  if(!res.ok||info.error)throw Error(info.error||'Unable to complete this action.')
  return info
 }
}
function buttons(){
 status.textContent=busy?'Saving…':dirty?'Unsaved':live===version?'Live · v'+live:'Draft · v'+version
 $('#save').disabled=busy||!dirty;$('#publish').disabled=busy||(!dirty&&version===live)
}
function checkpoint(){undo.push(structuredClone(doc));if(undo.length>40)undo.shift();redo=[]}
function change(refresh=true){dirty=true;buttons();if(refresh)paint();queue()}
function replaceDoc(next){checkpoint();doc=next;current='top';change()}
function historyMove(from,to){if(!from.length)return;to.push(doc);doc=from.pop();if(!doc.sections.some(x=>x.id===current))current='top';change()}
function packet(publish=false){return {doc,version,publish,id:crypto.randomUUID()}}
async function save(publish){
 if(busy)return
 if(publish&&!await ask('Publish this edition?','Visitors will see your current changes, including newly visible sections and images. The previous edition stays in History.','Publish'))return
 busy=true;buttons();const snap=JSON.stringify(doc)
 try{
  const r=await api('save',packet(publish));version=r.version;if(publish)live=version
  dirty=JSON.stringify(doc)!==snap
  historyRows.unshift({revision:version,stamp:r.stamp,published:publish})
  notify(publish?'Your changes are live.':'Draft saved privately.');if(current==='history')paint()
 }catch(e){notify(e.message)}finally{busy=false;buttons()}
}
$('#save').onclick=()=>save(false);$('#publish').onclick=()=>save(true)
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
function fit(){
 const box=$('.stage'),w=box.clientWidth,h=box.clientHeight
 if(!w||!h)return
 const width=size==='phone'?390:Math.max(1100,w),scale=Math.min(1,w/width)
 frame.style.width=width+'px';frame.style.height=Math.min(size==='phone'?930:970,h/scale)+'px'
 frame.style.transform='scale('+scale+') translateX(-50%)'
}
document.querySelectorAll('[data-size]').forEach(n=>n.classList.toggle('active',n.dataset.size===size))
new ResizeObserver(fit).observe($('.stage'))
function focusPreview(){
 const root=frame.contentDocument
 if(!root)return
 const section=root.getElementById(current)
 if(section){frame.contentWindow.scrollTo({top:section.getBoundingClientRect().top+frame.contentWindow.scrollY-(current==='story'?0:78),behavior:'instant'})}
}
frame.onload=()=>{fit();focusPreview()}
function queue(){
 clearTimeout(timer);const n=++serial
 timer=setTimeout(async()=>{
 try{const data=await api('preview',packet());if(n===serial){frame.srcdoc=data.html;$('#feedback').textContent=''}}
 catch(e){if(n===serial)$('#feedback').textContent=e.message}
 },440)
}
function expand(){document.body.classList.toggle('expanded');$('#expand').textContent=document.body.classList.contains('expanded')?'Close':'Expand';fit();focusPreview()}
$('#wide').onclick=$('#expand').onclick=expand
$('#sections').onclick=()=>document.body.classList.toggle('show')
document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{size=b.dataset.size;document.querySelectorAll('[data-size]').forEach(n=>n.classList.toggle('active',n===b));fit();focusPreview()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog').open){if(document.body.classList.contains('expanded'))expand();document.body.classList.remove('show')}if((e.metaKey||e.ctrlKey)&&e.key==='s'){e.preventDefault();if(dirty)save(false)}})
function inputFor(obj,k){
 const label=el('label',names[k]||k[0].toUpperCase()+k.slice(1))
 if(obj===doc&&k==='title')label.textContent='Browser tab title'
 if(k==='label'&&obj.label&&'title'in obj&&Object.keys(obj).length===3)label.textContent='Step button'
 const isCheck=typeof obj[k]==='boolean',choice=selections[k],area=['text','bio','intro','result','desc','description','success'].includes(k)
 const field=el(choice?'select':area?'textarea':'input')
 if(choice)choice.forEach(s=>field.add(new Option(buttonNames[s]||s,s)))
 if(isCheck){label.className='switch';field.type='checkbox';field.checked=obj[k]}
 else{
  const length={brand:16,subbrand:16,description:250,github:500,footer:120,back:40,nav:20,first:18,last:23,role:35,specialties:120,alt:120,link:500,secondary:30,location:45,scrollLabel:30,more:40,button:35,discuss:50,category:55,desc:1600,tech:200,result:550,tools:100,bio:1300,topics:350,submit:40,success:220,nameLabel:40,emailLabel:40,topicLabel:50,detailsLabel:55,placeholder:180,
   status:obj.id==='contact'?65:55,cta:obj.id==='top'?34:42,caption:obj.id==='story'?45:50,
   intro:'category'in obj?260:obj.id==='top'?290:660,text:'tools'in obj?550:obj.id==='contact'?400:obj.id==='about'?1200:'link'in obj?1400:240,
   title:obj===doc?110:'category'in obj?60:'tools'in obj?55:obj.id==='expertise'?80:obj.id==='work'||'label'in obj&&'link'in obj?90:'label'in obj?42:85,
   label:'tools'in obj?48:'link'in obj?55:16}[k]
  if(length&&!choice){field.maxLength=length;field.title='Up to '+length+' characters'}
  field.value=obj[k];if(area)field.rows=Math.min(11,Math.max(3,Math.ceil(obj[k].length/33)))}
 let first=true
 field.oninput=()=>{
  if(first){checkpoint();first=false}
  obj[k]=isCheck?field.checked:field.value
  if(k==='title'&&field.closest('details'))field.closest('details').querySelector('summary').textContent=field.value||'Untitled'
  change(false)
 }
 field.onblur=()=>{first=true;if(k==='nav')drawNav()}
 label.append(field);if(tips[k]&&!isCheck)label.append(el('small',tips[k]))
 return label
}
function picker(obj){
 const wrap=el('div','','upload'),file=el('input'),img=el('img')
 file.type='file';file.accept='image/jpeg,image/png,image/webp';file.hidden=true
 const update=()=>{img.hidden=!obj.image;if(obj.image)img.src=obj.image}
 update()
 const upload=button('Upload image',()=>file.click())
 file.onchange=async()=>{
  const f=file.files?.[0];if(!f)return
  upload.disabled=true;upload.textContent='Uploading…'
  try{
   if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>12582912)throw Error('Choose a JPEG, PNG or WebP under 12 MB.')
   const bitmap=await createImageBitmap(f),ratio=Math.min(1,1800/Math.max(bitmap.width,bitmap.height)),canvas=el('canvas')
   canvas.width=Math.max(1,Math.floor(bitmap.width*ratio));canvas.height=Math.max(1,Math.floor(bitmap.height*ratio))
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
   const b=await new Promise(r=>canvas.toBlob(r,'image/webp',.9));if(!b||b.size>3145728)throw Error('Try a smaller image under 3 MB.')
   const r=await api('upload',b);checkpoint();obj.image=r.path;update();change(false)
  }catch(e){notify(e.message)}finally{upload.disabled=false;upload.textContent='Upload image';file.value=''}
 }
 const original=obj.id==='top'?'/abdul-cinematic.png':obj.id==='about'?'/abdul-rehman.webp':''
 wrap.append(el('label','Image'),img,row(upload,button(original?'Original':'Remove',()=>{checkpoint();obj.image=original;update();change(false)})),file,el('small',tips.image))
 return wrap
}
function fields(obj,root,skip=[]){
 for(const k of Object.keys(obj)){
  if(skip.includes(k)||k==='id'||Array.isArray(obj[k]))continue
  root.append(k==='image'?picker(obj):inputFor(obj,k))
 }
}
function moves(arr,i,canRemove=true){
 const swap=n=>{checkpoint();[arr[i],arr[n]]=[arr[n],arr[i]];change()}
 const a=button('Earlier',()=>swap(i-1)),b=button('Later',()=>swap(i+1));a.disabled=i===0;b.disabled=i===arr.length-1
 const r=row(a,b)
 if(canRemove&&arr.length>1)r.append(button('Remove',async()=>{if(await ask('Remove this item?','This only changes the working draft.','Remove')){checkpoint();arr.splice(i,1);change()}},'danger'))
 return r
}
const emptyItem=()=>({title:'New item',text:'Add your description here.',image:'',label:'',link:''})
const templates={items:emptyItem,projects:()=>({title:'New project',category:'Software',intro:'Add a short introduction.',desc:'Describe the challenge and your approach.',tech:'Tools used',result:'',demo:'custom',image:'',link:''}),skills:()=>({title:'New service',tools:'Tools',text:'Describe the service.',icon:'Code',label:'Get in touch',link:'#contact'})}
function collection(s,k){
 const list=s[k],name=({projects:'Project',skills:'Service',steps:'Step',items:'Item'})[k]
 const line=el('div','','line');line.append(el('h3',name+'s'))
 if(k!=='steps')line.append(button('Add '+name.toLowerCase(),()=>{
 if(list.length>=({projects:25,items:16,skills:15})[k])return notify('This list is full.')
 checkpoint();list.push(templates[k]());change()
 const last=main.querySelector('details:last-of-type');last.open=true;last.scrollIntoView({block:'center'})
 }))
 main.append(line)
 list.forEach((item,i)=>{
 const det=el('details'),f=el('div','','fields')
 det.append(el('summary',item.title),f)
 f.append(moves(list,i,k!=='steps'));fields(item,f);main.append(det)
 })
}
function go(k){current=k;document.body.classList.remove('show');paint();window.scrollTo(0,0);focusPreview()}
function drawNav(){
 nav.replaceChildren()
 const entry=(k,title,tag='')=>{const b=button(title,()=>go(k),current===k?'active':'');if(tag)b.append(el('span',tag,'small'));nav.append(b)}
 nav.append(el('div','Workspace','label'))
 entry('inbox','Inbox');entry('history','History');entry('security','Security plan')
 nav.append(el('div','Website','label'));entry('settings','Brand & style')
 doc.sections.forEach(s=>entry(s.id,labels[s.id]||s.nav,s.visible?'':'Hidden'))
 nav.append(button('+ Add section',()=>go('new'),'new'))
}
function heading(label,title,help){const h=el('div');h.append(el('div',label,'kicker'),el('h1',title));if(help)h.append(el('p',help));main.append(h)}
function addSection(layout){
 if(doc.sections.length>=24)return notify('Up to 24 sections are supported.')
 const id='block-'+crypto.randomUUID(),at=doc.sections.findIndex(s=>s.id==='contact')
 checkpoint();doc.sections.splice(at,0,{id,layout,nav:layout,visible:true,menu:false,title:'New section',intro:'',items:[emptyItem(),...(layout==='Swipe'?[{...emptyItem(),title:'Next item'}]:[])]});go(id);change(false)
}
function paint(){
 drawNav();main.replaceChildren();main.removeAttribute('aria-busy')
 const s=doc.sections.find(x=>x.id===current)
 if(s){
  heading('Page editor',labels[s.id]||s.nav)
  main.append(row(button('Undo',()=>historyMove(undo,redo)),button('Redo',()=>historyMove(redo,undo))))
  const opts=group(inputFor(s,'visible'),inputFor(s,'menu'),inputFor(s,'nav'),moves(doc.sections,doc.sections.indexOf(s),false),el('small','Section link  #'+s.id))
  if(!labels[s.id])opts.append(button('Delete section',async()=>{if(await ask('Delete section?',s.title,'Delete')){checkpoint();doc.sections.splice(doc.sections.indexOf(s),1);current='top';change()}},'danger'))
  main.append(opts)
  fields(s,main,['visible','menu','nav'])
  for(const k of ['projects','skills','steps','items'])if(s[k])collection(s,k)
 }else if(current==='new'){
  heading('Page editor','Add section','New sections start above Contact. You can move them and include them in the navigation.')
  for(const [type,info] of Object.entries({Feature:'Large images beside a story or case study.',Swipe:'A horizontal gallery with touch and button controls.',Cards:'A grid for services, achievements or testimonials.',FAQ:'Expandable questions and answers.',Text:'An article or announcement with optional links.'})){
    main.append(group(el('h3',type),el('p',info),button('Add '+type,()=>addSection(type))))
  }
 }else if(current==='settings'){
  heading('Website','Brand & style','Style presets preserve your portrait and the original 3D materials.');fields(doc,main)
 }else if(current==='inbox')inbox()
 else if(current==='history')versions()
 else if(current==='security')security()
}

const date=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
function versions(){
 heading('Private archive','History','Restore an edition into the editor, check the preview and publish when ready. Exports reference this site’s images and exclude inbox messages.')
 const file=el('input');file.type='file';file.accept='.json';file.hidden=true
 const load=async next=>{if(await ask('Load into the editor?','The live portfolio will stay as it is until you publish.','Load'))replaceDoc(next)}
 file.onchange=async()=>{
  try{const f=file.files[0];if(!f||f.size>175000)throw Error('Choose an export under 175 KB.')
   const data=JSON.parse(await f.text());const clean=await api('validate',{...packet(),doc:data});await load(clean.doc)
  }catch(e){notify(e.message)}finally{file.value=''}
 }
 main.append(row(button('Export content',()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(doc)],{type:'application/json'})),a=link('',url)
  a.download='rehman-content-v'+version+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }),button('Import content',()=>file.click()),file))
 const list=historyRows.slice(0,40)
 if(live&&!list.some(v=>v.revision===live))list.push({published:1,revision:live})
 for(const r of [...list,{revision:0,published:1}]){
 const ttl=r.revision?'Version '+r.revision:'Original design'
 main.append(group(el('h3',ttl+(r.revision===live?' · Live':'')),el('p',r.stamp?date(r.stamp)+(r.published?' · Published':' · Draft'):'Starting content'),button('Restore to editor',async()=>load(await api('revision?v='+r.revision)))))
 }
}
async function inbox(){
 heading('Private messages','Inbox','Inquiries are visible for 90 days. Reply opens your email app. You can delete messages earlier.')
 const refresh=button('Refresh',()=>paint())
 const q=el('input');q.type='search';q.placeholder='Search this page';q.setAttribute('aria-label','Search messages')
 main.append(row(refresh),q)
 const list=el('div','','messages');main.append(list)
 try{
 const messages=await api('messages?offset='+messagePage*100)
 if(!messages.length)list.append(group(el('h3','No messages here'),el('p','New project inquiries from the portfolio will appear here.')))
 for(const x of messages){
 const state=el('select');state.setAttribute('aria-label','Message status')
 for(const s of ['New','Read','Replied','Archived'])state.add(new Option(s,s))
 state.value=x.state
 state.onchange=async()=>{state.disabled=true;try{await api('message',{id:x.id,state:state.value});x.state=state.value;notify('Status saved.')}catch(e){state.value=x.state;notify(e.message)}finally{state.disabled=false}}
 const remove=button('Delete',async()=>{if(await ask('Delete this message?','It will be removed from the inbox permanently.','Delete')){await api('message',{id:x.id,state:'Delete'});paint()}},'danger')
 const card=group(el('small',date(x.stamp)+' · '+x.topic),el('h3',x.name),el('p',x.email),el('p',x.message,'message'),state,row(link('Reply by email','mailto:'+encodeURIComponent(x.email).replace('%40','@')+'?subject='+encodeURIComponent(x.topic)),remove))
 list.append(card)
 }
 q.oninput=()=>{for(const n of list.children)n.hidden=!n.textContent.toLowerCase().includes(q.value.toLowerCase())}
 if(messagePage)list.append(button('Newer',()=>{messagePage--;paint()}))
 if(messages.length===100)list.append(button('Older',()=>{messagePage++;paint()}))
 }catch(e){list.append(el('p',e.message))}
}
function security(){
 heading('Operations','Security plan','Coverage for all 45 checks. Host settings and independent testing need separate verification.')
 for(const [title,lines] of plan){
  const section=el('details');section.append(el('summary',title));const list=el('div','','fields')
  for(const text of lines)list.append(el('p',text))
  section.append(list);main.append(section)
 }
 const health=button('Check database',async()=>{const r=await fetch('/health',{cache:'no-store'});notify(r.ok?'Database reachable.':'Health check failed.')})
 main.append(health)
}
const plan=[
['Browser protection',[
'1 · HTTPS — Use the hosted HTTPS domain. TLS policy belongs to the host.',
'2 · HSTS — The application requests one year of HTTPS enforcement. Verify edge delivery after domain changes.',
'3 · Content policy — Same-origin scripts and requests. Inline styles support animations. Embedded objects are blocked.',
'4 · XSS — Encode HTML, escape embedded data and use text-only editing.',
'5 · CSRF — Writes require this site’s origin, a custom request header and the expected content type.',
'6 · Framing — Application pages deny third-party framing. The editor creates a local preview document.',
'7 · Cookies — Sign-in cookies are platform managed. Verify Secure, HttpOnly and SameSite with the host.',
'8 · Dependencies — Versions are locked. Schedule advisory scans and review updates before each release.'
]],
['Identity and access',[
'9 · Authentication — Sign in with ChatGPT.',
'10 · Authorization — The server matches the owner email and locks access to the first matching site-specific account ID.',
'11 · Passwords — No local passwords or password hashes. Authentication is delegated.',
'12 · MFA — Enable multi-factor authentication on your ChatGPT account. The studio cannot enforce it.',
'13 · Sessions — Sign out from the sidebar. Session expiry and token rotation are managed by the provider.',
'14 · Least privilege — Only the owner can read drafts, messages and history or change content.'
]],
['Server and API',[
'15 · Validation — Server schemas bound record types, lengths and counts.',
'16 · Output — Render saved copy and messages as text.',
'17 · Queries — Database values use parameter binding.',
'18 · Limits — Six contact attempts per network address per 15-minute window. Shared networks can share the limit.',
'19 · CORS — Same-origin access only. No cross-origin grants.',
'20 · SSRF — The server does not retrieve visitor-supplied links.',
'21 · Images — Owner-only uploads are resized in the editor, checked for type, signature and size on the server and assigned random names. No malware scanner.',
'22 · Secrets — Owner configuration is stored as a hosting secret.',
'23 · Errors — Visitors receive safe errors without stack traces.',
'24 · Request limits — Size bounds and timed body reads. Hosting controls execution limits.',
'25 · Spam — A hidden field and throttling reduce basic spam. Add a managed challenge if abuse rises.'
]],
['Storage and recovery',[
'26 · Constraints — Unique edit IDs, primary keys, required fields and allowed status values. Records are self-contained.',
'27 · Atomic writes — Saving publishes or drafts a complete document in one database statement.',
'28 · Concurrent edits — Stale version numbers are rejected. Export unsaved changes before reloading.',
'29 · Repeated requests — Stable submission and edit IDs prevent duplicate writes on retries.',
'30 · At-rest encryption — Confirm the platform’s data and backup encryption terms before accepting sensitive data.',
'31 · Database access — Only the server receives database and object-storage bindings.',
'32 · Backups — Use History for content rollback. Export content before major changes. Arrange separate database and image backups, verify available recovery windows and rehearse full restores quarterly.',
'33 · Migrations — Apply versioned, additive schema changes and test them locally before deployment.'
]],
['Reliability and privacy',[
'34 · Logging — App events contain revision numbers and generic error types. No inquiry text in application logs.',
'35 · Alerts — Connect external uptime checks and owner alerts for failures and unusual message volume.',
'36 · Health — /health checks database availability. It does not verify email or image storage.',
'37 · Retries — The editor retries a lost connection once for safe requests. The contact form keeps its request ID for manual retries.',
'38 · Caching — Static assets use the hosting network. Sensitive responses and rendered content use no-store.',
'39 · DDoS — Review the host’s edge protections and escalation procedure.',
'40 · Firewall — Confirm available WAF controls with the host. Custom rules have not been provisioned.',
'41 · Testing — Run the included functional tests before changes. Repeat mobile, owner and visitor checks.',
'42 · Releases — Use Sites versions for code rollback and History for content. Automated CI remains to be connected.',
'43 · Failover — Hosting manages availability. Define recovery targets and test failover before committing to an uptime guarantee.',
'44 · Assurance — Arrange an independent authorized security assessment before accepting sensitive work.',
'45 · Data minimization — Only inquiry fields, time, status and ID are stored. Messages disappear after 90 days and are purged on subsequent activity. Image uploads remain in storage for revision recovery.'
]]]
async function boot(){try{
 const state=await api('state');doc=state.doc;version=state.version;live=state.live;historyRows=state.history
 paint();buttons();queue()
}catch(e){main.replaceChildren(el('h2','Studio unavailable'),el('p',e.message),link('Sign in again','/api/auth/signin/google?callbackUrl=%2Fadmin'))}}
boot()
const studioHeader=document.querySelector('header')
new ResizeObserver(()=>document.documentElement.style.setProperty('--header-height',studioHeader.offsetHeight+'px')).observe(studioHeader)
