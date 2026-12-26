'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async({p,key,act,open,read,load,wait,audio})=>{
 // Identify the voice by its first three relative pitch changes. Do not
 // count rain, room noise or unrelated chirps as a response.
 await p.addInitScript(()=>{
  const calls=window.catCalls=[],notes=new WeakMap(),a=AudioParam.prototype;
  const set=a.setValueAtTime,bend=a.exponentialRampToValueAtTime;
  a.setValueAtTime=function(hz,t){
   if(hz>327&&hz<369)notes.set(this,[hz,t,0]);
   return set.apply(this,arguments)
  };
  a.exponentialRampToValueAtTime=function(hz){
   const mark=notes.get(this);
   if(mark){
    const [from,when,i]=mark;
    if(Math.abs(hz/from-[422,581,625][i]/349)>.0001)notes.delete(this);
    else if(++mark[2]===3){calls.push(when);notes.delete(this)}
   }
   return bend.apply(this,arguments)
  }
 });
 const count=()=>p.evaluate(()=>catCalls);
 await load({...parked(await read(),6,100),kits:32});
 if(!(await audio()))await key('m');
 await p.waitForFunction(()=>catCalls.length===1,null,{timeout:6900});
 const porch=async()=>{await open('window');await act('stopView',0);await wait(588)};
 await porch();await porch();
 assert.equal((await count()).length,1);
 await wait(2093);await porch();const two=await count();
 assert.equal(two.length,2);assert(two[1]-two[0]>=2.64);
 await open('window');await act('layFind',6);await wait(930);
 assert((await read()).catHome);assert.equal((await count()).length,3,'one cabin greeting');
 await wait(2920);await porch();await porch();
 assert.equal((await count()).length,3,'no outdoor voice after adoption');
 console.log('calls before, before, onboard',await count())
}).catch(e=>{console.error(e);process.exitCode=1})
