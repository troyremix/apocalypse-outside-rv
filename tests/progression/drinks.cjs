// Exercise the shipped, offline HTML in a disposable browser profile.
// No debug scene API, time acceleration or direct storage writes.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/drinks'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(80000);
 const key=k=>p.keyboard.press(k),read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const snap=name=>p.screenshot({path:path.join(out,name+'.jpg'),quality:92});
 // Observe Web Audio in the isolated tab with Chrome output muted. No microphone.
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect;
  window.drinkFrequencies=[];
  AudioNode.prototype.connect=function(out,...rest){
   if(this instanceof BiquadFilterNode&&out instanceof GainNode&&this.type==='bandpass')
    window.drinkFrequencies.push(Math.round(this.frequency.value));
   return connect.call(this,out,...rest)
  }
 });
 const tray=p.locator('#bottles[open]'),book=p.locator('#book[open]');
 const btn=(act,x='')=>book.locator('button[data-do="'+act+'"][data-ref="'+x+'"]').first();
 const item=i=>tray.locator('[data-id="'+i+'"]');
 const spot=k=>tray.locator('[data-spot="'+k+'"]');
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await p.waitForTimeout(850);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 const check=async(i,ml,cap,where=0)=>{
  const s=await read(),a=s.drinks[i];
  assert.deepEqual([a.ml,a.cap,a.spot],[ml,cap,where])
 };
 const use=async(click=false)=>{
  if(click)await p.click('#bottleUse');else await key('e');
  await tray.locator('#bottleUse:enabled').waitFor()
 };
 const put=async k=>{
  if(k===undefined)await key('Escape');
  else{await p.click('#bottleMove');await spot(k).click()}
  await tray.waitFor({state:'hidden'})
 };
 const restore=async data=>{
  if(!await book.isVisible())await key('b');
  await btn('tab','notes').click();
  await p.locator('#savein').setInputFiles({name:'trip.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await btn('replace','read').click();await book.waitFor({state:'hidden'});await p.waitForTimeout(900)
 };
 try{
  await p.goto(pathToFileURL(game).href);await ready();await key('b');
  const original=await read();await key('b');await book.waitFor({state:'hidden'});
  assert.deepEqual(original.drinks.map(a=>a.ml),[550,1500,330,500,250,300]);
  await key('m');await p.waitForTimeout(600);
  await snap('desk');await p.mouse.click(784,477);await tray.waitFor();
  assert.equal(await item(2).getAttribute('aria-pressed'),'true');
  await p.waitForTimeout(650);await snap('cola');await use(true);
  assert.equal(await p.isVisible('#bottleSeal'),false);await check(2,330,'open');
  await snap('tab');await use();await check(2,275,'open');await put(1);
  console.log('Picked the can in the 3D scene, pulled the tab and set it by the laptop.');
  await p.click('#drinkOpen');await tray.waitFor();await item(0).click();await use();
  await key('e');await key('e');await tray.locator('#bottleUse:enabled').waitFor();
  await check(0,475,'open');await p.click('#bottleSeal');await tray.locator('#bottleUse:enabled').waitFor();
  await check(0,475,'closed');await p.click('#bottleMove');
  assert(await spot(1).isDisabled());await spot(2).click();await tray.waitFor({state:'hidden'});
  const saved=await read();assert.equal(saved.spirit,original.spirit+4);
  for(const k of ['hour','day','turn','drink','sips','bag','agenda'])assert.deepEqual(saved[k],original[k],k);
  await check(0,475,'closed',2);await check(2,275,'open',1);
  const heard=await p.evaluate(()=>window.drinkFrequencies);
  for(const hz of [3280,5840,3610,920,1610,915,478,620,1170])assert(heard.includes(hz),'missing drink audio filter '+hz);
  await p.reload();await ready();assert.deepEqual((await read()).drinks,saved.drinks);await snap('placed');
  await key('b');await btn('tab','notes').click();
  const [file]=await Promise.all([p.waitForEvent('download'),btn('export').click()]);
  const backup=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.deepEqual(backup.drinks,saved.drinks);
  await key('b');await key('8');await tray.waitFor();
  assert.match(await p.innerText('#bottleNotes'),/已拧紧/);
  await use();await use();await check(0,400,'open',2);
  console.log('Reloaded both landing spots, exported and reopened the 475 ml bottle.');
  for(const i of [1,3,5,4]){
   await item(i).click();await p.waitForTimeout(640);await snap('pack-'+i);
   if(i===4){
    // Inspect the square carton at a corner, then turn back to the flat face.
    const before=(await read()).drinks;
    await p.mouse.move(620,300);await p.mouse.down();
    await p.mouse.move(669,340,{steps:5});await p.waitForTimeout(250);await snap('grip-corner');
    await p.mouse.move(620,300,{steps:5});await p.mouse.up();await snap('grip-front');
    assert.deepEqual((await read()).drinks,before)
   }
   await use();
   await use();await check(i,[0,1400,0,435,200,250][i],'open')
  }
  for(let n=0;n<4;n++)await use(true);
  await check(4,0,'open');await key('e');
  assert.equal((await read()).bag.cash,saved.bag.cash);
  await use(true);await check(4,250,'sealed');
  assert.equal((await read()).bag.cash,saved.bag.cash-3);
  await put();await restore(backup);assert.deepEqual((await read()).drinks,saved.drinks);
  console.log('Exercised every package, explicit ticket exchange and save import.');
  const legacy=structuredClone(backup);delete legacy.drinks;
  await restore(legacy);assert.deepEqual((await read()).drinks,original.drinks);
  await key('j');await btn('drinks').click();await tray.waitFor();await item(3).click();
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(760);
  await snap('portrait');await p.mouse.move(132,380);await p.mouse.down();await p.mouse.move(327,423,{steps:4});
  await p.mouse.up();await snap('turned');await put();
  await p.setViewportSize({width:1280,height:720});await key('c');await p.waitForTimeout(950);
  await key('t');await p.waitForTimeout(900);assert.equal((await read()).sips,(original.sips||0)+1);
  assert.deepEqual((await read()).drinks,original.drinks);
  await p.locator('body.drinking').waitFor({state:'detached',timeout:45000});
  await key('y');await p.locator('#toast').filter({hasText:'满配参观'}).waitFor({state:'attached'});
  await key('c');await p.locator('#seat').filter({hasText:'起身'}).waitFor();await p.waitForTimeout(600);
  await key('8');await tray.waitFor();await item(1).click();await put(2);await snap('charged');
  await p.mouse.move(664,333);await p.mouse.down();await p.mouse.move(831,418,{steps:4});await p.mouse.up();
  await p.waitForTimeout(460);await snap('full-tray');
  await key('8');await tray.waitFor();await item(5).click();await use();await key('e');await key('Escape');
  await tray.waitFor({state:'hidden'});await key('y');await p.locator('#toast').filter({hasText:'回到了自己的房车'}).waitFor({state:'attached'});
  assert.deepEqual((await read()).drinks,original.drinks);
  assert.deepEqual(errors,[]);console.log('PASS legacy save, home shortcut, portrait interaction, hot tea and guest preview isolation.')
 }catch(err){
  console.log(errors.slice(0,4));await snap('failure');throw err
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
