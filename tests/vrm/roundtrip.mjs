// The independent reader is a development dependency. No external asset requests.
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3,Box3} from 'three'
import {VRMLoaderPlugin} from '@pixiv/three-vrm'
import validator from 'gltf-validator'
import {validateGLB} from '../../work/voyager/bloomnight/wardrobe/validate.mjs'
import {humanoidRig} from '../../work/voyager/bloomnight/wardrobe/motion.mjs'
import assert from 'node:assert/strict'
const file=process.argv[2]||new URL('../../dist/Kohaku.vrm',import.meta.url)
const bytes=Uint8Array.from(readFileSync(file))
const {vrm,json,vertices,triangles}=validateGLB(bytes.buffer)
assert(vrm&&json.extensions.VRMC_vrm.specVersion==='1.0')
const verdict=await validator.validateBytes(bytes,{uri:'Kohaku.vrm'})
const issues=verdict.issues
console.log('Khronos',issues.numErrors,'errors,',issues.numWarnings,'warnings',issues.messages.map(e=>e.code).slice(0,8))
if(issues.numErrors)console.log(issues.messages.filter(e=>e.severity===0).slice(0,3))
assert.equal(issues.numErrors,0)
assert.equal(issues.numWarnings,0)
const loader=new GLTFLoader()
loader.register(parser=>new VRMLoaderPlugin(parser))
const raw=await loader.parseAsync(bytes.buffer,'')
const model=raw.userData.vrm
assert(model)
const h=model.humanoid
const required=['hips','spine','head',...['left','right'].flatMap(side=>['UpperLeg','LowerLeg','Foot','UpperArm','LowerArm','Hand'].map(k=>side+k))]
for(const key of required)assert(h.getRawBoneNode(key)&&h.getNormalizedBoneNode(key),key)
const pos=name=>h.getRawBoneNode(name).getWorldPosition(new Vector3())
model.update(0)
model.scene.updateMatrixWorld(true)
assert(pos('leftHand').x>0&&pos('rightHand').x<0)
assert(Math.abs(pos('leftHand').y-pos('leftUpperArm').y)<1e-5)
let mesh
model.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o})
assert(mesh&&mesh.skeleton.bones.length===21)
const world=new Box3().setFromObject(model.scene,true)
assert(Math.abs(world.min.y)<.0015&&world.max.y>1.5)
const rig=humanoidRig(raw)
assert.equal(rig.count,8)
let low=Infinity,high=-Infinity,reach=Infinity
const v=new Vector3(),footIds=['leftFoot','rightFoot'].map(k=>mesh.skeleton.bones.indexOf(h.getRawBoneNode(k)))
const sole=[],skin=mesh.geometry.getAttribute('skinIndex'),coords=mesh.geometry.getAttribute('position')
for(let i=0;i<skin.count;i++)if(footIds.includes(skin.getX(i))&&coords.getY(i)<.03)sole.push(i)
assert(sole.length>8)
for(let t=0;t<120;t++){
 rig.apply(t/30,0,{mode:'walk',speed:1})
 model.scene.updateMatrixWorld(true)
 let height=Infinity
 for(const i of sole)height=Math.min(height,mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).y)
 low=Math.min(low,height);high=Math.max(high,height)
}
for(let t=0;t<120;t++){
 rig.apply(t/30,0,{mode:'idle',emote:'wave'})
 model.scene.updateMatrixWorld(true)
 const p=pos('rightHand')
 reach=Math.min(reach,p.distanceTo(new Vector3(0,1.343,.015)))
}
rig.reset()
console.log('three-vrm',model.meta.name,required.length,'required bones detected',vertices,'vertices',triangles,'triangles')
console.log('pre-contact sole range, wave clearance to head centre (m)',[low,high,reach].map(v=>v.toFixed(4)))
assert([low,high,reach].every(Number.isFinite))
assert(reach>.39&&low>-.002)
