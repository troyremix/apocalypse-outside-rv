'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),W=require('../../src/systems/storm-watch.mjs');
run(async game=>{
 const {p,key,read,open,load,wait,act,snap}=game;
 const s=W.start({...await read(),gear:['bench','radio'],skyHold:true,lights:true,expanded:true,deck:true,snowTime:886},2235);
 Object.assign(s,{day:4,hour:22,turn:9});Object.assign(s.vigil,{due:178,fault:'storm',steps:1,failures:1});
 await load(s);await open('danger');await act('busVisit');await wait(1310);
 await sample(game,'backup',async()=>{
  for(let i=0;i<5;i++){await key('l');await wait(1330)}
 },'#breakerHand');
 assert(!(await read()).lights);await snap('low');
 await sample(game,'reset',async()=>{
  for(const dist of [32,47,76,156]){
   await p.mouse.move(1556,821);await p.mouse.down();
   await p.mouse.move(1556,821-dist,{steps:18});await wait(330);await p.mouse.up();await wait(698);
   assert.equal(!!(await read()).vigil.fault,dist<100)
  }
  await wait(2610)
 },'body.atBreaker');
 const a=await read();assert.equal(a.bag.steel,s.bag.steel-1);assert.equal(a.hour,0);assert.equal(a.day,5);
 await snap('clear');await key('c');await wait(1110);await p.keyboard.down('d');await wait(1670);await p.keyboard.up('d');
 await sample(game,'far',async()=>{await wait(7100)});
 await snap('far')
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
