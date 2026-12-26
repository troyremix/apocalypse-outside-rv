'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
// Run longer than the retired 145-second warning. No timer mocks, no
// accelerated sky, no pause, no protected seat, no menu or hidden HUD.
run(async({p,key,wait,snap,read,load,open,act,close,fail,book})=>{
 const init=await read();
 await load({...init,gear:['bench','radio','books','garden'],music:true,skyHold:false,weatherWatch:false,quiet:false,snowTime:0,next:1,queue:['storm'],wet:false});
 await key('4');await act('usbUI','buy:mini');await act('usbUI','plug:mac');await snap('charger');
 await fail(true);await act('usbUI','boost');assert.match(await book.innerText(),/未能保存/);
 await fail(false);await close();
 const start=await read();
 assert.equal(start.usb.battery.mac,16);assert.equal(start.bag.energy,82);assert(start.music);assert(!start.event&&!start.quiet&&!start.skyHold&&!start.weatherWatch);
 const check=async()=>{
  const s=await read();
  for(const k of ['usb','works','event','day','hour','hunger','spirit','turn','bag','hull','gear','queue','grow','next','crop','drinks'])assert.deepEqual(s[k],start[k],k)
 };
 const mark=await p.evaluate(()=>{window.ticks=0;requestAnimationFrame(function tick(){window.ticks++;requestAnimationFrame(tick)});return performance.now()});
 await snap('before');
 for(let i=0;i<6;i++){await wait(28000);await check();console.log('idle',28*(i+1))}
 const stats=await p.evaluate(t=>[performance.now()-t,window.ticks,document.visibilityState,document.querySelectorAll('dialog[open]').length],mark);
 console.log('foreground',stats);
 assert(stats[0]>=168000&&stats[1]>4000&&stats[2]==='visible'&&!stats[3]);await snap('after');await check();
 await key('4');await act('usbUI','boost');
 const boost=await read();assert.equal(boost.turn,start.turn);assert.equal(boost.usb.battery.mac,21);assert.equal(boost.bag.energy,81);
 await open('camp');await act('power');await wait(1800);await snap('warning');
 const v=await read();assert.equal(v.event.kind,'storm');assert.equal(v.hour,10);assert.equal(v.turn,1);assert(v.usb.battery.mac>21);
 await load();const back=await read();assert.equal(back.event.kind,'storm');assert.deepEqual(back.usb,v.usb);assert.deepEqual(back.bag,v.bag)
}).catch(e=>{console.error(e);process.exitCode=1})
