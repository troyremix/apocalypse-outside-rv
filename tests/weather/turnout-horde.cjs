'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs');
const prize=[{cloth:4,food:2},{green:4,food:3},{wire:4,fuel:2},{cash:29,rep:1},{food:5,water:4},{food:2,rep:2},{cash:23,wire:2},{water:5,rep:2}];
run(async({p,key,open,book,read,load,wait,photo,snap,btn,act,audio,fail,close})=>{
 // Follow the actual boot noises to their panners inside a fresh audio graph.
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect,tag=new WeakMap(),marks=window.treadTrace=[];
  window.slush=0;
  AudioNode.prototype.connect=function(out,...args){
   const r=connect.call(this,out,...args);
   if(this instanceof AudioBufferSourceNode&&out instanceof BiquadFilterNode)tag.set(out,this);
   if(this instanceof BiquadFilterNode&&out instanceof GainNode&&this.type==='bandpass'&&
     this.frequency.value===216&&Math.round(this.Q.value*100)===193)tag.set(out,tag.get(this));
   if(this instanceof BiquadFilterNode&&out instanceof GainNode&&this.type==='bandpass'&&
     this.frequency.value===134&&Math.round(this.Q.value*100)===126)window.slush++;
   if(out instanceof StereoPannerNode&&tag.get(this)){
    const m={pan:out.pan.value,time:this.context.currentTime,done:false};
    tag.get(this).addEventListener('ended',()=>m.done=true);
    marks.push(m)
   }
   return r
  }
 });
 const first=await read(),trace=()=>p.evaluate(()=>window.treadTrace);
 const focus=async()=>{await open('window');await act('focusLay');await wait(1284)};
 const meters=s=>[s.day,s.hour,s.turn,s.hunger,s.hull,s.spirit,s.bag,s.kits,s.finds,s.event];
 for(const n of [6,7,8,2,1,3,4,5]){
  const s=parked(first,n,100);s.kits=s.stops;s.event={kind:'horde'};s.music=false;
  s.hour=[6,8,5,4].includes(n)?9:21;
  await load(s);
  if(!(await audio()))await key('m');
  const start=await read(),side=[1,3,6,8].includes(n)?1:-1;
  await open('danger');assert((await book.innerText()).includes('车窗'+(side===1?'右':'左')+'侧'));
  if(n===6)await snap('crossing');
  await act('watchShoulder');await wait(1440);await photo('bend'+n);
  await focus();
  const cut=(await trace()).length;
  await photo('focus'+n);
  const steps=(await trace()).slice(cut);
  assert(steps.length>0,'no footfall');assert(steps.every(a=>a.pan*side>.28),'steps should be on the open side');
  const hear=await audio();assert.equal(hear.state,'running');assert(hear.peak>0);
  for(const lens of n===6?[0,1,2]:[0,1]){
   await open('window');await act('stopView',lens);await wait(1006);await photo('lens'+n+lens)
  }
  assert.deepEqual(meters(await read()),meters(start));
  if(n===6){
   await open('window');await fail(true);await act('layFind',n);await wait(433);
   assert.match(await book.innerText(),/未能保存/);assert.deepEqual(meters(await read()),meters(start));
   await fail(false);await close()
  }
  await focus();const hit=await p.innerText('#use');assert(hit.includes('E'));
  await key('e');await wait(920);
  const next=await read(),bag=structuredClone(start.bag);
  assert.equal(next.finds,s.stops);assert.equal(next.hour,s.hour);assert.equal(next.event.kind,'horde');
  for(const [k,v] of Object.entries(prize[n-1]))bag[k]+=v;
  assert.deepEqual(next.bag,bag);
  await open('window');assert.equal(await btn('layFind',n).count(),0);
  if(n===6||n===8){await act('stopView',n===6?0:1);await wait(952);await photo('after'+n)}
  await open('danger');await act('respond','wait');await wait(1203);
  const end=await read();assert(!end.event);assert.equal(end.finds,s.stops);
  assert.equal(await btn('watchShoulder').count(),0);
  const late=await trace();assert(late.every(a=>a.done),'boot sounds should fade out');
  assert.equal(await p.evaluate(()=>window.slush),n===1||n===5?late.length:0,'water moves only on the tidal approaches');
  await wait(752);assert.equal((await trace()).length,late.length);
  if(n===6||n===7){await load();assert.deepEqual(meters(await read()),meters(end))}
  console.log(n,hit.replace(/\s+/g,' '),steps.map(a=>a.pan.toFixed(2)).join(','),late.length,'total steps, recovered once, cleared')
 }
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
