// node tests/weather/flood.cjs "<offline game>" "../flood-proof"
// A fresh offline profile. Check both the crate on the actual canvas and the radio controls.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||'flood-proof'),file=x=>path.join(out,x);
fs.mkdirSync(out,{recursive:true});
const digest=()=>createHash('sha256').update(fs.readFileSync(game)).digest('hex');
const report={sha:digest(),pass:false,frames:[],checks:[],errors:[],network:[]};
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}});
 p.on('pageerror',e=>report.errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))report.network.push(r.url())});
 p.setDefaultTimeout(13000);p.setDefaultNavigationTimeout(75000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]');
 const button=(a,x='')=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]');
 const menu=async()=>{if(!await book.count())await key('x');await book.waitFor()};
 const act=async(a,x)=>{await menu();await button(a,x).click();await wait(670)};
 const seat=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await wait(730);await key('c');await wait(690);
  if(await p.locator('#sound').getAttribute('aria-pressed')!=='true')await key('m');
  await p.locator('#sound[aria-pressed="true"]').waitFor({state:'attached'})
 };
 const shot=async(name,ms)=>{
  await wait(ms);assert.equal(await book.count(),0);
  await p.screenshot({path:file(name+'.jpg'),quality:95});report.frames.push(name);console.log(name)
 };
 const same=async(expected,label)=>{assert.deepEqual(await state(),expected,label);report.checks.push(label)};
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await seat();
  if(process.argv.includes('--curtains')){
   await key('1');await button('hangDrape').first().click();await wait(1490);
   await key('1');await wait(1610);assert.equal((await state()).drape,100)
  }
  await menu();
  const initial=await state();
  assert.equal(initial.site,0);assert.equal(initial.turn,0);assert.equal(initial.event,null);
  assert.equal(await button('floatView').count(),0);
  await act('warn','flood');await shot('01-drift',4650);
  const active=await state();assert.equal(active.event.kind,'flood');
  assert.equal(active.event.haul||0,0);assert.equal(active.turn,0);
  // At this seat the crate's central latch stays inside this part of the pane.
  const crate=async(step,expected)=>{
   await p.mouse.click(771,337);await wait(270);
   await same({...expected,event:{...expected.event,haul:step}},'Canvas haul '+step+' is cost-free');
   return state()
  };
  const cast=await crate(1,active);await shot('02-cast',1200);
  await p.reload();await enterGame(p);await seat();await same(cast,'The cast line survives reload');
  await shot('03-restored',2600);
  const reeled=await crate(2,cast);await shot('04-reeled',3640);
  await same(reeled,'No reward until the response');
  await menu();assert.equal(await book.locator('[data-do="floodLine"]').count(),0);
  await act('respond','wait');
  const settled=await state(),at=settled.places[0];
  assert.equal(settled.event,null);assert.equal(settled.turn,initial.turn+1);
  assert.equal(settled.rescues,initial.rescues+1);
  assert.equal(at.floatLamp,true);assert.equal(at.trace,'flood');assert.equal(at.salvage,'flood');
  assert.deepEqual(at.settled,['flood']);assert.deepEqual(at.backlog,[]);
  await act('floatView');await shot('05-lamp',1250);
  await same(settled,'Viewing the lamp is free');
  await p.reload();await enterGame(p);await seat();await same(settled,'The lamp survives reload');
  await act('floatView');await shot('06-revisit',1200);
  await act('warn','flood');await act('floodLine','cast');
  assert.equal((await state()).event.haul,1);
  await act('floodLine','reel');assert.equal((await state()).event.haul,2);
  await shot('07-repeat',4100);await act('respond','wait');
  await same(settled,'Replay ends without any changes to the entire save');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.network,[]);
  assert.equal(digest(),report.sha);report.pass=true;console.log('PASS',report.sha)
 }catch(e){
  report.failure=e.stack;await p.screenshot({path:file('failure.jpg')}).catch(()=>{});throw e
 }finally{
  fs.writeFileSync(file('floodline.json'),JSON.stringify(report,null,2));await b.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
