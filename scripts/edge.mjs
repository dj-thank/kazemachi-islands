// SPDX-License-Identifier: MIT
// Build only. No host account, domain, credentials or automatic deployment.
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'
import {mkdirSync, readFileSync, writeFileSync, copyFileSync, statSync, existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {buildEntrance} from './entry-lane.mjs'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const dist=resolve(root,'dist')
const hosted=process.argv.includes('--sites')
const out=resolve(dist,hosted?'sites':'edge')
const client=resolve(out,'client')
for(const part of ['client/audio','server','drizzle'])mkdirSync(resolve(out,part),{recursive:true})
const hash=b=>createHash('sha256').update(b).digest('hex')
const game=readFileSync(resolve(dist,'風待ち群島_空に咲く夜.html'))
const manifest=JSON.parse(readFileSync(resolve(dist,'build.json'),'utf8'))
assert.equal(hash(game),manifest.sha)
assert(!game.includes('__yoDebug')&&!game.includes('/voice-info'))
assert(game.includes('/api/tide/'))
// Split the large offline edition into cacheable, same-origin assets on the hosted build.
let page=game.toString('utf8')
mkdirSync(resolve(client,'art'),{recursive:true})
// Store the original Ogg bytes separately. The offline score remains embedded.
let scores=0
page=page.replace(/"(T2dnUw[A-Za-z0-9+/=]{300,})"/g,(_,data)=>{
 const bytes=Buffer.from(data,'base64')
 assert.equal(bytes.toString('ascii',0,4),'OggS')
 const name='art/'+hash(bytes).slice(0,20)+'.ogg'
 const dest=resolve(client,name)
 if(!existsSync(dest))writeFileSync(dest,bytes)
 scores++
 return JSON.stringify('/'+name)
})
assert(scores>=9)
page=page.replace(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g,(value,payload)=>{
 if(payload.length<240)return value
 const pixels=Buffer.from(payload,'base64')
 const name='art/'+hash(pixels).slice(0,20)+'.webp'
 const dest=resolve(client,name)
 if(!existsSync(dest))writeFileSync(dest,pixels)
 return '/'+name
})
page=page.replace(/(<script id="kzRoster" type="application\/octet-stream">)([A-Za-z0-9+/=]+)(<\/script>)/,(_,a,data,c)=>{
 const name='art/roster-'+hash(data).slice(0,16)+'.txt'
 writeFileSync(resolve(client,name),data)
 return a+'/'+name+c
})
page=page.replace("let response=await fetchBytes()", "const card=document.getElementById('kzRoster'),raw=await fetch(card.textContent);if(!raw.ok)throw Error('Roster unavailable');card.textContent=await raw.text();let response=await fetchBytes()")
assert(Buffer.byteLength(page)<25*1024*1024&&page.includes('Roster unavailable'))
writeFileSync(resolve(client,'index.html'),page)
// A lightweight, searchable entrance for visitors on mobile data.
const streets=resolve(client,'streets')
buildEntrance(streets)
for(const name of ['index.html','guide.html']){
 const path=resolve(streets,name)
 const source=readFileSync(path,'utf8').replaceAll('World.html?', '/?').replaceAll("'index.html?lang='","'/streets/?lang='")
 assert(!source.includes('World.html'))
 writeFileSync(path,source)
}
console.log('Page',Buffer.byteLength(page))
for(const name of ['THREE-LICENSE.txt','Fumi.glb'])copyFileSync(resolve(dist,name),resolve(client,name))
const assets=JSON.parse(readFileSync(resolve(root,'atelier/recordings.json'),'utf8'))
assert.equal(Object.keys(assets).length,2517)
for(const [name,digest] of Object.entries(assets)){
 assert(/^[sabcqd][0-9]{3}$/.test(name))
 const path='audio/'+name+'.mp3',file=resolve(root,path),to=resolve(client,path)
 if(existsSync(to)&&statSync(to).isFile()&&hash(readFileSync(to))===digest)continue
 const bytes=readFileSync(file)
 assert.equal(hash(bytes),digest)
 writeFileSync(to,bytes)
}
copyFileSync(resolve(root,'drizzle/0000_tide.sql'),resolve(out,'drizzle/0000_tide.sql'))
copyFileSync(resolve(root,'drizzle/0001_short_notes.sql'),resolve(out,'drizzle/0001_short_notes.sql'))
copyFileSync(resolve(root,'drizzle/0002_note_pacing.sql'),resolve(out,'drizzle/0002_note_pacing.sql'))
const bundle=await build({
 absWorkingDir:root,entryPoints:['harbour/worker.mjs'],bundle:true,write:false,format:'esm',platform:'browser',target:'es2022',
 define:{KZ_SITES_IDENTITY:hosted?'true':'false'},minify:false,legalComments:'none',metafile:true
})
assert(!Object.keys(bundle.metafile.inputs).some(p=>p.includes('node_modules')))
const worker=bundle.outputFiles[0].contents
assert(worker.length<500000)
writeFileSync(resolve(out,'server/index.js'),worker)
if(!hosted)writeFileSync(resolve(out,'wrangler.json'),JSON.stringify({
 name:'kazemachi-islands',main:'server/index.js',compatibility_date:'2026-07-30',
 assets:{directory:'client',binding:'ASSETS',run_worker_first:['/api/tide/*']},
 d1_databases:[{binding:'DB',database_name:'kazemachi-local',database_id:'00000000-0000-4000-8000-000000000000',migrations_dir:'drizzle'}]
},null,2)+'\n')
console.log(hosted?'Built dist/sites':'Built dist/edge',Object.keys(assets).length,'recordings','worker',worker.length,'bytes',hash(worker))
