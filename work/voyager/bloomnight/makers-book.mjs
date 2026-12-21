// SPDX-License-Identifier: MIT
import {place,say,english} from './language.mjs'
import {editions} from './town-editions.mjs'
import {prints} from './craft-prints.mjs'
const collate=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s/g,'')

export function makersBook(W,current,book,h,button,back,go){
 let view='all'
 const el=h('section','kz-book')
 const top=h('div','kz-head')
 const label=say('旅の手帖','Travel journal')
 const exit=button('back',say('‹  戻る','‹  Back'),back)
 top.append(exit,h('h2','',label),h('strong','',Object.keys(book).length+' / 500'))
 const query=h('input')
 query.type='search';query.placeholder=say('街の番号・地名・作品名・つくり手','Town number, place, craft or maker')
 query.maxLength=64;query.autocomplete='off';query.setAttribute('aria-label',query.placeholder)
 const filters=h('div','kz-filter'),grid=h('div','kz-prints')
 const foot=h('div','kz-footer'),page=h('span')
 page.setAttribute('aria-live','polite')
 const earlier=button('earlier','←',()=>{start-=size;draw()})
 const later=button('later','→',()=>{start+=size;draw()})
 earlier.ariaLabel=say('前のページ','Previous page');later.ariaLabel=say('次のページ','Next page')
 foot.append(earlier,page,later)
 const size=9
 const records=editions.slice(1).map(([ja,en],i)=>{
  const t=i+1,title=place(W,t),name=(english?en:ja)[0],num=String(t).padStart(3,'0')
  const search=collate([title,num,ja[0],ja[1],en[0],en[1]].join('|'))
  return {t,title,name,num,search}
 })
 let start=0,list
 const tabs={}
 for(const [k,title] of [['all',say('すべて','All')],['new',say('まだの街','To meet')],['met',say('話した街','Met')]]){
  tabs[k]=button('filter-'+k,title,()=>{view=k;select()})
  filters.append(tabs[k])
 }
 function select(initial=false){
  const text=collate(query.value)
  const id=/^\d{1,3}$/.test(text)?Number(text):0
  for(const k in tabs)tabs[k].setAttribute('aria-pressed',String(k===view))
  list=records.filter(r=>(view==='all'||(r.t in book)===(view==='met'))&&
      (id?r.t===id:r.search.includes(text)))
  const at=initial?list.findIndex(r=>r.t===current):0
  start=Math.max(0,Math.floor(at/size)*size)
  draw()
 }
 function draw(){
  grid.replaceChildren();grid.scrollTop=0
  const end=Math.min(start+size,list.length)
  if(!list.length)grid.append(h('p','',say('該当する街がありません。条件を変えてみてください。','No matches. Try another search or filter.')))
  for(const {t,title,name,num} of list.slice(start,end)){
   const c=button('go-'+t,'',()=>go(t)),img=h('img')
   img.src=prints[t];img.alt='';img.draggable=false
   c.setAttribute('aria-label',[num,title,name].join(' · '))
   if(t===current)c.setAttribute('aria-current','location')
   c.append(img,h('b','',num+(t in book?' ✦':'')),h('span','',title),h('small','',name))
   grid.append(c)
  }
  earlier.disabled=start===0;later.disabled=end===list.length
  page.textContent=(list.length?(start+1)+'–'+end:'0')+'  /  '+list.length
 }
 el.append(top,query,filters,grid,foot)
 query.oninput=()=>select()
 select(true)
 return el
}
