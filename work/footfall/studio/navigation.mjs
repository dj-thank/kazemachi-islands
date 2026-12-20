import {stories} from './chapters.mjs'
import {districts,neighbors,themes,fmt,point,station} from './atlas.mjs'
import {read,save} from './social.mjs'
const $=s=>document.getElementById(s),el=s=>document.createElement(s)
export function look(d,k){
 if(k===13)return ['群島全景',[0,5420,4450],[0,0,0],56,'500地区を一望。遠くの街をクリックすると、その街まで飛べます。']
 if(k===12)return ['空の旅',point(d,[27,46,116]).toArray(),point(d,[0,11,-46]).toArray(),51,'遠くの街をクリックして飛行　／　地図から全500地区へ']
 return station(d,k)
}
export function navigator500({travel,where,open,goWide,atPort=()=>false,busy=()=>''}){
 const seen=new Set(read('seen',[])),favs=new Set(read('favs',[]))
 let d=where(),filtered=[]
 const map=$('map'),c=map.getContext('2d')
 const pos=t=>[380+t.center.x*.105,214+t.center.z*.062]
 const code=t=>'#'+t.accent.toString(16).padStart(6,'0')
 themes.forEach((t,i)=>$('theme').add(new Option(t[0],i)))
 function stamp(){
 // Preserve discoveries if two tabs reached different streets between visits.
 for(const id of read('seen',[]))if(districts[id])seen.add(id)
 d=where();if(!atPort()){seen.add(d.id);save('seen',[...seen])}
 $('stamps').textContent='訪問 '+seen.size+' / 500　・　お気に入り '+favs.size
 $('title').textContent=d.name;$('meta').dataset.number=fmt(d.id)+' / 500';$('meta').textContent='KAZEMACHI　'+fmt(d.id)+' / 500'
 let yes=favs.has(d.id);$('star').classList.toggle('on',yes);$('star').textContent=yes?'★':'☆'
 $('star').ariaLabel=$('star').title=yes?'お気に入りから外す':'お気に入りに登録'
 if(!$('chart').hidden)refresh()
 }
 function refresh(){
 let q=$('placeName').value.normalize('NFKC').trim(),theme=+$('theme').value,sort=$('sort').value
 let allowed=t=>sort==='fav'?favs.has(t.id):sort==='seen'?seen.has(t.id):sort==='new'?!seen.has(t.id):true
 filtered=districts.filter(t=>(theme===-1||theme===t.kind)&&allowed(t)&&(!q||(t.name+themes[t.kind][1]+(stories[t.id]?.landmark||'')+(stories[t.id]?.goal||'')).includes(q)||fmt(t.id).includes(q)))
 let dist=t=>t.center.distanceTo(d.center)
 if(sort==='near')filtered.sort((x,y)=>dist(x)-dist(y))
 if(/^\d+$/.test(q))filtered.sort((x,y)=>Number(y.id+1===+q)-Number(x.id+1===+q))
 let results=$('results');results.replaceChildren();results.scrollTop=0
 if(!filtered.length)results.textContent='条件に合う地区はありません。'
 for(let t of filtered){
 let b=el('button'),n=el('span'),length=el('small'),i=el('i')
 n.style.setProperty('--c',code(t));n.textContent=fmt(t.id);i.textContent=favs.has(t.id)?'★':seen.has(t.id)?'✓':''
 length.textContent=t===d?'現在地':Math.round(dist(t)).toLocaleString()+' m'
 b.className=t===d?'here':'';b.append(n,document.createTextNode(t.name),i);const activity=busy(t.id);if(activity){const tag=el('em');tag.textContent=activity;b.append(tag)}b.append(length)
 b.onclick=()=>travel(t,0);results.append(b)
 }
 c.clearRect(0,0,760,440)
 for(let j=1;j<6;j++){c.beginPath();c.ellipse(380,214,68*j,40*j,0,0,Math.PI*2);c.strokeStyle='#cbdfeb';c.lineWidth=1.6;c.stroke()}
 for(let t of districts){
 let [x,y]=pos(t);c.fillStyle=filtered.includes(t)?code(t):'#cbdde4'
 c.beginPath();c.arc(x,y,filtered.includes(t)?6:3.7,0,Math.PI*2);c.fill()
 if(favs.has(t.id)||t===d){c.strokeStyle=t===d?'#102d4b':'#e69409';c.lineWidth=t===d?4:2;c.beginPath();c.arc(x,y,t===d?12:9,0,Math.PI*2);c.stroke()}}
 for(let t of filtered){if(!busy(t.id))continue
 let [x,y]=pos(t);c.strokeStyle='#FFFFFF';c.lineWidth=4;c.fillStyle='#6447a7';c.beginPath();c.arc(x,y,15,0,Math.PI*2);c.fill();c.stroke()
 c.fillStyle='#fff';c.font='bold 20px system-ui';c.fillText(t.id===5?'♪':t.id===1?'↗':t.id===2?'✿':'◆',x-8,y+7)}
 $('mapLabel').textContent=filtered.length+' 地区　／　現在地 '+fmt(d.id)
 }
 function target(e){let b=map.getBoundingClientRect(),x=(e.clientX-b.x)*760/b.width,y=(e.clientY-b.y)*440/b.height
 let r=24,best
 for(let t of filtered){let [i,j]=pos(t),v=Math.hypot(x-i,y-j);if(v<r){r=v;best=t}}return best}
 map.onpointermove=e=>{let t=target(e);$('mapLabel').textContent=t?fmt(t.id)+' '+t.name+'　'+(stories[t.id]?.landmark||themes[t.kind][1])+'　'+busy(t.id):filtered.length+' 地区'}
 map.onclick=e=>{let t=target(e);if(t)travel(t,0)}
 $('atlas').onclick=()=>{open('chart');refresh()};$('closeChart').onclick=()=>open('')
 $('placeName').oninput=$('theme').onchange=$('sort').onchange=refresh
 $('wide').onclick=()=>goWide()
 function updateFavorites(){
 const latest=read('favs',[])
 if(!Array.isArray(latest))return
 favs.clear();for(const id of latest)if(districts[id])favs.add(id)
 }
 addEventListener('storage',e=>{if(e.key==='k500.fifty.favs'){updateFavorites();stamp()}})
 $('star').onclick=()=>{updateFavorites();favs.has(d.id)?favs.delete(d.id):favs.add(d.id);save('favs',[...favs]);stamp()}
 $('random').onclick=()=>{let pool=filtered.filter(t=>t!==d);if(pool.length)travel(pool[Math.floor(Math.random()*pool.length)],0);else if(filtered.length)travel(filtered[0],0)}
 $('home').onclick=()=>travel(districts[0],0)
 $('nextport').onclick=()=>{let pool=neighbors(d,10).map(e=>e.d);travel(pool.find(t=>!seen.has(t.id))||pool[0],0)}
 stamp()
 return {stamp,refresh}
}
