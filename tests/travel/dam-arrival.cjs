// Isolated, real-time final approach from Pine Pass. Import in-memory fixtures
// through the journal. No browser profile, localStorage writes or timer edits.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/dam-arrival'));
fs.mkdirSync(out,{recursive:true});

(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--no-first-run','--disable-background-networking']});
 const watchdog=setTimeout(()=>{console.error('Journey timed out');process.exitCode=1;browser.close().catch(()=>{})},320000);
 const p=await browser.newPage({offline:true,viewport:{width:1600,height:900}}),errors=[];
 p.setDefaultTimeout(24000);p.setDefaultNavigationTimeout(75000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,360))});
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]'),panel=p.locator('#runPanel'),short=p.locator('#crossing');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const open=async tab=>{
  if(!await book.count())await p.keyboard.press('b');
  await act('tab',tab)
 };
 const wait=ms=>p.waitForTimeout(ms);
 const snap=async name=>{await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)};
 async function load(data){
  await open('notes');
  await p.locator('#savein').setInputFiles({name:'approach.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1200);
  const before=await state();
  assert.equal(before.site,0);assert(!before.express&&!before.event&&before.quiet);
  assert.deepEqual(before.cove,data.cove);assert.equal(before.places[2].restored,data.places[2].restored)
 }
 async function phase(text,delay,name){
  const phase=p.locator('#runPhase').filter({hasText:text});
  await phase.waitFor({timeout:65000});await wait(delay);
  assert(await phase.isVisible(),text+' disappeared before the screenshot');
  assert.match(await p.innerText('#runView'),/驾驶座/);
  console.log(await phase.innerText());await snap(name)
 }
 function outcome(s){
  const {bag,site,visit,day,hour,turn,legs,hunger,spirit,hull,cove,places,aftermath,wet,travel,event}=s;
  return {bag,site,visit,day,hour,turn,legs,hunger,spirit,hull,cove,places,aftermath,wet,travel,event}
 }
 async function trip(data,mode){
  const on=data.cove.town,name=on?'running':'still';
  await load(data);await open('map');
  if(mode==='express')await act('routeLength');
  const before=await state();assert.equal(before.express,mode==='express');
  const start=Date.now();await act('go','2');
  if(mode==='express'){
   await short.waitFor();assert(await panel.isHidden())
  }else{
   await panel.waitFor();assert.match(await p.innerText('#runName'),/松岭隘口.*枞林水电站/);
   await phase('坝灯引路',1350,mode==='skip'?'skip-before':name+'-lamps');
   if(mode==='skip')await p.keyboard.press('Escape');
   else await phase(on?'水轮运转':'水轮静候',3900,name+'-wheel')
  }
  await panel.waitFor({state:'hidden'});await short.waitFor({state:'hidden'});
  await p.locator('#hud').waitFor();await wait(550);
  const elapsed=(Date.now()-start)/1000,after=await state();
  if(mode==='full'){assert(elapsed>=44.8);await snap(name+'-parked')}
  assert.equal(after.site,2);assert.equal(after.visit,before.visit|4);
  assert.equal(after.turn,before.turn+1);assert.equal(after.legs,before.legs+1);
  assert.equal(after.day*24+after.hour,before.day*24+before.hour+4);
  assert.deepEqual(after.bag,{...before.bag,fuel:before.bag.fuel-2});
  assert.deepEqual(after.cove,before.cove);assert.deepEqual(after.places,before.places);
  assert(!after.travel&&!after.wet&&!after.event);
  console.log(name,mode,elapsed+'s',after.day,after.hour,after.bag.fuel,after.bag.energy);
  return outcome(after)
 }
 try{
  await p.goto(pathToFileURL(game).href);
  await p.locator('#load.done').waitFor({state:'attached',timeout:75000});await wait(1000);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater');
  await p.keyboard.press('m');
  await open('danger');await act('quiet');
  const first=await state();assert(first.quiet&&!first.cove.unit&&!first.cove.town);
  // A console and even three repaired links cannot start the wheel on
  // their own. The final switch is explicit and persists independently.
  const pending=structuredClone(first);
  Object.assign(pending.places[2],{marked:true,found:true,restored:true});
  Object.assign(pending.cove,{unit:true,circuits:7,town:false});
  await trip(pending,'full');
  const restored=structuredClone(first);
  Object.assign(restored,{hour:17,sunMin:1020,legs:2,visit:5});
  Object.assign(restored.places[2],{marked:true,found:true,restored:true});
  Object.assign(restored.cove,{unit:true,circuits:7,town:true});
  const result=await trip(restored,'full');
  assert.deepEqual(await trip(restored,'skip'),result);
  assert.deepEqual(await trip(restored,'express'),result);
  assert.deepEqual(errors,[]);
  console.log('PASS day and night endings, equal full/late skip/express settlement, no external requests')
 }catch(error){console.error(errors);await snap('failure').catch(()=>{});throw error}
 finally{clearTimeout(watchdog);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
