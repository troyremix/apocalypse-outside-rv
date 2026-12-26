'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,snap,photo,read,load,open,act,close,fail,book,tab,btn})=>{
 const s=await read(),old={...s,quiet:false,wet:false,skyHold:false,weatherWatch:false,queue:['storm'],next:1,rescues:7};
 for(const site of old.places)delete site.duty;
 Object.assign(old.places[0],{settled:['horde','virus','ice','ash','infection','radiation','flood'],salvage:'ice'});
 await load(old);await open('danger');await snap('seven');
 const rejected=async (verb,arg)=>{
  const before=await read();await fail(true);await act(verb,arg);await wait(390);assert.match(await book.innerText(),/未能保存/);
  assert.deepEqual(await read(),before);await fail(false)
 };
 await rejected('quiet');await tab('camp');await act('power');await wait(1430);
 assert.equal((await read()).event.kind,'storm');await photo('storm');
 await open('danger');await rejected('respond','wait');await act('respond','wait');await snap('complete');
 const first=await read(),at=first.places[0];assert.deepEqual(at.backlog,['storm']);assert.equal(first.rescues,8);
 assert.match(await book.innerText(),/本地已平静/);
 await tab('camp');for(let i=0;i<10;i++)await act('power');
 const still=await read();assert(!still.event);assert.equal(still.turn,12);await tab('danger');
 for(const [width,height] of [[390,844],[844,390],[1440,810]]){
  await p.setViewportSize({width,height});await wait(470);await book.locator('.airBand').scrollIntoViewIfNeeded();await snap('peace-'+width);
  assert(await book.locator('.jScroll').evaluate(x=>x.scrollWidth<=x.clientWidth+1))
 }
 await rejected('nextRound');await act('nextRound');assert(!await btn('nextRound').count());
 const next=await read();assert.equal(new Set(next.places[0].duty).size,8);assert.deepEqual(next.bag,still.bag);assert.equal(next.hour,still.hour);
 await act('warn','storm');await wait(1300);await open('danger');await act('respond','wait');
 assert.deepEqual((await read()).places,next.places);assert.deepEqual((await read()).bag,still.bag);
 await tab('camp');for(let i=0;i<3;i++)await act('power');await wait(1480);
 const active=await read();assert(active.event.renewed);assert.equal(active.event.kind,next.places[0].duty[0]);
 await load();await open('danger');assert.match(await book.innerText(),/再次值守/);await snap('return');
 await act('respond','wait');await snap('renewed');const last=await read();
 assert.equal(last.places[0].duty.length,7);assert.equal(last.places[0].settled.length,8);
 assert.deepEqual(last.places[0].backlog,['storm']);assert.equal(last.places[0].salvage,'ice');
 assert.equal(last.bag.rep,active.bag.rep);assert.equal(last.bag.cash,active.bag.cash+6);
 await act('quiet');await tab('camp');for(let i=0;i<7;i++)await act('power');
 assert(!(await read()).event);console.log('repeat',active.event.kind)
}).catch(e=>{console.error(e);process.exitCode=1})
