import {game,gameLimit,inks,letter} from './games.mjs'
import {stories,hasGame,zoneTints} from './chapters.mjs'
import {seal,logbook} from './logbook.mjs'
import {read,save} from './social.mjs'
import {reflect} from './harbor.mjs'
import {MARKET,HALL,RAIL} from './ensemble.mjs'
const $=s=>document.getElementById(s)
const make=(tag,txt='',c='')=>{let x=document.createElement(tag);x.textContent=txt;x.className=c;return x}
const uid=()=>crypto.randomUUID?.()||Math.random().toString(36).slice(2).padEnd(8,'0')
const later=(a,b)=>!!a&&(!b||a.rev>b.rev||a.rev===b.rev&&a.author>b.author)
const isMove=p=>typeof p?.play==='string'
function paintBoard(g,doMove,listen){
 const {id,f,labels,small,names}=g
 const box=$('board50'),focused=document.activeElement?.dataset.play
 box.replaceChildren();box.className='puzzle'+f
 const grid=make('div','','keypad')
 if(f===3){
 const map=document.createElementNS('http://www.w3.org/2000/svg','svg')
 map.setAttribute('viewBox','0 0 100 100');map.setAttribute('preserveAspectRatio','none')
 map.setAttribute('aria-hidden','true')
 g.edges.forEach((pair,k)=>{
 const [[x,y],[u,v]]=pair.map(i=>g.pts[i])
 const l=document.createElementNS(map.namespaceURI,'line')
 for(let [key,n] of Object.entries({x1:x,y1:y,x2:u,y2:v}))l.setAttribute(key,n)
 if(g.used.includes(k))l.classList.add('inked')
 map.append(l)
 })
 grid.append(map)
 }
 if(f===5){
 let score=make('div','','echoRow'),demo=make('button','▷ お手本')
 demo.id='hear50';demo.onclick=listen
 score.append(demo)
 g.tune.forEach((i,j)=>{
 let bead=make('b',j<g.at?letter[i]:'·')
 bead.style.setProperty('--key',inks[i]);bead.classList.toggle('lit',j<g.at)
 score.append(bead)
 })
 box.append(score)
 }
 if(f===7){
 let water=make('div','','waters')
 water.style.setProperty('--wide',g.wide)
 water.setAttribute('role','img')
 let legend=[]
 for(let [j,t] of [...g.grid.join('')].entries()){
 const reached=(t==='1'||t==='2')&&g.visited[Number(t)-1]
 const label=reached?'✓':({'G':'⚑','S':'出','#':'◆','1':'①','2':'②','.' :''}[t])
 if(t!=='.'||j===g.at)legend.push((Math.floor(j/g.wide)+1)+'行'+(1+j%g.wide)+'列 '+(j===g.at?'現在地 ':'')+({'G':'旗','S':'出発地','#':'岩','1':'第一の港','2':'第二の港'}[t]||''))
 let cell=make('span',j===g.at?'▲':label,j===g.at?'vessel':t==='#'?'rock':t==='G'?'pier':reached?'landed':'')
 water.append(cell)
 }
 water.ariaLabel=legend.join('、')
 box.append(water)
 }
 labels.forEach((label,i)=>{
 const btn=make('button'),ink=inks[i%4]
 btn.dataset.play=i
 btn.style.setProperty('--key',ink)
 const selected=g.first===i||g.last===i||g.shown?.includes(i)
 const done=f===2?g.matched.includes(i):f===3?g.stars.includes(i):![6,7].includes(f)&&g.bits[i]
 btn.classList.toggle('reached',done)
 btn.classList.toggle('selected',!!selected)
 if(f===2&&done)btn.disabled=true
 if(f===3){btn.style.left=g.pts[i][0]+'%';btn.style.top=g.pts[i][1]+'%'}
 if(f===9){
 let level=make('i','','level')
 level.style.height=100*g.amount[i]/g.caps[i]+'%'
 btn.append(level)
 }
 const caption=f===5?letter[i]:g.linked===false?undefined:small?.[i]
 const glyph=make('b',label)
 if([0,1,4].includes(f)){
 glyph.className='dialIcon'
 const icon=f===1?'<path d="M12 23V18Q12 12 18 12H23"/>':f===0?'<path d="M12 22V3M4 11L12 3 20 11"/>':'<path d="M12 2 21 9 17 20 7 20 3 9Z" fill="'+(g.state[i]?'currentColor':'none')+'"/><path stroke="'+(g.state[i]?'white':'currentColor')+'" stroke-width="1.2" d="M8 10 12 6 16 10"/>'
 glyph.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+(f===1?3.7:2.35)+'" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate('+(f===4?0:g.state[i]*90)+'deg)">'+icon+'</svg>'
 }
 btn.append(glyph)
 if(caption!==undefined)btn.append(make('small',caption))
 if([0,1,4].includes(f))btn.append(make('span',letter[i],'keyIndex'))
 btn.setAttribute('aria-label',[names?.[i]||letter[i],names?.[i]===label?'':label,caption||'',selected?'選択中':done?'達成':''].filter(Boolean).join(' '))
 btn.title=[0,1,4].includes(f)?(letter[i]+' を押すと '+(caption||letter[i])+' が変わります'):btn.ariaLabel
 btn.onclick=()=>doMove(i)
 grid.append(btn)
 })
 box.append(grid)
 if(focused!==undefined)box.querySelector('[data-play="'+focused+'"]')?.focus({preventScroll:true})
}
export function puzzles(ctx){
 const {social,where,sceneOf,lib,notify,play}=ctx
 const me=social.myself
 const log=logbook({...ctx,repaint:()=>update(true)})
 const dock=$('play50')
 let here=-1,frame=null,state=null,live=null,progress='',help=false,participant=false,collapsed=false,sequence=0,updating=false,party=-1
 let hallCount=0,previous=-1
 function measure(beat){
 if(me.d!==HALL||!me.part?.score||beat===-1){previous=-1;hallCount=0;return}
 if(beat===previous)return
 hallCount=beat===(previous+1)%8?hallCount+1:1
 previous=beat
 if(hallCount>=8)log.stamp(HALL)
 }
 function fold(shut){
 collapsed=shut
 $('shrink50').setAttribute('aria-expanded',String(!shut))
 $('shrink50').setAttribute('aria-label',shut?'遊びを開く':'遊びをたたむ')
 $('shrink50').textContent=shut?'⌃':'⌄'
 $('inside50').hidden=shut
 document.body.classList.toggle('small50',shut)
 if(shut)sequence++
 }
 $('shrink50').onclick=()=>fold(!collapsed)
 const noise=['marimba','drum','piano','harp']
 function listen(){
 if(!state||state.f!==5||state.done)return
 const token=++sequence,id=here
 const notes=state.tune
 function light(j){
 if(token!==sequence||id!==here)return
 let pad=$('board50')
 for(let b of pad.querySelectorAll('[data-play]'))b.classList.toggle('sing',+b.dataset.play===notes[j])
 let row=pad.querySelector('.echoRow')
 if(!row)return
 for(let [i,bead] of [...row.querySelectorAll('b')].entries()){
 bead.classList.toggle('lit',i<state.at||i===j);bead.textContent=i<state.at||i===j?letter[notes[i]]:'·'
 }
 if(j<notes.length){
 play(noise[notes[j]],.44)
 setTimeout(()=>light(j+1),540)
 }
 }
 light(0)
 }
 function render(){
 const g=state,s=stories[here],won=log.has(here)
 dock.dataset.city=s.code;dock.dataset.finished=String(g.done);dock.dataset.moves=progress
 dock.style.setProperty('--local',zoneTints[s.area])
 $('crest50').innerHTML=seal(here,!won)
 $('activity50').textContent=s.code+'　'+s.landmark+(won?'　✓':'')
 $('goal50').textContent=s.goal
 $('instructions50').textContent=g.info
 $('status50').textContent=g.status
 $('tools50').hidden=$('board50').hidden=$('instructions50').hidden=$('status50').hidden=g.done
 $('finish50').hidden=!g.done
 $('undo50').disabled=!progress.length
 $('clear50').disabled=!progress.length
 $('hint50').setAttribute('aria-pressed',String(help))
 $('assist50').hidden=!help||g.done
 if(g.done){
 $('outcome50').textContent=won?s.finale:('仲間が達成しました。もう一度遊ぶと、自分の印を集められます。')
 $('continue50').textContent=log.count===50?'50地区の旅券を見る':won?'次の街へ　→':'未達成の街へ　→'
 $('board50').replaceChildren()
 }else{
 paintBoard(g,act,listen)
 if(help){
 let k=g.move
 let back=k===-1||k==null
 const info=back?'「一手戻す」で前の状態へ。':(g.f===2?g.names[k]:'「'+(g.names?.[k]||letter[k])+'」')+'を選んでみよう。'
 $('assist50').textContent=info
 if(!back)$('board50').querySelector('[data-play="'+k+'"]')?.classList.add('suggest')
 else $('undo50').classList.add('suggest')
 }
 }
 if(!help||g.move!==-1)$('undo50').classList.remove('suggest')
 reflect(sceneOf(),lib,here,g,won)
 }
 function stalePartClear(){
 // Do not show a partner who is only watching the next round as a contributor.
 social.setPart(null)
 }
 function sync(id){
 // The longest logical clock wins. Actor id provides a total order on concurrent taps.
 let other=live
 for(let p of social.players())if(p.d===id&&isMove(p.part)&&later(p.part,other))other=p.part
 if(!other||!later(other,live))return false
 participant=participant&&live?.run===other.run
 const ex=progress
 progress=other.play;live=other;help=false;sequence++
 if(participant){save('draft.'+id,progress);social.hold(other)}
 else if(me.part?.run&&me.part.run!==other.run)stalePartClear()
 return ex!==progress||!state
 }
 function update(force=false){
 if(updating)return
 updating=true
 try{
 const id=where().id
 const changed=id!==here||frame!==sceneOf()
 if(changed){
 here=id;frame=sceneOf();live=null;progress='';participant=false;state=null;help=false;party=-1
 sequence++;fold(false)
 if(hasGame(id)){
 const old=read('draft.'+id,'')
 if(typeof old==='string'&&/^[0-7]{0,160}$/.test(old))progress=old
 }
 }
 dock.hidden=!hasGame(id)||me.spot>=12
 document.body.classList.toggle('playing50',!dock.hidden)
 if(!me.part?.score){previous=-1;hallCount=0}
 if(id===MARKET&&me.spot===5&&Number.isInteger(me.part?.flower))log.stamp(id)
 if(changed||force)log.refresh()
 if(!hasGame(id))return
 let players=social.players().filter(p=>p.d===id).length
 if(party!==players){party=players;$('party50').textContent=players>1?players+'人で共有':'ひとり';$('party50').title=players>1?'同じ街の全員がこの盤面で遊びます。':'同じ街に仲間が来ると一緒に遊べます。'}
 let fresh=sync(id)
 if(fresh||changed||force||!state){
 state=game(here,progress,help)
 if(state.done&&participant)log.stamp(here)
 render()
 }
 }finally{updating=false}
 }
 function send(input){
 let prev=live
 sequence++;help=false;progress=input
 const author=me.id,rev=(prev?.rev||0)+1
 const run=prev&&input?prev.run:uid()
 live={play:input,author,run,rev}
 participant=!!progress
 save('draft.'+here,progress)
 social.setPart(live)
 update(true)
 }
 function act(k){
 if(!state||state.done||k<0||k>=state.labels.length||dock.hidden)return
 if(progress.length>=gameLimit){notify('手数が上限に達しました。一手戻すか、やり直してください。');return}
 if(state.f===5)play(noise[k],.48)
 else play('select',.143)
 ctx.flash?.(k);send(progress+k)
 }
 $('clear50').onclick=$('again50').onclick=()=>send('')
 $('continue50').onclick=log.advance
 $('undo50').onclick=()=>{if(progress)send(progress.slice(0,-1))}
 $('hint50').onclick=()=>{if(state){help=!help;update(true)}}
 function interact(obj){
 if(dock.hidden||!state||!Number.isInteger(obj.userData.control))return false
 if(collapsed)fold(false)
 if(!state.done)act(obj.userData.control)
 return true
 }
 function separate(){
 // A spectator never inherits the other group's draft or a seal when leaving.
 live=null;participant=false;frame=null;sequence++;update(true)
 }
 return {update,measure,interact,separate,hasStamp:log.has,board:()=>live,next:log.next,rail:()=>log.stamp(RAIL),open:log.open,close:log.close,
 decorate(copy){if(state)reflect(copy,lib,here,state,log.has(here))}}
}
