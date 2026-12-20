// SPDX-License-Identifier: MIT
// Celestial engraving. All coordinates are part of the drawing, not a real chart.
const sparkle=(x,y,r,color,alpha=1)=>`<path transform="translate(${x} ${y}) scale(${r})" opacity="${alpha}" fill="${color}" stroke="none" d="M0 -1Q.065 -.09 .69 0Q.06 .08 0 1Q-.085 .08 -.69 0Q-.07 -.08 0 -1Z"/>`
const orbit=(radius,line,color,width,extra='')=>`<circle cx="400" cy="300" r="${radius}" stroke-width="${width}" stroke="${color}" opacity="${line}" ${extra}/>`
export function engrave(){
  let seed=1652
  const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  let stars=''
  for(let i=0;i<402;i++){
    const x=next()*1600,y=next()*1030,r=next(),c=i%8?'#b2e4ec':'#ffcf95'
    const alpha=(.15+.56*next())*((x<660&&y>150&&y<830)?.30:1)
    stars+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.31+r*r*1.18).toFixed(1)}" fill="${c}" opacity="${alpha.toFixed(2)}"/>`
    if(alpha>.53&&i%7===0)stars+=sparkle(x,y,4+6*next(),c,.68)
  }
  document.getElementById('ceiling').innerHTML=`<svg viewBox="0 0 1600 1030" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="belt"><stop stop-color="#e4cd98" stop-opacity=".06"/><stop offset=".35" stop-color="#dbc490" stop-opacity=".23"/><stop offset=".7" stop-color="#87cecd" stop-opacity=".33"/><stop offset="1" stop-color="#84bdc9" stop-opacity=".10"/></linearGradient></defs>
    <g fill="none" stroke="url(#belt)">
      <g opacity=".45">
        <circle cx="1120" cy="458" r="625" stroke-dasharray="2 10"/>
        <circle cx="1120" cy="458" r="612"/>
        <circle cx="1120" cy="458" r="590" stroke-dasharray="42 14 4 14"/>
        <circle cx="1120" cy="458" r="480"/>
        <circle cx="1120" cy="458" r="477"/>
        <circle cx="1120" cy="458" r="465" stroke-dasharray="2 8"/>
      </g>
      <path opacity=".54" d="M-25 776Q499 1142 1665 254M-60 753Q569 1119 1660 233"/>
      <path opacity=".5" d="M533 -65Q767 493 1693 753M-36 213Q551 79 847 -84M-50 230Q408 135 652 -27"/>
      <path stroke-dasharray="5 9" d="M-24 801Q445 1194 1640 321"/>
    </g>
    ${stars}
    <g fill="none" stroke="#c4e3df" opacity=".24" stroke-width="1.05"><path d="M1532 152 1481 188 1444 154 1384 198 1411 245 1481 188"/><path d="M33 817 86 778 160 784 191 746 243 770"/><path d="M583 157 631 245 677 202 709 228 739 196"/></g>
    ${[[1532,152],[1481,188],[1444,154],[1384,198],[1411,245],[33,817],[86,778],[160,784],[191,746],[243,770],[583,157],[631,245],[677,202],[709,228],[739,196]].map(([x,y],i)=>sparkle(x,y,[5,10,4,7][i%4],i%2?'#f6dc99':'#c9e5e2',.73)).join('')}
  </svg>`
  const gold='#f3c987', aqua='#a1dbd2'
  let marks=''
  for(let i=0;i<180;i++){
    const length=i%15===0?14:i%5===0?8:3.4
    marks+=`<path transform="rotate(${2*i} 400 300)" d="M400 36v${length}" stroke="${i%15?gold:'#ffdfaa'}" opacity="${i%15?'.45':'.81'}" stroke-width="${i%15?1:1.6}"/>`
  }
  let nodes=''
  for(let [x,y,size] of [[239,115,2],[492,54,1.6],[581,125,4],[616,414,2],[329,540,3],[169,400,1.3],[481,495,2],[530,240,2],[225,276,2.6],[292,179,1.6],[557,325,1.6],[566,154,1.7],[264,454,1.6]]){
    nodes+=sparkle(x,y,size*2.4,gold,.76)
  }
  document.querySelector('.dial').innerHTML=`<svg viewBox="0 0 800 600" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g stroke="${aqua}" opacity=".21" stroke-width=".8">
      <path d="M115 300H685M400 15V585" stroke-dasharray="2 7"/>
      <ellipse cx="400" cy="300" rx="230" ry="151"/>
      <ellipse cx="400" cy="300" rx="230" ry="72"/>
      <ellipse cx="400" cy="300" rx="136" ry="230"/>
      <ellipse cx="400" cy="300" rx="65" ry="230"/>
      <ellipse cx="400" cy="300" rx="198" ry="230"/>
    </g>
    ${orbit(230,.37,aqua,1.1)}
    ${orbit(234,.24,aqua,.75)}
    ${orbit(253,.26,gold,.9,'stroke-dasharray="1 5"')}
    ${orbit(267,.51,gold,1.05)}
    ${orbit(272,.29,gold,.95)}
    ${marks}
    <g stroke="${gold}" opacity=".49" transform="rotate(-21 400 300)">
      <ellipse cx="400" cy="300" rx="372" ry="143" stroke-width="1"/>
      <ellipse cx="400" cy="300" rx="383" ry="150" stroke-width=".7" stroke-dasharray="5 10"/>
      <circle cx="28" cy="300" r="3.1" fill="${gold}"/>
      <circle cx="772" cy="300" r="4.8" fill="${gold}"/>
    </g>
    <g fill="${gold}" font-family="Georgia,serif" text-anchor="middle" font-size="14" letter-spacing="1" opacity=".83">
      <text x="400" y="18">N</text><text x="687" y="305">E</text>
      <text x="400" y="592">S</text><text x="113" y="305">W</text>
    </g>
    <g fill="${gold}" opacity=".91">
      <path d="M400 24l-5 13 5-3 5 3zM400 576l-5-13 5 3 5-3zM124 300l13 5-3-5 3-5zM676 300l-13 5 3-5-3-5z"/>
    </g>
    ${nodes}
    <g id="needle"><circle cx="400" cy="31" r="6.5" fill="#184155" stroke="${gold}" stroke-width="1.35"/><circle cx="400" cy="31" r="2.55" fill="${gold}"/></g>
    ${sparkle(678,153,13,'#f9dfa4')}${sparkle(168,466,10,'#f0d498')}
    ${sparkle(132,210,6,'#a6d5d0')}${sparkle(633,499,7,'#a6d5d0')}
   </svg>`
}
