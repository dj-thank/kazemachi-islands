// SPDX-License-Identifier: MIT
// Capture the actual pivots of each working mechanism into glTF tracks.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {makeTownBox} from './town-boxes.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'

globalThis.FileReader=class {
 readAsArrayBuffer(blob){blob.arrayBuffer().then(v=>{this.result=v;this.onloadend?.()})}
 readAsDataURL(blob){blob.arrayBuffer().then(v=>{this.result=`data:${blob.type};base64,${Buffer.from(v).toString('base64')}`;this.onloadend?.()})}
}
const out=new URL('../dist/museum/models/',import.meta.url)
mkdirSync(out,{recursive:true})
const args=process.argv.slice(2)
const ids=args.includes('--all')?Array.from({length:501},(_,i)=>i):args.length?args.map(Number):[0,6,23,24,467,500]
const reports=[]
for(const id of ids){
 const b=makeTownBox(id),nodes=[]
 b.root.traverse(o=>{if(o.isGroup)nodes.push(o)})
 nodes.forEach((o,i)=>o.name=`node_${id}_${i}`)
 const curves=nodes.map(o=>({o,t:[],p:[],q:[],s:[]}))
 for(let f=0;f<=120;f++){
  const s=f/15
  b.update(s)
  for(const c of curves){
   c.t.push(s);c.p.push(...c.o.position.toArray())
   c.q.push(...c.o.quaternion.toArray());c.s.push(...c.o.scale.toArray())
  }
 }
 const tracks=[]
 for(const c of curves){
  for(const [key,type,size,property] of [['p',T.VectorKeyframeTrack,3,'position'],['q',T.QuaternionKeyframeTrack,4,'quaternion'],['s',T.VectorKeyframeTrack,3,'scale']]){
   if(c[key].some((x,i)=>Math.abs(x-c[key][i%size])>1e-7))tracks.push(new type(`${c.o.name}.${property}`,c.t,c[key]))
  }
 }
 if(!tracks.length)throw Error('No moving parts in '+id)
 const clip=new T.AnimationClip('Eight second mechanical study',8,tracks)
 b.update(0)
 const bytes=await new GLTFExporter().parseAsync(b.root,{binary:true,animations:[clip],onlyVisible:true})
 const file=`town-${String(id).padStart(3,'0')}.glb`
 writeFileSync(new URL(file,out),Buffer.from(bytes))
 reports.push({id,file,bytes:bytes.byteLength,tracks:tracks.length,motif:b.info.motif})
 b.dispose()
 if(id%50===0)console.log('exported',id)
}
const summary={count:reports.length,totalBytes:reports.reduce((a,b)=>a+b.bytes,0),animation:'8 seconds. Live scene uses continuous motion.',files:reports}
writeFileSync(new URL('../models.json',out),JSON.stringify(summary,null,2)+'\n')
console.log(summary.count,'GLBs,',Math.round(summary.totalBytes/1048576),'MiB')
