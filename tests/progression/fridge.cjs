// Test only the public controls of the offline game, in a disposable profile.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/fridge'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--mute-audio','--disable-background-networking']});
 const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 page.setDefaultTimeout(20000);page.setDefaultNavigationTimeout(90000);
 const key=k=>page.keyboard.press(k),wait=t=>page.waitForTimeout(t);
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const snap=name=>page.screenshot({path:path.join(out,name+'.jpg'),quality:95});
 const tray=page.locator('#bottles[open]'),book=page.locator('#book[open]'),shelf=page.locator('#chiller[open]');
 const slot=i=>shelf.locator('[data-cool="'+i+'"]');
 const btn=(name,x='')=>book.locator('button[data-do="'+name+'"][data-ref="'+x+'"]').first();
 const ready=async()=>{
  await page.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await wait(850);if(await page.isVisible('#soundLater'))await page.click('#soundLater')
 };
 const until=async(step,hour)=>{
  await key('b');await btn('dayStep',step).click();await btn('until',hour).click();
  await book.waitFor();assert.equal((await read()).hour,hour);
  await key('b');await book.waitFor({state:'hidden'});await wait(600)
 };
 try{
  await page.goto(pathToFileURL(game).href);await ready();await key('b');
  const original=await read();await key('b');await book.waitFor({state:'hidden'});
  await key('8');await tray.waitFor();
  for(let i=0;i<2;i++){await page.click('#bottleUse');await tray.locator('#bottleUse:enabled').waitFor()}
  await page.click('#bottleChill');await tray.waitFor({state:'hidden'});
  assert.match(await page.innerText('#toast'),/已放进冰箱/);
  const water=(await read()).drinks[0];assert.deepEqual([water.spot,water.cap,water.ml,water.temp],[3,'open',475,11]);
  await key('9');await shelf.waitFor();await wait(1450);
  await slot(1).click();assert.equal((await read()).drinks[1].spot,3);
  await page.click('#coolAll');await wait(900);await snap('full');
  const full=await read();assert(full.drinks.every(a=>a.spot===3));
  assert.deepEqual(full.bag,original.bag);assert.equal(full.hour,8);
  await key('9');await shelf.waitFor({state:'hidden'});await wait(800);
  console.log('Stored a partly drunk bottle, loaded all six and closed after the focused button was disabled.');

  // Aim at the real kitchen door. Open the original fridge and pick a can.
  await page.mouse.move(1000,330);await page.mouse.down();await page.mouse.move(520,315,{steps:3});await page.mouse.up();
  await page.locator('#use').filter({hasText:'打开冰箱'}).waitFor();await key('e');
  await page.locator('#coolOpen').waitFor();await wait(550);await snap('kitchen');
  const notice=await page.locator('#toast').boundingBox(),shortcut=await page.locator('#coolOpen').boundingBox();
  assert(notice.y+notice.height<=shortcut.y,'The inventory message covers the shelf button');
  // Pick a real tin on the upper shelf without losing our place at the open fridge.
  const beforePrep=await read();
  await page.mouse.click(575,105);await shelf.locator('#stewBack').waitFor();await wait(950);await snap('soup');
  await key('Escape');await shelf.waitFor({state:'hidden'});await page.locator('#coolOpen').waitFor();await wait(350);
  assert.deepEqual(await read(),beforePrep);
  await page.mouse.click(640,295);await tray.waitFor();
  assert.match(await page.innerText('#bottleName'),/可乐/);await key('Escape');await tray.waitFor({state:'hidden'});
  await page.click('#coolOpen');await shelf.waitFor();await page.click('#coolExit');
  await page.locator('#use').filter({hasText:'关上冰箱'}).waitFor();await key('e');
  await page.locator('#coolOpen').waitFor({state:'hidden'});
  console.log('Reached the shelf through the kitchen door, lifted the physical can and closed the door.');

  await until(1,10);const passive=await read();
  assert.equal(passive.bag.energy,original.bag.energy);
  assert.deepEqual(passive.drinks.slice(0,2).map(a=>Math.round(a.temp)),[5,7]);
  await key('m');await wait(500);await key('j');await btn('chill').click();await shelf.waitFor();await wait(1450);
  await page.click('#coolNow');assert(await page.isDisabled('#coolNow'));await wait(720);await snap('cold');
  const cold=await read();assert.equal(cold.bag.energy,passive.bag.energy-1);
  assert.equal(cold.hour,10);assert.equal(cold.turn,passive.turn);assert(cold.drinks.every(a=>a.temp===4));
  await page.mouse.click(575,357);await tray.waitFor();await wait(720);await snap('hand');
  assert.match(await page.innerText('#bottleName'),/可乐/);assert.match(await page.innerText('#bottleNotes'),/4 °C/);
  await page.click('#bottlePut');await shelf.waitFor();
  // Picking up a previously opened bottle by keyboard must not take a sip.
  await key('e');await tray.waitFor();await wait(600);
  assert.equal((await read()).drinks[0].ml,475);await key('9');await shelf.waitFor();
  await slot(0).click();
  const packed=await read();assert.deepEqual([packed.drinks[0].spot,packed.drinks[0].temp],[0,4]);
  await key('Escape');await shelf.waitFor({state:'hidden'});
  await page.reload();await ready();assert.deepEqual((await read()).drinks,packed.drinks);
  console.log('Verified passive cooling, one-unit rapid cooling, inspection and reload.');

  await key('b');await btn('tab','notes').click();
  const [file]=await Promise.all([page.waitForEvent('download'),btn('export').click()]);
  const trip=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.deepEqual(trip.drinks,packed.drinks);
  trip.bag.energy=0;
  await page.locator('#savein').setInputFiles({name:'outage.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(trip))});
  await btn('replace','read').click();await book.waitFor({state:'hidden'});await wait(900);
  await until(4,22);await key('8');await tray.waitFor();
  assert.match(await page.innerText('#bottleNotes'),/23 °C/);
  await key('9');await shelf.waitFor();await wait(1400);await snap('outage');
  assert.match(await page.innerText('#coolCount'),/断电/);assert(await page.isDisabled('#coolNow'));
  assert.match(await slot(2).innerText(),/20 °C/);assert.equal((await read()).bag.energy,0);
  await page.click('#coolExit');await key('c');await page.locator('#seat').filter({hasText:'起身'}).waitFor();await wait(1000);
  await key('9');await shelf.waitFor();
  for(const [width,height,name] of [[390,844,'portrait'],[844,390,'landscape']]){
   await page.setViewportSize({width,height});await wait(820);await snap(name);
   const buttons=await shelf.locator('button:not(#stewPanel button)').all();
   assert.equal(buttons.length,11);
   for(const button of buttons){
    const box=await button.boundingBox();
    assert(box&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1,name)
   }
   await page.click('#stewPrep');await wait(900);await snap('prep-'+name);
   for(const button of await shelf.locator('#stewPanel button').all()){
    const box=await button.boundingBox();
    assert(box&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1,name)
   }
   await page.click('#stewBack')
  }
  await page.setViewportSize({width:1280,height:720});await key('Escape');
  await shelf.waitFor({state:'hidden'});await wait(720);await snap('seat');
  assert.match(await page.innerText('#seat'),/起身/);assert.deepEqual(errors,[]);
  console.log('PASS export/import, insulation without power, responsive controls and seat return.')
 }catch(err){
  console.log(errors.slice(0,4));await snap('failure');throw err
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
