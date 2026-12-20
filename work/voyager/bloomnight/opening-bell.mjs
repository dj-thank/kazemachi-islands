// The street at the exact minute shown on the negative. A new visitor is
// looked up in the first edition's register; the timetable is never rewritten.
import {entrance} from '../walkin/timetable.mjs'
import {vocations} from './postmarks.mjs'
import {tastes} from '../walkin/kitchen-stories.mjs'
export const castCalls=new Map([
 [467,[543,46755,46771]],[500,[418,49999,49961]],[1,[471,942,923]],[23,[305,3266,3265]]
])
export const towns=[...castCalls.keys(),24,6,0]
for(let i=1;i<=500;i++)if(!towns.includes(i))towns.push(i)
export const jobsToPostmarks=[11,3,13,1,6,4,37,35,39,34,36,38,52,55,53,57,54,56,74,72,70,75,73,71,33,31,29,30,32,28,46,51,49,47,50,48,64,66,67,65,68,69,17,25,18,19,21,24,45,42,44,41,40,43,59,63,58,61,60,62,7,0,15,9,8,5,23,2,26,27,22,10,20,16,12,14]
const snacks='Baked pear & salted butter|Clear bean soup|Iced ginger punch|Plum soda|Pepper buns|Nori rice cakes|Candied petals|Barley tea rice|Blue bottle milk|Brown sugar wafers|Dried orange peel|Yuzu rice balls|Bean rolls|Mushroom parcels|Pear water|Honey toast|Toasted seeds|Salted apple|Soy milk porridge|Cold barley noodles|Tea jelly|Lemon water|Crisp potato ends|Sesame dumplings|Iced plum syrup|Firm custard|Peach mochi|Chestnut rice|Coffee on ice|Pie crust ends|Shiso rice balls|Soft salted eggs'.split('|')
// Each line points at one actual object on the tray. In English it carries
// the same visual clue as the Japanese line. No guess can cost a coin.
const clues=[
 ['熱い梨に塩をひとつまみ。バターが溶けていくやつ。','A hot pear, a pinch of salt and butter just starting to melt.'],
 ['澄んだスープに、豆がころん。芽が透けて見えるよ。','You can see a tiny sprout inside each bean in the clear broth.'],
 ['冷たいのに、のどがぽっとするの。生姜のおかげかな。','It’s ice cold, but the ginger warms my throat.'],
 ['すももの皮に小さな泡が集まるの。','Tiny bubbles gather on the skin of the plum.'],
 ['パンの先っぽ、まだ山椒の木の匂いがする。','The tip of the bun still smells of pepper leaves.'],
 ['お餅のまわりで、海苔がぱりっと鳴るよ。','The nori crackles when I bite into the rice cake.'],
 ['お砂糖が溶けると、舌に花びらだけ残るよ。','When the sugar melts, a petal rests on my tongue.'],
 ['ふたを開けると、ごはんから麦茶の香り。','Lift the lid. The rice smells of barley tea.'],
 ['青い瓶の底にね、白いのがひとくちだけ。','In the blue bottle, there’s one last sip of white.'],
 ['黒糖のところが、ぱりっと薄く焼けてるの。','I love how thin and crisp the brown sugar bakes.'],
 ['蜜柑の皮が、くるっと一周。お日さまの味。','A curl of orange peel. It tastes like sunshine.'],
 ['白玉を転がすと、柚子の皮がついてくるよ。','Roll one white rice ball and the yuzu peel follows.'],
 ['丸パンの豆、ちぎる前に数えてみる？','Can you count the beans before we split the bread roll?'],
 ['包みをひらくと、くるみと茸のいい香り。','Open the parcel and you can smell walnuts and mushrooms.'],
 ['雨上がりに飲む、ほんのり梨の味がする水。','I drink pear water just after the rain.'],
 ['パンに染みた蜂蜜、ちょっと焦げたとこが好き。','Look at the honey soaked into that golden toast.'],
 ['最後の種が一粒、炒るときにぱちんと跳ねたよ。','The very last seed popped out of the pan as it toasted.'],
 ['熱い林檎に塩がひと粒、甘くなるよ。','Just one grain of salt makes a hot apple sweeter.'],
 ['お粥に張った豆乳の膜、そっとすくいたい。','I like to skim the soy milk off the porridge.'],
 ['ひんやりした麺を上げると、麦の匂いがする。','Lift those cold noodles. They smell like barley.'],
 ['向こうが透けるくらい薄いお茶。ぷるぷる揺れるよ。','Pale, almost clear tea that wobbles like jelly.'],
 ['檸檬の輪の向こうで、氷がきらっとしたよ。','I can see ice sparkling through a ring of lemon.'],
 ['お芋はね、かりっと揚がった端っこがいいな。','The crunchy ends of the potatoes are the best bit.'],
 ['団子をころころ。胡麻をいっぱいまとわせて。','Roll the dumplings until they’re covered in sesame.'],
 ['梅の蜜と大きな氷。混ぜるのは、一度だけ。','A big block of ice and plum syrup. Stir it only once.'],
 ['プリンに匙の形がきれいに残ると、うれしいな。','I love custard firm enough to keep the mark of my spoon.'],
 ['お餅の中に、みずみずしい桃がかくれてる。','There’s a juicy slice of peach hiding inside the mochi.'],
 ['栗にひと粒、おこわがくっついてきた。','A grain of sticky rice is clinging to the chestnut.'],
 ['氷がひとつ、からん。珈琲の色が変わっていく。','One cube hits the glass. My coffee changes colour.'],
 ['パイを一枚割って、きつね色の耳を半分こ。','Split the pie. I’ll take a golden edge of the crust.'],
 ['おむすびに、しそをもう一枚巻きたいな。','I’d wrap one more shiso leaf around that rice ball.'],
 ['塩たまご、黄身がとろっと流れちゃうよ。','Be careful with the salted eggs. The yolks are runny.']
]
// The bite after a correct answer. Same details as the first-edition
// kitchen scenes: the bloom of steam, crumbs, the light through a bottle.
const aftertaste=[
 'A pinch of salt while the pear’s hot. I like the puddle of butter it leaves on the plate.',
 'Float the last bean in the soup. Hold it up to the window. See the little curl inside?',
 'It’s cold at first. Swallow, and suddenly the back of your neck is warm.',
 'The bubbles gather on the plum skin. Watch. When one slips free, they all rise at once.',
 'Smell the tip of the bun. For a second you’re up in the pepper tree.',
 'All four corners of the seaweed curl up. Wrap it too soon and they lie flat.',
 'Let it melt on your tongue. The sugar goes and all at once there’s a petal.',
 'I lean in as I lift the lid. I don’t want to miss the smell of barley tea.',
 'Look at the bottom of the bottle. A last drop of milk turns the glass the loveliest blue.',
 'I save that crisp edge till last, just for the sound. Unless it snaps off. Then I eat it first.',
 'I love peeling it in one long spiral. When I eat it, I go round the same way.',
 'Roll one this way. See how the curl of yuzu peel comes along for the ride?',
 'How many beans do you think are in there? I’ve never guessed right before tearing it open.',
 'That rustling wrapper makes my stomach growl. The smallest walnuts smell the toastiest.',
 'I crave it when the rain stops. Even on a clear day the glass has raindrops on it.',
 'See where the honey caught on the toast? Hold just that bit up to the light.',
 'I wish you’d heard the seeds roasting. The last one pops just when you’ve forgotten it.',
 'One grain of salt on a hot apple. Soon you can’t tell which one tastes sweet.',
 'I save the skin on the soy milk so I can fold it with the first spoonful.',
 'Lift the noodles and you can smell the barley. Everyone says I eat too slowly.',
 'I made the tea so pale I can just see the colour of your shirt through it.',
 'I wait for the ice to slip through the lemon ring. By then, half the ice is gone.',
 'The big pieces go on display. The little ends I love hide at the bottom of the bag.',
 'Leave the sesame on your fingers. It will all find its way onto the last dumpling.',
 'Stir the plum syrup under the ice just once. That makes the last sip the sweetest.',
 'See how the custard holds the outline of my spoon? It came out just right today.',
 'The peach end first, or the plain mochi end? I can never make up my mind.',
 'A grain of rice is stuck to the chestnut. I like to eat those two together.',
 'The ice hits the glass. Just one clink. Then the coffee slowly changes colour.',
 'The middle’s still pale when you break it. Even if we share, we both get just as much crust.',
 'I tear off a little more shiso and wrap it round the rice. Even my fingertips smell good.',
 'Tip the two halves up a little. We don’t want that lovely yolk to run away.'
]
const offDuty=[
 'I file tickets in order of colour.','I write the songs of birds on the roof as sheet music.',
 'I rename all my flowerpots every month.','I only polish round stones from the roadside.',
 'I count the windows I can see through binoculars.','I copy street sounds with bottle caps.',
 'I turn old spools into spinning tops.','I give my neighbours little plates I fire myself.',
 'I measure my shadow on the bridge, one foot at a time.','I build stations out of empty boxes.',
 'I compare old soup recipes.','I draw cut flowers through a sheet of glass.',
 'I hang up cloth I dyed with rainwater.','I count the tiny insects around streetlights.',
 'I ask people to teach me old dance steps.','I embroider maps of train lines.',
 'I read one chapter at a time, halfway up the stairs.','I paint landscapes with the colour of toast.',
 'I follow the shadows of airships.','I mend broken teacups.',
 'I make tiny gardens in paper cups.','I trace mazes in the paving stones.',
 'I trap bubbles in ice.','I sort lost buttons by size.',
 'I carve little birds out of leftover wood.','I give names to the shapes of clouds.',
 'I turn old tablecloths into maps.','I record footsteps in the alley.',
 'I play a picture game with the neighbours across the street.','I draw in the steam above my cup.',
 'I make up new verses for songs.','I ask people what they used to call the harbour.'
]
export function shopName(W,j,en){return en?snacks[j]:W.L.foods[j]}
export function clerk(ctx,n,en){
 const {W,voices}=ctx,r=W.rows[n-1],p=W.profile(n),job=r[2],food=W.L.people[n-1][9],a=voices?.[n]
 const title=en?vocations[jobsToPostmarks[job]]:p.job
 return {n,name:p.name,food,job,title,line:(en?a?.en:a?.jp)||W.A.jobs[job][en?4:3],
   clue:clues[food][+en],hobby:en?offDuty[r[6]]:'休みの日はね、'+p.leisure+'の。',
   favourite:shopName(W,food,en),thanks:en?aftertaste[food]:tastes[food]}
}
export function selection(n,x){
 const answer=(n*7+x*5)%3,j=(x+3+((n*11)%24))%32,k=(x+1+(n*5)%30)%32
 const other=k===j?(x+31)%32:k
 const a=[j,other];a.splice(answer,0,x)
 return a
}
// First try the morning's own two simultaneous shifts. For a personal
// invitation the published start of that person's work day is authoritative.
export function callSheet(ctx,t,n=0){
 const {W,C}=ctx
 if(!C.valid(n)&&castCalls.has(t)){
  const [time,...ids]=castCalls.get(t)
  return {t,time,ids,featured:true}
 }
 if(C.valid(n))t=W.rows[n-1][1]
 let time=n?W.rows[n-1][14]:394+(t*31)%194
 const workers=m=>C.roll(t,m,0).here.filter(id=>{let a=C.when(id,m,0);return a.type==='work'&&entrance(a)===1})
 let list=workers(time)
 if(!n&&list.length<2){time=543;list=workers(time)}
 const first=n||list[(t*17+3)%list.length],data=W.L.people[first-1],job=W.rows[first-1][2]
 const keep=id=>id!==first&&W.L.people[id-1][9]!==data[9]
 const next=list.find(id=>keep(id)&&W.rows[id-1][2]!==job)||list.find(keep)||list.find(id=>id!==first)
 const ids=[first,next].filter(Boolean)
 return {t,time,ids,featured:false}
}


const mora='アイウエオ カキクケコ サシスセソ タチツテト ナニヌネノ ハヒフヘホ マミムメモ ヤユヨ ラリルレロ ワン ガギグゲゴ ザジズゼゾ ダヂヅデド バビブベボ パピプペポ'.replaceAll(' ','')
const latin='a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa n ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po'.split(' ')
export function personalName(W,id){
 const name=W.first(id)
 const ans=Array.from(name,c=>c==='ッ'?'~':c==='ョ'?'!o':c==='ュ'?'!u':c==='ャ'?'!a':latin[mora.indexOf(c)]||c).join('').replace(/~(.)/g,'$1$1').replace(/shi!/g,'sh').replace(/chi!/g,'ch').replace(/i!/g,'y')
 return ans.charAt(0).toUpperCase()+ans.slice(1)
}
