// The only save used here belongs to a fresh offline Playwright context.
// Older journeys are imported from memory through the game's own journal.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/rocker-tray'));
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
  for(const k of ['teaTray','rocker','rig','rigGoal','bag','gear','turn','day','hour','site','log','hunger','spirit','reserve','warmSeat','pierTaken'])
   assert.deepEqual(next[k],expected[k],k);
  return next
 }
 async function load(old){
  if(!await book.count())await key('b');
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'before-tray.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1300);
  return check(old,{teaTray:0})
 }
 async function enter(trial=false){
  await key('2');
  if(trial)await act('rigPreview','snowbay');else await act('snowBayGo');
  await book.waitFor({state:'hidden'});await p.locator('#bayAccess').waitFor();
  await p.locator('#seat').filter({hasText:'摇椅'}).waitFor();await wait(600)
 }
 const edit=async()=>{await key('z');await dialog.waitFor();await wait(320)};
 const apply=async()=>{await p.tap('#bayApply');await dialog.waitFor({state:'hidden'});await wait(470)};
 const seated=async()=>{await key('c');await tray.waitFor();await wait(600)};
 const flip=async(touch=false)=>{if(touch)await tray.tap();else await key('Shift+e');await wait(1100)};
 async function resize(width,height,selector){
  await p.setViewportSize({width,height});await wait(470);
  const boxes=await p.locator(selector).evaluateAll(nodes=>nodes.map(n=>{
   const {left,top,right,bottom}=n.getBoundingClientRect();return {id:n.id,left,top,right,bottom}
  }));
  assert(boxes.length);
  for(const b of boxes)assert(b.left>=-1&&b.top>=-1&&b.right<=width+1&&b.bottom<=height+1&&b.right>b.left,b.id+' clips at '+width)
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await enter(true);
  const first=await read();assert.equal(first.teaTray,0);assert.equal(first.rig.owned,0);
  await edit();await p.tap('#bayWindow');await p.tap('#bayTray');await snap('preview');
  await apply();await seated();await flip();assert.match(await tray.innerText(),/展开/);
  await check(first);await key('2');await act('rigPreviewExit');
  await p.locator('#loftBtn[aria-pressed="false"]').waitFor({state:'attached'});await wait(650);await check(first);
  console.log('PASS free preview, temporary purchase and hinge isolated');

  const old=structuredClone(first);delete old.teaTray;
  Object.assign(old.rig,{owned:4224,equipped:4224});old.rocker=[135,295,0];
  old.pierTaken=true;old.bag.steel=1;old.bag.cloth=1;
  const short=await load(old);await enter();await edit();
  assert(await p.isDisabled('#bayTray'));await snap('shortage');await key('Escape');
  await dialog.waitFor({state:'hidden'});await check(short);
  old.bag.steel=2;
  const before=await load(old);await enter();await edit();
  await p.tap('#bayTray');await p.tap('#bayUndo');assert.match(await p.innerText('#bayTray'),/^加装$/);
  await p.tap('#bayTray');await p.tap('#bayRotate');await p.tap('#bayCancel');await check(before);
  await edit();await p.tap('#bayTray');await key('ArrowUp');await snap('cost');
  await quota(true);await p.tap('#bayApply');await p.locator('#bayHint.warn').waitFor();
  await check(before);await snap('rollback');await quota(false);await apply();
  const built=await check(before,{bag:{...before.bag,steel:0,cloth:0},rocker:[135,290,0],teaTray:2});
  console.log('PASS older save, shortage, undo, cancel and failed combined move/purchase retried at exact cost');

  await seated();await snap('seat');
  await p.mouse.move(800,405);await p.mouse.down();await p.mouse.move(704,585,{steps:12});await p.mouse.up();
  await snap('table');await quota(true);await flip();await check(built);assert.match(await tray.innerText(),/收起/);
  await quota(false);await key('h');await p.locator('body.silent').waitFor({state:'attached'});
  await wait(1750);await snap('open');await flip();await check(built,{teaTray:1});await snap('folded');
  await flip();await check(built);await key('e');await wait(170);await snap('rock');
  assert(await p.locator('body.silent').count());await check(built);await key('h');
  await resize(390,844,'#trayToggle,#bayAccess');await flip(true);await check(built,{teaTray:1});await snap('mobile');
  await p.reload();await ready();await check(built,{teaTray:1});
  await p.setViewportSize({width:1600,height:900});await enter();await seated();
  assert.match(await tray.innerText(),/展开/);await flip(true);await check(built);
  console.log('PASS seated failed write, quiet Shift+E, E, touch toggle, persisted fold and no new cost');

  await edit();await resize(390,844,'#bayEdit button');await p.tap('#bayRotate');await key('ArrowRight');await snap('portrait');
  await resize(844,390,'#bayEdit button');await snap('landscape');await apply();
  const moved=await check(built,{rocker:[140,290,3]});
  await p.setViewportSize({width:1600,height:900});await wait(420);await edit();
  await p.tap('#bayFold');await apply();await check(moved,{rocker:null});assert(await tray.isHidden());
  await edit();await p.tap('#baySide');await apply();await check(moved,{rocker:[135,295,3]});
  await seated();assert.match(await tray.innerText(),/收起/);await snap('returned');
  assert.deepEqual(errors,[]);console.log('PASS rotate, move, store and restore without materials, offline and no runtime errors')
 }catch(e){console.error(errors);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
