'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/departure'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3';
const digest=createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const summary=s=>({site:s.site,day:s.day,hour:s.hour,fuel:s.bag.fuel,legs:s.legs,turn:s.turn,
 layout:s.craftSide,owned:s.rig.owned,equipped:s.rig.equipped,travel:s.travel});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const context=await browser.newContext({offline:true,viewport:{width:1600,height:900}});
 const p=await context.newPage();
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/shader|context lost|INVALID_/i.test(m.text()))errors.push(m.text().slice(0,500))});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.setDefaultNavigationTimeout(120000);p.setDefaultTimeout(18000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const book=p.locator('#book[open]'),bench=p.locator('#use').filter({hasText:'工作台'}),layout=p.locator('#craftLayout');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const state=()=>p.evaluate(slot=>JSON.parse(localStorage.getItem(slot)),slot);
 const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:99000});await wait(1050);if(await p.isVisible('#soundLater'))await p.click('#soundLater')};
 async function enter(){
  await key('2');await book.waitFor();await book.locator('[data-do="craftBayGo"]').first().click();
  await layout.waitFor();await bench.waitFor();await wait(750);
  await key('z');await p.locator('#craftEdit[open]').waitFor();
  assert.match((await p.locator('#craftOrder').innerText()).replace(/\s/g,''),/左材料柜.*右工作台/);
  await p.locator('#craftCancel').click();await wait(480);
  await key('e');await book.waitFor();await book.locator('[data-do="cat"][data-ref="工坊"].chosen').waitFor();
  await key('Escape');await book.waitFor({state:'hidden'});await wait(420)
 }
 try{
  console.log('file',file,digest,browser.version());
  await p.goto(pathToFileURL(file).href);await ready();await key('b');await book.waitFor();
  const q=await state();assert.equal(q.rig.owned,0);assert.equal(q.site,0);
  Object.assign(q.rig,{owned:8320,equipped:8320});Object.assign(q,{craftSide:1,quiet:true,express:false,deck:true,expanded:true,crop:1,
    gear:['bench','garden','charger'],charging:true,battery:20,grow:1,hour:21});
  q.bag.fuel=5;
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'two-cabins.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(q))});
  await act('replace','read');await book.waitFor({state:'hidden'});await p.locator('#matte:not(.black)').waitFor({state:'attached'});await wait(1200);
  const before=await state();assert.deepEqual(summary(before),summary(q));
  await enter();assert.deepEqual(summary(await state()),summary(before));
  console.log('PASS swapped layout, E opens craft desk');
  const capture=name=>p.screenshot({path:path.join(out,name+'.jpg'),quality:93});
  const map=async()=>{await key('b');await book.waitFor();await act('tab','map')};
  const exportTrip=async()=>{
   await act('tab','notes');
   const [download]=await Promise.all([p.waitForEvent('download'),act('export')]);
   return JSON.parse(fs.readFileSync(await download.path(),'utf8'))
  };
  const quota=value=>p.evaluate(v=>window.blockWrites=v,value);
  await p.evaluate(k=>{
   const write=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,val){
    if(key===k&&window.blockWrites)throw new DOMException('Full','QuotaExceededError');
    return write.call(this,key,val)
   }
  },slot);
  async function reject(a,x,base){
   await quota(true);await act(a,x);
   await book.locator('.bookfoot.err').filter({hasText:'仍在原地'}).waitFor();
   assert(!await p.isVisible('#runPanel')&&!await p.isVisible('#crossing'));
   await capture('rejected-'+a);assert.deepEqual(await state(),base);
   // Rain animation advances at 10 ticks per real second, even in a menu.
   const snapshot=await exportTrip();
   if(base.wet&&!base.skyHold){
    assert((snapshot.shower-base.shower+1800)%1800<400,'rain cycle reset');
    assert.deepEqual(snapshot,{...base,shower:snapshot.shower})
   }else assert.deepEqual(snapshot,base,'in-memory journey changed despite rejected write');
   await quota(false)
  }
  const once=async(base,hours,fuel,site,detour)=>{
   const next=await state();
   assert.equal(next.day*24+next.hour,base.day*24+base.hour+hours);
   assert.equal(next.turn,base.turn+1);assert.equal(next.legs,base.legs+1);
   assert.equal(next.site,site);assert.equal(next.detour,detour);
   assert.equal(next.agenda.site,site);assert.equal(next.agenda.day,next.day);assert.equal(next.agenda.detour,detour);
   assert.equal(next.bag.fuel,base.bag.fuel-fuel);assert.equal(next.travel,false);
   assert.equal(next.crop,Math.min(4,base.crop+1));assert.equal(next.grow,Math.min(3,base.grow+1));
   assert.equal(next.battery,Math.min(100,base.battery+35));
   for(const k of ['rig','craftSide','deck','expanded','gear'])assert.deepEqual(next[k],base[k],k);
   return next
  };
  await map();await reject('go',1,before);await act('tab','map');await act('go',1);
  await p.locator('#runPanel:visible').waitFor();await wait(800);assert(!await layout.isVisible());
  const first=await once(before,4,2,1,0);await capture('on-road');await p.locator('#runSkip').click();
  await p.locator('#runPanel[hidden]').waitFor({state:'attached'});await wait(1100);
  assert.deepEqual(await state(),first);await enter();
  console.log('PASS no departure after quota failure, midnight retry, one charge and growth, re-entry');
  await key('o');await book.waitFor();await reject('layby',3,first);await key('Escape');
  const stop=async(base,n,h,f,region)=>{
   await key('o');await book.waitFor();await act('layby',n);
   await p.locator('#crossing:visible').waitFor();const next=await once(base,h,f,region,n);
   await p.locator('#crossing[hidden]').waitFor({state:'attached'});await wait(400);assert.deepEqual(await state(),next);
   return next
  };
  const near=await stop(first,3,1,1,1),far=await stop(near,2,4,2,2);
  assert.equal(far.bag.fuel,0);const home=await stop(far,0,1,0,2);
  await p.reload();await ready();assert.deepEqual(await state(),home);await enter();
  console.log('PASS stop rejected, same region, across regions, empty-tank return, reload and layout');
  // A separate page saves a valid, newer revision before this page departs.
  await map();await act('tab','notes');
  const full={...home,bag:{...home.bag,fuel:10}};
  await p.locator('#savein').setInputFiles({name:'filled.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(full))});
  await act('replace','read');await book.waitFor({state:'hidden'});
  await p.locator('#matte:not(.black)').waitFor({state:'attached'});await wait(1200);
  await map();const current=await state(),other=await context.newPage();
  await other.goto(pathToFileURL(file).href,{timeout:100000});
  const updated={...current,bag:{...current.bag,fuel:8}};
  await other.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[slot,updated]);
  await book.locator('.bookfoot.err').filter({hasText:'其他页面'}).waitFor();
  await act('go',0);
  await book.locator('.bookfoot.err').filter({hasText:'仍在原地'}).waitFor();
  assert(!await p.isVisible('#runPanel')&&!await p.isVisible('#crossing'));
  assert.deepEqual(await state(),updated);assert.deepEqual(await exportTrip(),current);
  assert.deepEqual(errors,[]);console.log('PASS two-tab conflict preserves both journeys')
 }catch(err){
  await p.screenshot({path:path.join(out,'failure.jpg')}).catch(()=>{});console.error(err.stack,errors);process.exitCode=1
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
