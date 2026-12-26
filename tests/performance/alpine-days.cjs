'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs');
run(async game=>{
 const {p,key,book,act,snap,load,read,wait}=game;
 await sample.watch(p);
 const first=await read();
 const mountain=day=>({...structuredClone(first),site:2,visit:7,day,hour:8,quiet:true,wet:false,weatherWatch:true,skyHold:true,snowTime:0});
 async function zoom(which,name){
  await key('q');await book.waitFor();await act('alpineView',which);await book.waitFor({state:'hidden'});
  await wait(1080);await snap(name);const report=await sample(game,name,()=>wait(8550));
  assert(report.submitted>0)
 }
 await load(mountain(1));await zoom('gate','thaw');
 const late=mountain(100);
 await load(late);await zoom('gate','frozen');await zoom('ridge','line');
 Object.assign(late,{hour:21,wet:true,shower:576});
 Object.assign(late.places[2],{found:true,restored:true,marked:true});
 Object.assign(late.cove,{unit:true,circuits:7,town:true});
 await load(late);
 const before=await read();
 await key('q');await book.waitFor();await act('coveView');await p.locator('#coveStation[open]').waitFor();
 await wait(1650);await sample(game,'lights',()=>wait(12890),'#coveStation[open]');
 await p.locator('#cvReturn').waitFor({timeout:30000});await snap('restored');
 await p.click('#cvReturn');await wait(880);
 const after=await read();assert.equal(after.day,100);assert.deepEqual(after.cove,before.cove);assert.deepEqual(after.bag,before.bag)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
