'use strict';
const run=require('../helpers/offline-cabin.cjs'),door=require('../helpers/fridge-door.cjs');
const assert=require('node:assert/strict'),m=require('../../src/systems/fridge-magnets.mjs');
run(async game=>{
 const {p,key,wait,book,snap,read,load,close,fail,audio}=game;
 const {d,status,choose,press,tab,cmd,visit,end,point,drag}=door(game);
 await key('m');await visit();
 const start=await read(),original=m.suggest([],9);
 assert.equal(start.magnets.length,0);await snap('original');
 await choose(10);assert.match(await status.innerText(),/琥珀灯/);
 await choose(11);assert.match(await status.innerText(),/做一次饭/);
 await tab('road');await choose(8);assert.match(await status.innerText(),/通讯屏/);
 await tab('photo');assert.match(await d.innerText(),/Shift/);
 await tab('home');await choose(9);await snap('first');
 const ringing=await audio();assert.equal(ringing.state,'running');
 assert(ringing.pans.some(x=>Math.abs(x-original.x*.0012)<.006));
 assert.deepEqual(await read(),start);
 await press('look');await wait(379);await snap('closeup');await key('Escape');await wait(403);
 assert.equal(await cmd('look').innerText(),'细看');assert(await d.isVisible());
 for(const [x,y,reason] of [[-438,0,/把手/],[-47,198,/库存单/],[406,483,/铭牌/],[490,-42,/铜边/]]){
  await drag(original,x,y,reason.source==='库存单'?()=>snap('obstructed'):null);
  assert.match(await status.innerText(),reason)
 }
 await drag(original,203,-239,()=>snap('lifted'));
 await key('ArrowRight');await key('ArrowUp');await key('e');await snap('moved');
 await fail(true);await press('keep');assert.match(await status.innerText(),/未能保存/);
 assert.deepEqual(await read(),start);await snap('retry');
 await fail(false);await end();assert(await book.isVisible());
 const after=await read(),piece=after.magnets[0];
 assert.deepEqual({...after,magnets:[]},start);
 assert.equal(piece.id,9);assert(Math.abs(piece.x-211)<4);assert(Math.abs(piece.y+231)<4);
 assert.equal(piece.r,0);await close();await load();await visit('home');
 assert.deepEqual((await read()).magnets,after.magnets);
 await choose(9);await key('Delete');await press('undo');assert.equal(await d.locator('.magHere').count(),1);
 await choose(9);
 for(let i=0;i<8;i++)await key('q');
 assert(await cmd('left').isDisabled());
 await press('back');await snap('confirm');
 await press('stay');
 await p.mouse.click(...await point(-194,-392));await key('Escape');await end('discard');
 assert.deepEqual(await read(),after);
 await close();await visit();await choose(9);await press('remove');await end();
 assert.deepEqual(await read(),start);await close();
 await key('y');await p.locator('#toast').filter({hasText:'满配参观'}).waitFor({state:'attached',timeout:30000});
 await visit('home');await choose(9);assert(await cmd('keep').isDisabled());
 await end('back');await close();await key('y');await wait(1800);assert.deepEqual(await read(),start)
}).catch(e=>{console.error(e);process.exitCode=1})
