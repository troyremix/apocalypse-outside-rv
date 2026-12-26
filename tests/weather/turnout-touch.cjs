'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async({p,key,open,book,read,load,wait,photo,snap,btn})=>{
 const first=await read();
 for(const n of [7,8,6,3,1,5,2,4]){
  const s=parked(first,n,100);s.kits=s.finds=s.stops;s.hour=n>=7?21:9;
  if(n===7)s.gear=[...s.gear,'computer','light'];
  if(n===6)s.finds=0;
  await load(s);
  const at=await read(),fixed=v=>[v.hour,v.day,v.hunger,v.bag,v.turn,v.finds,v.event];
  for(const j of [0,1]){
   await open('window');await btn('stopView',j).tap();await wait(910);await photo('view'+n+j)
  }
  if(n===7){
   await open('window');await btn('openReel').tap();await p.waitForSelector('#reelRoom[open]');await snap('panel');
   await p.tap('#reelSeat');await wait(9951);await photo('portrait');
   await p.setViewportSize({width:844,height:390});await wait(581);await photo('landscape');
   await p.setViewportSize({width:390,height:844});await wait(393);await photo('back');
   await key('q');await book.waitFor();await btn('openReel').tap();await p.tap('#reelExit');await wait(525);
   await key('p');await p.tap('#pcReel');await p.tap('#reelStop');await key('Escape');await wait(770)
  }
  assert.deepEqual(fixed(await read()),fixed(at));await open('window');await btn('deskHome').tap();await wait(778);
  if(n===7||n===8)await photo('desk'+n)
 }
},{viewport:{width:390,height:844},isMobile:true,hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
