// The loading scene precedes both embedded libraries, including over a slow link.
// Use compositor-only motion. The first geometry build does not run a JS timeline.
export function departure(html){
 const start=html.indexOf('<div id="boot"><div id="bootText">')
 if(start<0)throw Error('unknown boarding gate')
 const end=html.indexOf('<script>',start)
 let i=53
 const r=()=>((i=(i*16807)%2147483647)/2147483647)
 const stars=Array.from({length:125},(_,i)=>{
  const x=96*r()+2,y=96*r()+2
  if(Math.pow((x-50)*.53,2)+Math.pow(y-50,2)<171)return ''
  const scale=i%13===2?6:1+r()*2
  return '<i style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(2)+'%;width:'+scale.toFixed(2)+'px;opacity:'+(r()*.74+.16).toFixed(2)+'"></i>'
 }).join('')
 const feather='<g stroke="#e9b46d" stroke-width="1.2" fill="#fff9db" stroke-linejoin="round"><path d="M-18 1Q-52 0-80-25C-78-13-72-7-64-4L-73-6Q-68 4-53 7L-61 8Q-49 16-31 11L-20 8Z"/><path fill="none" stroke-linecap="round" d="M-38 2Q-57-2-67-12M-38 6Q-51 6-58 2"/></g>'
 const mark='<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect fill="#153051" width="32" height="32" rx="8"/><path fill="#fff2d1" d="M4 8h24L16 18zM4 10l12 10 12-10v14H4z"/><circle fill="#ee7542" cx="16" cy="17" r="4"/><path fill="#fff3cb" d="m16 14 1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/></svg>'
 const css=`
 #boot{inset:0;z-index:214000;isolation:isolate;overflow:hidden;color:#fff8df;background:radial-gradient(ellipse at 53% 151%,#ef9571 2%,#7b518f 32%,transparent 65%),radial-gradient(ellipse at 50% 54%,#194975,#0c2342 61%,#09162d)}
 #boot:not([hidden]){display:grid;align-items:center;justify-items:center;place-items:center}
 #boot [hidden],#boot[hidden]{display:none!important}
 #boot .is-airmail{position:relative;width:100%;text-align:center;padding:24px;margin:0;box-sizing:border-box}
 #bootStars{z-index:-2;position:absolute;inset:0;animation:mailGleam 3s linear infinite alternate}
 #bootStars i{position:absolute;aspect-ratio:1;display:block;background:#ffefbb;border-radius:50%}
 #bootStars i:nth-child(8n){background:#8df6ff}
 #bootStars i[style*="6.00px"]{border-radius:0;transform:rotate(45deg);box-shadow:0 0 11px #ffd570}
 #boot .is-airmail>svg{display:block;position:relative;width:min(32vh,270px);height:auto;margin:0 auto min(2.3vh,16px);overflow:visible}
 #boot .is-airmail b{color:#ffe298;font:700 clamp(10px,1.75vh,13px)/1.5 "Segoe UI",system-ui,sans-serif;letter-spacing:.28em}
 #boot .is-airmail strong{margin:clamp(5px,2vh,18px) auto 0;display:block;max-width:94%;font:700 clamp(26px,min(8.6vw,6vh),48px)/1.35 "Yu Mincho","Hiragino Mincho ProN",Georgia,serif;letter-spacing:.15em;padding-left:.15em}
 #boot .is-airmail:lang(en) strong{letter-spacing:-.02em;padding:0}
 #boot #bootText{font:600 clamp(12px,min(2vw,2.35vh),15px)/1.55 "Yu Gothic UI",system-ui,sans-serif;color:#fffbeb;max-width:88%;margin:min(2.4vh,19px) auto 0}
 #boot #bootText img{display:block;width:auto;height:auto;max-height:57dvh;max-width:95%;object-fit:contain;margin:0 auto}
 #boot .is-airmail:has(#bootText img)>:not(#bootText),#boot .is-airmail[data-error]>:not(#bootText){display:none}
 #boot .is-airmail[data-error]{max-height:100%;overflow:auto}
 #mailFlight{position:relative;display:block;width:min(180px,42%);height:2px;margin:min(3.8vh,27px) auto 0;background:linear-gradient(90deg,transparent,#ffd67e82,transparent);overflow:hidden;border-radius:2px}
 #mailFlight:before{content:"";display:block;position:absolute;inset:0;background:linear-gradient(90deg,transparent 35%,#ffdb91 48%,#fffbd9 52%,transparent 65%);animation:mailPulse 2.25s ease-in-out infinite}
 #waitingLetter{display:block;position:absolute;width:min(32vh,270px);left:50%;top:min(14vh,112px);margin:0;transform:translate(-50%,-50%)}
 #waitingLetter svg{width:100%;display:block;overflow:visible;transform:rotate(-7deg);animation:mailFloat 2.5s ease-in-out infinite alternate}
 #mailRoute{z-index:-1;position:absolute;inset:auto 0 -15px;width:100%;height:min(22vh,235px);filter:drop-shadow(0 -5px 26px #ffb67b20)}
 @keyframes mailGleam{to{opacity:.47}}
 @keyframes mailPulse{from{transform:translateX(-70%)}to{transform:translateX(70%)}}
 @keyframes mailFloat{0%{transform:translateY(3%) rotate(-6deg)}68%{transform:translateY(-5%) rotate(5deg)}100%{transform:translateY(-4%) rotate(1deg)}}
 @media(prefers-reduced-motion:reduce){#bootStars,#waitingLetter svg,#mailFlight:before{animation:none}}
 @media(max-height:380px){#boot .is-airmail{padding:12px}#waitingLetter{top:14vh}#boot .is-airmail>svg,#waitingLetter{width:28vh}#boot #bootText{margin-top:5px}}
 `
 const gate=`<div id="boot" lang="ja" aria-live="polite">
 <span id="bootStars" aria-hidden="true">${stars}</span>
 <svg xmlns="http://www.w3.org/2000/svg" id="mailRoute" viewBox="0 0 1280 220" preserveAspectRatio="none" aria-hidden="true">
 <g fill="none" stroke-width=".75"><path stroke="#ffdd8c66" d="M-10 20Q319 240 656 136T1290 8"/><path stroke="#9cdfdf99" d="M-10 42Q329 235 640 166T1290 20"/><path stroke="#fff0bdb3" stroke-dasharray="5 10" d="M-10 30Q313 247 656 147T1290 12"/></g>
 <g fill="#ffedb3"><circle cx="136" cy="104" r="2.6"/><circle cx="340" cy="168" r="3"/><circle cx="702" cy="133" r="3"/><circle cx="1150" cy="30" r="3"/></g></svg>
 <section class="is-airmail">
 <svg viewBox="-120 -80 240 160" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <g fill="none" stroke="#ffdd987a" stroke-width=".7"><circle r="68"/><circle r="63" stroke-dasharray="2 4"/><ellipse rx="108" ry="35" transform="rotate(-16)" stroke="#91edf699"/></g>
 <g fill="#ffdc83"><path d="M0-78 3-71 10-68 3-65 0-58-3-65-10-68-3-71ZM-77 36l2 6 5 2-5 2-2 6-2-6-5-2 5-2ZM79-49l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5Z"/><circle cx="-45" cy="-51" r="2.3"/><circle cx="39" cy="56" r="2.3"/></g><circle fill="#79e8eb" r="3" cx="95" cy="-12"/></svg>
 <span id="waitingLetter" aria-hidden="true"><svg viewBox="-120 -80 240 160" xmlns="http://www.w3.org/2000/svg">
 ${feather}<g transform="scale(-1 1)">${feather}</g>
 <rect x="-33" y="-22" width="66" height="44" rx="4" fill="#fff4d3" stroke="#dab06e"/>
 <path d="M-32 21-5-2Q0-6 5-2L32 21" stroke="#cd9f61" fill="#ffe5b3"/>
 <path d="m-33-18 29 23q4 3 8 0l29-23" stroke="#ba8a4c" fill="#fff9e4"/>
 <circle cy="4" r="8" fill="#ce4d36"/><circle cy="4" r="6" stroke="#f18b55" fill="none"/>
 <path fill="#ffdb80" d="M0-1 1.5 2.5 5 4 1.5 5.5 0 9-1.5 5.5-5 4-1.5 2.5Z"/></svg></span>
 <b>SKY POST　/　夏 季 便</b>
 <strong id="departureName">風待ち群島</strong>
 <div id="bootText">五百の街に、灯りをともしています。</div>
 <span id="mailFlight" aria-hidden="true"></span>
 </section></div><script>(()=>{const b=document.getElementById('boot');let s;try{s=localStorage.getItem('kazemachi.festival.language')}catch{}const lang=[new URL(location.href).searchParams.get('lang'),s].find(l=>['en','ja'].includes(l))||(navigator.language.startsWith('ja')?'ja':'en');b.lang=lang;
 if(lang==='en'){document.getElementById('departureName').textContent='Kazemachi Islands';document.getElementById('bootText').textContent='Lighting the lanterns in 500 towns…';b.querySelector('b').textContent='SKY POST　/　SUMMER'}
 new MutationObserver(()=>b.querySelector('section').setAttribute('data-error','')).observe(document.getElementById('bootText'),{childList:true});
 })()</script>`
 return (html.slice(0,start)+gate+html.slice(end)).replace('<link rel="icon" href="data:,">',()=>'<link rel="icon" href="data:image/svg+xml;base64,'+Buffer.from(mark).toString('base64')+'">').replace('</style>',()=>css+'</style>')
}
