'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs');
const {parked}=require('../helpers/seasonal-stops.cjs');
const {start,forecast}=require('../../src/systems/storm-watch.mjs');
const stations=[
 ['passView','hotel','road','17:40','邮局门前','白姨'],
 ['harbourView','west','east','19:15','灯船引桥','阿川'],
 ['alpineView','ridge','gate','21:06','机房外廊','林工']
];
function ash(s,hard=false){
 s.event={kind:'ash'};s.music=false;
 if(hard){
  start(s,44053);
  while(forecast(s.vigil).kind!=='ash')s.vigil.steps++;
  s.vigil.ready=true;s.vigil.due=(s.day-1)*24+s.hour;
  s.event={kind:'ash',arrival:s.vigil.due}
 }
 return s
}
run(async({p,key,open,book,wait,snap,read,load,btn,act,fail,close,audio})=>{
 await require('../helpers/ticket-audio.cjs')(p);
 const first=await read();
 const aim=async()=> (await p.innerText('#use')).trim().replace(/\s+/g,' ');
 const same=s=>[s.bag,s.vigil,s.hull,s.day,s.hour,s.turn,s.hunger,s.spirit,s.drape,s.kits,s.finds,s.blinds];
 const view=async(a,x='',page='window')=>{
  await open(page);await act(a,x);await book.waitFor({state:'hidden'});await wait(860)
 };
 const clean=async name=>{
  await key('h');await p.locator('body.silent').waitFor();await wait(667);await snap(name);await key('h');await wait(180)
 };
 const sound=async()=>{if(!(await audio()))await key('m')};
 const stuck=async()=>p.waitForFunction(()=>document.querySelector('#use').innerText.includes('读末班车'));
 const stopsOnly=process.argv.includes('--stops');
 if(!stopsOnly)for(const [site,[a,west,east,t,stop,person]] of stations.entries()){
  const s=ash({...structuredClone(first),day:100,hour:site===2?21:10,visit:7,site,quiet:true,drape:site===1?100:0},site===2);
  await load(s);await sound();const base=await read();
  assert.equal(base.event.kind,'ash');assert(!base.event.notice);
  await view('noticeView','','danger');await stuck();await clean('front'+site);
  assert((await p.locator('#use').boundingBox()).y>=744);
  if(site===0){
   await fail(true);await key('e');await wait(388);
   assert(!await book.isVisible());assert.match(await p.innerText('body'),/留言未能保存/);
   await snap('retry');assert.match(await aim(),/读末班车/);assert(!(await read()).event.notice);
   // A refused unrelated purchase must not restart the incident or replay the paper strike.
   await open('trade');await act('stock','steel');assert.match(await book.innerText(),/未能保存/);
   await fail(false);await close();await wait(3850);await stuck();assert.deepEqual((await read()).bag,base.bag)
  }
  if(site===1){
   await p.setViewportSize({width:390,height:844});await stuck();await snap('mobile');await clean('portrait');
   const prompt=()=>p.locator('#use').boundingBox();
   assert((await prompt()).y>524);
   await p.setViewportSize({width:844,height:390});await wait(420);await snap('landscape');
   assert((await prompt()).x>620);
   await p.setViewportSize({width:1600,height:900});await wait(440)
  }
  for(const x of [west,east]){
   await view(a,x);assert.doesNotMatch(await aim(),/读末班车/);await clean(x)
  }
  await view('noticeView','','danger');await stuck();
  const heard=await audio();assert(heard.peak>0);
  assert.equal(await p.evaluate(()=>window.paperContacts.length),1,'There is only one contact, even during subsequent gusts');
  assert.equal((await read()).event.notice,base.event.notice);
  if(site===0)await key('e');
  if(site===1){
   await p.setViewportSize({width:390,height:844});await wait(661);await p.touchscreen.tap(195,414)
  }
  if(site===2)await p.mouse.click(809,452);
  await book.waitFor();await wait(538);
  const text=await book.innerText();for(const v of [t,stop,person])assert(text.includes(v),v);
  await snap('back'+site);
  if(site===1)await p.setViewportSize({width:1600,height:900});
  const done=await read();assert(done.event.notice);assert.deepEqual(same(done),same(base));
  await open('danger');assert.equal(await btn('noticeView').count(),0);await act('readAsh');
  await close();await wait(1170);assert.doesNotMatch(await aim(),/读末班车/);
  if(site===0){
   await load();await sound();await view('watch','','danger');await wait(4270);
   const saved=await read();assert(saved.event.notice);assert.deepEqual(same(saved),same(base));
   assert.doesNotMatch(await aim(),/读末班车/);assert.equal(await p.evaluate(()=>window.paperContacts.length),0)
  }
 }
 if(!stopsOnly){
  const covered=ash({...structuredClone(first),gear:['shutter'],blinds:true});
  await load(covered);await open('danger');
  assert(await btn('noticeView').isDisabled());assert(await btn('readAsh').isDisabled());
  return
 }
 const names=['行李箱','冷藏箱','信号机','观测镜','航标','猫窝','放映盒','值班灯'];
 const supplies=[{cloth:4,food:2},{green:4,food:3},{wire:4,fuel:2},{cash:29,rep:1},{food:5,water:4},{food:2,rep:2},{cash:23,wire:2},{water:5,rep:2}];
 for(let n=1;n<=8;n++){
  const s=parked(first,n,100);s.hour=9;s.kits=s.stops;s.drape=n%2?100:0;
  await load(ash(s,n%2===0));await sound();const start=await read();
  await view('noticeView','','danger');await stuck();
  for(let j=0;j<(n===6?3:2);j++){
   await view('stopView',j);assert.doesNotMatch(await aim(),/读末班车/);await clean('stop'+n+j)
  }
  await view('focusLay');assert((await aim()).includes(names[n-1]),await aim());
  assert.deepEqual(same(await read()),same(start));await key('e');await wait(960);
  const got=await read(),bag=structuredClone(start.bag);
  for(const [k,v] of Object.entries(supplies[n-1]))bag[k]+=v;
  assert(!got.event.notice);assert.deepEqual(same(got),same({...start,bag,finds:s.stops}));
  await view('noticeView','','danger');await stuck();await key('e');await book.waitFor();
  assert((await book.innerText()).includes(stations[s.site][3]));assert((await read()).event.notice);
  await open('danger');await act('respond','wait');await wait(1220);
  const end=await read();assert(!end.event);assert.equal(end.turn,start.turn+1);
  if(start.vigil)assert.equal(end.vigil.steps,start.vigil.steps+1);
  if(n===6||n===8){await load();const saved=await read();assert.deepEqual(saved.bag,end.bag);assert.equal(saved.finds,end.finds);assert.deepEqual(saved.vigil,end.vigil)}
 }
},{viewport:{width:1600,height:900},hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1});
