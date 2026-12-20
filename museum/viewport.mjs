// SPDX-License-Identifier: MIT
import {makeStage} from './stage.mjs'

export function mountViewer({el,t,stamp,prefs,store,notify,isEnglish}){
  const canvas=el('model'),position=el('work'),plate=el('plate')
  const mq=matchMedia('(prefers-reduced-motion: reduce)')
  const pointers=new Map()
  const compact=()=>document.body.classList.contains('compact')
  const touch=matchMedia('(pointer:coarse)')
  let rig=null, paused=mq.matches, turning=false, seen=true
  let previous=0,request=null,dirty=true,sizeDirty=true,nSlow=0,automatic=false
  let current=null,activeModel=-1
  const low=()=>prefs.lite===true||(automatic&&prefs.lite!==false)

  function setControls(){
    const can=!!rig
    canvas.setAttribute('aria-disabled',String(!can))
    canvas.tabIndex=can?0:-1
    el('eco').disabled=!can
    el('eco').checked=low()
    const show=compact()
    if(current){
      const index=isEnglish()?1:0
      el('quiet-title').textContent=String(current.id).padStart(3,'0')+'　'+current.title[index]
      const label=current.title[index]+' · '+current.motif[index]+'. '+current.cue[index]
      canvas.setAttribute('aria-label',label)
      plate.alt=label
    }
    stamp(el('run'),paused?'play':'pause',paused?'play':'pause')
    stamp(el('orbit'),turning?'still':'spin','orbit')
    stamp(el('expand'),show?'shrink':'expand',show?'shrink':'grow')
    el('orbit').setAttribute('aria-pressed',String(turning))
    el('expand').setAttribute('aria-pressed',String(show))
    el('tip').textContent=!can?t('fallback'):rig.zoom>1.35&&!touch.matches?t('pan'):t(touch.matches?'hintTouch':'hint')
    for(const id of ['run','orbit','up','down','reset'])el(id).disabled=!can
    if(can){
      el('up').disabled=rig.zoom>=2.4
      el('down').disabled=rig.zoom<=.74
    }
  }
  function allowed(){
    return !!rig&&seen&&!document.hidden&&!document.querySelector('dialog[open]')
  }
  function queue(){
    if(request===null&&allowed())request=requestAnimationFrame(frame)
  }
  function requestDraw(){
    dirty=true
    queue()
  }
  function visible(){
    const {bottom,top,width}=position.getBoundingClientRect()
    return width>0&&bottom>0&&top<window.innerHeight
  }
  function refresh(){
    previous=0
    seen=visible()
    if(!allowed()){
      cancelAnimationFrame(request)
      request=null
    }else{
      sizeDirty=true
      requestDraw()
    }
  }
  function frame(now){
    request=null
    if(!allowed())return
    const elapsed=previous?now-previous:0
    const running=turning||!paused
    if(running)queue()
    if(!dirty&&elapsed<(low()?32:15))return
    if(sizeDirty){
      const {width,height}=position.getBoundingClientRect()
      rig.resize(width,height,window.devicePixelRatio||1)
      sizeDirty=false
    }
    if(previous&&elapsed>65&&elapsed<300&&!low()&&prefs.lite==null){
      nSlow++
      if(nSlow>=12){
        automatic=true
        rig.detail(true)
        setControls()
      }
    }else if(elapsed<40&&nSlow>0)nSlow--
    previous=running?now:0
    // Never jump forward after returning from a dialog or a background tab.
    rig.render(Math.min(.06,elapsed/1000),!paused,turning)
    dirty=false
    if(!plate.hidden)plate.hidden=true
    if(activeModel!==current.id){
      activeModel=current.id
      canvas.dataset.town=String(current.id)
    }
    el('needle').setAttribute('transform',`rotate(${(rig.angle*180/Math.PI).toFixed(2)} 400 300)`)
  }

  function select(model){
    current=model
    plate.src=model.image
    plate.hidden=false
    if(rig){
      rig.visit(model.id)
      sizeDirty=true;previous=0
      requestDraw()
    }
    setControls()
  }
  function fallback(){
    rig=null
    plate.hidden=false
    canvas.hidden=true
    activeModel=-1
    refresh()
    setControls()
  }
  function make(){
    try{rig=makeStage(canvas)}catch{
      fallback()
      return
    }
    canvas.hidden=false
    rig.detail(low())
    if(current)select(current)
  }

  function doAction(action){
    if(action==='expand'){
      document.body.classList.toggle('compact')
      if(compact()){
        document.documentElement.scrollTop=0
      }else if(matchMedia('(max-width:794px)').matches){
        window.scrollTo({top:0,behavior:'instant'})
      }
      setControls()
      refresh()
      return
    }
    if(!rig)return
    switch(action){
      case 'run':
        paused=!paused
        if(paused)turning=false
        break
      case 'orbit':
        turning=!turning
        if(turning)paused=false
        break
      case 'reset':
        turning=false
        rig.reset()
        break
      case 'down':case 'up':rig.magnify(action==='up'?1.18:1/1.18);break
      case 'a':case 'd':turning=false;rig.rotate(action==='d'?.19:-.19,0);break
      case 'w':case 's':rig.rotate(0,action==='w'?.11:-.11);break
    }
    setControls()
    requestDraw()
  }
  for(const id of ['run','orbit','up','down','reset','expand'])el(id).onclick=()=>doAction(id)
  el('eco').onchange=()=>{
    automatic=false
    prefs.lite=el('eco').checked
    rig?.detail(low())
    store()
    refresh()
  }
  const point=e=>({x:e.clientX,y:e.clientY})
  function gesture(){
    const [a,b]=pointers.values()
    return {gap:Math.hypot(a.x-b.x,a.y-b.y),y:(a.y+b.y)/2}
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!rig||e.button!==0||pointers.size>1)return
    pointers.set(e.pointerId,point(e))
    canvas.setPointerCapture(e.pointerId)
    if(turning){turning=false;setControls()}
  })
  canvas.addEventListener('pointermove',e=>{
    const last=pointers.get(e.pointerId)
    if(!rig||!last)return
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1
    const now=point(e)
    if(pointers.size===2){
      const a=gesture()
      pointers.set(e.pointerId,now)
      const b=gesture()
      if(a.gap>5&&b.gap>5)rig.magnify(b.gap/a.gap)
      rig.pan((b.y-a.y)*2.1/h)
      setControls()
    }else{
      if(e.shiftKey)rig.pan((now.y-last.y)*2.1/h)
      else rig.rotate((now.x-last.x)*Math.PI*1.54/w,(now.y-last.y)*2/h)
      pointers.set(e.pointerId,now)
    }
    requestDraw()
  })
  for(const what of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(what,e=>pointers.delete(e.pointerId))
  window.addEventListener('blur',()=>pointers.clear())
  canvas.addEventListener('wheel',e=>{
    if(!rig||e.ctrlKey||e.metaKey||e.altKey)return
    e.preventDefault()
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?250:1)
    rig.magnify(Math.exp(Math.max(-.3,Math.min(.3,-delta*.0014))))
    setControls()
    requestDraw()
  },{passive:false})
  canvas.addEventListener('dblclick',()=>doAction('reset'))
  mq.addEventListener('change',()=>{
    if(mq.matches){paused=true;turning=false;setControls();requestDraw()}
  })
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    if(rig){rig.dispose();fallback();notify(t('fallback'))}
  })
  canvas.addEventListener('webglcontextrestored',()=>make())
  // Embedded browsers can emit a stale intersection after a keyboard or
  // modal resizes the viewport. Check the new layout on every resumption.
  new ResizeObserver(refresh).observe(position)
  window.addEventListener('scroll',()=>{if(seen!==visible())refresh()},{passive:true})
  window.addEventListener('resize',refresh)
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('pagehide',e=>{if(!e.persisted){rig?.dispose();rig=null}})
  make()
  return {doAction,select,refresh,setControls,compact}
}
