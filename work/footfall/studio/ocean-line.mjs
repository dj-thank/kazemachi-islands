// The long flight meets a real district. It starts above the outside lines,
// descends to the roofs of the cloud gardens and climbs the eastern approach.
import {spline} from './cruise.mjs'
import {fromStop} from './fairway.mjs'
import {coordinates,rooftop} from './sky-arrival.mjs'
import {islands} from './port-terraces.mjs'
import {V,polar} from './dockyard.mjs'
export const oceanTime=38,marketId=2
export const ports=[[0,'雲海の果て'],[5.9,'外海線を越えて'],[11.2,'大環港を望む'],[16.2,'雲庭の屋根'],[21.3,'機関の鼓動'],[27.8,'環状駅上空'],[33,'花時計の街へ']]
const P=(...a)=>V(...polar(...a))
const route=[
 [0,...[fromStop(20).eye,fromStop(20).aim,fromStop(20).f]],
 [3.6,P(1482,621,.234),V(-24,-38,0),62],
 [6.8,P(1391,364,.131),V(0,-27,0),57],
 [9.8,P(1188,191,.169),V(0,-21,0),49],
 [12.7,P(940,94,.293),V(8,7,0),51],
 [15.2,P(785,-23,.455),V(75,-32,20),56],
 [17.55,P(689,-126,.643),V(168,-97,32),64],
 [19.4,P(638,-150,.808),V(98,-114,43),66],
 [21.9,P(520,-134,.937),V(22,-73,0),65],
 [24.7,P(461,-66,1.131),V(107,19,-8),64],
 [27.2,P(465,11,1.273),V(160,84,23),62],
 [29.7,P(524,121,1.367),V(198,114,57),59],
 [32,P(532,188,1.397),V(285,120,84),57],
 [34.7,V(493,167,116),V(364,116,116),54],
 [38,null,null,49.5]
]
const market=coordinates(islands()[marketId])
export function ocean(age,aspect=16/9){
 const last=rooftop(market,aspect)
 const result=spline(route,age,last)
 result.f+=(last.f-49.5)*Math.max(0,Math.min(1,(age-34.7)/3.3))
 return result
}
