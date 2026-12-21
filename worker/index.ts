import { handle } from "./api.mjs"
import admin from "./admin.html?raw"
import login from "./login.html?raw"
import js from "./studio.js?raw"
import css from "./studio.css?raw"
export default {
 fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext){
  return handle(request,env,ctx,{admin,login,js,css})
 }
}
