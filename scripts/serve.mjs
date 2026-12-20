import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {createReadStream,statSync} from 'node:fs';
const voice=process.argv.includes('--voice')
let speech=null
if(voice){
 const {engineFiles,speechBridge}=await import('./voice-engine.mjs')
 speech=speechBridge(await engineFiles())
}
const page=readFileSync(new URL(voice?'../dist/Kazemachi-Voice.html':'../dist/風待ち群島_空に咲く夜.html',import.meta.url));
const auto=process.argv.includes('--auto')
const port=auto?0:Number(process.env.PORT||4173);
if(!Number.isInteger(port)||(!auto&&port<1)||port>65535)throw Error('Invalid PORT');
export const server=createServer((req,res)=>{
 let path;try{path=decodeURI(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);res.end();return}
 if(speech&&['/voice','/voice-info'].includes(path)){
  if(req.url!==path){res.writeHead(400);res.end();return}
  speech.handle(req,res,path.slice(1)).catch(()=>{if(!res.headersSent)res.writeHead(500);res.end()})
  return
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return}
 if(/^\/audio\/(?:[sabcq]\d{3}|d0[01]\d)\.mp3$/.test(path)){
  const asset=new URL('..'+path,import.meta.url);
  try{
   const size=statSync(asset).size;
   res.writeHead(200,{'Content-Type':'audio/mpeg','Content-Length':size,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});
   if(req.method==='HEAD')res.end();
   else createReadStream(asset).on('error',()=>res.destroy()).pipe(res);
  }catch{res.writeHead(404);res.end()}
  return
 }
 if(path!=='/'&&path!=='/風待ち群島_空に咲く夜.html'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':page.length,'X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:page);
});
server.listen(port,'127.0.0.1',()=>console.log('Play: http://127.0.0.1:'+server.address().port+'/'));
server.once('close',()=>speech?.close())
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{speech?.close();server.close();server.closeAllConnections()});
