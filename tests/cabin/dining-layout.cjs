// node tests/cabin/dining-layout.cjs [offline HTML] [screenshot directory]
// Import a synthetic rain-night trip in an isolated, offline Chrome context.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/dining-layout'));
const saveKey='weather.rover07.snowlight.v3';
const home={lamp:[-576,-1156],tray:[-364,-1154]};
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080},hasTouch:true}),errors=[];
 p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(100000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
 const book=p.locator('#book[open]'),panel=p.locator('#dineEdit[open]');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const control=name=>panel.locator('#dine'+name),op=n=>control(n).click(),tap=n=>control(n).tap();
 const snap=async name=>{await wait(450);await p.screenshot({path:path.join(out,name+'.jpg'),quality:96})};
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});
  await wait(850);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function sit(preview=false){
  if(preview)await act('rigPreview','winterseat');else await act('winterSeatGo');
  await book.waitFor({state:'hidden'});
  await p.locator('#loftBtn[aria-pressed="true"]').waitFor({state:'attached'});
  await p.locator('#seat').filter({hasText:'起身'}).waitFor({state:'attached'});await wait(900)
 }
 async function open(){
  await key('z');await panel.waitFor();await wait(450)
 }
 async function close(cancel=false){
  if(cancel)await key('Escape');else await op('Apply');
  await panel.waitFor({state:'hidden'});await wait(850)
 }
 async function check(s,pose){
  const actual=await read();assert.deepEqual(actual.diningLayout,pose,'saved dining layout');
  for(const k of ['bag','rig','turn','hour','day','cooked','dish','boxedDish','sips','hunger','spirit','layout','deskPose'])
   assert.deepEqual(actual[k],s[k],k)
 }
 async function fit(width,height,name){
  await p.setViewportSize({width,height});await snap(name);
  assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'editor overflows horizontally');
  for(const n of ['Lamp','Tray','Switch','Left','Right','Up','Down','Undo','Reset','Apply']){
   const b=await control(n).boundingBox();
   assert(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,n+' clipped in '+name)
  }
 }
 async function view(name){
  await key('h');await p.locator('body.silent').waitFor({state:'attached'});await wait(1100);await snap(name);
  await key('h');await p.locator('body.silent').waitFor({state:'detached'});await wait(500)
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await key('2');await book.waitFor();
  const start=await read();assert.deepEqual(start.diningLayout,home);
  await sit(true);await key('z');await wait(450);
  assert(!await panel.isVisible()&&!await p.isVisible('#arrange[open]'),'editing during trial seating');
  await check(start,home);await key('2');await act('rigPreviewExit');
  await act('rig','craft:winterroom');await act('rig','craft:winterseat');
  // A pre-layout trip should retain its existing desk furniture and start in the original pose.
  await act('tab','notes');const old=await read();delete old.diningLayout;
  Object.assign(old,{site:1,visit:3,hour:20,sunMin:1200,sunRun:false,wet:true,shower:900,quiet:true,skyHold:true,sips:2,lights:true});
  await p.locator('#savein').setInputFiles({name:'dining.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1300);await check(old,home);
  await key('2');await sit();await key('j');await act('cook','stew');await book.waitFor({state:'hidden'});
  await wait(1500);const meal=await read();assert.equal(meal.dish,'stew');await view('before');
  const lamp={...home,lamp:[-566,-1156]},both={...lamp,tray:[-364,-1144]};
  await open();await op('Lamp');await key('ArrowRight');await op('Tray');await key('ArrowDown');
  await check(meal,home);await op('Undo');await close();await check(meal,lamp);
  await open();await op('Tray');await key('ArrowDown');await close(true);await check(meal,lamp);
  await open();await op('Tray');await key('ArrowDown');await op('Reset');await op('Undo');
  await snap('desktop');await close();await check(meal,both);
  console.log('PASS trial, legacy import, staged edits, undo, cancellation, reset undo and confirmation');

  // Refuse a layout write in this temporary profile only. A later unrelated save
  // (stowing the room) must also retain the last committed layout.
  await open();await op('Reset');
  await p.evaluate(k=>{
   const original=Storage.prototype.setItem;
   Storage.prototype.setItem=function(name,value){
    if(name===k){Storage.prototype.setItem=original;throw new DOMException('quota','QuotaExceededError')}
    return original.call(this,name,value)
   }
  },saveKey);
  await op('Apply');await wait(350);await check(meal,both);
  if(await panel.isVisible())await close(true);
  await key('2');await act('rig','toggle:winterroom');
  const stowed=await read();assert.equal(stowed.rig.equipped&1024,0);assert.deepEqual(stowed.diningLayout,both);
  await p.reload();await ready();await check(stowed,both);
  await key('2');await act('rig','toggle:winterroom');await sit();await check(meal,both);
  console.log('PASS failed storage, room stow, reload and reinstallation');

  await open();await fit(844,390,'landscape');await fit(390,844,'portrait');
  // Drag the actual shade through the reserved mat on a 390 px screen.
  const touch=await p.context().newCDPSession(p);
  const finger=(type,x)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:321}]:[]});
  await tap('Reset');await wait(350);await finger('touchStart',59);
  for(const x of [90,140,195,245,295,327])await finger('touchMove',x);
  await finger('touchEnd');await wait(350);
  assert.equal(await control('Switch').innerText(),'换到左侧');
  await tap('Undo');assert(await control('Reset').isDisabled());
  console.log('PASS portrait touch drag across the mat and single-step undo');
  await tap('Tray');await tap('Switch');await tap('Apply');
  await panel.waitFor({state:'hidden'});await wait(950);await check(meal,{...home,tray:[561,-1144]});
  await open();await tap('Reset');await tap('Lamp');await tap('Right');await tap('Undo');await tap('Switch');
  await snap('right');await tap('Apply');await panel.waitFor({state:'hidden'});await wait(1100);
  const right={...home,lamp:[547,-1156]};await check(meal,right);
  await p.setViewportSize({width:1920,height:1080});await wait(2000);await view('after');
  const drinking=p.locator('body.drinking');
  await p.mouse.click(1350,700);await drinking.waitFor({state:'attached'});await p.screenshot({path:path.join(out,'grip.jpg'),quality:96});await drinking.waitFor({state:'detached',timeout:40000});
  const sip=await read();assert.equal(sip.sips,3);assert.equal(sip.dish,'stew');assert.deepEqual(sip.diningLayout,right);
  await p.setViewportSize({width:390,height:844});await wait(2600);await p.touchscreen.tap(193,509);await wait(600);
  const eaten=await read();assert.equal(eaten.dish,'');assert.equal(eaten.sips,3);assert.deepEqual(eaten.diningLayout,right);
  for(const k of ['turn','hour','bag'])assert.deepEqual(eaten[k],meal[k],k);
  await open();await tap('Reset');await close();await check(eaten,home);
  assert.deepEqual(errors,[]);console.log('PASS touch, both side switches, physical cup and dish, reset, no network or console errors')
 }catch(e){await snap('failure').catch(()=>{});console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
