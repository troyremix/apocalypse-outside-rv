'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,book,btn,act,open,tab,close,read,load,fail,snap,photo,audio})=>{
 const old=await read();
 const init={...old,gear:['bench','filter','garden'],quiet:true,skyHold:true,weatherWatch:true,
  hour:16,rigGoal:'skyloft',grow:3,bag:{...old.bag,steel:16,wire:8,water:1,energy:13},
  works:{route:0,mill:1,airTime:[0,0,0],shopTime:[1,0,0,0],reserve:12,floor:2,trips:0,batches:0}};
 const reject=async(a,x)=>{
  const before=await read();await fail(true);await act(a,x);
  assert.match(await book.innerText(),/未能保存/);await fail(false);assert.deepEqual(await read(),before)
 };
 const aim=async()=>{
  await p.mouse.move(201,405);await p.mouse.down();await p.mouse.move(1220,356,{steps:8});await p.mouse.up();await wait(630)
 };
 await load(init);await key('m');await wait(550);await aim();await photo('before');
 await open('works');await reject('ws_fit');await act('ws_fit');
 assert(await btn('ws_meals').isDisabled());
 let fitted=await read();assert.equal(fitted.works.tend,0);assert(fitted.works.tender&&fitted.works.guard);
 assert.equal(fitted.bag.steel,14);assert.equal(fitted.bag.wire,7);assert.equal(fitted.turn,old.turn);
 await reject('ws_floor','4');await reject('ws_power','24');await reject('ws_guard','0');
 await reject('ws_sell','steel');await act('ws_floor','4');await act('ws_power','24');
 await act('ws_focus','water');await reject('ws_target','water/12');await act('ws_target','water/12');
 await act('ws_focus','green');await reject('ws_tend','1');await close();
 await p.locator('#use').filter({hasText:'铜柄'}).waitFor({timeout:3300});
 await key('e');await wait(700);assert.equal((await read()).works.tend,1);await photo('fitted');
 await key('e');await wait(480);assert.equal((await read()).works.tend,0);
 await key('e');await open('works');await snap('waiting');
 assert.match(await book.innerText(),/改装留 14 金属/);assert.match(await book.innerText(),/需备足 5 净水/);
 await act('ws_focus','energy');await reject('ws_charge');await act('ws_charge');
 const held=await read();assert.equal(held.bag.water,2);assert.equal(held.works.baskets,0);assert.equal(held.grow,3);
 assert.equal(held.works.shopTime[0],1);await act('ws_focus','water');await act('ws_buy','water');
 await snap('ready');await act('ws_focus','energy');const sound=await audio();await act('ws_charge');await wait(500);
 const pick=await read();assert.equal(pick.grow,0);assert.equal(pick.bag.water,6);assert.equal(pick.bag.energy,84);assert.equal(pick.bag.green,5);
 assert.equal(pick.bag.food,9);assert.equal(pick.works.baskets,1);assert.equal(pick.works.shopTime[0],1);
 assert((await audio()).filters.length>sound.filters.length);await close();await photo('harvested');
 await load();await aim();await snap('reloaded');
 const after=await read();assert.deepEqual(after.works,pick.works);assert.deepEqual(after.bag,pick.bag);
 await open('works');await act('ws_guard','0');await act('ws_focus','energy');await act('ws_charge');
 assert.equal((await read()).works.batches,1);assert.equal((await read()).bag.steel,12);
 await act('ws_guard','1');await act('ws_stop');assert.equal((await read()).works.tend,0);
 await act('ws_focus','green');
 for(const [width,height] of [[340,760],[844,390],[1440,810]]){
  await p.setViewportSize({width,height});await wait(300);await book.locator('.wsPicker').scrollIntoViewIfNeeded();await snap('layout-'+width);
  for(const sel of ['.jScroll','.wsPicker','.wsTarget','.wsLimits']){
   assert(await book.locator(sel).evaluate(x=>x.scrollWidth<=x.clientWidth+1),sel+' '+width)
  }
 }
 await close();await p.keyboard.down('w');await wait(750);await p.keyboard.up('w');await wait(300);await snap('at-counter');
 await load({...init,gear:[...init.gear,'solar','power'],hour:8,rigGoal:'',bag:old.bag,works:old.works});
 await open('works');await act('ws_fit');await reject('ws_meals');await act('ws_meals');
 assert(await btn('ws_meals').isDisabled());assert.equal((await read()).works.top.water,12);await snap('two-meals');
 await tab('home');await act('cook','stew');await book.waitFor({state:'hidden'});
 await wait(1150);await key('j');await wait(1150);const lunch=await read();
 assert.equal(lunch.works.baskets,1);assert.equal(lunch.dish,'');assert.equal(lunch.bag.green,5);
 await open('home');await act('cook','salad');await book.waitFor({state:'hidden'});await wait(1100);await key('j');await wait(1150);
 const dinner=await read();assert.equal(dinner.bag.green,3);assert.equal(dinner.dish,'');assert.equal(dinner.bag.food,7);assert.equal(dinner.cooked,2);
 assert.equal(dinner.bag.cash,70);assert.equal(dinner.haul+dinner.relief,0);console.log('stew & salad',dinner.bag)
}).catch(e=>{console.error(e);process.exitCode=1})
