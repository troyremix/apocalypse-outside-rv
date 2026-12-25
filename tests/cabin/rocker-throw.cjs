// A fresh, offline Chrome context and two in-memory fixtures via the journal.
// The rocker throw is a physical gesture, independent of the passenger heater.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/rocker-throw'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1600,height:900}}),errors=[];
 p.setDefaultTimeout(27000);p.setDefaultNavigationTimeout(120000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const book=p.locator('#book[open]'),dialog=p.locator('#bayEdit[open]'),wrap=p.locator('#rockerThrow');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const snap=async name=>{await wait(300);await p.screenshot({path:path.join(out,name+'.jpg'),quality:96});console.log(name)};
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(1100);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 async function load(data){
  if(!await book.count())await key('b');
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'winter-chair.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1300);
  const saved=await read();
  for(const k of ['teaTray','rocker','rig','warmSeat','sips','bag'])assert.deepEqual(saved[k],data[k],k);
  return saved
 }
 const still=async save=>assert.deepEqual(await read(),save);
 const pressed=async on=>assert.equal(await wrap.getAttribute('aria-pressed'),String(on));
 async function enter(trial=false){
  await key('2');
  if(trial)await act('rigPreview','snowbay');else await act('snowBayGo');
  await book.waitFor({state:'hidden'});await p.locator('#bayAccess').waitFor();
  await p.locator('#seat').filter({hasText:'摇椅'}).waitFor();await wait(600)
 }
 const edit=async()=>{await key('z');await dialog.waitFor();await wait(420)};
 const apply=async()=>{await p.tap('#bayApply');await dialog.waitFor({state:'hidden'});await wait(660)};
 const sit=async()=>{await key('c');await wrap.waitFor();await wait(650);await pressed(false)};
 const silent=async on=>{await key('h');await p.locator('body.silent').waitFor({state:on?'attached':'detached'})};
 const down=async(d=310)=>{await p.mouse.move(800,324);await p.mouse.down();await p.mouse.move(823,324+d,{steps:14});await p.mouse.up();await wait(330)};
 const toggle=async(on,touch=false)=>{
  if(touch)await wrap.tap();else await key('Shift+v');
  await wait(1450);await pressed(on)
 };
 try{
  await p.goto(pathToFileURL(game).href);await ready();await enter(true);
  const first=await read();assert.equal(first.rig.owned,0);
  await edit();await p.tap('#bayWindow');await apply();await sit();
  await toggle(true);await still(first);
  await key('2');await act('rigPreviewExit');
  await p.locator('#loftBtn[aria-pressed="false"]').waitFor({state:'attached'});await wait(660);await still(first);
  console.log('PASS trial throw without a tray, isolated journey');

  const data=structuredClone(first);
  Object.assign(data.rig,{owned:4224,equipped:4224});
  data.rocker=[135,295,0];data.teaTray=0;
  data.warmSeat={style:1,until:0};
  for(const id of ['frame','shutter'])if(!data.gear.includes(id))data.gear.push(id);
  const plain=await load(data);
  await enter();await sit();await snap('seat');await down(351);await silent(true);await wait(1200);
  await snap('arm');await toggle(true);await snap('lap');await key('e');await snap('rock');
  await pressed(true);await toggle(false);await snap('returned');await toggle(true);
  await silent(false);await still(plain);
  await key('c');await wrap.waitFor({state:'hidden'});await wait(900);await sit();await still(plain);
  await toggle(true);await edit();await snap('edit');await p.tap('#bayRotate');await apply();
  await wrap.waitFor();await pressed(false);
  const turned=await read();assert.deepEqual(turned.rocker,[135,295,3]);assert.deepEqual(turned.warmSeat,plain.warmSeat);
  await key('v');await wait(700);assert.equal((await read()).blinds,!turned.blinds);await pressed(false);
  await key('v');await wait(700);assert.equal((await read()).blinds,turned.blinds);
  console.log('PASS bare chair, quiet view, rock, stand, arrangement, ordinary V and passenger style');

  data.teaTray=2;
  const full=await load(data);await enter();await sit();
  await p.setViewportSize({width:390,height:844});await wait(650);
  for(const id of ['rockerThrow','rockerSip','trayToggle','bayAccess']){
   const r=await p.locator('#'+id).boundingBox();
   assert(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=391&&r.y+r.height<=845,id+' outside screen')
  }
  await toggle(true,true);await snap('portrait');await toggle(false,true);await still(full);
  await p.setViewportSize({width:1600,height:900});await wait(520);
  await down(245);await silent(true);await toggle(true);await snap('tea');
  const drinking=p.locator('body.drinking');
  await key('t');await drinking.waitFor({state:'attached',timeout:5000});
  await key('Shift+v');await pressed(true);await wait(305);await snap('sip');
  await drinking.waitFor({state:'detached',timeout:45000});await pressed(true);
  const hot=await read();assert.equal(hot.sips,full.sips+1);
  for(const k of ['warmSeat','teaTray','bag','rocker','day','hour','turn'])assert.deepEqual(hot[k],full[k],k);
  await toggle(false);await still(hot);await silent(false);await toggle(true);
  await p.reload();await ready();await enter();await sit();await still(hot);
  assert.deepEqual(errors,[]);
  console.log('PASS touch, tray, no change during sip, one real sip, fresh lap on reload and no network or runtime errors')
 }catch(e){console.error(errors);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
