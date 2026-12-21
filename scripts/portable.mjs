// SPDX-License-Identifier: MIT
// Assemble the actual server, all approved static files and no persistent user state.
import {build} from 'esbuild'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),out=resolve(root,'dist/portable')
const sum=b=>createHash('sha256').update(b).digest('hex')
const read=file=>readFileSync(resolve(root,file))
const sha={}
function put(name,bytes){
 const dest=resolve(out,name)
 mkdirSync(dirname(dest),{recursive:true})
 sha[name]=sum(bytes)
 if(!existsSync(dest)||sum(readFileSync(dest))!==sha[name])writeFileSync(dest,bytes)
}
const game='dist/風待ち群島_空に咲く夜.html'
const page=read(game),contract=JSON.parse(read('dist/build.json'))
assert.equal(sum(page),contract.sha)
assert(page.includes('/api/tide/')&&!page.includes('__yoDebug')&&!page.includes('/voice-info'))
put(game,page)
for(const file of ['dist/Fumi.glb','dist/THREE-LICENSE.txt','drizzle/0000_tide.sql','drizzle/0001_short_notes.sql','drizzle/0002_note_pacing.sql','atelier/recordings.json','LICENSE','ASSETS.md','THIRD_PARTY/CC0-1.0.txt','THIRD_PARTY/ws-LICENSE.txt','THIRD_PARTY/esbuild-LICENSE.txt','THIRD_PARTY/three-LICENSE.txt'])put(file,read(file))
const list=JSON.parse(read('atelier/recordings.json'))
assert.equal(Object.keys(list).length,2517)
for(const [key,digest] of Object.entries(list)){
 assert(/^[sabcqd][0-9]{3}$/.test(key))
 const track='audio/'+key+'.mp3',audio=read(track)
 assert.equal(digest,sum(audio),key)
 put(track,audio)
}
const bundle=await build({
 absWorkingDir:root,entryPoints:['scripts/serve.mjs'],platform:'node',format:'esm',bundle:true,target:'node22.13',
 define:{KAZEMACHI_PACKED:'true'},write:false,legalComments:'inline',minifySyntax:true,metafile:true,
 external:['bufferutil','utf-8-validate','./voice-engine.mjs'],
 banner:{js:"import {createRequire as makeRequire} from 'node:module'; const require=makeRequire(import.meta.url);"}
})
assert(Object.keys(bundle.metafile.inputs).every(path=>!path.includes('node_modules/')||path.startsWith('node_modules/ws/')))
const code=bundle.outputFiles[0].contents
assert(!code.includes('voice-engine')&&!code.includes('oai-authenticated-user-email'))
put('runtime/harbour.mjs',code)
put('server.mjs',read('scripts/portable-entry.mjs'))
put('START-HERE.txt',read('docs/portable.txt'))
put('Start-Windows.cmd',[
 '@echo off','setlocal','cd /d "%~dp0"','node.exe server.mjs --open',
 'if errorlevel 1 pause','endlocal',''
].join('\r\n'))
const checks=Object.keys(sha).sort().map(name=>sha[name]+'  '+name).join('\n')+'\n'
writeFileSync(resolve(out,'SHA256SUMS.txt'),checks)
console.log('Server distribution, verified files:',Object.keys(sha).length,'app',contract.sha,'runtime',sum(code))
