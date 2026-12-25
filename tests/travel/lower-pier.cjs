// Isolated offline journey. The second route starts from a journal import
// of the first trip just before the recovery, minus the new save field.
'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/lower-pier'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-background-networking','--no-first-run']});
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1600,height:900}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(23000);p.setDefaultNavigationTimeout(100000);
 await p.addInitScript(k=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(name,v){
   if(name===k&&window.failSave)throw new DOMException('Full','QuotaExceededError');
   return write.call(this,name,v)
  }
 },slot);
 const quota=on=>p.evaluate(on=>window.failSave=on,on);
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const book=p.locator('#book[open]'),air=p.locator('#aerial'),target=p.locator('#airQuest');
 const button=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first();
 const act=(a,x)=>button(a,x).click(),tab=x=>act('tab',x);
 const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:90000});await wait(1100);if(await p.isVisible('#soundLater'))await p.click('#soundLater')};
 const snap=async name=>{await wait(280);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95});console.log(name)};
 const tide=async x=>{
  await act('pierFlight',x);await air.waitFor();await wait(470);
  assert.match(await p.innerText('#airName'),/下层栈桥/);
  assert.match(await p.innerText('#airInfo'),x==='ebb'?/低潮/:/半潮/);
  assert(await p.isHidden('#airMap'))
 };
 const home=async()=>{await air.waitFor({state:'hidden'});await p.locator('#hud').waitFor();await wait(460)};
 const resize=async(width,height)=>{
  await p.setViewportSize({width,height});await wait(460);
  for(const id of ['airHome','airView','airHere','airQuest']){
   const r=await p.locator('#'+id).boundingBox();
   assert(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1,id+' out of bounds')
  }
 };
 const check=async(base,claimed=false)=>{
  const now=await state();
  const bag=base.bag;
  assert.equal(now.pierTaken,claimed);
  assert.deepEqual(now.bag,claimed?{...bag,steel:bag.steel+3,wire:bag.wire+2,cloth:bag.cloth+2,energy:bag.energy-6}:bag);
  for(const [k,n] of Object.entries({hour:2,haul:1,turn:1,hunger:-5,spirit:-6}))
   assert.equal(now[k],base[k]+(claimed?n:0),k);
  for(const k of ['places','cove','rig','site','day','legs','works'])assert.deepEqual(now[k],base[k],k)
 };
 try{
  await p.goto(pathToFileURL(game).href);await ready();
  await key('q');await book.waitFor();assert.equal(await button('pierFlight','ebb').count(),0);
  await tab('danger');await act('quiet');await tab('map');await act('go','1');
  await p.locator('#runSkip').waitFor();await wait(2000);await key('Escape');
  await p.locator('#runSkip').waitFor({state:'hidden'});await wait(1700);
  const initial=await state();assert(initial.quiet&&initial.site===1&&!initial.pierTaken);
  await key('q');await button('pierFlight','ebb').scrollIntoViewIfNeeded();await snap('route');
  await tide('ebb');await snap('ebb');await key('v');await p.locator('#aerial.scenic').waitFor();
  await snap('bridge');await key('v');
  await p.keyboard.down('w');await wait(2050);await p.keyboard.up('w');await snap('approach');
  await target.click();await target.filter({hasText:'吊运中'}).waitFor();
  await key('Escape');await home();await check(initial);
  console.log('PASS low tide, manual control, view toggle and incomplete lift cancelled at zero cost');

  await key('b');await tab('map');await tide('half');await snap('half');
  await resize(390,844);await snap('portrait');await p.tap('#airView');await p.locator('#aerial.scenic').waitFor();
  await p.tap('#airView');await resize(844,390);await snap('landscape');await target.tap();
  await target.filter({hasText:'已入舱'}).waitFor();await home();await check(initial,true);
  await p.setViewportSize({width:1600,height:900});await p.reload();await ready();await check(initial,true);
  await key('q');await button('pierFlight','ebb').waitFor();assert.equal(await button('pierQuote').count(),0);
  await tide('ebb');assert(await target.isHidden());await snap('revisit');
  await p.click('#airHome');await home();await check(initial,true);
  console.log('PASS half tide, touch recovery and auto return, reload, no duplicate in the other tide');

  await key('g');await air.waitFor();await target.waitFor();
  assert(await p.isVisible('#airMap'));assert.match(await target.innerText(),/密封箱/);
  await snap('regular');await key('Escape');await home();await check(initial,true);
  console.log('PASS restored original drone map, landmark cargo and free return');

  const old={...initial};delete old.pierTaken;
  await key('b');await tab('notes');
  await p.locator('#savein').setInputFiles({name:'older.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1300);await check(initial);
  await key('q');await act('pierQuote');await snap('confirmation');await act('pierCancel');await check(initial);
  await act('pierQuote');await quota(true);await act('pierRecover','auto');
  await book.locator('.bookfoot.err').waitFor();await snap('quota');await check(initial);
  await quota(false);await act('pierQuote');
  const accept=button('pierRecover','auto');
  await accept.dispatchEvent('click',{detail:2});await check(initial);await accept.click();await check(initial,true);
  await button('pierFlight','half').scrollIntoViewIfNeeded();await snap('delivered');
  assert.equal(await button('pierQuote').count(),0);await tide('half');assert(await target.isHidden());
  await key('Escape');await home();await p.reload();await ready();await check(initial,true);
  console.log('PASS older import, cancel, quota failure, second-click guard, automatic recovery and empty revisit');
  assert.deepEqual(errors,[]);console.log('PASS no page errors or outbound requests')
 }catch(error){await snap('failure').catch(()=>{});console.error(errors);throw error}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
