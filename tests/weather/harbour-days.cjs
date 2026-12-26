'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,book,btn,act,open,tab,close,photo,snap,load,read,fail,audio})=>{
 const first=await read();
 const harbour=d=>({...structuredClone(first),site:1,visit:3,day:d,hour:8,wet:true,weatherWatch:true,skyHold:true,shower:531,snowTime:0,quiet:true});
 const still=s=>[s.site,s.day,s.hour,s.turn,s.hunger,s.spirit,s.hull,s.bag,s.cove,s.places,s.event];
 async function sight(which,name){
  await key('q');await book.waitFor();assert(await btn('harbourView',which).isVisible());
  assert.equal(await btn('passView','road').count(),0);
  await act('harbourView',which);await book.waitFor({state:'hidden'});await wait(850);await photo(name)
 }
 async function desk(name){
  await open('window');await act('deskHome');await wait(1060);await photo(name)
 }
 await load(harbour(1));await key('m');await wait(700);
 const early=await read();await sight('west','west1');await sight('east','east1');await desk('desk1');
 assert.deepEqual(still(await read()),still(early));
 const sound=await audio();assert.equal(sound.state,'running');assert(sound.peak>0);
 await open('home');await fail(true);await act('linger','day');
 assert.match(await book.innerText(),/未能保存/);assert.deepEqual(still(await read()),still(early));await fail(false);
 await act('linger','day');await wait(1200);
 const tomorrow=await read();assert.equal(tomorrow.day,2);
 await open('window');assert.match(await book.innerText(),/西堤在下沉/);await snap('day2');await close();await sight('west','west2');
 await load(harbour(11));await sight('west','west11');
 await load(harbour(35));await sight('west','west35');await sight('east','east35');await desk('desk35');
 const before=await read();
 await open('map');await act('routeLength');await act('go',0);await wait(4600);
 await open('window');assert.equal(await btn('harbourView','west').count(),0);assert(await btn('passView','road').count());
 await tab('map');await act('go',1);await wait(4600);
 const back=await read();
 assert.deepEqual([back.site,back.day,back.bag.fuel],[1,35,before.bag.fuel-4]);await sight('west','return35');
 await load();await sight('west','reload35');assert.deepEqual(still(await read()),still(back));
 const old=harbour(100);Object.assign(old.places[1],{found:true,marked:true,restored:true});
 Object.assign(old.cove,{dock:true,nets:3});await load(old);
 await sight('west','west100');await sight('east','east100');await desk('desk100');
 await open('window');assert.match(await book.innerText(),/引航灯还亮着/);
 await act('coveView');await p.locator('#cvRange').waitFor();await p.click('#cvAssist');await p.click('#cvConfirm');
 await wait(1450);await snap('hoist100');
 await p.locator('#cvLaunch').waitFor({timeout:20000});
 const hauled=await read();assert.equal(hauled.cove.nets,7);assert.equal(hauled.cove.home,false);
 await p.click('#cvLaunch');await wait(3025);await snap('channel100');
 await wait(7500);await snap('inbound100');await p.locator('#cvReturn').waitFor({timeout:40000});
 await snap('home100');await p.click('#cvReturn');await wait(800);
 const safe=await read();
 assert(safe.cove.home&&safe.places[1].restored);assert.equal(safe.bag.cash,hauled.bag.cash+18);assert.equal(safe.day,100);
 await open('window');assert.match(await book.innerText(),/N09 就泊在近处/);await act('deskHome');await wait(1100);await photo('homeDesk100');
 await load();assert.deepEqual(still(await read()),still(safe));
 await open('home');await act('linger','night');await wait(1300);await sight('east','night100');await desk('nightDesk100');
 const blind={...harbour(12),blinds:true};await load(blind);
 await open('window');await act('harbourView','east');assert(await book.isVisible());
 assert.match(await book.innerText(),/百叶挡住了窗外/);assert((await read()).blinds);
 await load({...harbour(1),hour:21});await sight('east','night1');await desk('nightDesk1');
 console.log('Two bearings, calendar rollback, return trip, unmodified saves, last hoist, N09 passage and reward, old day after new.')
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
