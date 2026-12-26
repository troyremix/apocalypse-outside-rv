'use strict';
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {read,load,key,wait,p,snap}=game,old=await read();
 await load({...old,gear:['books','quilt','pillow','shutter','light'],quiet:true,hour:21,skyHold:true,weatherWatch:true});
 await key('Shift+b');await wait(1520);
 await sample(game,'duvet',async()=>{
  for(let i=0;i<5;i++){await key('Shift+v');await wait(1160)}
 },'#nightTuck');
 await snap('bed');
 await key('Shift+r');await p.locator('#bedBook[open]').waitFor();
 await sample(game,'book',async()=>{
  for(let i=0;i<6;i++){await key('ArrowRight');await wait(1100)}
 },'#bedBook[open]');
 const state=await read();assert.equal(state.read,6);assert.equal(state.hour,21);assert.equal(state.turn,old.turn);
 await snap('book')
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
