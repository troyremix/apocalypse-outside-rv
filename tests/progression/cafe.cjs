// Exercise only the public controls and save import of the offline HTML.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/cafe'));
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
 const cafe=page.locator('#cafe[open]'),book=page.locator('#book[open]'),drawer=page.locator('#reserve[open]');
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
 const show=async()=>{if(!await cafe.isVisible())await key('Shift+t');await cafe.waitFor()};
 const close=async()=>{if(await cafe.isVisible())await page.click('#cafeExit');await cafe.waitFor({state:'hidden'})};
 const drink=async pic=>{
  await key('t');await page.locator('body.drinking').waitFor({state:'attached'});
  if(pic){await wait(900);await snap(pic)}
  await page.locator('body.drinking').waitFor({state:'detached',timeout:45000})
 };
 try{
  await page.goto(pathToFileURL(game).href);await ready();await key('b');await book.waitFor();
  const initial=await read();assert.equal(initial.blend,null);
  await key('b');await book.waitFor({state:'hidden'});await key('m');await wait(500);
  await key('t');await cafe.waitFor();await wait(850);await snap('machine');
  await page.click('[data-milk="50"]');await page.click('[data-milk="100"]');
  assert.deepEqual((await read()).drinks,initial.drinks);
  await page.click('#cafeMake');const made=await read();
  assert.deepEqual(made.blend,{base:5,milk:100,sips:0,served:true});
  assert.deepEqual(made.bag,{...initial.bag,energy:initial.bag.energy-1});
  assert.deepEqual(made.drinks.slice(4).map(a=>[a.ml,a.cap]),[[150,'closed'],[200,'closed']]);
  for(const k of ['turn','hour','day','spirit','hunger','reserve','drink','sips'])assert.deepEqual(made[k],initial[k],k);
  await wait(1450);await snap('pour');await wait(1200);await snap('foam');
  await cafe.locator('#cafeDesk:enabled').waitFor({timeout:45000});await wait(450);await snap('ready');
  assert.deepEqual((await read()).drinks,made.drinks);
  await page.click('#cafeDesk');await cafe.waitFor({state:'hidden'});
  await page.locator('#seat').filter({hasText:'起身'}).waitFor();await wait(900);
  await drink('sip');const first=await read();
  assert.deepEqual([first.spirit,first.hunger,first.blend.sips],[initial.spirit+4,initial.hunger+4,1]);
  await drink();const half=await read();
  assert.deepEqual([half.spirit,half.hunger,half.blend.sips,half.sips],[first.spirit,first.hunger,2,initial.sips]);
  console.log('Brewed a 100 ml milk latte, confirmed the one-time cost and first-sip benefits at the window.');

  for(const mode of ['h','p']){
   await key(mode);await page.locator(mode==='h'?'body.silent':'#pc[open]').waitFor({state:'attached'});
   await show();await close();assert.deepEqual((await read()).blend,half.blend)
  }
  await page.reload();await ready();assert.deepEqual((await read()).blend,half.blend);
  await show();await page.click('#cafeSwap');
  assert.deepEqual((await read()).blend,{...half.blend,served:false});
  await show();await page.click('#cafePlain');await cafe.waitFor({state:'hidden'});
  const plain=await read();assert.equal(plain.drink,'咖啡');assert.equal(plain.blend.sips,2);
  await wait(1400);await show();await page.click('#cafeSwap');
  const resumed=await read();assert.deepEqual(resumed.blend,half.blend);
  assert.deepEqual(resumed.bag,half.bag);assert.deepEqual(resumed.drinks,half.drinks);await close();
  console.log('Restored a half-full cup, switched to regular coffee, and resumed without refilling.');

  const old=structuredClone(initial);delete old.blend;old.drinks[4].ml=0;old.drinks[4].cap='open';
  await restore(old);assert.equal((await read()).blend,null);await show();
  await page.click('[data-base="3"]');await page.click('[data-milk="150"]');
  assert(await page.isDisabled('#cafeMake'));await snap('shortage');
  await page.click('#cafeSupply');await drawer.waitFor();await page.click('[data-stock="4"]');
  await page.click('#stockOne');await page.click('#stockExit');await cafe.waitFor();
  const supplied=await read();assert.equal(supplied.reserve.counts[4],1);
  assert.equal(supplied.bag.cash,initial.bag.cash-3);
  await page.click('#cafeMake');await key('Escape');await cafe.waitFor({state:'hidden'});
  const green=await read();assert.deepEqual(green.blend,{base:3,milk:150,sips:0,served:true});
  assert.deepEqual(green.drinks.slice(3,5).map(a=>a.ml),[450,100]);assert.equal(green.drinks[4].temp,23);
  assert.equal(green.reserve.counts[4],0);assert.deepEqual(green.bag,{...supplied.bag,energy:supplied.bag.energy-1});
  console.log('Bought milk through the reserve, then closed during the tea pour with exactly one serving charged.');

  const outage=structuredClone(initial);outage.bag.energy=0;await restore(outage);await show();
  assert(await page.isDisabled('#cafeMake'));
  for(const [width,height,name] of [[390,844,'portrait'],[844,390,'landscape']]){
   await page.setViewportSize({width,height});await wait(850);await snap(name);
   for(const button of await cafe.locator('button:visible').all()){
    const b=await button.boundingBox();
    assert(b&&b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1,name+' '+await button.innerText())
   }
  }
  await close();const unchanged=await read();assert.equal(unchanged.blend,null);
  assert.deepEqual(unchanged.bag,outage.bag);assert.deepEqual(unchanged.drinks,outage.drinks);
  assert.deepEqual(errors,[]);console.log('PASS power loss, responsive layouts, legacy save import and offline operation.')
 }catch(err){
  console.log(errors.slice(0,4));await snap('failure');throw err
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
