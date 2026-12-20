import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {starWhale} from '../work/voyager/bloomnight/tide/starwhale.mjs';

function metrics(group){let draws=0,triangles=0;group.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});return {draws,triangles};}
function finite(group){group.updateMatrixWorld(true);group.traverse(o=>{for(const n of o.matrixWorld.elements)assert.ok(Number.isFinite(n));if(o.isMesh){for(const name of ['position','normal'])for(const n of o.geometry.getAttribute(name).array)assert.ok(Number.isFinite(n));if(o.isInstancedMesh)for(const n of o.instanceMatrix.array)assert.ok(Number.isFinite(n));}});}
const pose=group=>{const a=[];group.traverse(o=>a.push(...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray(),...(o.isInstancedMesh?o.instanceMatrix.array:[])));return a;};
test('original ship is DOM-free, in scale, solid geometry and within render budgets',()=>{
 const ship=starWhale(),m=metrics(ship.group);assert.ok(ship.group.isGroup);assert.ok(m.draws<=25,JSON.stringify(m));assert.ok(m.triangles<=35000,JSON.stringify(m));const bounds=new T.Box3().setFromObject(ship.group),size=bounds.getSize(new T.Vector3());assert.ok(size.x>9&&size.x<11);assert.ok(bounds.min.x<0&&bounds.max.x>0);assert.ok(bounds.min.z<-2.5&&bounds.max.z>2.5);assert.ok(bounds.max.y>3.6);assert.ok(bounds.min.y<-1.8);finite(ship.group);ship.group.traverse(o=>{if(o.isMesh){assert.ok(!o.material.map);assert.ok(!o.material.normalMap);}});console.log('Starwhale geometry:',{...m,length:size.x.toFixed(3),width:size.z.toFixed(3),height:size.y.toFixed(3)});ship.dispose();
});
test('moving joints remain connected, finite, deterministic and preserve the parent transform',()=>{
 const ship=starWhale();ship.group.position.set(22,5,-4);ship.group.rotation.set(.1,.5,-.03);ship.group.scale.setScalar(1.7);const rootTransform=[...ship.group.position.toArray(),...ship.group.quaternion.toArray(),...ship.group.scale.toArray()];
 const names=['near-chest-fin','far-chest-fin','tail-flukes','observation-helm','postal-sail','hanging-lantern-0','hanging-lantern-1'],joints=names.map(n=>ship.group.getObjectByName(n));assert.ok(joints.every(Boolean));const anchors=joints.map(j=>j.position.toArray());
 for(let i=0;i<240;i++){ship.tick(i/20,(i%101)/100,i%29===0);finite(ship.group);joints.forEach((j,k)=>assert.deepEqual(j.position.toArray(),anchors[k]));}
 for(const t of [NaN,Infinity,-Infinity,-1e8,1e12]){ship.tick(t,NaN);finite(ship.group);ship.tick(t,Infinity,true);finite(ship.group);}
 assert.deepEqual([...ship.group.position.toArray(),...ship.group.quaternion.toArray(),...ship.group.scale.toArray()],rootTransform);ship.tick(12,.7);const first=pose(ship.group);ship.tick(100,.7);ship.tick(12,.7);assert.deepEqual(pose(ship.group),first);ship.dispose();
});
test('reduced motion is stationary, gathered light rises and disposal is complete and idempotent',()=>{
 const ship=starWhale();ship.tick(0,0,true);const first=pose(ship.group),materials=new Set(),geometries=new Set();ship.group.traverse(o=>{if(o.isMesh){materials.add(o.material);geometries.add(o.geometry);}});const initialGlow=[...materials].filter(m=>m.emissiveIntensity>0).map(m=>m.emissiveIntensity);ship.tick(900,0,true);assert.deepEqual(pose(ship.group),first);ship.tick(900,1,true);const bright=[...materials].filter(m=>m.emissiveIntensity>0).map(m=>m.emissiveIntensity);assert.ok(bright.every((v,i)=>v>=initialGlow[i]));assert.ok(bright.some((v,i)=>v>initialGlow[i]));let g=0,m=0;for(const geometry of geometries)geometry.addEventListener('dispose',()=>g++);for(const material of materials)material.addEventListener('dispose',()=>m++);ship.dispose();ship.dispose();assert.equal(g,geometries.size);assert.equal(m,materials.size);assert.equal(ship.group.children.length,0);assert.doesNotThrow(()=>ship.tick(1,.5));
});
