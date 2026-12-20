import {attachHarbour} from '../harbour/node.mjs';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {publicFiles} from '../harbour/static.mjs'
const voice=typeof KAZEMACHI_PACKED==='undefined'&&process.argv.includes('--voice')
let speech=null
if(voice){
 const {engineFiles,speechBridge}=await import('./voice-engine.mjs')
 speech=speechBridge(await engineFiles())
}
const page=readFileSync(new URL(voice?'../dist/Kazemachi-Voice.html':'../dist/風待ち群島_空に咲く夜.html',import.meta.url));
const send=publicFiles(page)
const auto=process.argv.includes('--auto')
const port=auto?0:Number(process.env.PORT||4173);
if(!Number.isInteger(port)||(!auto&&port<1)||port>65535)throw Error('Invalid PORT');
export const server=createServer((req,res)=>{
 if(marina.handle(req,res))return
 let path;try{path=decodeURI(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);res.end();return}
 if(speech&&['/voice','/voice-info'].includes(path)){
  if(req.url!==path){res.writeHead(400);res.end();return}
  speech.handle(req,res,path.slice(1)).catch(()=>{if(!res.headersSent)res.writeHead(500);res.end()})
  return
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return}
 send(req,res,path)
});
const host=voice?'127.0.0.1':process.env.KAZEMACHI_HOST||'127.0.0.1'
export const marina=attachHarbour(server,{file:process.env.KAZEMACHI_DB||':memory:',websocket:process.env.KAZEMACHI_HTTP_ONLY!=='1'})
server.listen(port,host,()=>console.log('Play: http://'+host+':'+server.address().port+'/'));
server.once('close',()=>speech?.close())
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{marina.close();speech?.close();server.close();server.closeAllConnections()});
