'use strict';
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {read,load,key,wait,open,act,snap,p}=game,s=await read();
 await load({...s,gear:['radio'],quiet:false,skyHold:false,snowTime:0,weatherWatch:false,next:1,queue:['storm'],music:true});
 await key('4');await act('usbUI','buy:mini');await act('usbUI','plug:mac');await key('Escape');
 const before=await read();await wait(980);
 const runView=async label=>{
  await sample(game,label,async()=>{await wait(8550)});
  await snap(label)
 };
 if(await p.isVisible('#book[open]'))await key('Escape');
 await runView('still');
 const unchanged=await read();assert.equal(unchanged.turn,0);assert.deepEqual(unchanged.bag,before.bag);assert.deepEqual(unchanged.usb,before.usb);
 await open('camp');await act('power');await wait(1990);await runView('front');
 const event=await read();assert.equal(event.event.kind,'storm');assert.equal(event.turn,1);assert.equal(event.hour,10);
 assert(event.usb.battery.mac>before.usb.battery.mac)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
