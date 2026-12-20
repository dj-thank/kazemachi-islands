import {enTown} from './postmarks.mjs'
export const $=id=>document.getElementById(id)
export const htmlText=x=>String(x??'').replace(/[&<>"']/g,p=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[p]))
export const shortLine=s=>Array.from(String(s??'').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/[\s　]+/g,' ').trim()).slice(0,32).join('')
const key='kazemachi.festival.language'
const guess=()=>navigator.language?.toLowerCase().startsWith('ja')?'ja':'en'
function choose(){
 const param=new URL(location.href).searchParams.get('lang')
 if(['ja','en'].includes(param))return param
 try{const k=localStorage.getItem(key);if(k==='ja'||k==='en')return k}catch{}
 return guess()
}
export let english=choose()==='en'
export const say=(ja,en)=>english?en:ja
export const hints=[
 'Watch for a small bird with a letter.',
 'Give the blades a little more wind.',
 'Seven languages. One invitation.',
 'Wave back. Watch the colour travel.',
 'The tracks are still being built.',
 'Someone lives on that whale.',
 'A school of fish follows your light.',
 'An entire town between two pages.',
 'Play the keys with your feet.',
 'It only takes one drop.',
 'Little sparks, one pair of wings.',
 'Turn as you walk to paint the sky.',
 'D, A, high D. Remember?',
 'One reply from every island.',
 'Five hundred letters take the colour of your koi.'
]
export const verbs=['Call the bird','Spin the gate','Call out','Start a wave','Loop the train','Greet the whale','Gather the fish','Pop up the town','Play your song','Water the garden','Spread the wings','Paint a comet','Ring three notes','Call all 500 towns','Call the paper koi']
const ordinal=t=>String(t).padStart(3,'0')
export function place(W,t,long=false){
 if(!english)return long?(t?ordinal(t)+'　':'')+W.short(t):W.short(t)
 return (t&&long?ordinal(t)+'  ·  ':'')+enTown(t)
}
export const spots={glass:'Star Glasshouse',shell:'Fireworks studio',fish:'Star fishing',music:'Wind chimes',ice:'Snow cones',post:'Sky post',lantern:'Lantern house',show:'Sky terrace',ride:'Ferris wheel',light:'Festival guide',gate:'Railway station'}
export const prompts={glass:'Make a keepsake','glass-way':'Go to the glasshouse',shell:'Design fireworks',fish:'Catch a goldfish',music:'Write a melody',ice:'Make shaved ice',post:'Carry a light',lantern:'Float a lantern',show:'Watch the show',ride:'Ride the wheel',light:'Explore the festival',gate:'Find a train'}
export const label=x=>say(x.title,spots[x.id])
export const setLanguage=x=>{
 english=x==='en';document.documentElement.lang=english?'en':'ja'
 try{localStorage.setItem(key,document.documentElement.lang)}catch{}
}
export const two=n=>String(n).padStart(2,'0')
export const hhmm=m=>two(Math.floor(m/60))+':'+two(m%60)
export const nice=(k,s,en)=>'<span data-key="'+k+'">'+say(s,en)+'</span>'
