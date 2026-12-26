'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs'),watch=require('../../src/systems/storm-watch.mjs');
const diff=require('../helpers/view-difference.cjs');
run(async({p,read,key,wait,open,book,btn,act,close,snap,photo,fail,load,out,audio})=>{
 await p.addInitScript(()=>{
  const text=CanvasRenderingContext2D.prototype.fillText,sound=AudioBufferSourceNode.prototype.start;
  const shots=window.filmLog={roll:[],frames:[],stock:0,finished:0};
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest){
   if(this instanceof AudioBufferSourceNode&&this.loop&&dest instanceof BiquadFilterNode&&
    dest.type==='bandpass'&&dest.frequency.value===177&&Math.abs(dest.Q.value-1.72)<.001){
    shots.stock++;this.addEventListener('ended',()=>shots.finished++)
   }
   return connect.apply(this,arguments)
  };
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer&&Math.abs(this.buffer.duration-3.21)<.00003)shots.roll.push(this.context.currentTime);
   return sound.apply(this,args)
  };
  CanvasRenderingContext2D.prototype.fillText=function(title,...args){
   if(this.canvas.id==='reelCanvas'&&(title==='FIN'||title.includes('白 鸟 湾'))&&shots.frames.at(-1)!==title)
    shots.frames.push(title);
   return text.call(this,title,...args)
  }
 });
 const first=await read(),view=async(name,id=0)=>{
  await open('window');await act('stopView',id);await wait(994);if(name)await photo(name)
 };
 const look=async name=>{await open('window');await act('focusLay');await wait(974);if(name)await photo(name)};
 const same=s=>[s.hour,s.day,s.turn,s.hull,s.hunger,s.spirit,s.vigil,s.bag,s.finds];
 for(const [n,day,start,end,crop] of [[7,33,'pin','tilt',[.325,.14,.314,.63]],[8,24,'high','low',[.404,.201,.317,.425]]]){
  const s=parked(first,n,day);s.kits=s.stops;
  await load(s);await view(start);
  await open('home');const before=await read();await fail(true);await act('linger','day');
  assert.match(await book.innerText(),/未能保存/);assert.deepEqual(await read(),before);await fail(false);
  await view(start+'Still');await open('home');await act('linger','day');await wait(1111);await view(end);
  assert.equal((await read()).day,day+1);
  const a=await diff(p,out,start,start+'Still',crop),b=await diff(p,out,start,end,crop);
  assert(b.diff>a.diff+1.5,'midnight changes the landmark');
  await open('window');assert.match(await book.innerText(),n===7?/螺钉/:/塌了一角/);
  assert.equal(await btn('sighting','convoy').count(),0);await close();
  await load();await view(end+'Back');
  assert.equal((await read()).day,day+1)
 }
 for(const n of [8,7]){
  const s=parked(first,n,100);
  s.hour=21;s.kits=s.stops;
  await load(watch.start(s,837111));if(!await audio())await key('m');
  await view(n===8?'cold':'case',1);await look(n===8?'standby':'facade');
  if(n===7){
   await key('p');await p.locator('#pc[open]').waitFor();assert(!await p.isVisible('#pcReel'));
   await key('Escape');await wait(614);
   await view(null,1);await view(null,1);
   const at=await p.evaluate(()=>filmLog.roll);
   assert(at.length);for(let i=1;i<at.length;i++)assert(at[i]-at[i-1]>=3.38);
   await look()
  }
  const before=await read();await fail(true);await key('e');await wait(563);
  assert.deepEqual(await read(),before);await fail(false);await snap(n===8?'noSignal':'notSaved');
  await view(n===8?'coldAgain':'retained',1);await look();
  await key('e');await wait(229);await snap(n===8?'power':'starting');await wait(1191);await photo(n===8?'line':'marquee');
  const done=await read();assert.deepEqual(done.vigil,before.vigil);assert.equal(done.finds,s.stops);
  assert.equal(done.hour,21);assert.match(await p.innerText('#use'),n===8?/回看静默隔离区/:/回看寂静商场/);
  await view(n===8?'supper':'letter',1);
  if(n===8){
   await key('q');await book.waitFor();assert.match(await book.innerText(),/七个人/);
   assert.equal(await btn('layFind',8).count(),0);await close();
   await load();await view('warmBack',1);
   assert.deepEqual(same(await read()),same(done));continue
  }
  const count=()=>p.evaluate(()=>filmLog.roll.length);
  const motor=await count();await view(null,1);assert.equal(await count(),motor);
  await key('p');await p.click('#pcReel');await wait(521);await p.click('#reelPlay');await snap('title');
  const frame=()=>p.evaluate(()=>document.querySelector('#reelCanvas').toDataURL('image/jpeg',.91).slice(2409,17872));
  const paused=await frame();assert.match(await p.innerText('#reelPlay'),/继续/);await wait(1240);
  assert.equal(await frame(),paused);await p.click('#reelPlay');await wait(10475);await snap('train');
  assert.notEqual(await frame(),paused);await p.click('#reelPlay');await wait(350);
  const loops=()=>p.evaluate(()=>[filmLog.stock,filmLog.finished]);
  assert.deepEqual(await loops(),[1,1]);await p.click('#reelSeat');await wait(1229);await photo('privateShow');
  assert.deepEqual(await loops(),[2,1]);await key('m');await wait(597);assert.deepEqual(await loops(),[2,2]);
  await key('m');await wait(677);assert.deepEqual(await loops(),[3,2]);
  await key('p');await p.click('#pcReel');
  await p.waitForFunction(()=>filmLog.frames.includes('FIN'),null,{timeout:58100});await wait(1097);await snap('end');
  await p.waitForFunction(()=>filmLog.frames.length>=3,null,{timeout:18700});
  assert.equal(await count(),motor,'no outside projector after taking the reel');
  assert.deepEqual(await loops(),[3,3]);console.log(await p.evaluate(()=>filmLog));await p.click('#reelStop');await key('Escape');await wait(590);
  assert.deepEqual(same(await read()),same(done));
  await load();await key('p');await p.click('#pcReel');await snap('again');assert.deepEqual(same(await read()),same(done))
 }
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
