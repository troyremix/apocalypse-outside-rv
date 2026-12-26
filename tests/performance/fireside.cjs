'use strict';
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {read,load,key,wait,open,act,snap}=game,s=await read();
 await load({...s,gear:['bench'],deck:true,expanded:true,rig:{...s.rig,terraceTheme:1},spirit:54,sips:2,quiet:true,hour:21,skyHold:true});
 await open('home');await act('fireSeat');await wait(1210);
 await sample(game,'hearth',async()=>{
  for(let i=0;i<4;i++){await key('e');await wait(490);await key('t');await wait(2570)}
 },'#fireTea');
 const after=await read();assert.equal(after.spirit,63);assert.equal(after.hour,21);assert.equal(after.turn,s.turn);
 assert.equal(after.fireOpen,false);assert.equal(after.sips,1);await snap('hearth')
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
