import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {handle} from './worker/api.mjs'
import {schema,seed} from './worker/content.mjs'
import {render} from './worker/render.mjs'
const engine=new DatabaseSync(':memory:')
for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())engine.exec(readFileSync('drizzle/'+file,'utf8'))
const db={prepare(sql){
 let args=[];const q=engine.prepare(sql)
 return {bind(...a){args=a;return this},async first(){return q.get(...args)},async all(){return {results:q.all(...args)}},async run(){return {meta:q.run(...args)}}}
},batch(qs){return Promise.all(qs.map(a=>a.run()))}}
const env={DB:db,PORTFOLIO_OWNER:'owner@example.org',BUCKET:new Map()},ctx={waitUntil:p=>p},pages={admin:'studio',login:'login',css:'css',js:'js'}
env.BUCKET.put=(k,b,meta)=>env.BUCKET.set(k,{body:b,...meta})
const site='https://local.example',id=()=>crypto.randomUUID(),user={'oai-authenticated-user-id':'owner-1','oai-authenticated-user-email':env.PORTFOLIO_OWNER}
function call(path,headers={},data=undefined){
 let req=new Request(site+path,{method:data?'POST':'GET',headers:{Origin:site,'content-type':'application/json','X-Portfolio':'1',...headers},body:data instanceof Uint8Array?data:JSON.stringify(data)})
 return handle(req,env,ctx,pages)
}
const state=async()=>await (await call('/admin/state',user)).json(),get=async()=>await (await call('/')).text(),contact={id:id(),name:'Example',email:'test@example.com',details:'Sample for automated test',type:'Website or web app',website:''}
assert(schema.safeParse(seed).success)
assert.equal(await (await call('/admin')).text(),'login')
for(let path of ['/admin/state','/admin/messages','/admin/save','/admin/revision?v=0','/admin/studio.js','/admin/studio.css','/admin/preview','/admin/message','/admin/upload']){
 for(const h of [{},{...user,'oai-authenticated-user-email':'visitor@example.org'}])assert.equal((await call(path,h)).status,403)
}
assert.equal(await(await call('/admin',user)).text(),'studio')
assert.equal((await call('/admin/state',{...user,'oai-authenticated-user-id':'other'})).status,403)
assert.equal((await call('/admin/save',{...user,Origin:'https://other.example'},{})).status,403)
assert.equal((await call('/admin/save',{...user,'X-Portfolio':''},{})).status,403)
assert.match((await call('/')).headers.get('content-security-policy'),/frame-ancestors 'none'/)
assert.equal((await call('/health')).status,200)
const packet={doc:structuredClone(seed),version:0,publish:false,id:id()}
packet.doc.sections[0].intro='PRIVATE <img src=x> & </script>'
const save=async p=>(await call('/admin/save',user,p)).status
assert.equal(await save(packet),200);assert.equal(await save(packet),200)
assert.equal(await save({...packet,id:id()}),409)
assert.equal((await state()).version,1)
assert(!(await get()).includes('PRIVATE'))
assert.equal(await save({...packet,version:1,publish:true,id:id()}),200)
assert((await get()).includes('PRIVATE &lt;img'))
packet.doc.sections[0].visible=false
assert.equal(await save({...packet,version:2,publish:true,id:id()}),200)
assert(!(await get()).includes('PRIVATE'))
const restore=await(await call('/admin/revision?v=0',user)).json()
assert.equal(await save({doc:restore,version:3,publish:true,id:id()}),200)
assert.equal(await get(),render(schema.parse(seed)));assert.deepEqual((await state()).doc,seed)
assert.equal(await save({...packet,doc:{...seed,github:'javascript:example'}}),400)
assert.equal((await call('/api/contact',{},contact)).status,200)
assert.equal((await call('/api/contact',{},contact)).status,200)
assert.equal((await call('/api/contact',{},{...contact,website:'invalid'})).status,400)
assert.equal((await call('/api/contact',{},{...contact,details:'a'.repeat(30000)})).status,413)
const messages=async()=>await(await call('/admin/messages',user)).json()
assert.equal((await messages()).length,1)
await call('/admin/message',user,{id:contact.id,state:'Replied'})
assert.equal((await messages())[0].state,'Replied')
await call('/admin/message',user,{id:contact.id,state:'Delete'})
assert.equal((await messages()).length,0)
for(let i=0;i<4;i++)assert.equal((await call('/api/contact',{},contact)).status,200)
assert.equal((await call('/api/contact',{},contact)).status,429)
assert.equal((await call('/admin/upload',{...user,'content-type':'image/png'},new Uint8Array(1024))).status,415)
const upload=await(await call('/admin/upload',{...user,'content-type':'image/png'},readFileSync('public/studio/0.png'))).json()
assert(upload.path)
assert.equal((await call(upload.path)).status,404)
assert.equal((await call(upload.path,user)).status,200)
restore.sections[0].image=upload.path
assert.equal(await save({doc:restore,version:4,publish:true,id:id()}),200)
assert.equal((await call(upload.path)).status,200)
for(const s of seed.sections){const html=render({...seed,sections:[s]});assert(html.includes('id="'+s.id+'"'))}
console.log('PASS migration, access, validation, CSRF, draft, publish, stale edits, replay, content restore, inquiries, filtering, throttling, private media, rendering')

