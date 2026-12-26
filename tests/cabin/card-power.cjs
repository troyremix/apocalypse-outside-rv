// Offline browser regression. Read the real save, change it only through game controls.
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/card-power'));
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
 // One percentage point on this 100 Wh device is 3600 watt-seconds.
 const stored=s=>s.usb.battery.mac*3600+s.usb.progress.mac;
 const balance=s=>s.bag.energy*90000+s.usb.reserve+stored(s);
 const idle=async label=>{
  const a=await read();await wait(1850);
  assert.deepEqual((await read()).usb,a.usb,label)
 };
 const running=async label=>{
  const a=await read();await wait(2550);const z=await read();
  const gain=stored(z)-stored(a);
  console.log(label,a.usb.battery.mac,z.usb.battery.mac,gain);
  assert(gain>=1800&&gain%1800===0,label);
  assert.equal(balance(z),balance(a));assert.equal(z.turn,0);assert.equal(z.hour,8)
 };
 try{
  await p.goto(pathToFileURL(game).href,{timeout:90000});await enterGame(p);await ready();
  if(await p.isVisible('#soundLater'))await p.click('#soundLater');
  await key('4');await act('buy:mini');await act('plug:mac');
  await key('Escape');await key('p');await p.locator('#pc[open]').waitFor();await wait(650);
  await idle('computer menu');
  await p.click('#startGame');await wait(900);await p.locator('#tiles button').nth(3).click();
  const first=await read();assert.equal(first.table.up,4);
  await running('cards');await key('t');await running('sip');
  await wait(1150);await key('q');await running('glass');await snap('glass');
  await key('Space');await wait(830);await snap('cards');
  const after=await read();assert.deepEqual(after.table,first.table);
  assert.equal(after.sips,first.sips+1);assert.equal(balance(after),balance(first));
  await key('Escape');await key('b');await book.waitFor();await idle('journal');await key('Escape');
  await key('4');await act('pause');await key('Escape');
  await key('p');await p.locator('#pc[open]').waitFor();await wait(500);
  if(await p.isVisible('#startGame'))await p.click('#startGame');
  await idle('paused even during cards');
  const paused=await read();assert(paused.usb.paused);
  await p.reload();await enterGame(p);await ready();assert.deepEqual((await read()).usb,paused.usb);
  assert.deepEqual((await read()).table,first.table);assert.deepEqual(errors,[]);
  console.log('PASS real charge, saved card, paused, no time or extra billing on reload')
 }catch(e){await snap('failure');throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
