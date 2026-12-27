'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,act,photo,snap,load,read,fail,audio})=>{
 const base=await read(),site=1,day=12;
 await load({...base,day,site,visit:3,hour:10,sunMin:600,quiet:true,weatherWatch:true,skyHold:true,prologue:true,agenda:{...base.agenda,day,site}});
 const old=await read();
 if(!await audio())await key('m');
 const blasts=async()=>(await audio()).filters.filter(hz=>hz===1277).length;
 await key('q');await act('ferry','bow');await wait(1660);await photo('nest');
 const n=await blasts();await fail(true);await key('e');await key('e');await wait(373);
 assert.match(await p.innerText('#use'),/回声未散/);
 assert.equal(await blasts(),n+1);await key('h');
 await snap('lifting');await wait(1180);await snap('climb');await wait(1170);await snap('cross');
 const a=await audio();assert(a.state==='running'&&a.peak>0&&a.peak<1);
 await wait(3120);await snap('turn');await wait(2140);await snap('return');
 await key('h');await wait(4270);await photo('land');
 assert.match(await p.innerText('#use'),/向海湾鸣笛/);
 await p.click('#use');await wait(540);assert.equal(await blasts(),n+2);
 await fail(false);assert.deepEqual(await read(),old);
 await key('m');await wait(4590);await key('e');await wait(360);assert.equal(await blasts(),n+2);
 assert.deepEqual(await read(),old)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
