// SPDX-License-Identifier: MIT
// Build only. No host account, domain, credentials or automatic deployment.
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'
import {mkdirSync, readFileSync, writeFileSync, copyFileSync, statSync, existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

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
assert(game.length<25*1024*1024&&!game.includes('__yoDebug')&&!game.includes('/voice-info'))
assert(game.includes('/api/tide/'))
writeFileSync(resolve(client,'index.html'),game)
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
