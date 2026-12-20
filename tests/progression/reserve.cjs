// Drive the shipped offline game without test hooks or writes to browser storage.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/reserve'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--mute-audio','--disable-background-networking']});
 const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 page.setDefaultTimeout(20000);page.setDefaultNavigationTimeout(90000);
 const key=k=>page.keyboard.press(k),wait=t=>page.waitForTimeout(t);
 const snap=name=>page.screenshot({path:path.join(out,name+'.jpg'),quality:95});
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const drawer=page.locator('#reserve[open]'),tray=page.locator('#bottles[open]');
 const book=page.locator('#book[open]'),shelf=page.locator('#chiller[open]');
 const btn=(name,x='')=>book.locator('button[data-do="'+name+'"][data-ref="'+x+'"]').first();
 const choose=i=>drawer.locator('[data-stock="'+i+'"]').click();
 const ready=async()=>{
  await page.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await wait(850);if(await page.isVisible('#soundLater'))await page.click('#soundLater')
 };
 const restore=async data=>{
  if(!await book.isVisible())await key('b');
  await btn('tab','notes').click();
  await page.locator('#savein').setInputFiles({name:'trip.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await btn('replace','read').click();await book.waitFor({state:'hidden'});await wait(900)
 };
 const check=async(rows,counts,cash)=>{
  const state=await read();
  assert.deepEqual(state.reserve,{rows,counts});assert.equal(state.bag.cash,cash);
  return state
 };
 const blocked=async()=>{
  for(const id of ['stockOne','stockCase','stockMix'])assert(await drawer.locator('#'+id).isDisabled(),id)
 };
 try{
  await page.goto(pathToFileURL(game).href);await ready();await key('b');
  const original=await check(1,[0,0,0,0,0,0],70);
  await key('b');await book.waitFor({state:'hidden'});
  await key('m');await wait(500);
  await page.mouse.move(1140,224);await page.mouse.down();await page.mouse.move(200,513,{steps:5});await page.mouse.up();
  await page.locator('#use').filter({hasText:'饮品储备抽屉'}).waitFor();await key('e');
  await drawer.waitFor();await wait(1000);await snap('empty');
  await choose(2);assert.deepEqual((await read()).reserve,original.reserve);
  await page.click('#stockCase');await check(1,[0,0,6,0,0,0],50);
  await page.click('#stockMix');await check(1,[1,1,7,1,1,1],32);await blocked();
  await wait(1000);await snap('first-row');await key('0');await drawer.waitFor({state:'hidden'});
  console.log('Filled all 12 slots with a discounted case and an assortment.');

  await key('9');await shelf.waitFor();await page.click('#coolReserve');await drawer.waitFor();
  await page.click('#stockExpand');
  const second=await check(2,[1,1,7,1,1,1],32);
  assert.deepEqual(second.bag,{...original.bag,cash:32,steel:5,cloth:4});
  await choose(0);await page.click('#stockCase');await choose(3);await page.click('#stockCase');
  await check(2,[7,1,7,7,1,1],2);await choose(0);await blocked();
  await page.click('#stockExpand');await page.click('#stockOne');await blocked();
  const full=await check(3,[8,1,7,7,1,1],0);
  assert.deepEqual(full.bag,{...original.bag,cash:0,steel:2,cloth:2,wire:4});
  for(const k of ['day','hour','turn','drinks','agenda'])assert.deepEqual(full[k],original[k],k);
  await wait(1050);await snap('expanded');
  await page.click('#stockExit');await shelf.waitFor();await page.click('#coolExit');
  await page.reload();await ready();assert.deepEqual((await read()).reserve,full.reserve);
  console.log('Installed two rows, bought a single bottle, checked capacity and funds, returned to the fridge and reloaded.');

  await key('b');await btn('tab','notes').click();
  const [file]=await Promise.all([page.waitForEvent('download'),btn('export').click()]);
  const backup=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.deepEqual(backup.reserve,full.reserve);
  await key('b');await book.waitFor({state:'hidden'});await key('8');await tray.waitFor();
  await tray.locator('[data-id="4"]').click();
  const use=async()=>{await page.click('#bottleUse');await tray.locator('#bottleUse:enabled').waitFor()};
  // Open the carton and drink five times. Another E must not take a replacement.
  for(let i=0;i<6;i++)await use();
  await key('e');await wait(350);await snap('empty-carton');
  const empty=await read();assert.equal(empty.drinks[4].ml,0);assert.deepEqual(empty.reserve,full.reserve);
  await page.click('#bottleChill');await drawer.waitFor();await page.locator('#stockTake').waitFor();
  await key('0');await tray.waitFor();await check(3,full.reserve.counts,0);
  await use();const replaced=await check(3,[8,1,7,7,0,1],0),milk=replaced.drinks[4];
  assert.deepEqual([milk.ml,milk.cap,milk.temp],[250,'sealed',23]);assert.match(await page.innerText('#bottleNotes'),/23 °C/);
  await key('Escape');await tray.waitFor({state:'hidden'});
  await restore(backup);assert.deepEqual((await read()).reserve,full.reserve);
  console.log('Replaced an empty milk carton from stock at zero cash and restored the exported reserve.');

  const drained=structuredClone(backup);drained.drinks[4]={...drained.drinks[4],cap:'open',ml:0};
  await restore(drained);await key('0');await drawer.waitFor();await choose(4);
  await page.click('#stockTake');await check(3,replaced.reserve.counts,0);
  assert(await page.isHidden('#stockTake'));assert.equal((await read()).drinks[4].temp,23);
  await key('0');await drawer.waitFor({state:'hidden'});await restore(backup);
  await key('j');await btn('reserve').click();await drawer.waitFor();
  for(const [width,height,name] of [[390,844,'portrait'],[844,390,'landscape']]){
   await page.setViewportSize({width,height});await wait(950);await snap(name);
   for(const button of await drawer.locator('button:visible').all()){
    const box=await button.boundingBox();
    assert(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,name+' '+await button.innerText())
   }
  }
  await page.setViewportSize({width:1280,height:720});await page.click('#stockExit');await drawer.waitFor({state:'hidden'});
  const legacy=structuredClone(backup);delete legacy.reserve;
  await restore(legacy);const restored=await check(1,[0,0,0,0,0,0],0);
  assert.deepEqual(restored.drinks,backup.drinks);assert.deepEqual(restored.bag,backup.bag);
  await key('y');await page.locator('#toast').filter({hasText:'满配参观'}).waitFor({state:'attached'});
  await key('0');await drawer.waitFor();await wait(1350);await snap('full');
  assert.match(await page.innerText('#stockCount'),/36 \/ 36/);await blocked();
  await page.mouse.click(266,397);assert.match(await page.innerText('#stockNote'),/夜航可乐/);
  await key('Escape');await drawer.waitFor({state:'hidden'});await key('y');
  await page.locator('#toast').filter({hasText:'回到了自己的房车'}).waitFor({state:'attached'});
  await check(1,[0,0,0,0,0,0],0);
  assert.deepEqual(errors,[]);console.log('PASS home shortcut, responsive controls, legacy import and offline operation.')
 }catch(err){
  console.log(errors.slice(0,4));await snap('failure');throw err
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
