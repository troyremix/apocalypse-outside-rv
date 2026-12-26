'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,open,act,read,load,fail,snap,audio})=>{
 const stove=p.locator('#galleyHob[open]'),serve=p.locator('#hobServe'),lid=p.locator('#hobLid'),pair=p.locator('#hobPair');
 const view=async()=>{await open('home');await act('hob');await stove.waitFor();await wait(470)};
 const quit=async()=>{await key('Escape');await stove.waitFor({state:'hidden'});await wait(460)};
 const recipe=k=>stove.locator('[data-dish="'+k+'"]').click();
 const capture=async name=>{await p.screenshot({path:require('path').join(process.argv[3],name+'.jpg'),quality:96})};
 await key('m');await wait(600);
 await p.mouse.move(264,351);await p.mouse.down();await p.mouse.move(1059,371,{steps:7});await p.mouse.up();await wait(570);await snap('aim');
 await p.locator('#use').filter({hasText:'汤锅'}).waitFor({timeout:3000});await key('e');await stove.waitFor();
 const old=await read();await snap('basic');await lid.click();await wait(830);await snap('first');
 for(const k of ['bun','salad','pie']){await recipe(k);assert(await serve.isDisabled());await snap(k)}
 await quit();assert.deepEqual(await read(),old);
 await view();const opened=await read();await fail(true);await pair.click();assert.match(await stove.innerText(),/未能保存/);assert.deepEqual(await read(),opened);
 await fail(false);await pair.click();await wait(420);await snap('upgraded');
 const pan=await read();assert(pan.braiser);assert.equal(pan.turn,old.turn);
 assert.deepEqual(pan.bag,{...old.bag,steel:old.bag.steel-2,cloth:old.bag.cloth-1});
 await pair.click();await p.locator('#hobView').click();await wait(820);await snap('pot');
 const start=(await audio()).filters.length;
 for(const fire of [1,3,2]){
  const b=stove.locator('[data-fire="'+fire+'"]');
  await b.click();assert.equal(await b.getAttribute('aria-pressed'),'true');
  await wait(350);await snap('fire-'+fire)
 }
 assert.deepEqual(await read(),pan);
 await p.mouse.move(555,487);await p.mouse.down();
 for(let j=1;j<=30;j++){
  await p.mouse.move(449+113*Math.cos(j*.25),487+81*Math.sin(j*.25));
  if(j===9||j===20)await capture('stir-'+j);await wait(32)
 }
 await p.mouse.up();await wait(890);
 assert((await audio()).filters.length>start);
 await fail(true);await serve.click();assert.match(await stove.innerText(),/未能保存/);assert.deepEqual(await read(),pan);
 await fail(false);await serve.evaluate(b=>{b.click();b.click()});await stove.waitFor({state:'hidden'});await wait(1490);await snap('served');
 const hot=await read();assert.equal(hot.turn,pan.turn+1);assert.equal(hot.hour,pan.hour+1);assert.equal(hot.cooked,pan.cooked+1);
 assert.deepEqual(hot.bag,{...pan.bag,food:pan.bag.food-3,water:pan.bag.water-2});
 assert.equal(hot.dish,'stew');assert.equal(hot.boxedDish,'stew');assert.equal(hot.boxedDay,pan.day);
 await fail(true);await key('j');await wait(300);assert.deepEqual(await read(),hot);await fail(false);
 await key('j');await wait(560);await capture('scoop');await wait(251);await capture('dip');await wait(180);await capture('bite');await wait(1300);await snap('after');
 const dinner=await read();assert.equal(dinner.dish,'');assert.equal(dinner.boxedDish,'stew');assert.equal(dinner.turn,hot.turn);
 await load();await view();await pair.click();assert(await serve.isDisabled());assert.match(await stove.innerText(),/餐盒/);await pair.click();assert(await serve.isEnabled());await lid.click();
 for(const [width,height] of [[360,740],[844,390],[1440,810]]){
  await p.setViewportSize({width,height});await wait(470);await snap('fit-'+width);
  assert(await stove.locator('section').evaluate(n=>n.scrollWidth<=n.clientWidth+1))
 }
 await quit();
 const chef={...old,gear:['oven','garden'],bag:{...old.bag,green:5},quiet:true};
 delete chef.braiser;await load(chef);await view();assert.equal((await read()).braiser,false);
 for(const k of ['pie','salad','bun']){await recipe(k);assert(await serve.isEnabled())}
 await serve.click();await wait(1300);assert.equal((await read()).dish,'bun');await key('j');await wait(858);await capture('bun-bite');
 await wait(1250);assert.equal((await read()).dish,'')
}).catch(e=>{console.error(e);process.exitCode=1});
