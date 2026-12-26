// Offline Chrome with a fresh profile. Drive the lamp at the real card-table camera.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/reading-lamp'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(90000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const cards='#pc[open].deskScene:not(.deskSky):not(.chargeView)';
 const first=p.locator('#tiles button').first();
 const shot=async name=>{
  await wait(950);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)
 };
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:65000});
  await wait(800);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function play(){
  await key('p');await p.locator('#pc[open]').waitFor();
  if(await p.isVisible('#startGame'))await p.click('#startGame');
  await p.locator(cards).waitFor();await wait(1050)
 }
 async function clean(on){
  await key('h');await p.locator(cards+(on?'.deskClean':':not(.deskClean)')).waitFor()
 }
 async function check(base,low,lights=true){
  const s=await read();
  assert.equal(s.readLow,low,'saved lamp setting');
  assert.equal(s.lights,lights,'whole-cabin switch');
  for(const k of ['bag','gear','day','hour','turn','sips','wins','table'])assert.deepEqual(s[k],base[k],k);
  assert(await p.isVisible(cards),'lamp must not leave the board');
  assert(await first.evaluate(el=>el.classList.contains('open')&&!el.disabled),'first card should stay open')
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await play();
  await first.click();await p.mouse.move(1420,790);
  const start=await read();assert.equal(start.table.up,1);await check(start,false);
  await clean(true);await shot('high');
  await key('Shift+l');await check(start,true);await shot('low');
  await key('l');await check(start,true,false);await shot('off');
  await key('l');await check(start,true);await clean(false);await wait(750);

  // The brass base must respond in the standard 1440 x 810 view with controls visible.
  await p.mouse.click(55,545);await check(start,false);
  await p.mouse.click(55,545);await check(start,true);
  await p.reload();await enterGame(p);await ready();await play();await check(start,true);

  // Advancing to night is an explicit journal action. Compare the lamp against
  // a new baseline only after that action has completed on this temporary trip.
  await key('Escape');await p.locator('#pc[open]').waitFor({state:'hidden'});
  await key('j');await p.click('#book[open] [data-do="linger"][data-ref="night"]');
  await p.locator('#book[open]').waitFor({state:'hidden'});await wait(1100);
  await play();await p.mouse.move(1420,790);
  const night=await read();assert.equal(night.hour,21);assert.deepEqual(night.table,start.table);
  await clean(true);await check(night,true);await shot('night-low');
  await key('Shift+l');await check(night,false);await shot('night-high');
  await key('Shift+l');await check(night,true);
  await key('Escape');await p.click('#guide');await p.click('#quality');await key('Escape');
  assert.equal(await p.evaluate(()=>localStorage.getItem('weather.rover07.atmos.v1.quality')),'fast');
  await play();await clean(true);await check(night,true);await shot('fast-low');
  await key('Shift+l');await check(night,false);await shot('fast-high');
  assert.deepEqual(errors,[]);
  console.log('PASS reading lamp, independent master switch, lamp base, saved setting, cards, day and night.')
 }catch(e){await shot('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
