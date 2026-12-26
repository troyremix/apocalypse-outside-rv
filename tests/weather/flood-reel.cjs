'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async({p,key,open,read,load,wait,photo,snap,act,audio})=>{
 // Follow a ratchet tooth through its filter and panner. Observe the
 // captured audio graph in this isolated tab without changing its mix.
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect,tag=new WeakMap(),marks=window.toothTrace=[];
  AudioNode.prototype.connect=function(out,...args){
   const r=connect.call(this,out,...args);
   if(this instanceof AudioBufferSourceNode&&out instanceof BiquadFilterNode)tag.set(out,this);
   if(this instanceof BiquadFilterNode&&out instanceof GainNode&&this.type==='bandpass'&&
     this.frequency.value===1418&&Math.round(this.Q.value*100)===181)tag.set(out,tag.get(this));
   if(out instanceof StereoPannerNode&&tag.get(this)){
    const m={pan:out.pan.value,done:false};
    tag.get(this).addEventListener('ended',()=>m.done=true);
    marks.push(m)
   }
   return r
  }
 });
 const first=await read(),hit=()=>p.evaluate(()=>window.toothTrace);
 for(const [site,n] of [[2,6],[2,2],[0,0],[1,0],[2,0]]){
  const s=n?parked(first,n,100):{...structuredClone(first),visit:7,site,day:100};
  s.event={kind:'flood'};s.hour=10;s.music=false;
  await load(s);if(!(await audio()))await key('m');await wait(812);
  const name=n?'stop'+n:'hub'+site;
  await open('danger');await act('watch');await wait(3386);
  const at=await read();assert.equal(at.site,site);assert.equal(at.detour,n);
  if(n)await key('e');else{await open('danger');await act('floodLine','cast')}
  await wait(1220);assert.equal((await read()).event.haul,1);
  const start=await hit();assert.equal(start.length,2);
  await snap(name+'Cast');
  if(n)await key('e');else{await open('danger');await act('floodLine','reel')}
  // The book action first returns to the desk. The pawl starts after the
  // camera fade and the outgoing hook has reached the floating handle.
  await p.waitForFunction(()=>window.toothTrace.length>=18,null,{timeout:3500});
  const turned=await hit();assert.equal(turned.length,18);
  assert(turned.some(x=>!x.done));
  if(n){
   const side=n===6?1:-1,theta=Math.atan2(-2.68*side-.026,3.564-1.281);
   const dx=.676*side+.026,dz=-1.993+1.281;
   const aim=.89*(dx*Math.cos(theta)-dz*Math.sin(theta))/Math.hypot(dx,dz,.68);
   for(const a of turned)assert(Math.abs(a.pan-aim)<.004,'relative bearing '+a.pan+' vs '+aim)
  }
  if(n===6||site===0){await wait(3305);await photo(name+'Tow')}
  const haul=await read();assert.equal(haul.event.haul,2);assert.equal(haul.hour,at.hour);
  assert.deepEqual(haul.bag,at.bag);
  await open('danger');await act('respond','wait');await wait(594);
  assert((await hit()).every(x=>x.done),'all scheduled pawl sounds stop with the incident');
  const clear=await read();assert(!clear.event);assert(clear.places[site].floatLamp);
  assert.equal(clear.places.filter(v=>v.floatLamp).length,1);
  console.log(name,turned.length,'onsets at',turned[0].pan,'cleared')
 }
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
