'use strict';
// Real 1440p canvas submissions, including the first uncached cup. Run alone.
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {p,key,snap,read,load,wait,audio}=game;
 await sample.watch(p);
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(...args){
   if(this instanceof OscillatorNode&&Math.round(this.frequency.value)===732&&window.machineTimes)window.machineTimes.push(performance.now());
   return connect.apply(this,args)
  };
  addEventListener('click',e=>{if(e.target.id==='cafeMake')window.machineTimes=[performance.now()]},true)
 });
 const original=await read();
 let workers=0;p.on('worker',()=>workers++);
 await load({...original,sunMin:1140,hour:19,quiet:true,prologue:true,weatherWatch:true,gear:['computer','light','photo']});
 if(!(await audio()))await key('m');await wait(930);
 const before=await read();await key('Shift+t');await wait(1300);
 await snap('recipe');
 const report=await sample(game,'brew',async()=>{
  await p.click('#cafeMake');await p.waitForSelector('#cafeDesk:enabled');
 },'#cafe');
 const times=await p.evaluate(()=>window.machineTimes);
 console.log('local workers',workers,'last drop',times[1]-times[0]);
 assert.equal(times.length,2);assert(times[1]-times[0]>3250&&times[1]-times[0]<3900);
 assert(report.submitted);await snap('fresh');
 const made=await read();assert.deepEqual(made.blend,{base:5,milk:100,sips:0,served:true});
 assert.equal(made.bag.energy,before.bag.energy-1);
 assert.equal(made.drinks[5].ml,before.drinks[5].ml-100);assert.equal(made.drinks[4].ml,before.drinks[4].ml-100);
 await p.click('#cafeDesk');await wait(1350);
 await snap('desk');await sample(game,'firstSip',async()=>{await key('t');await wait(3050)});
 const done=await read();
 for(const k of ['day','turn','hour','hull','log','reserve','bag','drinks'])assert.deepEqual(done[k],made[k],k);
 assert.equal(done.blend.sips,1);assert.equal(done.spirit,before.spirit+4);assert.equal(done.hunger,before.hunger+4);
 await snap('after');const meter=await audio();assert.equal(meter.state,'running');assert(meter.peak>0&&meter.peak<1)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
