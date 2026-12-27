'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const sample=require('../helpers/scene-sample.cjs');
run(async game=>{
 const {p,key,wait,act,photo,load,read,audio}=game;
 const old=await read(),site=2,day=17;
 await sample.watch(p);
 await load({...old,site,day,visit:7,prologue:true,hour:13,sunMin:780,event:{kind:'storm'},agenda:{...old.agenda,day,site}});
 if(!await audio())await key('m');
 const before=await read();assert.equal(before.event.kind,'storm');
 await key('q');await act('alpineView','rail');await wait(1690);
 const a=await audio();assert(a?.state==='running'&&a.peak>0&&a.peak<1);assert(a.filters.includes(1827));
 const report=await sample(game,'rail',()=>wait(12200));
 assert(report.submitted);assert.deepEqual(await read(),before);
 await photo('blizzard')
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
