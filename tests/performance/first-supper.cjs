'use strict';
// Count final WebGL submissions throughout the first scoop on a storm night.
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs');
const sample=require('../helpers/scene-sample.cjs');
run(async game=>{
 const {p,load,read,open,act,wait,key,audio,snap}=game;
 await sample.watch(p);await load({...await read(),queue:['storm']});
 if(!await audio())await key('m');
 const cook=async()=>{await open('home');await act('cook','stew');await wait(1100)};
 await open();await act('dayStep',1);await act('linger','night');await wait(800);
 await open();await act('dayStep',0);await act('build','light');await wait(1100);
 await cook();await key('Shift+j');await wait(450);await cook();
 const start=await read();assert.equal(start.event.kind,'storm');
 await snap('storm');
 const turn=await sample(game,'spoon',async()=>{
  await key('j');await wait(2490);
  await key('Shift+j');await wait(630);
  await key('h');await key('j');await wait(2280);await key('h')
 });
 assert(turn.submitted);
 const done=await read();
 assert.deepEqual([done.dish,done.boxedDish,done.hour,done.hunger,done.spirit],['','',23,100,100]);
 assert.deepEqual(done.event,start.event);assert.deepEqual(done.bag,start.bag);
 assert.match(await p.innerText('#toast'),/饱腹已满，精力已满/);
 const a=await audio();assert(a?.state==='running'&&a.peak>0&&a.peak<1)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
