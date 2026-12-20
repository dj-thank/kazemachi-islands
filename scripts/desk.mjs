// SPDX-License-Identifier: MIT
// A local front door. The photographs are unretouched frames captured with H.
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const read=name=>readFileSync(resolve(root,name),'utf8')
const dir=resolve(root,'dist'),desk=process.argv.includes('--exports')
const stops=JSON.parse(read('assets/roster.json')).A.towns.map(([title])=>title.replace(/^\d+ /,''))
assert.equal(stops.length,501)
const js=(await build({absWorkingDir:root,entryPoints:['departures/desk.mjs'],bundle:true,format:'iife',minify:true,
 charset:'utf8',target:'es2022',legalComments:'none',write:false,define:{
  KZ_GAME:JSON.stringify(desk?'Kazemachi-Islands-v8/':'./'),KZ_SERVER:JSON.stringify(desk?'Kazemachi-Islands-Server-v8/':'portable/'),
  KZ_STOPS:JSON.stringify(stops)
 }})).outputFiles[0].text
let html=read('departures/desk.html').replace('@style',()=>read('departures/desk.css')).replace('@app',()=>js)
for(const name of ['air-gate','air-friends','air-berth']){
 const jpg=readFileSync(resolve(root,'docs',name+'.jpg'))
 html=html.replace('@'+name,()=>('data:image/jpeg;base64,'+jpg.toString('base64')))
}
assert(!/<\/script/i.test(js)&&!/@(?:air-|style|app)/.test(html)&&!/<script[^>]+src=/i.test(html))
mkdirSync(dir,{recursive:true})
const name=desk?'Kazemachi-Islands-Start-v8.html':'Welcome.html'
writeFileSync(resolve(dir,name),html)
console.log(name,Buffer.byteLength(html),'bytes, 3 in-world photographs')
