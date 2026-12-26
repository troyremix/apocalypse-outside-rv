'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,book,btn,act,open,tab,close,photo,snap,load,read,fail,audio})=>{
 const track=async view=>{
  await key('q');await book.waitFor();await act('passView',view);await book.waitFor({state:'hidden'});await wait(1250)
 };
 const road=async name=>{await track('road');await photo(name+'-road')};
 const house=async name=>{await track('hotel');await photo(name+'-hotel')};
 const stay=async(when='day')=>{
  await open('home');await act('linger',when);await book.waitFor({state:'hidden'});await wait(1050)
 };
 const start=await read();await open('danger');if(!start.quiet)await act('quiet');await close();
 await key('m');await wait(800);await road('day1');await house('day1');
 await stay('night');await road('night1');await house('night1');
 const before=await read();
 await open('home');await fail(true);await act('linger','day');
 assert.match(await book.innerText(),/未能保存/);assert.deepEqual(await read(),before);await fail(false);
 await act('linger','day');await wait(1700);await open('window');
 assert.match(await book.innerText(),/护栏边的雪/);await snap('morning2');await close();
 await road('day2');
 for(let n=3;n<=7;n++)await stay();
 assert.equal((await read()).day,7);
 await road('day7');await house('day7');
 const a=await audio();assert.equal(a.state,'running');assert(a.peak>0);console.log('Sound',a.peak);
 await open('map');await act('routeLength');await act('go',1);await wait(4550);
 await open('window');assert.equal(await btn('passView','road').count(),0);await tab('map');await act('go',0);await wait(4550);
 const back=await read();assert.deepEqual([back.day,back.site,back.bag.fuel],[7,0,start.bag.fuel-4]);
 await road('return7');
 await load();await road('reload7');assert.deepEqual((await read()).bag,back.bag);
 const old=structuredClone(back);old.day=24;old.hour=8;old.places[0].restored=true;old.places[0].found=true;old.places[0].marked=true;
 await load(old);await road('day24');await house('day24');
 await key('r');await wait(2500);await road('rain24');await key('r');await wait(2000);
 await stay('night');await road('night24');await house('night24');
 await open('window');assert.match(await book.innerText(),/你接通的那栋楼还有电/);await act('observe');await wait(1900);await photo('protected24');
 const end=await read();assert(end.places[0].restored);
 assert.deepEqual(end.bag,back.bag);
 assert.equal(end.day,24);console.log('return, weather, same calendar state, protected restoration')
}).catch(e=>{console.error(e);process.exitCode=1})
