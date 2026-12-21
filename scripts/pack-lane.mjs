// SPDX-License-Identifier: MIT
// Local, lazy-loading HTML edition. Run scripts/build.mjs first.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'
import assert from 'node:assert/strict'
import {buildEntrance} from './entry-lane.mjs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const destination=process.argv.slice(2).find(x=>!x.startsWith('--'))
const output=resolve(destination||resolve(root,'dist/Kazemachi-Streets'))
const bank=JSON.parse(read(resolve(root,'atelier/recordings.json'),'utf8'))
const sha=b=>createHash('sha256').update(b).digest('hex')
const raw=read(resolve(root,'dist/風待ち群島_空に咲く夜.html'),'utf8')
const tag='<meta name="kazemachi-media" content="tiles">'
const html=raw.replace(/<head>/i,'$&'+tag)
assert(html.includes(tag)&&Object.keys(bank).length===2517)
const media=resolve(output,'media')
mkdirSync(media,{recursive:true})
let total=0
for(const [id,hash]of Object.entries(bank)){
 assert(/^[sabcqd]\d{3}$/.test(id))
 const file=resolve(media,id+'.js')
 const data=read(resolve(root,'audio',id+'.mp3'))
 assert.equal(sha(data),hash,id)
 const clip='document.currentScript.kazemachiClip="'+data.toString('base64')+'"\n'
 if(!process.argv.includes('--page-only'))write(file,clip)
 assert.equal(read(file,'ascii'),clip,id)
 total+=clip.length
}
write(resolve(output,'World.html'),html)
buildEntrance(output)
assert.equal(read(resolve(output,'World.html'),'utf8').replace(tag,''),raw)
console.log(JSON.stringify({recordings:Object.keys(bank).length,total,entry:Buffer.byteLength(html),sha256:sha(html)}))
