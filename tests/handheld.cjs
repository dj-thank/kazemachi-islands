// SPDX-License-Identifier: MIT
// Optional integration test. Run after npm run build with Playwright available.
// Launch the actual game in a clean profile. Never point this at a public host.
const {chromium,webkit,devices}=require('playwright')
const webkitMode=process.argv.includes('--webkit')
const {readFileSync}=require('node:fs')
const {createServer}=require('node:http')
const {once}=require('node:events')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')

async function check(){
 const {attachHarbour}=await import('../harbour/node.mjs')
 const {publicFiles}=await import('../harbour/static.mjs')
 const send=publicFiles(readFileSync(resolve(__dirname,'../dist/風待ち群島_空に咲く夜.html')))
 const server=createServer((req,res)=>{
   if(!harbour.handle(req,res))send(req,res,decodeURI(new URL(req.url,'http://localhost/').pathname))
 })
 const harbour=attachHarbour(server,{file:':memory:'})
 let browser
 try{
   server.listen(0,'127.0.0.1')
   await once(server,'listening')
   const origin='http://127.0.0.1:'+server.address().port
   browser=webkitMode?await webkit.launch({headless:true}):
     await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true})
   const errors=[]
   async function open(mobile){
     const page=await browser.newPage({...(mobile&&webkitMode?devices['iPhone 13']:{}),viewport:mobile?{width:393,height:852}:{width:1366,height:768},
       isMobile:mobile,hasTouch:mobile,locale:'ja-JP'})
     page.on('pageerror',e=>errors.push(e.message))
     await page.goto(origin+'/?lang=ja')
     await page.waitForFunction(()=>document.querySelector('#boot')?.hidden,null,{timeout:90000})
     return page
   }
   const page=await open(true)
   const tap=selector=>page.locator(selector).tap()
   const action=(id,scope='#yo-panel')=>tap(scope+' [data-yo="'+id+'"]')
   const role=kind=>page.locator('#walking[data-hand="'+kind+'"]').waitFor()
   async function fits(selector,count){
     const buttons=page.locator(selector)
     await buttons.first().waitFor()
     const rows=await buttons.evaluateAll(nodes=>nodes.map(node=>{
       const {left,top,right,bottom,width,height}=node.getBoundingClientRect()
       const target=document.elementFromPoint(left+width/2,top+height/2)
       return [node.id||node.dataset.yo,node.contains(target)&&left>=0&&top>=0&&
         bottom<=innerHeight+.5&&right<=innerWidth+.5&&width>=43.9&&height>=43.9,
         [left,top,width,height,innerWidth,innerHeight,target?.closest('button,dialog,[id]')?.id]]
     }))
     assert.equal(rows.length,count,selector)
     assert.ok(rows.every(([,ok])=>ok),JSON.stringify(rows))
   }
   await fits('#yo-entry .yo-choice button',5)
   await fits('#hm-quick button',4)
   await tap('#hm-menu')
   await page.locator('#yo-panel[data-spread=controls]').waitFor()
   await action('close')
   assert.ok(await page.locator('#yo-entry').isVisible())
   await tap('#hm-pick')
   await action('places')
   const query=page.locator('#yo-query')
   await query.fill('０２４')
   await query.press('Enter')
   assert.equal(await query.evaluate(n=>n===document.activeElement),false)
   await fits('#yo-results button',2)
   assert.equal(await page.locator('#yo-results [data-yo=warp-24]').count(),1)
   await action('close')
   assert.equal(await page.locator('#yo-entry').isVisible(),true)
   // A first-time player can fly without a tour or navigating a dialog.
   await tap('#hm-fly')
   await fits('#hm-glide,#footJump,#flyDown,#takeoff',4)
   await tap('#hm-glide')
   await page.locator('#hm-glide[aria-pressed=true]').waitFor()
   await tap('#hm-glide')
   await page.locator('#hm-glide[aria-pressed=false]').waitFor()
   await tap('#takeoff')
   await role('walk')
   await action('controls','#hm-dock')
   await action('front')
   await action('start','#yo-entry')
   await role('auto')
   await fits('#hm-dock [data-yo=local-fly]',1)
   await tap('#yo-stride')
   await role('walk')
   const surface=()=>page.locator('#view').evaluate(c=>[c.width,c.height])
   const firstSurface=await surface()
   for(const [width,height] of [[320,568],[844,390],[412,890]]){
     await page.setViewportSize({width,height})
     await fits('#hm-dock button',4)
     await fits('#footPad,#footJump,#takeoff',3)
     await page.waitForFunction(()=>{
       const box=document.querySelector('#view').getBoundingClientRect()
       return Math.abs(box.width-innerWidth)<1 && Math.abs(box.height-innerHeight)<1
     })
     if(webkitMode)assert.deepEqual(await surface(),firstSurface,'rotation resized the WebKit drawing buffer')
   }
   await action('light','#hm-dock')
   await action('music','#yo-page')
   await page.locator('.yo-piano').scrollIntoViewIfNeeded()
   await fits('.yo-piano button',8)
   for(const n of [0,4,7])await action('note-'+n,'#yo-page')
   await page.locator('#yo-paper [data-yo=beat-3][aria-pressed=true]').waitFor()
   await tap('#hm-back')
   await action('vista','#yo-page')
   await fits('.island-window .sky-spool button',12)
   await action('frame-10','.island-window')
   await page.locator('.sky-spool [data-yo=frame-10][aria-pressed=true]').waitFor()
   await action('close','.island-window')
   await role('walk')
   await action('light','#hm-dock')
   await action('fish','#yo-page')
   await page.keyboard.press('Escape')
   await page.locator('#yo-panel[data-spread=light]').waitFor()
   await action('shell','#yo-page')
   await fits('#hm-ignite [data-yo=ignite]:enabled',1)
   await tap('#hm-back')
   await action('places')
   await action('warp-24','#yo-results')
   await role('walk')
   await page.locator('#td-watch .td-face').filter({hasText:'024'}).waitFor()
   await tap('#takeoff')
   await page.locator('#walking[data-flying] #flyDown').waitFor()
   await fits('#footPad,#footJump,#flyDown,#takeoff',4)
   assert.equal(await page.locator('#hm-dock').isVisible(),false)
   for(const [width,height] of [[390,844],[320,568],[844,390]]){
     await page.setViewportSize({width,height})
     await page.locator('#footActions').waitFor()
     await fits('#footActions button:visible',4)
     assert.equal(await page.locator('#footJump').getAttribute('aria-label'),'上昇')
     const space=await page.evaluate(()=>document.querySelector('#footActions').getBoundingClientRect().left-
       document.querySelector('#footPlace').getBoundingClientRect().right)
     assert.ok(space>=4,'flight controls cover the town name at '+width)
     if(webkitMode)assert.deepEqual(await surface(),firstSurface)
   }
   await page.close()
   const desktop=await open(false)
   assert.equal(await desktop.locator('#hm-pick').isVisible(),false)
   assert.equal(await desktop.locator('#hm-quick button:visible').count(),4)
   await desktop.locator('#yo-entry [data-yo=free]').click()
   await desktop.locator('#yo-hud').waitFor()
   assert.equal(await desktop.locator('#hm-dock').isVisible(),false)
   assert.deepEqual(errors,[])
   console.log(webkitMode?'WebKit':'Chromium','PASS: title, town search, guided and free walk, touch targets, activities, back, warp, flight and desktop fallback')
 }finally{
   await browser?.close()
   harbour.close()
   server.closeAllConnections()
   server.close()
 }
}
check().catch(err=>{console.error(err);process.exitCode=1})
