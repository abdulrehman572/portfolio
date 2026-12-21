
import {seed,schema,options,publishedView} from './content.mjs'
import {render} from './render.mjs'
import {z} from 'zod'

const uuid=z.string().uuid();

const valid=z.object({
 id:uuid,
 website:z.literal(''),
 name:z.string().trim().min(1).max(100),
 email:z.string().trim().email().max(254),
 type:z.string().trim().min(1).max(350),
 details:z.string().trim().min(1).max(4000)
})

const action=z.object({
 id:uuid,
 version:z.number().int().nonnegative(),
 publish:z.boolean(),
 doc:schema
})

const status=z.object({
 id:uuid,
 state:z.enum(['New','Read','Replied','Archived','Delete'])
})

const hours=3600000

const headers={
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'X-Frame-Options':'DENY',
 'Cache-Control':'private, no-store',
 'Cross-Origin-Resource-Policy':'same-origin',
 'Strict-Transport-Security':'max-age=31536000',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
 'Content-Security-Policy':"default-src 'self'; base-uri 'none'; object-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; frame-ancestors 'none'; frame-src 'self' about:; form-action 'self'; connect-src 'self'"
}

function reply(body,type='application/json',code=200,extra={}){
 return new Response(
  type==='application/json'?JSON.stringify(body):body,
  {
   status:code,
   headers:{
    ...headers,
    'Content-Type':type,
    ...extra
   }
  }
 )
}

function fail(code,message){
 return reply({error:message},'application/json',code)
}

const invalid=()=>fail(400,'Check the fields and try again.')

const page=(html,more={})=>
 reply(html,'text/html; charset=utf-8',200,more)

async function body(r,max){
 if(+r.headers.get('content-length')>max)throw 413

 const reader=r.body?.getReader()
 if(!reader)throw 400

 const chunks=[]
 let size=0
 let expired=false

 const timeout=setTimeout(()=>{
  expired=true
  reader.cancel().catch(()=>{})
 },10000)

 try{
  for(;;){
   const {done,value}=await reader.read()
   if(done)break

   if((size+=value.length)>max){
    reader.cancel().catch(()=>{})
    throw 413
   }

   chunks.push(value)
  }
 }finally{
  clearTimeout(timeout)
 }

 if(expired)throw 408

 const block=new Uint8Array(size)
 let offset=0

 for(const chunk of chunks){
  block.set(chunk,offset)
  offset+=chunk.length
 }

 return block
}

async function json(r,n){
 if(r.headers.get('content-type')?.split(';')[0]!=='application/json'){
  throw 415
 }

 const b=await body(r,n)

 try{
  return JSON.parse(new TextDecoder().decode(b))
 }catch{
  throw 400
 }
}

const parse=r=>r?JSON.parse(r.document):seed

const latest=async(db,live)=>
 db.prepare(
  'SELECT * FROM editions '+
  (live?'WHERE published=1 ':'')+
  'ORDER BY revision DESC LIMIT 1'
 ).first()

async function owner(r,env){
 const email=r.headers.get('oai-authenticated-user-email')
 const sub=r.headers.get('oai-authenticated-user-id')

 if(
  !sub||
  !email||
  !env.PORTFOLIO_OWNER||
  email.toLowerCase()!==env.PORTFOLIO_OWNER.toLowerCase()
 ){
  return false
 }

 const db=env.DB

 let lock=await db.prepare(
  'SELECT subject FROM owner_lock WHERE id=1'
 ).first()

 if(!lock){
  await db.prepare(
   'INSERT OR IGNORE INTO owner_lock(id,subject) VALUES(1,?)'
  ).bind(sub).run()

  lock=await db.prepare(
   'SELECT subject FROM owner_lock WHERE id=1'
  ).first()
 }

 return lock?.subject===sub
}

// FIXED: PostgreSQL-compatible rate limiting

async function limit(r,env,scope,max,now){
 const bucket=Math.floor(now/900000)

 const addr=r.headers.get('CF-Connecting-IP')||'shared'

 const input=new TextEncoder().encode(
  [env.PORTFOLIO_OWNER,bucket,scope,addr].join('|')
 )

 const key=Array.from(
  new Uint8Array(
   await crypto.subtle.digest('SHA-256',input)
  )
 ).join('.')

 const row=await env.DB.prepare(`
  INSERT INTO limits(key,n,expiry)
  VALUES(?,1,?)
  ON CONFLICT(key)
  DO UPDATE SET n=limits.n+1
  RETURNING n
 `).bind(key,now+hours).first()

 return row.n<=max
}

