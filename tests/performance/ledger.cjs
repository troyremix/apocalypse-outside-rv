'use strict';
// Use real photos taken in this temporary trip. Repeating one image makes
// both full rolls reproducible even when the weather is changing.
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs');
const sample=require('../helpers/scene-sample.cjs'),sheet=require('../helpers/album-sheet.cjs');
run(async game=>{
 const {p,key,wait,read,load,snap,fail}=game;
 await sample.watch(p);
 const s=await read();
 s.quiet=true;s.prologue=true;s.music=false;
 s.table={order:['snow','moon','rain','leaf','cup','peak'].flatMap(x=>[x,x]),up:0,solved:0};
 await load({...s,gear:['photo','computer','light']});
 await key('k');await wait(1220);
 const {visit,click,exit}=sheet(game);await visit();await click('save');await wait(600);await exit();
 const base=await read();assert.equal(base.photos.length,1);assert.equal(base.homePrints.length,1);
 base.photos=Array.from({length:6},(_,i)=>({...base.photos[0],caption:'窗景 '+i}));
 base.homePrints=Array.from({length:8},(_,i)=>({...base.homePrints[0],anchor:i===0,note:'留影 '+i}));
 base.day=100;base.hour=19;base.sunMin=1140;base.skyHold=true;base.snowTime=883;
 for(const [name,fixture,reward] of [['start',s,12],['full',base,24]]){
  await load(fixture);const before=await read();
  const size=JSON.stringify(before).length;console.log(name,'characters',size);
  assert.deepEqual(before.homePrints,fixture.homePrints);assert.deepEqual(before.photos,fixture.photos);
  assert.equal(before.table.solved,0);
  await key('p');await p.locator('#pc[open]').waitFor();await p.click('#startGame');await wait(1150);
  await snap(name);const tile=i=>p.locator('#tiles button').nth(i);
  // Regular clicks keep the computer awake. The 30 Hz idle desk is a separate case.
  const report=await sample(game,name,async()=>{
   for(let i=0;i<12;i++){
    if(i===11){
     await fail(true);await tile(i).click();await wait(700);
     assert(await tile(i).isEnabled());assert.match(await p.innerText('#benchNote'),/未能保存/);await fail(false)
    }
    await tile(i).click();await wait(611)
   }
  },'#pc[open]');
  assert(report.submitted>0);await snap(name+'Won');
  const after=await read();
  assert.deepEqual(after.bag,{...before.bag,cash:before.bag.cash+reward});
  assert.equal(after.wins,1);assert.equal(after.table.solved,4095);
  for(const k of ['day','hour','turn','usb','photos','homePrints','gear','hunger'])assert.deepEqual(after[k],before[k],k)
 }
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
