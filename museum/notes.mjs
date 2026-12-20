// CC0. The first object is the harbor. Each of the ten families then
// has three workshop patterns. The captions refer to the actual meshes.
const guides=[
  ['The Sailmakers’ Harbor','風をはらむ九枚の布。船べりが小さく上下します。','Nine patches make one sail. Follow the rise and fall of the hull.'],
  ['The Flour Mill','布の羽根が、回るたびに三つの粉袋をかすめます。','See how the cloth blades sweep over the three sacks at the mill.'],
  ['The Bellows Wheel','歯車の後ろで、蛇腹がゆっくり伸び縮みします。','Look behind the wheel. The folded bellows open and close.'],
  ['Three Wind Gauges','三つの風杯を上から見ると、回る速さの違いがわかります。','Look down at the three cup rotors and compare their speeds.'],
  ['The Curved Platform','線路の内側に並ぶ小さな柱の間から、機関車を探してみて。','Watch the engine through the row of pillars inside the track.'],
  ['First Train of the Day','屋根のアーチを額縁にして、列車が通るのを待ちましょう。','Frame the engine in the arch as it comes round the bend.'],
  ['The Repair Turntable','列車と、線路の内側の転車台。先に一周するのはどちら？','Which completes a lap first, the engine or the repair turntable?'],
  ['The Night Conservatory','温室の骨組みの間で、大きな花と小さな花が開きます。','Compare the tiny flowers with the one high in the ribs of the greenhouse.'],
  ['The Pressed Flower Clock','文字盤の花びらを数えながら、針を目で追ってみて。','Follow the hand past twelve petal-shaped hour marks.'],
  ['The Florist’s Nursery','真鍮の輪のてっぺんに、鉢のいらない花がひとつ。','One blossom needs no pot. Look at the very top of the brass hoop.'],
  ['An Eye on the Sky','階段を目印に、塔の丸い屋根が回るところを見てみて。','Use the little stairway as a marker to see the dome revolve.'],
  ['The Armillary Sphere','三つの輪が重なっては離れるところを、正面からどうぞ。','Look straight through the rings as they overlap and slowly part.'],
  ['The Moonwatch Telescope','斜めから見ると、望遠鏡が少しずつ仰ぐ様子がわかります。','From the side, see the telescope tilt to follow the moon.'],
  ['The Cutting Wheel','研磨輪に並べた五つの石が、順番に光を返します。','Five stones on a cutting wheel catch the light in turn.'],
  ['The Furnace Crown','炉の縁と、回る水晶の冠。少し上からのぞいてみて。','Tilt the model for a view over the furnace rim into its turning crown.'],
  ['Hanging Crystals','柱を中心に、吊られた水晶が交互に持ち上がります。','Watch one suspended crystal lift as the other comes down.'],
  ['The Ripple Organ','高さの違うパイプの手前で、楽譜の小さな円盤が回ります。','Below the uneven row of pipes, find the little spinning score.'],
  ['The Winged Piano','鍵盤の奥で、ピアノの蓋が呼吸のように上下します。','Behind the keys, the lid rises and falls like a quiet breath.'],
  ['The Stairway Harp','弦の長さを見比べたら、足もとの楽譜の円盤を探してみて。','Compare the lengths of the strings, then find the score turning at their feet.'],
  ['The Harvest Carousel','四つのかごが、枝になった梨の下を巡ります。','Four baskets take turns passing under the pears on the tree.'],
  ['The Orchard Steps','棚は三段。右端のかごに残った梨がゆっくり揺れます。','Count three levels of fruit, then look for a pear swinging at the end.'],
  ['The Grading Wheel','選果台の左に、小さな真鍮の水車が付いています。','A little brass waterwheel turns on the left of the sorting table.'],
  ['The Patchwork Sail','波にゆれる船を横から見ると、布を継いだところが見えます。','Turn the rocking boat broadside to see the patchwork in its sail.'],
  ['The Sailmakers’ Gate','干してある五枚の帆布が、少しずつずれて風を受けます。','Watch the breeze pass along five drying lengths of canvas.'],
  ['The Harbor Crane','足もとに積んだ板を目印に、浮標の高さを見比べてみて。','Use the stack of planks to measure how high the buoy rises.'],
  ['The Library Wings','本を載せた二枚の翼が、三段の丸い書架を巡ります。','Two wings carry books around three tiers of shelves.'],
  ['The Turning Page','開かれた本の上を、紙が一枚、行ったり来たり。','A single leaf lifts and settles over the open book.'],
  ['A Spiral of Poems','らせんの棚をたどったら、台座の横で回る鍵を見つけて。','Trace the spiral up, then find the key turning at the side of the base.'],
  ['The Fresnel Light','塔の縁の白いレンズが、視界から消えては戻ってきます。','The lens travels out of sight and returns around the rim of the tower.'],
  ['The Supper Signal','左右の灯りが動いたら、食堂に合図が届いたしるしです。','Two lights seesaw above a cup. Supper is on the table.'],
  ['The Tide Balance','海の色をした灯りが、波を追うようにゆっくり上がります。','Watch the sea-colored light rise as if it were riding a wave.'],
]

const customs={
  6:['三脚の椅子の向こうに、真鍮の輪と五線が浮かびます。','Look past three tiny chairs for a brass hoop and a five-line staff.'],
  23:['花の手前にある二つの歯車は、手回し映写機のものです。','Those two little wheels in front of the flowers belong to a hand-cranked projector.'],
  24:['覗き穴はふたつ。望遠鏡の上では、五つの星が巡ります。','Find both peepholes. Five stars circle above the telescope.'],
  467:['雨よけの下に、開いた手紙と小さなグラスが並んでいます。','Find a letter and a little glass beneath the shelter of the awning.'],
  500:['裏へ回ると、帰ってくる人のためのもう一脚が見えます。','Turn the box around to find the extra chair for the person coming home.']
}

export const tradeLabels=[
  ['大環港','Harbor'],['風車','Windmills'],['環状駅','Railways'],['花市場','Flowers'],
  ['天文台','Observatories'],['水晶街','Crystals'],['音楽堂','Music halls'],['果樹園','Orchards'],
  ['帆船港','Sailboats'],['図書の塔','Libraries'],['水灯台','Lighthouses'],
]

export function guide(item){
  const [name,...copy]=guides[item.kind?1+(item.kind-1)*3+item.variant:0]
  return {name,cue:customs[item.t]||copy}
}
