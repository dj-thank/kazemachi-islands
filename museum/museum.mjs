// SPDX-License-Identifier: MIT
import {townCraftInfo} from '../atelier/town-boxes.mjs'
import {enTown} from '../work/voyager/bloomnight/postmarks.mjs'
import englishStories from './stories.en.txt'
import {guide,tradeLabels} from './notes.mjs'
import {words,shortcuts} from './locale.mjs'
import {engrave} from './sky.mjs'
import {mountViewer} from './viewport.mjs'

const el=id=>document.getElementById(id)
const all=selector=>Array.from(document.querySelectorAll(selector))
const create=(tag,name,text)=>{
  const node=document.createElement(tag)
  if(name)node.className=name
  if(text!=null)node.textContent=text
  return node
}
const count=501
const valid=x=>Number.isInteger(x)&&x>=0&&x<count
const serial=x=>String(x).padStart(3,'0')
const wrap=x=>(x%count+count)%count
const normalize=s=>s.normalize('NFKC').toLowerCase().trim()
const photos=JSON.parse(el('images').textContent)
el('images').remove()
const captions=englishStories.trim().split(/\r?\n/).map(row=>row.slice(4))
const entries=Array.from({length:count},(_,id)=>{
  const data=townCraftInfo(id)
  const {name,cue}=guide(data)
  const title=[data.title.replace(/^\d+\s+/,''),enTown(id)]
  const motif=[data.motif,name]
  const story=[data.story,captions[id]]
  const family=tradeLabels[data.kind]
  const image=photos[id]
  const words=normalize([serial(id),...title,...motif,...story,...cue,...family,data.zone,data.tradition].join(' '))
  return {id,title,kind:data.kind,motif,story,cue,family,image,words}
})

const storageKey='kazemachi.atlas.v1'
const prefs={language:'ja',saved:[],lite:null}
try{
  const data=JSON.parse(localStorage.getItem(storageKey))
  if(data?.language==='en')prefs.language='en'
  if(typeof data?.lite==='boolean')prefs.lite=data.lite
  if(Array.isArray(data?.saved))prefs.saved=[...new Set(data.saved.filter(valid))]
}catch{}
function store(){
  try{localStorage.setItem(storageKey,JSON.stringify(prefs));return true}
  catch{return false}
}
const parameter=new URLSearchParams(location.search).get('lang')
if(parameter==='en'||parameter==='ja')prefs.language=parameter
let lang=prefs.language==='en'?1:0
const t=key=>words[key][lang]
const bookmark=new Set(prefs.saved)
const finder=el('finder'),help=el('instructions')
const towns=el('neighbors')
const marks=el('announcer')
let announcement
function notify(msg){
  marks.textContent=msg
  el('toast').textContent=msg
  el('toast').hidden=false
  clearTimeout(announcement)
  announcement=setTimeout(()=>{el('toast').hidden=true},2550)
}

function stamp(button,key,icon){
  const title=t(key)
  button.setAttribute('aria-label',title)
  button.title=title
  button.dataset.label=key
  if(icon&&button.dataset.ready!==icon){
    button.replaceChildren()
    const ns='http://www.w3.org/2000/svg'
    const svg=document.createElementNS(ns,'svg')
    const use=document.createElementNS(ns,'use')
    svg.setAttribute('class','ic')
    svg.setAttribute('aria-hidden','true')
    use.setAttribute('href','#i-'+icon)
    svg.append(use)
    button.append(svg)
    button.dataset.ready=icon
  }
}
function wordmarks(){
  document.documentElement.lang=prefs.language
  for(const o of all('[data-word]'))o.textContent=t(o.dataset.word)
  for(const o of all('[data-label]')){
    if(o.tagName==='BUTTON')stamp(o,o.dataset.label,o.dataset.icon)
    else o.setAttribute('aria-label',t(o.dataset.label))
  }
  el('language').lang=lang?'ja':'en'
  el('language').textContent=lang?'日本語':'EN'
  el('q').placeholder=t('query')
  const kind=el('filter').value||'all'
  el('filter').replaceChildren(new Option(t('all'),'all'),...tradeLabels.map((s,i)=>new Option(s[lang],String(i))))
  el('filter').value=kind
  el('manual').replaceChildren(...shortcuts.flatMap(([key,meaning])=>[create('dt','',key[lang]),create('dd','',meaning[lang])]))
}

