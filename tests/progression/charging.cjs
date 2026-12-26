// Offline browser regression. Read the real save, change it only through game controls.
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/charging'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,350))});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:60000});await wait(650)};
 const book=p.locator('#book[open]'),act=async ref=>{
  await book.locator('button[data-do="usbUI"][data-ref="'+ref+'"]').first().click();
 };
 const snap=async name=>{await wait(250);await p.screenshot({path:path.join(out,name+'.jpg'),quality:94});console.log(name)};
 const resize=async(width,height)=>{await p.setViewportSize({width,height});await wait(230);
  const overflow=await book.locator('.jScroll').evaluate(e=>e.scrollWidth-e.clientWidth);
  assert(overflow<2,'horizontal overflow '+overflow+' at '+width)
 };
 const outputs=()=>book.locator('[data-usb-w]').allTextContents();
 p.setDefaultTimeout(11000);
 try{
  await p.goto(pathToFileURL(game).href,{timeout:80000});await enterGame(p);await ready();
  await key('b');await book.waitFor();assert.equal(await book.getAttribute('data-page'),'start');
  await book.locator('button[data-do="tab"][data-ref="explore"]').first().click();
  await book.locator('.tripCard').filter({hasText:'添置装备'}).click();
  await book.locator('.sceneRow [data-ref="usb"]').first().click();
  await snap('catalog');await resize(390,844);await snap('mobile-shop');await resize(1440,810);
  assert.equal((await read()).bag.cash,70);
  await act('buy:tower');await act('plug:mac');
  assert.equal((await outputs())[0],'30 W');
  assert.match(await book.locator('[data-usb-reason]').innerText(),/线材/);
  await act('browse:shop');
  for(const id of ['pro','braid','soft','soft'])await act('buy:'+id);
  assert.equal((await read()).bag.cash,6);
  await act('browse:bench');await act('wire:pro');
  assert.equal((await outputs())[0],'140 W');
  await act('auto');assert.deepEqual(await outputs(),['120 W','35 W','30 W','10 W','5 W']);
  await snap('five-ports');
  await act('priority:mac');assert.equal((await outputs())[0],'140 W');
  await book.locator('[data-usb-cap]').selectOption('60');
  assert.equal((await outputs())[0],'60 W');
  await act('boost');await act('pause');
  const saved=await read();assert(saved.usb.battery.mac>16);assert(saved.bag.energy<82);
  assert.equal(saved.usb.links[0].limit,60);assert.equal(saved.usb.priority,'mac');
  assert.deepEqual(await outputs(),Array(5).fill('0 W'));
  await resize(390,844);await snap('mobile-bench');await resize(844,390);
  await resize(1280,720);await snap('limited');
  await p.reload({timeout:80000});await enterGame(p);await ready();await key('4');await book.waitFor();
  assert.deepEqual((await read()).usb,saved.usb,'reload restores exact charging state');
  await act('unlink:0');await act('wire:pro');await act('plug:mac');
  assert.equal((await read()).usb.priority,'');
  await act('use:mac');assert((await read()).usb.battery.mac<saved.usb.battery.mac);
  await act('pause');const plugged=await read();await wait(2500);assert.deepEqual((await read()).usb,plugged.usb);
  await act('boost');assert((await read()).usb.battery.mac>plugged.usb.battery.mac);
  await act('view');await wait(1400);await snap('close-up');
  await key('h');await wait(2080);await snap('still');await key('h');await wait(250);
  await key('e');await book.waitFor({timeout:3500});assert.equal(await book.getAttribute('data-page'),'usb');
  await key('Escape');await key('c');await wait(2200);
  await p.mouse.move(770,360);await p.mouse.down();await p.mouse.move(496,410,{steps:6});await p.mouse.up();await wait(550);
  await snap('desk');
  await key('e');await book.waitFor({timeout:3500});assert.equal(await book.getAttribute('data-page'),'usb');
  assert.deepEqual(errors,[]);console.log('PASS charging, devices, limits, simulation, persistence and desk interaction')
 }catch(e){await snap('failure');throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
