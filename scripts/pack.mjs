// SPDX-License-Identifier: MIT
// A portable build streams one inert data block for each cue. No ZIP decoder,
// IndexedDB setup, network access, service worker or large script literal.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,openSync,closeSync,statSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const script=fileURLToPath(import.meta.url)
const root=resolve(dirname(script),'..')
const game=resolve(root,'dist/風待ち群島_空に咲く夜.html')
export function pack(dest=resolve(root,'dist/Kazemachi-Islands.html'),additions=new Map()){
 const document=readFileSync(game,'utf8')
 const cut=document.lastIndexOf('<script>')
 assert(cut>0&&document.includes('id="yo-onair"')&&document.endsWith('</html>'))
 assert(resolve(dest)!==game)
 const verified=JSON.parse(readFileSync(resolve(root,'atelier/recordings.json'),'utf8'))
 const bank=Object.keys(verified)
 assert.equal(bank.length,2517)
 const writer=openSync(dest,'w'),hash=createHash('sha256')
 const put=content=>{const b=Buffer.from(content,'utf8');hash.update(b);writeFileSync(writer,b)}
 function cue(key,audio){
  assert(/^[a-z]\d{3}$/.test(key))
  assert(audio.length>4096&&audio.length<2400000)
  put('<script type="application/octet-stream" id="air-'+key+'">'+audio.toString('base64')+'</script>\n')
 }
 try{
  put(document.slice(0,cut))
  for(const key of bank){
   assert(/^[sabcqd]\d{3}$/.test(key))
   const audio=readFileSync(resolve(root,'audio',key+'.mp3'))
   assert.equal(createHash('sha256').update(audio).digest('hex'),verified[key],key)
   cue(key,audio)
  }
  for(const [key,b] of additions){assert(!Object.hasOwn(verified,key));cue(key,b)}
  put(document.slice(cut))
 }finally{closeSync(writer)}
 return {clips:bank.length+additions.size,bytes:statSync(dest).size,sha256:hash.digest('hex')}
}
if(process.argv[1]&&resolve(process.argv[1])===script)console.log('Offline: dist/Kazemachi-Islands.html',pack())
