'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,read,load,open,wait,btn,snap})=>{
 const s=await read();
 await load({...s,deck:true,gear:['bench'],rig:{...s.rig,terraceTheme:2},expanded:true,spirit:46,quiet:true,hour:21,skyHold:true});
 const tap=x=>p.locator(x).tap();
 await open('home');await btn('springFit').tap();await wait(580);await btn('bathEnter').tap();await wait(1150);
 await tap('#bathTap');await wait(910);assert.equal((await read()).bathFlow,3);
 await snap('touch-valve');await tap('#use');await wait(750);assert(!await p.locator('#toast.live').count());await snap('touch-dip');await wait(2770);
 const after=await read();assert.equal(after.spirit,58);assert.equal(after.turn,s.turn);
 assert.deepEqual(after.bag,{...s.bag,steel:5,wire:3,cloth:4});
 await tap('#bathTap');await wait(725);assert.equal((await read()).bathFlow,1)
},{viewport:{width:375,height:812},hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
