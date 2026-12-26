'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,read,load,open,wait,btn,snap,fail})=>{
 const s=await read();
 await load({...s,deck:true,gear:['bench'],expanded:true,crop:4,quiet:true,hour:21,skyHold:true});
 const pick=i=>p.locator('#seedRow [data-seed="'+i+'"]').tap();
 await open('home');await btn('gardenView').tap();await wait(1320);await snap('touch-vine');
 const row=await p.locator('#seedRow').boundingBox();assert(row.x>=0&&row.x+row.width<=376);
 await pick(2);await wait(390);assert.equal((await read()).nextCrop,2);
 await p.locator('#use').tap();await wait(3100);await snap('touch-sprout');
 const f=await read();assert.equal(f.bag.green,6);assert.equal(f.cropKind,2);assert.equal(f.crop,0);
 await fail(true);await pick(0);await wait(330);assert.equal((await read()).cropKind,2);await fail(false);
 await pick(1);await wait(278);assert.equal((await read()).cropKind,1);
 await p.locator('#seat').tap();await wait(1100);assert(!await p.isVisible('#seedRow'))
},{viewport:{width:375,height:812},hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
