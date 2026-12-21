// Some mobile WebKit compositors stop presenting WebGL frames if the
// backing store changes size after the first paint. Keep that store stable
// across rotation and browser chrome changes. Scissor to the visible area,
// as expensive effects and snapshots should still use just the camera frame.
const frames=new WeakMap()
export function useFixedSurface(){
 return typeof GestureEvent==='function'&&matchMedia('(pointer:coarse)').matches&&CSS.supports('object-fit','none')
}
export function fitCamera(renderer,w,h,resolution){
 const canvas=renderer.domElement
 let frame=frames.get(canvas)
 if(!frame){
  if(!useFixedSurface())return false
  // Bound the permanent allocation even when an external display is present.
  const edge=Math.max(w,h,screen.width,screen.height)
  const side=Math.min(1280,Math.ceil(edge*Math.min(1.38,devicePixelRatio||1)))
  renderer.setDrawingBufferSize(side,side,1)
  Object.assign(canvas.style,{position:'fixed',left:'0',top:'0',objectFit:'none',objectPosition:'0% 100%',transformOrigin:'0 0'})
  frame={width:0,height:0}
  frames.set(canvas,frame)
 }
 const ratio=Math.min(resolution,canvas.width/w,canvas.height/h)
 const width=frame.width=Math.max(1,Math.floor(w*ratio))
 const height=frame.height=Math.max(1,Math.floor(h*ratio))
 canvas.style.width=width+'px'
 canvas.style.height=height+'px'
 canvas.style.transform='scale('+(w/width)+','+(h/height)+')'
 // WebGL's origin and the visible corner of the replaced content are both
 // bottom-left. Client coordinates remain in CSS pixels.
 renderer.setViewport(0,0,width,height)
 renderer.setScissor(0,0,width,height)
 renderer.setScissorTest(true)
 return true
}
export const frameSize=canvas=>frames.get(canvas)||canvas
export function cameraImage(source){
 const frame=frames.get(source)
 if(!frame)return source
 const {width,height}=frame,copy=document.createElement('canvas')
 copy.width=width;copy.height=height
 copy.getContext('2d').drawImage(source,0,source.height-height,width,height,0,0,width,height)
 return copy
}
