// SPDX-License-Identifier: MIT
// Read a fictional resident by stable ID or build their animated GLB.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {join, resolve} from 'node:path'

export const world=fileURLToPath(new URL('../world/',import.meta.url))
export const read=name=>JSON.parse(readFileSync(join(world,name),'utf8'))
export const towns=read('towns.json')

export function lookup(id){
 if(!/^KZ-[0-9]{5}$/.test(id))throw new Error('住民番号を指定してください。例 KZ-03266')
 const n=Number(id.slice(3))
 const town=towns.find(t=>t.first<=n&&n<=t.last)
 if(!town)throw new RangeError('KZ-00001 … KZ-50000')
 const offset=n-town.first
 const sheet=String(1+Math.floor(offset/64)).padStart(2,'0')
 const person=read(town.path+sheet+'.json')[offset%64]
 if(person?.id!==id)throw new Error('台帳と住民番号が一致しません。')
 return person
}

export async function model(id){
 const {residentGLB}=await import('../world/performers.mjs')
 // The Three.js binary exporter reads a Blob through the browser FileReader interface.
 const hadReader='FileReader' in globalThis
 if(!hadReader)globalThis.FileReader=class {
  async readAsArrayBuffer(blob){
   this.result=await blob.arrayBuffer()
   this.onloadend?.()
  }
 }
 try{return Buffer.from(await residentGLB(id))}
 finally{if(!hadReader)delete globalThis.FileReader}
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [id,flag,...rest]=process.argv.slice(2)
 if(!id||flag&&flag!=='--glb'||rest.length){
  console.error('node scripts/resident.mjs KZ-03266 [--glb]')
  process.exitCode=1
 }else{
  try{
   const p=lookup(id)
   if(!flag)console.log(JSON.stringify(p,null,2))
   else{
    const file=resolve(world,'..','dist','residents',p.id+'.glb')
    const data=await model(p.id)
    mkdirSync(resolve(world,'..','dist','residents'),{recursive:true})
    writeFileSync(file,data,{flag:'wx'})
    console.log(p.name+' · dist/residents/'+p.id+'.glb')
   }
  }catch(e){
   console.error(e.code==='EEXIST'?'同名のGLBがすでにあります。保存済みのファイルを確認してください。':e.message)
   process.exitCode=1
  }
 }
}
