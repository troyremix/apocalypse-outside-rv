// Offline WebGL smoke + interaction test. The temporary context never sees
// an installed browser profile. Only the normal controls alter game state.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/snow-bay'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3';
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,hasTouch:true,viewport:{width:1600,height:900}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(120000);
 await p.addInitScript(slot=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(window.quota&&k===slot)throw new DOMException('Full','QuotaExceededError');
   return write.call(this,k,v)
  }
 },slot);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms),read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const book=p.locator('#book[open]'),goal=book.locator('.rigGoal'),dialog=p.locator('#bayEdit[open]'),open=p.locator('#bayAccess:visible');
 const btn=(a,x='',root=book)=>root.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first();
 const act=(a,x,root)=>btn(a,x,root).click(),rig=x=>act('rig',x);
 const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(960);if(await p.isVisible('#soundLater'))await p.click('#soundLater')};
 const snap=async n=>{await wait(340);await p.screenshot({path:path.join(out,n+'.jpg'),quality:96});console.log(n)};
 const view=async n=>{await key('h');await p.locator('body.silent').waitFor({state:'attached'});await wait(1800);await snap(n);await key('h')};
 const shop=async()=>{await key('2');await btn('rigPreview','snowbay').or(btn('rig','toggle:snowbay')).first().waitFor()};
 const floor=async up=>{await p.locator('#loftBtn[aria-pressed="'+up+'"]').waitFor({state:'attached'});await wait(550)};
 const bay=async(sit=false)=>{await book.waitFor({state:'hidden'});await floor(true);await open.waitFor();await p.locator('#seat').filter({hasText:sit?'起身':'摇椅'}).waitFor()};
 const enter=async()=>{await act('snowBayGo');await bay()};
 const edit=async()=>{await key('z');await dialog.waitFor();await wait(280)};
 const apply=async()=>{await p.click('#bayApply');await dialog.waitFor({state:'hidden'});await wait(330)};
 const quota=flag=>p.evaluate(flag=>window.quota=flag,flag);
 const same=async(before,fields={})=>{
  const next=await read();
  for(const k of ['bag','gear','rig','rocker','rigGoal','turn','day','hour','hunger','spirit','hull','site','log','diningLayout','deskPose','reserve','warmSeat','catSpot','catRoam'])
   assert.deepEqual(next[k],Object.hasOwn(fields,k)?fields[k]:before[k],k);
  return next
 };
 const resize=async(width,height)=>{
  await p.setViewportSize({width,height});await wait(370);
  const data=await dialog.evaluate(d=>[...d.querySelectorAll('button,#bayPlan,#bayMat')].map(e=>{
   const r=e.getBoundingClientRect();return [e.id,r.left,r.top,r.right,r.bottom,r.width,r.height]
  }));
  for(const [id,x,y,r,b,w,h] of data){
   assert(x>=-1&&y>=-1&&r<=width+1&&b<=height+1,id+' clips at '+width);
   if(id==='bayPlan'||id==='bayMat')assert(w>155&&h>155,id+' too small')
  }
 };
 const touchDrag=async(dx,dz)=>{
  const {x,y,width,height}=await p.locator('#bayMat').boundingBox();
  const from={x:x+width*.637,y:y+height*.549},cdp=await p.context().newCDPSession(p);
  const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
  await touch('touchStart',[from]);
  for(let i=1;i<=8;i++)await touch('touchMove',[{x:from.x+dx*width/3.29*i/8,y:from.y+dz*height/3.068*i/8}]);
  await touch('touchEnd',[]);await cdp.detach()
 };
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await shop();
  const start=await read();
  assert.equal(start.rig.owned,0);assert.equal(start.rocker,null);assert.equal(await btn('rig','buy:snowbay').count(),0);
  await act('rigPreview','snowbay');await bay();await view('empty');
  await key('e');await dialog.waitFor();await p.click('#baySide');await snap('try');
  await apply();await key('e');await bay(true);await key('e');await wait(320);await same(start);
  await key('i');await p.locator('body.touring').waitFor({state:'attached'});await wait(780);await key('Escape');await bay(true);
  await shop();await act('rigPreviewExit');await floor(false);await same(start);
  console.log('PASS temporary layout and seat survive the tour, preview exit returns downstairs with no purchase');
  await act('rigGoal','snowbay');await goal.waitFor();
  assert.match(await goal.innerText(),/先装星空舱/);assert.match(await goal.innerText(),/金属\s*17.*元件\s*10.*织物\s*8.*250\s*路票/);
  await snap('target');
  const empty=await same(start,{rigGoal:'snowbay'});
  assert(await btn('rig','craft:skyloft',goal).isDisabled());
  await act('tab','danger');await act('quiet');await act('tab','start');
  await act('kitRuns','snowbay',goal);
  const target=await read();
  assert.deepEqual(target.bag,{...empty.bag,steel:16,wire:8,cloth:14,energy:58,cash:85});
  await quota(true);await act('rig','craft:skyloft',goal);
  await book.locator('.bookfoot.err').waitFor();await same(target);await snap('cost-failure');await quota(false);
  await act('rig','craft:skyloft',goal);
  const parent=await read();
  assert.deepEqual(parent.bag,{...target.bag,steel:2,wire:0,cloth:8});assert.equal(parent.rig.owned,128);
  await btn('rig','buy:snowbay',goal).dispatchEvent('click',{detail:2});await same(parent);
  await act('rig','buy:snowbay',goal);await btn('snowBayGo').waitFor();
  const built=await read();
  assert.equal(built.rocker,null);assert.equal(built.rig.equipped,4224);assert.equal(built.rig.owned,4224);
  assert.deepEqual(built.bag,{...parent.bag,cash:31});
  await enter();await edit();await p.click('#bayWindow');await key('r');await key('ArrowUp');await key('Escape');await same(built);
  await edit();await p.click('#bayWindow');
  for(let i=0;i<10;i++)await key('ArrowLeft');
  assert.match(await p.innerText('#bayHint'),/通道/);await snap('aisle');
  await key('Control+z');await p.click('#baySide');
  await quota(true);await p.click('#bayApply');await p.locator('#bayHint.warn').waitFor();await same(built);
  await snap('layout-failure');await p.click('#bayCancel');await quota(false);
  await p.locator('#use').filter({hasText:'摆一把'}).waitFor();await edit();await p.click('#baySide');await apply();
  const placed=await same(built,{rocker:[135,295,3]});
  await view('chair');await key('c');await bay(true);await key('e');await wait(470);await snap('rock');await same(placed);
  await key('h');await p.locator('body.silent').waitFor({state:'attached'});await wait(1850);
  await key('e');await wait(420);await snap('quiet');await same(placed);
  assert(await p.locator('body').evaluate(el=>el.classList.contains('silent')));
  await key('c');await bay();await same(placed);await view('side');await key('e');await bay(true);
  console.log('PASS actual craft, purchase, duplicate click, rejected writes, undo, safe lane, seat, hidden controls, stand and chair hit');
  await shop();await rig('toggle:snowbay');await floor(true);await open.waitFor({state:'hidden'});
  assert.match(await book.innerText(),/已拥有 2 \/ 14　·　使用中 1/);
  await rig('toggle:snowbay');await same(placed);await enter();await key('e');await bay(true);
  await shop();await rig('toggle:skyloft');await floor(false);
  assert.match(await book.innerText(),/已拥有 2 \/ 14　·　使用中 0/);
  await btn('rigPreview','snowbay').scrollIntoViewIfNeeded();await snap('stored');
  const folded=await same(placed,{rig:{...placed.rig,equipped:4096}});
  await p.reload();await enterGame(p);await ready();await same(folded);await shop();
  await rig('toggle:skyloft');await same(placed);await key('Escape');await key('5');await floor(true);
  // Turn from the loft entrance to the real threshold and walk both ways.
  await p.mouse.move(195,440);await p.mouse.down();await p.mouse.move(1268,440,{steps:19});await p.mouse.up();
  await snap('passage');await p.keyboard.down('w');await open.waitFor();await wait(520);await p.keyboard.up('w');await wait(300);await snap('entered');
  await p.keyboard.down('s');await open.waitFor({state:'hidden'});await wait(160);await p.keyboard.up('s');await wait(350);
  await same(placed);await shop();await enter();await key('e');await bay(true);
  console.log('PASS child removal while seated, parent storage, active counts, reload, free reinstall and WASD both ways');
  await open.tap();await dialog.waitFor();await resize(390,844);await snap('portrait');await touchDrag(.1,-.20);
  await p.tap('#bayRotate');await resize(844,390);await snap('landscape');await resize(360,740);await p.tap('#bayApply');await wait(490);
  const moved=await same(placed,{rocker:[145,275,2]});
  for(const width of [320,360,390,412]){
   await p.setViewportSize({width,height:740});await wait(250);
   const overlaps=await open.evaluate(el=>{
    const a=el.getBoundingClientRect(),b=document.getElementById('objective').getBoundingClientRect();
    const clip=[...document.querySelectorAll('header nav button')].some(el=>{
     const r=el.getBoundingClientRect();return r.left<0||r.right>innerWidth
    });
    return clip||a.top<b.bottom&&a.left<b.right
   });
   assert(!overlaps,'HUD overlap at '+width);
   if(width===360)await snap('mobile-seat')
  }
  await open.tap();await dialog.waitFor();await p.tap('#bayFold');await p.tap('#bayApply');await bay();
  await same(built);await p.locator('#use').filter({hasText:'摆一把'}).waitFor();await snap('packed');
  await p.setViewportSize({width:1600,height:900});await key('5');await floor(false);await key('y');await p.locator('#toast.live').filter({hasText:'满配参观'}).waitFor();await shop();await enter();
  await view('guest');await edit();await p.click('#bayWindow');await apply();await key('e');await bay(true);await key('y');await p.locator('#toast.live').filter({hasText:'回到了自己的房车'}).waitFor();await floor(false);await same(built);
  assert.deepEqual(errors,[]);
  console.log('PASS touch drag and rotation',moved.rocker,'seat removal, guest layout isolation, offline, no runtime errors')
 }catch(e){console.error(errors);await snap('failure');throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
