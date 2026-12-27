// Isolated sessions only. The first journey uses visible controls and the 3D desk.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const url=/^https?:/.test(process.argv[2])?process.argv[2]:pathToFileURL(process.argv[2]||path.resolve(__dirname,'../../窗外是末日·雪幕.html')).href;
const output=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/first-ride'));
const key='weather.rover07.snowlight.v3',errors=[];
async function main(){
 fs.mkdirSync(output,{recursive:true});
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const fresh=async (name,touch=false)=>{
  const ctx=await browser.newContext({offline:url.startsWith('file:'),viewport:touch?{width:390,height:844}:{width:1366,height:768},hasTouch:touch});
  const p=await ctx.newPage();p.setDefaultTimeout(65000);
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text())});
  const click=s=>touch?p.tap(s):p.click(s),press=k=>p.keyboard.press(k);
  const wait=(ms=560)=>p.waitForTimeout(ms),visible=s=>p.locator(s).first().isVisible();
  const shot=async id=>{await wait();await p.screenshot({path:path.join(output,name+'-'+id+'.jpg'),quality:94})};
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const ride=id=>click('[data-ride="'+id+'"]');
  const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached'});await wait(800)};
  const start=async data=>{
   await p.goto(url,{timeout:100000});
   if(data){await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,data]);await p.reload()}
   await click(data?'#homeContinue':'#homeNew');await ready()
  };
  return {p,ctx,click,press,wait,visible,shot,state,ride,start,ready}
 };
 let template;
 {
  const {p,ctx,click,wait,visible,shot,state,ride,start}=await fresh('light');
  await start();template=await state();assert.equal(template.hour,8);
  await p.waitForSelector('[data-ride=look]');await shot('invite');
  await ride('look');await p.mouse.move(626,333);await p.mouse.down();await p.mouse.move(645,338,{steps:6});await p.mouse.up();
  await ride('choose');await ride('lamp');await ride('fold');assert(!await visible('#rideNote'));
  await click('#guide');await click('#rideStart');await ride('quote');
  await shot('quote');assert.match(await p.innerText('.dayTask'),/不耗时/);
  await click('[data-do=build][data-ref=light]');await ride('desk');await wait(800);
  const lamp=await state();for(const k of ['wire','cloth','steel'])assert.equal(lamp.bag[k],template.bag[k]-1);
  assert.equal(lamp.bag.cash,template.bag.cash);assert.equal(lamp.hour,8);
  await p.mouse.click(762,490);await shot('off');assert((await state()).amberOff);
  await p.mouse.click(762,490);await shot('on');assert(!(await state()).amberOff);
  assert(!await visible('#rideNote'));assert.deepEqual((await state()).bag,lamp.bag);
  await click('#hide');await wait(2500);assert(!await visible('#rideNote'));assert.equal((await state()).hour,8);
  await ctx.close();console.log('PASS fresh journey, fold / resume, recipe, real lamp, idle')
 }
 if(url.startsWith('file:')){
  const legacy=structuredClone(template);delete legacy.lesson;legacy.bag.wire=0;legacy.lights=false;
  const {p,ctx,click,wait,visible,shot,state,ride,start}=await fresh('touch',true);
  await start(legacy);await wait(2500);assert(!await visible('#rideNote'));
  await click('#guide');await click('#rideStart');await ride('choose');await ride('lamp');await shot('short');
  await ride('quote');await shot('shop');assert.match(await p.innerText('.dayTask'),/还差/);
  await p.evaluate(()=>{window.originalSetter=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('quota')}});
  await click('[data-do=buy][data-ref=light]');assert.match(await p.innerText('.bookfoot'),/未能保存/);
  assert.deepEqual((await state()).bag,legacy.bag);
  await p.evaluate(()=>{Storage.prototype.setItem=window.originalSetter});await wait(850);
  await click('[data-do=buy][data-ref=light]');await shot('master');
  assert.equal((await state()).bag.cash,legacy.bag.cash-35);
  await ride('master');await ride('desk');await shot('seated');await wait();
  assert(await visible('[data-ride=toggle]'),await p.innerText('#rideNote'));
  await ride('toggle');await wait();await ride('toggle');
  assert.equal((await state()).lesson,'done');await ctx.close();console.log('PASS legacy, touch, shortage, rollback, purchase, master switch')
 }
 {
  const {ctx,click,wait,visible,state,ride,start}=await fresh('skip');
  await start();await ride('skip');await click('#bookOpen');await click('[data-do=build][data-ref=light]');await wait(900);
  assert(!await visible('#rideNote'));assert.equal((await state()).hour,8);
  assert.equal((await state()).bag.wire,template.bag.wire-1);await ctx.close();console.log('PASS skip')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
