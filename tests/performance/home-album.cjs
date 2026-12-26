'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),sheet=require('../helpers/album-sheet.cjs');
run(async game=>{
 const {key,p,read,load,wait,out,snap}=game;
 const {visit,click,lens,exit,refresh,split}=sheet(game);
 await load({...await read(),day:12,hour:21,agenda:{...(await read()).agenda,day:12},gear:['bench','radio','photo','light','computer','books'],deck:true,expanded:true,skyHold:true,snowTime:955,weatherWatch:true});
 const before=await read();
 const stand=async name=>sample(game,name,()=>wait(8120));
 await stand('fresh');
 const latencies=[];
 const timed=async action=>{
  const now=await p.evaluate(()=>performance.now());
  await action();
  const end=await p.evaluate(()=>performance.now());latencies.push(Math.round(end-now))
 };
 // Timings include element visibility and image decoding. Do not equate
 // journal callback rate with an interactive cabin's world draw frequency.
 await p.evaluate(()=>{
  window.paGaps=[];
  const o=new PerformanceObserver(list=>list.getEntries().forEach(e=>window.paGaps.push([Math.round(e.duration),e.name])));
  o.observe({entryTypes:['longtask']})
 });
 await timed(visit);await click('save');
 for(let i=1;i<8;i++){
  if(i>=4){await lens(i%4);await timed(refresh)}
  else await timed(()=>lens(i%4));
  await click('save');await wait(410)
 }
 await click('pick',-1);await refresh();await split(38);await snap('packed');await split(91);await split(17);
 assert.equal((await read()).homePrints.length,8);
 await exit();await wait(950);
 const full=await read(),size=JSON.stringify(full).length;
 const tasks=await p.evaluate(()=>window.paGaps);console.log('sampling ms',latencies,'characters',size,'long tasks',tasks.slice(0,18));
 fs.writeFileSync(path.resolve(out,'captures.txt'),JSON.stringify({latencies,size,tasks}));
 for(const k of ['day','turn','hour','bag','hunger','spirit','gear','works','agenda','event','photos'])assert.deepEqual(full[k],before[k]);
 await stand('after');
 await sample(game,'switches',async()=>{for(let i=0;i<8;i++){await key('l');await wait(910)}});
 assert.deepEqual((await read()).homePrints,full.homePrints)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
