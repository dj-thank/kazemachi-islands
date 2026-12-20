import * as T from 'three'
const {cos:C,sin:S,min,max}=Math
// Back, edge and broad fill stay fixed in the room while the viewer leans in.
export function bayLight(scene,dusk=false){
 const hemi=new T.HemisphereLight(0xfffaea,0xffc4bd,.998)
 const key=new T.DirectionalLight(0xffecce,1.897)
 key.position.set(2.277,3.558,3.893);key.target.position.set(0,1.19,-.142)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-4.29,right:4.29,top:3.01,bottom:-3.07,near:.41,far:12})
 key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.006;key.shadow.bias=-.00029;key.shadow.radius=2.51
 const second=new T.DirectionalLight(0xb6f2ff,.813);second.position.set(-3.657,1.9,1.885)
 const edge=new T.DirectionalLight(0xffcb81,1.553);edge.position.set(-.522,3.372,-4.98)
 const lamp=new T.PointLight(0xffbd5e,1.712,3.98,1.831);lamp.position.set(0,2.488,-.129)
 if(dusk){scene.background=new T.Color(0x433454);hemi.color.set(0xa5c1ef);key.intensity=1.097;second.intensity=.714;edge.color.set(0x89aeff);edge.intensity=1.622;lamp.intensity=3.596}
 else scene.background=new T.Color(0xffe3b3)
 scene.add(hemi,key,key.target,second,edge,lamp)
 return ()=>key.shadow.dispose()
}
export function seat(cam,shot,aspect=1.5,yaw=0,tilt=0){
 const [x,y,z,w,p,a]=shot,u=a+yaw,v=p+tilt
 cam.position.set(x+S(u)*C(v)*8,y+S(v)*8,z+C(u)*C(v)*8)
 cam.lookAt(x,y,z)
 cam.near=shot[6]||.04;cam.left=-w*.5;cam.right=w*.5;cam.top=w*.5/aspect;cam.bottom=-cam.top
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
export function openLens(renderer,narrative,W,room){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-3.45,3.45,2.3,-2.3,.04,32)
 const clean=bayLight(scene,room.cfg.dusk)
 scene.add(room.root)
 let cache=null
 function photo(canvas,shot,{yaw=0,tilt=0,t=0,reduced=false,speaker=0,mouth=-1,still=false}={}){
  const w=canvas.width,h=canvas.height,as=w/h
  if(cache?.w!==w||cache?.h!==h){cache?.target.dispose()
   const target=new T.WebGLRenderTarget(w,h,{samples:still||w>600?2:0})
   target.texture.colorSpace=T.SRGBColorSpace
   cache={w,h,target,buffer:new Uint8Array(4*w*h),image:new ImageData(w,h)}
  }
  room.tick(t,reduced,speaker,mouth)
  // The cabinet and doorway are seen from beside the diners, behind the table.
  room.host.g.visible=(shot[6]||0)<6.77;if(room.friend)room.friend.g.visible=room.host.g.visible
  seat(cam,shot,as,yaw,tilt)
  const {target,buffer,image}=cache,map=renderer.shadowMap,active=renderer.getRenderTarget(),clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  const old={enabled:map.enabled,type:map.type,autoUpdate:map.autoUpdate,needsUpdate:map.needsUpdate}
  try{
   map.enabled=true;map.type=T.PCFShadowMap;map.autoUpdate=true
   renderer.setRenderTarget(target)
   renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(target,0,0,w,h,buffer)
   for(let i=0;i<h;i++)image.data.set(buffer.subarray(4*w*i,4*w*i+4*w),4*w*(h-i-1))
   canvas.getContext('2d').putImageData(image,0,0)
  }finally{
   Object.assign(map,old);renderer.setClearColor(clear,alpha);renderer.setRenderTarget(active)
  }
 }
 function dispose(){room.dispose();clean();cache?.target.dispose();cache=null}
 return {photo,cam,dispose}
}
