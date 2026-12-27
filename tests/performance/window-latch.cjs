'use strict';
// The full desk stays in view throughout. Count WebGL submissions, not the menu.
const run=require('../helpers/offline-cabin.cjs'),equipped=require('../helpers/full-desk.cjs');
const sample=require('../helpers/scene-sample.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {p,key,open,act,read,load,wait,audio,snap}=game;
 await sample.watch(p);await load(equipped(await read()));
 if(!await audio())await key('m');
 await open('window');await act('paneSeat');await wait(1420);
 const initial=await read();
 const turn=async(x,dx)=>{
  await p.mouse.move(x,1018);await p.mouse.down();
  await p.mouse.move(x+dx*.44,1000,{steps:28});await wait(320);
  await p.mouse.move(x+dx,983,{steps:36});await wait(240);await p.mouse.up();await wait(580)
 };
 const trace=await sample(game,'detents',async()=>{
  await turn(878,161);assert.deepEqual(await read(),{...initial,paneEcho:true});
  await turn(878,-162);assert.deepEqual(await read(),initial)
 });
 assert(trace.submitted);await snap('shut');
 const lamps=await sample(game,'switches',async()=>{
  await p.mouse.click(1830,908);await wait(830);assert.deepEqual(await read(),{...initial,amberOff:true});
  await p.mouse.click(866,840);await wait(910);assert.deepEqual(await read(),{...initial,amberOff:true,defog:false});
  await p.mouse.click(1830,908);await wait(850);
  await p.mouse.click(866,840);await wait(760)
 });
 assert(lamps.submitted);assert.deepEqual(await read(),initial);await snap('lit');
 const a=await audio();assert(a?.state==='running'&&a.peak>0&&a.peak<1)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
