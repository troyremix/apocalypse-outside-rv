// Build and enter the craft bay using the shipping controls in a disposable offline profile.
// All old saves are synthetic. No browser installation data is imported.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/craft-bay'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1600,height:900}}),errors=[];
 p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(120000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{
  if(m.type()==='error')errors.push(m.text().slice(0,420));
  if(m.type()==='warning'&&/shader|context lost|INVALID_/i.test(m.text()))console.warn(m.text().slice(0,420))
 });
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 await p.addInitScript(slot=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(window.noSpace&&k===slot)throw new DOMException('Full','QuotaExceededError');
   return set.call(this,k,v)
  }
 },slot);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const quota=f=>p.evaluate(v=>window.noSpace=v,f),read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const book=p.locator('#book[open]'),dialog=p.locator('#craftEdit[open]'),access=p.locator('#craftLayout');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const snap=async name=>{await wait(300);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95})};
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(1000);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 async function check(base,changes={}){
  const next=await read(),expected={...base,...changes};
  for(const k of ['craftSide','bayCabinet','teaTray','rocker','rig','bag','gear','rigGoal','turn','day','hour','site','log','hunger','spirit','reserve','warmSeat','pierTaken','cooked','dish','boxedDish','agenda','works','drinks','grow','battery'])
   assert.deepEqual(next[k],expected[k],k);
  return next
 }
 async function installation(base,changes,name){
  const {log}=await read();
  assert.match(log[0],name);assert.deepEqual(log.slice(1),base.log);
  return check(base,{...changes,log})
 }
 const target=book.locator('.rigGoal'),use=p.locator('#use').filter({hasText:'工作台'});
 const go=book.locator('[data-do="craftBayGo"]').first(),bench=book.locator('[data-do="build"][data-ref="bench"]');
 const floor=async up=>{await p.locator('#loftBtn[aria-pressed="'+up+'"]').waitFor({state:'attached'});await wait(600)};
 const shop=async()=>{await key('2');await book.waitFor()};
 const rig=id=>act('rig',id);
 const count=async(owned,active)=>assert.match((await book.innerText()).replace(/\s+/g,''),new RegExp('已拥有'+owned+'/14·使用中'+active));
 async function load(fixture){
  if(!await book.count())await key('b');
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'pre-workshop.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await act('replace','read');await book.waitFor({state:'hidden'});
  // Full 13-part fixtures can spend more than a second compiling materials.
  await p.locator('#matte:not(.black)').waitFor({state:'attached'});
  // Wait for the game's own post-teleport timer and two rendered frames,
  // even if the first frame blocks the browser thread compiling shaders.
  await p.evaluate(()=>new Promise(done=>setTimeout(()=>
   requestAnimationFrame(()=>requestAnimationFrame(()=>done())),350)));
  return check(fixture,{craftSide:0})
 }
 async function enter(trial=false){
  if(!await book.count())await shop();
  if(trial)await act('rigPreview','craftbay');else await go.click();
  await book.waitFor({state:'hidden'});await access.waitFor();await floor(true);await use.waitFor({timeout:6500})
 }
 const edit=async(touch=false)=>{if(touch)await access.tap();else await key('z');await dialog.waitFor();await wait(250)};
 const apply=async()=>{await p.tap('#craftApply');await dialog.waitFor({state:'hidden'});await wait(530)};
 async function layout(width,height,name){
  await p.setViewportSize({width,height});await wait(360);
  assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'horizontal overflow at '+width);
  for(const id of ['craftSwap','craftApply','craftCancel']){
   const b=await p.locator('#'+id).boundingBox();
   assert(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,id+' clips at '+width)
  }
  await snap(name)
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await shop();
  const fresh=await read();assert.equal(fresh.rig.owned,0);assert.equal(fresh.craftSide,0);await count(0,0);
  assert.equal(await book.locator('[data-ref="buy:craftbay"]').count(),0);
  await enter(true);await snap('trial');await key('e');await wait(430);
  assert(await book.isHidden());assert.match(await p.innerText('#toast'),/试住|预览|安装/);await check(fresh);
  await edit();await p.tap('#craftSwap');await snap('trial-layout');await apply();await check(fresh);
  await shop();await act('rigPreviewExit');await floor(false);await access.waitFor({state:'hidden'});await check(fresh);
  await act('rigGoal','craftbay');await target.waitFor();assert.match(await target.innerText(),/先装星空舱/);
  assert.match(await target.locator('.goalParts').innerText(),/金属\s*9.*元件\s*5.*织物\s*4.*156\s*路票/);
  assert.match(await target.locator('.goalKit').innerText(),/金属\s*12.*元件\s*6.*织物\s*4.*200\s*路票/);
  assert.match(await target.locator('.goalShort').innerText(),/金属\s*5.*元件\s*1/);await snap('price');
  await check(fresh,{rigGoal:'craftbay'});
  console.log('PASS isolated free trial, temporary swap, parent requirement, combined quote and shortage');

  const old=structuredClone(fresh);delete old.craftSide;
  Object.assign(old.bag,{steel:12,wire:6,cloth:4});old.pierTaken=true;
  const before=await load(old);await shop();await rig('craft:skyloft');await count(1,1);
  const loft=await installation(before,{bag:{...before.bag,steel:7,wire:3,cloth:2},rig:{...before.rig,owned:128,equipped:128}},/星空舱/);
  await quota(true);await rig('craft:craftbay');await book.locator('.bookfoot.err').waitFor();await check(loft);
  assert(await go.isHidden());await quota(false);await rig('craft:craftbay');await count(2,2);
  const built=await installation(loft,{bag:{...loft.bag,steel:3,wire:1,cloth:0},rig:{...loft.rig,owned:8320,equipped:8320}},/工坊侧舱/);
  await enter();await snap('bench');await key('e');await book.waitFor();await bench.waitFor();
  assert(await book.locator('[data-do="cat"][data-ref="工坊"].chosen').count());
  await snap('craft');await quota(true);await bench.click();await book.locator('.bookfoot.err').waitFor();
  await check(built);assert(await bench.isEnabled());await quota(false);await wait(450);
  await bench.click();await book.locator('.sheet.done').filter({hasText:'折叠工作台'}).waitFor();
  const shared=await installation(built,{bag:{...built.bag,steel:0,wire:0},gear:['bench']},/折叠工作台/);
  await key('Escape');await book.waitFor({state:'hidden'});await key('5');await floor(false);
  await key('b');await act('tab','shop');await act('cat','工坊');
  assert.equal(await bench.count(),0);assert(await book.locator('.sheet.done').filter({hasText:'折叠工作台'}).count());
  await check(shared);await key('Escape');await book.waitFor({state:'hidden'});
  console.log('PASS legacy import, failed installation, precise recipe costs and one shared bench downstairs');

  await enter();
  await p.mouse.move(700,420);await p.mouse.down();await p.mouse.move(1050,420,{steps:12});await p.mouse.up();
  await p.locator('#use').filter({hasText:'材料柜'}).waitFor({timeout:5500});await snap('rack');
  await key('e');await book.waitFor();assert.match(await book.innerText(),/随车仓库/);
  for(const id of ['steel','wire','cloth'])assert.equal(await book.locator('.wsBin[data-ref="'+id+'"] strong').innerText(),'0');
  await check(shared);
  await key('Escape');await book.waitFor({state:'hidden'});
  await p.mouse.move(700,420);await p.mouse.down();await p.mouse.move(485,420,{steps:10});await p.mouse.up();
  await p.keyboard.down('s');await access.waitFor({state:'hidden',timeout:5500});await p.keyboard.up('s');await snap('threshold');
  await p.keyboard.down('w');await access.waitFor({timeout:5500});await wait(450);await p.keyboard.up('w');await check(shared);
  await edit();await p.click('#craftSwap');await p.click('#craftCancel');await check(shared);
  await edit(true);await p.tap('#craftSwap');await layout(320,740,'portrait');await layout(844,390,'landscape');
  await p.setViewportSize({width:1600,height:900});await wait(350);await quota(true);await p.tap('#craftApply');
  await dialog.locator('#craftHint').filter({hasText:'保存'}).waitFor();await snap('rollback');await check(shared);
  await quota(false);await apply();const swapped=await check(shared,{craftSide:1});await snap('swapped');
  await shop();await rig('toggle:craftbay');await access.waitFor({state:'hidden'});await floor(true);await count(2,1);
  assert(await go.isHidden());assert(await use.isHidden());await check(swapped,{rig:{...swapped.rig,equipped:128}});
  await rig('toggle:craftbay');await count(2,2);await check(swapped);await enter();
  await shop();await rig('toggle:skyloft');await access.waitFor({state:'hidden'});await floor(false);await count(2,0);
  assert(await go.isHidden());const stored=await check(swapped,{rig:{...swapped.rig,equipped:8192}});
  await p.reload();await ready();await check(stored);await shop();await rig('toggle:skyloft');await count(2,2);
  await check(swapped);await enter();await snap('restored');await edit();await p.tap('#craftSwap');await apply();await check(shared);
  console.log('PASS cancel, quota retry, touch, narrow sizes, child storage, parent storage, reopen and free layout reset');

  const max=structuredClone(old);Object.assign(max.rig,{owned:8191,equipped:8191});
  Object.assign(max,{rocker:[135,295,0],teaTray:2,bayCabinet:[-180,-105,0]});
  const previous=await load(max);await shop();await count(13,13);await rig('buy:craftbay');await count(14,14);
  const full=await installation(previous,{bag:{...previous.bag,cash:previous.bag.cash-68},rig:{...previous.rig,owned:16383,equipped:16383}},/工坊侧舱/);
  await snap('fourteen');await enter();await check(full);await snap('full');await p.reload();await ready();await check(full);
  assert.deepEqual(errors,[]);console.log('PASS 13 old upgrades to 14, ticket cost, legacy placement and cold reload, isolated offline WebGL')
 }catch(e){console.error(errors);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
