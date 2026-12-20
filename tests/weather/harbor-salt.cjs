// Start with a flood at a different stop. Resolve both Northport warnings
// through the real handbook and capture the same seated, unobstructed view.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/harbor-salt'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(90000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const book=p.locator('#book[open]'),act=(a,x)=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2')));
 const shot=async name=>{await p.screenshot({path:path.join(out,name+'.jpg'),quality:96});console.log(name)};
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:65000});
  await wait(850);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function visit(){
  await key('b');await act('tab','notes');
  const s=await read();
  Object.assign(s,{site:1,visit:3,hour:9,sunMin:540,sunRun:false,wet:true,shower:1580,quiet:true,skyHold:true});
  Object.assign(s.places[0],{settled:['flood'],trace:'flood',salvage:'flood'});
  s.seen.flood=1;s.rescues=1;
  await p.locator('#savein').setInputFiles({name:'northport.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1200);
  const trip=await read();assert.equal(trip.site,1);
  assert.deepEqual(trip.places[0].settled,['flood']);
  assert.deepEqual(trip.places[1].settled,[]);assert.equal(trip.places[1].trace,'')
 }
 async function inspect(name){
  // Storm presentation tilts the camera towards the fallen mast. Reseat
  // before each capture so the tide gauge stays in the same part of the pane.
  await key('Home');await wait(850);await key('c');
  await p.locator('#seat').filter({hasText:'起身'}).waitFor({state:'attached'});await wait(700);
  const before=await read();
  await key('h');await p.locator('body.silent').waitFor({state:'attached'});await wait(2450);
  await shot(name);await key('h');
  assert.deepEqual(await read(),before,'observation is free')
 }
 async function settle(kind,repeat=false){
  const start=await read();await key('x');await act('warn',kind);await book.waitFor({state:'hidden'});
  await wait(1500);
  const warning=await read();assert.equal(warning.event.kind,kind);
  assert.deepEqual(warning.places[1].settled,start.places[1].settled);
  await key('x');await act('respond','wait');
  await p.locator('#warning:not([hidden])').waitFor({state:'detached'});
  const end=await read();assert.equal(end.event,null);
  if(repeat)assert.deepEqual(end,start,'a replay cannot add another mark or replace the latest trace');
  else{
   assert.equal(end.turn,start.turn+1);assert.equal(end.rescues,start.rescues+1);
   assert.equal(end.aftermath,kind);assert.equal(end.places[1].trace,kind);
   assert.deepEqual(end.places[1].settled,[...start.places[1].settled,kind]);
   assert.deepEqual(end.places[0],start.places[0])
  }
  if(await book.isVisible())await key('Escape');
  await book.waitFor({state:'hidden'});await wait(700)
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await visit();await inspect('before');
  await settle('flood');await inspect('after');
  await settle('storm');await inspect('storm');
  await settle('flood',true);
  const saved=await read();
  assert.deepEqual(saved.places[1].settled,['flood','storm']);assert.equal(saved.places[1].trace,'storm');
  await p.reload();await ready();assert.deepEqual(await read(),saved);
  await inspect('reload');
  await key('p');await p.locator('#pc[open]').waitFor();
  await key('q');await p.locator('#pc[open].byGlass').waitFor();await wait(1400);
  await key('h');await wait(1200);await shot('port');
  await p.setViewportSize({width:390,height:844});await wait(950);await shot('portrait');
  assert.deepEqual(await read(),saved,'looking through the desk window is free');
  assert.deepEqual(errors,[]);
  console.log('PASS Northport local flood record, later storm, replay and reload. Compare the four tide-gauge screenshots.')
 }catch(e){await shot('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
