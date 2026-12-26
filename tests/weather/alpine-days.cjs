'use strict';
const diff=require('../helpers/view-difference.cjs'),run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,out,book,btn,act,open,tab,close,photo,snap,load,read,fail,audio})=>{
 const first=await read();
 function valley(day){
  return {...structuredClone(first),day,hour:8,site:2,visit:7,wet:false,skyHold:true,weatherWatch:true,shower:531,snowTime:0,quiet:true}
 }
 const same=s=>[s.site,s.day,s.hour,s.turn,s.hunger,s.spirit,s.bag,s.cove,s.places,s.event,s.hull];
 async function sight(which,name){
  await key('q');await book.waitFor();
  assert.equal(await btn('harbourView','west').count(),0);assert.equal(await btn('passView','road').count(),0);
  await act('alpineView',which);await book.waitFor({state:'hidden'});await wait(930);await photo(name)
 }
 const desk=async name=>{await open('window');await act('watch');await wait(1010);await photo(name)};
 await load(valley(1));await key('m');await wait(510);
 const s=await read();await sight('gate','gate1');await sight('ridge','ridge1');await desk('desk1');
 assert.deepEqual(same(await read()),same(s));
 const sound=await audio();assert(sound.peak>0);assert.equal(sound.state,'running');
 await load(valley(11));await sight('ridge','ridge11');
 await open('home');const night=await read();await fail(true);await act('linger','day');
 assert.match(await book.innerText(),/未能保存/);assert.deepEqual(same(await read()),same(night));
 await fail(false);await act('linger','day');await wait(1340);assert.equal((await read()).day,12);
 await sight('ridge','ridge12');await open('window');assert.match(await book.innerText(),/已经拉断/);await snap('log12');await close();
 await load(valley(21));await sight('ridge','ridge21');await sight('gate','gate21');
 const back=await read();await open('map');await act('routeLength');await act('go',0);await wait(4700);
 await open('window');assert.equal(await btn('alpineView','ridge').count(),0);await tab('map');await act('go',2);await wait(4700);
 const returned=await read();assert.deepEqual([returned.bag.fuel,returned.day,returned.site],[back.bag.fuel-4,21,2]);
 await sight('ridge','return21');await load();await sight('ridge','reload21');assert.deepEqual(same(await read()),same(returned));
 await load(valley(100));await sight('gate','gate100');await sight('ridge','ridge100');await desk('desk100');
 const gate=await diff(p,out,'gate1','gate100',[.339,.43,.162,.236]);
 assert(gate.means[0]>101&&gate.means[1]>111&&gate.changed>.39,'the spillway must stay visible');
 // The lattice below the top arm is set against the pale slope, not the sky.
 const mast=[.372,.275,.241,.301];
 const wires=await diff(p,out,'ridge1','ridge100',mast);
 const backAgain=await diff(p,out,'ridge21','reload21',mast);
 assert(wires.diff>5&&wires.changed>.09,'the line must remain visible in front of the mountain');
 assert(backAgain.diff<wires.diff*.63,'reloading a date must not reset the lattice');
 await key('r');await wait(3260);await sight('gate','rain100');
 await load({...valley(100),hour:21});await desk('dark');
 await load({...valley(100),hour:21,blinds:true,gear:[...first.gear,'frame','shutter']});await open('window');
 await act('alpineView','ridge');assert.match(await book.innerText(),/百叶挡住了窗外/);assert((await read()).blinds);
 await load(valley(1));await sight('gate','reset1');
 console.log('Calendar gate and line, quota, real overnight, two journeys, return, reload, precipitation, shutter, no pressure')
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
