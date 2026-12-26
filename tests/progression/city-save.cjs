// Exercise the temporary city skies through the offline UI, without editing the save.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const journey=require('../helpers/journey-import.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/city-save'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(80000);
 const key=k=>p.keyboard.press(k),read=()=>journey.read(p);
 const snap=name=>p.screenshot({path:path.join(out,name+'.jpg'),quality:92});
 const book=p.locator('#book[open]'),plan=book.locator('.dayPlan');
 const button=(act,x='')=>book.locator('button[data-do="'+act+'"][data-ref="'+x+'"]').first();
 const city=on=>p.locator('#cyberBtn[aria-pressed="'+on+'"]').waitFor({state:'attached'});
 const close=async()=>{if(await book.isVisible())await key('b');await book.waitFor({state:'hidden'})};
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await p.waitForTimeout(850);await city(false)
 }
 async function sky(i){
  await key('q');await button('cyberMode',i).click();await close();
  await city(true);await key('q');
  await book.locator('button.main[data-do="cyberMode"][data-ref="'+i+'"]').waitFor();
  await close()
 }
 async function today(hour){
  if(!await book.isVisible())await key('b');
  const stamp=await plan.locator('.dayStamp').innerText();
  assert(stamp.includes(String(hour).padStart(2,'0')+':00'),stamp)
 }
 let original;
 function check(s,day,hour,turn,lights,marked=false){
  assert.deepEqual([s.day,s.hour,s.turn,s.lights,s.places[0].marked],[day,hour,turn,lights,marked]);
  assert.deepEqual(s.agenda,{...original.agenda,day});
  for(const k of ['site','wet','shower','snowTime','skyHold','weatherWatch','sunRun','sunMin','blinds'])
   assert.equal(s[k],original[k],k)
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await today(8);
  original=await read();await close();
  const lit=original.lights;
  await key('7');await city(true);await key('l');check(await read(),1,8,0,!lit);
  await sky(0);await sky(2);await key('l');check(await read(),1,8,0,lit);
  await sky(1);await key('l');check(await read(),1,8,0,!lit);
  await today(8);await snap('city-morning');
  await button('tab','notes').click();
  const [file]=await Promise.all([p.waitForEvent('download'),button('export').click()]);
  check(JSON.parse(fs.readFileSync(await file.path(),'utf8')),1,8,0,!lit);
  await close();await city(true);
  await p.reload();await enterGame(p);await ready();await today(8);check(await read(),1,8,0,!lit);await close();

  // Real progress must survive the city, including a different exit hour from the entry hour.
  await key('7');await city(true);await sky(2);await today(8);
  await button('dayView','route').click();await button('mark').click();check(await read(),1,8,0,!lit,true);
  await button('dayStep',4).click();await button('until',22).click();
  await today(22);check(await read(),1,22,1,!lit,true);
  await button('linger','day').click();await book.waitFor({state:'hidden'});await p.waitForTimeout(900);
  await today(8);check(await read(),2,8,2,!lit,true);
  await button('dayStep',1).click();await button('until',10).click();
  await today(10);check(await read(),2,10,3,!lit,true);await close();
  await city(true);await key('7');await city(false);
  await key('l');await today(10);check(await read(),2,10,3,lit,true);
  await snap('return-day2');

  // Exercise non-default settings too. The city opens a view through closed
  // shutters without consuming the held snow front or changing the real blinds.
  await button('tab','explore').click();
  await book.locator('.tripCard').filter({hasText:'加固房车'}).click();
  for(const [a,x] of [['install','shutter'],['build','frame'],['stock','steel'],['build','shutter']])
   await button(a,x).click();
  await button('tab','window').click();await button('snowstep',2).click();
  await close();await key('v');
  const held=await read();
  assert(held.blinds&&held.skyHold&&held.weatherWatch&&held.snowTime>0);
  await key('7');await city(true);await sky(1);
  await p.waitForTimeout(1800);await snap('rain-through-shutters');
  await key('r');assert.match(await p.locator('#weather').innerText(),/寒夜海堤/);
  await key('v');await key('v');await key('l');
  assert.deepEqual(await read(),{...held,lights:!held.lights});
  await key('7');await city(false);await key('l');
  assert.deepEqual(await read(),held);

  // Importing a journey while viewing must not restore anything from day two.
  await key('7');await city(true);await key('b');await button('tab','notes').click();
  await journey.importRoad(p,fs.readFileSync(await file.path()),'morning.json');await city(false);
  await p.waitForTimeout(1300);await today(8);check(await read(),1,8,0,!lit);
  // Reproduce the original defect without a manual save between entering and refreshing.
  await close();await key('7');await city(true);await p.reload();await enterGame(p);await ready();
  await today(8);check(await read(),1,8,0,!lit);
  assert.deepEqual(errors,[]);
  console.log('PASS city skies, light saves, export, reload, daily progress, shutters, snow, exit and import')
 }catch(e){await snap('failure').catch(()=>{});throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
