'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async({p,key,open,read,load,wait,photo,act,fail})=>{
 const first=await read(),radio=p.locator('#coachSet[open]'),answer=p.locator('#coachAnswer');
 const compare=s=>[s.day,s.hour,s.turn,s.bag,s.hull,s.hunger,s.spirit,s.kits,s.finds];
 for(const n of [7,8,2,6,3,4,1,5]){
  const s=parked(first,n,100);s.kits=s.stops;s.event={kind:'virus'};s.hour=9;
  await load(s);const at=await read();assert.equal(at.event.kind,'virus');
  await open('window');await act('focusLay');await wait(1103);await photo('aim'+n);
  const hit=await p.innerText('#use');assert(!/广播|回话/.test(hit),hit);
  await key('e');await wait(760);
  const taken=await read();assert.equal(taken.finds,s.kits);
  await open('danger');await act('coachRadio');await radio.waitFor();await key('Escape');await wait(763);
  await photo('bus'+n);assert.match(await p.innerText('#use'),/接听疏散车广播/);
  await key('e');await radio.waitFor();await p.locator('#coachSeek').click();assert(await answer.isEnabled());
  if(n===7){
   await fail(true);await answer.click();await wait(400);
   assert.match(await p.innerText('#coachWords'),/未能保存/);assert.deepEqual(await read(),taken);
   await fail(false)
  }
  await answer.click();await radio.waitFor({state:'hidden'});await wait(450);
  const heard=await read();assert.equal(heard.event.answered,true);assert.deepEqual(compare(heard),compare(taken));
  if(n===7||n===8)await photo('heard'+n);
  assert.match(await p.innerText('#use'),/重听司机回话/);
  await key('e');await radio.waitFor();await answer.click();await radio.waitFor({state:'hidden'});
  assert.deepEqual(await read(),heard)
 }
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
