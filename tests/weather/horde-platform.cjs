'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const watch=require('../../src/systems/storm-watch.mjs');
run(async({p,key,read,load,open,wait,photo,snap,act,btn,book,fail,close,audio})=>{
 const first=await read();
 const data=s=>[s.site,s.day,s.hour,s.turn,s.bag,s.gear,s.hunger,s.spirit,s.hull,s.rescues,s.event,s.vigil];
 const use=async(d,x)=>{await open('danger');await act(d,x);await wait(1280)};
 const unoccupied={...structuredClone(first),site:1,day:100,hour:10,visit:7,event:{kind:'horde'},quiet:true,skyHold:true};
 await load(unoccupied);assert(!(await read()).cove.home);
 await use('watchShoulder','right');await photo('away');
 await use('watch');await photo('awayTable');
 for(const site of [1,0,2]){
  let s={...structuredClone(first),site,day:100,hour:10,visit:7,event:{kind:'horde'},quiet:true,skyHold:true,weatherWatch:true,
   gear:['frame','brace','shutter'],music:false};
  if(site===1){
   Object.assign(s.places[1],{found:true,marked:true,restored:true});
   Object.assign(s.cove,{dock:true,nets:7,home:true})
  }
  if(site===2){
   s=watch.start(s,84109);while(watch.forecast(s.vigil).kind!=='horde')s.vigil.steps++;
   s.vigil.ready=true;s.vigil.due=(s.day-1)*24+s.hour;s.event={kind:'horde',arrival:s.vigil.due}
  }
  await load(s);const start=await read();assert.equal(start.event.kind,'horde');
  if(site===1)assert(start.cove.home);
  if(!await audio())await key('m');
  await use('watch');await photo('table'+site);
  if(site===0){
   await open('danger');await act('blinds');await wait(1140);await open('danger');
   for(const d of ['left','right'])assert(await btn('watchShoulder',d).isDisabled());
   await act('blinds');await wait(1105)
  }
  for(const d of ['left','right']){
   await use('watchShoulder',d);await photo(d+site);
   assert.deepEqual(data(await read()),data(start))
  }
  if(site===1){
   await p.click('#guide');await p.locator('#lowFlash').check();await key('Escape');await wait(1743);
   await use('watch');await photo('soft');
   const before=await read();await open('danger');await fail(true);
   await act('respond','device');await wait(405);assert.match(await book.innerText(),/未能保存/);
   assert.deepEqual(data(await read()),data(before));await fail(false);await close()
  }
  if(site===2)assert.equal(watch.windowLeft(await read()),6);
  const meter=await audio();assert(meter.peak>0&&meter.filters.includes(216));
  await open('danger');await act('respond','device');await wait(1472);
  await open('danger');assert.equal(await btn('watchShoulder','left').count(),0);await close();
  const end=await read();assert(!end.event);assert.equal(end.turn,start.turn+1);
  if(site===2)assert.equal(end.vigil.steps,start.vigil.steps+1);
  await snap('quiet'+site);await load();assert.deepEqual(data(await read()),data(end));
  if(site===1)assert(end.cove.home);
  console.log(site,'read back',end.day,end.hour,end.hull)
 }
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
