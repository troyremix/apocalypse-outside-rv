'use strict';
// Real, trusted input on the canvas. No game hooks and no live user profile.
const run=require('../helpers/offline-cabin.cjs'),equipped=require('../helpers/full-desk.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,act,open,snap,read,load,fail,audio})=>{
 const seed=await read();
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect;
  window.outside={};
  AudioNode.prototype.connect=function(...args){
   if(this instanceof BiquadFilterNode&&this.type==='lowpass'){
    const freq=Math.round(this.frequency.value);
    if([2520,3860,1380].includes(freq))window.outside[freq]??=this
   }
   return connect.apply(this,args)
  }
 });
 const tap=async(x,y)=>{await p.touchscreen.tap(x,y);await wait(320)};
 const near=async()=>{await open('window');await act('paneSeat');await wait(1040)};
 const count=async()=> (await audio()).filters.filter(f=>f===1920).length;
 const listen=async label=>{
  await wait(920);
  const a=await audio();assert(a?.state==='running'&&a.peak>0&&a.peak<1);
  const cutoff=await p.evaluate(()=>[2520,3860,1380].map(f=>Math.round(window.outside[f].frequency.value)));
  console.log(label,cutoff,a.peak);return cutoff
 };
 const session=await p.context().newCDPSession(p);
 const hand=async(type,x=313,y=276)=>{
  await session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:['End','Cancel'].includes(type)?[]:[{x,y,id:1}]});
  await wait(95)
 };
 const free=async()=>assert.equal(await p.locator('dialog[open]').count(),0);
 for(const wide of [false,true]){
  await load(equipped(seed,wide));await key('c');await wait(960);
  const seat=await read();
  await tap(342,239);await free();
  assert.deepEqual(await read(),{...seat,paneEcho:true},'left mark switches only the latch');
  await tap(359,239);await free();
  assert.deepEqual(await read(),seat,'right mark');
  await tap(350,222);assert.deepEqual(await read(),{...seat,defog:false},'heater switch');
  await tap(350,222);assert.deepEqual(await read(),seat);
  await tap(350,244);assert.deepEqual(await read(),{...seat,paneEcho:true},'spindle');
  await tap(350,244);assert.deepEqual(await read(),seat)
 }
 if(!await audio())await key('m');
 await near();
 const base=await read(),before=await listen('closed'),marks=await count();
 await hand('Start');await hand('Move',331);const half=await listen('held');
 assert.deepEqual(await read(),base);
 await snap('lift');await hand('End');await wait(450);
 assert.deepEqual(await read(),base,'short drag');
 await hand('Start');await hand('Move',254);await hand('End');await wait(330);
 assert.deepEqual(await read(),base,'against stop');
 await hand('Start');await hand('Move',370);await hand('Cancel');await wait(380);
 assert.deepEqual(await read(),base,'cancel');assert.equal(await count(),marks);
 await fail(true);await hand('Start');await hand('Move',368);await hand('End');
 assert.match(await p.innerText('#toast'),/未能保存/);await snap('rollback');
 assert.deepEqual(await read(),base);assert.equal(await count(),marks);await fail(false);
 const reverted=await listen('rollback');
 await hand('Start');await hand('Move',341);assert.deepEqual(await read(),base);
 await hand('End');await wait(270);
 assert.deepEqual(await read(),{...base,paneEcho:true});assert.equal(await count(),marks+1);
 const loose=await listen('listen');await snap('loose');
 for(let i=0;i<3;i++){
  assert(Math.abs(before[i]-reverted[i])<16);
  assert(before[i]*1.1<half[i]&&half[i]*1.1<loose[i])
 }
 await hand('Start');await hand('Move',273);await hand('End');await wait(410);
 assert.deepEqual(await read(),base);assert.equal(await count(),marks+2);
 // Aim at the brass spindle and operate with E even on a touch-capable machine.
 await p.mouse.move(700,162);await p.mouse.down();await p.mouse.move(641,200,{steps:9});await p.mouse.up();await wait(590);
 await snap('aim');assert.match(await p.innerText('#use'),/窗扣.*听雪/);
 await key('e');await wait(450);assert.deepEqual(await read(),{...base,paneEcho:true});
 assert.match(await p.innerText('#use'),/压紧隔音/);
 await load();assert.equal((await read()).paneEcho,true);
 // A synthesized click at the edge used to dismiss the newly opened dialog.
 await p.setViewportSize({width:390,height:844});
 for(const wide of [false,true]){
  await load(equipped(seed,wide));await key('c');await wait(950);
  await tap(11,473);assert(await p.isVisible('#pc[open]'));
  await tap(11,473);await free();await near();await snap(wide?'wide':'laptop');
  await tap(22,447);assert(await p.isVisible('#pc[open]'));await key('Escape');await wait(440);
  await tap(219,471);assert(await p.isVisible('#book[open]'));await key('Escape');await wait(420);
  await tap(333,460);await free();assert.equal((await read()).amberOff,true);
  await tap(127,462);await free();assert.equal((await read()).paneEcho,true);
 }
 console.log('PASS both latch marks, both screens, heater, touch cancel, sound preview, failed save, mouse + E and portrait')
},{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}).catch(e=>{console.error(e);process.exitCode=1})
