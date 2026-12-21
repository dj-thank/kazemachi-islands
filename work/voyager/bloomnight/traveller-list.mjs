// SPDX-License-Identifier: MIT
import {say as tr} from './language.mjs'
import {tagFor,nickname} from './tide/nickname.mjs'
export function visitorLabel(nick,sender){
 return (nickname(nick)||tr('旅人','Visitor'))+' '+tagFor(sender)
}
export function nameEditor({content,radio,el,call,local,mine,browse}){
 const panel=el('section','talk-name'),form=el('form','talk-line')
 const head=el('div','talk-who'),display=el('b')
 const edit=call('rename',tr('名前をつける','Set name'),()=>{form.hidden=false;hint.hidden=false;input.focus();input.select()})
 head.append(display,edit)
 const hint=el('small','',tr('公開用の愛称を16文字以内で。全体の名簿に街と名前が載ります。空欄で匿名に戻せます。','Pick a nickname up to 16 characters. Your town and name appear in the public list. Leave blank for a guest name.'))
 const input=el('input','lane-search')
 input.ariaLabel=tr('旅人の名前','Your nickname')
 input.autocomplete='off';input.maxLength=32;input.value=radio.state.nick
 input.placeholder=tr('例　そら豆','e.g. Skybean')
 const ok=el('button','lane-main',tr('決定','Save'));ok.dataset.lane='save-name';ok.type='submit'
 form.append(input,ok)
 form.hidden=hint.hidden=true
 const hintText=hint.textContent
 form.addEventListener('submit',e=>{
  e.preventDefault()
  if(!radio.rename(input.value)){
   hint.textContent=tr('文字と数字を使ってね。連絡先や運営名は使えません。','Use letters and numbers. Avoid contact details or official titles.');return
  }
  input.value=radio.state.nick;form.hidden=hint.hidden=true;hint.textContent=hintText;sync()
 })
 const list=call('visitors',tr('旅人を探す','Find travellers'),browse,'lane-paper')
 if(!local)head.append(list)
 panel.append(head,form,hint)
 content.append(panel)
 function sync(){
  const {me,nick}=radio.state,id=local?mine:me
  const label=id?visitorLabel(nick,id):nick||tr('旅人','Visitor')
  if(display.textContent!==label)display.textContent=label
  const action=nick?tr('変更','Edit'):tr('名前をつける','Set name')
  if(edit.textContent!==action)edit.textContent=action
  list.disabled=!radio.enabled||!id
 }
 sync()
 return sync
}
export function directory({content,t,radio,el,call,town,visit}){
 let closed=false,rows=[],offset=0,mine=''
 const search=el('input','lane-search')
 search.type='search';search.placeholder=tr('名前・#番号・街で探す','Search names, tags or towns');search.ariaLabel=search.placeholder
 const status=el('small','',tr('名簿を開いています…','Fetching list…'))
 const head=el('div','lane-title'),list=el('div','lane-rows'),nav=el('div','lane-choices')
 const prev=call('prev-people',tr('前の8人','Previous'),()=>{offset=Math.max(0,offset-8);draw()})
 const next=call('next-people',tr('次の8人','Next'),()=>{offset+=8;draw()})
 const refresh=call('refresh-people',tr('更新','Refresh'),load)
 head.append(status,refresh);nav.append(prev,next)
 content.append(search,head,list,nav,el('small','',tr('番号は接続ごとに変わります。行き先は名簿を開いた時点の街です。','Numbers change on reconnect. Towns reflect this snapshot.')))
 const norm=v=>v.normalize('NFKC').toLowerCase()
 function draw(){
  const query=norm(search.value.trim())
  const found=rows.filter(a=>a.key.includes(query))
  if(offset>=found.length)offset=0
  list.replaceChildren()
  for(const {id,label,n,where}of found.slice(offset,offset+8)){
   const item=call('visitor-'+id,'',()=>visit(n),'lane-door')
   const name=el('span','lane-name')
   name.append(el('b','',label),el('small','',where))
   const txt=id===mine?tr('あなた','You'):n===t?tr('この街','Here'):tr('行き方','Travel')
   item.append(name,el('span','lane-sub',txt));item.disabled=n===t
   list.append(item)
  }
  status.textContent=tr('全体 ','Online ')+rows.length+'　·　'+(found.length?(offset+1)+'–'+Math.min(offset+8,found.length):'0')+' / '+found.length
  prev.disabled=offset===0;next.disabled=offset+8>=found.length
 }
 search.oninput=()=>{offset=0;draw()}
 async function load(){
  refresh.disabled=true
  try{
   const snapshot=await radio.visitors()
   if(closed)return
   mine=snapshot.me
   rows=snapshot.list.map(([id,n,nick])=>{
    const where=String(n).padStart(3,'0')+'　'+town(n),label=visitorLabel(nick,id)
    return {id,n,where,label,key:norm(label+' '+id+' '+where)}
   }).sort((a,b)=>(b.n===t)-(a.n===t))
   draw()
  }catch{if(!closed)status.textContent=tr('少し待って更新してね。','Wait a moment and refresh.')}
  finally{if(!closed)refresh.disabled=false}
 }
 load()
 return ()=>{closed=true}
}
