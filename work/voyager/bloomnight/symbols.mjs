// Monoline stamps from the pier signs; all controls are labelled in text.
const marks={
 menu:'M4 6h16M4 12h16M4 18h16',
 radio:'M2 19V7h20v12ZM4 7 18 2M6 11h5m-5 4h5m8-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 reelrail:'M4 3h16q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V5q0-2 2-2zM6 3v18M18 3v18M2 8h4M2 15h4M18 8h4M18 15h4M10 8l5 4-5 4z',
 gate:'M7 11C3 12 3 6 3 6Q5 8 9 8C14 3 17 6 18 9L22 10 18 12Q14 19 8 18L3 21 5 14C1 11 1 9 1 9M15 9h.1M7 11q1 4 5 3',
 shell:'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8l3 3M5 19l3-3m8-8 3-3M12 10l2 2-2 2-2-2z',
 fish:'M2 11Q8 1 17 11L22 7Q20 11 22 15L17 11Q8 21 2 11ZM8 7Q12 11 8 15M6 11h.1M3 19q2-1 4 0t4 0t4 0t4 0',
 music:'M5 13Q5 3 12 3T19 13ZM12 3V1M12 13l1 3M11 17l4-1 1 5-4 1zM3 13l-1 1m19-1 1 1M9 9l1-1',
 ice:'M3 11H21C19 20 5 20 3 11ZM12 18v3m-4 0h8M5 11Q3 6 8 6Q12 0 16 6Q21 6 19 11M17 6l4-4M7 10q1-3 4-2t4 0',
 post:'M2 5h20v14H2ZM2 5l10 8 10-8M2 19l7-8m6 0 7 8',
 lantern:'M8 2h8M7 5h10q7 7 0 14H7Q0 12 7 5ZM8 22h8M5 9h14M5 15h14M4 12h16',
 ride:'M20.5 10A8.5 8.5 0 1 1 3.5 10 8.5 8.5 0 1 1 20.5 10ZM5 22h14M6 22l6-12 6 12M3.5 10H20M6 4l12 12M18 4 6 16M12 2v8',
 show:'M2 12C7 4 17 4 22 12 17 20 7 20 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 light:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 walk:'M9 3C5 6 4 9 5 12l5-1c-1-3 3-10-1-8ZM13 10c3-3 7 2 6 6l-5 .4zM5 15l4-.8c1 5-4 5-4 .8ZM15 19l4-.6c.4 4-3 4.5-4 .6Z',
 pause:'M8 5v14m8-14v14',play:'M6 3l14 9-14 9z',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M18 4q8 8 0 16',
 mute:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m-6 0 6-6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-8 9 0 20 8-11 0-20Z',
 train:'M5 6q0-3 3-3h8q3 0 3 3v9q0 3-3 3H8q-3 0-3-3ZM5 11h14M9 8l2-2m2 2 2-2M9 15h.1M15 15h.1M8 18l-3 4m11-4 3 4',
 wing:'M2 8q3 4 8 3L21 3q-2 12-12 12l-4 5M6 16c0-4 7-6 8-6',
 book:'M6 3h13v18H6q-2 0-2-2V5q0-2 2-2ZM8 3v18M11 10h5m-2.5-2.5v5',
 star:'M12 2l2.6 6.9L22 10l-5.6 4.8 1.7 7.2L12 18l-6.1 4 1.7-7.2L2 10l7.4-1.1Z',
 photo:'M3 6h5l2-3h4l2 3h5v14H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 close:'M5 5l14 14M19 5 5 19',
 record:'M4 18V4q4-2 8 1 4-3 8-1v14q-4-2-8 1-4-3-8-1ZM12 5v14',
 check:'M4 12l5 5L20 6',refresh:'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',
 heart:'M12 21C-8 9 6-2 12 7 18-2 32 9 12 21Z',
 moon:'M20 15A9 9 0 0 1 9 3Q1 6 3 15 8 27 20 15ZM15 2v6m-3-3h6',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM2 12h2m16 0h2M12 2v2m0 16v2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
 return:'M9 5H4v14h5M13 8l-4 4 4 4M9 12h12',
 download:'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',
 card:'M3 3h18v18H3ZM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 20q2-6 7-6t7 6'
}
export const icon=(k,d=20)=>'<svg width="'+d+'" height="'+d+'" class="yicon" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3.6:1.77)+'" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+(marks[k]||marks.star)+'"/></svg>'
export function crest(){
 let a=''
 for(let i=0;i<8;i++)a+='<g transform="rotate('+(i*45)+' 28 28)"><path d="M28 24C15 19 25 8 28 6C24 13 36 16 28 24Z" fill="currentColor"/><circle cx="28" cy="2" r="1.3" fill="currentColor"/></g>'
 return '<svg class="y-emblem" width="55" height="55" viewBox="0 0 56 56" aria-hidden="true">'+a+'<circle cx="28" cy="28" r="3.1" fill="currentColor"/></svg>'
}
