import {stories,areas,taskOf,zoneTints,oldPorts} from './chapters.mjs'
import {read,save} from './social.mjs'
const $=s=>document.getElementById(s)
const draw=(k,txt,cls='')=>{let x=document.createElement(k);x.textContent=txt;x.className=cls;return x}
const icons=[
 'M0 0 -10 -5 -9 -16 -2 -15 0 0 5 -10 16 -9 15 -2 0 0 10 5 9 16 2 15 0 0 -5 10 -16 9 -15 2 0 0Z',
 'M-8 -15H8Q13 -15 13 -9V6Q13 11 8 11H-8Q-13 11 -13 6V-9Q-13 -15 -8 -15ZM-13 0H13M0 -14V0M-7 5h.1M7 5h.1M-7 11l-4 5M7 11l4 5',
 'M-5 -9C-2 -20 8 -16 6 -8C19 -12 20 1 10 2C20 13 6 19 2 10C-4 22 -14 13 -9 5C-22 4 -17 -10 -5 -9ZM-5 0A5 5 0 1 0 5 0A5 5 0 1 0 -5 0',
 'M0 -17L4 -4 16 0 4 4 0 17 -4 4 -16 0 -4 -4ZM10 -15v6m-3 -3h6M-13 8v6m-3 -3h6',
 'M-15 -4 -8 -13H8L15 -4 0 15ZM-15 -4H15M-8 -13 -4 -4 0 15 4 -4 8 -13M-4 -4 0 -13 4 -4',
 'M-8 8V-9L12 -15V3M-8 -4L12 -10M-8 8a5 4 0 1 1 -10 0a5 4 0 1 1 10 0M12 3a5 4 0 1 1 -10 0a5 4 0 1 1 10 0',
 'M0 -5C-20 -14 -17 12 -6 14L0 13 6 14C17 12 20 -14 0 -5ZM0 -5Q0 -15 11 -15Q10 -6 0 -5ZM0 -5 -4 -13',
 'M-16 6H16L10 13H-10ZM0 5V-16L-13 1H0M4 -12L14 1H4ZM-14 17h6m5 0h6m5 0h6',
 'M0 -9Q-6 -14 -16 -12V10Q-8 9 0 14Q8 9 16 10V-12Q6 -14 0 -9V14M-11 -6L-5 -4M-11 0L-5 2M11 -6L5 -4M11 0L5 2',
 'M0 -17C3 -9 13 -2 12 5C11 19 -11 19 -12 5C-13 -2 -3 -9 0 -17ZM-6 4Q-6 10 1 10M10 -9h7m-3 -4v8'
]
export function seal(id,dry=false){
 let {area,family,code}=stories[id],c=dry?'#99aec1':zoneTints[area]
 let rim=['','stroke-dasharray="3 3"','stroke-dasharray="16 4 3 4"','stroke-dasharray="2 3"','stroke-dasharray="7 4"'][area]
 return '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="'+c+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="30" '+rim+'/><circle cx="32" cy="32" r="26.5" stroke-width="1.25"/><path transform="translate(32 26)" d="'+icons[family]+'"/><text fill="'+c+'" stroke="none" x="32" y="52" text-anchor="middle" font-size="10" font-weight="bold" letter-spacing="1">'+code+'</text></svg>'
}
const cards=POSTCARDS
const readStamps=()=>new Set(stories.filter(s=>read('seal.'+s.id,false)===true).map(s=>s.id))
function image(src){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src})}
export function logbook({where,go,social,notify,play,download,districts,thumbs,repaint}){
 const modal=$('passport'),stamped=readStamps()
 let tab=0,canSave=true
 const here=()=>where().id
 const has=id=>stamped.has(id)
 const next=()=>{
 for(let k=1;k<=50;k++){
 let id=here()<50?(here()+k)%50:k-1
 if(!has(id))return id
 }
 return (here()+1)%50
 }
 const jump=id=>{close();go(id)}
 function advance(){if(stamped.size===50)open();else jump(next())}
 function refresh(){
 const id=here()
 $('stampCount').textContent=stamped.size+' / 50'
 $('book50').setAttribute('aria-label','旅券を開く　'+stamped.size+' / 50地区達成')
 $('book50').classList.toggle('earned',has(id))
 $('tourBar').classList.toggle('full',stamped.size===50)
 if(oldPorts.includes(id)){
 $('specialGoal').textContent=has(id)?'✓　この街の印を集めました':'旅券　'+taskOf(id)
 $('specialGoal').classList.toggle('earned',has(id))
 }
 if(modal.open)fill()
 }
 function stamp(id){
 if(!stories[id]||has(id))return
 stamped.add(id);save('seal.'+id,true)
 if(!read('seal.'+id,false))canSave=false
 refresh()
 const n=stamped.size
 notify(n===50?'50地区を踏破！  旅券に全ての印がそろいました。':stories[id].code+'　'+stories[id].landmark+'の印　 ·　'+n+' / 50')
 play('arrive',.135)
 }
 function fill(){
 const col=zoneTints[tab]
 modal.style.setProperty('--guide',col)
 $('passTotal').textContent=stamped.size+' / 50'
 $('progress50').querySelector('progress').value=stamped.size
 const done=stamped.size===50
 $('passLead').textContent=done?'全50地区を踏破しました。五つの空の印を、一枚の旅券に。':'街の遊びを達成して、50の印を集めよう。'
 $('unsolved50').textContent=done?'最初の街へ　→':'未達成の街へ　→'
 $('unsolved50').onclick=()=>jump(done?0:next())
 $('storage50').textContent=canSave?'印はこのブラウザーに保存されます。':'保存できない設定です。閉じる前に画像で保存してください。'
 const row=$('zones50');row.replaceChildren()
 areas.forEach((zone,k)=>{
 let b=draw('button',zone);b.dataset.area=k;b.style.setProperty('--hue',zoneTints[k])
 b.setAttribute('aria-pressed',String(tab===k))
 let n=stories.filter(t=>t.area===k&&has(t.id)).length
 b.append(draw('span',n+' / 10'))
 b.onclick=()=>{tab=k;fill();row.children[k].focus({preventScroll:true})}
 row.append(b)
 })
 const list=$('cards50');list.replaceChildren()
 for(let s of stories.slice(tab*10,tab*10+10)){
 let id=s.id,b=draw('button',''),pic=draw('div','','snapshot')
 b.dataset.town=s.code;b.setAttribute('aria-current',id===here()?'location':'false')
 b.classList.toggle('collected',has(id))
 let started=!has(id)&&!!read('draft.'+id,'')
 b.title=districts[id].name+'　'+s.goal+'　／　'+taskOf(id)
 b.setAttribute('aria-label',s.code+' '+districts[id].name+' '+s.landmark+(has(id)?' 達成済み':started?' 途中':' 未達成'))
 const im=draw('img','');im.alt='';im.src=cards[id]||thumbs['h_'+s.code]||thumbs[['rose','p_hall','p_arch',0,0,'p_pavilion'][id]]
 pic.append(im,draw('span',s.code,'tag'))
 if(has(id)){let mark=draw('div','','inkmark');mark.innerHTML=seal(id);pic.append(mark)}
 else if(started)pic.append(draw('span','途中','paused50'))
 b.append(pic,draw('b',s.landmark),draw('small',s.goal))
 b.onclick=()=>jump(id)
 list.append(b)
 }
 }
 function open(){
 if(!modal.open){tab=here()<50?Math.floor(here()/10):Math.floor(next()/10);fill();modal.showModal();modal.scrollTop=0}
 }
 function close(){if(modal.open)modal.close()}
 $('favorites50').append($('express'))
 for(let btn of $('express').children)btn.addEventListener('click',close,true)
 $('book50').onclick=open;$('leavePass').onclick=close
 modal.addEventListener('click',ev=>{if(ev.target===modal)close()})
 $('lastTown').onclick=()=>go(here()<50?(here()+49)%50:49)
 $('nextTown').onclick=()=>go(here()<50?(here()+1)%50:0)
 addEventListener('storage',e=>{
 if(!e.key?.startsWith('k500.fifty.seal.'))return
 let id=Number(e.key.split('.').at(-1))
 if(stories[id]&&read('seal.'+id,false)===true){stamped.add(id);refresh();repaint()}
 })
 $('take50').onclick=async()=>{
 try{
 const c=document.createElement('canvas');c.width=2000;c.height=1560
 const g=c.getContext('2d')
 g.fillStyle='#fcfbf4';g.fillRect(0,0,2000,1560)
 const text=(x,y,str,size,color='#173654',align='left',max=1750)=>{
 g.font='700 '+size+'px "Yu Gothic UI", Meiryo, sans-serif';g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y,max)}
 const amount=stamped.size
 text(80,98,'風待ち群島　 /　五つの空と50の街',52)
 text(82,152,'KAZEMACHI   •   ISLAND PASSPORT',25,'#12858c')
 text(1916,98,amount+' / 50',54,'#098389','right')
 text(1916,152,social.myself.name+'　｜　'+(amount===50?'五つの空の旅人':'旅の記録'),26,'#315169','right',700)
 for(let i=0;i<5;i++){
 let y=212+i*254
 g.fillStyle='#e0e6e6';g.fillRect(79,y-9,1842,2)
 text(88,y+29,areas[i],29,zoneTints[i])
 for(let k=0;k<10;k++){
 let id=i*10+k,s=stories[id],x=172+184*k
 const src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(seal(id,!has(id)).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" '))
 let im=await image(src);g.save();g.translate(x,y+120);g.rotate((id%5-2)*.038);g.globalAlpha=has(id)?1:.22;g.drawImage(im,-72,-72,144,144);g.restore()
 text(x,y+225,s.landmark,19,has(id)?'#163955':'#889da8','center',173)
 }}
 text(80,1520,'KAZEMACHI　　•　　'+new Date().toLocaleDateString('ja-JP'),21,'#317181')
 const b=await new Promise(r=>c.toBlob(r))
 if(!b)throw Error('image')
 download(b,'image/png','風待ち群島_旅券_'+amount+'地区.png')
 }catch{notify('旅券の保存に失敗しました。もう一度お試しください。')}
 }
 refresh()
 return {has,stamp,refresh,open,close,jump,advance,next,get count(){return stamped.size}}
}
