// MIT. Keep just one miniature on the bench. All stage distances are in metres.
import * as T from 'three'
import {makeTownBox} from '../atelier/town-boxes.mjs'

const clamp = (v,a,b) => Math.min(b,Math.max(a,v))
const tau = 2*Math.PI
const v3 = (...args) => new T.Vector3(...args)

// Several strips of reflected light define the edges of the brass parts.
// This is a small HDR environment made from geometry in angular coordinates.
function studio() {
  const width=256, height=128, texels=new Uint16Array(width*height*4)
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const lat=((j+.5)/height-.5)*Math.PI, lon=((i+.5)/width-.5)*tau
    const x=Math.cos(lat)*Math.cos(lon), y=Math.sin(lat), z=Math.cos(lat)*Math.sin(lon)
    const pane=(cx,cy,cz,sx,sy,sz) => Math.exp(-(((x-cx)/sx)**4+((y-cy)/sy)**4+((z-cz)/sz)**4))
    const warm=pane(.45,.55,.72,.32,.55,.48)*3.7+pane(-.91,.12,.37,.29,.70,.18)*3
    const rim=pane(-.56,.36,-.75,.58,.42,.29)*5.4+pane(.89,.18,-.41,.4,.6,.12)*4
    const high=Math.max(0,y), low=Math.max(0,-y)
    const base=.08+.18*high+.2*low
    const k=(i+j*width)*4
    texels[k+0]=T.DataUtils.toHalfFloat(base+.28*low+warm+rim*.48)
    texels[k+1]=T.DataUtils.toHalfFloat(base+.08*high+warm*.84+rim*.83)
    texels[k+2]=T.DataUtils.toHalfFloat(base+.36*high+warm*.62+rim)
    texels[k+3]=T.DataUtils.toHalfFloat(1)
  }
  const t=new T.DataTexture(texels,width,height,T.RGBAFormat,T.HalfFloatType)
  t.mapping=T.EquirectangularReflectionMapping
  t.magFilter=t.minFilter=T.LinearFilter
  t.needsUpdate=true
  return t
}

function contact() {
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=256
  const ctx=sheet.getContext('2d')
  const fade=ctx.createRadialGradient(128,128,0,128,128,128)
  for (const [offset,alpha] of [[0,.75],[.48,.64],[.64,.35],[.77,.14],[1,0]]) {
    fade.addColorStop(offset,`rgba(2,9,14,${alpha})`)
  }
  ctx.fillStyle=fade
  ctx.fillRect(0,0,256,256)
  const tex=new T.CanvasTexture(sheet)
  tex.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map:tex,depthWrite:false,transparent:true,toneMapped:false})
  const floor=new T.Mesh(new T.PlaneGeometry(2.45,2.45),mat)
  floor.rotation.x=-Math.PI/2
  floor.position.y=-.002
  floor.renderOrder=-1
  return floor
}

