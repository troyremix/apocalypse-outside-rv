'use strict';
const run=require('../helpers/offline-cabin.cjs'),sheet=require('../helpers/album-sheet.cjs'),door=require('../helpers/fridge-door.cjs');
const assert=require('node:assert/strict'),m=require('../../src/systems/fridge-magnets.mjs');
run(async game=>{
 const {read,load,snap,key,fail,wait,book}=game,a=sheet(game),b=door(game);
 const notes=a.d.locator('#printNote');
 const mount=async(name)=>{
  await notes.fill(name);await a.click('save');await a.click('mount');await b.d.waitFor();await wait(365);
  assert((await b.d.locator('#magDetail').innerText()).includes(name));
  await b.end();await a.ready();assert.match(await a.d.innerText(),/在冰箱门上/)
 };
 await a.visit();const start=await read();
 await mount('第一天的家');const first=await read();
 assert.equal(first.homePrints.length,1);assert.deepEqual(first.magnets.map(p=>p.id),[101]);
 await a.lens(1);await mount('窗外起雾了。');const second=await read();
 assert.equal(second.magnets.length,2);const pin=second.magnets[1];
 assert.equal(m.photo(second,pin.id).note,'窗外起雾了。');
 await a.lens(2);await snap('kitchen');await mount('厨房里的家');
 const third=await read();assert.deepEqual(third.magnets.slice(0,2),second.magnets);
 await a.click('pick',-1);await a.ready();assert.notEqual(await a.src(),third.homePrints[0].src);
 await snap('new-print');await a.click('pick',0);
 await a.click('edit');await notes.fill('<一张照片> & 热可可');await a.click('write');
 await a.click('mount');await b.press('look');await wait(450);await snap('letter');
 assert.match(await b.d.locator('#magDetail').innerText(),/<一张照片> & 热可可/);
 await key('Escape');await wait(405);await b.end('back');await a.ready();
 const before=await read();
 await a.lens(1);await a.click('pick',1);await a.click('ask');
 assert.match(await a.d.innerText(),/冰箱门上的这一张也会取下/);
 await fail(true);await a.click('remove');assert.deepEqual(await read(),before);
 assert.match(await a.d.innerText(),/未能保存/);await fail(false);
 await a.click('cancel');await a.click('mount');assert.equal(await b.d.locator('.magHere').count(),3);
 await b.end('back');await a.ready();
 await a.click('ask');await a.click('remove');
 const removed=await read();assert.equal(removed.homePrints.length,2);assert.equal(removed.magnets.length,2);
 assert.deepEqual(removed.magnets[1],{...third.magnets[2],id:102});
 assert.equal(m.photo(removed,102).src,third.homePrints[0].src);
 assert.deepEqual({...removed,homePrints:[],magnets:[]},{...start,homePrints:[],magnets:[]});
 await a.exit();await load();await b.visit();await b.tab('photo');
 await b.choose(102);await b.press('look');await wait(490);await snap('restored');
 assert.match(await b.d.locator('#magDetail').innerText(),/热可可/);
 assert.deepEqual((await read()).magnets,removed.magnets);await key('Escape');await wait(380);await b.end('back');await book.waitFor();
 await key('Escape')
}).catch(e=>{console.error(e);process.exitCode=1})
