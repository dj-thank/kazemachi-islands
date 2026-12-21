// Widen the back of the platform, keeping existing train, flight, HUD
// and social handlers. Every insertion has an unambiguous source marker.
import {turntable} from './turntable.mjs'
import {expressMarket} from './morning-links.mjs'
import {streamGeometry} from './packed-yard.mjs'
import {installPaving} from './deck-reuse.mjs'
import {quickPack} from './allocation.mjs'
export function amend(key,src,prod){
 let s=src
 function patch(a,b,all=false){
  if(!s.includes(a)||!all&&s.indexOf(a)!==s.lastIndexOf(a))throw Error('Expected one '+key+' marker '+a.slice(0,112))
  s=s.replaceAll(a,()=>b)
 }
 if(key==='rail-art')s="import {stationDispatch,coachClear} from 'islands:rail-dispatch'\n"+s
 streamGeometry(key,patch)
 turntable(key,patch)
 if(key==='world')quickPack(patch)
 if(key==='figures'){
   // Only the invited resident may be offered while an automatic walk is
   // in progress. Preserve the same floor, distance, pitch and visibility
   // tests as free walking; a wall or a passing stranger is not a greeting.
   patch('function aim(p){','function aim(p,invited=0){')
   patch('if(!a.visible||Math.abs(p.floor-q.y)>.6)continue','if((invited&&a.n!==invited)||!a.visible||Math.abs(p.floor-q.y)>.6)continue')
   patch('const far=d>22','const far=d>29')
   patch('blink:frame.reduced||far?0:undefined','blink:frame.reduced||far?0:undefined,task:{pace:a.step?power:0,stride:a.step?2*PI*a.dist/a.step.stride:0,greet:frame.talking===a.n?1:frame.look===a.n?.64:0,look:clamp(1-d/6.8)*sin(atan2(frame.u-u,frame.v-v)-a.yaw)}')
 }
 s=expressMarket(key,patch)+s
 if(key==='footing'){
    installPaving(patch)
    s="import {deckRay} from 'islands:foot-index'\n"+s
    patch('}else m.raycast(ray,hits)','}else deckRay(m,ray,hits)')
 }
 if(key==='shoals'){
   // The movie uses near-lens tessellation throughout. Keep the hero's
   // fins articulated and reduce samples and distant inlay under two pixels.
   patch('segments=r>.65?48:r<.11?10:20','segments=r>.65?18:r<.11?7:9')
   patch('new T.SphereGeometry(1,12,7)','new T.SphereGeometry(1,9,6)')
   patch('new T.SphereGeometry(1,7,5)','new T.IcosahedronGeometry(1,0)')
   patch('new T.SphereGeometry(1,10,6)','new T.IcosahedronGeometry(1,0)')
   patch('new T.LatheGeometry(profile,48)','new T.LatheGeometry(profile,23)')
   patch('for(let k=0;k<=20;k++){const a=k/20','for(let k=0;k<=11;k++){const a=k/11')
   patch('tube(points,.018,24)','tube(points,.024,10)')
   patch('tube(ring,.043,96)','tube(ring,.046,44)')
   patch('tube(pts,j%3===0?.041:.016,40)','tube(pts,j%3===0?.044:.021,16)')
   patch('new T.IcosahedronGeometry(.055,1)','new T.IcosahedronGeometry(.056,0)')
   patch('function manta(parent,materials){','function manta(parent,materials,distant=false){')
   patch('const m=manta(root,materials),s=','const m=manta(root,materials,true),s=')
   patch('  const nu=52,nv=26,','  const nu=distant?16:29,nv=distant?8:14,')
   patch('for(let j=0;j<5;j++)mesh(g,tube','if(!distant)for(let j=0;j<5;j++)mesh(g,tube')
   patch('function ribbon(fn,width,mat,steps=90){','function ribbon(fn,width,mat,steps=90){if(distant)return;steps=Math.ceil(steps*.42);')
   patch('for(let i=0;i<58;i++){','for(let i=0;i<(distant?7:42);i++){')
   patch('side:T.DoubleSide,depthWrite:false,clearcoat:1','side:T.DoubleSide,depthWrite:false,clearcoat:.54,forceSinglePass:true')
   patch('m.transparent=true;m.opacity=.75','m.transparent=true;m.forceSinglePass=true;m.opacity=.818')
 }
 if(key==='petals'){
   // Same blossom rig, only one base/control surface pair per ring.
   patch('const nu=30,nv=12,','const nu=19,nv=9,')
   patch('const petal=buildPetal(crown,p,mats);',`let petal;
    if(!i){petal=r.sample=buildPetal(crown,p,mats)}
    else{
     const root=r.sample.root.clone(true)
     root.rotation.y=p.angle;crown.add(root)
     const [shell,vein,drops]=root.children
     petal={root,shell,vein,drops,p}
    }
    `)
   patch('Math.max(32,n)','Math.max(14,Math.ceil(.57*n))')
   patch('wires.push(morphTube(path(false),path(true),r,n))','wires.push(morphTube(path(false),path(true),r,Math.max(6,Math.round(n*.61)),4))')
   patch('for(let j=0;j<=30;j++)for(const v of [-1,0,1])','for(let j=0;j<=30;j+=6)for(const v of [-1,0,1])')
 }
 if(key==='sunclock'){
   patch("scene.userData.shore=u.shore.value","scene.userData.shore=u.shore.value;scene.userData.skyLight=u")
   patch('const skyFragment=common+`','const skyFragment=common+`uniform sampler2D banks;uniform float mistMix;uniform vec2 viewport;\\n')
   patch('scene.userData.skyLight=u','scene.userData.skyLight=u;u.banks={value:null};u.mistMix={value:0};u.viewport={value:new T.Vector2()}')
   patch('0x73c9ed,0xc9efff,0xfffefd,0xe4f4fd,0x9cd4ed','0x388ce0,0x7dcafa,0xf2fafc,0xafdff7,0x68adb9')
   patch('0x494782,0xfe9385,0xffe0ac,0xfaa886,0x9065a2','0x2b376d,0xf79b81,0xffe5bd,0xf7a483,0x6d5a9d')
   patch('float grain=fract(52.982*fract',`
    if(mistMix>.5){
     vec4 bank=texture2D(banks,gl_FragCoord.xy*viewport);
     float air=mix(1.,.72,night)*mix(1.,.67,smoothstep(.0,.26,d.y));
     col=col*(1.-bank.a*air)+bank.rgb*air;
    }
    float grain=fract(52.982*fract`)
   // Polar lights use a direction on the sky sphere so the seam vanishes on turns.
   patch('col+=vec3(.006,.044,.068)*skyBand*night;',`
    col+=vec3(.008,.018,.039)*skyBand*night;
    vec2 polar=d.xz * inversesqrt(max(.0001,dot(d.xz,d.xz)));
    float drift=seconds*.066;
    float broad=polar.x*4.3+polar.y*3.2+.8*sin(polar.y*5.+drift);
    float wave0=.16*sin(broad+drift)+.048*sin(polar.y*15.7-polar.x*13.38-drift);
    float curtain=d.y-.19-wave0;
    float waves=sin(1.44*polar.x+polar.y*3.18+.65*sin(polar.x*5.1+polar.y*3.07)+drift);
    float folds=.6+.18*sin(broad*8.2+drift*3.4)+.135*sin(polar.x*124.+polar.y*113.-drift*2.45+curtain*3.)+.081*sin(broad*53.+drift*4.31);
    float core=smoothstep(-.063,.018,curtain)*exp(-5.86*max(0.,curtain));
    float fringe=exp(-abs(curtain+.026)*32.)*.42;
    vec3 edge=mix(vec3(.007,.21,.209),vec3(.031,.092,.277),.5+.5*waves);
    vec3 top=mix(vec3(.046,.032,.22),vec3(.122,.012,.117),.5+.5*waves);
    float curtain2=d.y-.19+.162*polar.y+.13*sin(5.24*polar.x-3.317*polar.y-drift*.78);
    vec3 shine=(mix(edge,top,smoothstep(.04,.275,curtain))*core+edge*fringe)*(.44+.89*folds)+
                vec3(.009,.075,.063)*exp(-13.*abs(curtain2))*(.6+.45*folds);
    float intensity=(.13+.71*smoothstep(-.92,.45,sin(2.581*polar.x-5.31*polar.y+.58*sin(drift*.6))));
    col+=shine*intensity*smoothstep(-.16,.03,d.y)*night;
    col+=vec3(.044,.006,.007)*rim*night;
   `)
 }
 if(!prod&&key==='first-person')patch('1.38,2048/max(w,h)','(globalThis.__yoCinema?1.5:1.38),(globalThis.__yoCinema?3840:2048)/max(w,h)')
 if(key==='viewer'){
  s="import {cameraImage,fitCamera} from 'islands:display-area'\n"+s
  // A transfer briefly renders the distant scene before returning to walking.
  // It must share the same surface as the street on both sides of the trip.
  patch('renderer.setSize(W,H,false);renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));cam.aspect=W/H',
    'if(!fitCamera(renderer,W,H,Math.min(devicePixelRatio,1.55))){renderer.setSize(W,H,false);renderer.setPixelRatio(Math.min(devicePixelRatio,1.55))}cam.aspect=W/H')
  patch('route.hide();renderStreet();canvas.toBlob(', 'route.hide();renderStreet();cameraImage(canvas).toBlob(')
  patch('photo:name=>canvas.toBlob(', 'photo:name=>cameraImage(canvas).toBlob(')
  s="import {pocket} from 'islands:pocket'\n"+s
  patch("const canvas=$('view'),ctx=canvas.getContext('webgl2',", "const postcard=new URL(location.href).searchParams.get('mode')==='post';const canvas=$('view'),ctx=postcard?null:canvas.getContext('webgl2',")
  const reject=s.slice(s.indexOf("if(!ctx){$('bootText').innerHTML="),s.indexOf("if(ctx)start()"))
  if(!reject||reject.length>315)throw Error('Unknown WebGL gate')
  patch(reject,'if(!ctx)pocket(postcard)\n')
  if(!prod){
    patch('function loop(){',`let forcedStep=null
      globalThis.__yoRehearse={
        pause(){globalThis.__yoBench=true;renderer.setAnimationLoop(null)},
        step(n){forcedStep=n;loop();forcedStep=null},
        resume(){globalThis.__yoBench=false;clock.getDelta();renderer.setAnimationLoop(loop)}
      }
      function loop(){`)
    patch('let delta=clock.getDelta(),dt=Math.min(.1,delta)','let delta=forcedStep??clock.getDelta(),dt=Math.min(.1,delta)')
  }
  patch("route:(id,key)=>urlCode('fps/'","route:(id,key)=>walking.options.night?.routeLink(id,key) || urlCode('fps/'")
  patch('master.frame(delta,walking.camera,walking.options)','walking.options.night?.lens(delta);master.frame(delta,walking.camera,walking.options);walking.options.night?.still()')
  patch('const incoming=location.hash,feet=walkRoute(incoming)','const incoming=location.hash,feet=walking.options.night?.parse(incoming)||walkRoute(incoming)')
 }
 if(key==='social'){
  patch("localStorage.getItem('k500.neighbors.v1.'+k)","(localStorage.getItem('k500.festival.v1.'+k)??localStorage.getItem('k500.neighbors.v1.'+k))")
  patch("localStorage.setItem('k500.neighbors.v1.'+k","localStorage.setItem('k500.festival.v1.'+k")
  patch("new BroadcastChannel('kazemachi-neighbors-edition')","new BroadcastChannel('kazemachi-fair-v1')")
 }
 if(['porch','first-person','metro-ui','sky-hud'].includes(key))s="import {english as inEnglish} from 'islands:language'\nimport {describe as journeyLabel,travelEn} from 'islands:journey-labels'\n"+s
 if(key==='metro-ui'){
  patch("nowplaying.textContent=t||''","nowplaying.textContent=journeyLabel(t)||''")
  patch("text($('footName'),stage==='approach'","if(inEnglish){travelEn(j,touch);progress.style.transform='scaleX('+Math.max(.012,j.progress||0)+')';return}\n  text($('footName'),stage==='approach'")
 }
 if(key==='sky-hud'){
  s="import {clearFlightTag} from 'islands:handheld'\nimport {enTown} from 'islands:postmarks'\n"+s
  patch('if(entries.some(t=>abs(t.x-q.x)<182','if(!clearFlightTag(q.x,q.y))continue; if(entries.some(t=>abs(t.x-q.x)<182')
  patch("const action=race?'挑戦を終了':guided?'手動に戻る':phase?'着地':'飛ぶ'","const action=journeyLabel(race?'挑戦を終了':guided?'手動に戻る':phase?'着地':'飛ぶ')")
  for(const exp of ["sky?'空の便':id<0?'港で遊ぶ':'街で遊ぶ'","sky?'指で向きを変える':'右側をなぞって見回す'","nav.limit?'風の境界':current===harbour?'大環港上空':current.title+' 上空'","'高度 '+round(p.y)+' m'","task.style==='land'?'もうすぐ着地':task.style==='launch'?'スタート地点へ':(task.cab?'臨時便　':'目的地まで　')+distanceLabel(task.to.eye.distanceTo(p))","Math.ceil(task.duration-task.age)+' 秒'"])patch(exp,'journeyLabel('+exp+')')
  patch("journeyLabel(nav.limit?'風の境界':current===harbour?'大環港上空':current.title+' 上空')","inEnglish&&!nav.limit?'Over '+enTown(current.id+1):journeyLabel(nav.limit?'風の境界':current===harbour?'大環港上空':current.title+' 上空')")
  patch("text(e.querySelector('b'),s.title)","text(e.querySelector('b'),inEnglish?enTown(s.id+1):s.title)")
  patch("choice.title+(goal?'へ自動飛行':'へ飛ぶ')","inEnglish?(hud.hasAttribute('data-palm')?'Auto fly · ':'Fly to ')+enTown(choice.id+1):choice.title+(goal||hud.hasAttribute('data-palm')?'へ自動飛行':'へ飛ぶ')")
  patch("task.style==='launch'?'風の輪くぐり':place.id<0?'大環港':place.code+'　'+place.title","inEnglish?(task.style==='launch'?'Wind rings':enTown(place.id+1)):task.style==='launch'?'風の輪くぐり':place.id<0?'大環港':place.code+'　'+place.title")
  patch("$('footJump').ariaLabel=sky?'上昇':'ジャンプ'","$('footJump').ariaLabel=journeyLabel(sky?'上昇':'ジャンプ');$('flyDown').ariaLabel=journeyLabel('下降')")
  const line=s.match(/\$\('footRegion'\)\.textContent=sky\?[^\n]+/)[0];patch(line,line.replace('=sky?','=journeyLabel(sky?')+')')
  patch('help[i].innerHTML=(sky?keys:base)[i]',"help[i].innerHTML=inEnglish?(sky?['<kbd>WASD</kbd> Fly','<kbd>Shift</kbd> Boost','<kbd>Space</kbd> Up · <kbd>Q</kbd> Down','<kbd>P</kbd> Travel']:['<kbd>WASD</kbd> Move','<kbd>Shift</kbd> Run','<kbd>Space</kbd> Jump','<kbd>P</kbd> Menu'])[i]:(sky?keys:base)[i]")
 }
 if(key==='porch'){
  patch("note.textContent=s;toast=","note.toggleAttribute('data-sender',!!s&&s.includes('がいます。'));note.textContent=journeyLabel(s);toast=")
  patch("const next=W.first(g.n)+'のところへ　'+","const next=journeyLabel(W.first(g.n)+'のところへ')+'　'+")
  // Don't start a resident's first consonant when tapping straight through
  // their greeting to the workshop. Deferral is cancelled by closing the
  // conversation, changing speaker, moving away, or muting the voice.
  patch("if(!quiet&&voices[n]&&env.sound.pref.enabled&&env.sound.pref.speech)env.sound.clip(voices[n]).catch(()=>{})",`if(!quiet&&voices[n]&&env.sound.pref.enabled&&env.sound.pref.speech){
    const token=++greetingToken
    setTimeout(()=>{if(token===greetingToken&&state.talking===n&&panel.open&&!document.hidden)env.sound.clip(voices[n]).catch(()=>{})},325)
   }`)
  patch('function release(){','let greetingToken=0\n function release(){greetingToken++;')
  // A walk finishes by easing the camera toward the person. As soon as
  // the real interaction prompt appears, E must perform the same action as
  // touching it. The walk may still be completing its last fraction of a turn.
  patch('function aim(p){return figures?.aim(p)||null}', 'function aim(p){return figures?.aim(p,state.guide?.n)||null}')
  patch('function key(e){','function key(e,prompt){')
  patch("if(state.guide&&['Escape','KeyE'].includes(e.code))",`if(state.guide&&e.code==='KeyE'&&prompt?.citizen===state.guide.n&&!$('footAct').hidden)return false
  if(state.guide&&['Escape','KeyE'].includes(e.code))`)
  // The same speaker can walk into the workshop. Carry only the actual
  // in-flight recording in that synchronous transition, never a late decode.
  patch('env.sound.cancel()}\n  state.talking=0','if(ctx.walkingInWith!==state.talking||!env.sound.residentPlaying?.(state.talking))env.sound.cancel()}\n  state.talking=0')

  patch("const day=state.mode?","const day=inEnglish?['Workday','Holiday I','Holiday II'][state.mode]:state.mode?")
  patch("const txt=g?'案内を止める':state.face?W.first(state.face)+'と話す':n&&here?W.first(n)+'のところへ':'通りを歩く'","const txt=journeyLabel(g?'案内を止める':state.face?W.first(state.face)+'と話す':n&&here?W.first(n)+'のところへ':'通りを歩く')")
 }
 if(key==='first-person'){
  s="import {fitCamera} from 'islands:display-area'\nimport {enTown} from 'islands:postmarks'\n"+s
  patch("(site.id<0?level.name(point.x,point.z):site.title)+' に着地しました'","(inEnglish?'Landed · '+enTown(site.id+1):(site.id<0?level.name(point.x,point.z):site.title)+' に着地しました')")
  patch('  renderer.setPixelRatio(lensScale)','  lensScale*=options.crowdLevel===2?(p.lite?.86:.72):options.crowdLevel===1?(p.lite?.94:.88):1\n  if(fitCamera(renderer,w,h,lensScale))return\n  renderer.setPixelRatio(lensScale)')
  patch('options.lite=prefs.lite;', 'options.lite=prefs.lite||options.crowdLevel===2;')
  patch("msg('自由飛行　·　F で近くの街に着地')","msg(input==='touch'?'「着地」で近くの街へ':'自由飛行　·　F で近くの街に着地')")
  patch("$('footMessage').textContent=t;","$('footMessage').textContent=journeyLabel(t);")
  patch("$('footDest').textContent=next.label","$('footDest').textContent=journeyLabel(next.label)")
  patch("const label=level.name(p.x,p.z)","const label=journeyLabel(level.name(p.x,p.z))")
  patch("locked?'Esc でマウスを解放':'クリックで見回す'","journeyLabel(locked?'Esc でマウスを解放':'クリックで見回す')")
  for(const line of s.match(/\$\('footRegion'\)\.textContent=\([^\n]+/g)||[])patch(line,line.replace('=(', '=journeyLabel((')+')')
 }
 const offline=prod&&!process.argv.includes('--voice')
 if(offline&&key==='soundscape'){
   patch(s.match(/ const health=document\.querySelector\([^\n]+/)[0]," const health='offline'")
   patch(s.slice(s.indexOf(' const request=async(line,index,tag)=>{'),s.indexOf(' async function readLine')), " const request=async()=>{}\n")
   patch(s.slice(s.indexOf(' async function detect(){'),s.indexOf(' function wheels(seconds)')), " async function detect(){}\n")
 }
 if(offline&&key==='directory'){
   patch(s.match(/ const live=!!document\.querySelector\([^\n]+/)[0]," const live=false")
   patch(s.slice(s.indexOf('  if(!live)return'),s.indexOf(' function localVoices(n,a)')), ' }\n')
 }
 if(key==='fps-menu')patch("rate:bool('rate',true)","rate:bool('rate',false)")
 if(key==='soundscape'){
   // A speaker cut should decay briefly instead of popping at a random sample.
   patch('channel=node;node.buffer=data;node.connect(talk)',`channel=node;node.buffer=data
  const releaseVoice=ctx.createGain()
  node.connect(releaseVoice);releaseVoice.connect(talk)
  node.addEventListener('ended',()=>releaseVoice.disconnect(),{once:true})
  node.leaveLine=()=>{const t=ctx.currentTime;releaseVoice.gain.setTargetAtTime(0,t,.009);stop(node,.06)}`)
   patch('stop(channel)','channel?.leaveLine()',true)
   patch('master=null,bed=null,talk=null,effects=null','master=null,bed=null,pages=null,recital=null,talk=null,effects=null')
   patch('duck=g(master,1);bed=g(duck,.42);','duck=g(master,1);pages=g(duck,1);recital=g(pages,1);bed=g(recital,.42);')
   patch('Object.assign(sound,{update,mute','sound.festivalMixer=()=>ctx&&{ctx,effects,bed,master,talk,pages,recital};Object.assign(sound,{update,mute')
 }
 if(key==='first-person')patch("includes(event))sound.sample(event,false)","includes(event)&&!options.night?.ticket.isTrain)sound.sample(event,false)")
 if(key==='directory'){
  patch('散歩版どうしなら見習い帳、きっぷ帳、おすそわけも移ります。読み込みでは今の記録も残します。','夜市版どうしなら、散歩の帳面、切手、灯籠、金魚、曲、花火も移ります。コインと街の所持品は端末ごとです。読み込んだ曲・花火・金魚・かき氷は次に使う組み合わせになります。')
  patch('JSON.stringify(ctx.snapshot())','JSON.stringify({...ctx.snapshot(),festival:ctx.festival?.data})')
  patch('const data=JSON.parse(await f.text());ctx.merge(data)','const data=JSON.parse(await f.text());ctx.merge(data);ctx.festival?.mix(data.festival)')
 }
 if(key==='porch'){
  patch("const storage='kazemachi-neighbors-1'","const storage='kazemachi-neighbors-festival-1'")
  patch("readStreet(localStorage.getItem(storage))","readStreet(localStorage.getItem(storage)??localStorage.getItem('kazemachi-neighbors-1'))")
 }
 if(key==='first-person'){
  s="import {celebration} from 'islands:festival'\n"+s
  patch('function closeRadio(again=true){',`const night=celebration({people,life,metro,menu,photo,takeoff,flyFromView,reset,resize,go,stopRace,streetWalk,
    busy:()=>radio||life.visible||metro.visible||menu.visible||people.open,refreshLife,stepAside:()=>{context=null;priorStep=0;clear()},force:()=>perform()})
   options.night=night
   `+(prod?'':'globalThis.__yoDebug=night;globalThis.__fotoRay=T.Raycaster;\n')+'function closeRadio(again=true){')
  patch('||radio||people.open','||radio||people.open||night.block')
  patch('people.leave();poses.set','night.leave();people.leave();poses.set')
  patch('const receipt=life.visit(id,travelled)','const receipt=life.visit(id,travelled);night.arrive(id,key,travelled)')
  // Free walking still sees everyone. During a visit the exact same query
  // drives the HUD, touch and keyboard, and a stall cannot take focus.
  patch('const citizen=people.aim(p);','if(people.ctx.state.guide)return people.aim(p)\n  const game=night.aim(p);if(game)return game\n  const citizen=people.aim(p);')
  patch('if(act.citizen)return','if(act.night)return night.touch(act.night)\n  if(act.citizen)return')
  patch('if(people.key(e))return','if(active&&night.key(e))return\n  if(people.key(e,context))return')
  patch('people.tick(dt,overlay());','night.before(dt);people.tick(dt,overlay());')
  patch('if(!people.walk(dt,walk,side,held))runner.step(dt,walk,side,rush)','if(!night.move(dt,walk,side,held)&&!people.walk(dt,walk,side,held))runner.step(dt,walk,side,rush)')
  patch('intro:people.intro','intro:hash=>night.parse(hash,true)||people.intro(hash)')
 }
 if(key==='low-flight'){
  s="import {secureRoofs} from 'islands:new-neighbours'\n"+s
  patch('export function pilotSpace(q,houses,city){','export function pilotSpace(q,houses,city,roofs){')
  patch(' return function constrain(p,v){',' if(roofs)secureRoofs(solid,roofs,q.id+1)\n return function constrain(p,v){')
 }
 if(key==='sky-field'){
  s="import {borough} from 'islands:new-neighbours'\nimport {farCentre,silhouette} from 'islands:far-harbour'\n"+s
  const from=s.indexOf(' const [core]=all'),to=s.indexOf(' const m=b.mesh(material',from)
  if(from<0||to<from)throw Error('Distant city generator has changed')
  s=s.slice(0,from)+' farCentre(b,site,city,level)\n'+s.slice(to)
  patch('const k=site.id<50?site.id:50+site.d.kind','const k=site.id<50?site.id:site.id===466?60:50+site.d.kind')
  patch('const n=r>=10?20:14','const n=r>=10?13:9')
  patch('for(let i=0;i<3;i++){\n    const a=i*2.31','for(let i=0;i<2;i++){\n    const a=i*2.31')
  patch("const mesh=new T.InstancedMesh(skyline(one,local,level,material),material,list.length)",`const mesh=new T.InstancedMesh(skyline(one,local,level,material),material,list.length)
  const tiny=new T.InstancedMesh(silhouette(one,local,level,material),material,list.length)
  tiny.name='遠景の島々 '+one.code;tiny.frustumCulled=false;tiny.visible=false;parent.add(tiny)`)
  patch("sites.push({id:o.id,matrix:", "sites.push({id:o.id,centre:o.centre,s:o.s,matrix:")
  patch('batches.push({mesh,sites,last:[]})','batches.push({mesh,sites,last:[]},{mesh:tiny,sites,last:[],tiny:true})')
  patch('return function refresh(cam,near){','return function refresh(cam,near,lite){')
  patch('for(const {mesh,sites,last} of batches){',`const cut=(lite?978:1665)*max(.846,min(2.25,cam.projectionMatrix.elements[5]/1.663))
  for(const {mesh,sites,last,tiny=false} of batches){`)
  patch('if(near.has(site.id)||!frustum.intersectsSphere(site.bounds))continue',`if(near.has(site.id)||!frustum.intersectsSphere(site.bounds))continue
    const d=cam.position.distanceToSquared(site.centre)
    if((d>(cut*site.s)**2)!==tiny)continue`)
  patch('level.constrain=pilotSpace(level.q,record.square.houses,local)',`record.borough=borough(tile,site,level,local)
   level.constrain=pilotSpace(level.q,record.square.houses,local,record.borough.plot)`)
  patch('v.life?.dispose();v.square.dispose()', 'v.life?.dispose();v.borough?.dispose();v.square.dispose()')
  patch('animate(v.local,now);v.rig.tick(now,options)','animate(v.local,now);v.rig.tick(now,options);v.borough.update(now,detail,options,cam)')
  // The dust ring is a distant skyline detail. Each city has a different
  // physical scale. Fade before a flier or a moving carriage reaches it.
  patch(' const cache=new Map(),showing=new Map(),siteOf=id=>grid.site(id)',` const cloudDust=port.material.clone()
 cloudDust.transparent=true;cloudDust.depthWrite=false;cloudDust.opacity=.83
 cloudDust.onBeforeCompile=shader=>{
  shader.vertexShader='varying float dustWeight;\\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\\n dustWeight=smoothstep(12.,39.,-mvPosition.z/(.91743*length(modelViewMatrix[0].xyz)));')
  shader.fragmentShader='varying float dustWeight;\\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=dustWeight;\\n #include <opaque_fragment>')
 }
 const cache=new Map(),showing=new Map(),siteOf=id=>grid.site(id)`)
  patch('local.traverse(o=>{if(o.isMesh)o.material=port.material})',`local.traverse(o=>{if(o.isMesh){
     o.material=port.material
     if(o.name.startsWith('h_wisp')){o.material=cloudDust;o.position.y=33.8}
   }})`)
  patch('renderer.render(port.scene,cam)','if(!options.night?.optics.render(renderer,port.scene,cam,options))renderer.render(port.scene,cam)')
  patch('distantViews(cam,showing)','distantViews(cam,showing,lite)\n  options.night?.paint({root,port,cam,now,showing,pier,home})')
  patch('if(options.flight||options.journey)shore.set','if(options.flight||options.journey||options.night?.wide)shore.set')
  patch('else if(home>=0)shore.set(65,740,.245)','else if(home>=0)shore.set(65,740,.245)')
 }
 if(key==='settlements'){
  s="import {marketFloor,stallAt} from 'islands:pier'\n"+s
  patch('if(v>37.28&&w<3.31)return null','if(v>38.3&&w>2.09)return null')
  patch('if(v< -1.62||v>39.04||prior!=null','if(v>38.38)return marketFloor(q,u,v,prior)\n if(v< -1.62||v>39.04||prior!=null')
  patch('return v>29.3?',`return v>39?stallAt(q.uv(x,z).u,v,id+1):v>29.3?`)
  patch("if(abs(u)<6.7&&v>28.7&&v<=39.4)","if(v>=38.7)return null\n   if(abs(u)<6.7&&v>28.7&&v<=39.4)")
 }
 if(key==='high-street'){
  patch('b.box(ink,0,.575,39.172,14.57,1.137,.113)\n b.box(brass,0,1.183,39.172,14.57,.108,.161)',`for(let i of [-1,1]){b.box(ink,4.85*i,.575,39.172,4.87,1.137,.113);b.box(brass,4.85*i,1.183,39.172,4.87,.108,.161)}`)
  patch("'のりば　↓　そらいろ線','列車 ・ 空の散歩道'","'空に咲く夜市　↑','そらいろ線  ↓　／　列車 ・ 空の散歩道'")
 }
 if(key==='airchart'){
  s="import {lastDeck} from 'islands:route'\nimport {observatoryBounds} from 'islands:high-site'\n"+s
  patch("function closest(p){",`const terraces=observatoryBounds(sites,V)
  const walks=sites.map(site=>{
   const q=square(site.id),m=q.at(0,0),c=site.place(V(m.x,q.y,m.z)),a=q.a+site.rot
   return {site,c,s:site.s,sn:sin(a),cs:cos(a),end:lastDeck(site.id+1)}
  })
  function closest(p){`)
  patch("const radius=hypot(p.x,p.z)",`for(const {site,c,s,sn,cs,end} of walks){
    const y=(p.y-c.y)/s;if(y< -24||y>48)continue
    const x=(p.x-c.x)/s,z=(p.z-c.z)/s,v=sn*x+cs*z
    if(v<25||v>end+34)continue
    const az=cs*x-sn*z,u=abs(az),edge=az>0&&v>39&&v<57.66?27.45:v<64?13.2:6.5
    if(u>edge+40)continue
    const d=(max(0,u-edge)**2+max(0,34-v,v-end)**2+y*y)
    if(d<score){score=d;near=site}
   }
   for(const {site,c,s,r,h,b} of terraces){
    const dx=(p.x-c.x)/s,dy=(p.y-c.y)/s,dz=(p.z-c.z)/s
    const d=max(0,hypot(dx,dz)-r)**2+max(0,b-dy,dy-h)**2
    if(d<score){score=d;near=site}
   }
   const radius=hypot(p.x,p.z)`)
  patch('max(0,-v,v-39.38)','max(0,-v,v-lastDeck(0))')
 }
 if(key==='high-street'){
  s="import {porticoFrame,portico,platformRose} from 'islands:portico'\n"+s
  patch('const lift=plate.mesh(', 'platformRose(plate,front);const lift=plate.mesh(')
  patch('boardingPier(paint,q.palette)','boardingPier(paint,q.palette);porticoFrame(paint);const waybill=portico(squareGroup,site,front)')
  patch('crew.visible=on;windows.visible=phase!==0','crew.visible=on;windows.visible=phase!==0;if(on)waybill(options,t)')
  s="import {deckArt} from 'islands:deck-art'\nimport {otherWindows} from 'islands:neighbourhood'\n"+s
  patch('roof(b,w,h,paint,i,kind)','roof(b,w,h,paint,i,kind)\n  otherWindows(b,lights,paint,x,z,side,storeys,w,i,kind)')
  patch("const houses=[]","const houses=[];const promenade=deckArt(squareGroup,site.id+1,material)")
  patch("squareGroup.traverse(m=>{","promenade.dispose();squareGroup.traverse(m=>{")
 }
 if(key==='walk-map'){
  s="import {lastDeck} from 'islands:route'\n"+s
  const miniPath=()=>patch("dot(0,61,2.48,'#ec694f')",`const end=lastDeck(q.id+1)
    c.fillStyle='#fcf3da';c.fillRect(-3.3,62,6.6,end-62);c.fillRect(-6.3,end-11.2,12.6,11)
    path(0,41.5,20.5,41.5,2.8,'#fcf3da');path(20.5,41.5,20.5,50,2.75,'#fcf3da');dot(20.5,50,7.05,'#fcf3da');dot(20.5,50,5.52,'#2aa98e');dot(20.5,50,2.03,'#fff8bd')
    path(0,62,0,end-2,1.24,'#edab50')
    for(let k=68;k<end;k+=12)dot(0,k,1.19,'#a9678f')
    dot(0,end-4,2.77,'#ef6e49');dot(0,61,2.48,'#ec694f')`)
 
  patch("path(0,.3,0,34.5,1.8,'#fcd77c')",`c.fillStyle='#ffefc8';c.fillRect(-2.5,38,5,8);c.fillRect(-13,44,26,19)
    for(const side of [-1,1])for(let i=0;i<3;i++)dot(9.6*side,47+i*5.9,1.95,['#ec8157','#488e92','#ba6887'][i])
    dot(0,61,2.48,'#ec694f')
    path(0,.3,0,43.9,1.8,'#fcd77c')`)
  miniPath()
 }
 if(key==='low-flight'){
  s="import {marketSolids} from 'islands:pier'\n"+s
  patch('const blocks=/^','marketSolids(box,q)\n const blocks=/^')
 }
 return s
}

