'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async({p,key,open,book,read,load,wait,photo,snap,btn,act,fail,close})=>{
 const first=await read();
 async function check(label){
  await wait(710);
  const tip=await p.innerText('#use');assert(tip.includes(label),label+' expected, got '+tip)
 }
 const facing=async()=>{await open('danger');await act('watch');await wait(1260)};
 for(const n of [2,6,7,8,4,3,5,1]){
  const s=parked(first,n,100);s.kits=s.stops;s.event={kind:'flood'};s.hour=9;
  await load(s);await facing();await wait(2105);
  const at=await read();assert.equal(at.event.kind,'flood');await snap('before'+n);
  await check('放出浮索');
  if(n===2||n===6){
   await fail(true);await key('e');await wait(413);
   assert.match(await p.innerText('body'),/浮索进度未能保存/);assert.deepEqual(await read(),at);
   await fail(false);await check('放出浮索')
  }
  await key('e');await wait(624);
  const cast=await read();assert.deepEqual(cast,{...at,event:{...at.event,haul:1}});
  if(n===6||n===7){
   await load();await facing();await wait(1210);assert.deepEqual(await read(),cast);
   await open('danger');await fail(true);await act('floodLine','reel');await wait(352);
   assert.match(await book.innerText(),/浮索进度未能保存/);assert.deepEqual(await read(),cast);
   await fail(false);await close()
  }
  await check('收索到车边');
  await key('e');await wait(3582);await snap('tow'+n);await check('处理洪峰');
  const near=await read();assert.deepEqual(near,{...at,event:{...at.event,haul:2}});
  await key('e');await book.waitFor();assert.equal(await btn('floodLine','reel').count(),0);
  await close();await open('window');await act('focusLay');await wait(764);
  await snap('sign'+n);const hit=await p.innerText('#use');
  assert(!/浮索|收索|处理洪峰/.test(hit),hit);await key('e');await wait(1070);
  const got=await read();assert.equal(got.finds,s.stops);assert.equal(got.event.haul,2);
  assert.equal(at.hour,got.hour);assert.equal(got.turn,at.turn);
  if(n===6)assert.equal(got.catHome,true);
  await open('danger');await act('respond','wait');await wait(1620);
  const home=await read();assert.equal(home.turn,at.turn+1);assert.equal(home.event,null);
  assert.equal(home.places[s.site].floatLamp,true);assert.equal(home.finds,s.stops);
  await load();assert.deepEqual(await read(),home);
  await open('window');assert.equal(await btn('layFind',n).count(),0);await close();
  console.log(n,hit,'recovered and secured')
 }
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
