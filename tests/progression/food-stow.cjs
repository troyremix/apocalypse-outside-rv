'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,book,act,open,read,load,fail,snap,audio})=>{
 const panel=p.locator('#foodStow[open]'),bay=k=>panel.locator('[data-bay="'+k+'"]');
 const show=async k=>{await open('home');await act('foodStow',k);await panel.waitFor();await wait(860)};
 const look=async(k,name)=>{await bay(k).click();await wait(905);if(name)await snap(name)};
 const store=k=>panel.locator('[data-store="'+k+'"]').click();
 const counts=async(...values)=>assert.deepEqual(await panel.locator('article b').allInnerTexts(),['食材','净水','鲜蔬'].map((k,i)=>k+'　'+values[i]));
 const exit=async()=>{await key('Escape');await panel.waitFor({state:'hidden'});await wait(630)};
 await key('m');await wait(620);
 await p.mouse.move(300,319);await p.mouse.down();await p.mouse.move(1014,482,{steps:6});await p.mouse.up();await wait(640);
 await snap('aim');await p.locator('#use').filter({hasText:'保温底仓'}).waitFor({timeout:3000});
 await key('e');await panel.waitFor();await wait(610);await counts(0,0,0);await exit();
 await p.locator('#use').filter({hasText:'保温底仓'}).waitFor({timeout:3000});
 await show('cold');const old=await read();
 await snap('start');await counts(5,6,0);assert(await bay('winter').isDisabled());
 await look('dry','dry');await counts(2,0,0);await look('bulk','empty');await counts(0,0,0);
 const sounds=(await audio()).filters.length;
 await fail(true);await store('food');await counts(0,0,0);assert.match(await panel.innerText(),/未能保存/);await fail(false);
 await store('food');await store('water');await counts(5,5,0);await snap('priority');
 const a=await audio();assert(a.filters.length>sounds&&a.peak>0);
 await look('cold','reserved');await counts(2,1,0);await exit();
 const changed=await read();assert.deepEqual(changed,{...old,bins:{food:'bulk',water:'bulk',green:'mix'}});
 await load();await show('bulk');await counts(5,5,0);
 await p.click('#stockReset');await counts(0,0,0);
 for(const [width,height] of [[360,740],[844,390],[1440,810]]){
  await p.setViewportSize({width,height});await wait(400);await snap('fit-'+width);
  assert(await panel.locator('section').evaluate(x=>x.scrollWidth<=x.clientWidth+1&&x.scrollHeight<=x.clientHeight+1))
 }
 await p.click('#stockCook');await p.locator('#galleyHob[open]').waitFor();
 const big={...old,bag:{...old.bag,food:620,water:518,green:91},rig:{...old.rig,owned:1024,equipped:1024}};
 delete big.bins;
 await load(big);await show('cold');await snap('cold');await counts(12,12,8);
 await look('dry','full-dry');await counts(10,0,0);
 await look('winter','winter');await counts(22,20,6);
 await look('bulk','full');await counts(576,486,77);await store('food');await counts(618,486,77);
 await look('winter','drained');await counts(0,20,6);await exit();await snap('returned');
 assert.deepEqual((await read()).bag,big.bag)
}).catch(e=>{console.error(e);process.exitCode=1});
