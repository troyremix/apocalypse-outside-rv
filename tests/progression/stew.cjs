// Exercise both entrances to the existing recipe, using only a disposable trip.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/stew'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultNavigationTimeout(90000);p.setDefaultTimeout(18000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]'),shelf=p.locator('#chiller[open]'),tray=p.locator('#chiller[open].preparing');
 const prep=shelf.locator('#stewPrep'),cook=shelf.locator('#stewCook'),back=shelf.locator('#stewBack');
 const act=(a,x)=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:65000});
  await wait(800);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function snap(name){
  await wait(400);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)
 }
 async function loadTrip(s){
  await key('b');await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'pantry.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1050)
 }
 async function open(){
  await key('9');await prep.waitFor();await wait(1100)
 }
 async function pull(){
  await prep.click();await tray.waitFor();await cook.waitFor();await wait(650)
 }
 async function blocked(reason){
  const start=await read();
  await open();await pull();assert(await cook.isDisabled(),'cooking must be unavailable');
  const hint=shelf.locator('#stewHint');await hint.waitFor();assert.match(await hint.innerText(),reason);
  await back.click();
  await shelf.locator('#coolExit').click();await shelf.waitFor({state:'hidden'});
  assert.deepEqual(await read(),start,'blocked preparation must not change the trip')
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();
  await key('b');await book.waitFor();await key('Escape');await book.waitFor({state:'hidden'});
  const start=await read();assert.equal(start.dish,'');
  await open();await pull();assert(await cook.isEnabled());await snap('tray');
  assert.deepEqual(await read(),start,'merely pulling ingredients must be free');
  await back.click();await tray.waitFor({state:'hidden'});await prep.waitFor();
  assert.deepEqual(await read(),start,'returning ingredients must be free');
  await p.setViewportSize({width:390,height:844});await wait(400);
  await pull();await snap('portrait');
  for(const control of [cook,back]){
   const box=await control.boundingBox();
   assert(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=391&&box.y+box.height<=845,'portrait action clipped')
  }
  await cook.click();await shelf.waitFor({state:'hidden'});await wait(1500);
  const served=await read();
  assert.equal(served.dish,'stew');assert.equal(served.cooked,start.cooked+1);
  assert.equal(served.hour,start.hour+1);assert.equal(served.turn,start.turn+1);assert.equal(served.day,start.day);
  assert.deepEqual(served.bag,{...start.bag,food:start.bag.food-2,water:start.bag.water-1});
  await p.setViewportSize({width:1440,height:810});await wait(600);await key('h');await snap('served');await key('h');
  await p.reload();await ready();
  assert.deepEqual(await read(),served,'a served meal must survive reload without double payment');
  await blocked(/山野炖汤.*吃完/);
  await loadTrip({...start,bag:{...start.bag,food:1}});await blocked(/缺.*1.*食材/);
  await loadTrip({...start,bag:{...start.bag,water:0}});await blocked(/缺.*1.*净水/);
  await loadTrip(start);await key('j');await act('cook','stew');await book.waitFor({state:'hidden'});
  const journal=await read();
  for(const k of ['dish','cooked','day','hour','turn','bag','hunger','spirit'])assert.deepEqual(journal[k],served[k],k);
  assert.deepEqual(errors,[]);
  console.log('PASS stew tray, cancellation, portrait, recipe cost, served meal, reload, blocked states and journal parity.')
 }catch(e){await snap('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
