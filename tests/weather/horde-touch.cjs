'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs'),watch=require('../../src/systems/storm-watch.mjs');
run(async({p,open,read,load,wait,photo,snap,btn})=>{
 const base=await read();
 for(const n of [6,2,7,8]){
  const s=watch.start(parked(base,n,100),44053);
  while(watch.forecast(s.vigil).kind!=='horde')s.vigil.steps++;
  s.vigil.ready=true;s.vigil.due=(s.day-1)*24+s.hour;
  s.kits=s.stops;s.event={kind:'horde',arrival:s.vigil.due};
  s.gear=[...s.gear,'frame','shutter'];s.blinds=true;
  await load(s);await open('danger');
  const here=await read();assert.equal(here.event.kind,'horde');
  for(const id of ['watchShoulder','focusLay'])assert(await btn(id).isDisabled());
  await btn('blinds').tap();await wait(1360);await open('danger');
  await btn('watchShoulder').tap();await wait(1120);await photo('bend'+n);
  await open('window');await btn('stopView',n===8?1:0).tap();await wait(895);await photo('view'+n);
  await open('danger');await btn('focusLay').tap();await wait(1614);await snap('focus'+n);
  const look=await read();assert.equal(watch.windowLeft(look),6);assert.deepEqual(look.bag,here.bag);
  await p.tap('#use');await wait(873);const done=await read();
  assert.equal(done.finds,s.stops);assert.equal(watch.windowLeft(done),6);
  await open('danger');await btn('respond','wait').tap();await wait(1570);
  const after=await read();assert.equal(after.vigil.steps,here.vigil.steps+1);
  assert.equal(after.hour,here.hour+2);
  assert(!after.vigil.fault);await load();assert.deepEqual(await read(),after)
 }
},{viewport:{width:390,height:844},isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
