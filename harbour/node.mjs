import {Readable} from 'node:stream'
import {harbour} from './service.mjs'
import {openBook} from './sqlite.mjs'
import {lanterns} from './lanterns.mjs'
import {apiRoot} from '../work/voyager/bloomnight/tide/protocol.mjs'

export function attachHarbour(server,{file,capacity=1600,websocket=true}={}){
 const DB=openBook(file)
 const relay=websocket?lanterns(server,{capacity}):null
 const serve=harbour({socket:websocket,capacity,relay})
 let closed=false
 const close=()=>{if(closed)return;closed=true;relay?.close();DB.close()}
 server.once('close',close)
 async function processRequest(req,res){
  try{
   const headers=new Headers()
   for(const name of ['content-type','content-length','sec-fetch-site','origin']){
    const value=req.headers[name]
    if(typeof value==='string')headers.set(name,value)
   }
   const host=req.headers.host
   if(!host||!/^(\[[a-f0-9:]+\]|[a-z0-9.-]+)(:\d{1,5})?$/i.test(host))throw Error()
   // A TLS reverse proxy can preserve the original Host. Never trust a forwarded account.
   const scheme=req.socket.encrypted||req.headers.origin==='https://'+host?'https://':'http://'
   const init={method:req.method,headers}
   if(!['GET','HEAD'].includes(req.method)){init.body=Readable.toWeb(req);init.duplex='half'}
   const result=await serve(new Request(scheme+host+req.url,init),{DB})
   const bytes=Buffer.from(await result.arrayBuffer())
   res.writeHead(result.status,{...Object.fromEntries(result.headers),'Content-Length':bytes.length})
   res.end(bytes)
  }catch{
   if(!res.headersSent)res.writeHead(400)
   res.end()
  }
 }
 return {relay,close,handle(req,res){
   if(!req.url?.startsWith(apiRoot))return false
   void processRequest(req,res)
   return true
 }}
}
