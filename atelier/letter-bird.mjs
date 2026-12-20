// SPDX-License-Identifier: MIT
// Fumi, the night-shift post tern. The exported rig and animation clips are CC0.
import {makeTern} from '../work/voyager/bloomnight/wardrobe/tern.mjs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {fileURLToPath} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {validateGLB} from '../work/voyager/bloomnight/wardrobe/validate.mjs'
const here=dirname(fileURLToPath(import.meta.url))
export async function letterBird(){
 const {scene:bird,animations:clips}=makeTern()
 const old=globalThis.FileReader
 if(!old)globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(v=>{this.result=v;this.onloadend?.()})}}
 let binary
 try{binary=await new GLTFExporter().parseAsync(bird,{binary:true,animations:clips})}
 finally{if(!old)delete globalThis.FileReader}
 validateGLB(binary)
 return Buffer.from(binary)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const bytes=await letterBird(),dir=resolve(here,'../dist')
 mkdirSync(dir,{recursive:true})
 writeFileSync(resolve(dir,'Fumi.glb'),bytes)
 console.log('Fumi.glb',bytes.length,'bytes')
}
