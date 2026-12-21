// Thirty frames per second. The same list supplies the player, the ticket
// and the screening room. Each action uses a live stop, never a rendered video.
export const reelStops=[
 [0,'islands','windrose',0,'tour','群島を一望する','Soar over the islands','左右を見渡して、空の線路を探そう。','Look around and trace a railway through the sky.'],
 [160,'orchard','orchard',467,'vista','果樹園の空へ','The airborne orchard','収穫の鐘を鳴らすと、果実のゴンドラが巡ります。','Ring the harvest bells and watch the fruit gondolas.'],
 [270,'neighbors','work1',467,'locals','朝市のご近所さん','Morning at the market','朝市でアユとサクに会い、ふたりの好物を届けよう。','Meet Ayu and Saku at the market. Bring each a favourite treat.'],
 [427,'chart','map',0,'atlas','星図で行き先を選ぶ','The star chart','街をひとつ選ぶと、乗り換えと所要時間が分かります。','Choose a town to see your route and journey time.'],
 [502,'train','seats',0,'ft-0','そらいろ線に乗る','The Sky Blue Line','列車ボタンで視点を選び、フィルムボタンで映画の視点に。','Tap the train to switch views. Tap the filmstrip for automatic shots.'],
 [690,'market','street',6,'ft-1','夜市の十五景を歩く','A walk through the fair','歩いて出会う十五の催し。いつでも止まれます。','Follow the fair through fifteen scenes. Stop anywhere.'],
 [814,'fish','bowl',6,'fish','星魚をすくう','Catch a goldfish','金魚をすくって、海の回廊で探してみよう。','Catch a fish and look for it at the aquarium bridge.'],
 [923,'fireworks','hearts',6,'shell','空に花を描く','Paint a firework','色と形を決めて、自分の花火を打ち上げよう。','Choose a shape and colour, then light up the sky.'],
 [1068,'flute','car2',6,'flute','笛吹きのゴンドラ','The cabin flautist','風鈴楽団で作った曲も、ここで聴けます。','The flautist knows the tune you saved at the fair.'],
 [1170,'post','deck',6,'cruise','空中郵便局に乗る','The flying post office','鈴を三度鳴らして、町からの返事を待とう。','Ring the bell three times to call to the town below.'],
 [1329,'stands','parade',6,'walk-crowd','虹の応援席へ','A rainbow of cheers','手を振ると、応援席に光の波が広がります。','Send a wave of colour along the stands.'],
 [1478,'loop','flyBy',6,'walk-rail','宙返りの急行','The sky loop','走りながら架かるレールを、列車と一緒に一周。','Follow the train as it lays its own tracks.'],
 [1626,'whale','tide',6,'walk-whale','泳ぐ港へ','A town that swims','クジラの背中の商店街。手を振る人を探して。','Look for the crew waving from the whale’s back.'],
 [1780,'reef','friend',6,'walk-reef','空の海をくぐる','An ocean in the sky','星魚すくいで出会った魚も泳ぎに来ます。','A fish you caught at the fair may swim past.'],
 [1889,'book','pages',6,'walk-folio','楽譜の街をひらく','A city between pages','一冊の楽譜がひらくと、街が立ち上がります。','Unfold a city hidden inside a book of music.'],
 [2010,'piano','piano',6,'walk-keys','拍子鳥と連弾','Play with the bird','足元の鍵盤と赤い靴。風鈴楽団で曲も作れます。','Follow the red shoes. Each piano key plays one note.'],
 [2124,'garden','crown',6,'walk-garden','水の庭に花を咲かす','Wake the water garden','花に水をあげて、上からのぞいてみよう。','Water the blossom and see it open from above.'],
 [2236,'bird','wings',6,'walk-bird','光の翼を追う','A bird made of light','小さな羽が集まる夜空を見上げて。','Look up as scattered feathers become a bird.'],
 [2362,'lily','lily',6,'walk-lily','リリベルと合奏','Play a duet with Lily','レ、ラ、高いレ。お手本のあとで三つの鈴を返そう。','D, A, high D. Play the three notes after Lily.'],
 [2555,'replies','shoal',6,'ft-2','五百通の金魚','The sky writes back','桟橋に着いたら、金魚のうろこから一通を開こう。','Open a letter on a goldfish scale at the pier.'],
 [2906,'hotaru','read',23,'ft-3','ホタルの手紙','Hotaru’s letter','手紙の行き先は023。朝五時五分の花市場へ。','Follow the letter to the flower market at 5:05 am.'],
 [3063,'observatory','starfall',24,'vista','天文台の屋根をひらく','Open the observatory','屋根をひらいて「星をのぞく」。500の街から届いた手紙が待っています。','Open the dome and look inside for letters from 500 towns.'],
 [3364,'projector','cantata',23,'vista','花の映写機を回す','Turn the flower reel','一コマずつ送るか、12コマを上映して屋根の花を咲かせよう。','Turn the wheel by hand or play all 12 frames to see the roof bloom.'],
 [3411,'window','windowNight',23,'ft-4','東の窓に夜を残す','Save a little night','温室で三つの品を組み立てたら、五百の街へ灯りを。','Assemble three pieces in the glasshouse and send the light home.']
].map(([first,id,plate,town,entry,ja,en,hint,help],i)=>{
 const timestamp=[Math.floor(first/1800),Math.floor(first/30)%60].map(x=>String(x).padStart(2,'0')).join(':')
 return {first,id,plate,town,entry,ja,en,hint,help,timestamp,stop:String(town).padStart(3,'0'),n:i+1}
})
export const fromFilm=key=>reelStops.find(s=>s.id===key)||null
import {circuit,districts,kindAt} from './sky-contours.mjs'
export function invitation(){
 try{const u=new URL(location.href)
 if(!u.hash&&u.searchParams.get('visit')==='lane'){
  const v=Number(u.searchParams.get('town')),town=Number.isInteger(v)&&v>=1&&v<=500?v:53
  return {entry:'avenue',town,timestamp:'№ '+String(town).padStart(3,'0'),ja:'五軒通りを歩こう',en:'Five Shops Lane',hint:'正面の店で街の仕事を体験。両脇の四軒にも立ち寄れます。',help:'Try the town trade at the far end, then visit the four shops along the lane.'}
 }
 if(!u.hash&&u.searchParams.get('visit')==='skyline'){
  const v=Number(u.searchParams.get('town')),town=Number.isInteger(v)&&v>=1&&v<=500?v:circuit[0]
  const [ja,en]=districts[kindAt(town-1)]||['はじまりの島々','Founding islands']
  return {entry:'vista',town,timestamp:'№ '+String(town).padStart(3,'0'),ja:(circuit.includes(town)?'空の十景・':'旅の手帖・')+ja,en:'Sky tour · '+en,hint:'左右で巡り、気になる街へ降りてみよう。',help:'Use the arrows to travel. Walk into any town.'}
 }
 if(!u.hash&&u.searchParams.get('visit')==='whale'){
  return {entry:'whale',timestamp:'✧',ja:'空の郵便船、星鯨号が寄港中。',en:'The Star Whale is in port.',hint:'六分ごとに次の街へ。鯨のボタンで灯りを贈ろう。',help:'A new port every six minutes. Tap the whale to send a light.'}
 }
 if(!u.hash&&u.searchParams.get('visit')==='wardrobe'){
  return {entry:'wardrobe',timestamp:'✧',ja:'旅の一歩は、風待ち衣装室から。',en:'Your journey starts in the wardrobe.',hint:'旅人を選ぶか、自分の GLB や VRM を持ち込めます。',help:'Choose a traveller or try a GLB or VRM from your device.'}
 }
 if(!u.hash&&u.searchParams.get('visit')==='radio'){
  const x=u.searchParams.get('town')||'023',town=/^\d{1,3}$/.test(x)&&+x<=500?+x:23
  return {entry:'radio',town,timestamp:'KZ '+String(town).padStart(3,'0'),ja:'音の郵便局',en:'Sound post',hint:'一通を預かって、この町の誰かに会いに行こう。',help:'Take a letter from one neighbour to another.'}
 }
 const stop=u.hash?null:fromFilm(u.searchParams.get('visit')),raw=u.searchParams.get('who')||'';return stop?.id==='neighbors'&&/^\d{1,5}$/.test(raw)&&+raw>=1&&+raw<=50000?{...stop,who:+raw}:stop}catch{return null}
}
