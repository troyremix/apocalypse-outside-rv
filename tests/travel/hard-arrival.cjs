'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const watch=require('../../src/systems/storm-watch.mjs');
run(async({p,key,wait,book,open,close,act,btn,read,fail,load,snap,photo,tab})=>{
 const start=await read();
 const base=watch.start({...start,gear:['bench','frame','shutter','radio'],deck:true,expanded:true,express:true,quiet:false},76281);
 Object.assign(base,{day:4,hour:4,turn:15,skyHold:false,snowTime:0});
 const verify=async()=>{
  const r=await read();assert.equal(r.site,1);assert.equal(r.legs,1);assert.equal(r.bag.fuel,base.bag.fuel-2);
  assert(r.deck&&r.expanded);assert.equal(r.event.kind,'storm');assert.equal(r.event.arrival,80);
  assert.equal(r.hour,8);assert.equal(watch.windowLeft(r),6);assert(!r.travel);return r
 };
 await load(base);await open('map');await fail(true);await act('go','1');assert.match(await book.innerText(),/未能保存/);
 assert.equal((await read()).site,0);assert(!await p.isVisible('#crossing'));await fail(false);
 await act('go','1');await p.locator('#crossing').waitFor();await verify();await snap('road');
 await p.locator('#crossing').waitFor({state:'hidden'});await wait(1340);await verify();await snap('pier');
 assert.match(await p.innerText('#location'),/硬核.*北港/);assert.match(await p.innerText('#warning'),/超级风暴/);
 await open('danger');assert.match(await book.innerText(),/现有防护足够/);await snap('device');
 await act('respond','device');const protectedTrip=await read();
 assert(protectedTrip.blinds&&protectedTrip.places[1].guide);assert.equal(protectedTrip.bag.energy,base.bag.energy-8);assert.equal(protectedTrip.bag.rep,2);
 assert.equal(protectedTrip.places[1].salvage,'storm');assert(!protectedTrip.places[0].settled.length);
 await close();await key('y');await wait(1150);await key('y');await wait(1160);assert.deepEqual((await read()).vigil,protectedTrip.vigil);
 await load({...base,express:false});await open('map');await act('go','1');await wait(2800);await snap('highway');await verify();
 await key('Escape');await p.locator('#hud').waitFor();await wait(1120);const arrived=await verify();await photo('returned');
 await load();const back=await verify();assert.deepEqual(back.vigil,arrived.vigil);assert.deepEqual(back.bag,arrived.bag);
 await open('danger');await act('respond','wait');const passive=await read();assert.equal(passive.vigil.due,protectedTrip.vigil.due);assert(!passive.vigil.fault);
 assert.equal(passive.bag.energy,base.bag.energy);assert.equal(passive.bag.rep,1);
 assert(passive.deck&&passive.expanded);assert(!passive.places[1].guide)
}).catch(e=>{console.error(e);process.exitCode=1})
