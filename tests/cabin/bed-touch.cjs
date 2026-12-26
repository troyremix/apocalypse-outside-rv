'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,load,read,open,key,wait,book,snap})=>{
 const old=await read();
 await load({...old,gear:['books','quilt'],hour:22,quiet:true,skyHold:true,weatherWatch:true});
 await open('home');await book.locator('[data-do=bedBook]').tap();
 const panel=p.locator('#bedBook[open]');await panel.waitFor();await wait(1270);
 assert.equal(await p.getAttribute('#bkZoom','aria-pressed'),'true');
 await p.touchscreen.tap(294,356);await wait(1250);assert.equal((await read()).bookLeaf,1);
 await p.locator('#bkZoom').tap();await snap('touch-illustration');
 await p.touchscreen.tap(45,284);await wait(1210);assert.equal((await read()).bookLeaf,0);
 await key('h');await wait(330);await p.touchscreen.tap(150,65);await p.locator('#bkExit').waitFor();await p.locator('#bkExit').tap();await wait(480);
 await p.locator('#nightTuck').tap();await wait(1200);await snap('touch-quilt');
 await p.locator('#nightRead').tap();await wait(1050);assert.equal(await p.getAttribute('#bkZoom','aria-pressed'),'true');
 await p.locator('#bkLamp').tap();await snap('touch-ink');
 const end=await read();assert.equal(end.hour,22);assert.equal(end.turn,old.turn);assert.deepEqual(end.bag,old.bag)
},{viewport:{width:375,height:812},hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
