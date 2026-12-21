import {districts} from './districts.mjs'
import {townSocket} from './live.mjs'
import {harbour} from './service.mjs'
import {apiRoot} from '../work/voyager/bloomnight/tide/protocol.mjs'
// Only the ChatGPT Sites ingress may supply the account header. A generic
// Worker build uses guest passes even if a visitor sends a lookalike header.
const hosted=typeof KZ_SITES_IDENTITY==='boolean'&&KZ_SITES_IDENTITY
const rooms=districts()
const fetchHarbour=harbour({hosted,socket:typeof WebSocketPair==='function',districts:rooms})
export default {
 async fetch(request,env,ctx){
  const url=new URL(request.url)
  if(url.pathname===apiRoot+'live')return townSocket(request,env.DB,rooms,hosted)
  if(url.pathname.startsWith(apiRoot))return fetchHarbour(request,env,ctx)
  // Asset-first hosts normally serve the page and records before invoking this handler.
  if(env.ASSETS&&['GET','HEAD'].includes(request.method)){
   return env.ASSETS.fetch(request)
  }
  return new Response('Not found',{status:404})
 }
}
