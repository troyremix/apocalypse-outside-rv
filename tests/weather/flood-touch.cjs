'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs'),watch=require('../../src/systems/storm-watch.mjs');
run(async({p,key,open,book,read,load,wait,photo,snap,btn,act,fail,close})=>{
 const base=await read();
 for(const n of [6,8,2]){
  const s=watch.start(parked(base,n,100),44053);
  while(watch.forecast(s.vigil).kind!=='flood')s.vigil.steps++;
  s.vigil.ready=true;s.vigil.due=(s.day-1)*24+s.hour;
  s.kits=s.stops;s.event={kind:'flood',arrival:s.vigil.due};
  s.gear=[...s.gear,'frame','shutter'];s.blinds=true;
  await load(s);await open('danger');
  const here=await read();assert.equal(here.event.kind,'flood');
  assert(await btn('floodLine','cast').isDisabled());
  await btn('blinds').tap();await wait(1299);await open('window');
  await btn('stopView',n===6?2:1).tap();await wait(796);await photo('mobile'+n);
  await open('danger');await btn('floodLine','cast').tap();await wait(1347);
  assert.equal((await read()).event.haul,1);await snap('cast'+n);
  assert.match(await p.innerText('#use'),/收索/);
  await p.tap('#use');await wait(4438);await snap('pulled'+n);
  const pulled=await read();assert.equal(pulled.event.haul,2);
  assert.equal(watch.windowLeft(pulled),6);assert.deepEqual(pulled.bag,here.bag);
  await open('window');await btn('focusLay').tap();await wait(1021);
  await p.tap('#use');await wait(727);const done=await read();
  assert.equal(done.finds,s.stops);assert.equal(watch.windowLeft(done),6);
  await open('danger');await btn('respond','wait').tap();await wait(1628);
  const after=await read();assert.equal(after.vigil.steps,here.vigil.steps+1);
  assert.equal(after.hour,here.hour+2);assert(after.places[s.site].floatLamp);
  assert(!after.vigil.fault);await load();assert.deepEqual(await read(),after)
 }
},{viewport:{width:390,height:844},isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
