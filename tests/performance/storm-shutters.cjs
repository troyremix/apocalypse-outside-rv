'use strict';
// Run alone on a 1440p display. The signal observer records actual targets in
// the Web Audio graph. Timing comes from the final scene submission to WebGL.
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
run(async game=>{
 const {p,key,wait,load,read,snap,audio,out}=game;
 await sample.watch(p);
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect,target=AudioParam.prototype.setTargetAtTime;
  let weather;
  AudioNode.prototype.connect=function(...args){
   if(this instanceof BiquadFilterNode&&this.type==='lowpass'&&Math.round(this.frequency.value)===2520)weather??=this.frequency;
   return connect.apply(this,args)
  };
  AudioParam.prototype.setTargetAtTime=function(...args){
   const result=target.apply(this,args);
   if(this===weather&&window.pass)window.pass.filter.push([performance.now(),Math.round(args[0])]);
   return result
  };
  addEventListener('keydown',e=>{if(e.code==='KeyV'&&window.pass)window.pass.keys.push(performance.now())},true)
 });
 const s=await read();
 Object.assign(s,{day:100,hour:21,sunMin:1260,skyHold:true,deck:true,expanded:true,snowTime:940,weatherWatch:true,
  prologue:true,quiet:true,gear:['bench','photo','computer','light','radio','frame','shutter','books','quilt','pillow']});
 s.agenda.day=100;await load(s);await key('c');await wait(1520);
 if(!(await audio()))await key('m');
 await wait(1510);assert.equal((await audio()).state,'running');await snap('before');
 const before={...await read(),shadeBack:false};await p.evaluate(()=>window.pass={keys:[],filter:[]});
 const result=await sample(game,'roll',async()=>{
  await wait(380); // Include a real submission before the first input.
  for(let i=0;i<6;i++){await key('v');await wait(2140)}
 });
 assert(result.submitted>0);
 const {keys,filter,draws}=await p.evaluate(()=>({...window.pass,draws:window.sceneSample.draws}));
 assert.equal(keys.length,6);
 const rows=keys.map((k,i)=>{
  const start=draws.findIndex(v=>v>=k),gaps=draws.slice(start).filter(t=>t<k+1900).map((t,j)=>t-draws[start+j-1]);
  assert(start>0&&gaps.length>3&&gaps.every(Number.isFinite));
  const targets=filter.filter(([t])=>t>=k&&t<k+1940).map(a=>a[1]);
  const closed=i%2===0,end=targets.at(-1);
  const steps=new Set(targets.filter(f=>f>498&&f<1108));
  assert(steps.size>=4,'more than a switch between two filter states');
  if(closed)assert.equal(end,492);else assert(end>1100);
  return {down:closed,end,intermediate:steps.size,worstMs:+Math.max(...gaps).toFixed(1),over33:gaps.filter(d=>d>33.5).length}
 });
 console.log(rows);fs.writeFileSync(path.join(out,'strokes.json'),JSON.stringify(rows,null,2));
 assert.deepEqual(await read(),before);
 const sound=await audio();assert(sound.peak>0&&sound.peak<1.001);
 await snap('after');await key('h');await wait(1940);
 await snap('open');await key('v');await wait(487);await snap('drop');await wait(1330);await snap('closed');
 assert((await read()).blinds);await key('v');await wait(1820);assert.deepEqual(await read(),before)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
