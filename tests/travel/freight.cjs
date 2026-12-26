'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async h=>{
 const {p,open,read,load,close,act,fail,key,wait,snap,audio}=h;
 const {fly,home,collect,take,go}=require('../helpers/freight-flight.cjs')(h);
 const peek=async name=>{
  await p.click('#airOrder');await p.click('#airLook');await wait(480);await snap(name);
  await p.mouse.move(260,270);await p.mouse.down();await p.mouse.move(505,270,{steps:5});await p.mouse.up();await snap(name+'-side')
 };
 await open('map');const raw=await read();await close();
 const init={...raw,gear:['bench'],express:true,quiet:true};delete init.freight;delete init.lastFlight;
 await load(init);await key('m');await wait(350);await open('works');await act('ws_route','1');await close();
 const before=await read();assert.equal(before.freight,0);assert.equal(before.lastFlight,null);
 await fly();await snap('local');await p.click('#airOrder');await snap('orders');await p.click('#airOrder');
 await p.evaluate(()=>{document.querySelector('#airLocal').click();document.querySelector('#airHome').click()});
 await wait(620);assert.deepEqual(await read(),before);
 await fly();await collect('local',1);await collect('quest',2);await fail(true);await home();
 assert.match(await p.locator('#toast').innerText(),/未能保存/);assert.deepEqual(await read(),before);await fail(false);
 await fly();await p.click('#airView');await peek('felt');await key('e');
 await p.waitForFunction(()=>document.querySelector('#airLocal').innerText.includes('已入舱'));
 await collect('quest',2);await snap('loaded');const start=(await audio()).filters.length;
 await collect('wire',3);await home();assert((await audio()).filters.length>start);
 const first=await read();assert.equal(first.freight,1);assert(first.places[0].found);
 assert.deepEqual(first.lastFlight.net,{wire:5,cloth:9,food:2,energy:-6});
 assert.equal(first.turn,before.turn+1);
 await load();await fly();assert(!await p.isVisible('#airQuest'));await collect('local',1);await collect('wire',2);await home();
 const next=await read();assert.equal(next.freight,1);assert.equal(next.lastFlight.first,false);assert.equal(next.works.trips,1);
 assert.deepEqual(next.lastFlight.load,{wire:3,cloth:6,food:2});assert.deepEqual(next.lastFlight.net,{wire:3,cloth:9,food:2,energy:-9});
 await open('map');await p.click('.airGuide summary');await p.locator('.airGuide .tileset').scrollIntoViewIfNeeded();
 await snap('guide');await p.locator('.flightRecord').scrollIntoViewIfNeeded();await snap('ledger');await close();
 await open('works');await act('ws_route','0');await close();
 await go(1);await fly();await p.click('#airView');await peek('steel');await key('Escape');await p.setViewportSize({width:390,height:844});
 await p.click('#airOrder');await wait(450);await snap('narrow');
 for(const id of ['#airHome','#airPicks','#airLocal']){
  const r=await p.locator(id).boundingBox();assert(r&&r.x>=0&&r.y>=0&&r.x+r.width<=391&&r.y+r.height<=845)
 }
 await p.click('[data-box="local"]');await p.waitForFunction(()=>document.querySelector('#airLocal').innerText.includes('已入舱'));
 await home();assert.deepEqual((await read()).lastFlight.net,{steel:6,fuel:2,energy:-6});
 await p.setViewportSize({width:1440,height:810});await go(2);await fly();await p.click('#airView');await peek('wire');await p.click('#airBack');await collect('local',1);await home();
 const all=await read();assert.deepEqual(all.lastFlight.net,{wire:6,steel:2,energy:-6});assert.equal(all.freight,7);
 await load({...all,gear:[...all.gear,'cargo']});await take('local','wire','food','fuel','steel');
 const deep=await read();assert.equal(deep.lastFlight.first,false);
 assert.deepEqual(deep.lastFlight.net,{wire:9,steel:6,energy:-6,food:4,fuel:2});
 await open('works');assert.match(await h.book.innerText(),/样件/);await snap('trips')
}).catch(e=>{console.error(e);process.exitCode=1});
