'use strict';
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {read,load,key,wait,open,act,snap}=game,s=await read();
 await load({...s,gear:['bench'],deck:true,expanded:true,rig:{...s.rig,terraceTheme:2},spirit:54,bathFlow:0,quiet:true,hour:21,skyHold:true});
 await open('home');await act('bathEnter');await wait(1240);
 await sample(game,'first-dip',async()=>{await key('e');await wait(3390)},'#use');
 assert.equal((await read()).spirit,62);
 await open('home');await act('springFit');await wait(510);await act('bathEnter');await wait(1250);
 await sample(game,'spring',async()=>{
  for(let i=0;i<3;i++){await key('Shift+e');await wait(145);await key('e');await wait(3290)}
 },'#bathTap');
 const after=await read();assert.equal(after.spirit,62);assert.equal(after.hour,21);assert.equal(after.turn,s.turn);
 assert.equal(after.bathFlow,2);await snap('spring')
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
