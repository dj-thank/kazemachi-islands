// Native CPU bridge for the loopback-only game. No text is accepted in URLs.
// Request text travels to the synthesizer over stdin, never in a shell command.
import {roles,theatrical,reference} from './voice-print.mjs'
import {spawn} from 'node:child_process'
import {createReadStream,existsSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import {availableParallelism} from 'node:os'
const dir=fileURLToPath(new URL('.',import.meta.url))
export const leaf='Irodori-TTS-866M-MF-v4.1-Q4_K.gguf'
export const hashes={
 exe:'edb20cde1f6a3a80718af0cc8acfe4591a97d50e27fdb8b0e91dc4264bdb8623',
 dll:'940476607ac0dd7cd52d7529aa230c90a488738cca9c9590c294aee67e0d5952',
 model:'1913bf74000a3300c703eb91c985a4e5c4d7a2bbeb0cc7fe07d1583c4fea9729'
}
const instructions=[
 ['明るく澄んだ若い女性の声で、友達に話すように楽しそうに。',205],
 ['おだやかで落ち着いた中低音の男性。親しみやすく優しい声。',341],
 ['快活な若い男性の声。弾むような口調で自然な速さで。',67],
 ['明るくあたたかい、大人の女性の声で、やさしく案内するように。',158],
 ['少し高めの、元気な若い女性の声。はっきりと楽しそうに。',937],
 ['穏やかな女性の車内放送。聞き取りやすく丁寧に話す。',411]
]
export async function hash(path){
 const h=createHash('sha256')
 for await(const b of createReadStream(path))h.update(b)
 return h.digest('hex')
}
export async function engineFiles(){
 const specified=process.env.KAZEMACHI_VOICE_ROOT
 const locations=[specified?resolve(specified):join(dir,'Kazemachi-Voice')]
 for(const root of locations){
  const exe=join(root,'tools','speech','speech.exe'),dll=join(root,'tools','speech','speech.dll'),model=join(root,'models',leaf)
  if(!existsSync(exe)||!existsSync(model)||!existsSync(dll))continue
  if(statSync(model).size!==863926048||statSync(exe).size!==47808000)continue
  const digests=await Promise.all([hash(exe),hash(model),hash(dll)])
  if(digests[0]===hashes.exe&&digests[1]===hashes.model&&digests[2]===hashes.dll)return {root,exe,model}
 }
 throw Error('Irodori TTS が見つからないか、検査に失敗しました。npm run voice:setup を実行してください。')
}
function patchWav(data){
 if(data.length<82||data.subarray(0,4).toString()!=='RIFF'||data.subarray(8,12).toString()!=='WAVE')throw Error('wave')
 let channels=0,rate=0,bits=0
 data.writeUInt32LE(data.length-8,4)
 for(let i=12;i+8<data.length;){
  const tag=data.subarray(i,i+4).toString('ascii')
  const size=data.readUInt32LE(i+4)
  if(tag==='fmt '){channels=data.readUInt16LE(i+10);rate=data.readUInt32LE(i+12);bits=data.readUInt16LE(i+22)}
  if(tag==='data'){
   if(channels!==1||rate!==48000||bits!==16||data.length-i<2408)throw Error('format')
   data.writeUInt32LE(data.length-i-8,i+4)
   return data
  }
  i+=8+size+(size%2)
 }
 throw Error('payload')
}
export function speechBridge(files){
 let processRef=null,expired=false,time=0,aborted=false,lastKey='',serial=0
 const cache=new Map()
 const threads=Math.max(1,Math.min(6,Math.floor(availableParallelism()*.6)))
 function synth(text,i){
  if(expired)throw Error('closed')
  return new Promise((resolve,reject)=>{
   const studio=theatrical(i)?reference(i):null
   const [prompt,seed]=studio?['相手に語りかけるように、少し間をあけて、自然にはっきりと。',307+i*71]:instructions[i]
   const args=['tts',files.model,'--device','cpu','--threads',String(threads),...(studio?['--add-voice','resident='+studio.path,'--voice','resident']:['--voice','none']),'--seed',String(seed),'--instructions',prompt,'-o','-']
   const child=spawn(files.exe,args,{cwd:join(files.root,'tools','speech'),stdio:['pipe','pipe','pipe'],windowsHide:true,shell:false})
   processRef=child;aborted=false
   const packets=[];let total=0,failed=false
   const timeout=setTimeout(()=>{failed=true;child.kill()},158000)
   child.stdout.on('data',b=>{total+=b.length;if(total>8388608){failed=true;child.kill()}else packets.push(b)})
   child.stderr.resume()
   child.on('error',()=>{failed=true})
   child.stdin.on('error',()=>{failed=true})
   child.stdin.end(text+'\n','utf8')
   child.on('close',code=>{
    clearTimeout(timeout);studio?.close()
    if(processRef===child)processRef=null
    if(failed||code!==0||aborted||expired){reject(Error('tts'));return}
    try{resolve(patchWav(Buffer.concat(packets)))}catch(e){reject(e)}
   })
  })
 }
 const handle=async(req,res,url)=>{
  const fail=code=>{if(!res.destroyed&&!res.writableEnded){res.writeHead(code);res.end()}}
  if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress))return fail(403)
  const host=req.headers.host
  if(host!=='127.0.0.1:'+req.socket.localPort&&host!=='localhost:'+req.socket.localPort)return fail(403)
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('Cache-Control','no-store')
  if(url==='voice-info'&&req.method==='GET'){
   res.writeHead(200,{'Content-Type':'application/json'})
   res.end(JSON.stringify({engine:'Irodori',cpu:true,profiles:instructions.length,residents:roles}));return
  }
  if(url!=='voice'||req.method!=='POST')return fail(405)
  if(req.headers.origin!=='http://'+host)return fail(403)
  if(req.headers['content-type']!=='application/json')return fail(415)
  if(+req.headers['content-length']>1536)return fail(413)
  let body,raw=''
  try{
   req.setEncoding('utf8')
   for await(const part of req){raw+=part;if(raw.length>1536)return fail(413)}
   body=JSON.parse(raw)
  }catch{return fail(400)}
  if(typeof body?.text!=='string'||!Number.isInteger(body?.voice)||(!instructions[body.voice]&&!theatrical(body.voice)))return fail(400)
  const phrase=body.text.normalize('NFKC').replace(/[\s\u3000]+/gu,' ').trim()
  if(!phrase||phrase.length>(body.voice>=100?84:120)||/[\u0000-\u001F\u007F-\u009F]/u.test(phrase))return fail(422)
  const key=createHash('sha256').update(phrase+'\0'+body.voice).digest('hex')
  const result=(buffer,warm)=>{
   if(res.destroyed||res.writableEnded)return
   res.writeHead(200,{'Content-Type':'audio/wav','Content-Length':buffer.length,'X-Speech-Engine':'Irodori-CPU','X-Local-Cache':warm?'hit':'miss'})
   res.end(buffer)
  }
  if(cache.has(key))return result(cache.get(key),true)
  if(processRef&&aborted)await new Promise(resolve=>setTimeout(resolve,240))
  if(processRef)return fail(409)
  if(Date.now()-time<300)return fail(429)
  time=Date.now()
  const ticket=++serial
  const disconnect=()=>{
   if(!res.writableEnded&&ticket===serial&&processRef){aborted=true;processRef.kill()}
  }
  res.once('close',disconnect)
  try{
   const wave=await synth(phrase,body.voice)
   if(res.destroyed)return
   if(cache.size>=8)cache.delete(cache.keys().next().value)
   cache.set(key,wave);result(wave,false)
  }catch{fail(503)}finally{res.off('close',disconnect)}
 }
 return {handle,close(){expired=true;cache.clear();if(processRef)processRef.kill()},get running(){return !!processRef}}
}

