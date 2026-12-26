'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs');
run(async game=>{
 const {p,key,book,read,load,act,snap,wait}=game;
 const start=await read();
 await sample.watch(p);
 const port=day=>({...structuredClone(start),site:1,visit:3,day,hour:8,wet:true,weatherWatch:true,skyHold:true,shower:531,snowTime:0,quiet:true});
 async function measure(name,side){
  await key('q');await book.waitFor();await act('harbourView',side);await book.waitFor({state:'hidden'});
  await wait(1180);await snap(name);
  const r=await sample(game,name,()=>wait(8300));assert(r.submitted>0)
 }
 await load(port(1));await measure('gantries','east');
 const late=port(100);Object.assign(late.places[1],{marked:true,found:true,restored:true});
 Object.assign(late.cove,{dock:true,nets:7,home:true});
 await load(late);const before=await read();
 await measure('submerged','west');
 await key('q');await book.waitFor();await act('coveView');await p.locator('#coveStation[open]').waitFor();
 await wait(1690);await sample(game,'channel',()=>wait(13000),'#coveStation[open]');
 await p.locator('#cvReturn').waitFor({timeout:30000});await p.click('#cvReturn');await wait(1170);
 const last=await read();assert.equal(last.day,100);assert.deepEqual(last.bag,before.bag);assert.deepEqual(last.cove,before.cove)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