function validImage(b,t){
 const v=new DataView(b.buffer)

 if(b.length<32)return false

 if(t==='image/png'){
  return (
   v.getUint32(0)===0x89504e47&&
   v.getUint32(4)===0x0d0a1a0a&&
   v.getUint32(12)===0x49484452&&
   v.getUint32(16)<=4096&&
   v.getUint32(20)<=4096&&
   v.getUint32(b.length-8)===0x49454e44
  )
 }

 if(t==='image/webp'){
  return (
   v.getUint32(0)===0x52494646&&
   v.getUint32(4,true)===b.length-8&&
   v.getUint32(8)===0x57454250&&
   [0x56503820,0x5650384c,0x56503858]
    .includes(v.getUint32(12))
  )
 }

 return false
}

const badLimit=()=>fail(
 429,
 'Please wait 15 minutes before trying again.'
)

async function service(r,env,ctx,assets){

 const url=new URL(r.url)
 const path=url.pathname.replace(/\/+$/,'')||'/'
 const get=r.method==='GET'
 const db=env.DB
 const now=Date.now()

 // Request method validation

 if(!get&&r.method!=='POST'){
  return fail(405,'Method unavailable.')
 }

 // Request origin protection

 if(
  !get&&(
   r.headers.get('Origin')!==url.origin||
   r.headers.get('X-Portfolio')!=='1'||
   (
    r.headers.has('Sec-Fetch-Site')&&
    r.headers.get('Sec-Fetch-Site')!=='same-origin'
   )
  )
 ){
  return fail(403,'Request denied.')
 }

 // Database maintenance

 const cleanup=()=>ctx.waitUntil(
  db.batch([
   db.prepare(
    'DELETE FROM limits WHERE expiry<?'
   ).bind(now),

   db.prepare(
    'DELETE FROM inquiries WHERE stamp<?'
   ).bind(now-90*24*hours)

  ]).catch(()=>{
   console.warn('Maintenance delayed')
  })
 )

 // Public portfolio homepage

 if(get&&(path==='/'||path==='/index.html')){

  let doc

  try{
   doc=parse(await latest(db,true))
  }catch{
   console.error('Portfolio storage unavailable')

   return fail(
    503,
    'Temporarily unavailable. Please try again.'
   )
  }

  if(Math.random()<.02)cleanup()

  return page(render(doc))
 }

 // Database health check

 if(get&&path==='/health'){

  await db.prepare(
   'SELECT revision FROM editions LIMIT 1'
  ).first()

  return reply({ok:true})
 }

 // Media files

 if(
  get&&
  path.startsWith('/media/')&&
  uuid.safeParse(path.slice(7)).success
 ){

  const doc=publishedView(
   parse(await latest(db,true))
  )

  const shared=doc.sections.some(
   s=>s.image===path||
   [
    ...(s.items||[]),
    ...(s.projects||[])
   ].some(x=>x.image===path)
  )

  if(shared||await owner(r,env)){

   const f=await env.BUCKET.get(path.slice(7))

   if(f){
    return reply(
     f.body,
     f.httpMetadata.contentType,
     200,
     {
      'Content-Security-Policy':
       "default-src 'none'; sandbox; frame-ancestors 'none'"
     }
    )
   }
  }
 }

 // Public contact form

 if(!get&&path==='/api/contact'){

  const v=valid.safeParse(await json(r,20000))

  if(!v.success)return invalid()

  if(!await limit(r,env,'contact',6,now)){
   return badLimit()
  }

  const x=v.data

  const c=parse(
   await latest(db,true)
  ).sections.find(
   s=>s.id==='contact'&&s.visible&&s.form
  )

  if(!c||!options(c.topics).includes(x.type)){
   return invalid()
  }

  await db.prepare(`
   INSERT INTO inquiries(
    id,stamp,name,email,topic,message
   )
   VALUES(?,?,?,?,?,?)
   ON CONFLICT(id) DO NOTHING
  `).bind(
   x.id,
   now,
   x.name,
   x.email,
   x.type,
   x.details
  ).run()

  cleanup()

  return reply({ok:true})
 }

 // Admin dashboard

 if(path==='/admin'||path.startsWith('/admin/')){

  // Verify administrator identity

  if(!(await owner(r,env))){

   if(
    get&&
    path==='/admin'&&
    !r.headers.get('oai-authenticated-user-id')
   ){
    return page(
     assets.login,
     {'X-Robots-Tag':'noindex'}
    )
   }

   return fail(403,'Owner access required.')
  }

  // Admin HTML

  if(get&&path==='/admin'){
   return page(
    assets.admin,
    {'X-Robots-Tag':'noindex'}
   )
  }

  // Admin JavaScript

  if(get&&path==='/admin/studio.js'){
   return reply(
    assets.js,
    'text/javascript; charset=utf-8'
   )
  }

  // Admin stylesheet

  if(get&&path==='/admin/studio.css'){
   return reply(
    assets.css,
    'text/css; charset=utf-8'
   )
  }

  // Load admin state

  if(get&&path==='/admin/state'){

   const row=await latest(db,false)

   const history=await db.prepare(`
    SELECT revision,published,stamp
    FROM editions
    ORDER BY revision DESC
    LIMIT 40
   `).all()

   const live=await latest(db,true)

   return reply({
    doc:parse(row),
    version:row?.revision||0,
    live:live?.revision||0,
    history:history.results
   })
  }

  // Load previous revision

  if(get&&path==='/admin/revision'){

   const n=Number(url.searchParams.get('v'))

   if(n===0)return reply(seed)

   const row=await db.prepare(
    'SELECT document FROM editions WHERE revision=?'
   ).bind(n).first()

   return row
    ?reply(parse(row))
    :fail(404,'Revision unavailable.')
  }

  // Load contact messages

  if(get&&path==='/admin/messages'){

   cleanup()

   const rows=await db.prepare(`
    SELECT *
    FROM inquiries
    WHERE stamp>=?
    ORDER BY stamp DESC,id DESC
    LIMIT 100 OFFSET ?
   `).bind(
    now-90*24*hours,
    Math.max(
     0,
     parseInt(url.searchParams.get('offset'))||0
    )
   ).all()

   return reply(rows.results)
  }

  // Admin POST operations

  if(!get){

   // PostgreSQL rate limiting

   if(!await limit(r,env,'edit',400,now)){
    return badLimit()
   }

   // Image upload

   if(path==='/admin/upload'){

    const b=await body(r,3145728)
    const type=r.headers.get('content-type')

    if(!validImage(b,type)){
     return fail(
      415,
      'Choose a valid image under 3 MB.'
     )
    }

    const key=crypto.randomUUID()

    await env.BUCKET.put(
     key,
     b,
     {
      httpMetadata:{
       contentType:type
      }
     }
    )

    return reply({
     path:'/media/'+key
    })
   }

   // Update or delete contact messages

   if(path==='/admin/message'){

    const v=status.safeParse(
     await json(r,400)
    )

    if(!v.success)return invalid()

    let {state,id}=v.data

    if(state==='Delete'){

     await db.prepare(
      'DELETE FROM inquiries WHERE id=?'
     ).bind(id).run()

    }else{

     await db.prepare(
      'UPDATE inquiries SET state=? WHERE id=?'
     ).bind(state,id).run()

    }

    return reply({ok:true})
   }

   // Save, preview and validate portfolio

   if(
    path==='/admin/save'||
    path==='/admin/preview'||
    path==='/admin/validate'
   ){

    const v=action.safeParse(
     await json(r,175000)
    )

    if(!v.success){

     const err=v.error.issues[0]

     return fail(
      400,
      'Check '+
      err.path.slice(1).join(' / ')+
      ' — '+
      err.message
     )
    }

    const {
     doc,
     id,
     version,
     publish
    }=v.data

    if(
     doc.sections.some(
      s=>[s.topics,s.specialties].some(
       t=>t!==undefined&&!options(t).length
      )
     )
    ){
     return invalid()
    }

    // Validate content

    if(path.endsWith('validate')){
     return reply({doc})
    }

    // Generate portfolio preview

    if(path.endsWith('preview')){
     return reply({
      html:render(doc,true)
     })
    }

    // Save portfolio edition

    const changed=await db.prepare(`
     INSERT OR IGNORE INTO editions(
      revision,
      action,
      published,
      stamp,
      document
     )
     SELECT ?,?,?,?,?
     WHERE COALESCE(
      (SELECT MAX(revision) FROM editions),
      0
     )=?
     RETURNING revision
    `).bind(
     version+1,
     id,
     +publish,
     now,
     JSON.stringify(doc),
     version
    ).run()

    // Prevent conflicting revisions

    if(
     !changed.meta.changes&&
     !await db.prepare(
      'SELECT revision FROM editions WHERE revision=? AND action=?'
     ).bind(version+1,id).first()
    ){

     return fail(
      409,
      'Another tab saved changes. Export your edits, then reload to compare.'
     )
    }

    console.info(
     publish?'Edition published':'Draft saved',
     version+1
    )

    return reply({
     version:version+1,
     stamp:now
    })
   }
  }
 }

 return fail(404,'Page unavailable.')
}

// Main request handler

export async function handle(request,env,ctx,assets){

 try{

  // HEAD request support

  if(request.method==='HEAD'){

   const response=await service(
    new Request(request,{method:'GET'}),
    env,
    ctx,
    assets
   )

   return new Response(null,{
    status:response.status,
    headers:response.headers
   })
  }

  return await service(
   request,
   env,
   ctx,
   assets
  )

 }catch(err){

  if(err===408){
   return fail(408,'Request timed out.')
  }

  if([400,413,415].includes(err)){

   return fail(
    err,
    err===413
     ?'Too large. Reduce the content size.'
     :'Unsupported data.'
   )
  }

  // FIXED: Detailed database error logging

  console.error('Site request failed',{
   name:err?.name||'Error',
   code:err?.code,
   severity:err?.severity,
   table:err?.table,
   column:err?.column,
   constraint:err?.constraint,
   routine:err?.routine
  })

  return fail(
   503,
   'Unable to complete the request. Please try again.'
  )
 }
}
