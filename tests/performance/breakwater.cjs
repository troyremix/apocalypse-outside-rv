'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const sample=require('../helpers/scene-sample.cjs');
run(async game=>{
 const {p,key,wait,act,snap,photo,load,read,audio}=game;
 const old=await read(),site=1,day=72;
 await sample.watch(p);
 const saved={...old,site,day,visit:3,prologue:true,hour:21,sunMin:1260,event:{kind:'storm'},
  agenda:{...old.agenda,day,site},rig:{...old.rig,owned:1,equipped:1,beam:1}};
 await load(saved);if(!await audio())await key('m');
 await key('q');await act('ferry','whole');await wait(1420);await snap('wet');
 const before=await read();
 assert.equal(before.event.kind,'storm');assert.equal(before.rig.beam,1);
 const report=await sample(game,'ship',async()=>{
  await key('e');await wait(770);await key('h');await wait(12890);await key('h')
 });
 assert(report.submitted);assert.deepEqual(await read(),before);
 const a=await audio();
 assert(a?.state==='running'&&a.peak>0&&a.peak<1);assert(a.filters.includes(1277));
 await photo('moored')
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
