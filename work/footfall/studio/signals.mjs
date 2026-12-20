// Original wayfinding and synthesized sound palette for 風待ち広場.
// Standard JavaScript only: usable in a browser or Node, with no side effects.
const ink = '#22324D', coral = '#F17F73', gold = '#F4C65F', aqua = '#79D5CF', cream = '#FFF5DF', indigo = '#7776B7';
const path = (d, color = ink, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const rect = (x,y,w,h,r,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const icon = (body, bg = cream) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">${circle(32,32,30,bg)}${body}</svg>`;

export const signs = [
  { id:'map', name:'案内図', svg:icon(`<path d="m12 18 13-5 14 5 13-5v33l-13 5-14-5-13 5Z" fill="${aqua}"/>${path('M25 14v31m14-26v31',cream,2)}${path('m18 35 10-6 7 7 11-12',ink,2.5)}${circle(46,24,4,coral)}`) },
  { id:'home', name:'広場', svg:icon(`<path d="m12 30 20-17 20 17" fill="${coral}"/>${rect(18,28,28,23,5,aqua)}${rect(28,36,9,15,4,ink)}${circle(23,34,2,cream)}${path('M11 51h42',ink,2)}`) },
  { id:'camera', name:'記念撮影', svg:icon(`${rect(12,23,40,28,7,indigo)}${rect(21,17,15,9,3,indigo)}${circle(33,36,11,cream)}${circle(33,36,7,aqua)}${circle(31,34,2,ink)}${circle(46,29,2,gold)}`) },
  { id:'music', name:'演奏', svg:icon(`${path('M27 43V18l22-5v25',ink,4)}<path d="m27 18 22-5v9l-22 5Z" fill="${coral}"/>${circle(21,44,7,aqua)}${circle(43,39,7,gold)}`) },
  { id:'market', name:'風の市', svg:icon(`${rect(15,29,34,22,4,aqua)}<path d="m17 15-6 15h42l-6-15Z" fill="${coral}"/><path d="m25 15-2 15h9V15Zm14 0 2 15h8l-6-15Z" fill="${cream}"/>${path('M12 30q4 8 8 0 4 8 8 0 4 8 8 0 4 8 8 0 4 8 8 0',ink,2)}${rect(28,38,9,13,2,ink)}`) },
  { id:'mail', name:'便り', svg:icon(`${rect(11,19,42,30,7,coral)}${path('m14 23 18 14 18-14',cream,3)}${path('m14 45 11-10m25 10L39 35',cream,2)}${circle(49,18,6,gold)}`) },
  { id:'fly', name:'風に乗る', svg:icon(`<path d="m12 29 41-15-13 39-10-16Z" fill="${aqua}"/>${path('m30 37 23-23',ink,2.5)}${path('m12 43 8-3m-5 12 8-6',indigo,2.5)}<path d="m30 37-2 12 7-6Z" fill="${coral}"/>`) },
  { id:'harbor', name:'風待ち港', svg:icon(`${path('M32 13v29m-7-24h14',ink,3)}${circle(32,12,4,gold)}${path('M16 34v5q0 13 16 13t16-13v-5m-20 8 4 4 4-4',indigo,4)}${path('m11 55 7-2 7 2 7-2 7 2 7-2 7 2',aqua,2.5)}`) },
  { id:'clock', name:'待ち合わせ', svg:icon(`${circle(32,32,21,aqua)}${circle(32,32,16,cream)}${path('M32 21v12l9 5',ink,3)}${circle(32,32,3,coral)}${path('M32 13v3m19 16h-3M32 51v-3M13 32h3',ink,2)}`) },
  { id:'heart', name:'お気に入り', svg:icon(`<path d="M32 51C25 44 11 36 11 25c0-13 15-17 21-6 6-11 21-7 21 6 0 11-14 19-21 26Z" fill="${coral}"/>${path('M18 25q0-7 7-6',cream,2.5)}`) },
  { id:'chat', name:'おしゃべり', svg:icon(`${rect(11,15,42,30,12,aqua)}<path d="m21 42-3 11 16-10" fill="${aqua}"/>${circle(23,30,2.5,ink)}${circle(32,30,2.5,ink)}${circle(41,30,2.5,ink)}`) },
  { id:'avatar', name:'自分', svg:icon(`${circle(32,24,10,gold)}<path d="M14 50c0-19 36-19 36 0Z" fill="${indigo}"/>${path('M28 25q4 5 8 0',ink,2)}${circle(28,21,1.3,ink)}${circle(36,21,1.3,ink)}`) },
  { id:'group', name:'集まる', svg:icon(`${circle(17,25,7,aqua)}${circle(47,25,7,coral)}<path d="M6 48c0-17 22-17 22 0Zm30 0c0-17 22-17 22 0Z" fill="${indigo}"/>${circle(32,20,9,gold)}<path d="M17 51c0-21 30-21 30 0Z" fill="${aqua}"/>${path('M28 20q4 4 8 0',ink,1.8)}`) },
  { id:'volume', name:'音あり', svg:icon(`<path d="M12 26h9l12-10v32L21 38h-9Z" fill="${indigo}"/>${path('M40 24q9 8 0 16m6-23q17 15 0 30',coral,3)}`) },
  { id:'mute', name:'静かに', svg:icon(`<path d="M12 26h9l12-10v32L21 38h-9Z" fill="${indigo}"/>${path('m42 26 12 12m0-12L42 38',coral,3)}`) },
  { id:'search', name:'探す', svg:icon(`${circle(28,27,15,aqua)}${circle(28,27,10,cream)}${path('m39 39 12 12',indigo,7)}${path('M22 25q1-5 6-5',coral,2.5)}`) },
  { id:'arrow', name:'進む', svg:icon(`${circle(32,32,23,aqua)}${path('M18 32h27M34 21l11 11-11 11',ink,4)}`) },
  { id:'planet', name:'遠い世界', svg:icon(`${circle(32,31,17,indigo)}${circle(27,24,5,aqua)}${circle(39,34,4,coral)}${path('M14 28C-1 45 21 51 42 38 62 26 62 14 49 19',gold,4)}${circle(49,13,2,coral)}${circle(12,15,1.5,ink)}`) },
  { id:'bag', name:'持ちもの', svg:icon(`${rect(15,24,34,29,7,coral)}${path('M24 27v-8a8 8 0 0 1 16 0v8',ink,3)}${rect(22,34,20,11,4,cream)}${circle(32,39,2,gold)}`) },
  { id:'pin', name:'ここにいる', svg:icon(`<path d="M32 54S14 37 14 25a18 18 0 0 1 36 0c0 12-18 29-18 29Z" fill="${coral}"/>${circle(32,25,8,cream)}${circle(32,25,4,aqua)}`) },
  { id:'wind', name:'風を聴く', svg:icon(`${path('M12 24h29q12 0 9-8t-12-1M10 33h32q16 0 12 10t-12 0M16 42h12q12 0 10 8t-10 0',aqua,3.5)}${circle(14,16,2,gold)}`) },
  { id:'spark', name:'発見', svg:icon(`<path d="m32 10 6 16 16 6-16 6-6 16-6-16-16-6 16-6Z" fill="${gold}"/>${path('m49 12 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z',indigo,2)}${circle(14,49,3,coral)}`) },
  { id:'rest', name:'ひと休み', svg:icon(`${rect(13,23,31,22,5,aqua)}${path('M44 27h4q12 0 4 12h-8M18 51h30',ink,3)}${path('M22 17q-4-4 0-8m11 8q-4-4 0-8',coral,2.5)}`) },
  { id:'moon', name:'夜の広場', svg:icon(`<path d="M42 12c-24 2-31 26-12 38 12 7 25-1 27-12C36 45 25 22 42 12Z" fill="${indigo}"/>${circle(16,16,3,gold)}${path('M47 15v8m-4-4h8',coral,2)}${circle(17,45,2,aqua)}`) }
];

const RATE = 22050;
const TAU = Math.PI * 2;
function random(seed) { let state=seed>>>0; return () => { state ^= state<<13; state ^= state>>>17; state ^= state<<5; return (state>>>0)/4294967296*2-1; }; }
function wav(samples, peak=0.74) {
  let mean=0, max=0;
  for (const v of samples) mean+=v;
  mean/=samples.length;
  for (const v of samples) max=Math.max(max,Math.abs(v-mean));
  const bytes=new Uint8Array(44+samples.length*2), view=new DataView(bytes.buffer);
  const ascii=(offset,s)=>{ for(let i=0;i<s.length;i++) bytes[offset+i]=s.charCodeAt(i); };
  ascii(0,'RIFF'); view.setUint32(4,bytes.length-8,true); ascii(8,'WAVE'); ascii(12,'fmt ');
  view.setUint32(16,16,true); view.setUint16(20,1,true); view.setUint16(22,1,true);
  view.setUint32(24,RATE,true); view.setUint32(28,RATE*2,true); view.setUint16(32,2,true); view.setUint16(34,16,true);
  ascii(36,'data'); view.setUint32(40,samples.length*2,true);
  const gain=max>0 ? peak/max : 0;
  for(let i=0;i<samples.length;i++) view.setInt16(44+i*2,Math.round((samples[i]-mean)*gain*32767),true);
  return bytes;
}
function note(buffer, start, frequency, duration, kind, strength=1, seed=91) {
  const noise=random(seed), first=Math.round(start*RATE), count=Math.round(duration*RATE);
  let low=0;
  for(let j=0;j<count && first+j<buffer.length;j++) {
    const t=j/RATE, tail=Math.min(1,(count-j)/(RATE*0.055));
    const attack=1-Math.exp(-t/(kind==='harp'?0.003:0.006));
    let v=0, env=attack*tail*tail;
    if(kind==='marimba') v=Math.sin(TAU*frequency*t)*Math.exp(-t*7)+0.25*Math.sin(TAU*frequency*3.98*t)*Math.exp(-t*20);
    if(kind==='piano') v=(Math.sin(TAU*frequency*t)+0.32*Math.sin(TAU*frequency*2*t)*Math.exp(-t*2)+0.12*Math.sin(TAU*frequency*3*t)*Math.exp(-t*4))*Math.exp(-t*3.1);
    if(kind==='harp') v=(Math.sin(TAU*frequency*t)+0.35*Math.sin(TAU*frequency*2*t)+0.15*Math.sin(TAU*frequency*3*t))*Math.exp(-t*4.7);
    if(kind==='chime') v=(Math.sin(TAU*frequency*t)*Math.exp(-t*2.2)+0.26*Math.sin(TAU*frequency*2.756*t)*Math.exp(-t*4.5)+0.09*Math.sin(TAU*frequency*5.404*t)*Math.exp(-t*7));
    if(kind==='drum') { low=low*0.82+noise()*0.18; v=Math.sin(TAU*(55*t+8*(1-Math.exp(-t*24))))*Math.exp(-t*13)+low*Math.exp(-t*30)*0.7; }
    buffer[first+j]+=v*env*strength;
  }
}
function phrase(events, duration, peak=0.68) {
  return () => { const out=new Float64Array(Math.round(duration*RATE)); events.forEach((e,i)=>note(out,...e,37+i*101)); return wav(out,peak); };
}
function smoothCircular(source, radius) {
  const out=new Float64Array(source.length), n=source.length, width=radius*2+1;
  let sum=0; for(let j=-radius;j<=radius;j++) sum+=source[(j+n)%n];
  for(let i=0;i<n;i++) { out[i]=sum/width; sum+=source[(i+radius+1)%n]-source[(i-radius+n)%n]; }
  return out;
}
function windWave() {
  const n=RATE*10, raw=new Float64Array(n), noise=random(690123);
  for(let i=0;i<n;i++) raw[i]=noise();
  const air=smoothCircular(raw,12), breath=smoothCircular(raw,120), out=new Float64Array(n);
  for(let i=0;i<n;i++) {
    const t=i/RATE, cycle=TAU*i/n;
    const swell=0.63+0.18*Math.sin(cycle-0.4)+0.11*Math.sin(3*cycle+1.1);
    out[i]=(air[i]*0.46+breath[i]*0.8)*swell
      +0.009*Math.sin(TAU*146.8*t)*(0.6+0.4*Math.sin(cycle))
      +0.006*Math.sin(TAU*220.2*t)*(0.6+0.4*Math.cos(2*cycle))
      +0.004*Math.sin(TAU*293.6*t)*(0.5+0.5*Math.sin(3*cycle+0.8));
  }
  return wav(out,0.37);
}

export const sounds = [
  {id:'marimba', name:'木琴', wave:phrase([[0,523.25,0.8,'marimba',1]],0.95)},
  {id:'drum', name:'小太鼓', wave:phrase([[0,72,0.5,'drum',1]],0.6,0.65)},
  {id:'piano', name:'ピアノ', wave:phrase([[0,293.66,1.8,'piano',1],[0.015,440,1.7,'piano',0.35]],2)},
  {id:'harp', name:'ハープ', wave:phrase([[0,392,1.3,'harp',1]],1.5)},
  {id:'chime', name:'風鈴', wave:phrase([[0,880,2.1,'chime',1]],2.3,0.55)},
  {id:'arrive', name:'到着', wave:phrase([[0,392,1.2,'harp',0.8],[0.16,493.88,1.2,'harp',0.7],[0.33,587.33,1.4,'chime',0.5]],1.9)},
  {id:'depart', name:'出発', wave:phrase([[0,587.33,0.8,'harp',0.7],[0.18,440,0.9,'harp',0.6],[0.36,293.66,1,'piano',0.7]],1.55)},
  {id:'select', name:'選ぶ', wave:phrase([[0,659.25,0.24,'marimba',1],[0.07,987.77,0.22,'marimba',0.4]],0.38,0.46)},
  {id:'greet', name:'こんにちは', wave:phrase([[0,440,0.6,'marimba',0.8],[0.14,554.37,0.6,'marimba',0.7],[0.35,659.25,0.9,'harp',0.65]],1.4)},
  {id:'message', name:'便りが届く', wave:phrase([[0,783.99,0.9,'chime',0.6],[0.2,1174.66,1.1,'chime',0.45]],1.5,0.46)},
  {id:'discover', name:'小さな発見', wave:phrase([[0,587.33,0.8,'harp',0.7],[0.1,739.99,0.8,'harp',0.6],[0.22,880,1.2,'chime',0.45]],1.65,0.56)},
  {id:'step', name:'広場の足音', wave:phrase([[0,90,0.16,'drum',1]],0.23,0.28)},
  {id:'softclose', name:'そっと閉じる', wave:phrase([[0,392,0.3,'marimba',0.8],[0.085,293.66,0.35,'marimba',0.6]],0.55,0.34)},
  {id:'wind', name:'風待ちの空気', wave:windWave, loop:true}
];