function readAddress(){
  const m=location.hash.match(/^#(?:town[-/])?(\d{1,3})$/i)
  return m&&valid(+m[1])?+m[1]:24
}
let index=readAddress()
let navWidth=0
engrave()
wordmarks()
const viewer=mountViewer({el,t,stamp,prefs,store,notify,isEnglish:()=>lang===1})
function starLabel(){
  const keep=bookmark.has(index)
  stamp(el('star'),keep?'unstar':'star')
  el('star').setAttribute('aria-pressed',String(keep))
}
function medal(row,mode){
  const btn=create('button',mode)
  const text=row.title[lang]
  btn.type='button'
  btn.dataset.entry=row.id
  btn.title=serial(row.id)+' · '+text
  btn.setAttribute('aria-label',btn.title)
  if(row.id===index)btn.setAttribute('aria-current','true')
  const img=create('img')
  img.src=row.image
  img.alt=''
  img.draggable=false
  const label=create('span','name',text)
  const number=create('small','stamp',serial(row.id)+(bookmark.has(row.id)?' ★':''))
  if(mode==='match')label.prepend(number)
  btn.append(img)
  if(mode!=='match')btn.append(number)
  btn.append(label)
  return btn
}
function neighbors(force=false){
  const newWidth=window.innerWidth<595?3:window.innerWidth<1040?5:7
  if(newWidth===navWidth&&!force)return
  navWidth=newWidth
  const items=[]
  for(let off=-Math.floor(navWidth/2);off<=Math.floor(navWidth/2);off++)items.push(medal(entries[wrap(index+off)],'tile'))
  const focused=towns.contains(document.activeElement)
  towns.replaceChildren(...items)
  if(focused)towns.querySelector('[aria-current]').focus({preventScroll:true})
}

function show(update=true){
  clearTimeout(announcement)
  el('toast').hidden=true
  const row=entries[index]
  const num=serial(index)
  const name=row.title[lang]
  document.title=name+'  ·  '+t('world')+'  ·  '+t('title')
  el('number').textContent=num
  el('kind').textContent=row.family[lang]
  el('title').textContent=name
  el('subtitle').lang=lang?'ja':'en'
  el('subtitle').textContent=row.title[1-lang]
  el('story').textContent=row.story[lang]
  el('motif').textContent=row.motif[lang]
  el('cue').textContent=row.cue[lang]
  const link=el('download')
  link.setAttribute('href','models/town-'+num+'.glb')
  link.setAttribute('download','town-'+num+'.glb')
  link.setAttribute('aria-label',t('save')+' · '+name+' · GLB')
  starLabel()
  neighbors(true)
  if(update)viewer.select(row)
  else viewer.setControls()
  marks.textContent=`${num} · ${name} · ${row.motif[lang]}`
}
function navigate(id,{hash=true}={}){
  if(!valid(id))return
  if(finder.open)finder.close()
  if(id!==index){
    index=id
    show()
  }
  if(hash&&location.hash!=='#'+serial(id))location.hash=serial(id)
  if(!viewer.compact()&&window.scrollY>16){
    window.scrollTo({top:0,behavior:'instant'})
  }
}
function step(inc){navigate(wrap(index+inc))}
function onEntryClick(e){
  const b=e.target.closest('button[data-entry]')
  if(b)navigate(Number(b.dataset.entry))
}
el('star').onclick=()=>{
  const add=!bookmark.has(index)
  if(add)bookmark.add(index)
  else bookmark.delete(index)
  prefs.saved=[...bookmark]
  const saved=store()
  starLabel()
  neighbors(true)
  notify(t(add?'added':'removed')+(saved?'':' '+t('temporary')))
}
el('language').onclick=()=>{
  lang=1-lang
  prefs.language=lang?'en':'ja'
  store()
  wordmarks()
  show(false)
}
towns.addEventListener('click',onEntryClick)
el('prev').onclick=el('step-left').onclick=()=>step(-1)
el('next').onclick=el('step-right').onclick=()=>step(1)
window.addEventListener('hashchange',()=>navigate(readAddress(),{hash:false}))
window.addEventListener('resize',()=>neighbors())

let page=0,filtered=[],onlyFavorites=false
function pageSize(){return innerWidth<=795?6:innerWidth<=1120?9:12}
function matches(reset=true){
  const raw=normalize(el('q').value)
  const parts=raw.split(/\s+/)
  const serialSearch=/^(?:#|no\.?\s*|town[- ]?)?\d{1,3}$/.test(raw)
  const id=serialSearch?Number(raw.match(/\d+$/)[0]):-1
  const kind=el('filter').value
  filtered=entries.filter(row=>
    (!onlyFavorites||bookmark.has(row.id))&&
    (kind==='all'||row.kind===Number(kind))&&
    (serialSearch?row.id===id:parts.every(term=>row.words.includes(term))))
  if(reset)page=0
  const size=pageSize()
  const total=filtered.length
  page=Math.min(Math.max(0,Math.ceil(total/size)-1),Math.max(0,page))
  const first=page*size,last=Math.min(first+size,total)
  const box=el('results')
  const end=lang?' of ':' / '
  el('range').textContent=(total?(first+1)+' – '+last:0)+end+total
  el('back').disabled=page===0
  el('ahead').disabled=last>=total
  if(total)box.replaceChildren(...filtered.slice(first,last).map(row=>medal(row,'match')))
  else{
    const p=create('p','',t(onlyFavorites&&!bookmark.size?'noSaved':'empty'))
    p.id='empty';box.replaceChildren(p)
  }
  finder.scrollTop=0
}
function openIndex(){
  if(help.open||finder.open)return
  el('q').value=''
  el('filter').value='all'
  onlyFavorites=false
  el('saved').setAttribute('aria-pressed','false')
  matches()
  finder.showModal()
  el('q').focus({preventScroll:true})
  viewer.refresh()
}
el('open-index').onclick=openIndex
el('saved').onclick=()=>{
  onlyFavorites=!onlyFavorites
  el('saved').setAttribute('aria-pressed',String(onlyFavorites))
  matches()
}
el('q').oninput=()=>matches()
el('q').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&filtered.length>0){
    e.preventDefault()
    navigate(filtered[page*pageSize()].id)
  }
}
el('filter').onchange=()=>matches()
el('back').onclick=()=>{page--;matches(false)}
el('ahead').onclick=()=>{page++;matches(false)}
el('results').addEventListener('click',onEntryClick)
window.addEventListener('resize',()=>{if(finder.open)matches(false)})
el('help').onclick=el('legal').onclick=()=>{
  help.showModal()
  help.scrollTop=0
  viewer.refresh()
}
for(const d of [help,finder]){
  d.querySelector('[data-close]').onclick=()=>d.close()
  d.addEventListener('click',e=>{
    if(e.target!==d)return
    const box=d.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close()
  })
  d.addEventListener('close',()=>viewer.refresh())
}
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing||e.defaultPrevented||help.open||finder.open)return
  if(e.target?.closest?.('select,input,textarea,[contenteditable]'))return
  if(e.key===' '&&e.target?.closest?.('a,button'))return
  const key=e.key.toLowerCase()
  const actions=new Map([[' ','run'],['r','reset'],['0','reset'],['f','expand'],['+','up'],['=','up'],['-','down'],['a','a'],['d','d'],['w','w'],['s','s']])
  let act=actions.get(key)
  if(key==='escape'&&viewer.compact())act='expand'
  if(key==='/')openIndex()
  else if(key==='arrowright'||key==='arrowleft'){
    if(!e.repeat)step(key==='arrowright'?1:-1)
  }else if(act){
    if(!e.repeat||(act!=='run'&&act!=='expand'))viewer.doAction(act)
  }else return
  e.preventDefault()
})
show()

