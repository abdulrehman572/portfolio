import {startLocal} from './run.mjs'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync,cpSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const work=mkdtempSync(join(tmpdir(),'rehman-test-')),dbPath=join(work,'primary')
let app,cookie=''
const get=(path,headers={})=>fetch(app.origin+path,{headers,redirect:'manual'})
const admin=async path=>(await get('/admin/'+path,{cookie})).json()
const post=(path,body,headers={})=>fetch(app.origin+path,{method:'POST',headers:{cookie,origin:app.origin,'content-type':'application/json','x-portfolio':'1',...headers},body:body instanceof Uint8Array?body:JSON.stringify(body),redirect:'manual'})
async function login(){
 const r=await fetch(app.origin+'/local-login',{method:'POST',headers:{origin:app.origin},body:new URLSearchParams({code:app.pass}),redirect:'manual'})
 assert.equal(r.status,303);cookie=r.headers.get('set-cookie').split(';')[0]
}
try{
 app=await startLocal(0,dbPath)
 assert.equal((await get('/health')).status,200)
 assert.equal((await get('/admin/messages')).status,403)
 assert.equal((await get('/admin/state',{'oai-authenticated-user-id':'offline-owner','oai-authenticated-user-email':'owner@local.invalid'})).status,403)
 assert.equal((await get('/worker/api.mjs')).status,404)
 assert.equal((await get('/.local-data/portfolio.sqlite')).status,404)
 assert.equal((await post('/local-login',{})).status,401)
 const markup=await(await get('/')).text()
 for(const key of ['top','story','work','expertise','about','contact'])assert(markup.includes('id="'+key+'"'))
 for(const path of ['/portfolio.css','/studio/studio.png','/scene.mjs','/portfolio.mjs','/projects.mjs','/type/sans.woff','/abdul-cinematic.png'])assert.equal((await get(path)).status,200)
 const head=await fetch(app.origin,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'')
 await login()
 assert.match(await(await get('/admin',{cookie})).text(),/Portfolio studio/)
 const state=await admin('state'),doc=state.doc,id=()=>crypto.randomUUID()
 assert.equal(state.version,0)
 const save=(version,publish=false)=>post('/admin/save',{doc,id:id(),version,publish})
 for(const layout of ['Cards','Swipe','Text','FAQ','Feature']){
  doc.sections.push({id:'block-'+id(),visible:true,menu:true,nav:layout,title:layout+' story',layout,intro:'Test',items:[{title:'first',link:'',label:'',text:'test',image:''}]})
 }
 doc.sections[0].intro='Draft only'
 const bad=structuredClone(doc);bad.sections[0].link='data:text/plain,example'
 assert.equal((await post('/admin/save',{doc:bad,id:id(),version:0,publish:true})).status,400)
 const image=await post('/admin/upload',readFileSync(new URL('../public/studio/0.png',import.meta.url)),{'content-type':'image/png'})
 const path=(await image.json()).path;assert.ok(path)
 doc.sections[0].image=path
 const preview=await(await post('/admin/preview',{doc,id:id(),version:0,publish:false})).json()
 assert(preview.html.includes('Swipe <em>story')&&preview.html.includes('FAQ <em>story'))
 assert.equal((await get(path)).status,404)
 const saves=await Promise.all([save(0),save(0)])
 assert.deepEqual(saves.map(x=>x.status).sort(),[200,409])
 assert(!(await(await get('/')).text()).includes('Draft only'))
 doc.sections[0].intro='New published version'
 assert.equal((await save(1,true)).status,200)
 assert((await(await get('/')).text()).includes('New published version'))
 assert.equal((await get(path)).status,200)
 const inquiry={id:id(),website:'',name:'Local example',email:'local@example.org',type:'Website or web app',details:'Please create a checkout.'}
 assert.equal((await post('/api/contact',inquiry,{origin:'https://other.invalid'})).status,403)
 assert.equal((await post('/api/contact',{...inquiry,website:'spam'})).status,400)
 assert.equal((await post('/api/contact',inquiry)).status,200)
 assert.equal((await post('/api/contact',inquiry)).status,200)
 assert.equal((await admin('messages')).length,1)
 assert.equal((await get('/signout-with-chatgpt',{cookie})).status,303)
 assert.equal((await get('/admin/state',{cookie})).status,403)
 await app.close();app=null
 const sql=new DatabaseSync(join(dbPath,'portfolio.sqlite'))
 assert.equal(sql.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
 assert.throws(()=>sql.exec("INSERT INTO owner_lock VALUES(2,'other')"))
 assert.throws(()=>sql.exec("UPDATE inquiries SET state='Bad'"))
 assert.throws(()=>sql.exec("UPDATE editions SET published=2"))
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM editions').get().n,2)
 sql.close()
 const restored=join(work,'restore')
 cpSync(dbPath,restored,{recursive:true})
 app=await startLocal(0,restored)
 assert.equal((await get('/admin/state',{cookie})).status,403)
 await login()
 assert.equal((await admin('state')).live,2)
 assert.equal((await admin('messages'))[0].name,'Local example')
 assert.equal((await get(path)).status,200)
 assert((await(await get('/')).text()).includes('New published version'))
 console.log('PASS local HTTP, private login, origin checks, assets, five section types, concurrent writes, media, contact, logout, data constraints, integrity and cold restore.')
}finally{if(app)await app.close();rmSync(work,{recursive:true,force:true})}
