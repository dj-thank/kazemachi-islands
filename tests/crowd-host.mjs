// Child process owned only by crowd.mjs. It cannot pick a public address.
import {createServer} from 'node:http'
import {mkdirSync,mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {attachHarbour} from '../harbour/node.mjs'
import {monitorEventLoopDelay} from 'node:perf_hooks'
const packed=process.env.KAZEMACHI_TEST_PACKED==='1'
const disk=process.env.KAZEMACHI_TEST_SQLITE==='1'
let file=':memory:'
if(disk){
 const dir=fileURLToPath(new URL('../dist/local-tests/',import.meta.url))
 mkdirSync(dir,{recursive:true})
 file=join(mkdtempSync(join(dir,'day-')),'seats.sqlite')
}
let srv,marina
if(packed){
 process.env.KAZEMACHI_HOST='127.0.0.1'
 process.env.KAZEMACHI_DB=file
 process.env.KAZEMACHI_HTTP_ONLY='0'
 process.argv.push('--auto')
 await import('../dist/portable/server.mjs')
 const runtime=await import('../dist/portable/runtime/harbour.mjs')
 srv=runtime.server;marina=runtime.marina
}else{
 srv=createServer((req,res)=>{if(!marina.handle(req,res)){res.writeHead(404);res.end()}})
 marina=attachHarbour(srv,{file})
}
const delay=monitorEventLoopDelay({resolution:10})
delay.enable()
const stop=()=>{marina.close();srv.close();srv.closeAllConnections();delay.disable()}
if(!process.send)throw Error('Use npm run test:crowd')
process.on('disconnect',stop)
process.on('message',op=>{
 if(op==='read')process.send({storage:disk?'sqlite-file':'memory',count:marina.relay.size,visitors:marina.relay.visitors,towns:marina.relay.rooms,...marina.relay.stats,loopP99:Math.round(delay.percentile(99)/1e4)/100,rssMB:Math.round(process.memoryUsage().rss/1048576)})
 if(op==='close'){stop();process.disconnect()}
})
function ready(){
 if(srv.address().address!=='127.0.0.1')throw Error('load target must be loopback')
 process.send({port:srv.address().port})
}
if(packed)ready()
else srv.listen(0,'127.0.0.1',ready)
