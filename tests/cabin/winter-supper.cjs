// Tap the actual mug and the actual dish, in a rainy Northport evening.
// The test works offline and imports only its own synthetic trip.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/winter-supper'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--mute-audio','--disable-background-networking']});
 const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080},hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(90000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]'),act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const snap=async name=>{await p.screenshot({path:path.join(out,name+'.jpg'),quality:97});console.log(name)};
 const drinking=p.locator('body.drinking');
 async function check(sips,dish='stew'){
  const s=await read();
  assert.equal(s.site,1);assert(s.wet);assert.equal(s.sips,sips);assert.equal(s.dish,dish);
  return s
 }
 try{
  await p.goto(pathToFileURL(game).href);
  await p.locator('#load.done').waitFor({state:'attached',timeout:80000});
  await wait(1000);if(await p.isVisible('#soundLater'))await p.click('#soundLater');
  await key('2');await act('rig','craft:winterroom');await act('rig','craft:winterseat');
  await act('tab','notes');
  const s=await read();
  Object.assign(s,{site:1,visit:3,hour:20,sunMin:1200,sunRun:false,wet:true,shower:900,quiet:true,skyHold:true,sips:2});
  await p.locator('#savein').setInputFiles({name:'northport.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1350);
  await key('2');await act('winterSeatGo');await book.waitFor({state:'hidden'});await wait(1200);
  await key('j');await act('cook','stew');await book.waitFor({state:'hidden'});
  await wait(1500);const full=await check(2);
  console.log('hour',full.hour,full.sunMin,'wet',full.wet,'site',full.site);
  await p.mouse.move(800,800);await key('h');await wait(3750);await snap('night');
  await key('h');await wait(550);await snap('hud');
  await p.mouse.click(1350,700);await drinking.waitFor({state:'attached'});await wait(385);await snap('hand');
  await drinking.waitFor({state:'detached',timeout:40000});await check(3);
  await p.setViewportSize({width:390,height:844});await wait(3300);await snap('portrait');
  await p.touchscreen.tap(318,500);await drinking.waitFor({state:'attached'});await wait(500);await snap('raised');
  await drinking.waitFor({state:'detached',timeout:40000});await check(4);
  await wait(3300);await snap('empty');
  await p.touchscreen.tap(193,509);await wait(480);const eaten=await check(4,'');
  assert.deepEqual(eaten.bag,full.bag);assert.equal(eaten.turn,full.turn);assert.equal(eaten.hour,full.hour);
  await p.touchscreen.tap(318,500);await wait(1500);await check(0,'');await snap('refill');
  assert.deepEqual(errors,[]);console.log('PASS Northport evening, desktop cup, portrait touch, independent meal and refill, no extra turns or materials')
 }catch(e){await snap('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
