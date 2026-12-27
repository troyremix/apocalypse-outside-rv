// Run on its own. No profile, no external requests. Count the final canvas passes.
'use strict';
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs');
const assert=require('node:assert/strict');
run(async game=>{
 const {p,read,key,wait,load,audio,snap}=game;
 await sample.watch(p);await load(await read());
 await p.click('#guide');await p.click('#rideStart');
 await p.click('[data-ride=choose]');await p.click('[data-ride=lamp]');
 if(await p.getAttribute('#sound','aria-pressed')==='false')await key('m');
 await wait(800);const before=await read(),sound=await audio();
 assert(sound?.state==='running'&&sound.peak>0&&sound.peak<1);
 console.log('Web Audio active',sound.peak);
 await snap('morning');
 const report=await sample(game,'invitation',()=>wait(12000),'#rideNote');
 assert(report.submitted);assert.deepEqual(await read(),before);
 await key('m');await wait(1400);assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');
 const silent=await audio();console.log('muted',silent?.state,silent?.peak);
 assert(silent?.state==='suspended'||silent?.peak<.001);
 await key('h');await wait(800);assert(!await p.isVisible('#rideNote'));
 await snap('quiet');assert.deepEqual(await read(),before)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
