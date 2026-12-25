// The only save used here belongs to a fresh offline Playwright context.
// Use only the journal import for fixtures and game controls for each sip.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/rocker-drink'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1600,height:900}}),errors=[];
 p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(120000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 await p.addInitScript(slot=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(window.noSpace&&k===slot)throw new DOMException('Full','QuotaExceededError');
   return set.call(this,k,v)
  }
 },slot);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const quota=flag=>p.evaluate(f=>window.noSpace=f,flag);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const book=p.locator('#book[open]'),dialog=p.locator('#bayEdit[open]'),tray=p.locator('#trayToggle');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const snap=async name=>{await wait(320);await p.screenshot({path:path.join(out,name+'.jpg'),quality:96});console.log(name)};
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(1100);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 async function check(base,changes={}){
  const next=await read(),expected={...base,...changes};
  for(const k of ['drink','sips','blend','drinks','stamp','teaTray','rocker','rig','rigGoal','bag','gear','turn','day','hour','site','log','hunger','spirit','reserve','warmSeat','pierTaken'])
   assert.deepEqual(next[k],expected[k],k);
  return next
 }
 async function load(old){
  if(!await book.count())await key('b');
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'by-the-window.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1300);
  return check(old)
 }
 async function enter(trial=false){
  await key('2');
  if(trial)await act('rigPreview','snowbay');else await act('snowBayGo');
  await book.waitFor({state:'hidden'});await p.locator('#bayAccess').waitFor();
  await p.locator('#seat').filter({hasText:'摇椅'}).waitFor();await wait(600)
 }
 const edit=async()=>{await key('z');await dialog.waitFor();await wait(320)};
 const apply=async()=>{await p.tap('#bayApply');await dialog.waitFor({state:'hidden'});await wait(470)};
 const seated=async()=>{await key('c');await p.locator('#seat').filter({hasText:'起身'}).waitFor();await wait(650)};
 const sip=p.locator('#rockerSip'),drinking=p.locator('body.drinking');
 const toast=re=>p.locator('#toast.live').filter({hasText:re}).waitFor({state:'attached',timeout:4000});
 const silent=async on=>{await key('h');await p.locator('body.silent').waitFor({state:on?'attached':'detached'})};
 const dry=async re=>{
  await key('t');await toast(re);assert.equal(await drinking.count(),0);assert.equal(await p.locator('#cafe[open]').count(),0)
 };
 const drink=async (touch=false,during=null)=>{
  if(touch)await sip.tap();else await key('t');
  await drinking.waitFor({state:'attached',timeout:5000});
  if(during)await during();
  await drinking.waitFor({state:'detached',timeout:45000});
  assert.equal(await p.locator('#cafe[open]').count(),0)
 };
 const desk=async()=>{
  await key('5');await p.locator('#loftBtn[aria-pressed="false"]').waitFor({state:'attached'});await wait(690);
  await seated();assert.match(await p.innerText('#hints'),/窗边书桌/)
 };
 const turn=async()=>{await edit();await p.tap('#bayRotate');await apply();await sip.waitFor()};
 const down=async()=>{await p.mouse.move(800,405);await p.mouse.down();await p.mouse.move(704,585,{steps:12});await p.mouse.up()};
 try{
  await p.goto(pathToFileURL(game).href);await ready();await enter(true);
  const first=await read();assert.equal(first.rig.owned,0);assert.equal(first.sips,0);
  await edit();await p.tap('#bayWindow');await p.tap('#bayTray');await apply();await seated();
  await dry(/试住/);await check(first);
  await key('2');await act('rigPreviewExit');await p.locator('#loftBtn[aria-pressed="false"]').waitFor({state:'attached'});await wait(650);await check(first);
  const saved=structuredClone(first);Object.assign(saved.rig,{owned:4224,equipped:4224});
  saved.rocker=[135,295,0];saved.teaTray=0;
  await load(saved);await enter();await seated();await dry(/茶桌/);await check(saved);
  console.log('PASS preview and plain chair protect the original cup');

  saved.teaTray=2;await load(saved);await enter();await seated();await sip.waitFor();await snap('seat');
  await key('Shift+e');await wait(1050);await check(saved,{teaTray:1});
  await key('t');await sip.waitFor();await wait(330);await check(saved);assert.equal(await drinking.count(),0);
  await quota(true);await dry(/保存失败/);await check(saved);await quota(false);
  await down();await silent(true);await wait(1600);await snap('cup');
  await key('e');await snap('rock');
  await drink(false,async()=>{
   await key('t');await key('Shift+e');await wait(540);await snap('lift')
  });
  assert.equal(await p.locator('body.silent').count(),1);await silent(false);
  const hot=await check(saved,{sips:1,spirit:saved.spirit+4,stamp:saved.turn+1});
  assert.match(await tray.innerText(),/收起/);assert.match(await sip.innerText(),/3\s*口/);
  console.log('PASS unfold without sipping, failed-write rollback, hidden HUD, one sip on repeated T, protected hinge');

  await p.setViewportSize({width:390,height:844});await wait(460);
  const r=await sip.boundingBox();assert(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=391&&r.y+r.height<=845);
  await snap('portrait');await drink(true,async()=>{await wait(520);await snap('touch')});await check(hot,{sips:2});
  await p.setViewportSize({width:1600,height:900});await turn();await snap('side');
  const moved=await check(hot,{sips:2,rocker:[135,295,3]});
  await drink();await check(moved,{sips:3});await desk();await drink();await check(moved,{sips:4});
  await key('t');await toast(/重新倒满/);await wait(1450);await check(moved,{sips:0});
  await drink();await check(moved,{sips:1});
  console.log('PASS touch, chair rotation, last sip and refill at desk without duplicate reward');

  const special=structuredClone(moved);special.blend={base:5,milk:100,sips:0,served:true};special.sips=1;
  await load(special);await enter();await seated();await sip.waitFor();await snap('special');
  await quota(true);await dry(/保存失败/);await quota(false);await check(special);
  await drink();const firstBonus=await check(special,{blend:{...special.blend,sips:1},spirit:special.spirit+4,hunger:special.hunger+4});
  await p.reload();await ready();await check(firstBonus);
  await enter();await seated();await sip.waitFor();await drink();await check(firstBonus,{blend:{...special.blend,sips:2}});
  await desk();await drink();await check(firstBonus,{blend:{...special.blend,sips:3}});
  await enter();await seated();await sip.waitFor();await drink();await check(firstBonus,{blend:{...special.blend,sips:4}});
  await key('t');await toast(/换回/);await check(firstBonus,{blend:null});
  assert.deepEqual(errors,[]);console.log('PASS special reward once, reload, shared cup, return to original tea, no network or runtime errors')
 }catch(e){console.error(errors);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
