'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async game=>{
 const {p,open,act,key,snap,load,read,wait,audio,close}=game;
 await sample.watch(p);
 await require('../helpers/ticket-audio.cjs')(p);
 const first=await read(),extended=process.argv.includes('--minute');
 const views=[[0,0,10,'post'],[0,1,19,'dock'],[0,2,21,'plant'],[6,2,8,'canopy'],[1,0,19,'metro'],[8,0,10,'clinic']];
 for(const [n,site,hour,label] of views){
  const s=n?parked(first,n,100):{...structuredClone(first),site,day:100,quiet:true,visit:7};
  s.kits=s.stops;s.hour=hour;s.event={kind:'ash'};s.music=false;
  if(site===1||n===8){s.drape=100;s.gear=['frame']}
  await load(s);if(!await audio())await key('m');const before=await read();
  await open(n?'window':'danger');
  if(n)await act('stopView',n===6?2:1);else await act('noticeView');
  await wait(4310);await snap(label);
  assert.equal((await p.innerText('#use')).includes('末班车'),!n);
  const long=extended&&[0,1].includes(n)&&site===0;
  const trace=await sample(game,label,()=>wait(long?59350:9620));assert(trace.submitted>0);
  if(long)assert(trace.seconds>=60);
  await snap(label+'End');
  if(!n){
   const contacts=await p.evaluate(()=>window.paperContacts);
   const nearby=(await audio()).filters.filter(x=>x===1647).length;
   console.log('Matched contacts',contacts,'nearby tones',nearby);
   assert.equal(contacts.length,1);
   await key('e');await wait(917);await close();await wait(1010);await snap(label+'Away')
  }
  const after=await read();assert.equal(after.day,s.day);assert.equal(after.hour,s.hour);
  assert.equal(after.hull,before.hull);assert.deepEqual(after.bag,before.bag);
  assert.equal(!!after.event.notice,!n)
 }
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
