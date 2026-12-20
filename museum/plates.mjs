// SPDX-License-Identifier: MIT
import {makeStage} from './stage.mjs'
const shutter=document.querySelector('button')
const status=document.querySelector('[role=status]')
const canvas=document.querySelector('canvas')
shutter.onclick=async()=>{
  shutter.disabled=true
  let rig
  try{
    const images=[]
    rig=makeStage(canvas,{plates:true})
    rig.resize(216,216,1)
    for(let i=0;i<501;i++){
      rig.visit(i)
      rig.render()
      const url=canvas.toDataURL('image/webp',.88)
      if(!url.startsWith('data:image/webp;'))throw Error('Use a browser with WebP support')
      images.push(url)
      status.textContent=`${images.length} / 501`
      if(!(i%3))await new Promise(done=>requestAnimationFrame(done))
    }
    const file=URL.createObjectURL(new Blob([JSON.stringify(images)],{type:'application/json'}))
    const link=document.createElement('a')
    link.href=file
    link.download='plates.json'
    link.textContent='Download plates.json'
    status.replaceChildren(link)
    link.click()
  }catch(e){
    status.textContent=e.message
    shutter.disabled=false
    throw e
  }finally{
    rig?.dispose()
  }
}
