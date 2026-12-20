const appellations='Sunlit|Dawn|Starfall|Southwind|First Leaf|Cloudbreak|First Snow|Still Morning|Dappled Light|Solstice|Galaxy|Fairweather|Afterglow|Stillwind|Blue Sky|After Rain|Comet|Windvane|Fleeting Light|Evening Moon|Springwind|Crystal Light|Full Moon|Summer Gale|Whitecap|Tidesong|Marigold|Skylark|Meteor|Wisteria|Milky Way|Dayflower|Woodshade|Nightfall|Zephyr|Mirrorwater|Sunflower|Distant Thunder|Madder|Sunwheel|Clear Sky|Rainbow|Twilight|Stardust|Greenleaf|Heat Haze|Surfside|Gold Thread|Autumn Leaf|Farwater'.split('|')
const types='Windmill Port|Loop Station|Flower Market|Observatory|Crystal Quarter|Music Hall|Orchard|Sail Harbor|Library Tower|Lighthouse'.split('|')
const special={0:'Grand Ring Harbor',1:'Windwait Square',2:'Loop Station',3:'Flower Market',6:'Music Hall'}
export const enTown=t=>special[t]||appellations[Math.floor((t-1)/10)]+' '+types[(t-1)%10]
export const vocations='Sign painter|Miller|Apprentice painter|Wind vane calibrator|Sail yarn spinner|Alterations tailor|Windmill painter|Station clock keeper|Roofer|Street sweeper|Sound collector|Windmill blade maker|Night school archivist|Sunrise baker|Tea urn keeper|Post carrier|Props librarian|Ticket clerk|Rail park caretaker|Lost property clerk|Market cashier|Cap tailor|Noticeboard keeper|Hillside courier|Train sign keeper|Lunch box wrapper|Alley gardener|Railing polisher|Glass roof keeper|Flowerpot mender|Seed collector|Florist|Flower porter|Greenhouse gardener|Café server|Observatory guide|Star timekeeper|Star atlas binder|Star chart examiner|Lens polisher|Lamp courier|Lampshade maker|Lamplighter|Shadow puppeteer|Stained glass sorter|Crystal cutter|Music copyist|Instrument repairer|Choir librarian|Stagehand|Music café DJ|Theatre tuner|Pear sorter|Juice maker|Orchard ladder keeper|Basket weaver|Jam maker|Sapling gardener|Harbour shopkeeper|Sailmaker|Flag maker|Mooring hand|Seaside launderer|Harbour pilot|Book restorer|Book guide|Travelling librarian|Story reader|Coffee roaster|Picture book binder|Stew cook|Shell collector|Tide recorder|Lens frame maker|Lighthouse window cleaner|Lighthouse signal keeper'.split('|')
export const dreams=[
 'I want to find a day when the early shift and the late shift can sit at the same table.',
 'On my next day off I might step outside the station where I always change trains.',
 'Just once, I want to count the lights of my own town from far away.',
 'I know a shortcut I’ve never shown anyone. I’d like to take someone along.',
 'I want two photos of the same street from the same spot. One before opening, one after closing.',
 'I want to write a whole song out of the sounds of departures.',
 'I once waved someone off. I wish I could show them one thing I’ve got better at.',
 'I want to draw a book about the little things my friends do for us every day.',
 'I want to put up the first sign in an alley that has no name.',
 'Someone taught me a song. Now I’d like to teach it to a stranger.',
 'On the road I know by heart, I’d like to get lost just one more time.',
 'I want to draw one last pair of pages for an old picture book.',
 'I’ve kept this book for ages. I’d like to take it back with the person who read it with me.',
 'I’d love to show someone the exact spot where we found what they lost.',
 'I want to build a little waiting room to shelter people on rainy days.',
 'In the quietest hour of the day, I want to hear a concert for one.',
 'I’d like to take my oldest tool back to the person who made it, just to say thanks.',
 'What could we make out of nothing but handles from broken tools?',
 'I want to put a bench where we can sit together even on our busiest days.',
 'I want to hold a festival for people who don’t like loud noises, too.',
 'I want to visit the first shop to open and the last one to close, all in a day.',
 'I’d like to swap jobs for a day and see my own work from across town.',
 'I want a map of my walks that I can read with my eyes closed.',
 'I want to go looking for just the right colour for a new shop window.',
 'I’ve never seen the last stop. I’m hoping someone who gets off there will finish my drawing.',
 'I’m trying to wrap a bouquet so someone carrying bags can open it with just one hand.',
 'I want to write pieces so short that nobody has to stop playing to turn the page.',
 'I want a picture of daybreak, with the beam of the lighthouse still in it.',
 'Just once I’d like to trace the cracks in a pot before I give it back.',
 'I want to save a little night in the east window for those coming home from the night shift.',
 'After closing, I want to turn the chairs around so the kitchen staff get the view for once.',
 'One long step by the railing. Then everyone, tall or small, could see the same sky at the same moment.',
 'I want to hear the very first cut into a pear at the end of its journey.',
 'I want the empty basket to tell you, just by the smell, what it carried all the way here.',
 'I want to draw two lines for the children. One for the tide, and one for how much I sway.'
]
if(vocations.length!==76||dreams.length!==35||appellations.length!==50)throw Error('Festival postmarks')

