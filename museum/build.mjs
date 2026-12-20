// SPDX-License-Identifier: MIT
// Usage: node museum/build.mjs [--out DIRECTORY] [--models DIRECTORY] [--camera]
import { mkdirSync, readFileSync, writeFileSync, statSync, openSync, closeSync, readSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import assert from 'node:assert/strict'

const here=dirname(fileURLToPath(import.meta.url))
const {values:opts}=parseArgs({options:{
  camera:{type:'boolean'}, out:{type:'string'}, models:{type:'string'},
  project:{type:'string'}, deps:{type:'string'},
}})
const project=resolve(opts.project||join(here,'..'))
const out=resolve(opts.out||join(project,'dist','museum'))
const read=f=>readFileSync(join(here,f),'utf8').replace(/\r\n/g,'\n')
const req=createRequire(join(resolve(opts.deps||project),'package.json'))
const esbuild=req('esbuild')
assert.equal(esbuild.version,'0.25.11')
const threeRoot=resolve(dirname(req.resolve('three')),'..')
assert.equal(JSON.parse(readFileSync(join(threeRoot,'package.json'),'utf8')).version,'0.180.0')
const credit=readFileSync(join(threeRoot,'LICENSE'),'utf8').trim().replace(/\r\n/g,'\n')

if(opts.models) {
  const folder=resolve(opts.models)
  for(let id=0;id<=500;id++){
    const path=join(folder,`town-${String(id).padStart(3,'0')}.glb`)
    const head=Buffer.alloc(12)
    const fd=openSync(path,'r')
    try {assert.equal(readSync(fd,head),12)}finally{closeSync(fd)}
    assert.equal(head.toString('ascii',0,4),'glTF')
    assert.equal(head.readUInt32LE(4),2)
    assert.equal(head.readUInt32LE(8),statSync(path).size)
  }
  console.log('Checked 501 GLB headers and lengths')
}

const result=await esbuild.build({
  absWorkingDir:here,entryPoints:[opts.camera?'plates.mjs':'museum.mjs'],bundle:true,write:false,
  format:'iife',target:'es2022',charset:'utf8',minify:true,legalComments:'none',
  loader:{'.txt':'text'},
  alias:{three:join(threeRoot,'build','three.module.js')},
  plugins:[{name:'atlas-inputs',setup(b){
    b.onResolve({filter:/^\.\.\/(atelier|work)\//},({path})=>({path:join(project,path.slice(3))}))
  }}]
})
const script=result.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
const safeCredit=credit.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const template=opts.camera?read('plates.html'):read('exhibit.html')
const field=(s,flag,v)=>{assert.equal(s.split(flag).length,2,flag);return s.replace(flag,()=>v)}
let html=field(template,'<!-- THREE-LICENSE -->',safeCredit)
if(!opts.camera){
  const words=read('stories.en.txt').trim().split('\n')
  assert.equal(words.length,501)
  assert.equal(new Set(words.map(l=>l.slice(4))).size,501)
  const plates=JSON.parse(read('plates.json'))
  assert.equal(plates.length,501)
  assert.equal(new Set(plates).size,501)
  for(let i=0;i<501;i++){
    assert.ok(words[i].startsWith(String(i).padStart(3,'0')+' ')&&words[i].length>30,'English caption '+i)
    assert.match(plates[i],/^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/)
  }
  html=field(html,'/* STYLES */',read('observatory.css')+'\n'+read('pocket.css'))
  html=field(html,'<!-- PLATES -->',JSON.stringify(plates))
}
html=field(html,'<!-- PROGRAM -->','<script>'+script+'</script>')
const filename=opts.camera?'plates.html':'index.html'
mkdirSync(out,{recursive:true})
writeFileSync(join(out,filename),html,'utf8')
console.log(filename,Buffer.byteLength(html),'bytes')

