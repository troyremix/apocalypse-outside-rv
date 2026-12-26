'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async game=>{
 const {p,open,act,key,snap,load,read,wait}=game;
 await sample.watch(p);
 const first=await read();
 for(const [n,lens,label] of [[6,2,'landing'],[8,1,'tower'],[7,1,'counter'],[2,1,'motorway']]){
  const s=parked(first,n,100);s.kits=s.stops;s.hour=n===6?9:21;
  s.event={kind:'flood'};await load(s);
  await open('window');await act('stopView',lens);await wait(2778);await snap(label);
  const shot=await sample(game,label,()=>wait(8290));assert(shot.submitted>0);
  if(n===6||n===7){
   await open('danger');await act('watch');await wait(1747);
   assert.match(await p.innerText('#use'),/放出浮索/);
   const tow=await sample(game,label+'Tow',async()=>{
    await key('e');await wait(1187);await key('e');await wait(6274)
   });
   assert(tow.submitted>0);assert.equal((await read()).event.haul,2)
  }
  const after=await read();assert.equal(after.day,s.day);assert.equal(after.hour,s.hour)
 }
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
