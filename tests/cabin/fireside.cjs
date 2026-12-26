'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,snap,photo,read,load,open,act,tab,fail,audio,close,btn})=>{
 const s=await read(),old={...s,gear:['bench'],deck:true,expanded:true,spirit:54,sips:3,crop:2,quiet:true,hour:21,skyHold:true};
 delete old.fireOpen;
 await load(old);await key('m');await wait(480);await open('rig');await act('rig','terrace:1');
 await tab('home');await act('fireSeat');await wait(1710);
 const label=()=>p.innerText('#use');
 const check=async(fireOpen,sips,spirit)=>{
  const v=await read();assert.equal(v.fireOpen,fireOpen);assert.equal(v.sips,sips);assert.equal(v.spirit,spirit);
  for(const k of ['bag','turn','day','hour','hull','hunger','gear','event','works','battery','crop','grow','reserve'])assert.deepEqual(v[k],old[k],k)
 };
 const drag=async(x,y)=>{await p.mouse.move(648,345);await p.mouse.down();await p.mouse.move(648+x,345+y,{steps:10});await p.mouse.up();await wait(490)};
 await check(false,3,54);await photo('low');assert.match(await label(),/拨旺/);
 await fail(true);await key('e');await wait(720);assert.match(await label(),/拨旺/);await check(false,3,54);
 await key('t');await wait(567);assert.match(await p.innerText('#toast'),/保存/);await check(false,3,54);await fail(false);
 await key('e');await wait(1346);await check(true,3,59);await snap('door');await photo('flame');
 await key('h');await key('e');await wait(1024);await key('e');await wait(950);await key('h');await wait(545);
 await check(true,3,59);
 await drag(108,43);assert.match(await label(),/喝一口/);await key('e');await wait(186);await key('t');await wait(238);await snap('sip');await wait(2020);
 await check(true,4,63);assert.match(await label(),/续一杯/);
 await fail(true);await key('t');await wait(358);await check(true,4,63);await fail(false);
 await key('h');await wait(2070);await key('t');await wait(666);await snap('pour');await wait(1533);await key('h');
 await wait(450);await check(true,0,63);await snap('tin');
 const a=await audio();assert.equal(a.state,'running');assert(a.peak>0);assert(a.filters.includes(2314));assert(a.filters.includes(427));
 await p.click('#fireTea');await wait(600);await key('c');await wait(971);await check(true,1,63);assert(!await p.isVisible('#fireTea'));
 await key('c');await wait(962);await key('t');await wait(2595);await check(true,2,63);
 await load();await open('home');await act('walkin');await wait(956);
 await p.keyboard.down('w');await wait(2040);await p.keyboard.up('w');await wait(467);await drag(505,192);await snap('approach');
 assert.match(await label(),/壁炉/);await key('e');await wait(1160);await check(true,2,63);
 await key('u');await wait(2890);assert(!await p.isVisible('#fireTea'));await open('home');assert(!await btn('fireSeat').count());
 await act('slideOut');await wait(2810);await act('fireSeat');await wait(1200);await check(true,2,63);
 await open('rig');await act('rig','terrace:2');await close();await wait(450);assert(!await p.isVisible('#fireTea'));
 await open('home');await act('bathEnter');await wait(1200);assert.match(await label(),/舀一勺/);await check(true,2,63)
}).catch(e=>{console.error(e);process.exitCode=1})
