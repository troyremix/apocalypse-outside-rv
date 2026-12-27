'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const sample=require('../helpers/scene-sample.cjs');
run(async game=>{
 const {p,key,wait,act,snap,load,read,audio}=game;
 await sample.watch(p);
 const seed=await read();
 await load({...seed,prologue:true,agenda:{...seed.agenda,day:100},hour:22,sunMin:1320,day:100,event:{kind:'storm'}});
 if(!await audio())await key('m');
 const before=await read();assert.equal(before.event.kind,'storm');
 await key('q');await act('playhouse','stage');await wait(1600);await snap('storm');
 const turn=await sample(game,'recital',async()=>{
  await key('e');await wait(1200);await key('h');await wait(15000);await key('h')
 });
 assert(turn.submitted);assert.deepEqual(await read(),before);
 const a=await audio();
 assert(a.state==='running'&&a.peak>0&&a.peak<1);
 assert(a.filters.filter(f=>f===1166).length>=29)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
