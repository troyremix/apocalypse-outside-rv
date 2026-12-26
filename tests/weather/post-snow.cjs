// Exercise the real snow clock and the saved milestone from an offline, fresh trip.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/post-snow'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(90000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const book=p.locator('#book[open]'),pc=p.locator('#pc[open]');
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const trip=({snowTime,weatherWatch,skyHold,...state})=>state;
 const shot=async name=>{
  await p.screenshot({path:path.join(out,'post-'+name+'.jpg'),quality:95});console.log('post-'+name)
 };
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:65000});
  await wait(800);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function snow(ref){
  await key('q');await book.waitFor();
  await book.locator('[data-do="snowstep"][data-ref="'+ref+'"]').click();
  if(await book.isVisible()){
   if(ref==='3')await book.locator('.winterSky [data-do="watch"]').click();
   else await key('Escape');
   await book.waitFor({state:'hidden'})
  }
 }
 async function postView(){
  // P then Q aims directly at the Songling post office. H removes the controls.
  await key('p');await pc.waitFor();await key('q');await key('h');
  await p.locator('#pc[open].byGlass.deskClean').waitFor()
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await snow('3');
  const held=await read();assert.equal(held.snowTime,1318);
  assert(held.skyHold&&held.weatherWatch&&!held.wet&&held.site===0);
  await wait(950);
  if((await p.locator('#seat').textContent()).includes('坐下'))await key('c');
  await wait(2300);await shot('desk');
  await postView();await wait(1250);await shot('before');
  assert.deepEqual(await read(),held,'holding the wind gap must not start the fall');
  await key('Escape');await pc.waitFor({state:'hidden'});
  await snow('hold');
  const live=await read();
  assert.deepEqual(live,{...held,skyHold:false},'resuming should only release the weather clock');
  await postView();
  const mark=await p.waitForFunction(()=>{
   const s=JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'));
   return s.snowTime===1336&&!s.skyHold&&performance.now()
  });
  const origin=await mark.jsonValue();
  // Target the same clock for every shot so screenshot encoding cannot add drift.
  for(const [name,ms] of [['fall',1050],['dust',1500],['after',4100]]){
   await p.waitForFunction(deadline=>performance.now()>=deadline,origin+ms);
   await shot(name);
   const current=await read();assert.equal(current.snowTime,1336);
   assert.deepEqual(trip(current),trip(held),name+' changed the trip')
  }
  assert(await p.evaluate(()=>!document.hidden&&!document.getElementById('stage').getContext('webgl2').isContextLost()));
  // Freeze the actual post-event time before pagehide saves the trip.
  await key('Escape');await pc.waitFor({state:'hidden'});await snow('hold');
  const stopped=await read();assert(stopped.skyHold&&stopped.weatherWatch&&stopped.snowTime>1336);
  assert.deepEqual(trip(stopped),trip(held));
  await p.reload();await enterGame(p);await ready();await wait(1200);
  assert.deepEqual(await read(),stopped,'reload must preserve the paused weather and the entire trip');
  assert.deepEqual(errors,[]);
  console.log('PASS post office snow, hold, natural fall, unchanged supplies and trip time, paused reload.')
 }catch(e){await shot('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
