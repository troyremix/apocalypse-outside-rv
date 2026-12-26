'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,read,load,open,wait,btn,snap,fail})=>{
 const s=await read(),blend={base:5,milk:100,served:true,sips:3};
 await load({...s,deck:true,gear:['bench'],rig:{...s.rig,terraceTheme:1},expanded:true,spirit:46,quiet:true,hour:21,skyHold:true,blend,sips:2});
 const tap=x=>p.locator(x).tap();
 await open('home');await btn('fireSeat').tap();await wait(1300);
 await tap('#use');await wait(1850);assert.equal((await read()).fireOpen,true);await snap('touch-hearth');
 assert.match(await p.innerText('#fireTea'),/热拿铁/);await tap('#fireTea');await wait(325);await snap('touch-cup');await wait(2290);
 let v=await read();assert.equal(v.spirit,51);assert.equal(v.sips,2);assert.equal(v.blend.sips,4);
 await fail(true);await tap('#fireTea');await wait(460);assert.equal((await read()).blend.sips,4);
 await fail(false);await tap('#fireTea');await wait(449);v=await read();
 assert(!v.blend);assert.equal(v.sips,2);
 await tap('#fireTea');await wait(869);await snap('touch-drink');await wait(1830);
 v=await read();assert.equal(v.sips,3);assert.equal(v.spirit,55);assert.deepEqual(v.bag,s.bag);assert.equal(v.hour,21);
 await tap('#seat');await wait(900);assert(!await p.isVisible('#fireTea'))
},{viewport:{width:375,height:812},hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
