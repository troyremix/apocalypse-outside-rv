// Public controls and save import only. A temporary offline profile keeps player saves untouched.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/passenger'));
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
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2')));
 const book=page.locator('#book[open]'),heat=page.locator('#seatHeat'),fit=page.locator('#seatFit');
 const btn=(name,x='')=>book.locator('button[data-do="'+name+'"][data-ref="'+x+'"]').first();
 const ready=async()=>{
  await page.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await wait(850);if(await page.isVisible('#soundLater'))await page.click('#soundLater')
 };
 const restore=async data=>{
  await key('b');await btn('tab','notes').click();
  await page.locator('#savein').setInputFiles({name:'trip.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await btn('replace','read').click();await book.waitFor({state:'hidden'});await wait(900)
 };
 const passenger=async(control=heat)=>{await key('Shift+c');await control.waitFor();await wait(750)};
 const guest=async text=>{await key('y');await page.locator('#toast').filter({hasText:text}).waitFor({state:'attached'})};
 const sip=async button=>{
  if(button)await page.click('#seatSip');else await key('t');
  const drinking=page.locator('body.drinking');
  await drinking.waitFor({state:'attached'});
  if(button){await wait(950);await snap('sip')}
  await drinking.waitFor({state:'detached',timeout:45000})
 };
 try{
  await page.goto(pathToFileURL(game).href);await ready();
  await key('j');await book.waitFor();const initial=await read();
  assert.equal(initial.warmSeat,null);
  await btn('passenger').click();await fit.waitFor();await wait(900);await snap('preview');
  assert.deepEqual((await read()).bag,initial.bag);
  await fit.click();await heat.waitFor();const installed=await read(),b=initial.bag;
  assert.deepEqual(installed.warmSeat,{style:0,until:0});
  assert.deepEqual(installed.bag,{...b,cloth:b.cloth-2,steel:b.steel-1,wire:b.wire-1});
  assert(await fit.isHidden());
  // Aim at the brass dial in the initial 1280 x 720 view.
  await page.mouse.click(570,399);await page.locator('#seatHeat:disabled').waitFor();
  const hot=await read(),until=(initial.day-1)*24+initial.hour+2;
  assert.deepEqual(hot.warmSeat,{style:0,until});
  assert.deepEqual(hot.bag,{...installed.bag,energy:b.energy-1});
  assert.equal(hot.spirit,Math.min(100,initial.spirit+6));
  for(const k of ['day','hour','turn','sips','drink'])assert.equal(hot[k],initial[k],k);
  await wait(1800);await snap('heated');
  await page.mouse.click(532,588);await wait(170);
  assert.deepEqual((await read()).warmSeat,{style:1,until});
  for(const style of [2,0,1]){
   await page.click('#seatStyle');assert.deepEqual((await read()).warmSeat,{style,until})
  }
  await key('h');await wait(750);await snap('view');await key('h');
  await sip(true);assert.equal((await read()).sips,initial.sips+1);
  await key('c');await wait(800);await key('c');
  await page.locator('#hints').filter({hasText:'窗边书桌'}).waitFor({state:'attached'});await wait(650);
  await sip(false);const half=await read();
  assert.equal(half.sips,initial.sips+2);assert.deepEqual(half.bag,hot.bag);
  console.log('Paid for one installation and heat cycle. Shared the same cup at the passenger seat and desk.');

  await page.reload();await ready();await passenger();
  const saved=await read();assert.deepEqual(saved.warmSeat,{style:1,until});
  assert(await heat.isDisabled());assert.equal(saved.sips,half.sips);assert.deepEqual(saved.bag,hot.bag);
  await key('c');await wait(800);await key('j');await btn('nap').click();
  await book.waitFor({state:'hidden'});await wait(900);await passenger();
  const expired=await read();assert.equal((expired.day-1)*24+expired.hour,until);
  assert.deepEqual(expired.warmSeat,{style:1,until:0});assert(await heat.isEnabled());
  assert.equal(expired.bag.energy,hot.bag.energy+12);
  console.log('Restored the blanket, blocked reheating and switched off after a two-hour nap without renewing.');

  await page.click('#seatCafe');await page.click('#cafeMake');
  await page.locator('#cafePassenger:enabled').waitFor({timeout:45000});
  await page.click('#cafeSwap');assert.equal((await read()).blend.served,false);
  await page.click('#cafePassenger');await heat.waitFor();await wait(700);
  assert.equal((await read()).blend.served,true);
  await page.mouse.click(727,385);
  await page.locator('body.drinking').waitFor({state:'attached'});
  await page.locator('body.drinking').waitFor({state:'detached',timeout:45000});
  const latte=await read();assert.equal(latte.blend.sips,1);assert.equal(latte.sips,half.sips);
  assert.equal(latte.bag.energy,expired.bag.energy-1);
  console.log('Clicked the blanket, heater and mug. Brought the reserved latte to the passenger seat.');
  const outage=structuredClone(installed);outage.bag.energy=0;
  await restore(outage);await passenger();assert(await heat.isDisabled());
  assert.deepEqual((await read()).bag,outage.bag);
  const old=structuredClone(initial);delete old.warmSeat;old.bag.cloth=0;old.sips=3;
  await restore(old);await passenger(fit);assert(await fit.isDisabled());await snap('shortage');
  const own=await read();assert.equal(own.warmSeat,null);
  assert.deepEqual(own.bag,old.bag);assert.equal(own.sips,old.sips);
  await guest('满配参观');await passenger();await page.click('#seatStyle');await heat.click();
  await guest('回到了自己的房车');await passenger(fit);
  const returned=await read();assert(await fit.isDisabled());
  for(const k of ['warmSeat','bag','sips','drinks','reserve','spirit'])assert.deepEqual(returned[k],own[k],k);
  assert.deepEqual(errors,[]);console.log('PASS zero power, missing cloth, legacy save import, preview isolation and offline operation.')
 }catch(err){
  console.log(errors.slice(0,4));await snap('failure');throw err
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
