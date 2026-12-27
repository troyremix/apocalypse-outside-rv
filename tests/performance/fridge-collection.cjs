'use strict';
const run=require('../helpers/offline-cabin.cjs'),door=require('../helpers/fridge-door.cjs'),sheet=require('../helpers/album-sheet.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),sample=require('../helpers/scene-sample.cjs');
run(async game=>{
 const {p,wait,read,load,snap,out}=game,a=sheet(game),b=door(game);
 const watch=()=>p.evaluate(()=>{
  const origin=performance.now(),log=window.magTasks={user:[],long:[]};
  const po=new PerformanceObserver(list=>list.getEntries().forEach(e=>log.long.push([Math.round(e.startTime-origin),Math.round(e.duration)])));
  po.observe({entryTypes:['longtask']});
  document.addEventListener('click',e=>{
   const bt=e.target.closest('button');if(bt)log.user.push([Math.round(performance.now()-origin),bt.dataset.id||bt.dataset.mag||bt.dataset.page||bt.dataset.print||bt.dataset.do||bt.id])
  },true)
 });
 const trace=async id=>{
  const t=await p.evaluate(()=>window.magTasks);console.log(id,JSON.stringify(t.long.slice(0,12)));
  fs.writeFileSync(path.resolve(out,id+'.txt'),JSON.stringify(t))
 };
 await a.visit();await a.click('save');await a.exit();
 await game.open('home');const small=await read();
 await watch();await b.visit();await b.choose(9);await wait(1200);await b.tab('photo');await b.choose(101);await wait(1430);
 await b.press('look');await wait(1340);await b.press('look');await wait(540);await b.press('back');await b.end('discard');
 await trace('first');assert.deepEqual(await read(),small);
 await load(b.full(small));await b.visit();await b.tab('photo');await b.choose(102);
 const base=await read(),{home,road}=require('../../src/systems/fridge-magnets.mjs');
 assert.equal(base.magnets.length,home.length+road.length+8);
 await wait(430);await snap('packed');
 const stage='#fridgeCollection[open]';
 await sample(game,'full',()=>wait(8510),stage);await watch();
 await sample(game,'motion',async()=>{
  for(const id of [101,102,103,105]){
   await b.choose(id);await b.press('look');await wait(880);await b.press('look');await wait(860)
  }
 },stage);
 await b.tab('road');await b.choose(6);await b.press('look');await wait(925);
 await snap('bell');await sample(game,'macro',()=>wait(8340),stage);
 await trace('transitions');await b.press('look');await wait(470);
 await b.end('back');assert.deepEqual(await read(),base)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
