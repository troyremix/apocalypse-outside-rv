'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs'),sample=require('../helpers/scene-sample.cjs');
run(async game=>{
 const {p,read,load,wait,act,open,photo,audio,key}=game;
 await sample.watch(p);
 const first=await read();
 for(const id of ['notebook','workstation']){
  const s=parked(first,7,100);s.kits=s.finds=64;s.hour=21;
  if(id==='workstation')s.gear=[...s.gear,'computer','light'];
  await load(s);if(!(await audio()))await key('m');
  await open('window');await act('stopView',1);await wait(842);
  const before=await read();await open('window');await act('openReel');await p.click('#reelSeat');await wait(1904);
  const report=await sample(game,id,()=>wait(12720));
  assert(report.submitted>0);await photo(id);
  const after=await read();assert.equal(after.day,100);assert.equal(after.hour,21);assert.equal(after.turn,before.turn);
  assert.deepEqual(after.bag,before.bag);
  await key('p');await p.click('#pcReel');await p.click('#reelStop');await key('Escape')
 }
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
