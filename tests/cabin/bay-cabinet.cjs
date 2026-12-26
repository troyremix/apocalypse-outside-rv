// Exercise the real editor, journal and localStorage from a temporary offline Chrome profile.
// All old saves are synthetic. No browser installation data is imported.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const journey=require('../helpers/journey-import.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/bay-cabinet'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1600,height:900}}),errors=[];
 p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(120000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 await p.addInitScript(keys=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(window.noSpace&&keys.includes(k))throw new DOMException('Full','QuotaExceededError');
   return set.call(this,k,v)
  }
 },journey.keys);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),tap=id=>p.tap('#bay'+id);
 const quota=f=>p.evaluate(v=>window.noSpace=v,f),read=()=>journey.read(p);
 const book=p.locator('#book[open]'),dialog=p.locator('#bayEdit[open]'),access=p.locator('#bayAccess');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const snap=async name=>{await wait(300);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95})};
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(1000);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 async function check(base,changes={}){
  const next=await read(),expected={...base,...changes};
  for(const k of ['bayCabinet','teaTray','rocker','rig','bag','gear','rigGoal','turn','day','hour','site','log','hunger','spirit','reserve','warmSeat','pierTaken'])
   assert.deepEqual(next[k],expected[k],k);
  return next
 }
 async function importFile(old,invalid=false){
  if(!await book.count())await key('b');
  await act('tab','notes');
  if(!invalid)return journey.importRoad(p,old,'before-cabinet.json');
  await journey.open(p);await p.setInputFiles('#tripFile',journey.fixture(old,'overlapping.json'));
  await p.locator('#tripStatus').filter({hasText:'无法读取'}).waitFor();assert(await p.isHidden('#tripConfirm'));
 }
 async function load(old){
  await importFile(old);
  return check(old,{bayCabinet:null})
 }
 async function enter(trial=false){
  if(!await book.count())await key('2');
  if(trial)await act('rigPreview','snowbay');else await act('snowBayGo');
  await book.waitFor({state:'hidden'});await access.waitFor();
  await p.locator('#seat').filter({hasText:'摇椅'}).waitFor();await wait(600)
 }
 const edit=async()=>{await key('z');await dialog.waitFor();await wait(250)};
 const apply=async()=>{await tap('Apply');await dialog.waitFor({state:'hidden'});await wait(460)};
 const select=async()=>{
  await tap('Cabinet');assert.equal(await p.getAttribute('#bayCabinet','aria-pressed'),'true')
 };
 async function trial(base){
  await enter(true);await edit();await select();
  assert(await p.isDisabled('#bayFold'));await tap('Window');await apply();await check(base);
  await edit();await select();assert(await p.isEnabled('#bayFold'));await snap('trial-'+base.rig.owned);
  await tap('Cancel');await key('2');await act('rigPreviewExit');await access.waitFor({state:'hidden'});await wait(500);
  await check(base)
 }
 async function resize(width,height){
  await p.setViewportSize({width,height});await wait(400);
  const boxes=await dialog.locator('button:visible,#bayPrice,#bayPlan').evaluateAll(nodes=>nodes.map(n=>{
   const {left,top,right,bottom}=n.getBoundingClientRect();return {id:n.id,left,top,right,bottom}
  }));
  for(const b of boxes)assert(b.left>=-1&&b.top>=-1&&b.right<=width+1&&b.bottom<=height+1&&b.right>b.left,b.id+' clips at '+width)
 }
 async function dragToCentre([x,z]){
  const r=await p.locator('#bayMat').boundingBox(),cdp=await p.context().newCDPSession(p);
  const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
  const at=f=>({x:r.x+r.width*(.5+(x-90+(140-x)*f)/329),y:r.y+r.height*(.5+(z-280)*(1-f)/306.8)});
  await touch('touchStart',[at(0)]);await wait(90);
  const after=await p.locator('#bayMat').boundingBox();
  if(Math.abs(r.height-after.height)>1)console.log('Floor size changed while grabbing cabinet',r,after);
  for(let i=1;i<=10;i++)await touch('touchMove',[at(i/10)]);
  await touch('touchEnd',[]);await cdp.detach()
 }
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await key('2');await book.waitFor();
  const start=await read();assert.equal(start.rig.owned,0);assert.equal(start.bayCabinet,null);
  await trial(start);
  const old=structuredClone(start);delete old.bayCabinet;
  Object.assign(old.rig,{owned:128,equipped:128});old.pierTaken=true;
  await trial(await load(old));
  console.log('PASS isolated trial with no expansion and loft only, pre-cabinet save');

  Object.assign(old.rig,{owned:4224,equipped:4224});old.rocker=[135,295,3];
  Object.assign(old.bag,{steel:1,wire:0,cloth:1});
  const poor=await load(old);await enter();await edit();await select();await tap('Window');
  assert(await p.isEnabled('#bayFold'));assert(await p.isDisabled('#bayApply'));
  const price=await p.innerText('#bayPrice');
  assert.match(price,/金属差\s*1/);assert.match(price,/元件差\s*1/);
  await resize(320,740);await snap('portrait-short');
  await resize(844,390);await snap('landscape-short');await resize(1600,900);
  await tap('Chair');assert(await p.isDisabled('#bayApply'));
  await key('Escape');await dialog.waitFor({state:'hidden'});await check(poor);

  Object.assign(old.bag,{steel:3,wire:1});
  const short=await load(old);await enter();await edit();await tap('Tray');await select();await tap('Window');
  assert(await p.isDisabled('#bayApply'));assert.match(await p.innerText('#bayPrice'),/金属差\s*1/);
  await tap('Undo');assert(await p.isDisabled('#bayFold'));assert(await p.isEnabled('#bayApply'));
  await tap('Window');await tap('Cancel');await check(short);
  console.log('PASS no-material preview, combined shortage, undo across items and cancel');

  old.bag.steel=4;
  const before=await load(old);await enter();await edit();await tap('Tray');await select();await tap('Window');
  const total=await p.innerText('#bayPrice');
  assert.match(total,/金属\s*4/);assert.match(total,/元件\s*1/);assert.match(total,/织物\s*1/);
  await key('ArrowRight');await snap('combined');
  await quota(true);await tap('Apply');await p.locator('#bayHint.warn').waitFor();
  assert.match(await p.innerText('#bayHint'),/保存失败/);await check(before);await snap('rollback');
  await quota(false);await apply();
  const built=await check(before,{bag:{...before.bag,steel:0,cloth:0,wire:0},teaTray:2,bayCabinet:[130,190,3]});
  await snap('placed');await key('c');await p.locator('#trayToggle').waitFor();await wait(550);
  await key('Shift+e');await wait(1050);await check(built,{teaTray:1});
  await key('Shift+e');await wait(1050);await check(built);await key('c');
  await p.locator('#seat').filter({hasText:'摇椅'}).waitFor();await wait(550);
  console.log('PASS failed save retry charges once for both, keyboard movement and independent tray in use');

  await edit();await select();await tap('Fold');await apply();
  const stored=await check(built,{bayCabinet:[]});
  await p.reload();await enterGame(p);await ready();await check(stored);await enter();await edit();await select();await tap('Side');
  await resize(390,844);await snap('portrait-restored');await apply();await p.setViewportSize({width:1600,height:900});
  const pos=(await read()).bayCabinet;assert.equal(pos.length,3);assert(pos[1]>300);
  const placed=await check(built,{bayCabinet:pos});
  await edit();await tap('Fold');await apply();await check(placed,{rocker:null});
  await edit();await dragToCentre(pos);assert.equal(await p.getAttribute('#bayCabinet','aria-pressed'),'true');
  for(const dir of ['朝舱门','朝右窗','朝大窗','朝左窗']){
   await key('r');assert((await p.innerText('#bayDetails')).includes(dir),dir)
  }
  await tap('Chair');await tap('Side');await p.locator('#bayHint.warn').waitFor();await snap('blocked');
  await apply();await check(placed,{rocker:null,bayCabinet:[140,280,3]},true);
  await edit();await select();await tap('Fold');await tap('Chair');await tap('Side');
  await select();await tap('Side');await apply();await check(placed);
  console.log('PASS touch drag onto empty floor, four directions and blocked chair placement');
  await key('2');await act('rig','toggle:snowbay');await access.waitFor({state:'hidden'});
  await check(placed,{rig:{...placed.rig,equipped:128}});
  await act('rig','toggle:snowbay');await check(placed);
  await act('rig','toggle:skyloft');await p.locator('#loftBtn[aria-pressed="false"]').waitFor({state:'attached'});
  const detached=await check(placed,{rig:{...placed.rig,equipped:4096}});
  await p.reload();await enterGame(p);await ready();await check(detached);await key('2');await act('rig','toggle:skyloft');
  await check(placed);await enter();await edit();await select();assert(await p.isEnabled('#bayFold'));
  await snap('reinstalled');await tap('Cancel');await check(placed);
  await importFile({...placed,bayCabinet:[140,280,3]});
  await check(placed);
  assert.deepEqual(errors,[]);console.log('PASS storage, free redeployment, child and parent reinstall, reload, overlapping import rejected and offline WebGL',pos)
 }catch(e){console.error(errors);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
