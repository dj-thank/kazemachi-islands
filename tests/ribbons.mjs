import assert from 'node:assert/strict'
import {test} from 'node:test'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,rmSync,rmdirSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {newRibbon,remaining,readRibbon,shareLink,cleanStops} from '../work/voyager/bloomnight/tide/ribbon.mjs'
import {randomTicket,limit} from '../work/voyager/bloomnight/tide/protocol.mjs'
import {sortSquare,nearby} from '../harbour/lanterns.mjs'
import {harbour} from '../harbour/service.mjs'
import {openBook} from '../harbour/sqlite.mjs'

test('a meeting invitation never goes in the query, save or normal town link',()=>{
 const ms=Date.now(),value=newRibbon(ms),address='https://example.org/?town=099&visit=radio#night/099'
 assert.equal(remaining(value,ms),1800)
 assert.equal(remaining(value,ms+1800000),0)
 assert.equal(remaining(value,ms-16100),0)
 assert.equal(remaining(value+'x',ms),0)
 assert.equal(remaining(true,ms),0)
 const url=shareLink(address,0,'ja',value)
 assert.equal(url,'https://example.org/?lang=ja#night/000~'+value)
 assert.equal(shareLink(url,500,'en'),'https://example.org/?lang=en#night/500')
 assert.deepEqual(readRibbon(new URL(url).hash),{town:0,route:'#night/000',code:value})
 assert.equal(readRibbon('#night/501~'+value),null)
 assert.equal(readRibbon('#night/022~'+value+'/'),null)
 assert.deepEqual(cleanStops([[0,6],[500,43]]),[[500,43],[0,6]])
 assert.deepEqual(cleanStops([[0,12],[0,2]]),[])
 assert.throws(()=>shareLink('file:///play.html',23,'ja',value))
})
test('the presence upgrade keeps a previous server’s journal and day stamps',()=>{
 const path=mkdtempSync(join(tmpdir(),'kazemachi-test-')),file=join(path,'previous.db')
 try{
  const old=new DatabaseSync(file)
  old.exec(`PRAGMA user_version=1;
   CREATE TABLE harbour_seat (id TEXT PRIMARY KEY, town INTEGER, touched INTEGER);
   CREATE TABLE harbour_stamp (day TEXT PRIMARY KEY);
   INSERT INTO harbour_stamp VALUES ('2026-12-01');
   CREATE TABLE harbour_book (rev INTEGER);
   INSERT INTO harbour_book VALUES(3);`)
  old.close()
  for(let i=0;i<2;i++){
   const book=openBook(file)
   try{
    assert.equal(book.prepare('SELECT rev FROM harbour_book').first().rev,3)
    assert.equal(book.prepare('SELECT day FROM harbour_stamp').first().day,'2026-12-01')
    assert(book.prepare('PRAGMA table_info(harbour_seat)').all().results.some(row=>row.name==='ribbon'))
   }finally{book.close()}
  }
 }finally{for(const name of ['previous.db','previous.db-shm','previous.db-wal'])rmSync(join(path,name),{force:true});rmdirSync(path)}
})
test('one thousand travellers at one gate, friends first, always sixteen total',()=>{
 const room={seats:new Set()},now=Date.now()
 const rows=Array.from({length:1000},(_,id)=>{
  const q={id,room,pose:[23,id,0,0],packet:String(id),expires:now+1000}
  room.seats.add(q);return q
 })
 rows[0].ribbon=rows[999].ribbon='meeting'
 rows[3].ribbon='elsewhere'
 sortSquare(room,now)
 const friends=[]
 const picked=nearby(rows[0],friends).split(',').map(Number)
 assert.deepEqual(friends,[999])
 assert.equal(picked.length,limit);assert.equal(picked[0],999);assert.equal(picked[1],1)
 assert.equal(new Set(picked).size,limit)
 assert.equal(nearby(rows[1]).split(',').length,limit)
 sortSquare(room,now+1001)
 assert(!nearby(rows[0]).split(',').includes('999'))
 for(const a of rows){a.ribbon='meeting';a.expires=now+2500}
 sortSquare(room,now)
 for(const a of rows){
  const group=[]
  const seen=nearby(a,group).split(',').map(Number)
  assert.equal(new Set(seen).size,limit);assert.deepEqual(seen,group)
  assert(!seen.includes(a.id))
 }
})
test('HTTP arrivals find their party in a crowd, track only town counts and can leave at once',async t=>{
 const DB=openBook()
 t.after(()=>DB.close())
 let now=Date.now()
 const request=harbour({clock:()=>now})
 const pulse=async(ticket,town,x,ribbon)=>{
  const req=new Request('https://example.net/api/tide/pulse',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ticket,ribbon,pose:[town,x,0,0,0,1,1,0,0]})})
  const r=await request(req,{DB})
  assert.equal(r.status,200)
  const body=await r.text()
  if(ribbon)assert(!body.includes(ribbon))
  return JSON.parse(body)
 }
 const a=randomTicket(),b=randomTicket(),code=newRibbon(now)
 const lead=await pulse(a,23,3600,code);now++
 for(let i=0;i<998;i++)await pulse(randomTicket(),23,i%200)
 const meet=await pulse(b,23,0,code)
 assert.deepEqual(meet.known,[lead.id])
 assert.equal(meet.here,1000);assert.equal(meet.peers.length,16)
 assert.equal(meet.peers[0][0],lead.id)
 assert.deepEqual(meet.stops,[[23,1]])
 const outsider=await pulse(randomTicket(),23,0)
 assert(!('stops'in outsider)&&!('known'in outsider))
 assert(!JSON.stringify(outsider).includes(code))
 now+=1500
 await pulse(a,500,0,code)
 const follow=await pulse(b,23,0,code)
 assert.deepEqual(follow.known,[])
 assert.deepEqual(follow.stops,[[500,1]])
 now+=3
 await pulse(a,500,0)
 assert.deepEqual((await pulse(b,23,0,code)).stops,[])
 now+=1800000
 const expired=await pulse(a,23,0,code)
 assert(!('stops'in expired)&&!('known'in expired))
})
