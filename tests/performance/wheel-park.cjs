'use strict';
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs');
const {parked}=require('../helpers/seasonal-stops.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {read,p,key,act,load,wait,audio,snap}=game;
 await sample.watch(p);
 const s=parked(await read(),9,100);s.hour=22;s.kits=256;
 await load(s);if(!await audio())await key('m');
 await key('q');await act('focusLay');await wait(1240);
 assert.match(await p.innerText('#use'),/检票铃/);
 await snap('booth');
 const info=await sample(game,'wheel',async()=>{await key('e');await wait(6870)});
 assert(info.submitted);
 const found=await read();assert.equal(found.finds,256);
 await snap('rim');
 const a=await audio();assert.equal(a?.state,'running');assert(a.peak>0&&a.peak<1);
 assert(a.filters.includes(2493)&&a.filters.includes(1638));
 await key('q');await act('parkRing');await wait(1950);
 await snap('chase');
 assert.deepEqual(await read(),found)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
