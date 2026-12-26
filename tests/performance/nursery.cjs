'use strict';
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {read,load,key,wait,open,act,snap}=game,s=await read();
 await load({...s,gear:['bench'],deck:true,expanded:true,crop:4,cropKind:2,nextCrop:2,quiet:true,hour:21,skyHold:true});
 await open('home');await act('gardenView');await wait(1220);
 await sample(game,'trellis',async()=>{
  for(let i=0;i<5;i++){await key('Shift+g');await wait(725)}
  await key('e');await wait(3450);
  for(let i=0;i<4;i++){await key('Shift+g');await wait(790)}
 },'#seedRow');
 const v=await read();assert.equal(v.cropKind,2);assert.equal(v.hour,21);assert.equal(v.turn,s.turn);
 assert.equal(v.bag.green,4);assert.equal(v.crop,0);await snap('trellis')
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
