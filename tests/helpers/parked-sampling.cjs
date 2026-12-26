'use strict';
const assert=require('node:assert/strict'),run=require('./offline-cabin.cjs'),sample=require('./scene-sample.cjs');
const {parked}=require('./seasonal-stops.cjs');
module.exports=cases=>run(async game=>{
 const {p,key,book,act,snap,load,read,wait}=game;
 await sample.watch(p);
 const first=await read();
 for(const [n,label,third] of cases){
  const s=parked(first,n,100),mask=1<<(n-1);
  s.kits=mask;await load(s);
  async function shot(j,where){
   await key('q');await book.waitFor();await act(j<0?'focusLay':'stopView',j<0?'':String(j));await book.waitFor({state:'hidden'});
   await wait(1340);await snap(label+where);const report=await sample(game,label+where,()=>wait(9250));
   assert(report.submitted>0);const after=await read();assert.equal(after.day,100);assert.equal(after.detour,n)
  }
  await shot(0,'Left');await shot(1,'Right');
  if(third){
   s.hour=21;
   if(third==='flood')s.event={kind:'flood'};
   else s.finds=mask;
   await load(s);await wait(2740);await shot(-1,third)
  }
 }
},{viewport:{width:2560,height:1440}})
