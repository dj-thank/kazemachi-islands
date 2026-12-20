// Offline departure board built from the same canonical names, recordings and clock.
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const read=p=>readFileSync(resolve(root,p),'utf8')
const {A}=JSON.parse(read('assets/roster.json'))
const {letters}=JSON.parse(read('atelier/post.json'))
const towns=A.towns.map(([s],i)=>{
 const l=letters[i]
 return [s.replace(/^\d+ /,''),l.music,A.profiles[l.n-1][0],A.profiles[l.friend-1][0],l.dest]
})
assert.equal(towns.length,501)
assert(towns.every(r=>r.slice(0,4).every(v=>typeof v==='string'&&v.length>0)&&Number.isInteger(r[4])))
const result=await build({
 absWorkingDir:root,entryPoints:['departures/board.mjs'],write:false,format:'iife',target:'es2022',platform:'browser',bundle:true,minify:true,charset:'utf8',
 define:{KZ_STOPS:JSON.stringify(towns)},legalComments:'none'
})
const js=result.outputFiles[0].text
assert(!/<\/script/i.test(js))
const html=read('departures/board.html').replace('@style',()=>read('departures/board.css')).replace('@app',()=>js)
assert(!html.includes('@app')&&!html.includes('@style'))
mkdirSync(resolve(root,'dist'),{recursive:true})
writeFileSync(resolve(root,'dist/START-HERE.txt'),read('docs/offline.txt'))
writeFileSync(resolve(root,'dist/Departures.html'),html)
console.log('Departures.html •',towns.length,'places •',Buffer.byteLength(html),'bytes')
