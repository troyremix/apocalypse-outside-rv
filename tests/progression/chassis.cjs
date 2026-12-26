'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,book,btn,act,open,tab,close,read,load,fail,snap,photo,audio})=>{
 const pause=async()=>{await book.waitFor({state:'hidden'});await wait(1100)};
 const post=async name=>{
  await open('rig');await act('framePost');await pause();await photo(name)
 };
 const reject=async(a,x)=>{
  const state=await read();await fail(true);await act(a,x);
  assert.match(await book.innerText(),/未能保存/);await fail(false);assert.deepEqual(await read(),state)
 };
 const map=book.locator('.rigMap'),plan=book.locator('.rigGoal');
 await key('2');await map.waitFor();const old=await read();
 await snap('empty');
 for(const [width,height] of [[340,760],[844,390],[1440,810]]){
  await p.setViewportSize({width,height});await wait(370);await map.scrollIntoViewIfNeeded();
  assert(await map.evaluate(x=>x.scrollWidth<=x.clientWidth+1));await snap('map-'+width)
 }
 assert(await btn('rig','craft:skyloft').isDisabled());assert(await btn('rig','buy:skyloft').isDisabled());
 await post('before');await key('m');await wait(700);await open('rig');await act('planRoom','skyloft');
 await plan.waitFor();assert.match(await plan.innerText(),/首次.*承重架/);
 assert.equal((await read()).rigGoal,'skyloft');
 await reject('kitRuns','skyloft');
 await act('gather','0');assert.match(await plan.innerText(),/整包补齐.*56/);
 await reject('kitOrder','skyloft');await act('kitOrder','skyloft');
 const enough=await read();
 assert.deepEqual(enough.bag,{...old.bag,steel:16,wire:9,cloth:8,energy:74,cash:19});
 assert.equal(await btn('kitOrder','skyloft').count(),0);
 await reject('rig','craft:skyloft');const start=(await audio()).filters.length;
 await act('rig','craft:skyloft');await wait(780);const built=await read();
 assert.deepEqual(built.bag,{...enough.bag,steel:2,wire:1,cloth:2});
 assert.equal(built.turn,1);assert((await audio()).filters.slice(start).includes(1884));
 await post('installed');await p.locator('#use').filter({hasText:'承重架'}).waitFor();
 await key('e');await map.waitFor();assert.match(await map.innerText(),/10\.7 ㎡/);
 await act('rig','toggle:skyloft');await wait(850);
 const folded=await read();assert.equal(folded.rig.owned,128);assert.equal(folded.rig.equipped,0);
 await load();await open('rig');assert.match(await map.innerText(),/承重架已安装/);
 await act('planRoom','rearveranda');await plan.waitFor();
 assert.match(await plan.innerText(),/78 路票/);assert.doesNotMatch(await plan.innerText(),/首次/);
 await act('gather','0');await act('rig','craft:rearveranda');
 await tab('rig');await act('rig','toggle:skyloft');
 const both=await read();assert.equal(both.rig.equipped,384);assert.equal(both.legs,0);
 await post('two');await key('e');await map.waitFor();await act('planRoom','skyloft');await pause();await photo('firstView');
 const all={...old,quiet:true,rig:{...old.rig,owned:16383,equipped:16383}};
 await load(all);await open('rig');assert.match(await map.innerText(),/37\.7 ㎡/);await snap('fullPlan');
 await post('five');await p.keyboard.down('w');await wait(770);await p.keyboard.up('w');await wait(280);
 await photo('clearance');await p.keyboard.down('s');await wait(440);await p.keyboard.up('s');await wait(310);
 await open('rig');await act('rig','toggle:skyloft');assert.match(await map.innerText(),/9\.6 ㎡/);
 assert.deepEqual((await read()).bag,old.bag);await post('onlyLight');
 const midnight={...old,rigGoal:'craftbay',hour:22,quiet:true,bag:{...old.bag,energy:0,steel:0,wire:0,cloth:0}};
 await load(midnight);await open('start');
 await reject('kitRuns','craftbay');await act('kitRuns','craftbay');
 const grouped=await read();assert.deepEqual([grouped.day,grouped.hour,grouped.haul,grouped.agenda.haul],[2,4,2,0]);
 await load(midnight);await open('start');await act('power');await act('gather','0');await act('gather','0');
 assert.deepEqual(await read(),grouped,'midnight with a hand crank and two local stops');
 console.log('PASS midnight matches all three individual saves');
 const storm={...old,rigGoal:'craftbay',quiet:false,next:1,skyHold:false,snowTime:0,weatherWatch:false};
 await load(storm);await open('start');await act('kitRuns','craftbay');
 const interrupt=await read();assert(interrupt.event);assert.equal(interrupt.turn,1);assert.equal(interrupt.haul,1);assert.equal(interrupt.hour,10);
 assert.equal(interrupt.bag.energy,74);console.log('Interrupted',interrupt.event.kind);
 await snap('interrupted')
}).catch(e=>{console.error(e);process.exitCode=1})
