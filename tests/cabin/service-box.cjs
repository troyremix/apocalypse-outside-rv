'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs'),W=require('../../src/systems/storm-watch.mjs');
run(async({p,key,load,read,wait,open,book,close,act,snap,photo,fail,audio})=>{
 const s=await read();
 const station=async()=>{
  await open('danger');await act('busVisit');await wait(960);
  await p.locator('body.atBreaker').waitFor();await p.locator('#use').waitFor()
 };
 const prompt=()=>p.innerText('#use');
 const drag=async(y,move=105,up=true)=>{
  await p.mouse.move(875,y);await p.mouse.down();await p.mouse.move(875,y-move,{steps:9});await wait(210);
  if(up)await p.mouse.up()
 };
 const testRestore=async (expected,reject=true)=>{
  if(reject)assert.match(await p.innerText('#toast'),/未能保存/);
  assert.deepEqual(await read(),expected);await fail(false)
 };
 await key('m');await station();assert.match(await prompt(),/查看驻地/);
 await photo('mains');const ready=await read();await fail(true);
 await p.mouse.click(532,541);await testRestore(ready);
 await p.mouse.click(532,541);await wait(610);assert.equal((await read()).lights,false);await photo('backup');
 await key('l');assert.equal((await read()).lights,true);
 await p.mouse.click(633,280);await book.waitFor();assert.match(await book.innerText(),/驻地|值守/);await close();
 await key('c');await wait(860);await snap('shelf');
 // A walk into the cabinet stops short of it. Re-enter by touching
 // the box, without triggering the neighbouring receiver.
 await p.mouse.click(704,617);await wait(1000);assert(await p.isVisible('body.atBreaker'));await key('c');await wait(970);
 await p.keyboard.down('w');await wait(1080);await p.keyboard.up('w');await wait(460);
 await snap('edge');await p.mouse.move(640,240);await p.mouse.down();await p.mouse.move(640,540,{steps:8});await p.mouse.up();
 await wait(370);await snap('edge-down');
 const start=W.start({...s,gear:['bench','radio'],deck:true,expanded:true,skyHold:true,snowTime:886},2235);
 Object.assign(start,{day:3,hour:20,turn:14});
 await load(start);await key('m');await station();await snap('notice');assert.match(await prompt(),/1 金属/);
 const before=await read();await drag(424,19);await wait(520);await testRestore(before,false);
 await fail(true);await drag(424);await wait(570);await testRestore(before);
 await photo('loose');await wait(1570);await drag(424,102,false);await snap('lift');await p.mouse.up();await wait(790);
 const after=await read();assert(after.vigil.ready);assert.equal(after.bag.steel,before.bag.steel-1);assert.equal(after.turn,before.turn);
 await photo('secured');await key('e');await book.waitFor();assert.deepEqual(await read(),after);
 const sound=await audio();assert(sound.filters.includes(2164)&&sound.filters.includes(1370)&&sound.peak>0);
 await close();await load(start);await open('home');await act('linger','day');await wait(1860);
 await station();assert.match(await prompt(),/应对/);await key('e');await book.waitFor();await act('respond','wait');await close();
 const fault=await read();assert(fault.vigil.fault);assert.match(await prompt(),/换接头/);assert(await p.isVisible('#breakerHand'));
 await snap('charge');await key('l');await wait(840);await photo('open');
 const off=await read();await fail(true);await key('Shift+e');await testRestore(off);await fail(true);await key('e');await testRestore(off);
 await drag(458);await wait(700);const repaired=await read();
 assert.equal(repaired.vigil.fault,'');assert.equal(repaired.hour,fault.hour+2);assert.equal(repaired.bag.wire,fault.bag.wire-1);
 assert.equal(repaired.bag.steel,fault.bag.steel-1);assert(!await p.isVisible('#breakerHand'));await photo('closed');
 await load(off);await station();await key('Shift+e');
 const reset=await read();assert(!reset.vigil.fault);assert.equal(reset.hour,fault.hour+6);assert.deepEqual(reset.bag,fault.bag);
 const empty={...off,bag:Object.fromEntries(Object.keys(off.bag).map(k=>[k,0]))};
 await load(empty);await station();assert.match(await prompt(),/徒手/);assert(!await p.isVisible('#breakerHand'));
 await photo('dry');await key('e');await wait(1070);assert(!(await read()).vigil.fault);assert.deepEqual((await read()).bag,empty.bag);
 await key('c');await wait(1320);await snap('still-lit');await load();assert(!(await read()).vigil.fault);assert.equal((await read()).lights,false)
}).catch(e=>{console.error(e);process.exitCode=1})
