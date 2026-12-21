// SPDX-License-Identifier: MIT
import {T,Yard} from './primitives.mjs'
import {english,say,place} from './language.mjs'
import {editions} from './town-editions.mjs'
import {makersBook} from './makers-book.mjs'
import {gift} from './town-toy.mjs'

const key='kazemachi.craft-v1'
let book={},dialog,engine
try{
 const v=JSON.parse(localStorage.getItem(key)||'{}')
 for(let i=1;i<=500;i++)if([0,1].includes(v[i]))book[i]=v[i]
}catch{}
export const makerOpen=()=>!!dialog?.open
export const met=t=>t in book
const h=(tag,cls,value)=>{
 const el=document.createElement(tag)
 if(cls)el.className=cls
 if(value!=null)el.textContent=value
 return el
}
function button(id,label,on){
 const b=h('button','',label)
 b.type='button';b.id='kz-'+id;b.onclick=on
 return b
}
export function spinModel(node,item,puzzle=null){
 let frame=0,disposed=false
 if(!engine)engine=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const canvas=engine.domElement
 canvas.setAttribute('aria-hidden','true')
 node.append(canvas)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,80)
 const fill=new T.HemisphereLight(0xfffbf0,0xdfb597,1.98),sun=new T.DirectionalLight(0xfff4dd,2.36)
 sun.position.set(4,9,6)
 const rim=new T.DirectionalLight(0xafefff,1.46)
 rim.position.set(-5,4,-3)
 scene.add(fill,sun,rim)
 const b=new Yard()
 if(!puzzle)for(const {g,c,matrix} of item.out)b.push(g,c,matrix)
 b.cyl(0xffdd96,0,-.145,0,2.75,2.62,.31,42)
 b.cyl(0x207780,0,-.39,0,2.61,2.48,.21,42)
 const island=b.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.084}))
 island.position.y=-(item.height-.5)/2
 const bands=[]
 if(puzzle){
  // Sort by height, keeping indivisible pieces together. Turn the bands in model
  // space so the user can still rotate the entire sculpture to check the back.
  const parts=[...item.out].sort((a,b)=>a.matrix.elements[13]-b.matrix.elements[13])
  for(let i=0;i<3;i++){
    const g=new Yard()
    for(const p of parts.slice(Math.floor(parts.length*i/3),Math.floor(parts.length*(i+1)/3)))g.push(p.g,p.c,p.matrix)
    const mark=[0xf33832,0xffc02a,0x069caa][i]
    const r=2.54-i*.317
    g.cyl(mark,0,.058,r,.126,.145,.109,7)
    const band=g.mesh(island.material)
    band.rotation.y=puzzle.rotation[i]*Math.PI/2
    island.add(band);bands.push(band)
  }
 }
 scene.add(island)
 cam.position.set(0,4.9,17);cam.lookAt(0,0,0)
 const size=()=>{
  const w=node.clientWidth*.88,h=node.clientHeight*.72
  if(!w||!h)return
  const k=Math.min(2,devicePixelRatio,810/Math.max(w,h))
  engine.setSize(Math.round(w*k),Math.round(h*k),false)
  const range=Math.max((item.height+.55)*.58+.65,3.28,3.2*h/w)
  cam.left=-range*w/h;cam.right=-cam.left;cam.top=range;cam.bottom=-range
  cam.updateProjectionMatrix()
 }
 const ro=new ResizeObserver(size);ro.observe(node);size()
 let down=null,last=0,pause=0
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 island.rotation.y=-.38
 node.onpointerdown=e=>{down=e.clientX;node.setPointerCapture(e.pointerId)}
 node.onpointermove=e=>{if(down!==null){island.rotation.y+=(e.clientX-down)*.021;down=e.clientX}}
 node.onlostpointercapture=()=>{down=null;pause=performance.now()+3200}
 const tick=now=>{
  if(disposed||!node.isConnected)return
  if(node.clientWidth&&(down!=null||now-last>42)){
   if(!still&&down==null&&now>pause&&(!puzzle||puzzle.solved))island.rotation.y+=Math.min(80,now-last)*.00035
   if(puzzle)for(let i=0;i<3;i++){
    const band=bands[i],want=puzzle.rotation[i]*Math.PI/2
    const amount=still?1:1-Math.exp(-Math.min(90,now-last)*.016)
    band.rotation.y+=(want-band.rotation.y)*amount
   }
   last=now
   engine.render(scene,cam)
  }
  frame=requestAnimationFrame(tick)
 }
 tick(performance.now())
 return ()=>{if(disposed)return;disposed=true;cancelAnimationFrame(frame);ro.disconnect();node.onpointermove=node.onpointerdown=node.onlostpointercapture=null;island.material.dispose();island.geometry.dispose();for(const band of bands)band.geometry.dispose();engine.renderLists.dispose();canvas.remove()}
}
export function meet(W,t,notes,onNext,next){
 const row=editions[t]
 if(!row||makerOpen())return
 const [name,speaker,line,a,replyA,b,replyB]=row[english?1:0]
 const m=dialog=h('dialog');m.id='kz-maker'
 let leave=null,dispose=()=>{}
 m.setAttribute('aria-label',name)
 const root=h('div','kz-inside'),art=h('div','kz-model'),paper=h('div','kz-dialogue')
 const count=button('book','',()=>{
  const back=()=>{m.classList.remove('kz-listing');shelf.remove();root.hidden=false;count.focus({preventScroll:true})}
  const shelf=makersBook(W,t,book,h,button,back,id=>{
   if(id===t){back();return}
   depart(id)
  })
  m.append(shelf);root.hidden=true;m.classList.add('kz-listing');shelf.querySelector('button').focus({preventScroll:true})
 })
 count.className='kz-count'
 const close=()=>m.close()
 const depart=id=>{leave=id;close()}
 const x=button('return','×',close);x.setAttribute('aria-label',say('閉じる','Close'))
 const caption=h('div','kz-caption')
 caption.append(h('small','',place(W,t,true)),h('strong','',name))
 art.append(caption,count)
 const choices=h('div','kz-choices')
 const who=h('h3','',speaker),words=h('p')
 words.setAttribute('aria-live','polite')
 paper.append(who,words,choices)
 root.append(art,paper,x)
 m.append(root)
 const refresh=()=>{count.textContent=say('旅の手帖  ','Journal  ')+Object.keys(book).length+' / 500  ›'}
 const show=(i,focus=false)=>{
   refresh()
   choices.replaceChildren()
   words.textContent=i==null?line:[replyA,replyB][i]
   if(i==null){
    for(const [j,text] of [a,b].entries())choices.append(button('choice-'+j,text,()=>{
     book[t]=j
     try{localStorage.setItem(key,JSON.stringify(book))}catch{}
     notes.chromatic(j?[7,5,4,0]:[0,4,7,12],.106,.6)
     show(j,true)
    }))
   }else{
    const nextLabel=say('次の街','Next town')+'  '+String(next).padStart(3,'0')+'  →'
    choices.append(button('replay',say('もう一度話す','Talk again'),()=>show(null,true)),
     button('travel',nextLabel,()=>depart(next)))
   }
   if(focus)choices.firstElementChild.focus({preventScroll:true})
 }
 show(book[t])
 m.onclose=()=>{dispose();dispose=()=>{};m.remove();dialog=null;if(leave!==null)onNext(leave)}
 m.addEventListener('keydown',e=>e.stopPropagation())
 m.addEventListener('cancel',e=>{
  if(root.hidden){e.preventDefault();m.querySelector('#kz-back').click()}
 })
 m.addEventListener('click',e=>{if(e.target===m)close()})
 document.body.append(m);m.showModal()
 try{dispose=spinModel(art,gift(t))}catch{art.append(h('span','kz-fallback','✦'))}
}