const views={
  0:[.55,.34],1:[.48,.32],2:[.65,.38],3:[.53,.33],4:[.67,.26],
  5:[.52,.31],6:[.57,.29],7:[.60,.34],8:[.51,.30],9:[.54,.33],10:[.61,.32],
}
export function makeStage(canvas,{plates=false}={}) {
  const opts={alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:plates}
  const context=canvas.getContext('webgl2',opts)
  if(!context)throw new Error('WebGL 2 is unavailable')
  const renderer=new T.WebGLRenderer({...opts,canvas,context})
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.17
  renderer.setClearColor(0,0)
  renderer.shadowMap.enabled=!plates
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene()
  const lens=new T.PerspectiveCamera(33,1,.04,27)
  const light=(color,intensity,x,y,z)=>{
    const l=new T.DirectionalLight(color,intensity)
    l.position.set(x,y,z)
    scene.add(l)
    return l
  }
  scene.add(new T.HemisphereLight(0xfff6ea,0x64758d,1.15))
  const key=light(0xffe0b2,3.35,3.1,5.5,4.3)
  key.castShadow=true
  key.target.position.y=.8
  scene.add(key.target)
  Object.assign(key.shadow.camera,{left:-1.66,right:1.66,top:1.66,bottom:-1.66,near:3,far:11})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1024,1024)
  key.shadow.normalBias=.004
  key.shadow.bias=-.00032
  key.shadow.intensity=.84
  light(0x82deff,1.9,-3.8,2.9,-1.8)
  light(0xffb271,1.62,.8,2.4,-4)
  light(0xe1f8ff,.63,-2,1.8,3.2)
  const floor=contact()
  if(!plates)scene.add(floor)
  if(context.getExtension('EXT_color_buffer_float')||context.getExtension('EXT_color_buffer_half_float')){
    scene.environment=studio()
    scene.environmentIntensity=.96
  }
  let angle=0,tilt=0,zoom=1,focus=0
  let current=null,width=1,height=1,baseY=.8,profile=[]
  let defaultView=views[0],rate=1,scaleCap=1.65,low=false
  let time=1.8
  const eye=v3()
  const resize=(w,h,dpr=1)=>{
    width=Math.max(1,Math.round(w));height=Math.max(1,Math.round(h))
    rate=Math.min(scaleCap,dpr,1530/Math.max(width,height))
    renderer.setPixelRatio(rate)
    renderer.setSize(width,height,false)
    lens.aspect=width/height
    lens.updateProjectionMatrix()
  }
  function drop(){
    if(!current)return
    scene.remove(current.root)
    current.dispose()
    current=null
  }
  function reset(){
    ;[angle,tilt]=defaultView
    zoom=1
    focus=0
  }
  function visit(id) {
    drop()
    current=makeTownBox(id)
    scene.add(current.root)
    time=1.8
    current.update(time)
    defaultView=views[current.info.kind]
    if(id===23)defaultView=[.52,.31]
    if(id===24)defaultView=[.83,.245]
    if(id===467)defaultView=[.67,.33]
    reset()
    // Measure the actual winding key, feet and moving pieces. A single box
    // would waste the empty sky to each side of the telescope or windmill.
    const radii=new Float32Array(80).fill(-1)
    const pt=v3()
    for(const t of plates?[time]:[0,2.2,4.3,7.6]){
      current.update(t)
      current.root.traverse(mesh=>{
        if(!mesh.isMesh)return
        const xyz=mesh.geometry.attributes.position
        for(let i=0;i<xyz.count;i++){
          pt.fromBufferAttribute(xyz,i).applyMatrix4(mesh.matrixWorld)
          const bin=Math.floor(pt.y*32)
          radii[bin]=Math.max(radii[bin],pt.x*pt.x+pt.z*pt.z)
        }
      })
    }
    current.update(time)
    profile=[]
    radii.forEach((r,i)=>{
      if(r<0)return
      profile.push([i/32,Math.sqrt(r)],[ (i+1)/32, Math.sqrt(r) ])
    })
    return current.info
  }
  function render(dt=0,running=false,turning=false) {
    if(!current)return
    if(running)time+=dt
    if(turning)angle=(angle+dt*.24)%tau
    current.update(time)
    // Fit a perspective frustum to the swept cross sections, keeping
    // the top and bottom margins equal as the visitor raises the lens.
    const cos=Math.cos(tilt),sin=Math.sin(tilt)
    const v=(plates?1.094:1.133)/Math.tan(lens.fov*Math.PI/360)
    const h=Math.hypot(cos,v/lens.aspect)
    let roof=-Infinity,feet=-Infinity,sides=-Infinity
    for(const [y,r] of profile){
      roof=Math.max(roof,y*(sin+cos*v)+r*Math.abs(cos-sin*v))
      feet=Math.max(feet,y*(sin-cos*v)+r*(cos+sin*v))
      sides=Math.max(sides,y*sin+r*h)
    }
    baseY=clamp((roof-feet)/(2*cos*v),.18,1)
    const distance=(Math.max(sides,roof-baseY*cos*v,feet+baseY*cos*v)-baseY*sin)/zoom
    eye.set(0,baseY+focus,0)
    lens.position.set(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt))
    lens.position.multiplyScalar(distance).add(eye)
    lens.lookAt(eye)
    renderer.render(scene,lens)
  }
  function detail(on) {
    if(low===on)return
    low=on
    scaleCap=on?1:1.65
    renderer.shadowMap.enabled=!on&&!plates
    if(current)current.root.traverse(o=>{if(o.isMesh)o.material.needsUpdate=true})
    resize(width,height,window.devicePixelRatio||1)
  }
  function rotate(dx,dy){
    angle=(angle-dx)%tau
    tilt=clamp(tilt+dy,.055,1.36)
  }
  function magnify(k) {
    zoom=clamp(zoom*k,.74,2.4)
    focus=clamp(focus,-Math.max(0,zoom-1)*.63,Math.max(0,zoom-1)*.63)
  }
  function pan(dy){
    const lim=Math.max(0,zoom-1)*.63
    focus=clamp(focus+dy,-lim,lim)
  }
  function dispose() {
    drop()
    floor.geometry.dispose()
    floor.material.map.dispose()
    floor.material.dispose()
    scene.environment?.dispose()
    key.shadow.dispose()
    renderer.dispose()
  }
  return {visit,render,resize,rotate,reset,magnify,pan,dispose,detail,
    get zoom(){return zoom},get angle(){return angle},get low(){return low}}
}
