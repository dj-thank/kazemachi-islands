// A ticket-sized view of the archipelago. Geometry mirrors the phase and current weather.
export const weatherName={clear:['快晴','Clear'],cloud:['雲の道','Cloudy'],wind:['追い風','Tailwind'],rain:['通り雨','Showers'],mist:['薄霧','Mist']}
const palette=[
 ['#12213e','#425485','#83bcee','#ffde98','#0a1b34'],
 ['#71528e','#ed9580','#ffdfb4','#fff5ce','#432d5d'],
 ['#187fab','#68d3da','#ffedbb','#ffed9d','#16546c'],
 ['#2865a6','#48b7cb','#c2eddf','#ffebae','#125079'],
 ['#803f76','#e06e74','#ffce8c','#fff1b8','#41295b'],
 ['#142243','#2c4279','#788dc1','#ffda81','#131e3f']
]
export function skyprint(c,t,weather){
 const [hi,med,lo,light,ink]=palette[c.phaseIndex],night=c.hour<5||c.hour>19
 let stars='',town='',lights='',sea='',clouds=''
 for(let i=0;i<25;i++){
  const x=(i*149+t*13)%640,y=(i*47+19)%107+6
  stars+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%3===0?1.15:.66)+'" fill="#fffae2"/>'
 }
 for(let i=0;i<14;i++){
  const x=(i*71+t*3)%660-20,y=(i*47+1)%74+34,w=16+i%4*9
  clouds+='<path d="M0 0q6 -6 12 -4q9 -16 19 0q8 -3 15 4Z" transform="translate('+x+' '+y+') scale('+(w/35)+')" />'
 }
 for(let i=0;i<32;i++){
  const x=(i*113+t)%660,y=145+i*13%42
  sea+='<path d="M'+x+' '+y+'h'+(7+i*7%36)+'" stroke="'+(i%3?lo:light)+'" opacity=".46"/>'
 }
 for(let i=0;i<26;i++){
  const x=170+i*19,h=9+((i*23+t)%34),y=141-h,w=12+(i*7)%17
  town+='<path fill="'+(i%2?ink:hi)+'" d="M'+x+' 144v-'+h+'h'+w+'v'+h+'z M'+(x-3)+' '+(y+3)+'l'+(w/2+3)+' -8l'+(w/2+3)+' 8Z"/>'
  for(let j=0;j<2;j++)lights+='<path stroke-width="2" stroke="'+(j?light:lo)+'" d="M'+(x+4+j*6)+' '+(y+7)+'v4"/>'
 }
 return `<svg viewBox="0 0 640 186" class="td-print" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="td-rise" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${hi}"/><stop offset=".48" stop-color="${med}"/><stop offset=".8" stop-color="${lo}"/></linearGradient><linearGradient id="td-in" x1="0" x2="1"><stop stop-color="#081e33" stop-opacity=".94"/><stop offset="1" stop-color="#012034" stop-opacity="0"/></linearGradient></defs>
 <path fill="url(#td-rise)" d="M0 0h640v186H0z"/>
 <g opacity="${night?.98:.16}">${stars}</g>
 <circle cx="470" cy="59" r="41" fill="${light}" opacity=".14"/><circle cx="470" cy="59" r="28" fill="${light}"/>
 ${night?'<circle cx="484" cy="49" r="23.5" fill="'+hi+'"/>':''}
 <g fill="${lo}" opacity="${weather.type==='cloud'?.55:.24}">${clouds}</g>
 <path d="M0 131Q70 71 132 109T268 96Q320 66 421 119L493 99L531 113L604 84L640 94V186H0Z" fill="${hi}" opacity=".5"/>
 <g fill="${ink}">${town}<path d="M0 142H640V186H0z"/></g><g>${lights}</g>
 <g fill="none" stroke="${ink}" stroke-width="3"><path d="M260 72Q445 145 640 53M300 86v47M367 101v32M510 96v37M596 72v67"/></g>
 <g fill="${light}" stroke="${ink}" stroke-width="3" transform="translate(393 101) rotate(3)">
 <rect width="26" height="11" y="-10" rx="4"/><rect x="25" width="26" height="11" y="-10" rx="4"/><rect x="50" width="26" height="11" y="-10" rx="4"/></g>
 <g fill="${ink}"><path d="M548 143l7-85h12l7 85zm1-90 12-13 13 13zm2 12h20v5h-20z"/><rect x="552" y="52" width="18" height="14" rx="1"/></g>
 <path d="M556 54h10v8h-10z" fill="${light}"/><path fill="${light}" d="M560 58 454 49V68Z" opacity=".3"/>
 ${sea}<path d="M0 0h455v186H0z" fill="url(#td-in)"/>
 <g stroke-width="1.8" stroke="${ink}" fill="none"><path d="M350 54q7-3 10 2q2-7 9-9m11-10q6-2 10 3q1-6 8-7"/></g>
 </svg>`
}
export function rose(c){
 const rot=c.fraction*360
 const segments=Array.from({length:24},(_,i)=>'<path transform="rotate('+i*15+' 28 28)" d="M28 3v'+(i%6?2:5)+'" stroke-width="'+(i%6?1:2)+'"/>').join('')
 return `<svg class="td-rose" width="54" height="54" aria-hidden="true" viewBox="0 0 56 56" fill="none" stroke="currentColor"><circle cx="28" cy="28" r="27" opacity=".6"/>${segments}<circle cx="28" cy="28" r="17" opacity=".38"/><g transform="rotate(${rot} 28 28)"><path fill="#82ece1" stroke="none" d="m28 9 4 19-4 15-4-15z"/><circle cx="28" cy="10" r="3.2" fill="#ffdf95"/><path fill="#ed9767" d="m23 30 5-20 5 20-5-3z" stroke="none"/></g><circle cx="28" cy="28" r="2.6" fill="#fff0bf"/></svg>`
}
