'use strict';
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),assert=require('node:assert/strict');
const watch=require('../../src/systems/storm-watch.mjs');
run(async game=>{
 const {read,load,wait,open,act,close,snap}=game;
 await sample.watch(game.p);
 const hard=watch.start({...await read(),gear:['bench','radio'],deck:true,expanded:true,skyHold:true,snowTime:886},2235);
 Object.assign(hard,{day:3,hour:20,turn:14});await load(hard);
 const view=async label=>{
  const frame=await sample(game,label,async()=>{await wait(8000)},'#warning');
  assert(frame.submitted);await snap(label)
 };
 await view('notice');assert.equal(watch.remaining(await read()),12);
 await open('home');await act('linger','day');await wait(2100);
 await view('incoming');assert.equal((await read()).event.kind,'storm');
 await open('danger');await act('respond','wait');await close();await wait(1130);
 await view('fault');const s=await read();assert.equal(s.vigil.fault,'storm');assert.equal(s.hour,10)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
