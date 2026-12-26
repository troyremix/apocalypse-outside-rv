'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,book,btn,act,tab,open,close,snap,photo,read,load,fail,audio})=>{
 const step=i=>act('dayStep',i),home=book.locator('.homeDay');
 const seated=async()=>{await book.waitFor({state:'hidden'});await p.locator('#drinkOpen').waitFor({state:'attached'});await wait(880)};
 const failed=async(a,x)=>{
  const before=await read();await fail(true);await act(a,x);
  assert.match(await book.innerText(),/未能保存/);assert.deepEqual(await read(),before);await fail(false)
 };
 await open();await home.waitFor();const fresh=await read();
 assert.deepEqual([fresh.day,fresh.hour,fresh.turn,fresh.jobs,fresh.mail],[1,8,0,0,0]);
 for(const [width,height] of [[390,844],[844,390],[1440,810]]){
  await p.setViewportSize({width,height});await wait(500);
  assert(await book.locator('.jScroll').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  await snap('start-'+width)
 }
 for(let i=0;i<5;i++){await step(i);assert.deepEqual(await read(),fresh)}
 await failed('dayView','route');await home.waitFor();
 await act('dayView','route');await btn('mark').waitFor();await act('dayView','home');
 await tab('danger');await act('quiet');await tab('start');
 await step(1);await failed('linger','night');await act('linger','night');await seated();
 const dusk=await read();assert.equal(dusk.hour,21);assert.deepEqual(dusk.bag,fresh.bag);
 await photo('before');await open();await step(0);await failed('build','light');
 await btn('build','light').dblclick();await seated();
 const lamp=await read();assert.deepEqual(lamp.gear,['light']);
 assert.deepEqual(lamp.bag,{...fresh.bag,steel:6,wire:4,cloth:4});assert.equal(lamp.turn,1);
 await photo('after');await key('m');await wait(760);
 const count=(await audio()).filters.length;
 await p.mouse.click(806,514);await wait(370);assert.equal((await read()).amberOff,true);
 const heard=await audio();
 console.log('Web Audio',heard.state,heard.peak,'lamp tap',heard.filters.slice(count, count+6));
 assert(heard.peak>0&&heard.state==='running');assert(heard.filters.slice(count).includes(1630));
 await photo('off');await p.mouse.click(806,514);await wait(320);
 assert.equal((await read()).amberOff,false);
 await key('l');await wait(1200);await photo('dark');await key('l');await wait(710);
 await open();await step(3);await failed('cook','stew');await act('cook','stew');await seated();
 await photo('soup');await open();await step(2);await failed('packMeal');await act('packMeal');
 assert.deepEqual([(await read()).boxedDay,(await read()).boxedDish],[1,'stew']);
 await step(3);await act('cook','stew');await seated();await key('j');await wait(800);
 const night=await read();assert.equal(night.agenda.ate,true);
 assert.deepEqual([night.hour,night.dish,night.boxedDish,night.cooked],[23,'','stew',2]);
 assert.deepEqual(night.bag,{...lamp.bag,food:3,water:4});
 await open();await step(4);await act('nightSetup');await p.locator('#nightPanel[open]').waitFor();
 await p.click('#nightApply');await wait(820);await photo('bed');
 await key('c');await wait(900);await open();await step(4);await act('linger','day');await seated();
 await load();await open();await snap('morning');assert.match(await home.innerText(),/醒来就有早餐/);
 const next=await read();assert.deepEqual(next.bag,night.bag);
 assert.deepEqual([next.day,next.hour,next.jobs,next.mail,next.haul,next.boxedDay,next.boxedDish],[2,8,0,0,0,1,'stew']);
 await failed('unpackMeal');await act('unpackMeal');await seated();await key('j');await wait(800);
 const ate=await read();assert.deepEqual([ate.boxedDay,ate.boxedDish,ate.dish,ate.agenda.ate],[0,'','',true]);
 assert.deepEqual(ate.bag,next.bag);assert.equal(ate.turn,next.turn);
 console.log('Pure parking',JSON.stringify(ate.bag),ate.day,ate.hour);
 // Simulate an existing 07.55.1 journey already equipped, including the emergency radio.
 const legacy={...next,rigGoal:'fairy',event:{kind:'storm'},wayLamp:true};
 for(const k of ['amberOff','boxedDay','dayView'])delete legacy[k];
 await load(legacy);await open();assert(await book.locator('.rigGoal + .homeDay').count());
 assert.match(await home.innerText(),/超级风暴/);await step(0);assert.equal(await btn('build','light').count(),0);
 await step(2);await act('unpackMeal');await seated();await photo('storm');
 await key('j');await wait(650);assert.equal((await read()).event.kind,'storm');
 assert.deepEqual((await read()).bag,legacy.bag);assert.equal((await read()).rigGoal,'fairy');
 await load({...fresh,quiet:true,bag:{...fresh.bag,wire:0,steel:0,cash:0,energy:0}});
 await open();await snap('shortage');assert.equal(await btn('build','light').count(),0);
 assert(await btn('buy','light').isDisabled());await btn('power').first().click();
 assert.equal((await read()).bag.energy,36);await act('gather',1);
 assert((await read()).bag.wire>0);await step(3);await act('cook','stew');await seated();
 assert.equal((await read()).hour,13);assert.equal((await read()).dish,'stew');
 await key('j');await wait(500);await open();await step(4);await act('linger','day');await seated();await load();await open();
 assert.equal((await read()).day,2);assert.equal((await read()).gear.length,0);
 assert.equal(await home.locator('.dayProgress').count(),0);await close()
}).catch(e=>{console.error(e);process.exitCode=1})
