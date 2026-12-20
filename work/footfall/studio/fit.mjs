import * as T from 'three'
// Calibrated in metres. Eye anchors come from each mesh's individual face definition.
const crowns=[1.148,1.537,1.339,1.012,1.465,1.389,1.128,1.443,1.361,1.363,1.472,1.478,1.461,1.361,1.529,1.081,1.358,1.403,1.352,1.505,1.536,1.433,1.451,1.538,1.256,1.454,1.356,1.423,1.277,1.342]
export function fit(lib,m,id){
 let acc=lib[id].clone(),i=Number(m.name.slice(2))-1
 let [a,b]=m.userData.eyes,x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2,r=(a[3]+b[3])/2,w=b[0]-a[0]
 if(id==='shades'){
 let s=w/.522
 acc.position.set(x,y-.22*s,z+1.21*r+.009);acc.scale.set(s,Math.min(s,r*13.4),s*.76);acc.position.y=y-.22*acc.scale.y
 }else if(id==='hat'){
 let s=Math.min(.81,Math.max(.443,w*1.89))
 acc.position.set(x,crowns[i],z-w*.84);acc.scale.setScalar(s)
 }else if(id==='bow'){
 let yy=Math.max(.27,y-(i===20?.63:i===19?.46:i===3?.48:.34)),s=Math.min(.61,Math.max(.299,w*1.28))
 let rc=new T.Raycaster(new T.Vector3(x,yy,2.1),new T.Vector3(0,0,-1))
 let front=rc.intersectObject(m,false)[0]?.point.z??z
 acc.scale.setScalar(s);acc.position.set(x,yy-.16*s,front-.017)
 }else throw Error(id)
 acc.updateMatrixWorld(true)
 return acc
}
