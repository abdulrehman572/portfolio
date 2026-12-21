// Offline, loopback-only adapter for the same Worker and migrations used by the hosted portfolio.
// No remote headers, identity or storage credentials are trusted by this process.
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {Readable} from 'node:stream'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join,extname} from 'node:path'
import {existsSync,readFileSync,mkdirSync,readdirSync,writeFileSync} from 'node:fs'
const base=fileURLToPath(new URL('../',import.meta.url))
const key=()=>randomBytes(24).toString('base64url')
const mime={'.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.woff':'font/woff','.txt':'text/plain'}
async function engine(){
 if(existsSync(join(base,'node_modules','zod','package.json'))){
  const {handle}=await import('../worker/api.mjs')
  const raw=file=>readFileSync(join(base,'worker',file),'utf8')
  const assets={admin:raw('admin.html'),login:raw('login.html'),js:raw('studio.js'),css:raw('studio.css')}
  return (r,env,ctx)=>handle(r,env,ctx,assets)
 }
 const url=existsSync(join(base,'portable','worker.mjs'))?'../portable/worker.mjs':'../dist/server/index.js'
 return (await import(url)).default.fetch
}
function migrate(db){
 db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000; BEGIN IMMEDIATE')
 try{
  const files=readdirSync(join(base,'drizzle')).filter(n=>n.endsWith('.sql')).sort()
  const n=Number(db.prepare('PRAGMA user_version').get().user_version)
  if(n>files.length)throw Error('Database requires a newer project version.')
  for(const file of files.slice(n))db.exec(readFileSync(join(base,'drizzle',file),'utf8'))
  db.exec('PRAGMA user_version='+files.length+'; COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
}
function storage(folder){
 const media=join(folder,'media')
 mkdirSync(media,{recursive:true,mode:0o700})
 const db=new DatabaseSync(join(folder,'portfolio.sqlite'))
 migrate(db)
 const DB={
  prepare(sql){
   const q=db.prepare(sql);let args=[]
   return {bind(...values){args=values;return this},async first(){return q.get(...args)||null},
    async all(){return {results:q.all(...args)}},async run(){return {meta:q.run(...args)}}}
  },
  async batch(actions){
   db.exec('BEGIN IMMEDIATE')
   try{const result=await Promise.all(actions.map(a=>a.run()));db.exec('COMMIT');return result}
   catch(e){db.exec('ROLLBACK');throw e}
  }
 }
 const BUCKET={
  async put(id,bytes,{httpMetadata}){
   if(!/^[0-9a-f-]{36}$/.test(id)||!['image/webp','image/png'].includes(httpMetadata.contentType))throw Error('Bad upload')
   writeFileSync(join(media,id+ (httpMetadata.contentType==='image/png'?'.png':'.webp')),bytes,{flag:'wx',mode:0o600})
  },
  async get(id){
   if(!/^[0-9a-f-]{36}$/.test(id))return
   for(const ext of ['.webp','.png']){
    const file=join(media,id+ext)
    if(existsSync(file))return {body:readFileSync(file),httpMetadata:{contentType:mime[ext]}}
   }
  }
 }
 return {db,env:{DB,BUCKET,PORTFOLIO_OWNER:'owner@local.invalid'}}
}
function signInPage(wrong){
 return '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local studio</title><style>*{box-sizing:border-box}body{color:#fff;background:radial-gradient(circle at top,#183568,#070e1e 75%);margin:0;display:grid;min-height:100svh;place-items:center;font:16px/1.55 system-ui}form{border-radius:24px;border:1px solid #385175;width:min(90%,440px);padding:28px;background:#0b1629}input,button{width:100%;border-radius:10px;padding:13px;margin-top:12px;font:inherit;border:1px solid #5887b3}input{background:#09111c;color:white}button{background:#a1ceff;font-weight:700;cursor:pointer}p{color:#c1d6eb}a{color:#a1ceff;display:inline-block;margin-top:20px}</style><form method="post" action="/local-login"><h1>Local studio</h1><p>Enter the access code shown in your terminal. This copy uses its own local database.</p>'+(wrong?'<p>Check the code and try again.</p>':'')+'<label>Access code<input required type="password" name="code" autocomplete="off" maxlength="80"></label><button>Open editor</button><a href="/">Return to portfolio</a></form></html>'
}
export async function startLocal(port=4130,folder=join(base,'.local-data')){
 const serve=await engine(),{db,env}=storage(folder)
 const pending=new Set(),ctx={waitUntil(p){pending.add(p);p.finally(()=>pending.delete(p))}}
 const pass=key()
 let session='',expiry=0,origin='',errors=0,resetAt=0
 const server=createServer({headersTimeout:10000,requestTimeout:18000,maxHeaderSize:16000},async(req,res)=>{
  const send=(status,body,extra={})=>{
   const headers={
    'Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff',
    'X-Frame-Options':'DENY'
   }
   const csp=extra['Content-Security-Policy']||extra['content-security-policy']
   for(const [name,value] of Object.entries(extra)){
    const key=name.toLowerCase()
    if(key==='content-security-policy')continue
    headers[name]=value
   }
   if(!Object.keys(headers).some(name=>name.toLowerCase()==='content-type'))headers['Content-Type']='text/plain; charset=utf-8'
   headers['Content-Security-Policy']=csp||"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'"
   res.writeHead(status,headers)
   res.end(req.method==='HEAD'?undefined:body)
  }
  try{
   if('http://'+req.headers.host!==origin||!req.url.startsWith('/'))return send(421,'Local access only')
   const url=new URL(req.url,origin),path=url.pathname
   if(url.origin!==origin)return send(400,'Invalid address')
   const read=req.method==='GET'||req.method==='HEAD'
   if(!read&&(req.method!=='POST'||req.headers.origin!==origin))return send(403,'Local access only')
   if(!read&&Number(req.headers['content-length'])>3145728)return send(413,'Request too large')
   const signed=!!session&&expiry>Date.now()&&(req.headers.cookie||'').split(/; */).includes('studio='+session)
   const login=wrong=>send(wrong?401:200,signInPage(wrong),{'Content-Type':'text/html; charset=utf-8'})
   const redirect=(to,cookie)=>send(303,'',{Location:to,'Set-Cookie':cookie+'; Path=/; HttpOnly; SameSite=Strict'})
   if(path==='/signout-with-chatgpt'){
    if(signed){session='';expiry=0}
    return redirect('/','studio=; Max-Age=0')
   }
   if(path==='/local-login'&&!read){
    if(Date.now()>resetAt){errors=0;resetAt=Date.now()+60000}
    if(errors>=8)return send(429,'Retry in a minute.')
    let body=''
    for await(const chunk of req){body+=chunk.toString();if(body.length>1024)return send(413,'Request too large')}
    if(new URLSearchParams(body).get('code')!==pass){errors++;return login(true)}
    session=key();expiry=Date.now()+4*3600000
    return redirect('/admin','studio='+session+'; Max-Age=14400')
   }
   if(read&&(path==='/signin-with-chatgpt'||(path.replace(/\/+$/,'')==='/admin'&&!signed)))return login(false)
   if(read&&/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+$/.test(path)&&mime[extname(path)]){
    const file=join(base,'public',path.slice(1))
    if(existsSync(file))return send(200,readFileSync(file),{
     'Content-Type':mime[extname(path)],
     'Content-Security-Policy':"default-src 'self'; base-uri 'none'; object-src 'none'; img-src 'self' blob: data:; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'"
    })
   }
   const h=new Headers()
   for(const name of ['origin','content-type','content-length','sec-fetch-site','x-portfolio'])if(req.headers[name])h.set(name,req.headers[name])
   h.set('cf-connecting-ip','127.0.0.1')
   if(signed){h.set('oai-authenticated-user-email',env.PORTFOLIO_OWNER);h.set('oai-authenticated-user-id','offline-owner')}
   const r=await serve(new Request(url,{headers:h,method:req.method,...(read?{}:{body:Readable.toWeb(req),duplex:'half'})}),env,ctx)
   const out=Object.fromEntries(r.headers);delete out['strict-transport-security']
   send(r.status,Buffer.from(await r.arrayBuffer()),out)
  }catch{if(!res.headersSent)send(500,'Local request failed')}
 })
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)})
 origin='http://127.0.0.1:'+server.address().port
 return {origin,pass,close:async()=>{await new Promise(resolve=>server.close(resolve));await Promise.allSettled(pending);db.close()}}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const app=await startLocal(Number(process.env.PORT||4130))
 console.log(['','Portfolio   '+app.origin,'Studio      '+app.origin+'/admin','Access code '+app.pass,'','Keep this window open. Press Ctrl+C to stop.',''].join('\n'))
 for(const sig of ['SIGINT','SIGTERM'])process.once(sig,async()=>{await app.close();process.exit(0)})
}
